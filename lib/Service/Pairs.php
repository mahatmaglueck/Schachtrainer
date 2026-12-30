<?php
declare(strict_types=1);

namespace OCA\Schachtrainer\Service;

use OCP\DB\QueryBuilder\IQueryBuilder;
use OCP\IConfig;
use OCP\IDBConnection;
use OCP\IGroupManager;
use OCP\IUserManager;

/**
 * Gemeinsam üben: Zwei Konten lernen dieselbe Eröffnung, jeder am eigenen Gerät und mit seiner Farbe. Es beginnt erst, wenn die andere Person zusagt.
 * Das ist keine Partie: Es steht nicht in st_matches, zählt für keine Wertung, und nur hier hilft der Trainer. In Partien bleibt er still.
 * Beide sehen alle Züge. Was jemand falsch gemacht oder nachgesehen hat (note), bekommt nur die Person selbst zurück, sonst niemand.
 * Nur wie viel Hilfe jemand möchte (help), sehen beide.
 * secret ist der Geheimauftrag: Eine der beiden soll einmal vom gelernten Weg abweichen. Wer, das lost der Server aus. Die Losnummer steht in
 * der Notiz dieser Person und geht nur an sie. Welcher Zug es ist, wählt damit ihr Gerät, hier steht davon nichts.
 * table: Beide sitzen am selben elektronischen Brett (1 = dabei, 2 = mein Gerät ist mit dem Brett verbunden). Erst wenn beide das gesagt haben,
 * darf das verbundene Gerät auch die Züge der anderen Person melden. Deren Notizen bekommt es trotzdem nie zu sehen.
 * told gehört zur Stufe tell („Erklär es mir“): bis zu welchem Halbzug jemand mit Erklären oder Fragen fertig ist (n), und was die Person
 * dazu geschrieben hat (w). Das sehen beide. Die Erklärung des Trainers kennt der Server nicht, die zeigt die App erst, wenn beide fertig sind.
 * trap ist eine Eröffnungsfalle, line heißt dann „falle|“ und ihr Name. Wer sie stellt, hängt an der Farbe. Sie kann wie der Geheimauftrag
 * vor dem Ende vorbei sein, und danach darf eine andere Falle folgen.
 * line ist entweder eine Variante der App (Eröffnung|Name) oder mit „fen|“ davor eine Stellung, die beide ausspielen. Dann gibt es nur die Stufe free.
 * team ist „Als Team“: Beide zählen ihre Züge am Stück ohne Fehler und Tipp zusammen. Die gemeinsame Zahl und den Rekord (st_pair_best) sehen beide,
 * also auch, dass sie neu beginnt. Was danebenging, steht auch hier nirgends. Gezählt wird ein Zug erst, wenn er auf dem Brett steht.
 * stage: see, tell, guide, recall, team, secret oder trap, danach free (weiterspielen ab der Stellung) · status: ask (eingeladen), on (läuft), no (abgelehnt), end (beendet)
 */
class Pairs {
	public const STAGES = ['see', 'tell', 'guide', 'recall', 'team', 'secret', 'trap'];
	/** Wie viel Hilfe jemand für sich möchte. Das sehen beide, anders als Fehler und Tipps. */
	public const HELP = ['viel', 'wenig', 'keine'];
	/** So viele offene Einladungen und Übungen darf jemand begonnen haben. */
	public const OPEN = 20;
	private const PLIES = 400;
	/** So lang darf eine geschriebene Erklärung sein */
	private const WORDS = 200;
	/** Wie lange etwas liegen bleibt: Einladungen und Abgelehntes, dann laufende Übungen */
	private const KEEP = 30 * 86400;
	private const REST = 180 * 86400;

	public function __construct(private IDBConnection $db, private IUserManager $users, private IGroupManager $groups, private IConfig $config) {
	}

