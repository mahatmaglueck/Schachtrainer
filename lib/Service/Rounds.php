<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Service;

use OCP\DB\QueryBuilder\IQueryBuilder;
use OCP\IDBConnection;

/**
 * Klassenrunde: Der Dozent verteilt seine Gruppe auf Bretter, an jedem liegt eine andere Eröffnung. Nach einigen Minuten wechseln sie überall zugleich.
 * Je Gruppe läuft höchstens eine. Gewechselt wird nach der Uhr, sobald irgendjemand nachfragt, oder wenn der Dozent weiterschaltet.
 * An einem Brett sitzen zwei. Übt jeder am eigenen Gerät, ist es eine gewöhnliche Übung zu zweit (Pairs), die mit jedem Wechsel die nächste Eröffnung bekommt.
 * one heißt: Beide üben an einem Gerät. Dann genügt ein Konto, b darf leer sein. Was dort geschieht, erfährt der Server nicht.
 * Der Dozent sieht, wer an welchem Brett sitzt und welche Eröffnung dort dran ist. Was jemand zieht oder falsch macht, erfährt er nicht.
 */
class Rounds {
	public const BOARDS = 40;
	public const OPENINGS = 20;
	public const MINUTES = [5, 10, 15];

	public function __construct(private IDBConnection $db, private Groups $groups, private Pairs $pairs) {
	}

	/** Die Runde beginnt sofort. Eine laufende dieser Gruppe ist damit beendet. boards: [{a, b, one}], openings: [[Eröffnung, Halbzüge]] */
	public function start(string $uid, string $gid, array $boards, array $openings, int $turns, int $minutes, int $now): ?array {
		$boards = $this->seats($uid, $gid, $boards);
		$openings = $this->openings($openings);
		if (!$boards || !$openings || $turns < 1 || $turns > count($openings) || !in_array($minutes, self::MINUTES, true)) {
			return null;
		}
		foreach ($this->fetch(['group_id' => $gid]) as $r) {
			$this->close($r, $now);
		}
		$q = $this->db->getQueryBuilder();
		$q->insert('st_rounds')->values(array_map(fn ($v) => $this->param($q, $v), ['owner_uid' => $uid, 'group_id' => $gid, 'minutes' => $minutes, 'turns' => $turns, 'turn' => 0,
			'ends' => $now + $minutes * 60, 'openings' => json_encode($openings, JSON_UNESCAPED_UNICODE), 'boards' => json_encode($boards, JSON_UNESCAPED_UNICODE)]));
		try {
			$q->executeStatement();
		} catch (\OCP\DB\Exception $e) {
			// Zwei Dozenten starten im selben Augenblick: Eine Runde läuft, die andere nicht.
			if ($e->getReason() !== \OCP\DB\Exception::REASON_UNIQUE_CONSTRAINT_VIOLATION) {
				throw $e;
			}
		}
		$r = $this->fetch(['group_id' => $gid, 'owner_uid' => $uid])[0] ?? null;
		return $r ? $this->forTeacher($this->deal($r, $now), $now) : null;
	}

	/** Was man selbst gerade leitet */
	public function running(string $uid, int $now): array {
		$mine = array_filter($uid === '' ? [] : $this->fetch(['owner_uid' => $uid]), fn (array $r) => $this->groups->group($uid, (string)$r['group_id']) !== null);
		return array_map(fn (array $r) => $this->forTeacher($r, $now), array_values(array_filter(array_map(fn (array $r) => $this->tick($r, $now), $mine))));
	}

	public function look(string $uid, int $id, int $now): ?array {
		$r = $this->own($uid, $id, $now);
		return $r ? $this->forTeacher($r, $now) : null;
	}

	/** Schon jetzt wechseln. turn ist der Durchgang, den der Dozent gerade sieht: Zweimal gedrückt oder zugleich mit der Uhr zählt nur einmal. */
	public function next(string $uid, int $id, int $turn, int $now): ?array {
		$r = $this->own($uid, $id, $now);
		if ($r && (int)$r['turn'] === $turn && $turn + 1 < (int)$r['turns']) {
			$r = $this->move($r, $turn + 1, $now + (int)$r['minutes'] * 60, $now);
		}
		return $r ? $this->forTeacher($r, $now) : null;
	}

	/** Beenden geht auch, wenn man die Gruppe nicht mehr verwaltet. */
	public function end(string $uid, int $id, int $now): bool {
		$r = $uid === '' ? null : ($this->fetch(['id' => $id, 'owner_uid' => $uid])[0] ?? null);
		if ($r) {
			$this->close($r, $now);
		}
		return $r !== null;
	}

