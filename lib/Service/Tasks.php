<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Service;

use OCP\DB\QueryBuilder\IQueryBuilder;
use OCP\IDBConnection;

/**
 * Aufgaben aus dem Dozenten-Bereich. Jede Abfrage prüft neu, ob die Gruppe noch zu diesem Dozenten und die Person noch zur Gruppe gehört.
 * Wer geht, verschwindet damit sofort. Gespeichert ist nur die Aufgabe selbst und wie weit jemand damit ist, sonst nichts über die Lernenden.
 */
class Tasks {
	/** Endspiele wie ENDG in src/app/13-endspiele.js */
	public const ENDS = ['kqk', 'krk', 'krrk', 'kpk', 'kpkd', 'lucena', 'philidor'];
	/** Eröffnungen wie REP und Lernkarten wie data/skills.json, gezählt */
	public const OPENINGS = 4;
	public const SKILLS = 48;
	/** So viele Tage nach dem Termin steht eine offene Aufgabe noch da. */
	private const LATE = 7;

	public function __construct(private IDBConnection $db, private Groups $groups) {
	}

	/** Die Aufgabe, wie sie gespeichert wird, oder null, wenn etwas nicht stimmt. */
	public static function check(string $kind, string $item, int $goal, string $due, string $fen, string $moves, int $now): ?array {
		$moves = trim($moves);
		$known = match ($kind) {
			'tac' => isset(Puzzles::THEMES[$item]),
			'end' => in_array($item, self::ENDS, true),
			'opening' => preg_match('/^\d$/D', $item) === 1 && (int)$item < self::OPENINGS,
			'card' => preg_match('/^[1-9]\d?$/D', $item) === 1 && (int)$item <= self::SKILLS,
			'pos' => $item === '' && preg_match('#^[rnbqkpRNBQKP1-8/]{15,90} [wb] [KQkq-]{1,4} [a-h1-8-]{1,2} \d{1,3} \d{1,4}$#D', $fen) === 1
				&& preg_match('/^[a-h][1-8][a-h][1-8][qrbn]?( [a-h][1-8][a-h][1-8][qrbn]?){1,7}$/D', $moves) === 1,
			default => false,
		};
		$day = \DateTimeImmutable::createFromFormat('!Y-m-d', $due, new \DateTimeZone('UTC'));
		// Je nach Zeitzone ist es beim Dozenten schon morgen oder noch gestern.
		if (!$known || !$day || $day->format('Y-m-d') !== $due || $due < gmdate('Y-m-d', $now - 86400) || $due > gmdate('Y-m-d', $now + 366 * 86400)
			|| $goal < 1 || $goal > (in_array($kind, ['tac', 'card'], true) ? 10 : 1)) {
			return null;
		}
		$own = $kind === 'pos';
		return ['kind' => $kind, 'item' => $own ? null : $item, 'fen' => $own ? $fen : null, 'moves' => $own ? $moves : null, 'goal' => $goal, 'due' => $due];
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
	 * Wer noch offen ist, steht nur in „to“. Wie viele jemand gelöst hat, erfährt der Dozent nicht.
	 */
	public function given(string $owner, int $now): array {
		$q = $this->db->getQueryBuilder();
		$q->select('id', 'group_id', 'kind', 'item', 'fen', 'moves', 'goal', 'due')->from('st_tasks')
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
		$q->select('task_id', 'user_id', 'n', 'done')->from('st_task_people')
			->where($q->expr()->eq('owner_uid', $q->createNamedParameter($owner)));
		$who = [];
		foreach ($this->rows($q) as $r) {
			$who[(int)$r['task_id']][(string)$r['user_id']] = (int)$r['done'] ? 'done' : ((int)$r['n'] ? 'begun' : 'open');
		}
		$out = [];
		foreach ($tasks as $id => $r) {
			$group = $this->groups->group($owner, (string)$r['group_id']);
			// PHP macht aus einer Kennung nur aus Ziffern eine Zahl, deshalb die Umwandlung.
			$people = $group ? array_filter($who[$id] ?? [], fn (int|string $u) => (bool)$this->groups->member($group, (string)$u), ARRAY_FILTER_USE_KEY) : [];
			if ($people) {
				$uids = fn (array $a): array => array_map('strval', array_keys($a));
				$out[(string)$r['group_id']][] = $this->view($r) + ['to' => $uids($people),
					'begun' => $uids(array_filter($people, fn (string $s) => $s === 'begun')), 'done' => $uids(array_filter($people, fn (string $s) => $s === 'done'))];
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
				$out[] = $this->view($r) + ['n' => (int)$r['n'], 'from' => $from, 'created' => (int)$r['created']];
			}
		}
		return $out;
	}

	/** Stand melden. Er wächst nur, so schadet es nicht, wenn eine Meldung doppelt oder verspätet ankommt. */
	public function progress(string $uid, int $id, int $n, int $now): bool {
		foreach ($this->own($uid, $id) as $r) {
			if (!$this->from($r, $uid)) {
				return false;
			}
			$n = min($n, (int)$r['goal']);
			if ($n > (int)$r['n']) {
				$q = $this->db->getQueryBuilder();
				$q->update('st_task_people')->set('n', $q->createNamedParameter($n, IQueryBuilder::PARAM_INT))
					->set('done', $q->createNamedParameter($n >= (int)$r['goal'] ? $now : 0, IQueryBuilder::PARAM_INT))
					->where($q->expr()->eq('task_id', $q->createNamedParameter($id, IQueryBuilder::PARAM_INT)))
					->andWhere($q->expr()->eq('user_id', $q->createNamedParameter($uid)))
					->andWhere($q->expr()->lt('n', $q->createNamedParameter($n, IQueryBuilder::PARAM_INT)));
				$q->executeStatement();
			}
			return true;
		}
		return false;
	}

	private function own(string $uid, ?int $id = null): array {
		$q = $this->db->getQueryBuilder();
		$q->select('t.id', 't.owner_uid', 't.group_id', 't.kind', 't.item', 't.fen', 't.moves', 't.goal', 't.due', 't.created', 'p.n', 'p.done')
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
			'goal' => (int)$r['goal'], 'due' => $r['due']];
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