	/** Einladen. Eine eigene Einladung, auf die dieselbe Person noch nicht geantwortet hat, ist damit ersetzt. */
	public function create(string $uid, string $to, string $line, int $half, string $stage, string $side, int $now): ?array {
		$fits = str_starts_with($line, 'fen|') ? $stage === 'free' && $half === 0 && $this->playable(substr($line, 4))
			: in_array($stage, self::STAGES, true) && $this->lesson($line, $half) && ($stage === 'trap') === $this->trap($line);
		if ($uid === '' || $uid === $to || !in_array($side, ['w', 'b'], true) || !$fits || !Reach::may($this->users, $this->groups, $this->config, $uid, $to)) {
			return null;
		}
		foreach ($this->fetch(['owner_uid' => $uid, 'other_uid' => $to]) as $r) {
			if ($r['status'] === 'ask' || $r['status'] === 'no') {
				$this->drop((int)$r['id']);
			}
		}
		if (count(array_filter($this->fetch(['owner_uid' => $uid]), fn (array $r) => in_array($r['status'], ['ask', 'on'], true))) >= self::OPEN) {
			return null;
		}
		$q = $this->db->getQueryBuilder();
		$q->insert('st_pairs')->values(array_map(fn ($v) => $this->param($q, $v), $this->notes($stage, ['h' => ''], ['h' => '']) + ['owner_uid' => $uid, 'other_uid' => $to, 'side' => $side, 'line' => $line, 'half' => $half,
			'stage' => $stage, 'status' => 'ask', 'moves' => '', 'run' => 1, 'rev' => 1, 'since' => $now, 'updated' => $now]));
		$q->executeStatement();
		return $this->look($uid, (int)$q->getLastInsertId());
	}

	/** Einladungen und laufende Übungen, das Neueste zuerst. Eine abgelehnte sieht nur noch, wer eingeladen hat. */
	public function mine(string $uid): array {
		if ($uid === '') {
			return [];
		}
		$rows = array_filter([...$this->fetch(['owner_uid' => $uid]), ...$this->fetch(['other_uid' => $uid])],
			fn (array $r) => in_array($r['status'], ['ask', 'on'], true) || ($r['status'] === 'no' && $r['owner_uid'] === $uid));
		usort($rows, fn (array $a, array $b) => [(int)$b['updated'], (int)$b['id']] <=> [(int)$a['updated'], (int)$a['id']]);
		return array_map(fn (array $r) => $this->view($r, $uid), $rows);
	}

	public function look(string $uid, int $id): ?array {
		$r = $this->row($uid, $id);
		return $r ? $this->view($r, $uid) : null;
	}

	/** Zusagen oder ablehnen */
	public function answer(string $uid, int $id, bool $join, int $now): ?array {
		$r = $this->row($uid, $id);
		if (!$r || $r['other_uid'] !== $uid || !in_array($r['status'], ['ask', 'on'], true)) {
			return null;
		}
		if ($r['status'] === 'ask') {
			$this->change($r, ['status' => $join ? 'on' : 'no', 'updated' => $now]);
		}
		return $this->look($uid, $id);
	}

	/** Ein Zug. Er zählt nur, wenn man dran ist und beide denselben Stand haben. note: was die Person dabei gebraucht hat.
	 *  Am gemeinsamen Brett kommt auch der Zug der anderen Person von hier, mit ihren Fehlversuchen in beside. */
	public function move(string $uid, int $id, string $move, int $run, int $n, array $note, array $beside, int $now): ?array {
		$r = $this->row($uid, $id);
		if (!$r) {
			return null;
		}
		$moves = $this->moves($r);
		$free = $r['stage'] === 'free';
		if ($r['status'] !== 'on' || $run !== (int)$r['run'] || $n !== count($moves) || (!$this->turn($r, $uid, $n) && !$this->shared($r, $uid)) || (!$free && $n >= (int)$r['half']) || $n >= self::PLIES
			|| preg_match('/^' . Tasks::MOVE . '$/D', $move) !== 1 || ($free && MatchRules::play($moves, $this->fen($r))['end'])) {
			throw new \DomainException('Der Zug passt nicht mehr');
		}
		$moves[] = $move;
		MatchRules::play($moves, $this->fen($r));
		$this->change($r, ['moves' => implode(' ', $moves), 'updated' => $now] + ($free ? [] : [$this->own($r, $uid) => $this->note($r, $uid, $note)] + $this->beside($r, $uid, $beside)));
		if ($r['stage'] === 'team' && count($moves) >= (int)$r['half'] && ($r = $this->row($uid, $id))) {
			$this->best($r, $this->team($r)[1]);
		}
		return $this->look($uid, $id);
	}

