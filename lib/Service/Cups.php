<?php
declare(strict_types=1);

namespace OCA\Schachtrainer\Service;

use OCP\DB\QueryBuilder\IQueryBuilder;
use OCP\IConfig;
use OCP\IDBConnection;
use OCP\IGroupManager;
use OCP\IUserManager;

/**
 * Turnier: Jede Person in der Nextcloud kann eines leiten und andere einladen. Mit dabei ist nur, wer selbst zusagt.
 * Gespielt wird Fernschach (Matches). Die App legt die Partien jeder Runde an und liest die Ergebnisse dort ab, niemand trägt sie ein.
 * Ist der letzte Tag einer Runde überall vorbei, verliert, wer am Zug ist. Weiter geht es beim nächsten Aufruf oder im Hintergrund (JourneyAlerts).
 * Ein Turnier kann einen Termin haben. Online beginnt es an diesem Tag von selbst. Vor Ort (mode ort) legt die App keine Partien an, sie lädt nur ein.
 * Den Termin sehen alle Beteiligten auch im Kalender ihrer Nextcloud (CupDates).
 * Alles sieht nur, wer leitet, mitspielt oder eingeladen ist.
 * people.state: ask (eingeladen), in (dabei), no (abgesagt), out (ausgestiegen) · cup.status: invite, run, done
 */
class Cups {
	/** So viele Leute je Turnier und so viele offene Turniere je Leitung */
	public const MAX = 200;
	public const OPEN = 5;
	/** So lange bleiben beendete Turniere und solche, die nie begonnen haben. */
	private const KEEP = 30 * 86400;
	/** So lange gilt ein Turnier vor Ort als offen. */
	private const HERE = 12 * 3600;

	public function __construct(private IDBConnection $db, private Groups $groups, private Matches $matches, private IUserManager $users, private IGroupManager $all, private IConfig $config) {
	}

	/** @param string[] $to wer eingeladen wird. $me: Die Leitung spielt selbst mit. */
	public function create(string $uid, string $gid, array $to, bool $me, string $mode, int $rounds, int $days, int $now, string $begins = '', int $at = 0): ?array {
		$to = array_values(array_diff(array_unique($to), [$uid]));
		$group = $gid === '' ? null : $this->groups->group($uid, $gid);
		if (!$this->users->get($uid)?->isEnabled() || ($gid !== '' && !$group) || !$to || count($to) >= self::MAX || !in_array($mode, ['swiss', 'rr', 'ort'], true) || !$this->day($mode, $begins, $at, $now)
			|| $rounds < 1 || $rounds > 9 || !in_array($days, [1, 3, 7], true)
			|| count(array_filter($this->fetch('st_cups', ['owner_uid' => $uid]), fn (array $c) => $c['status'] !== 'done')) >= self::OPEN) {
			return null;
		}
		foreach ($to as $x) {
			if (!($group ? $this->groups->member($group, $x) : $this->may($uid, $x))) {
				return null;
			}
		}
		$id = $this->together(function () use ($uid, $gid, $to, $me, $mode, $rounds, $days, $now, $begins, $at): int {
			$id = $this->insert('st_cups', ['owner_uid' => $uid, 'group_id' => $gid, 'mode' => $mode, 'rounds' => $rounds, 'days' => $days, 'round' => 0, 'status' => 'invite', 'due' => '', 'since' => $now, 'begins' => $begins, 'at' => $mode === 'ort' ? $at : 0]);
			foreach ([...($me ? [$uid] : []), ...$to] as $x) {
				$this->insert('st_cup_people', ['cup_id' => $id, 'user_id' => $x, 'state' => $x === $uid ? 'in' : 'ask']);
			}
			return $id;
		});
		return $this->look($uid, $id, $now);
	}