	/** Die Bretter, an denen man gerade sitzt. Nur solange der Dozent die Gruppe verwaltet und man selbst darin ist. */
	public function mine(string $uid, int $now): array {
		$out = [];
		// Meist läuft nichts, dann ist hier schon Schluss.
		foreach ($uid === '' ? [] : $this->fetch([]) as $r) {
			$at = $this->seat($r, $uid);
			$group = $at === null ? null : $this->groups->group((string)$r['owner_uid'], (string)$r['group_id']);
			if (!$group || !$this->groups->member($group, $uid) || !($r = $this->tick($r, $now))) {
				continue;
			}
			$b = $this->boards($r)[$at];
			[$line, $half] = $this->opening($r, $at, (int)$r['turn']);
			$with = $b['a'] === $uid ? $b['b'] : $b['a'];
			$out[] = ['id' => (int)$r['id'], 'from' => $this->person((string)$r['owner_uid']), 'board' => $at + 1, 'turn' => (int)$r['turn'], 'turns' => (int)$r['turns'], 'left' => max(0, (int)$r['ends'] - $now),
				'line' => $line, 'half' => $half, 'my' => ($b['a'] === $uid) === ((int)$r['turn'] % 2 === 0) ? 'w' : 'b', 'one' => $b['one'],
				'pair' => $b['one'] ? 0 : $b['pair'], 'with' => $with === '' ? null : $this->person($with)];
		}
		return $out;
	}

	/** Einmal am Tag (LoadNews): Was längst vorbei ist, wegräumen. */
	public function clean(int $now): void {
		foreach ($this->fetch([]) as $r) {
			$this->tick($r, $now);
		}
	}

	/** Die Uhr: nach Ablauf zum nächsten Durchgang, nach dem letzten ist Schluss. Hat lange niemand nachgefragt, geht es gleich zum richtigen. */
	private function tick(array $r, int $now): ?array {
		$late = $now - (int)$r['ends'];
		if ($late < 0) {
			return $r;
		}
		$long = (int)$r['minutes'] * 60;
		$turn = (int)$r['turn'] + 1 + intdiv($late, $long);
		if ($turn >= (int)$r['turns']) {
			$this->close($r, $now);
			return null;
		}
		return $this->move($r, $turn, (int)$r['ends'] + ($turn - (int)$r['turn']) * $long, $now);
	}

	/** Fragen viele zugleich nach, wechselt nur eine Anfrage die Bretter. Die anderen lesen, was danach gilt. */
	private function move(array $r, int $turn, int $ends, int $now): ?array {
		$q = $this->db->getQueryBuilder();
		$q->update('st_rounds')->set('turn', $this->param($q, $turn))->set('ends', $this->param($q, $ends));
		if ($this->only($q, ['id' => (int)$r['id'], 'turn' => (int)$r['turn']])->executeStatement() !== 1) {
			return $this->fetch(['id' => (int)$r['id']])[0] ?? null;
		}
		return $this->deal(['turn' => $turn, 'ends' => $ends] + $r, $now);
	}

	/** Jedem Brett mit zwei Geräten seine Eröffnung geben. Ist jemand nicht mehr in der Gruppe, übt die andere Person mit einem Gast weiter. */
	private function deal(array $r, int $now): array {
		$group = $this->groups->group((string)$r['owner_uid'], (string)$r['group_id']);
		$boards = $this->boards($r);
		foreach ($boards as $i => $b) {
			$here = array_values(array_filter([$b['a'], $b['b']], fn (string $u) => $u !== '' && $group && $this->groups->member($group, $u)));
			if (!$b['one'] && count($here) < 2) {
				$this->pairs->close($b['pair'], $now);
				$boards[$i] = ['a' => $here[0] ?? $b['a'], 'b' => '', 'one' => true, 'pair' => 0];
			} elseif (!$b['one']) {
				[$line, $half] = $this->opening($r, $i, (int)$r['turn']);
				$white = (int)$r['turn'] % 2 ? $b['b'] : $b['a'];
				$boards[$i]['pair'] = $this->pairs->place($b['pair'], $b['a'], $b['b'], $white, $line, $half, $now);
			}
		}
		$text = json_encode($boards, JSON_UNESCAPED_UNICODE);
		if ($text !== $r['boards']) {
			$q = $this->db->getQueryBuilder();
			$this->only($q->update('st_rounds')->set('boards', $this->param($q, $text)), ['id' => (int)$r['id']])->executeStatement();
		}
		return ['boards' => $text] + $r;
	}

