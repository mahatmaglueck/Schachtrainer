<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Service;

use OCP\DB\QueryBuilder\IQueryBuilder;
use OCP\IDBConnection;

/**
 * Gemeinsam lösen: Der Dozent zeigt in der Stunde eine Stellung, alle in der Gruppe ziehen am eigenen Gerät, dann löst er auf.
 * Je Gruppe läuft höchstens eine. Wer was gezogen hat, erfährt niemand: Der Dozent bekommt vorher nur die Anzahl, danach alle, wie oft welcher Zug kam.
 * Die Lösung geht erst mit dem Auflösen hinaus. Mit der nächsten Stellung oder dem Beenden sind die Züge gelöscht.
 */
class Live {
	/** Länger dauert keine Stunde. Danach gilt eine vergessene Stellung als beendet. */
	public const LAST = 3 * 3600;

	public function __construct(private IDBConnection $db, private Groups $groups) {
	}

	/** Eine Stellung zeigen, die vorige dieser Gruppe ist damit beendet. last: der Zug davor, line: die Lösung */
	public function start(string $uid, string $gid, string $fen, string $last, string $line, int $now): ?array {
		if (!$this->groups->group($uid, $gid) || preg_match(Tasks::FEN, $fen) !== 1 || ($last !== '' && !self::moves($last, 1)) || !self::moves($line, 15)) {
			return null;
		}
		foreach ($this->rows(['group_id' => $gid], 0) as $r) {
			$this->drop((int)$r['id']);
		}
		$q = $this->db->getQueryBuilder();
		$row = ['owner_uid' => $uid, 'group_id' => $gid, 'fen' => $fen, 'last' => $last, 'line' => $line, 'created' => $now];
		$q->insert('st_live')->values(array_map(fn ($v) => $q->createNamedParameter($v, is_int($v) ? IQueryBuilder::PARAM_INT : IQueryBuilder::PARAM_STR), $row));
		try {
			$q->executeStatement();
		} catch (\OCP\DB\Exception $e) {
			// Zwei Dozenten starten im selben Augenblick: Eine Stellung läuft, die andere nicht.
			if ($e->getReason() !== \OCP\DB\Exception::REASON_UNIQUE_CONSTRAINT_VIOLATION) {
				throw $e;
			}
		}
		$r = $this->rows(['group_id' => $gid, 'owner_uid' => $uid], $now)[0] ?? null;
		return $r ? $this->forTeacher($r) : null;
	}

	/** Was man selbst gerade zeigt, damit man nach einem Neuladen zurückfindet. */
	public function running(string $uid, int $now): array {
		return array_map($this->forTeacher(...), array_values(array_filter($this->rows(['owner_uid' => $uid], $now), fn (array $r) => $this->groups->group($uid, (string)$r['group_id']) !== null)));
	}

	public function look(string $uid, int $id, int $now): ?array {
		$r = $this->own($uid, $id, $now);
		return $r ? $this->forTeacher($r) : null;
	}

	/** Auflösen. Ab jetzt nimmt der Server keinen Zug mehr an. */
	public function show(string $uid, int $id, int $now): ?array {
		$r = $this->own($uid, $id, $now);
		if (!$r) {
			return null;
		}
		$q = $this->db->getQueryBuilder();
		$this->only($q->update('st_live')->set('shown', $q->createNamedParameter(1, IQueryBuilder::PARAM_INT)), ['id' => $id])->executeStatement();
		return $this->forTeacher(['shown' => 1] + $r);
	}

	/** Beenden geht auch, wenn man die Gruppe nicht mehr verwaltet: Es löscht nur das Eigene. */
	public function end(string $uid, int $id): bool {
		if (!$this->rows(['id' => $id, 'owner_uid' => $uid], 0)) {
			return false;
		}
		$this->drop($id);
		return true;
	}

	/** Was die eigenen Dozenten gerade zeigen. Vor dem Auflösen ohne Lösung und ohne die Züge der anderen. */
	public function mine(string $uid, int $now): array {
		$out = [];
		// Meist läuft nichts, dann ist hier schon Schluss.
		foreach ($uid === '' ? [] : $this->rows([], $now) as $r) {
			if ($this->sees($uid, $r)) {
				$own = $this->fetch('st_live_moves', ['live_id' => (int)$r['id'], 'user_id' => $uid])[0]['move'] ?? '';
				$out[] = $this->view($r) + ['mine' => (string)$own, 'from' => ['uid' => (string)$r['owner_uid'], 'name' => $this->groups->name((string)$r['owner_uid'])]];
			}
		}
		return $out;
	}