	/** Ein Termin im nächsten Jahr. Vor Ort gehört eine Uhrzeit dazu, die in jeder Zeitzone zum Tag passt. */
	private function day(string $mode, string $begins, int $at, int $now): bool {
		if ($begins === '') {
			return $mode !== 'ort';
		}
		$t = preg_match('/^\d{4}-\d\d-\d\d$/D', $begins) ? strtotime($begins . ' UTC') : false;
		return $t && gmdate('Y-m-d', $t) === $begins && $t > $now - 2 * 86400 && $t < $now + 366 * 86400
			&& ($mode !== 'ort' || ($at > $now && abs($at - $t - 43200) <= 27 * 3600));
	}

	/** Einen Termin setzen oder verschieben. Danach werden alle neu gefragt. */
	public function plan(string $uid, int $id, string $begins, int $at, int $now): ?array {
		$c = $this->own($uid, $id);
		if (!$c || $c['status'] !== 'invite' || $begins === '' || !$this->day($c['mode'], $begins, $at, $now)
			|| !$this->change($c, ['begins' => $begins, 'at' => $c['mode'] === 'ort' ? $at : 0, 'since' => $now])) {
			return null;
		}
		foreach ($this->fetch('st_cup_people', ['cup_id' => $id, 'state' => 'in']) as $p) {
			if ($p['user_id'] !== $uid) {
				$this->update('st_cup_people', ['state' => 'ask'], ['id' => (int)$p['id']]);
			}
		}
		return $this->look($uid, $id, $now);
	}

	/**
	 * Was in den Kalender einer Person gehört: Turniere mit Termin, die sie leitet, mitspielt oder zu denen sie eingeladen ist.
	 * Kalender fragen oft und von selbst nach. Deshalb wird hier nur gelesen, nichts weitergeführt.
	 */
	public function dates(string $uid): array {
		$mine = [];
		foreach ($uid === '' ? [] : $this->fetch('st_cup_people', ['user_id' => $uid]) as $p) {
			$mine[(int)$p['cup_id']] = $p;
		}
		$cups = $uid === '' ? [] : $this->fetch('st_cups', ['owner_uid' => $uid]);
		foreach ($mine as $id => $p) {
			$c = $p['state'] === 'in' || $p['state'] === 'ask' ? $this->row($id) : null;
			if ($c && $c['owner_uid'] !== $uid && ($p['state'] === 'in' || $c['status'] === 'invite')) {
				$cups[] = $c;
			}
		}
		$out = [];
		foreach ($cups as $c) {
			$id = (int)$c['id'];
			if ((string)$c['begins'] === '') {
				continue;
			}
			$people = array_filter($this->fetch('st_cup_people', ['cup_id' => $id]), fn (array $p) => in_array($p['state'], ['in', 'ask'], true));
			$m = $c['status'] === 'run' && ($mine[$id]['state'] ?? '') === 'in' ? $this->current($c, (int)$mine[$id]['id'], $this->games($c)) : null;
			$out[] = ['id' => $id, 'own' => $c['owner_uid'] === $uid, 'by' => $this->matches->name((string)$c['owner_uid']), 'name' => $this->title($c), 'ask' => ($mine[$id]['state'] ?? '') === 'ask',
				'mode' => $c['mode'], 'status' => $c['status'], 'begins' => $c['begins'], 'at' => (int)$c['at'], 'due' => (string)$c['due'], 'since' => (int)$c['since'],
				'round' => (int)$c['round'], 'rounds' => $c['round'] ? (int)$c['rounds'] : min($c['mode'] === 'rr' ? self::MAX : (int)$c['rounds'], CupPlan::most(max(2, count($people)))), 'days' => (int)$c['days'],
				'opp' => $m ? $this->matches->name((string)($m['white'] === $uid ? $m['black'] : $m['white'])) : ''];
		}
		return $out;
	}

	private function title(array $c): string {
		return (string)$c['group_id'] === '' ? '' : ($this->all->get((string)$c['group_id'])?->getDisplayName() ?? '');
	}

	/** Wen darf jemand einladen? Dieselbe Regel wie bei einer Herausforderung: die Freigabe-Einstellungen der Nextcloud (MatchController). */
	private function may(string $uid, string $other): bool {
		[$a, $b] = [$this->users->get($uid), $this->users->get($other)];
		if (!$a || !$b?->isEnabled()) {
			return false;
		}
		return $this->config->getAppValue('core', 'shareapi_only_share_with_group_members', 'no') !== 'yes'
			|| array_intersect($this->all->getUserGroupIds($a), $this->all->getUserGroupIds($b)) !== [];
	}

