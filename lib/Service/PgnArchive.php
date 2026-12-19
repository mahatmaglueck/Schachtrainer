<?php
declare(strict_types=1);

namespace OCA\Schachtrainer\Service;

use OCP\Files\Folder;
use OCP\Files\IRootFolder;
use OCP\IConfig;
use OCP\IDBConnection;
use OCP\DB\QueryBuilder\IQueryBuilder;

/** Das Archiv ist unabhängig vom Löschzyklus der Trainingsdaten. */
final class PgnArchive {
	public function __construct(private IRootFolder $root, private IDBConnection $db, private IConfig $config, private \OCP\Share\IManager $shares) {}

	public static function path(array $row): string {
		$date = gmdate('Y/m/Y-m-d', (int)($row['played_at'] ?: $row['created']));
		$names = [];
		foreach (['white','black'] as $side) {
			$name = preg_replace('/[^\p{L}\p{N} _.-]+/u', '', (string)$row[$side]);
			$names[] = mb_substr(trim($name ?? '', ' .'), 0, 22) ?: '–';
		}
		return ($row['source'] === 'trainer' ? 'Partien/' : 'Importe/') . $date . ' ' . implode(' – ', $names) . ' (' . (int)$row['id'] . ').pgn';
	}

	public function folder(string $uid, string $relative): Folder {
		$home = $this->root->getUserFolder($uid);
		$dir = $home;
		foreach (explode('/', 'Schachtrainer/' . $relative) as $segment) {
			if (!$dir->nodeExists($segment) && $dir !== $home) {
				$this->checkAccess($uid, $dir);
			}
			try {
				$dir = $dir->nodeExists($segment) ? $dir->get($segment) : $dir->newFolder($segment);
			} catch (\OCP\Files\AlreadyExistsException $e) {
				// Zwei Geräte können denselben Monat gleichzeitig anlegen.
				$dir = $dir->get($segment);
			}
			if (!$dir instanceof Folder || $dir->getStorage()->getId() !== $home->getStorage()->getId()
				|| $dir->getOwner()?->getUID() !== $uid || $dir->isShared()) {
				throw new \DomainException('Archivordner nicht privat');
			}
		}
		$this->checkAccess($uid, $dir);
		return $dir;
	}

	public function checkAccess(string $uid, \OCP\Files\Node $node): void {
		$access = $this->shares->getAccessList($node, true);
		if ($node->getOwner()?->getUID() !== $uid || $node->isShared() || !empty($access['public'])
			|| !empty($access['remote']) || !empty($access['mail']) || array_diff($access['users'] ?? [], [$uid])) {
			throw new \DomainException('Freigegebener Archivpfad');
		}
	}

	public function saveGame(array $row, array &$folders): void {
		$path = self::path($row);
		$uid = $row['user_id'];
		$dir = $folders[$uid][dirname($path)] ??= $this->folder($uid, dirname($path));
		$name = basename($path);
		if (!$dir->nodeExists($name)) {
			$dir->newFile($name, $row['pgn']);
		}
	}

	public static function header(array $m, string $white, string $black): string {
		$tags = ['Event'=>'Schachtrainer', 'Site'=>'Nextcloud', 'Date'=>gmdate('Y.m.d', (int)$m['created']),
			'Round'=>'-', 'White'=>$white, 'Black'=>$black];
		$header = '';
		foreach ($tags as $tag => $value) {
			$value = trim(str_replace(["\r","\n",'{','}'], ' ', $value));
			$header .= '[' . $tag . ' "' . addcslashes($value, "\\\"") . "\"]\n";
		}
		return $header;
	}

	public function saveMatch(string $uid, array $m, string $header, string $moves): void {
		$dir = $this->folder($uid, 'Partien/' . gmdate('Y/m', (int)$m['created']));
		$name = 'Match-' . (int)$m['id'] . '.pgn';
		$result = $m['status'] === 'done' ? $m['result'] : '*';
		if (!in_array($result, ['*','1-0','0-1','1/2-1/2'], true)) return;
		$body = $moves === '' ? '' : $moves . ' ';
		$pgn = $header . '[Result "' . $result . "\"]\n\n" . $body . $result . "\n";
		if (!$dir->nodeExists($name)) {
			$dir->newFile($name, $pgn);
			return;
		}
		$file = $dir->get($name);
		if (!$file instanceof \OCP\Files\File || $file->getStorage()->getId() !== $dir->getStorage()->getId()) return;
		$this->checkAccess($uid, $file);
		// Nur eine bytegenaue, noch laufende Vorversion darf fortgeschrieben werden.
		$prefix = $header . "[Result \"*\"]\n\n";
		$etag = $file->getEtag();
		if ($file->getSize() > strlen($pgn)) return;
		$old = $file->getContent();
		if ($old === $pgn || !str_starts_with($old, $prefix) || !str_ends_with($old, "*\n")) return;
		$prior = substr($old, strlen($prefix), -2);
		if ($prior !== '' && (!str_ends_with($prior, ' ') || !str_starts_with($body, $prior))) return;
		$current = $dir->get($name);
		if ($current->getId() === $file->getId() && $current->getEtag() === $etag) {
			$current->putContent($pgn);
		}
	}

	/** In kleinen Schritten per Cron nachholen. */
	public function batch(string $uid): bool {
		$key = 'pgn_cursor';
		$after = (int)$this->config->getUserValue($uid, 'schachtrainer', $key, '0');
		$q = $this->db->getQueryBuilder();
		$q->select('id','user_id','white','black','played_at','created','source','pgn')->from('st_games')
			->where($q->expr()->eq('user_id', $q->createNamedParameter($uid)))
			->andWhere($q->expr()->gt('id', $q->createNamedParameter($after, IQueryBuilder::PARAM_INT)))
			->orderBy('id','ASC')->setMaxResults(12);
		$rows = $q->executeQuery()->fetchAll();
		$folders = [];
		$last = $after;
		try {
			foreach ($rows as $row) {
				if ($row['user_id'] === $uid) {
					$this->saveGame($row, $folders);
				}
				$last = (int)$row['id'];
			}
		} finally {
			if ($last > $after) {
				$this->config->setUserValue($uid, 'schachtrainer', $key, (string)$last);
			}
		}
		return count($rows) === 12;
	}
}
