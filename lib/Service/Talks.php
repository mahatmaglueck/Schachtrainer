<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Service;

use OCP\DB\QueryBuilder\IQueryBuilder;
use OCP\IDBConnection;

/**
 * Partien besprechen: Lernende zeigen ihrem Dozenten eine eigene Partie, er schreibt Anmerkungen zu den Zügen.
 * Ohne diesen Schritt ist keine Partie abrufbar. Der Dozent bekommt nur, was hier gespeichert ist, nie die Partie selbst mit Auswertung und Notizen.
 * Jede Abfrage prüft neu, ob er noch eine Gruppe verwaltet, in der die Person ist.
 */
class Talks {
	/** So lange bleibt eine besprochene Partie beim Dozenten in der Reihe. Bei den Lernenden bleibt sie, bis sie sie zurücknehmen. */
	private const KEEP = 30 * 86400;
	private const MAX = 200;

	public function __construct(private IDBConnection $db, private Groups $groups) {
	}

	/** Zeigen. Zweimal dieselbe Partie ergibt keine zweite, ihre Anmerkungen bleiben. */
	public function show(string $uid, int $game, string $teacher, array $data, int $now): ?array {
		$side = ($data['side'] ?? '') === 'b' ? 'b' : 'w';
		$data = Tasks::game($data);
		if (!$data || !$this->groups->between($teacher, $uid) || !$this->owns($uid, $game)) {
			return null;
		}
		$one = ['user_id' => $uid, 'game_id' => $game, 'teacher_uid' => $teacher];
		if (!$this->rows($one)) {
			$q = $this->db->getQueryBuilder();
			$row = $one + ['game' => json_encode($data + ['side' => $side], JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR), 'created' => $now];
			$q->insert('st_game_talks')->values(array_map(fn ($v) => $q->createNamedParameter($v, is_int($v) ? IQueryBuilder::PARAM_INT : IQueryBuilder::PARAM_STR), $row));
			try {
				$q->executeStatement();
			} catch (\OCP\DB\Exception $e) {
				// Zwei schnelle Tipps: Die andere Anfrage war zuerst da.
				if ($e->getReason() !== \OCP\DB\Exception::REASON_UNIQUE_CONSTRAINT_VIOLATION) {
					throw $e;
				}
			}
		}
		return $this->view($this->rows($one)[0]) + $this->from($teacher);
	}

	/** Was man selbst gerade zeigt, das Neueste zuerst. */
	public function mine(string $uid): array {
		$out = [];
		foreach ($this->rows(['user_id' => $uid]) as $r) {
			if ($this->groups->between((string)$r['teacher_uid'], $uid)) {
				$out[] = $this->view($r) + $this->from((string)$r['teacher_uid']) + ['new' => (int)$r['noted'] > (int)$r['seen'], 'noted' => (int)$r['noted']];
			}
		}
		return $out;
	}

	public function seen(string $uid, int $id, int $now): void {
		foreach ($this->rows(['id' => $id, 'user_id' => $uid]) as $r) {
			// Was in derselben Sekunde geschrieben wurde, gilt als gelesen: Die Seite zeigt es schon.
			$this->set($id, ['seen' => max($now, (int)$r['noted'])]);
		}
	}

	/** Zurücknehmen, nur die eigene. Die Anmerkungen gehen mit. */
	public function hide(string $uid, int $id): bool {
		return $this->delete(['id' => $id, 'user_id' => $uid]) > 0;
	}

	/** Gezeigte Partien eines Dozenten: Gruppe → Partien, erst die ohne Anmerkung. */
	public function shown(string $teacher, int $now): array {
		$out = [];
		$q = $this->db->getQueryBuilder();
		$q->select('*')->from('st_game_talks')->where($q->expr()->gte('noted', $q->createNamedParameter($now - self::KEEP, IQueryBuilder::PARAM_INT)))
			->orderBy('noted', 'DESC')->setMaxResults(self::MAX);
		foreach ([...$this->rows(['teacher_uid' => $teacher, 'noted' => 0]), ...$this->fetch($this->only($q, ['teacher_uid' => $teacher]))] as $r) {
			if ($group = $this->groups->between($teacher, (string)$r['user_id'])) {
				$out[$group->getGID()][] = $this->view($r) + ['by' => ['uid' => (string)$r['user_id'], 'name' => $this->groups->name((string)$r['user_id'])]];
			}
		}
		return $out;
	}