	/** Alle Turniere, die jemand leitet, mitspielt oder zu denen er eingeladen ist. Das neueste zuerst. */
	public function mine(string $uid, int $now): array {
		if ($uid === '') {
			return [];
		}
		$ids = array_column($this->fetch('st_cups', ['owner_uid' => $uid]), 'id');
		foreach ($this->fetch('st_cup_people', ['user_id' => $uid]) as $p) {
			if (in_array($p['state'], ['ask', 'in'], true)) {
				$ids[] = $p['cup_id'];
			}
		}
		$ids = array_unique(array_map('intval', $ids));
		rsort($ids);
		$out = [];
		foreach ($ids as $id) {
			$c = $this->seen($uid, $id, $now);
			if ($c) {
				$out[] = $this->brief($c, $uid, $this->fetch('st_cup_people', ['cup_id' => $id]), $this->games($c));
			}
		}
		return $out;
	}

	/** Ein Turnier mit allen Paarungen und der Tabelle */
	public function look(string $uid, int $id, int $now): ?array {
		$c = $this->seen($uid, $id, $now);
		if (!$c) {
			return null;
		}
		$people = $this->fetch('st_cup_people', ['cup_id' => $id]);
		$games = $this->games($c);
		$own = $c['owner_uid'] === $uid;
		// Wer noch nicht zugesagt oder abgesagt hat, erfährt nur die Leitung.
		$show = array_values(array_filter($people, fn (array $p) => $own || in_array($p['state'], ['in', 'out'], true)));
		$plays = array_filter($people, fn (array $p) => $p['state'] === 'in' || ($p['state'] === 'out' && $c['round']));
		return $this->brief($c, $uid, $people, $games) + [
			'people' => array_map(fn (array $p) => ['id' => (int)$p['id'], 'uid' => (string)$p['user_id'], 'name' => $this->matches->name((string)$p['user_id']), 'state' => $p['state']], $show),
			'games' => array_map(fn (array $g) => ['id' => (int)$g['id'], 'round' => (int)$g['round'], 'w' => (int)$g['white'], 'b' => (int)$g['black'], 'r' => (string)$g['result'], 'played' => (int)$g['match_id'] > 0], $games),
			'table' => $c['round'] ? CupPlan::table(array_map(fn (array $p) => (int)$p['id'], array_values($plays)), $games) : [],
		];
	}

	/** Zusagen, absagen oder aussteigen. Wer aussteigt, gibt die laufende Turnierpartie auf. */
	public function answer(string $uid, int $id, bool $join, int $now): bool {
		$c = $this->row($id);
		$p = $uid === '' ? null : ($this->fetch('st_cup_people', ['cup_id' => $id, 'user_id' => $uid])[0] ?? null);
		if (!$c || !$p || $c['status'] === 'done') {
			return false;
		}
		$before = $c['status'] === 'invite';
		if ($before ? $p['state'] === 'out' : ($join || $p['state'] !== 'in')) {
			return false;
		}
		$m = $before ? null : $this->current($c, (int)$p['id'], $this->games($c));
		if ($m && $m['status'] === 'active') {
			$this->matches->resign($m, $uid);
		}
		$this->update('st_cup_people', ['state' => $join ? 'in' : ($before ? 'no' : 'out')], ['id' => (int)$p['id']]);
		$this->tick($c, $now);
		return true;
	}

	/** Das Ergebnis des beendeten Turniers ist gelesen, die Karte auf „Heute“ verschwindet. */
	public function read(string $uid, int $id): void {
		$this->update('st_cup_people', ['seen' => 1], ['cup_id' => $id, 'user_id' => $uid]);
	}

	public function start(string $uid, int $id, int $now): ?array {
		$c = $this->own($uid, $id);
		return $c && $c['status'] === 'invite' && $this->launch($c, $now) ? $this->look($uid, $id, $now) : null;
	}