	/** Ein falscher Zug oder ein Tipp, bevor der richtige Zug da ist. Die andere Person merkt davon nichts, auch nicht am Stand. */
	public function remember(string $uid, int $id, int $run, array $note, array $beside): bool {
		$r = $this->row($uid, $id);
		if (!$r || $r['status'] !== 'on' || $r['stage'] === 'free' || $run !== (int)$r['run']) {
			return false;
		}
		$q = $this->db->getQueryBuilder();
		$q->update('st_pairs')->set($this->own($r, $uid), $this->param($q, $this->note($r, $uid, $note)));
		foreach ($this->beside($r, $uid, $beside) as $k => $v) {
			$q->set($k, $this->param($q, $v));
		}
		return $this->only($q, ['id' => $id, 'run' => $run])->executeStatement() === 1;
	}

	/** Am selben Brett: 0 = nein, 1 = ja, 2 = ja, und mein Gerät ist verbunden. Sagt eine Person nein, gilt es für beide nicht mehr. */
	public function table(string $uid, int $id, int $how, int $now): ?array {
		$r = $this->row($uid, $id);
		if (!$r) {
			return null;
		}
		if ($r['status'] !== 'on' || $how < 0 || $how > 2) {
			throw new \DomainException('Das geht gerade nicht');
		}
		$set = [];
		foreach ($how ? [$this->own($r, $uid)] : ['owner_note', 'other_note'] as $k) {
			$n = json_decode((string)$r[$k]) ?: new \stdClass();
			$n->b = $how;
			$set[$k] = json_encode($n);
		}
		$this->change($r, $set + ['updated' => $now]);
		return $this->look($uid, $id);
	}

	/** Die nächste Stufe, noch einmal oder mit getauschten Farben. Das geht, sobald die Variante zu Ende ist. Ein Geheimauftrag endet früher,
	 *  nämlich mit der richtigen Antwort. Die kennt nur die App, deshalb reicht hier ein Zug von beiden. free: ab hier weiterspielen,
	 *  bei einer Stellung von vorn. line und half: die nächste Falle */
	public function next(string $uid, int $id, string $stage, bool $swap, int $rev, int $now, string $line = '', int $half = 0): ?array {
		$r = $this->row($uid, $id);
		if (!$r) {
			return null;
		}
		$fen = $this->fen($r) !== '';
		$free = $stage === 'free' && !$fen;
		$trap = $this->trap((string)$r['line']);
		if ($r['status'] !== 'on' || $rev !== (int)$r['rev'] || (!$free && !$fen && ($stage === 'trap') !== $trap)
			|| ($line !== '' && !($trap && $stage === 'trap' && $this->trap($line) && $this->lesson($line, $half))) || ($fen ? $stage !== 'free' : (!$free && !in_array($stage, self::STAGES, true))
			|| ($r['stage'] === 'free' ? $free : count($this->moves($r)) < (in_array($r['stage'], ['secret', 'trap'], true) ? 2 : (int)$r['half'])))) {
			throw new \DomainException('Die Übung ist schon weiter');
		}
		$this->change($r, ['stage' => $stage, 'updated' => $now] + ($line !== '' ? ['line' => $line, 'half' => $half] : []) + ($free ? [] : $this->notes($stage, $this->lasting($r, 'owner_note'), $this->lasting($r, 'other_note')) + ['moves' => '', 'run' => (int)$r['run'] + 1,
			'side' => $swap ? ($r['side'] === 'w' ? 'b' : 'w') : $r['side']]));
		return $this->look($uid, $id);
	}

