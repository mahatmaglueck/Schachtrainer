<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Service;

use OCP\DB\QueryBuilder\IQueryBuilder;
use OCP\IDBConnection;

/**
 * Aufgaben aus dem Dozenten-Bereich. Jede Abfrage prüft neu, ob die Gruppe noch zu diesem Dozenten und die Person noch zur Gruppe gehört.
 * Wer geht, verschwindet damit sofort. Gespeichert ist nur die Aufgabe selbst und wie weit jemand damit ist, sonst nichts über die Lernenden.
 * Bei einer Partie mit Fragen kommen die Antworten dazu. Lesen kann sie nur, wer die Aufgabe gegeben hat. Gelöscht werden sie mit der Aufgabe,
 * mit dem Konto und spätestens am Tag, nachdem jemand die Gruppe verlassen hat oder die Aufgabe abgelaufen ist (clean).
 */
class Tasks {
	/** Endspiele wie ENDG in src/app/13-endspiele.js */
	public const ENDS = ['kqk', 'krk', 'krrk', 'kpk', 'kpkd', 'lucena', 'philidor', 'zwei', 'ecke', 'lauf', 'bruch', 'fern', 'tempo', 'halt'];
	/** Eröffnungen wie REP und Lernkarten wie data/skills.json, gezählt */
	public const OPENINGS = 4;
	public const SKILLS = 48;
	/** So viele Tage nach dem Termin steht eine offene Aufgabe noch da. */
	private const LATE = 7;
	/** Partie mit Fragen: so viele Fragen, Halbzüge und Zeichen höchstens */
	public const QUESTIONS = 30;
	private const PLIES = 600;
	public const TEXT = 1000;
	public const FEN = '#^[rnbqkpRNBQKP1-8/]{15,90} [wb] [KQA-Hkqa-h-]{1,4} [a-h1-8-]{1,2} \d{1,3} \d{1,4}$#D';
	public const MOVE = '[a-h][1-8][a-h][1-8][qrbn]?';

	public function __construct(private IDBConnection $db, private Groups $groups) {
	}

	/** Die Aufgabe, wie sie gespeichert wird, oder null, wenn etwas nicht stimmt. */
	public static function check(string $kind, string $item, int $goal, string $due, string $fen, string $moves, int $now, array $quiz = []): ?array {
		$moves = trim($moves);
		$quiz = $kind === 'game' && $item === '' ? self::quiz($quiz) : null;
		$known = match ($kind) {
			'tac' => isset(Puzzles::THEMES[$item]),
			'end' => in_array($item, self::ENDS, true),
			'opening' => preg_match('/^\d$/D', $item) === 1 && (int)$item < self::OPENINGS,
			'card' => preg_match('/^[1-9]\d?$/D', $item) === 1 && (int)$item <= self::SKILLS,
			'pos' => $item === '' && preg_match(self::FEN, $fen) === 1
				&& preg_match('/^[a-h][1-8][a-h][1-8][qrbn]?( [a-h][1-8][a-h][1-8][qrbn]?){1,7}$/D', $moves) === 1,
			'game' => $quiz !== null,
			default => false,
		};
		$day = \DateTimeImmutable::createFromFormat('!Y-m-d', $due, new \DateTimeZone('UTC'));
		// Je nach Zeitzone ist es beim Dozenten schon morgen oder noch gestern.
		if (!$known || !$day || $day->format('Y-m-d') !== $due || $due < gmdate('Y-m-d', $now - 86400) || $due > gmdate('Y-m-d', $now + 366 * 86400)
			|| $goal < 1 || $goal > (in_array($kind, ['tac', 'card'], true) ? 10 : 1)) {
			return null;
		}
		if ($quiz) {
			return ['kind' => $kind, 'quiz' => json_encode($quiz, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR), 'goal' => count($quiz['q']), 'due' => $due];
		}
		$own = $kind === 'pos';
		return ['kind' => $kind, 'item' => $own ? null : $item, 'fen' => $own ? $fen : null, 'moves' => $own ? $moves : null, 'goal' => $goal, 'due' => $due];
	}

	/** Text ohne Steuerzeichen, höchstens so lang, oder null, wenn nichts übrig bleibt. */
	public static function text(mixed $s, int $max): ?string {
		$s = is_string($s) && mb_check_encoding($s, 'UTF-8') ? trim((string)preg_replace('/[^\P{Cc}\n]+/u', '', $s)) : '';
		return $s === '' || mb_strlen($s) > $max ? null : $s;
	}