	private function launch(array $c, int $now): bool {
		$ids = array_map(fn (array $p) => (int)$p['id'], $this->fetch('st_cup_people', ['cup_id' => (int)$c['id'], 'state' => 'in']));
		if (count($ids) < 2 || $c['mode'] === 'ort') {
			return false;
		}
		shuffle($ids);
		$most = CupPlan::most(count($ids));
		// Reichen die Runden für alle Begegnungen, dann spielt auch jeder gegen jeden.
		$all = $c['mode'] === 'rr' || $c['rounds'] >= $most;
		$this->begin($c, $ids, ['mode' => $all ? 'rr' : 'swiss', 'begins' => $this->today($c, $now)] + ($all ? ['rounds' => $most] : []), $now);
		return true;
	}

	/** Die laufende Runde einen Tag länger */
	public function extend(string $uid, int $id, int $now): ?array {
		$c = $this->own($uid, $id);
		$c = $c ? $this->tick($c, $now) : null;
		if (!$c || $c['status'] !== 'run' || strtotime($c['due'] . ' UTC') > $now + 60 * 86400) {
			return null;
		}
		$this->change($c, ['due' => gmdate('Y-m-d', strtotime($c['due'] . ' UTC') + 86400)]);
		return $this->look($uid, $id, $now);
	}

	/** Die Leitung wertet eine laufende Partie der Runde. Die eigene nicht. */
	public function score(string $uid, int $id, int $game, string $result, int $now): ?array {
		$c = $this->own($uid, $id);
		$score = ['w' => '1-0', 'd' => '1/2-1/2', 'b' => '0-1'][$result] ?? null;
		$g = $c && $score ? ($this->fetch('st_cup_games', ['id' => $game, 'cup_id' => $id, 'round' => (int)$c['round']])[0] ?? null) : null;
		$m = $g && (int)$g['match_id'] ? $this->matches->get((int)$g['match_id']) : null;
		if (!$m || $c['status'] !== 'run' || $m['status'] !== 'active' || $this->matches->isPlayer($m, $uid)) {
			return null;
		}
		$this->matches->decide($m, $score, 'cup');
		return $this->look($uid, $id, $now);
	}

	/** Vor dem Start absagen: Alles ist weg. Danach beenden: Die Tabelle bleibt, laufende Partien dürfen zu zweit zu Ende gespielt werden. */
	public function end(string $uid, int $id, int $now): bool {
		$c = $this->own($uid, $id);
		if (!$c || $c['status'] === 'done') {
			return false;
		}
		if ($c['status'] === 'invite') {
			$this->drop($id);
			return true;
		}
		$c = $this->tick($c, $now);
		return $c['status'] === 'done' || $this->change($c, ['status' => 'done', 'since' => $now]);
	}

	/** Eine beendete Partie des Turniers zum Nachspielen. Laufende sehen nur die beiden, die sie spielen. */
	public function game(string $uid, int $id, int $game, int $now): ?array {
		$c = $this->seen($uid, $id, $now);
		$g = $c && $c['round'] ? ($this->fetch('st_cup_games', ['id' => $game, 'cup_id' => $id])[0] ?? null) : null;
		$m = $g && (int)$g['match_id'] && (string)$g['result'] !== '' ? $this->matches->get((int)$g['match_id']) : null;
		return $m && $m['status'] === 'done' ? ['white' => $this->matches->name((string)$m['white']), 'black' => $this->matches->name((string)$m['black']),
			'result' => (string)$m['result'], 'reason' => (string)$m['reason'], 'moves' => implode(' ', $this->matches->moves($m))] : null;
	}

	/** Im Hintergrund: geplante beginnen, Fristen und nächste Runden für alle laufenden Turniere */
	public function tickAll(int $now): void {
		foreach ([...$this->fetch('st_cups', ['status' => 'invite']), ...$this->fetch('st_cups', ['status' => 'run'])] as $c) {
			$this->tick($c, $now);
		}
	}