	/** Anmerkung schreiben, ändern oder mit leerem Text löschen. Zurück kommen alle, oder null, wenn es nicht geht. */
	public function note(string $teacher, int $id, int $ply, string $text, int $now): ?array {
		$r = $this->rows(['id' => $id, 'teacher_uid' => $teacher])[0] ?? null;
		if (!$r || !$this->groups->between($teacher, (string)$r['user_id'])) {
			return null;
		}
		$clean = Tasks::text($text, Tasks::TEXT);
		if ($ply < 0 || $ply > Tasks::plies(self::json($r['game'])) || ($clean === null && trim($text) !== '')) {
			return null;
		}
		$notes = array_values(array_filter(self::json($r['notes']), fn (array $n) => $n[0] !== $ply));
		$set = $notes ? [] : ['noted' => 0];
		if ($clean !== null) {
			$notes[] = [$ply, $clean];
			// Neu ist es auch dann, wenn in derselben Sekunde gelesen wurde.
			$set = ['noted' => max($now, (int)$r['seen'] + 1)];
		}
		usort($notes, fn (array $a, array $b) => $a[0] <=> $b[0]);
		$this->set($id, $set + ['notes' => json_encode($notes, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR)]);
		return $notes;
	}

	/** Einmal am Tag (LoadNews): Wer nichts mehr miteinander zu tun hat, von dem bleibt nichts liegen. */
	public function clean(): void {
		$q = $this->db->getQueryBuilder();
		$q->selectDistinct(['user_id', 'teacher_uid'])->from('st_game_talks');
		foreach ($this->fetch($q) as $r) {
			if ($this->groups->apart((string)$r['teacher_uid'], (string)$r['user_id'])) {
				$this->delete(['user_id' => (string)$r['user_id'], 'teacher_uid' => (string)$r['teacher_uid']]);
			}
		}
	}

	private function owns(string $uid, int $game): bool {
		$q = $this->db->getQueryBuilder();
		$q->select('id')->from('st_games')->where($q->expr()->eq('id', $q->createNamedParameter($game, IQueryBuilder::PARAM_INT)))
			->andWhere($q->expr()->eq('user_id', $q->createNamedParameter($uid)));
		return (bool)$this->fetch($q);
	}

	private function view(array $r): array {
		return ['id' => (int)$r['id'], 'game' => (int)$r['game_id'], 'notes' => self::json($r['notes'])] + self::json($r['game']);
	}

	private function from(string $teacher): array {
		return ['from' => ['uid' => $teacher, 'name' => $this->groups->name($teacher)]];
	}

	private static function json(?string $s): array {
		$a = json_decode((string)$s, true);
		return is_array($a) ? $a : [];
	}

	private function rows(array $where): array {
		$q = $this->db->getQueryBuilder();
		$q->select('*')->from('st_game_talks')->orderBy('id', 'DESC')->setMaxResults(self::MAX);
		return $this->fetch($this->only($q, $where));
	}

	private function fetch(IQueryBuilder $q): array {
		$result = $q->executeQuery();
		$rows = $result->fetchAll();
		$result->closeCursor();
		return $rows;
	}

	private function set(int $id, array $data): void {
		$q = $this->db->getQueryBuilder();
		$q->update('st_game_talks');
		foreach ($data as $k => $v) {
			$q->set($k, $q->createNamedParameter($v, is_int($v) ? IQueryBuilder::PARAM_INT : IQueryBuilder::PARAM_STR));
		}
		$this->only($q, ['id' => $id])->executeStatement();
	}

	private function delete(array $where): int {
		$q = $this->db->getQueryBuilder();
		return $this->only($q->delete('st_game_talks'), $where)->executeStatement();
	}

	private function only(IQueryBuilder $q, array $where): IQueryBuilder {
		foreach ($where as $k => $v) {
			$q->andWhere($q->expr()->eq($k, $q->createNamedParameter($v, is_int($v) ? IQueryBuilder::PARAM_INT : IQueryBuilder::PARAM_STR)));
		}
		return $q;
	}
}
