<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Service;

use OCP\DB\QueryBuilder\IQueryBuilder;
use OCP\IDBConnection;

/**
 * Analysen: Ein Dozent bereitet eine Partie oder Stellung vor, mit Kommentaren, Zeichen, Varianten, Feldern und Pfeilen, und gibt sie seinen Gruppen.
 * Anlegen kann nur, wer eine Gruppe verwaltet. Lesen können sie nur Mitglieder einer Gruppe, der er sie gegeben hat, solange beides noch stimmt.
 * Wer sie gelesen hat, erfährt der Dozent nicht.
 * Ist sie aus einer gezeigten Partie entstanden (Talks), geht sie ohne Namen, Ort und Datum an die Gruppe und verschwindet, sobald die Person die Partie zurücknimmt.
 */
class Sheets {
	private const MAX = 300;
	private const NODES = 3000;
	private const BYTES = 400000;
	private const TEXT = 4000;
	private const SIGNS = ['', '!!', '!', '!?', '?!', '?', '??'];
	private const MARK = '[GRYB][a-h][1-8](?:[a-h][1-8])?';
	private const HIDDEN = ['white', 'black', 'event', 'date'];

	public function __construct(private IDBConnection $db, private Groups $groups) {
	}

	/** Namen und Angaben, nur die bekannten Felder. pic und last: die Stellung für die Kachel, fen: wenn nicht aus der Grundstellung */
	public static function info(array $in): ?array {
		$out = [];
		foreach (['white' => 80, 'black' => 80, 'event' => 120, 'date' => 10, 'result' => 7, 'op' => 120] as $k => $max) {
			$out[$k] = Tasks::text(is_string($in[$k] ?? null) ? mb_substr($in[$k], 0, $max) : '', $max) ?? '';
		}
		foreach (['fen' => Tasks::FEN, 'pic' => Tasks::FEN, 'last' => '/^' . Tasks::MOVE . '$/D'] as $k => $is) {
			$v = $in[$k] ?? '';
			if ($v !== '' && (!is_string($v) || preg_match($is, $v) !== 1)) {
				return null;
			}
			$out[$k] = $v;
		}
		return $out;
	}

	/**
	 * Züge als Liste: [Vorgänger, Zug, Zeichen, Kommentar, Felder und Pfeile]. Der erste Eintrag ist der Anfang der Partie.
	 * Der erste Nachfolger ist die Partie, jeder weitere eine Variante. Ob die Züge möglich sind, prüft das Brett.
	 */
	public static function nodes(array $in): ?array {
		$in = array_values($in);
		if (!$in || count($in) > self::NODES) {
			return null;
		}
		$out = [];
		foreach ($in as $i => $n) {
			$n = is_array($n) ? array_values($n) : [];
			[$from, $move, $sign, $text, $marks] = $n + [null, null, '', '', ''];
			$ok = $i === 0 ? $from === -1 && $move === '' && $sign === ''
				: is_int($from) && $from >= 0 && $from < $i && is_string($move) && preg_match('/^' . Tasks::MOVE . '$/D', $move) === 1 && in_array($sign, self::SIGNS, true);
			$clean = $text === '' ? '' : Tasks::text($text, self::TEXT);
			if (!$ok || $clean === null || !is_string($marks) || ($marks !== '' && preg_match('/^' . self::MARK . '(?: ' . self::MARK . '){0,63}$/D', $marks) !== 1)) {
				return null;
			}
			$out[] = [$from, $move, $sign, $clean, $marks];
		}
		return $out;
	}

	/** Speichern. rev ist der Stand, den man geändert hat: Ist er überholt, kommt nichts durcheinander. null: ungültig, []: überholt */
	public function save(string $uid, int $id, int $rev, int $talk, array $info, array $nodes, int $now): ?array {
		$info = self::info($info);
		$nodes = self::nodes($nodes);
		if (!$info || !$nodes || !$this->groups->any($uid)) {
			return null;
		}
		$row = ['info' => self::string($info), 'nodes' => self::string($nodes), 'changed' => $now];
		if (strlen($row['nodes']) > self::BYTES) {
			return null;
		}
		$q = $this->db->getQueryBuilder();
		if ($id) {
			if (!$this->alive(['id' => $id, 'owner_uid' => $uid])) {
				return null;
			}
			$q->update('st_sheets');
			foreach ($row + ['rev' => $rev + 1] as $k => $v) {
				$q->set($k, $this->value($q, $v));
			}
			return $this->only($q, ['id' => $id, 'owner_uid' => $uid, 'rev' => $rev])->executeStatement() ? ['id' => $id, 'rev' => $rev + 1] : [];
		}
		if (($talk && !$this->talk($uid, $talk)) || count($this->fetch('st_sheets', ['owner_uid' => $uid], ['id'])) >= self::MAX) {
			return null;
		}
		$q->insert('st_sheets')->values(array_map(fn ($v) => $this->value($q, $v), $row + ['owner_uid' => $uid, 'talk_id' => $talk, 'rev' => 1]));
		$q->executeStatement();
		return ['id' => (int)$q->getLastInsertId(), 'rev' => 1];
	}

