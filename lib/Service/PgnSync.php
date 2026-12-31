<?php
declare(strict_types=1);

namespace OCA\Schachtrainer\Service;

use OCP\DB\QueryBuilder\IQueryBuilder;
use OCP\IConfig;
use OCP\IDBConnection;
use OCP\IUserManager;
use Psr\Log\LoggerInterface;

/** Separater Dateischritt nach dem DB-Schreiben. Fehler dürfen die Partie nie zurücksetzen. */
final class PgnSync {
	public function __construct(
		private PgnArchive $archive,
		private IDBConnection $db,
		private IConfig $config,
		private IUserManager $users,
		private LoggerInterface $logger,
	) {}

	private function attempt(callable $work): void {
		try {
			$work();
		} catch (\Throwable $e) {
			$this->logger->warning('PGN-Ablage ausstehend ({type})', ['app'=>'schachtrainer', 'type'=>get_class($e)]);
		}
	}

	public function games(string $uid, array $ids): void {
		if (!$ids) return;
		$this->attempt(function () use ($uid, $ids) {
			$q = $this->db->getQueryBuilder();
			$q->select('id','user_id','white','black','played_at','created','source','pgn')->from('st_games')
				->where($q->expr()->eq('user_id', $q->createNamedParameter($uid)))
				->andWhere($q->expr()->in('id', $q->createNamedParameter($ids, IQueryBuilder::PARAM_INT_ARRAY)));
			$folders = [];
			foreach ($q->executeQuery()->fetchAll() as $row) {
				if ($row['user_id'] === $uid) $this->archive->saveGame($row, $folders);
			}
		});
	}

	public function gameMatch(int $id): void {
		$this->attempt(function () use ($id) {
			$q = $this->db->getQueryBuilder();
			$q->select('*')->from('st_matches')->where($q->expr()->eq('id', $q->createNamedParameter($id, IQueryBuilder::PARAM_INT)));
			$m = $q->executeQuery()->fetch();
			if ($m) $this->writeMatch($m);
		});
	}

	private function writeMatch(array $m): void {
		if (!in_array($m['status'], ['active','done'], true) || in_array($m['reason'] ?? '', ['expired','withdrawn'], true)
			|| $m['white'] === '*' || $m['black'] === '*') return;
		$white = $this->users->get($m['white']);
		$black = $this->users->get($m['black']);
		$head = PgnArchive::header($m, $white?->getDisplayName() ?? $m['white'], $black?->getDisplayName() ?? $m['black']);
		$moves = PgnPosition::notation((string)$m['uci'], ($m['reason'] ?? '') === 'mate', MatchRules::startFen($m));
		foreach ([$white, $black] as $user) {
			if ($user && $user->isEnabled()) {
				$this->attempt(fn() => $this->archive->saveMatch($user->getUID(), $m, $head, $moves));
			}
		}
	}

	/** Je Lauf nur eine begrenzte Gruppe prüfen, auch wenn Stockfish abgeschaltet ist. */
	public function backfill(): void {
		$this->attempt(function () {
			$key = 'pgn_after_user';
			$after = $this->config->getAppValue('schachtrainer', $key, '');
			$q = $this->db->getQueryBuilder();
			$q->selectDistinct('user_id')->from('st_games')
				->where($q->expr()->gt('user_id', $q->createNamedParameter($after)))
				->orderBy('user_id', 'ASC')->setMaxResults(4);
			$rows = $q->executeQuery()->fetchAll();
			foreach ($rows as $row) {
				$this->attempt(function () use ($row) {
					$uid = $row['user_id'];
					if ($this->users->get($uid)?->isEnabled()) $this->archive->batch($uid);
				});
			}
			$next = count($rows) === 4 ? end($rows)['user_id'] : '';
			if ($next !== $after) $this->config->setAppValue('schachtrainer', $key, $next);
		});
		$this->attempt(function () {
			$key = 'pgn_after_match';
			$after = (int)$this->config->getAppValue('schachtrainer', $key, '0');
			$q = $this->db->getQueryBuilder();
			$q->select('*')->from('st_matches')
				->where($q->expr()->gt('id', $q->createNamedParameter($after, IQueryBuilder::PARAM_INT)))
				->orderBy('id','ASC')->setMaxResults(10);
			$rows = $q->executeQuery()->fetchAll();
			foreach ($rows as $m) $this->attempt(fn() => $this->writeMatch($m));
			$next = count($rows) === 10 ? (int)end($rows)['id'] : 0;
			if ($next !== $after) $this->config->setAppValue('schachtrainer', $key, (string)$next);
		});
	}
}
