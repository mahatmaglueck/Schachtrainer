<?php
declare(strict_types=1);

// Turnier: Wer darf einladen, wer spielt gegen wen, was zählt, was passiert, wenn die Zeit um ist. Echte Partien, echte Datenbank im Speicher.
namespace OCP {
	interface IGroup {}
	interface IUser {}
	class IUserSession { public function __construct(private ?string $uid) {} public function getUser() { return $this->uid === null ? null : new \Mensch($this->uid); } }
	class IUserManager { public array $off = []; public array $gone = [];
		public function get(string $uid) { return $uid === '' || in_array($uid, $this->gone, true) ? null : new \Mensch($uid, !in_array($uid, $this->off, true)); }
		public function userExists(string $uid): bool { return $this->get($uid) !== null; } }
	class IGroupManager { public array $of = []; public function getUserGroupIds($u): array { return $this->of[$u->getUID()] ?? []; } public function get(string $gid) { return new \Gruppe($gid, []); } }
	class IURLGenerator { public function linkToRouteAbsolute(string $r, array $p = []): string { return $r . implode($p); } }
	class IL10N { public function l(string $t, $x, array $o = []): string { return gmdate('j.n.Y', $x); } }
}
namespace OCP\Collaboration\Reference { class IReferenceManager { public function invalidateCache(string $p): void {} } }
namespace OCP\Notification { class IManager { public array $sent = []; public function createNotification() { return new \Zettel(); } public function markProcessed($n): void {} public function notify($n): void { $this->sent[] = $n->d; } } }
namespace OCP\L10N { class IFactory { public array $of = []; public function getUserLanguage($u): string { return $this->of[$u->getUID()] ?? 'de'; } public function get(string $a, string $l) { return new \OCP\IL10N(); } } }
namespace OCP\Group { class ISubAdmin { public array $of = []; public function getSubAdminsGroups($u): array { return $this->of[$u->getUID()] ?? []; } } }
namespace OCA\Schachtrainer\Service { class PgnSync { public array $ids = []; public function gameMatch(int $id): void { $this->ids[] = $id; } } }
namespace {
	class Mensch implements OCP\IUser {
		public function __construct(private string $uid, private bool $on = true) {}
		public function getUID(): string { return $this->uid; }
		public function getDisplayName(): string { return ucfirst($this->uid); }
		public function isEnabled(): bool { return $this->on; }
	}
	class Zettel { public array $d = []; public function __call(string $n, array $a) { $this->d[$n] = $a; return $this; } }
	class Gruppe implements OCP\IGroup {
		public function __construct(private string $id, public array $m) {}
		public function getGID(): string { return $this->id; }
		public function getDisplayName(): string { return 'Gruppe ' . $this->id; }
		public function inGroup($u): bool { return in_array($u->getUID(), $this->m, true); }
	}
	require __DIR__ . '/nextcloud-stubs.php';
	require __DIR__ . '/db-stubs.php';
	foreach (['PgnPosition', 'MatchRules', 'Zughilfe', 'Broadcast', 'Matches', 'Groups', 'CupPlan', 'Reach', 'Cups', 'Texts', 'CupDates'] as $f) { require __DIR__ . "/../lib/Service/$f.php"; }
	require __DIR__ . '/../lib/Controller/CupController.php';
	use OCA\Schachtrainer\Service\CupPlan;
	use OCA\Schachtrainer\Service\Cups;
	function check(bool $ok, string $what): void { if (!$ok) { throw new RuntimeException('Turnier: ' . $what); } }