	/** Beenden, eine Einladung zurückziehen oder eine abgelehnte wegräumen */
	public function end(string $uid, int $id, int $now): bool {
		$r = $this->row($uid, $id);
		if (!$r) {
			return false;
		}
		if ($r['status'] === 'on') {
			$this->change($r, ['status' => 'end', 'updated' => $now]);
		} elseif ($r['status'] === 'ask' && $r['other_uid'] === $uid) {
			$this->answer($uid, $id, false, $now);
		} elseif ($r['owner_uid'] === $uid) {
			$this->drop($id);
		}
		return true;
	}

	/** Lässt sich diese Eröffnung zu zweit lernen? Fallen und einzelne Stellungen gehören nicht in die Klassenrunde. */
	public function opening(string $line, int $half): bool {
		return $this->lesson($line, $half) && !$this->trap($line) && !str_starts_with($line, 'fen|');
	}

	/** Klassenrunde (Rounds.php): Der Dozent setzt zwei Leute aus seiner Gruppe zusammen, deshalb braucht es keine Zusage. Üben die beiden schon
	 *  miteinander in dieser Runde, bekommen sie die nächste Eröffnung, sonst eine neue Übung. Hilfe, Trainer und das gemeinsame Brett bleiben. */
	public function place(int $id, string $a, string $b, string $white, string $line, int $half, int $now): int {
		$side = $white === $a ? 'w' : 'b';
		// Ändert jemand im selben Augenblick etwas, noch einmal mit dem neuen Stand
		for ($i = 0; $id && $i < 5; $i++) {
			$r = $this->row($a, $id);
			if (!$r || $r['status'] !== 'on' || $r['owner_uid'] !== $a || $r['other_uid'] !== $b) {
				break;
			}
			try {
				$this->change($r, $this->notes('see', $this->lasting($r, 'owner_note'), $this->lasting($r, 'other_note'))
					+ ['line' => $line, 'half' => $half, 'side' => $side, 'stage' => 'see', 'moves' => '', 'run' => (int)$r['run'] + 1, 'updated' => $now]);
				return $id;
			} catch (\DomainException) {
			}
		}
		$q = $this->db->getQueryBuilder();
		$q->insert('st_pairs')->values(array_map(fn ($v) => $this->param($q, $v), $this->notes('see', ['h' => ''], ['h' => '']) + ['owner_uid' => $a, 'other_uid' => $b, 'side' => $side, 'line' => $line, 'half' => $half,
			'stage' => 'see', 'status' => 'on', 'moves' => '', 'run' => 1, 'rev' => 1, 'since' => $now, 'updated' => $now]));
		$q->executeStatement();
		return (int)$q->getLastInsertId();
	}

	/** Die Klassenrunde ist vorbei. */
	public function close(int $id, int $now): void {
		$q = $this->db->getQueryBuilder();
		$q->update('st_pairs')->set('status', $this->param($q, 'end'))->set('updated', $this->param($q, $now));
		$this->only($q, ['id' => $id, 'status' => 'on'])->executeStatement();
	}

	/** Einmal am Tag (LoadNews): Beendetes und lange Liegengebliebenes löschen. */
	public function clean(int $now): void {
		foreach ($this->fetch([]) as $r) {
			if ((int)$r['updated'] < $now - ($r['status'] === 'on' ? self::REST : self::KEEP)) {
				$this->drop((int)$r['id']);
			}
		}
	}