	private function close(array $r, int $now): void {
		foreach ($this->boards($r) as $b) {
			$this->pairs->close($b['pair'], $now);
		}
		$q = $this->db->getQueryBuilder();
		$this->only($q->delete('st_rounds'), ['id' => (int)$r['id']])->executeStatement();
	}

	/** Jedes Brett rückt mit jedem Wechsel eine Eröffnung weiter. So kommt keine zweimal an dasselbe Brett, und an zwei Brettern liegt nie dieselbe, solange es genug sind. */
	private function opening(array $r, int $board, int $turn): array {
		$all = json_decode((string)$r['openings'], true);
		return $all[($board + $turn) % count($all)];
	}

	private function forTeacher(array $r, int $now): array {
		$turn = (int)$r['turn'];
		$more = $turn + 1 < (int)$r['turns'];
		$boards = [];
		foreach ($this->boards($r) as $i => $b) {
			$boards[] = ['a' => $this->person($b['a']), 'b' => $b['b'] === '' ? null : $this->person($b['b']), 'one' => $b['one'],
				'line' => $this->opening($r, $i, $turn)[0], 'next' => $more ? $this->opening($r, $i, $turn + 1)[0] : ''];
		}
		return ['id' => (int)$r['id'], 'group' => (string)$r['group_id'], 'turn' => $turn, 'turns' => (int)$r['turns'], 'minutes' => (int)$r['minutes'], 'left' => max(0, (int)$r['ends'] - $now), 'boards' => $boards];
	}

	/** @return list<array{a:string,b:string,one:bool,pair:int}>|null nur Leute aus der eigenen Gruppe, jede Person an einem Brett */
	private function seats(string $uid, string $gid, array $boards): ?array {
		$group = $this->groups->group($uid, $gid);
		if (!$group || !$boards || count($boards) > self::BOARDS) {
			return null;
		}
		$out = $seen = [];
		foreach ($boards as $b) {
			$a = is_array($b) && is_string($b['a'] ?? null) ? $b['a'] : '';
			$c = is_array($b) && is_string($b['b'] ?? null) ? $b['b'] : '';
			$one = is_array($b) && ($b['one'] ?? false) === true;
			foreach ($c === '' ? [$a] : [$a, $c] as $u) {
				if ($u === $uid || isset($seen['u' . $u]) || !$this->groups->member($group, $u)) {
					return null;
				}
				$seen['u' . $u] = true;
			}
			if ($c === '' && !$one) {
				return null;
			}
			$out[] = ['a' => $a, 'b' => $c, 'one' => $one, 'pair' => 0];
		}
		return $out;
	}

	private function openings(array $openings): ?array {
		$out = [];
		foreach ($openings as $o) {
			if (!is_array($o) || !is_string($o[0] ?? null) || !is_int($o[1] ?? null) || isset($out[$o[0]]) || !$this->pairs->opening($o[0], $o[1])) {
				return null;
			}
			$out[$o[0]] = [$o[0], $o[1]];
		}
		return $out && count($out) <= self::OPENINGS ? array_values($out) : null;
	}

	private function boards(array $r): array {
		return json_decode((string)$r['boards'], true) ?: [];
	}

	private function seat(array $r, string $uid): ?int {
		foreach ($this->boards($r) as $i => $b) {
			if ($b['a'] === $uid || $b['b'] === $uid) {
				return $i;
			}
		}
		return null;
	}

	private function person(string $uid): array {
		return ['uid' => $uid, 'name' => $this->groups->name($uid) ?: $uid];
	}

	private function own(string $uid, int $id, int $now): ?array {
		$r = $uid === '' ? null : ($this->fetch(['id' => $id, 'owner_uid' => $uid])[0] ?? null);
		return $r && $this->groups->group($uid, (string)$r['group_id']) ? $this->tick($r, $now) : null;
	}

	private function fetch(array $where): array {
		$q = $this->db->getQueryBuilder();
		$q->select('*')->from('st_rounds')->orderBy('id', 'DESC');
		$result = $this->only($q, $where)->executeQuery();
		$rows = $result->fetchAll();
		$result->closeCursor();
		return $rows;
	}

	private function only(IQueryBuilder $q, array $where): IQueryBuilder {
		foreach ($where as $k => $v) {
			$q->andWhere($q->expr()->eq($k, $this->param($q, $v)));
		}
		return $q;
	}

	private function param(IQueryBuilder $q, string|int $v) {
		return $q->createNamedParameter($v, is_int($v) ? IQueryBuilder::PARAM_INT : IQueryBuilder::PARAM_STR);
	}
}