	/** Einmal am Tag (LoadNews) */
	public function clean(int $now): void {
		// Erst die Zeilen der Leute lesen, dann die Turniere: So gilt eines, das gerade erst entsteht, nicht als verschwunden.
		$q = $this->db->getQueryBuilder();
		$q->selectDistinct('cup_id')->from('st_cup_people');
		$result = $q->executeQuery();
		$ids = array_map('intval', array_column($result->fetchAll(), 'cup_id'));
		$result->closeCursor();
		$all = $this->fetch('st_cups', []);
		$old = array_filter($all, fn (array $c) => $c['status'] !== 'run' && max((int)$c['since'], $c['status'] === 'invite' && (string)$c['begins'] !== '' ? (int)strtotime($c['begins'] . ' UTC') : 0) < $now - self::KEEP);
		// Auch Reste eines Turniers, dessen Leitung ihr Konto gelöscht hat
		foreach ([...array_column($old, 'id'), ...array_diff($ids, array_map('intval', array_column($all, 'id')))] as $id) {
			$this->drop((int)$id);
		}
	}

	/** Ergebnisse abholen, abgelaufene Partien werten und, wenn alle fertig sind, die nächste Runde beginnen */
	private function tick(array $c, int $now): array {
		if ($c['status'] === 'invite' && (string)$c['begins'] !== '') {
			if ($c['mode'] === 'ort' && $now > (int)$c['at'] + self::HERE) {
				$this->change($c, ['status' => 'done', 'since' => $now]);
			} elseif ($c['mode'] !== 'ort' && $this->today($c, $now) >= $c['begins']) {
				// Haben noch keine zwei zugesagt, wartet es weiter.
				$this->launch($c, $now);
			}
			$c = $this->row((int)$c['id']) ?? ['status' => 'done'] + $c;
		}
		for ($i = 0; $i < 20 && $c['status'] === 'run'; $i++) {
			$open = false;
			foreach ($this->fetch('st_cup_games', ['cup_id' => (int)$c['id'], 'round' => (int)$c['round']]) as $g) {
				if ((string)$g['result'] !== '') {
					continue;
				}
				$r = $this->result((int)$g['match_id'], $this->late($c, $now));
				$open = $open || $r === '';
				if ($r !== '') {
					$this->update('st_cup_games', ['result' => $r], ['id' => (int)$g['id']]);
				}
			}
			if ($open) {
				break;
			}
			$in = array_map(fn (array $p) => (int)$p['id'], $this->fetch('st_cup_people', ['cup_id' => (int)$c['id'], 'state' => 'in']));
			if ($c['round'] < $c['rounds'] && count($in) > 1) {
				$this->begin($c, $in, [], $now);
			} else {
				$this->change($c, ['status' => 'done', 'since' => $now]);
			}
			$c = $this->row((int)$c['id']) ?? ['status' => 'done'] + $c;
		}
		return $c;
	}

	/** Der heutige Tag dort, wo die Leitung lebt */
	private function today(array $c, int $now): string {
		try {
			$zone = new \DateTimeZone($this->config->getUserValue((string)$c['owner_uid'], 'core', 'timezone', 'UTC') ?: 'UTC');
		} catch (\Exception $e) {
			$zone = new \DateTimeZone('UTC');
		}
		return (new \DateTimeImmutable('@' . $now))->setTimezone($zone)->format('Y-m-d');
	}

	/** Der letzte Tag zählt ganz, egal in welcher Zeitzone jemand spielt. */
	private function late(array $c, int $now): bool {
		return $now > strtotime($c['due'] . ' UTC') + 36 * 3600;
	}

	private function result(int $match, bool $late): string {
		$m = $match ? $this->matches->get($match) : null;
		if ($m && $m['status'] === 'active' && $late) {
			try {
				$this->matches->decide($m, $this->matches->toMove($m) === $m['white'] ? '0-1' : '1-0', 'time');
			} catch (\DomainException $e) {
				// Genau jetzt kam noch ein Zug. Er gilt, gewertet wird beim nächsten Mal.
			}
			$m = $this->matches->get($match);
		}
		if ($m && $m['status'] === 'active') {
			return '';
		}
		return ['1-0' => 'w', '0-1' => 'b', '1/2-1/2' => 'd'][$m['result'] ?? ''] ?? '-';
	}