	/** Eine Partie, nur mit den bekannten Feldern: Züge wie „e2e4“, Namen, Ort, Datum, Ergebnis. fen nur, wenn sie nicht in der Grundstellung beginnt. */
	public static function game(array $in): ?array {
		$out = ['moves' => is_string($in['moves'] ?? null) ? $in['moves'] : ''];
		if (preg_match('/^' . self::MOVE . '( ' . self::MOVE . ')*$/D', $out['moves']) !== 1 || self::plies($out) > self::PLIES) {
			return null;
		}
		foreach (['white' => 80, 'black' => 80, 'event' => 120, 'date' => 10, 'result' => 7] as $k => $max) {
			$out[$k] = self::text(is_string($in[$k] ?? null) ? mb_substr($in[$k], 0, $max) : '', $max) ?? '';
		}
		$fen = $in['fen'] ?? '';
		return $fen === '' ? $out : (is_string($fen) && preg_match(self::FEN, $fen) === 1 ? $out + ['fen' => $fen] : null);
	}

	public static function plies(array $game): int {
		return substr_count($game['moves'], ' ') + 1;
	}

	/**
	 * Partie und Fragen, nur mit den bekannten Feldern. Ob die Züge möglich sind, prüft das Brett.
	 * at: nach so vielen Halbzügen, k: pick (Auswahl), text (eigene Worte) oder move (Zug). o: Antworten mit richtig oder falsch, m: richtige Züge
	 */
	public static function quiz(array $in): ?array {
		// Fragen gibt es nur zu Partien aus der Grundstellung.
		$out = self::game(['fen' => ''] + $in);
		if (!$out) {
			return null;
		}
		$n = self::plies($out);
		$q = is_array($in['q'] ?? null) ? array_values($in['q']) : [];
		if (!$q || count($q) > self::QUESTIONS) {
			return null;
		}
		$last = 0;
		foreach ($q as $f) {
			$at = is_array($f) ? ($f['at'] ?? null) : null;
			$t = is_array($f) ? self::text($f['t'] ?? null, 300) : null;
			$k = is_array($f) ? ($f['k'] ?? '') : '';
			if (!is_int($at) || $at < $last || $at > $n || $t === null) {
				return null;
			}
			$last = $at;
			$new = ['at' => $at, 'k' => $k, 't' => $t];
			if ($k === 'pick') {
				$o = is_array($f['o'] ?? null) ? array_values($f['o']) : [];
				$new['o'] = array_map(fn ($x) => [self::text(is_array($x) ? ($x[0] ?? null) : null, 120), is_array($x) && ($x[1] ?? false) === true], $o);
				if (count($o) < 2 || count($o) > 6 || in_array(null, array_column($new['o'], 0), true) || !in_array(true, array_column($new['o'], 1), true)) {
					return null;
				}
			} elseif ($k === 'move') {
				$new['m'] = is_array($f['m'] ?? null) ? array_values($f['m']) : [];
				if (!$new['m'] || count($new['m']) > 6) {
					return null;
				}
				foreach ($new['m'] as $m) {
					if (!is_string($m) || preg_match('/^' . self::MOVE . '$/D', $m) !== 1) {
						return null;
					}
				}
			} elseif ($k !== 'text') {
				return null;
			}
			$out['q'][] = $new;
		}
		return $out;
	}

	/** Passt die Antwort zur Frage? Auswahl: Nummern der angekreuzten Antworten, Zug: „e2e4“, sonst eigene Worte. */
	private static function answer(array $q, mixed $a): int|string|array|null {
		if ($q['k'] === 'pick') {
			$a = is_array($a) ? array_values(array_unique($a, SORT_REGULAR)) : [];
			sort($a);
			return $a && !array_filter($a, fn ($i) => !is_int($i) || !isset($q['o'][$i])) ? $a : null;
		}
		return $q['k'] === 'move' ? (is_string($a) && preg_match('/^' . self::MOVE . '$/D', $a) === 1 ? $a : null) : self::text($a, self::TEXT);
	}

	/**
	 * Aufgabe an Mitglieder einer eigenen Gruppe. Eine fremde Gruppe oder eine Person von außerhalb lehnt alles ab.
	 * @param string[] $to
	 */
	public function give(string $owner, string $gid, array $to, array $task, int $now): ?int {
		$group = $this->groups->group($owner, $gid);
		$to = array_values(array_unique($to));
		if (!$group || !$to || count($to) > Groups::MAX) {
			return null;
		}
		foreach ($to as $uid) {
			if (!$this->groups->member($group, $uid)) {
				return null;
			}
		}
		$this->db->beginTransaction();
		try {
			$id = $this->insert('st_tasks', ['owner_uid' => $owner, 'group_id' => $gid, 'created' => $now] + $task);
			foreach ($to as $uid) {
				$this->insert('st_task_people', ['task_id' => $id, 'owner_uid' => $owner, 'user_id' => $uid]);
			}
			$this->db->commit();
			return $id;
		} catch (\Throwable $e) {
			$this->db->rollBack();
			throw $e;
		}
	}