	private function view(array $r, string $uid): array {
		$own = $r['owner_uid'] === $uid;
		$with = (string)($own ? $r['other_uid'] : $r['owner_uid']);
		$moves = $this->moves($r);
		$note = json_decode((string)$r[$this->own($r, $uid)]) ?: new \stdClass();
		unset($note->h, $note->b, $note->e, $note->c);
		return ['id' => (int)$r['id'], 'status' => $r['status'], 'own' => $own, 'with' => ['uid' => $with, 'name' => $this->users->get($with)?->getDisplayName() ?? $with],
			'my' => $this->side($r, $uid), 'line' => $r['line'], 'half' => (int)$r['half'], 'stage' => $r['stage'], 'moves' => $moves,
			'turn' => $r['status'] === 'on' && $this->turn($r, $uid, count($moves)) && ($r['stage'] === 'free' || count($moves) < (int)$r['half']),
			'note' => $note, 'help' => [$this->help($r, $own ? 'owner_note' : 'other_note'), $this->help($r, $own ? 'other_note' : 'owner_note')],
			'coach' => [$this->coach($r, $own ? 'owner_note' : 'other_note'), $this->coach($r, $own ? 'other_note' : 'owner_note')],
			'table' => [$this->at($r, $own ? 'owner_note' : 'other_note'), $this->at($r, $own ? 'other_note' : 'owner_note')], 'told' => [$this->told($r, $own ? 'owner_note' : 'other_note'), $this->told($r, $own ? 'other_note' : 'owner_note')], 'run' => (int)$r['run'], 'rev' => (int)$r['rev'], 'since' => (int)$r['since'], 'updated' => (int)$r['updated']]
			+ ($r['stage'] === 'team' ? ['team' => [...$this->team($r), $this->best($r)]] : []);
	}

	/** Züge beider ohne Fehler und Tipp: wie viele es gerade am Stück sind und wie lang die längste Strecke in diesem Durchgang war */
	private function team(array $r): array {
		$bad = [];
		foreach (['owner_note', 'other_note'] as $k) {
			$n = json_decode((string)$r[$k], true) ?: [];
			$bad += array_fill_keys([...array_keys($n['f'] ?? []), ...($n['t'] ?? [])], true);
		}
		$now = $top = 0;
		foreach (array_keys($this->moves($r)) as $i) {
			$now = isset($bad[$i]) ? 0 : $now + 1;
			$top = max($top, $now);
		}
		return [$now, $top];
	}

	/** Der gemeinsame Rekord dieser beiden in dieser Eröffnung, gleich wer eingeladen hat. Mit $n wird er erhöht, falls es mehr sind. */
	private function best(array $r, int $n = 0): int {
		$both = [(string)$r['owner_uid'], (string)$r['other_uid']];
		sort($both, SORT_STRING);
		$key = ['one_uid' => $both[0], 'two_uid' => $both[1], 'line' => (string)$r['line']];
		$q = $this->db->getQueryBuilder();
		$q->select('n')->from('st_pair_best')->orderBy('n', 'DESC');
		$result = $this->only($q, $key)->executeQuery();
		$old = $result->fetchAll();
		$result->closeCursor();
		$best = (int)($old[0]['n'] ?? 0);
		if ($n <= $best) {
			return $best;
		}
		$q = $this->db->getQueryBuilder();
		if ($old) {
			$this->only($q->update('st_pair_best')->set('n', $this->param($q, $n)), $key)->executeStatement();
		} else {
			$q->insert('st_pair_best')->values(array_map(fn ($v) => $this->param($q, $v), $key + ['n' => $n]))->executeStatement();
		}
		return $n;
	}