	/** Die eigenen, zuletzt geändert zuerst, ohne die Züge. */
	public function own(string $uid): array {
		if (!$this->groups->any($uid)) {
			return [];
		}
		$to = [];
		foreach ($this->fetch('st_sheet_groups', ['owner_uid' => $uid]) as $g) {
			$to[(int)$g['sheet_id']][] = (string)$g['group_id'];
		}
		$rows = $this->alive(['owner_uid' => $uid], ['id', 'owner_uid', 'talk_id', 'info', 'rev', 'changed']);
		usort($rows, fn (array $a, array $b) => [(int)$b['changed'], (int)$b['id']] <=> [(int)$a['changed'], (int)$a['id']]);
		return array_map(fn (array $r) => $this->forOwner($r, $to[(int)$r['id']] ?? []), $rows);
	}

	public function look(string $uid, int $id): ?array {
		$r = $this->groups->any($uid) ? ($this->alive(['id' => $id, 'owner_uid' => $uid])[0] ?? null) : null;
		return $r ? $this->forOwner($r, array_map(fn (array $g) => (string)$g['group_id'], $this->fetch('st_sheet_groups', ['sheet_id' => $id]))) + ['nodes' => self::json($r['nodes'])] : null;
	}

	/** Einer eigenen Gruppe geben oder wieder wegnehmen. Danach die Gruppen, die sie haben. */
	public function give(string $uid, int $id, string $gid, bool $on, int $now): ?array {
		// Wegnehmen geht auch, wenn man die Gruppe nicht mehr verwaltet.
		if (!$this->alive(['id' => $id, 'owner_uid' => $uid]) || ($on && !$this->groups->group($uid, $gid))) {
			return null;
		}
		$one = ['sheet_id' => $id, 'group_id' => $gid];
		$q = $this->db->getQueryBuilder();
		if (!$on) {
			$this->only($q->delete('st_sheet_groups'), $one)->executeStatement();
		} elseif (!$this->fetch('st_sheet_groups', $one)) {
			$q->insert('st_sheet_groups')->values(array_map(fn ($v) => $this->value($q, $v), $one + ['owner_uid' => $uid, 'given' => $now]));
			$this->once($q);
		}
		return array_map(fn (array $g) => (string)$g['group_id'], $this->fetch('st_sheet_groups', ['sheet_id' => $id]));
	}

	public function delete(string $uid, int $id): bool {
		if (!$this->fetch('st_sheets', ['id' => $id, 'owner_uid' => $uid], ['id'])) {
			return false;
		}
		$this->drop($id);
		return true;
	}

	/** Was die eigenen Dozenten einem gegeben haben, das Neueste zuerst, ohne die Züge. */
	public function mine(string $uid): array {
		$given = [];
		foreach ($uid === '' ? [] : $this->groups->over($uid) as $t) {
			foreach ($this->fetch('st_sheet_groups', ['owner_uid' => $t['uid']]) as $g) {
				if ($this->sees($uid, $g)) {
					$given[(int)$g['sheet_id']] = max($given[(int)$g['sheet_id']] ?? 0, (int)$g['given']);
				}
			}
		}
		if (!$given) {
			return [];
		}
		$seen = array_map(fn (array $r) => (int)$r['sheet_id'], $this->fetch('st_sheet_seen', ['user_id' => $uid]));
		$out = [];
		foreach ($given as $id => $at) {
			foreach ($this->alive(['id' => $id], ['id', 'owner_uid', 'talk_id', 'info', 'rev', 'changed']) as $r) {
				$out[] = $this->forLearner($r) + ['given' => $at, 'new' => !in_array($id, $seen, true)];
			}
		}
		usort($out, fn (array $a, array $b) => [$b['given'], $b['id']] <=> [$a['given'], $a['id']]);
		return $out;
	}

	/** Eine davon mit allen Zügen. */
	public function read(string $uid, int $id): ?array {
		foreach ($uid === '' ? [] : $this->fetch('st_sheet_groups', ['sheet_id' => $id]) as $g) {
			if ($this->sees($uid, $g) && ($r = $this->alive(['id' => $id])[0] ?? null)) {
				return $this->forLearner($r) + ['nodes' => self::json($r['nodes'])];
			}
		}
		return null;
	}

	public function seen(string $uid, int $id): bool {
		if (!$this->read($uid, $id)) {
			return false;
		}
		$one = ['sheet_id' => $id, 'user_id' => $uid];
		if (!$this->fetch('st_sheet_seen', $one)) {
			$q = $this->db->getQueryBuilder();
			$q->insert('st_sheet_seen')->values(array_map(fn ($v) => $this->value($q, $v), $one));
			$this->once($q);
		}
		return true;
	}