	/** Die nächste Runde: auslosen und die Partien anlegen. Kommen zwei Aufrufe zugleich, beginnt sie nur einmal. */
	private function begin(array $c, array $ids, array $set, int $now): void {
		$id = (int)$c['id'];
		$round = (int)$c['round'] + 1;
		$new = $this->together(function () use ($c, $ids, $set, $now, $id, $round): array {
			if (!$this->change($c, $set + ['status' => 'run', 'round' => $round, 'due' => gmdate('Y-m-d', $now + (int)$c['days'] * 86400), 'since' => $now])) {
				return [];
			}
			$rr = ($set['mode'] ?? $c['mode']) === 'rr';
			if (!$rr) {
				$games = $this->games($c);
				$order = $round === 1 ? $ids : array_column(CupPlan::table($ids, $games), 'id');
				$this->pairings($id, $round, CupPlan::swiss($order, $games, (int)$c['rounds'] - $round));
			} elseif ($round === 1) {
				foreach (CupPlan::circle($ids) as $i => $pairs) {
					$this->pairings($id, $i + 1, $pairs);
				}
			}
			$who = [];
			foreach ($this->fetch('st_cup_people', ['cup_id' => $id, 'state' => 'in']) as $p) {
				$who[(int)$p['id']] = (string)$p['user_id'];
			}
			$new = [];
			foreach ($this->fetch('st_cup_games', ['cup_id' => $id, 'round' => $round]) as $g) {
				$w = $who[(int)$g['white']] ?? '';
				$b = $who[(int)$g['black']] ?? '';
				if ($w !== '' && $b !== '') {
					$new[] = $m = $this->matches->insert($w, $b, $w);
					$this->update('st_cup_games', ['match_id' => $m], ['id' => (int)$g['id']]);
					continue;
				}
				// Spielfrei bringt nach Punkten einen Punkt. Bei jeder gegen jeden setzt jeder gleich oft aus, da zählt es nicht.
				// Ist die andere Person ausgestiegen, gibt es den Punkt immer.
				$free = !(int)$g['black'] && $rr;
				$this->update('st_cup_games', ['result' => $free || $w . $b === '' ? '-' : ($w !== '' ? '+' : 'b')], ['id' => (int)$g['id']]);
			}
			return $new;
		});
		foreach ($new as $m) {
			$this->matches->filed($m);
		}
	}

	private function pairings(int $id, int $round, array $pairs): void {
		foreach ($pairs as [$w, $b]) {
			$this->insert('st_cup_games', ['cup_id' => $id, 'round' => $round, 'white' => $w, 'black' => $b]);
		}
	}

	/** Was eine Person ansehen darf, auf dem neuesten Stand */
	private function seen(string $uid, int $id, int $now): ?array {
		$c = $uid === '' ? null : $this->row($id);
		if (!$c) {
			return null;
		}
		$state = $this->fetch('st_cup_people', ['cup_id' => $id, 'user_id' => $uid])[0]['state'] ?? '';
		if ($c['owner_uid'] !== $uid && !in_array($state, ['in', 'ask'], true)) {
			return null;
		}
		$c = $this->tick($c, $now);
		// Hat das Turnier ohne einen begonnen, gilt die Einladung nicht mehr.
		return $c['owner_uid'] === $uid || $state === 'in' || $c['status'] === 'invite' ? $c : null;
	}

	private function own(string $uid, int $id): ?array {
		$c = $uid === '' ? null : $this->row($id);
		return $c && $c['owner_uid'] === $uid ? $c : null;
	}

	private function row(int $id): ?array {
		return $this->fetch('st_cups', ['id' => $id])[0] ?? null;
	}

	/** Paarungen bis zur laufenden Runde. Bei jeder gegen jeden stehen die späteren schon fest, zu sehen sind sie erst, wenn sie dran sind. */
	private function games(array $c): array {
		return array_values(array_filter($this->fetch('st_cup_games', ['cup_id' => (int)$c['id']]), fn (array $g) => $g['round'] <= $c['round']));
	}