	/** Falsche Züge je Halbzug (f) und Halbzüge mit Tipp (t), nur an den eigenen Zügen dieser Variante */
	private function note(array $r, string $uid, array $note): string {
		$mine = fn ($i) => is_numeric($i) && (int)$i >= 0 && (int)$i < (int)$r['half'] && $this->turn($r, $uid, (int)$i);
		$f = [];
		foreach (is_array($note['f'] ?? null) ? $note['f'] : [] as $i => $n) {
			if ($mine($i) && is_int($n) && $n > 0) {
				$f[(int)$i] = min($n, 99);
			}
		}
		$b = $this->at($r, $this->own($r, $uid));
		// Am gemeinsamen Brett kann das andere Gerät schon mehr Fehlversuche gemeldet haben.
		foreach ($b ? (array)(json_decode((string)$r[$this->own($r, $uid)])->f ?? []) : [] as $i => $n) {
			$f[$i] = max($n, $f[$i] ?? 0);
		}
		$t = array_values(array_unique(array_map('intval', array_filter(is_array($note['t'] ?? null) ? $note['t'] : [], $mine))));
		$h = in_array($note['h'] ?? null, self::HELP, true) ? $note['h'] : $this->help($r, $this->own($r, $uid));
		$s = $this->secret($r, $this->own($r, $uid));
		$e = $this->tell($r, $this->own($r, $uid), $note['e'] ?? null);
		$c = $note['c'] ?? null;
		$c = $c === '' || in_array($c, JourneyPlan::MENTORS, true) ? $c : $this->coach($r, $this->own($r, $uid));
		return json_encode(['f' => (object)$f, 't' => $t, 'h' => $h] + ($c !== '' ? ['c' => $c] : []) + ($b ? ['b' => $b] : []) + ($s ? ['s' => $s] : []) + ($e['n'] ? ['e' => $e] : []));
	}

	/** Was das verbundene Gerät am gemeinsamen Brett über die andere Person meldet: Fehlversuche (f) und der letzte falsche Zug (m).
	 *  Es kommt in deren Notiz, lesen kann es nur sie. */
	private function beside(array $r, string $uid, array $seen): array {
		if (!$seen || !$this->shared($r, $uid)) {
			return [];
		}
		$with = (string)($r['owner_uid'] === $uid ? $r['other_uid'] : $r['owner_uid']);
		$k = $this->own($r, $with);
		$n = json_decode((string)$r[$k]) ?: new \stdClass();
		$f = (array)($n->f ?? []);
		foreach (is_array($seen['f'] ?? null) ? $seen['f'] : [] as $i => $x) {
			if (is_numeric($i) && (int)$i >= 0 && (int)$i < (int)$r['half'] && $this->turn($r, $with, (int)$i) && is_int($x) && $x > 0) {
				$f[(int)$i] = max(min($x, 99), $f[(int)$i] ?? 0);
			}
		}
		$n->f = (object)$f;
		if (is_string($seen['m'] ?? null) && preg_match('/^' . Tasks::MOVE . '$/D', $seen['m']) === 1) {
			$n->m = $seen['m'];
		}
		return [$k => json_encode($n)];
	}

	/** Beide sitzen am selben Brett, und dieses Gerät ist damit verbunden. */
	private function shared(array $r, string $uid): bool {
		return $this->at($r, 'owner_note') > 0 && $this->at($r, 'other_note') > 0 && $this->at($r, $this->own($r, $uid)) === 2;
	}

	private function at(array $r, string $column): int {
		return (int)(json_decode((string)$r[$column], true)['b'] ?? 0);
	}

	/** Der Trainer aus dem eigenen Konto. Leer, wenn jemand ohne Trainer übt */
	private function coach(array $r, string $column): string {
		$c = json_decode((string)$r[$column], true)['c'] ?? '';
		return in_array($c, JourneyPlan::MENTORS, true) ? $c : '';
	}

	/** Was über den Durchgang hinaus gilt: die gewählte Hilfe, der Trainer und das gemeinsame Brett */
	private function lasting(array $r, string $column): array {
		$c = $this->coach($r, $column);
		return ['h' => $this->help($r, $column)] + ($c !== '' ? ['c' => $c] : []) + ($this->at($r, $column) ? ['b' => $this->at($r, $column)] : []);
	}

	/** Die Notizen für einen neuen Durchgang. Beim Geheimauftrag bekommt eine der beiden eine Losnummer. */
	private function notes(string $stage, array $owner, array $other): array {
		$n = ['owner_note' => $owner, 'other_note' => $other];
		if ($stage === 'secret') {
			$n[random_int(0, 1) ? 'owner_note' : 'other_note']['s'] = random_int(1, 9999);
		}
		return array_map('json_encode', $n);
	}

	private function secret(array $r, string $column): int {
		return $r['stage'] === 'secret' ? (int)(json_decode((string)$r[$column], true)['s'] ?? 0) : 0;
	}