	/**
	 * Laufende Aufgaben eines Dozenten in den Gruppen, die er jetzt verwaltet: Gruppe → Aufgaben, die dringendste zuerst.
	 * Wer noch offen ist, steht nur in „to“. Wie viele jemand gelöst hat, erfährt der Dozent nicht. Zu einer Partie mit Fragen bekommt er die Antworten.
	 */
	public function given(string $owner, int $now): array {
		$q = $this->db->getQueryBuilder();
		$q->select('id', 'group_id', 'kind', 'item', 'fen', 'moves', 'quiz', 'goal', 'due')->from('st_tasks')
			->where($q->expr()->eq('owner_uid', $q->createNamedParameter($owner)))
			->andWhere($q->expr()->gte('due', $q->createNamedParameter($this->oldest($now))))
			->orderBy('due', 'ASC')->addOrderBy('id', 'ASC');
		$tasks = [];
		foreach ($this->rows($q) as $r) {
			$tasks[(int)$r['id']] = $r;
		}
		if (!$tasks) {
			return [];
		}
		$q = $this->db->getQueryBuilder();
		$q->select('task_id', 'user_id', 'n', 'done', 'answers')->from('st_task_people')
			->where($q->expr()->eq('owner_uid', $q->createNamedParameter($owner)));
		$who = $said = [];
		foreach ($this->rows($q) as $r) {
			$who[(int)$r['task_id']][(string)$r['user_id']] = (int)$r['done'] ? 'done' : ((int)$r['n'] ? 'begun' : 'open');
			$said[(int)$r['task_id']][(string)$r['user_id']] = self::json($r['answers']);
		}
		$out = [];
		foreach ($tasks as $id => $r) {
			$group = $this->groups->group($owner, (string)$r['group_id']);
			// PHP macht aus einer Kennung nur aus Ziffern eine Zahl, deshalb die Umwandlung.
			$people = $group ? array_filter($who[$id] ?? [], fn (int|string $u) => (bool)$this->groups->member($group, (string)$u), ARRAY_FILTER_USE_KEY) : [];
			if ($people) {
				$uids = fn (array $a): array => array_map('strval', array_keys($a));
				$out[(string)$r['group_id']][] = $this->view($r) + ['to' => $uids($people),
					'begun' => $uids(array_filter($people, fn (string $s) => $s === 'begun')), 'done' => $uids(array_filter($people, fn (string $s) => $s === 'done'))]
					// Als Liste in der Reihenfolge von „to“: Eine Kennung nur aus Ziffern würde als Schlüssel sonst zur Zahl.
					+ ($r['kind'] === 'game' ? ['answers' => array_map(fn (int|string $u) => $said[$id][$u], array_keys($people))] : []);
			}
		}
		return $out;
	}

	/** Zurücknehmen, nur die eigene. Damit ist auch der Stand der Lernenden dazu weg. */
	public function take(string $owner, int $id): bool {
		$gone = 0;
		foreach (['st_task_people' => 'task_id', 'st_tasks' => 'id'] as $table => $column) {
			$q = $this->db->getQueryBuilder();
			$q->delete($table)->where($q->expr()->eq($column, $q->createNamedParameter($id, IQueryBuilder::PARAM_INT)))
				->andWhere($q->expr()->eq('owner_uid', $q->createNamedParameter($owner)));
			$gone = $q->executeStatement();
		}
		return $gone > 0;
	}

	/** Offene Aufgaben einer Person, mit dem Namen des Dozenten. Nur aus Gruppen, in denen beide noch sind. */
	public function mine(string $uid, int $now): array {
		$out = [];
		foreach ($this->own($uid) as $r) {
			if ((int)$r['done'] || $r['due'] < $this->oldest($now)) {
				continue;
			}
			if ($from = $this->from($r, $uid)) {
				$out[] = $this->view($r) + ['n' => (int)$r['n'], 'from' => $from, 'created' => (int)$r['created']]
					+ ($r['kind'] === 'game' ? ['answers' => self::json($r['answers'])] : []);
			}
		}
		return $out;
	}