	/** Der eigene Zug. Bis zum Auflösen lässt er sich ändern. */
	public function move(string $uid, int $id, string $move, int $now): bool {
		$r = $uid === '' ? null : ($this->rows(['id' => $id], $now)[0] ?? null);
		if (!$r || (int)$r['shown'] || !self::moves($move, 1) || !$this->sees($uid, $r)) {
			return false;
		}
		$one = ['live_id' => $id, 'user_id' => $uid];
		$q = $this->db->getQueryBuilder();
		if (!$this->fetch('st_live_moves', $one)) {
			$q->insert('st_live_moves')->values(['live_id' => $q->createNamedParameter($id, IQueryBuilder::PARAM_INT), 'user_id' => $q->createNamedParameter($uid), 'move' => $q->createNamedParameter($move)]);
			try {
				$q->executeStatement();
				return true;
			} catch (\OCP\DB\Exception $e) {
				// Zwei schnelle Züge: Der spätere gilt.
				if ($e->getReason() !== \OCP\DB\Exception::REASON_UNIQUE_CONSTRAINT_VIOLATION) {
					throw $e;
				}
				$q = $this->db->getQueryBuilder();
			}
		}
		$this->only($q->update('st_live_moves')->set('move', $q->createNamedParameter($move)), $one)->executeStatement();
		return true;
	}

	/** Einmal am Tag (LoadNews): Vergessenes löschen. */
	public function clean(int $now): void {
		// Erst die Züge lesen, dann die Stellungen: So gilt eine, die gerade erst beginnt, nicht als verschwunden.
		$q = $this->db->getQueryBuilder();
		$q->selectDistinct('live_id')->from('st_live_moves');
		$result = $q->executeQuery();
		$ids = array_map('intval', array_column($result->fetchAll(), 'live_id'));
		$result->closeCursor();
		$all = $this->rows([], 0);
		$old = array_filter($all, fn (array $r) => (int)$r['created'] <= $now - self::LAST);
		// Auch Züge ohne Stellung, etwa wenn das Konto des Dozenten gelöscht wurde
		foreach ([...array_column($old, 'id'), ...array_diff($ids, array_map('intval', array_column($all, 'id')))] as $id) {
			$this->drop((int)$id);
		}
	}

	private static function moves(string $s, int $max): bool {
		return preg_match('/^' . Tasks::MOVE . '( ' . Tasks::MOVE . '){0,' . ($max - 1) . '}$/D', $s) === 1;
	}

	private function own(string $uid, int $id, int $now): ?array {
		$r = $this->rows(['id' => $id, 'owner_uid' => $uid], $now)[0] ?? null;
		return $r && $this->groups->group($uid, (string)$r['group_id']) ? $r : null;
	}

	/** Ist jemand in der Gruppe, und verwaltet der Dozent sie noch? Man selbst zieht nicht mit. */
	private function sees(string $uid, array $r): bool {
		$group = $uid === $r['owner_uid'] ? null : $this->groups->group((string)$r['owner_uid'], (string)$r['group_id']);
		return $group && $this->groups->member($group, $uid);
	}

	private function forTeacher(array $r): array {
		$n = count($this->fetch('st_live_moves', ['live_id' => (int)$r['id']]));
		return $this->view($r) + ['group' => (string)$r['group_id'], 'n' => $n];
	}

	private function view(array $r): array {
		$out = ['id' => (int)$r['id'], 'fen' => (string)$r['fen'], 'last' => (string)$r['last'], 'shown' => (int)$r['shown'] === 1];
		if (!$out['shown']) {
			return $out;
		}
		$count = array_count_values(array_column($this->fetch('st_live_moves', ['live_id' => $out['id']]), 'move'));
		// Gleich häufige nach dem Zug geordnet, nicht danach, wer zuerst da war
		ksort($count);
		arsort($count);
		return $out + ['line' => (string)$r['line'], 'moves' => array_map(null, array_map('strval', array_keys($count)), array_values($count))];
	}

	private function drop(int $id): void {
		foreach (['st_live_moves' => 'live_id', 'st_live' => 'id'] as $table => $key) {
			$q = $this->db->getQueryBuilder();
			$this->only($q->delete($table), [$key => $id])->executeStatement();
		}
	}

	/** Laufende, die jüngste zuerst. now 0: auch vergessene */
	private function rows(array $where, int $now): array {
		return array_values(array_filter($this->fetch('st_live', $where), fn (array $r) => !$now || (int)$r['created'] > $now - self::LAST));
	}

	private function fetch(string $table, array $where): array {
		$q = $this->db->getQueryBuilder();
		$q->select('*')->from($table)->orderBy('id', 'DESC');
		$result = $this->only($q, $where)->executeQuery();
		$rows = $result->fetchAll();
		$result->closeCursor();
		return $rows;
	}

	private function only(IQueryBuilder $q, array $where): IQueryBuilder {
		foreach ($where as $k => $v) {
			$q->andWhere($q->expr()->eq($k, $q->createNamedParameter($v, is_int($v) ? IQueryBuilder::PARAM_INT : IQueryBuilder::PARAM_STR)));
		}
		return $q;
	}
}