	/** Womit jemand bei „Erklär es mir“ fertig ist. Zurück geht es nicht, und voraus nur so weit, wie schon gezogen ist. */
	private function tell(array $r, string $column, mixed $new): array {
		$old = $this->told($r, $column);
		$n = is_array($new) && is_int($new['n'] ?? null) ? $new['n'] : 0;
		if ($r['stage'] !== 'tell' || $n < $old['n'] || $n > count($this->moves($r))) {
			return $old;
		}
		$w = is_string($new['w'] ?? null) ? mb_substr(trim((string)preg_replace('/[\s\x00-\x1f\x7f]+/u', ' ', $new['w'])), 0, self::WORDS) : '';
		return ['n' => $n, 'w' => $w !== '' || $n > $old['n'] ? $w : $old['w']];
	}

	private function told(array $r, string $column): array {
		$e = $r['stage'] === 'tell' ? json_decode((string)$r[$column], true)['e'] ?? [] : [];
		return ['n' => (int)($e['n'] ?? 0), 'w' => (string)($e['w'] ?? '')];
	}

	/** Leer, solange die Person noch nichts gewählt hat */
	private function help(array $r, string $column): string {
		$h = json_decode((string)$r[$column], true)['h'] ?? '';
		return in_array($h, self::HELP, true) ? $h : '';
	}

	private function own(array $r, string $uid): string {
		return $r['owner_uid'] === $uid ? 'owner_note' : 'other_note';
	}

	private function side(array $r, string $uid): string {
		return ($r['owner_uid'] === $uid) === ($r['side'] === 'w') ? 'w' : 'b';
	}

	private function turn(array $r, string $uid, int $n): bool {
		$black = str_contains($this->fen($r), ' b ');
		return $this->side($r, $uid) === (($n % 2 === 1) !== $black ? 'b' : 'w');
	}

	/** Eine Variante der App oder eine Falle, mit so vielen Halbzügen */
	private function lesson(string $line, int $half): bool {
		return $half >= 2 && $half <= 40 && preg_match('/^[^\x00-\x1f|]{1,40}\|[^\x00-\x1f]{1,110}$/Du', $line) === 1;
	}

	private function trap(string $line): bool {
		return str_starts_with($line, 'falle|');
	}

	private function fen(array $r): string {
		return str_starts_with((string)$r['line'], 'fen|') ? substr((string)$r['line'], 4) : '';
	}

	/** Eine erlaubte Stellung, in der noch jemand ziehen kann */
	private function playable(string $fen): bool {
		try {
			return $fen !== '' && !MatchRules::play([], $fen)['end'];
		} catch (\InvalidArgumentException) {
			return false;
		}
	}

	private function moves(array $r): array {
		return (string)$r['moves'] === '' ? [] : explode(' ', (string)$r['moves']);
	}

	private function row(string $uid, int $id): ?array {
		$r = $uid === '' ? null : ($this->fetch(['id' => $id])[0] ?? null);
		return $r && in_array($uid, [$r['owner_uid'], $r['other_uid']], true) ? $r : null;
	}

	/** Ändern beide im selben Augenblick etwas, gilt nur eines. */
	private function change(array $r, array $set): void {
		$q = $this->db->getQueryBuilder();
		$q->update('st_pairs');
		foreach (['rev' => (int)$r['rev'] + 1] + $set as $k => $v) {
			$q->set($k, $this->param($q, $v));
		}
		if ($this->only($q, ['id' => (int)$r['id'], 'rev' => (int)$r['rev']])->executeStatement() !== 1) {
			throw new \DomainException('Die Übung hat sich gerade geändert');
		}
	}

	private function drop(int $id): void {
		$q = $this->db->getQueryBuilder();
		$this->only($q->delete('st_pairs'), ['id' => $id])->executeStatement();
	}

	private function fetch(array $where): array {
		$q = $this->db->getQueryBuilder();
		$q->select('*')->from('st_pairs')->orderBy('id', 'ASC');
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