	/**
	 * Stand melden. Er wächst nur, so schadet es nicht, wenn eine Meldung doppelt oder verspätet ankommt.
	 * Bei einer Partie mit Fragen zählen die Antworten von der ersten an. Was schon beantwortet ist, bleibt, wie es war.
	 */
	public function progress(string $uid, int $id, int $n, int $now, array $answers = []): bool {
		foreach ($this->own($uid, $id) as $r) {
			if (!$this->from($r, $uid)) {
				return false;
			}
			$said = null;
			if ($r['kind'] === 'game') {
				$said = self::json($r['answers']);
				foreach (array_slice(self::json($r['quiz'])['q'], count($said)) as $q) {
					$a = $answers[count($said)] ?? null;
					if ($a === null) {
						break;
					}
					if (($a = self::answer($q, $a)) === null) {
						return false;
					}
					$said[] = $a;
				}
				$n = count($said);
			}
			$n = min($n, (int)$r['goal']);
			if ($n > (int)$r['n']) {
				$q = $this->db->getQueryBuilder();
				$q->update('st_task_people')->set('n', $q->createNamedParameter($n, IQueryBuilder::PARAM_INT))
					->set('done', $q->createNamedParameter($n >= (int)$r['goal'] ? $now : 0, IQueryBuilder::PARAM_INT))
					->where($q->expr()->eq('task_id', $q->createNamedParameter($id, IQueryBuilder::PARAM_INT)))
					->andWhere($q->expr()->eq('user_id', $q->createNamedParameter($uid)))
					->andWhere($q->expr()->lt('n', $q->createNamedParameter($n, IQueryBuilder::PARAM_INT)));
				if ($said !== null) {
					$q->set('answers', $q->createNamedParameter(json_encode($said, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR)));
				}
				$q->executeStatement();
			}
			return true;
		}
		return false;
	}

	/** Einmal am Tag (LoadNews): Abgelaufene Aufgaben und der Stand von allen, die nicht mehr in der Gruppe sind, werden gelöscht. */
	public function clean(int $now): void {
		$q = $this->db->getQueryBuilder();
		$q->select('id', 'owner_uid', 'group_id', 'due')->from('st_tasks');
		foreach ($this->rows($q) as $t) {
			if ($t['due'] < $this->oldest($now)) {
				$this->take((string)$t['owner_uid'], (int)$t['id']);
				continue;
			}
			$group = $this->groups->group((string)$t['owner_uid'], (string)$t['group_id']);
			$q = $this->db->getQueryBuilder();
			$q->select('id', 'user_id')->from('st_task_people')->where($q->expr()->eq('task_id', $q->createNamedParameter((int)$t['id'], IQueryBuilder::PARAM_INT)));
			foreach ($group ? $this->rows($q) : [] as $p) {
				if ($this->groups->left($group, (string)$p['user_id'])) {
					$d = $this->db->getQueryBuilder();
					$d->delete('st_task_people')->where($d->expr()->eq('id', $d->createNamedParameter((int)$p['id'], IQueryBuilder::PARAM_INT)));
					$d->executeStatement();
				}
			}
		}
	}

	private static function json(?string $s): array {
		$a = json_decode((string)$s, true);
		return is_array($a) ? $a : [];
	}

	private function own(string $uid, ?int $id = null): array {
		$q = $this->db->getQueryBuilder();
		$q->select('t.id', 't.owner_uid', 't.group_id', 't.kind', 't.item', 't.fen', 't.moves', 't.quiz', 't.goal', 't.due', 't.created', 'p.n', 'p.done', 'p.answers')
			->from('st_task_people', 'p')->innerJoin('p', 'st_tasks', 't', $q->expr()->eq('p.task_id', 't.id'))
			->where($q->expr()->eq('p.user_id', $q->createNamedParameter($uid)));
		if ($id !== null) {
			$q->andWhere($q->expr()->eq('t.id', $q->createNamedParameter($id, IQueryBuilder::PARAM_INT)));
		}
		$q->orderBy('t.due', 'ASC')->addOrderBy('t.id', 'ASC');
		return $this->rows($q);
	}

	/** Von wem und aus welcher Gruppe, oder null, wenn einer von beiden nicht mehr dazugehört. */
	private function from(array $r, string $uid): ?array {
		$group = $this->groups->group((string)$r['owner_uid'], (string)$r['group_id']);
		return $group && $this->groups->member($group, $uid)
			? ['uid' => (string)$r['owner_uid'], 'name' => $this->groups->name((string)$r['owner_uid']), 'group' => $group->getDisplayName()] : null;
	}

	private function view(array $r): array {
		return ['id' => (int)$r['id'], 'kind' => $r['kind'], 'item' => (string)$r['item'], 'fen' => (string)$r['fen'], 'moves' => (string)$r['moves'],
			'goal' => (int)$r['goal'], 'due' => $r['due']] + ($r['kind'] === 'game' ? ['quiz' => self::json($r['quiz'])] : []);
	}

	private function oldest(int $now): string {
		return gmdate('Y-m-d', $now - self::LATE * 86400);
	}

	private function insert(string $table, array $row): int {
		$q = $this->db->getQueryBuilder();
		$q->insert($table)->values(array_map(fn ($v) => $q->createNamedParameter($v, is_int($v) ? IQueryBuilder::PARAM_INT : IQueryBuilder::PARAM_STR), $row));
		$q->executeStatement();
		return (int)$q->getLastInsertId();
	}

	private function rows(IQueryBuilder $q): array {
		$result = $q->executeQuery();
		$rows = $result->fetchAll();
		$result->closeCursor();
		return $rows;
	}
}