	/* ---------- Auslosung ohne Datenbank ---------- */
	$treffen = function (array $games): array { $n = []; foreach ($games as $g) { $k = min($g['white'], $g['black']) . '-' . max($g['white'], $g['black']); $n[$k] = ($n[$k] ?? 0) + 1; } return $n; };
	// Jeder gegen jeden: alle Begegnungen genau einmal, niemand zweimal in einer Runde, Farben ausgeglichen.
	foreach (range(2, 12) as $n) {
		$runden = CupPlan::circle(range(1, $n)); $alle = []; $weiss = array_fill(1, $n, 0);
		check(count($runden) === CupPlan::most($n), "$n: Runden");
		foreach ($runden as $r) { $da = array_merge(...$r); check(count(array_unique($da)) === count($da) && count(array_filter($da)) === $n, "$n: jeder einmal je Runde");
			foreach ($r as [$w, $b]) { $alle[] = ['white' => $w, 'black' => $b]; if ($b) { $weiss[$w]++; $weiss[$b]--; } } }
		check(max($treffen($alle)) === 1 && count(array_filter($alle, fn ($g) => $g['black'])) === $n * ($n - 1) / 2, "$n: jede Begegnung einmal"); check(max(array_map('abs', $weiss)) <= 2, "$n: Farben " . json_encode($weiss));
	}
	// Nach Punkten: keine Begegnung doppelt, spielfrei höchstens einmal, die Farben bleiben ausgeglichen. Der Zufall ist festgelegt.
	mt_srand(7);
	foreach ([3 => 2, 4 => 2, 5 => 4, 6 => 4, 7 => 5, 8 => 6, 9 => 5, 13 => 7, 40 => 7, 101 => 7, 200 => 9] as $n => $runden) {
		foreach (range(1, $n > 40 ? 1 : 15) as $mal) {
			$games = []; $ids = range(1, $n);
			for ($r = 1; $r <= $runden; $r++) {
				$ids = $r === 1 ? $ids : array_column(CupPlan::table($ids, $games), 'id');
				$p = CupPlan::points($games); $ab = 0;
				$paare = CupPlan::swiss($ids, $games, $runden - $r); $da = array_merge(...$paare); sort($da);
				check(array_values(array_filter($da)) === range(1, $n), "$n: alle spielen");
				foreach ($paare as [$w, $b]) { $ab = max($ab, $b ? abs(($p[$w] ?? 0) - ($p[$b] ?? 0)) : 0); $games[] = ['white' => $w, 'black' => $b, 'result' => $b ? ['w', 'b', 'd'][mt_rand(0, 2)] : '+']; }
				check($n < 40 || $ab <= 2, "$n Runde $r: ähnlich viele Punkte, Abstand $ab");
			}
			check(max($treffen($games)) === 1, "$n: doppelt " . json_encode(array_filter($treffen($games), fn ($x) => $x > 1)));
			$farbe = []; foreach ($games as $g) { if ($g['black']) { $farbe[$g['white']] = ($farbe[$g['white']] ?? 0) + 1; $farbe[$g['black']] = ($farbe[$g['black']] ?? 0) - 1; } }
			check(max(array_map('abs', $farbe)) <= 3, "$n: Farben " . max(array_map('abs', $farbe)));
		}
	}
	$g = fn (int $w, int $b, string $r) => ['white' => $w, 'black' => $b, 'result' => $r];
	check(CupPlan::swiss([1, 2, 3, 4], [$g(1, 2, 'w'), $g(3, 4, 'w')], 0)[0] === [3, 1] || CupPlan::swiss([1, 3, 2, 4], [$g(1, 2, 'w'), $g(3, 4, 'w')], 0)[0] === [1, 3], 'die Sieger treffen sich');
	check(CupPlan::swiss([1, 2], [$g(1, 2, 'w')], 0) === [[2, 1]], 'geht es nicht anders, noch einmal, mit getauschten Farben');
	// Tabelle: Punkte, dann die Gegner, sonst derselbe Platz
	$t = CupPlan::table([1, 2, 3, 4], [$g(1, 2, 'w'), $g(3, 4, 'd')]);
	check(array_column($t, 'place', 'id') === [1 => 1, 3 => 2, 4 => 2, 2 => 4] && array_column($t, 'points', 'id') === [1 => 1.0, 3 => .5, 4 => .5, 2 => 0.0] && !array_filter(array_column($t, 'tie')), 'Tabelle: ' . json_encode($t));
	$t = CupPlan::table([1, 2, 3, 4], [$g(1, 2, 'w'), $g(3, 4, 'w'), $g(2, 4, 'w'), $g(1, 3, 'd')]);
	check(array_column($t, 'place', 'id') === [1 => 1, 3 => 2, 2 => 3, 4 => 4] && array_column($t, 'tie', 'id') === [1 => false, 3 => true, 2 => false, 4 => false], 'gleiche Punkte, stärkere Gegner: ' . json_encode($t));

