<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Service;

use OCP\DB\QueryBuilder\IQueryBuilder;
use OCP\IConfig;
use OCP\IDBConnection;
use OCP\IGroupManager;
use OCP\IUserManager;

/**
 * Zuschauen bei einer Partie gegen einen Bot. Die Partie lebt auf dem Gerät, erst wer sie teilt, schickt sie hierher.
 * Je Konto wird höchstens eine geteilt. Zuschauer erhalten dieselbe feste Feldliste wie bei Freundespartien (Broadcast).
 * Wer zusehen darf, wird bei jeder Abfrage neu geprüft. Nach einem Tag ohne Zug ist alles gelöscht.
 */
class BotLive {
	public const LAST = 86400;
	private const PLIES = 1000;

	public function __construct(private IDBConnection $db, private IUserManager $users, private IGroupManager $groups, private IConfig $config) {
	}

	/** Teilen beginnen. Was man vorher geteilt hat, ist damit beendet. */
	public function start(string $uid, string $bot, string $side, string $fen, string $moves, string $scope, string $target, int $now): ?array {
		$bot = trim((string)preg_replace('/[\p{C}\s]+/u', ' ', $bot));
		$target = in_array($scope, ['user', 'group'], true) ? $target : '';
		if ($bot === '' || mb_strlen($bot) > 80 || !in_array($side, ['w', 'b'], true) || ($fen !== '' && preg_match(Tasks::FEN, $fen) !== 1) || !self::moves($moves)) {
			return null;
		}
		if (!Reach::watch($this->users, $this->groups, $this->config, $scope, $target, [$uid])) {
			return null;
		}
		$this->delete(['owner_uid' => $uid]);
		$row = ['owner_uid' => $uid, 'token' => bin2hex(random_bytes(32)), 'scope' => $scope, 'target' => $target, 'bot' => $bot, 'side' => $side, 'fen' => $fen, 'moves' => $moves, 'result' => '*', 'updated' => $now];
		$q = $this->db->getQueryBuilder();
		$q->insert('st_bot_live')->values(array_map(fn ($v) => $this->value($q, $v), $row));
		try {
			$q->executeStatement();
		} catch (\OCP\DB\Exception $e) {
			// Zweimal im selben Augenblick getippt: Eine Freigabe gilt, die andere nicht.
			if ($e->getReason() !== \OCP\DB\Exception::REASON_UNIQUE_CONSTRAINT_VIOLATION) {
				throw $e;
			}
			return null;
		}
		$r = $this->row(['owner_uid' => $uid, 'token' => $row['token']]);
		return $r ? ['id' => (int)$r['id'], 'token' => $row['token'], 'scope' => $scope, 'target' => $target] : null;
	}

	/** Der Stand der Partie, immer alle Züge: So stimmt er auch nach einem zurückgenommenen Zug und nach einer Pause ohne Netz. */
	public function update(string $uid, int $id, string $moves, string $result, int $now): bool {
		if (!self::moves($moves) || !in_array($result, ['*', '1-0', '0-1', '1/2-1/2'], true) || !$this->row(['id' => $id, 'owner_uid' => $uid])) {
			return false;
		}
		$q = $this->db->getQueryBuilder();
		$q->update('st_bot_live');
		foreach (['moves' => $moves, 'result' => $result, 'updated' => $now] as $k => $v) {
			$q->set($k, $this->value($q, $v));
		}
		$this->only($q, ['id' => $id, 'owner_uid' => $uid])->executeStatement();
		return true;
	}

	public function end(string $uid, int $id): void {
		$this->delete(['id' => $id, 'owner_uid' => $uid]);
	}

	/** Was Zuschauer sehen. Null heißt: gibt es nicht oder nicht für dich, ohne Unterschied nach außen. */
	public function show(int $id, string $ticket, string $viewer, int $now): ?array {
		$r = $this->row(['id' => $id]);
		if (!$r || (int)$r['updated'] <= $now - self::LAST) {
			return null;
		}
		$user = $viewer !== '' && $r['scope'] === 'group' ? $this->users->get($viewer) : null;
		$r['target'] = (string)$r['target'];
		if (!Broadcast::permits($r, $ticket, $viewer, $user ? $this->groups->getUserGroupIds($user) : [])
			|| !Reach::watch($this->users, $this->groups, $this->config, $r['scope'], $r['target'], [$r['owner_uid']])) {
			return null;
		}
		$me = (string)$this->users->get($r['owner_uid'])?->getDisplayName();
		$white = $r['side'] === 'w';
		return ['white' => $white ? $me : $r['bot'], 'black' => $white ? $r['bot'] : $me, 'start' => (string)$r['fen'],
			'moves' => $r['moves'] ? explode(' ', $r['moves']) : [], 'result' => $r['result'], 'delay' => false];
	}

	/** Einmal am Tag (LoadNews): Vergessenes löschen. */
	public function clean(int $now): void {
		$q = $this->db->getQueryBuilder();
		$q->delete('st_bot_live')->andWhere($q->expr()->lt('updated', $this->value($q, $now - self::LAST)))->executeStatement();
	}

	private static function moves(string $s): bool {
		$all = $s === '' ? [] : explode(' ', $s);
		return count($all) <= self::PLIES && count(preg_grep('/^' . Tasks::MOVE . '$/D', $all)) === count($all);
	}

	private function row(array $where): ?array {
		$q = $this->db->getQueryBuilder();
		$q->select('*')->from('st_bot_live');
		$result = $this->only($q, $where)->executeQuery();
		$rows = $result->fetchAll();
		$result->closeCursor();
		return $rows[0] ?? null;
	}

	private function delete(array $where): void {
		$q = $this->db->getQueryBuilder();
		$this->only($q->delete('st_bot_live'), $where)->executeStatement();
	}

	/** Den Platzhalter so weitergeben, wie Nextcloud ihn liefert. Als Text hielte die Datenbank ihn für einen Spaltennamen. */
	private function value(IQueryBuilder $q, int|string $v): mixed {
		return $q->createNamedParameter($v, is_int($v) ? IQueryBuilder::PARAM_INT : IQueryBuilder::PARAM_STR);
	}

	private function only(IQueryBuilder $q, array $where): IQueryBuilder {
		foreach ($where as $k => $v) {
			$q->andWhere($q->expr()->eq($k, $this->value($q, $v)));
		}
		return $q;
	}
}