	/** Die Partie einer Person in der laufenden Runde */
	private function current(array $c, int $person, array $games): ?array {
		foreach ($games as $g) {
			if ($g['round'] == $c['round'] && (int)$g['match_id'] && in_array($person, [(int)$g['white'], (int)$g['black']], true)) {
				return $this->matches->get((int)$g['match_id']);
			}
		}
		return null;
	}

	private function brief(array $c, string $uid, array $people, array $games): array {
		$me = array_values(array_filter($people, fn (array $p) => $p['user_id'] === $uid))[0] ?? null;
		$count = array_count_values(array_column($people, 'state'));
		$now = array_filter($games, fn (array $g) => $g['round'] == $c['round'] && (int)$g['match_id']);
		$m = $me && $me['state'] === 'in' && $c['status'] === 'run' ? $this->current($c, (int)$me['id'], $games) : null;
		$place = 0;
		if ($me && $me['state'] === 'in' && $c['status'] === 'done' && $c['round']) {
			$ids = array_map(fn (array $p) => (int)$p['id'], array_values(array_filter($people, fn (array $p) => in_array($p['state'], ['in', 'out'], true))));
			$place = array_column(CupPlan::table($ids, $games), 'place', 'id')[(int)$me['id']] ?? 0;
		}
		return ['id' => (int)$c['id'], 'group' => (string)$c['group_id'], 'name' => $this->title($c),
			'own' => $c['owner_uid'] === $uid, 'by' => ['uid' => (string)$c['owner_uid'], 'name' => $this->matches->name((string)$c['owner_uid'])],
			'mode' => $c['mode'], 'rounds' => (int)$c['rounds'], 'days' => (int)$c['days'], 'round' => (int)$c['round'], 'status' => $c['status'], 'due' => (string)$c['due'], 'since' => (int)$c['since'], 'begins' => (string)$c['begins'], 'at' => (int)$c['at'],
			'me' => $me ? (int)$me['id'] : 0, 'state' => $me['state'] ?? '', 'seen' => (int)($me['seen'] ?? 0) === 1,
			'in' => $count['in'] ?? 0, 'ask' => $count['ask'] ?? 0, 'all' => count($now), 'ready' => count(array_filter($now, fn (array $g) => (string)$g['result'] !== '')),
			'match' => $m ? $this->matches->view($m, $uid) : null, 'place' => $place];
	}

	/** Nur wenn das Turnier noch da steht, wo es eben stand */
	private function change(array $c, array $set): bool {
		return $this->update('st_cups', $set, ['id' => (int)$c['id'], 'round' => (int)$c['round'], 'status' => $c['status']]) === 1;
	}

	private function drop(int $id): void {
		foreach (['st_cup_games' => 'cup_id', 'st_cup_people' => 'cup_id', 'st_cups' => 'id'] as $table => $key) {
			$q = $this->db->getQueryBuilder();
			$this->only($q->delete($table), [$key => $id])->executeStatement();
		}
	}

	private function together(callable $do): mixed {
		$this->db->beginTransaction();
		try {
			$out = $do();
			$this->db->commit();
			return $out;
		} catch (\Throwable $e) {
			$this->db->rollBack();
			throw $e;
		}
	}

	private function insert(string $table, array $row): int {
		$q = $this->db->getQueryBuilder();
		$q->insert($table)->values(array_map(fn ($v) => $this->param($q, $v), $row));
		$q->executeStatement();
		return (int)$q->getLastInsertId();
	}

	private function update(string $table, array $set, array $where): int {
		$q = $this->db->getQueryBuilder();
		$q->update($table);
		foreach ($set as $k => $v) {
			$q->set($k, $this->param($q, $v));
		}
		return $this->only($q, $where)->executeStatement();
	}

	private function fetch(string $table, array $where): array {
		$q = $this->db->getQueryBuilder();
		$q->select('*')->from($table)->orderBy('id', 'ASC');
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