	/* ---------- Ein ganzes Turnier ---------- */
	$db = new OCP\IDBConnection();
	$db->pdo->exec('CREATE TABLE st_matches (id INTEGER PRIMARY KEY, white TEXT, black TEXT, created_by TEXT, uci TEXT, fen TEXT, status TEXT, result TEXT, reason TEXT, created INTEGER, updated INTEGER, zh INTEGER, neun INTEGER, match_rev INTEGER DEFAULT 0, tisch INTEGER DEFAULT 0, draw_side TEXT DEFAULT \'-\');
		CREATE TABLE st_cups (id INTEGER PRIMARY KEY, owner_uid TEXT, group_id TEXT, mode TEXT, rounds INTEGER, days INTEGER, round INTEGER, status TEXT, due TEXT, since INTEGER, begins TEXT DEFAULT \'\', at INTEGER DEFAULT 0);
		CREATE TABLE st_cup_people (id INTEGER PRIMARY KEY, cup_id INTEGER, user_id TEXT, state TEXT, seen INTEGER DEFAULT 0, UNIQUE(cup_id, user_id));
		CREATE TABLE st_cup_games (id INTEGER PRIMARY KEY, cup_id INTEGER, round INTEGER, white INTEGER, black INTEGER DEFAULT 0, match_id INTEGER DEFAULT 0, result TEXT DEFAULT \'\')');
	$users = new OCP\IUserManager(); $nc = new OCP\IGroupManager(); $sub = new OCP\Group\ISubAdmin(); $sub->of = ['jana' => ['ag' => $ag = new Gruppe('ag', ['ada', 'ben', 'cem', 'dora', 'jana'])]];
	$conf = new class extends OCP\IConfig { public string $nur = 'no'; public function getAppValue(string $a, string $k, string $d = ''): string { return $k === 'shareapi_only_share_with_group_members' ? $this->nur : $d; } };
	$notes = new OCP\Notification\IManager(); $files = new OCA\Schachtrainer\Service\PgnSync();
	$matches = new OCA\Schachtrainer\Service\Matches($db, $users, $notes, new OCP\IURLGenerator(), new OCP\Collaboration\Reference\IReferenceManager(), $files, $conf);
	$cups = new Cups($db, new OCA\Schachtrainer\Service\Groups($sub, $users, $nc), $matches, $users, $nc, $conf);
	$als = fn (?string $uid) => new OCA\Schachtrainer\Controller\CupController(new OCP\IRequest(), new OCP\IUserSession($uid), $cups);
	$zahl = fn (string $t): int => (int)$db->pdo->query("SELECT COUNT(*) FROM $t")->fetchColumn();
	$mine = fn (?string $uid): array => $als($uid)->index()->data['cups'];
	// Vier Züge bis zum Narrenmatt: Schwarz gewinnt.
	$matt = function (array $m) use ($matches): void { foreach (['f2f3', 'e7e5', 'g2g4', 'd8h4'] as $i => $u) { $x = $matches->get((int)$m['id']); $matches->move($x, $matches->toMove($x), $u, $i); } };
	$laufend = fn (): array => $db->pdo->query("SELECT * FROM st_matches WHERE status = 'active' ORDER BY id")->fetchAll(PDO::FETCH_ASSOC);

	// Alle in der Nextcloud dürfen einladen, nicht nur Dozenten. Mit unsinnigen Angaben, sich selbst oder Unbekannten geht nichts.
	foreach ([['', []], ['', ['ada']], ['', ['ben'], true, 'quatsch'], ['', ['ben'], true, 'swiss', 0], ['', ['ben'], true, 'swiss', 10], ['', ['ben'], true, 'swiss', 3, 2], ['ag', ['ben']], ['', range(1, 200)]] as $x) { check($als('ada')->create(...$x)->status === 400, 'ungültig: ' . substr(json_encode($x), 0, 60)); }
	check($als(null)->create('', ['ben'])->status === 400 && $als('jana')->create('ag', ['otto'])->status === 400, 'ohne Konto, von außerhalb der Gruppe');
	$users->gone = ['ben']; check($als('ada')->create('', ['ben'])->status === 400, 'gibt es nicht'); $users->gone = []; $users->off = ['ben']; check($als('ada')->create('', ['ben'])->status === 400, 'gesperrt'); $users->off = [];
	// Erlaubt die Nextcloud nur Teilen innerhalb der Gruppe, gilt das auch hier.
	$conf->nur = 'yes'; $nc->of = ['ada' => ['x'], 'ben' => ['y'], 'cem' => ['x', 'y']]; check($als('ada')->create('', ['cem', 'ben'])->status === 400 && $zahl('st_cups') === 0, 'nur innerhalb der Gruppe'); check($als('ada')->create('', ['cem'])->status === 200, 'gemeinsame Gruppe'); check($als('ada')->end(1)->status === 200 && $zahl('st_cups') + $zahl('st_cup_people') === 0, 'abgesagt, alles weg'); $conf->nur = 'no';

	// Ada lädt vier ein und spielt selbst mit.
	$c = $als('ada')->create('', ['ben', 'cem', 'dora', 'emil', 'ada'], true, 'swiss', 3, 3)->data; $id = $c['id'];
	check([$c['own'], $c['state'], $c['in'], $c['ask'], $c['status'], $c['name']] === [true, 'in', 1, 4, 'invite', ''] && count($c['people']) === 5, 'angelegt: ' . json_encode($c));
	check($notes->sent === [], 'keine Meldung außerhalb der einen am Tag');
	$b = $mine('ben'); check(count($b) === 1 && [$b[0]['own'], $b[0]['state'], $b[0]['by'], $b[0]['match']] === [false, 'ask', ['uid' => 'ada', 'name' => 'Ada'], null], 'Ben ist eingeladen: ' . json_encode($b));
	check(array_column($als('ben')->look($id)->data['people'], 'uid') === ['ada'], 'Ben sieht nur, wer schon dabei ist');
	// Fremde sehen und ändern nichts, Eingeladene leiten nicht.
	$fremd = function (?string $uid) use ($als, $id): array { $x = $als($uid); return [$x->look($id)->status, $x->answer($id, true)->status, $x->start($id)->status, $x->extend($id)->status, $x->score($id, 1, 'w')->status, $x->game($id, 1)->status, $x->end($id)->status]; };
	foreach (['otto', 'jana', null] as $uid) { check($fremd($uid) === array_fill(0, 7, 404) && $mine($uid) === [], 'fremd: ' . $uid); }
	check([$als('ben')->start($id)->status, $als('ben')->end($id)->status, $als('ben')->extend($id)->status] === [404, 404, 404], 'Ben leitet nicht');
	check($als('ada')->start($id)->status === 404, 'allein geht es nicht los');
	foreach (['ben', 'cem', 'dora'] as $u) { check($als($u)->answer($id, true)->status === 200, "$u sagt zu"); }
	check($als('emil')->answer($id, false)->status === 200 && $mine('emil') === [] && $als('emil')->look($id)->status === 404 && $als('emil')->answer($id, true)->status === 200 && $als('emil')->answer($id, false)->status === 200, 'Emil sagt ab, vorher darf er es sich anders überlegen');
	check(array_column($als('ada')->look($id)->data['people'], 'state', 'uid') === ['ada' => 'in', 'ben' => 'in', 'cem' => 'in', 'dora' => 'in', 'emil' => 'no'], 'Ada sieht, wer zugesagt hat');

	// Vier Leute, drei Runden: Jede Runde legt die App selbst an.
	$c = $als('ada')->start($id)->data;
	check([$c['status'], $c['round'], $c['rounds'], $c['mode'], $c['all'], $c['ready'], $c['due']] === ['run', 1, 3, 'rr', 2, 0, gmdate('Y-m-d', time() + 3 * 86400)] && $als('ada')->start($id)->status === 404, 'Runde 1: ' . json_encode($c));
	check($als('emil')->answer($id, true)->status === 404 && count($laufend()) === 2 && count($files->ids) === 2 && $notes->sent === [], 'zwei Partien, Einladung vorbei');
	$b = $mine('ben')[0]; check($b['match']['status'] === 'active' && $b['match']['my'] !== null && in_array($b['match']['opp'], ['ada', 'cem', 'dora'], true) && $matches->listFor('ben')[0]['id'] === $b['match']['id'], 'Bens Partie steht auch in der Liste seiner Partien');
	$g1 = $als('ben')->look($id)->data['games']; check(count($g1) === 2 && $als('ben')->game($id, $g1[0]['id'])->status === 404, 'nur die laufende Runde, laufende Partien sieht sonst niemand');
	$sieger = [];
	foreach ([1, 2, 3] as $r) {
		[$x, $y] = $laufend(); $sieger[] = $x['black']; $matt($x);
		check($als('ada')->look($id)->data['round'] === $r && $als('ada')->look($id)->data['ready'] === 1, "Runde $r wartet auf die zweite Partie");
		$matches->resign($y, $y['black']); $sieger[] = $y['white'];
		$c = $als('cem')->look($id)->data; check($c['round'] === min(3, $r + 1) && $c['status'] === ($r < 3 ? 'run' : 'done'), "nach Runde $r geht es von selbst weiter: " . json_encode([$c['round'], $c['status']]));
	}
	$p = array_column($c['people'], 'uid', 'id'); $soll = array_count_values($sieger) + array_fill_keys(['ada', 'ben', 'cem', 'dora'], 0);
	check(count($c['games']) === 6 && max($treffen(array_map(fn ($g) => ['white' => $g['w'], 'black' => $g['b']], $c['games']))) === 1, 'jeder gegen jeden');
	foreach ($c['table'] as $z) { check($z['points'] == $soll[$p[$z['id']]], 'Punkte: ' . json_encode([$c['table'], $soll])); }
	check($laufend() === [] && $mine('ben')[0]['place'] === array_column($c['table'], 'place', 'id')[array_search('ben', $p, true)] && !$mine('ben')[0]['seen'], 'Ben erfährt seinen Platz');
	$als('ben')->seen($id); check($mine('ben')[0]['seen'] && !$mine('cem')[0]['seen'], 'gelesen');
	$e = $als('ben')->game($id, $c['games'][0]['id'])->data; check(in_array([$e['result'], $e['reason'], $e['moves']], [['0-1', 'mate', 'f2f3 e7e5 g2g4 d8h4'], ['1-0', 'resign', '']], true) && $als('otto')->game($id, $c['games'][0]['id'])->status === 404, 'beendete Partien ansehen, nur im Turnier: ' . json_encode($e));
	check($als('ben')->answer($id, false)->status === 404 && $als('ada')->end($id)->status === 404 && $als('ada')->extend($id)->status === 404, 'beendet ist beendet');

	// Turnier aus dem Dozenten-Bereich: Jana spielt nicht mit. Fünf Leute nach Punkten, eine Person hat frei.
	$ag->m[] = 'emil'; $c = $als('jana')->create('ag', ['ada', 'ben', 'cem', 'dora', 'emil'], false, 'swiss', 3, 1)->data; $id = $c['id'];
	check($c['name'] === 'Gruppe ag' && $c['group'] === 'ag' && $c['state'] === '' && $c['in'] === 0, 'Turnier der Gruppe'); foreach (['ada', 'ben', 'cem', 'dora', 'emil'] as $u) { $als($u)->answer($id, true); }
	$c = $als('jana')->start($id)->data; $frei = array_values(array_filter($c['games'], fn ($g) => !$g['b'])); check($c['mode'] === 'swiss' && $c['all'] === 2 && count($frei) === 1 && $frei[0]['r'] === '+', 'spielfrei: ' . json_encode($c['games']));
	check($als('jana')->score($id, $frei[0]['id'], 'w')->status === 404, 'spielfrei lässt sich nicht werten');
	[$x, $y] = $laufend();
	// Die Leitung verlängert um einen Tag. Am letzten Tag und in der Nacht danach passiert noch nichts, danach verliert, wer am Zug ist.
	$tag = strtotime($c['due'] . ' UTC'); check($als('jana')->extend($id)->data['due'] === gmdate('Y-m-d', $tag + 86400), 'einen Tag länger'); $tag += 86400;
	$matches->move($matches->get((int)$x['id']), $x['white'], 'e2e4', 0); $notes->sent = [];
	$cups->tickAll($tag + 86400 + 3600); check(count($laufend()) === 2, 'der letzte Tag ist noch nicht überall vorbei');
	$cups->tickAll($tag + 2 * 86400);
	$x = $matches->get((int)$x['id']); $y = $matches->get((int)$y['id']);
	check([$x['result'], $x['reason'], $y['result'], $y['reason']] === ['1-0', 'time', '0-1', 'time'], 'wer am Zug ist, verliert: ' . json_encode([$x, $y]));
	check(count($notes->sent) === 4 && count(array_filter($notes->sent, fn ($n) => $n['setSubject'][0] === 'end')) === 4, 'beide erfahren das Ende ihrer Partie');
	$c = $als('jana')->look($id)->data; check($c['round'] === 2 && $c['due'] === gmdate('Y-m-d', $tag + 3 * 86400) && count($laufend()) === 2, 'die zweite Runde läuft: ' . json_encode($c));
	$cups->tickAll($tag + 2 * 86400); check(count($laufend()) === 2 && $zahl('st_cup_games') === 6 + 6, 'keine Runde doppelt');
	// Werten kann nur Jana, eine Partie nur einmal.
	$offen = array_values(array_filter($c['games'], fn ($g) => $g['round'] === 2 && $g['r'] === '')); check($als('ada')->score($id, $offen[0]['id'], 'w')->status === 404 && $als('jana')->score($id, $offen[0]['id'], 'x')->status === 404, 'niemand sonst wertet');
	$s = $als('jana')->score($id, $offen[0]['id'], 'd')->data; check(array_column($s['games'], 'r', 'id')[$offen[0]['id']] === 'd' && $s['ready'] === 1 && $als('jana')->score($id, $offen[0]['id'], 'w')->status === 404, 'als Remis gewertet');
	// Aussteigen: Die laufende Partie zählt für die andere Person, danach wird man nicht mehr ausgelost.
	[$z] = $laufend(); $weg = $z['white']; check($als($weg)->answer($id, false)->status === 200 && $als($weg)->look($id)->status === 404, 'ausgestiegen');
	$c = $als('jana')->look($id)->data; $p = array_column($c['people'], 'uid', 'id'); $nr = array_search($weg, $p, true);
	check($matches->get((int)$z['id'])['result'] === '0-1' && $c['round'] === 3 && $c['all'] === 2 && !array_filter($c['games'], fn ($g) => $g['round'] === 3 && in_array($nr, [$g['w'], $g['b']], true)), 'Runde 3 ohne die Person: ' . json_encode($c['games']));
	check(max($treffen(array_map(fn ($g) => ['white' => $g['w'], 'black' => $g['b']], $c['games']))) === 1 && in_array($nr, array_column($c['table'], 'id'), true), 'niemand trifft zweimal auf dieselbe Person');
	// Ein gelöschtes Konto: Seine Partie gewinnt die andere Person, in den Paarungen bleibt eine Lücke.
	$db->pdo->exec("DELETE FROM st_cup_people WHERE id = $nr"); $c = $als('jana')->look($id)->data; check(!in_array($nr, array_column($c['people'], 'id'), true) && !in_array($nr, array_column($c['table'], 'id'), true) && $c['status'] === 'run', 'gelöschtes Konto');
	// Beenden: Die Tabelle bleibt, angefangene Partien gehören weiter den beiden.
	check($als('jana')->end($id)->status === 200 && $als('jana')->look($id)->data['status'] === 'done' && count($laufend()) === 2, 'vorzeitig beendet');

	/* ---------- Mit Termin, auch im Kalender ---------- */
	$l10n = new OCP\L10N\IFactory(); $dates = new OCA\Schachtrainer\Service\CupDates($cups, new OCA\Schachtrainer\Service\Texts(), $users, $l10n, new OCP\IURLGenerator());
	// Lange Zeilen zusammensetzen, wie es jeder Kalender tut
	$termin = function (string $uid, int $id) use ($dates): ?array { $e = $dates->all($uid)["cup-$id.ics"] ?? null; if (!$e) { return null; } $x = [];
		foreach (explode("\r\n", $e['ics']) as $z) { check(strlen($z) <= 75 && !str_contains($z, "\n") && mb_check_encoding($z, 'UTF-8'), 'Zeile im Kalender: ' . $z); }
		foreach (explode("\r\n", str_replace("\r\n ", '', $e['ics'])) as $z) { if (preg_match('/^([A-Z]+)[^:]*:(.*)$/', $z, $m)) { check(in_array($m[1], ['BEGIN', 'END'], true) || !isset($x[$m[1]]), 'doppelt: ' . $z); $x[$m[1]] = $m[2]; } } return $x; };
	$db->pdo->exec('DELETE FROM st_cups; DELETE FROM st_cup_people; DELETE FROM st_cup_games; DELETE FROM st_matches');
	$tagNr = fn (int $n): string => gmdate('Y-m-d', time() + $n * 86400);
	foreach (['quatsch', '2026-02-30', $tagNr(-5), $tagNr(400), $tagNr(3) . "\nX"] as $x) { check($als('ada')->create('', ['ben'], true, 'swiss', 3, 3, $x)->status === 400, 'kein Termin: ' . $x); }
	foreach ([['', 0], [$tagNr(3), 0], [$tagNr(3), time() + 9 * 86400], ['', time() + 86400]] as [$x, $um]) { check($als('ada')->create('', ['ben'], true, 'ort', 3, 3, $x, $um)->status === 400, 'vor Ort ohne passende Uhrzeit: ' . json_encode([$x, $um])); }
	$ohne = $als('ada')->create('', ['ben'], true, 'swiss', 3, 3)->data['id']; check($dates->all('ada') === [] && $dates->all('ben') === [] && $dates->all('') === [], 'ohne Termin kein Eintrag');
	$c = $als('ada')->create('', ['ben', 'cem', 'dora', 'emil'], true, 'swiss', 3, 3, $tagNr(5))->data; $id = $c['id']; check($c['begins'] === $tagNr(5) && $c['status'] === 'invite', 'geplant');
	foreach (['ben', 'cem', 'dora'] as $u) { $als($u)->answer($id, true); }
	$e = $termin('ada', $id); $f = gmdate('Ymd', time() + 5 * 86400);
	check([$e['DTSTART'], $e['DTEND'], $e['STATUS'], $e['SUMMARY'], $e['TRANSP']] === [$f, gmdate('Ymd', time() + 15 * 86400), 'CONFIRMED', 'Dein Turnier', 'TRANSPARENT'], 'Eintrag der Leitung: ' . json_encode($e));
	$e = $termin('emil', $id); check($e['STATUS'] === 'TENTATIVE' && $e['SUMMARY'] === 'Turnier von Ada' && str_contains($e['DESCRIPTION'], 'Einladung'), 'Emil hat noch nicht zugesagt: ' . json_encode($e, JSON_UNESCAPED_UNICODE));
	$l10n->of = ['ben' => 'en']; check($termin('ben', $id)['SUMMARY'] !== 'Turnier von Ada' && $dates->name('ben') !== $dates->name('ada'), 'in der eigenen Sprache');
	check($dates->all('otto') === [] && $dates->all('jana') === [], 'Fremde haben keinen Eintrag');
	// Verschieben: nur die Leitung, danach werden alle neu gefragt.
	check($als('ben')->plan($id, $tagNr(6))->status === 404 && $als('ada')->plan($id, '')->status === 404 && $als('ada')->plan($id, 'morgen')->status === 404, 'so nicht verschoben');
	$c = $als('ada')->plan($id, $tagNr(6))->data; check([$c['begins'], $c['in'], $c['ask']] === [$tagNr(6), 1, 4] && $termin('ben', $id)['DTSTART'] === gmdate('Ymd', time() + 6 * 86400), 'verschoben: ' . json_encode($c));
	// Am Tag selbst geht es von allein los, nach der Zeitzone der Leitung. Vorher müssen zwei dabei sein.
	$start = strtotime($tagNr(6) . ' UTC'); $cups->tickAll($start + 3600); check($cups->look('ada', $id, $start + 3600)['status'] === 'invite', 'allein beginnt nichts');
	foreach (['ben', 'cem', 'dora'] as $u) { $als($u)->answer($id, true); }
	$conf->user['ada']['timezone'] = 'America/New_York'; $cups->tickAll($start + 3600); check($cups->look('ada', $id, $start + 3600)['status'] === 'invite', 'in New York ist noch gestern'); $conf->user['ada']['timezone'] = 'Quatsch/Zone';
	check($cups->look('emil', $id, $start - 7200)['status'] === 'invite' && $cups->look('emil', $id, $start + 7200) === null, 'Emil hat nicht zugesagt, die Einladung ist mit dem Beginn vorbei');
	$c = $cups->look('ben', $id, $start + 7200); check([$c['status'], $c['round'], $c['begins']] === ['run', 1, $tagNr(6)] && $termin('emil', $id) === null, 'von selbst begonnen');
	$l10n->of = []; $e = $termin('ben', $id); $gegen = ucfirst($c['match']['opp']); check($e['STATUS'] === 'CONFIRMED' && str_contains($e['DESCRIPTION'], $gegen) && $e['DTEND'] === gmdate('Ymd', $start + 10 * 86400), 'im Kalender steht die laufende Runde: ' . json_encode($e, JSON_UNESCAPED_UNICODE));
	$cups->end('ada', $id, $start + 86400); check($termin('ben', $id)['DTEND'] === gmdate('Ymd', $start + 2 * 86400), 'beendet: Der Eintrag endet, wann es zu Ende war');
	// Vor Ort: einladen und Termin, aber keine Partien in der App. Danach ist es von selbst vorbei.
	$ag->m = ['ada', 'ben']; $um = strtotime($tagNr(4) . ' 14:30 UTC'); $c = $als('jana')->create('ag', ['ada', 'ben'], false, 'ort', 3, 3, $tagNr(4), $um)->data; $id = $c['id']; $als('ada')->answer($id, true); $als('ben')->answer($id, true);
	$e = $termin('ada', $id); check([$e['DTSTART'], $e['DTEND'], $e['TRANSP'], $e['SUMMARY']] === [gmdate('Ymd\THis\Z', $um), gmdate('Ymd\THis\Z', $um + 3 * 3600), 'OPAQUE', 'Turnier Gruppe ag'], 'vor Ort mit Uhrzeit: ' . json_encode($e));
	check($als('jana')->start($id)->status === 404, 'vor Ort beginnt nicht in der App'); $cups->tickAll($um + 3600); check($cups->look('ada', $id, $um + 3600)['status'] === 'invite', 'läuft gerade'); $c = $cups->look('ada', $id, $um + 13 * 3600); check($c['status'] === 'done' && $c['games'] === [] && $c['table'] === [], 'vorbei');
	// Freier Text kann keine eigenen Kalenderzeilen einschleusen.
	$db->pdo->exec("UPDATE st_cups SET group_id = 'a,b;c\\d" . "\r\nURL:http://x' WHERE id = $id"); $e = $termin('ada', $id); check(str_contains($e['SUMMARY'], 'a\\,b\\;c\\\\d') && !str_contains($e['URL'], '//x'), 'Sonderzeichen: ' . json_encode($e));
	// Ein weit voraus geplantes Turnier räumt niemand ab.
	$id = $als('ada')->create('', ['ben'], true, 'swiss', 3, 3, $tagNr(90))->data['id']; $cups->clean(time() + 60 * 86400); check($cups->look('ada', $id, time()) !== null && $cups->look('ada', $ohne, time()) === null, 'geplant bleibt, vergessen verschwindet');
	$als('ada')->end($id); check(!isset($dates->all('ben')["cup-$id.ics"]), 'abgesagt, auch aus dem Kalender');
	$db->pdo->exec('DELETE FROM st_cups; DELETE FROM st_cup_people; DELETE FROM st_cup_games');

	// Höchstens fünf offene Turniere je Person
	foreach (range(1, 5) as $i) { check($als('ben')->create('', ['ada'])->status === 200, "Turnier $i"); } check($als('ben')->create('', ['ada'])->status === 400, 'das sechste');
	// Aufräumen: Beendete und nie begonnene nach dreißig Tagen, dazu Reste gelöschter Konten. Laufende nie.
	$db->pdo->exec("UPDATE st_cups SET status = 'run', round = 1, due = '2099-01-01' WHERE id = (SELECT MAX(id) FROM st_cups)"); $db->pdo->exec("INSERT INTO st_cup_people (cup_id, user_id, state) VALUES (99, 'ada', 'in')"); $db->pdo->exec("INSERT INTO st_cup_games (cup_id, round, white) VALUES (99, 1, 1)");
	$cups->clean(time() + 29 * 86400); check($zahl('st_cups') === 5 && !$db->pdo->query('SELECT COUNT(*) FROM st_cup_games WHERE cup_id = 99')->fetchColumn(), 'noch da, nur die Reste sind weg: ' . $zahl('st_cups'));
	$cups->clean(time() + 40 * 86400); check($zahl('st_cups') === 1 && $zahl('st_cup_games') === 0 && $zahl('st_cup_people') === 1, 'aufgeräumt: ' . json_encode([$zahl('st_cups'), $zahl('st_cup_games'), $zahl('st_cup_people')]));
	/* ---------- Beide am selben elektronischen Brett (Matches::table, #349) ---------- */
	$db->pdo->exec("INSERT INTO st_matches (id, white, black, created_by, uci, fen, status, created, updated, zh, neun, match_rev) VALUES (900, 'ada', 'ben', 'ada', '', '', 'active', 1, 1, 0, 518, 0)");
	$tisch = fn (string $u, int $how): array => $matches->table($matches->get(900), $u, $how)['table'];
	$zug = fn (string $u, string $m, int $n): array => $matches->move($matches->get(900), $u, $m, $n);
	$geht = function (callable $f): bool { try { $f(); return true; } catch (DomainException $e) { return false; } };
	$post = fn (): int => count($notes->sent);
	check($matches->view($matches->get(900), 'ada')['table'] === [0, 0] && !$geht(fn () => $zug('ben', 'e2e4', 0)), 'ohne Zusage zieht jede Person nur ihre Farbe');
	foreach ([['cem', 2], ['', 2], ['ada', 3], ['ada', -1]] as $x) { check(!$geht(fn () => $tisch(...$x)), 'geht nicht: ' . json_encode($x)); }
	// Ada ist verbunden und fragt. Bis Ben zusagt, ändert das nichts.
	check($tisch('ada', 2) === [2, 0] && $matches->view($matches->get(900), 'ben')['table'] === [0, 2], 'jede Seite sieht zuerst sich selbst');
	$zug('ada', 'e2e4', 0); check(!$geht(fn () => $zug('ada', 'e7e5', 1)), 'eine Zusage allein reicht nicht');
	// Ben sagt zu: Adas Gerät meldet beide Farben, Bens Gerät weiter nur seine. Benachrichtigt wird niemand, beide sitzen davor.
	check($tisch('ben', 1) === [1, 2], 'zugesagt'); $vor = $post(); $x = $zug('ada', 'e7e5', 1);
	check([$x['uci'], $x['myTurn'], $post()] === [['e2e4', 'e7e5'], true, $vor], 'der Zug der anderen Person: ' . json_encode([$x['uci'], $x['myTurn'], $post() - $vor]));
	check(!$geht(fn () => $zug('ben', 'g1f3', 2)) && !$geht(fn () => $zug('cem', 'g1f3', 2)) && !$geht(fn () => $zug('ada', 'g1f3', 1)), 'nur das verbundene Gerät, keine Fremden, nichts Veraltetes');
	// Ein Remisangebot von Weiß bleibt stehen, wenn Weiß zieht, und verfällt mit dem Zug von Schwarz, egal von welchem Gerät er kommt.
	$db->pdo->exec("UPDATE st_matches SET draw_side = 'w' WHERE id = 900"); $zug('ada', 'g1f3', 2); check($matches->get(900)['draw_side'] === 'w', 'Angebot steht noch'); $zug('ada', 'b8c6', 3); check($matches->get(900)['draw_side'] === '-', 'Schwarz hat weitergespielt');
	// Ein Nein von einer Person beendet es für beide.
	check($tisch('ben', 0) === [0, 0] && $matches->view($matches->get(900), 'ada')['table'] === [0, 0], 'beendet'); $zug('ada', 'f1c4', 4); check(!$geht(fn () => $zug('ada', 'f8c5', 5)) && $post() > $vor, 'wieder getrennt');
	$zug('ben', 'f8c5', 5); $db->pdo->exec("UPDATE st_matches SET status = 'done' WHERE id = 900"); check(!$geht(fn () => $tisch('ada', 2)), 'nach der Partie gibt es nichts zuzusagen');
	echo "Turnier: Einladung, Auslosung, Ergebnisse, Fristen, Termine und Rechte in Ordnung\n";
}