	/** Einmal am Tag (LoadNews): was zu einer zurückgenommenen Partie gehört, und Reste gelöschter Konten. */
	public function clean(): void {
		$this->alive([], ['id', 'owner_uid', 'talk_id']);
		$there = array_map(fn (array $r) => (int)$r['id'], $this->fetch('st_sheets', [], ['id']));
		foreach (['st_sheet_groups', 'st_sheet_seen'] as $table) {
			$q = $this->db->getQueryBuilder();
			$q->selectDistinct('sheet_id')->from($table);
			foreach ($this->rows($q) as $r) {
				if (!in_array((int)$r['sheet_id'], $there, true)) {
					$d = $this->db->getQueryBuilder();
					$this->only($d->delete($table), ['sheet_id' => (int)$r['sheet_id']])->executeStatement();
				}
			}
		}
	}

	private function forOwner(array $r, array $groups): array {
		return ['id' => (int)$r['id'], 'rev' => (int)$r['rev'], 'changed' => (int)$r['changed'], 'talk' => (int)$r['talk_id'], 'groups' => $groups] + self::json($r['info']);
	}

	private function forLearner(array $r): array {
		$info = self::json($r['info']);
		if ((int)$r['talk_id']) {
			$info = array_fill_keys(self::HIDDEN, '') + $info;
		}
		return ['id' => (int)$r['id'], 'from' => ['uid' => (string)$r['owner_uid'], 'name' => $this->groups->name((string)$r['owner_uid'])]] + $info;
	}

	/** Verwaltet der Dozent die Gruppe noch, und ist die Person noch darin? */
	private function sees(string $uid, array $g): bool {
		$group = $uid === $g['owner_uid'] ? null : $this->groups->group((string)$g['owner_uid'], (string)$g['group_id']);
		return $group && $this->groups->member($group, $uid);
	}

	/** Zeigt jemand dem Dozenten diese Partie noch? */
	private function talk(string $uid, int $talk): bool {
		$r = $this->fetch('st_game_talks', ['id' => $talk, 'teacher_uid' => $uid], ['user_id'])[0] ?? null;
		return $r && $this->groups->between($uid, (string)$r['user_id']);
	}

	/** Analysen, die es noch geben darf. Ist die gezeigte Partie zurückgenommen, wird die Analyse hier gelöscht. */
	private function alive(array $where, array $cols = ['*']): array {
		$out = [];
		foreach ($this->fetch('st_sheets', $where, $cols) as $r) {
			if (!(int)$r['talk_id'] || $this->talk((string)$r['owner_uid'], (int)$r['talk_id'])) {
				$out[] = $r;
			} elseif (!$this->fetch('st_game_talks', ['id' => (int)$r['talk_id']], ['id'])) {
				$this->drop((int)$r['id']);
			}
		}
		return $out;
	}

	private function drop(int $id): void {
		foreach (['st_sheet_seen' => 'sheet_id', 'st_sheet_groups' => 'sheet_id', 'st_sheets' => 'id'] as $table => $key) {
			$q = $this->db->getQueryBuilder();
			$this->only($q->delete($table), [$key => $id])->executeStatement();
		}
	}

	/** Zwei schnelle Tipps: Steht es schon da, ist es gut. */
	private function once(IQueryBuilder $q): void {
		try {
			$q->executeStatement();
		} catch (\OCP\DB\Exception $e) {
			if ($e->getReason() !== \OCP\DB\Exception::REASON_UNIQUE_CONSTRAINT_VIOLATION) {
				throw $e;
			}
		}
	}

	private static function string(array $a): string {
		return json_encode($a, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
	}

	private static function json(?string $s): array {
		$a = json_decode((string)$s, true);
		return is_array($a) ? $a : [];
	}

	private function value(IQueryBuilder $q, int|string $v): string {
		return $q->createNamedParameter($v, is_int($v) ? IQueryBuilder::PARAM_INT : IQueryBuilder::PARAM_STR);
	}

	private function fetch(string $table, array $where, array $cols = ['*']): array {
		$q = $this->db->getQueryBuilder();
		$q->select(...$cols)->from($table)->orderBy('id', 'ASC');
		return $this->rows($this->only($q, $where));
	}

	private function rows(IQueryBuilder $q): array {
		$result = $q->executeQuery();
		$rows = $result->fetchAll();
		$result->closeCursor();
		return $rows;
	}

	private function only(IQueryBuilder $q, array $where): IQueryBuilder {
		foreach ($where as $k => $v) {
			$q->andWhere($q->expr()->eq($k, $this->value($q, $v)));
		}
		return $q;
	}
}
