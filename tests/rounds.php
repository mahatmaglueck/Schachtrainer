<?php
declare(strict_types=1);

// Klassenrunde: Der Dozent verteilt seine Gruppe auf Bretter, jedes Brett bekommt jede Eröffnung nur einmal, gewechselt wird nach der Uhr. Und wer was darf.
namespace OCP {
	interface IUser {}
	interface IGroup {}
	class IUserSession { public function __construct(private ?string $uid) {} public function getUser() { return $this->uid === null ? null : new \Mensch($this->uid); } }
	class IUserManager { public array $gone = []; public function get(string $uid) { return $uid === '' || in_array($uid, $this->gone, true) ? null : new \Mensch($uid); } }
	class IGroupManager { public function getUserGroupIds($u): array { return []; } public function getUserGroups($u): array { return []; } }
}
namespace OCP\Group { class ISubAdmin { public array $of = []; public function getSubAdminsGroups($u): array { return $this->of[$u->getUID()] ?? []; } public function getGroupsSubAdmins($g): array { return []; } } }
namespace {
	class Mensch implements OCP\IUser {
		public function __construct(private string $uid) {}
		public function getUID(): string { return $this->uid; }
		public function getDisplayName(): string { return ucfirst($this->uid); }
		public function isEnabled(): bool { return true; }
	}
	class Gruppe implements OCP\IGroup {
		public function __construct(private string $id, public array $m) {}
		public function getGID(): string { return $this->id; }
		public function getDisplayName(): string { return 'Gruppe ' . $this->id; }
		public function inGroup($u): bool { return in_array($u->getUID(), $this->m, true); }
	}
	require __DIR__ . '/nextcloud-stubs.php';
	require __DIR__ . '/db-stubs.php';
	foreach (['PgnPosition', 'MatchRules', 'Tasks', 'Reach', 'JourneyPlan', 'Pairs', 'Groups', 'Rounds'] as $f) { require __DIR__ . "/../lib/Service/$f.php"; }
	require __DIR__ . '/../lib/Controller/RoundController.php';
	use OCA\Schachtrainer\Service\Rounds;
	function check(bool $ok, string $what): void { if (!$ok) { throw new RuntimeException('Klassenrunde: ' . $what); } }
	$db = new OCP\IDBConnection();
	$db->pdo->exec('CREATE TABLE st_pairs (id INTEGER PRIMARY KEY AUTOINCREMENT, owner_uid TEXT, other_uid TEXT, side TEXT, line TEXT, half INTEGER, stage TEXT, status TEXT, moves TEXT, owner_note TEXT, other_note TEXT, run INTEGER, rev INTEGER, since INTEGER, updated INTEGER)');
	$db->pdo->exec('CREATE TABLE st_pair_best (id INTEGER PRIMARY KEY AUTOINCREMENT, one_uid TEXT, two_uid TEXT, line TEXT, n INTEGER)');
	$db->pdo->exec('CREATE TABLE st_rounds (id INTEGER PRIMARY KEY AUTOINCREMENT, owner_uid TEXT, group_id TEXT UNIQUE, minutes INTEGER, turns INTEGER, turn INTEGER, ends INTEGER, openings TEXT, boards TEXT)');
	$users = new OCP\IUserManager(); $nc = new OCP\IGroupManager(); $sub = new OCP\Group\ISubAdmin();
	$ag = new Gruppe('ag', ['ada', 'ben', 'cem', 'dora', 'emil', 'fine', 'gero', 'jana']);
	$sub->of = $rechte = ['jana' => ['ag' => $ag], 'otto' => ['alt' => new Gruppe('alt', ['hugo'])]];
	$groups = new OCA\Schachtrainer\Service\Groups($sub, $users, $nc);
	$pairs = new OCA\Schachtrainer\Service\Pairs($db, $users, $nc, new class extends OCP\IConfig {});
	$rounds = new Rounds($db, $groups, $pairs);
	$als = fn (?string $uid) => new OCA\Schachtrainer\Controller\RoundController(new OCP\IRequest(), new OCP\IUserSession($uid), $rounds);
	$zahl = fn (string $t, string $wo = '1=1'): int => (int)$db->pdo->query("SELECT COUNT(*) FROM $t WHERE $wo")->fetchColumn();
	$b = fn (string $a, string $c, bool $one = false): array => ['a' => $a, 'b' => $c, 'one' => $one];
	$O = [['e4|Italienisch (Giuoco Piano)', 12], ['e4|Spanisch (Ruy Lopez)', 12], ['d4|London-System', 10], ['c4|Agincourt', 8]];
	// Vier Bretter: zwei Paare an eigenen Geräten, eines an einem gemeinsamen, eine Person mit Gast
	$vier = [$b('ada', 'ben'), $b('cem', 'dora', true), $b('emil', 'fine'), $b('gero', '', true)];

	// Starten darf nur, wer die Gruppe verwaltet, nur mit ihren Leuten und mit sinnvollen Angaben.
	foreach (['ada', 'otto', null] as $u) { check($als($u)->start('ag', $vier, $O, 4, 10)->status === 400, 'fremde Gruppe: ' . $u); }
	foreach ([
		'niemand' => [[], $O, 4, 10], 'von außerhalb' => [[$b('ada', 'hugo')], $O, 4, 10], 'zweimal dabei' => [[$b('ada', 'ben'), $b('cem', 'ada')], $O, 4, 10], 'mit sich selbst' => [[$b('ada', 'ada')], $O, 4, 10],
		'man selbst' => [[$b('ada', 'jana')], $O, 4, 10], 'allein am eigenen Gerät' => [[$b('ada', '')], $O, 4, 10], 'leeres Brett' => [[$b('', '', true)], $O, 4, 10], 'kein Brett' => [['x'], $O, 4, 10], 'Namen als Liste' => [[['a' => ['ada'], 'b' => 'ben']], $O, 4, 10],
		'zu viele Bretter' => [array_fill(0, 41, $b('ada', 'ben')), $O, 4, 10], 'mehr Durchgänge als Eröffnungen' => [$vier, $O, 5, 10], 'kein Durchgang' => [$vier, $O, 0, 10], 'krumme Zeit' => [$vier, $O, 4, 7],
		'keine Eröffnung' => [$vier, [], 1, 10], 'doppelte Eröffnung' => [$vier, [$O[0], $O[0]], 1, 10], 'Falle' => [$vier, [['falle|x', 8]], 1, 10], 'Stellung' => [$vier, [['fen|8/8/8/8/8/8/8/8 w - -', 8]], 1, 10], 'zu lang' => [$vier, [[$O[0][0], 41]], 1, 10], 'Halbzüge als Text' => [$vier, [[$O[0][0], '12']], 1, 10],
	] as $was => [$leute, $was2, $turns, $min]) { check($als('jana')->start('ag', $leute, $was2, $turns, $min)->status === 400, 'ungültig: ' . $was); }
	check($zahl('st_rounds') === 0 && $zahl('st_pairs') === 0, 'Abgelehntes hinterlässt nichts');

	// ---------- Vier Bretter, drei Wechsel. Jedes Brett bekommt jede Eröffnung genau einmal, und nie liegt eine an zwei Brettern. ----------
	$t0 = time(); $r = $rounds->start('jana', 'ag', $vier, $O, 4, 10, $t0); $id = $r['id'];
	check([$r['group'], $r['turn'], $r['turns'], $r['minutes'], $r['left'], count($r['boards'])] === ['ag', 0, 4, 10, 600, 4], 'gestartet: ' . json_encode($r));
	check($zahl('st_pairs') === 2, 'nur wer am eigenen Gerät sitzt, braucht eine Übung am Server'); check($rounds->running('jana', $t0) === [$r] && $rounds->running('otto', $t0) === [] && $rounds->running('', $t0) === [], 'Jana leitet sie');
	$sitzt = fn (string $u, int $t): array => $rounds->mine($u, $t)[0] ?? [];
	$brett = array_fill(0, 4, []); $farben = [];
	foreach ([0, 1, 2, 3] as $n) {
		// Wer zuerst nachfragt, löst den Wechsel aus. Alle anderen sehen dasselbe.
		$t = $t0 + $n * 600 + 5; $jetzt = array_map(fn (string $u) => $sitzt($u, $t), ['ada', 'cem', 'emil', 'gero']);
		foreach ($jetzt as $i => $x) { check([$x['board'], $x['turn'], $x['turns'], $x['left']] === [$i + 1, $n, 4, 595], "Durchgang $n, Brett $i: " . json_encode($x)); $brett[$i][] = $x['line']; }
		check(count(array_unique(array_column($jetzt, 'line'))) === 4, "Durchgang $n: an jedem Brett eine andere");
		$l = $rounds->look('jana', $id, $t); check($l['turn'] === $n && array_column($l['boards'], 'line') === array_column($jetzt, 'line'), "Durchgang $n: Jana sieht dasselbe");
		$ben = $sitzt('ben', $t); check($ben['line'] === $jetzt[0]['line'] && $ben['my'] !== $jetzt[0]['my'] && $ben['pair'] === $jetzt[0]['pair'] && $ben['with']['name'] === 'Ada', "Durchgang $n: Ben sitzt gegenüber"); $farben[] = $jetzt[0]['my'];
		// Die Übung am Server ist schon die richtige, von vorn und ohne Zusage.
		$p = $pairs->look('ben', $ben['pair']); check([$p['status'], $p['line'], $p['half'], $p['my'], $p['stage'], $p['moves'], $p['run']] === ['on', $ben['line'], $ben['half'], $ben['my'], 'see', [], $n + 1], "Durchgang $n: Übung " . json_encode($p));
		$weiss = $ben['my'] === 'w' ? 'ben' : 'ada'; $pairs->move($weiss, $p['id'], 'e2e4', $n + 1, 0, ['f' => [0 => 2], 't' => [0], 'h' => 'viel'], [], $t); if ($n === 3) { check($pairs->look($weiss, $p['id'])['note']->f == (object)['0' => 2], 'die eigenen Fehler sieht man selbst'); }
		foreach ([$rounds->look('jana', $id, $t), $rounds->running('jana', $t)] as $x) { check(!preg_match('/"(note|moves|help|pair|f|t)"/', json_encode($x)), 'Jana erfährt keine Züge, Fehler und Tipps'); }
	}
	foreach ($brett as $i => $L) { sort($L); $soll = array_column($O, 0); sort($soll); check($L === $soll, "Brett $i hatte jede genau einmal"); }
	check($farben === ['w', 'b', 'w', 'b'], 'die Farbe wechselt mit'); check($zahl('st_pairs') === 2, 'es bleiben dieselben Übungen'); check($pairs->look('ada', 1)['help'][0] === 'viel' || $pairs->look('ada', 1)['help'][1] === 'viel', 'die gewählte Hilfe bleibt');
	check($sitzt('cem', $t0 + 1805)['pair'] === 0 && $sitzt('cem', $t0 + 1805)['one'] && $sitzt('gero', $t0 + 1805)['with'] === null, 'an einem Gerät'); check($rounds->mine('jana', $t0 + 1805) === [] && $rounds->mine('hugo', $t0 + 1805) === [] && $rounds->mine('', $t0 + 1805) === [], 'wer nicht dabei ist');
	check($rounds->look('jana', $id, $t0 + 1805)['boards'][0]['next'] === '', 'nach dem letzten kommt nichts');
	// Nach der letzten ist Schluss, auch für die Übungen.
	check($rounds->mine('ada', $t0 + 2400) === [] && $rounds->look('jana', $id, $t0 + 2400) === null && $zahl('st_rounds') === 0 && $zahl('st_pairs', "status = 'end'") === 2, 'vorbei');

	// ---------- Der Dozent schaltet weiter. Zweimal gedrückt oder zugleich mit der Uhr zählt nur einmal. ----------
	$id = $als('jana')->start('ag', $vier, $O, 3, 10)->data['id'];
	foreach (['ada', 'otto', null] as $u) { check($als($u)->look($id)->status === 404 && $als($u)->next($id, 0)->status === 404 && $als($u)->end($id)->status === 404, 'fremd: ' . $u); }
	check($als('jana')->next($id, 0)->data['turn'] === 1 && $als('jana')->next($id, 0)->data['turn'] === 1 && $als('jana')->next($id)->data['turn'] === 1, 'nur einmal weiter'); $x = $als('jana')->next($id, 1)->data; check($x['turn'] === 2 && $x['left'] > 595, 'die Zeit beginnt neu'); check($als('jana')->next($id, 2)->data['turn'] === 2, 'nach dem letzten geht es nicht weiter');
	// Eine beendete Übung ist beim nächsten Wechsel wieder da. Eine neue Runde ersetzt die laufende.
	$id = $als('jana')->start('ag', $vier, $O, 4, 10)->data['id']; check($zahl('st_rounds') === 1 && $zahl('st_pairs', "status = 'on'") === 2, 'je Gruppe eine'); $p = $sitzt('ada', time())['pair']; $pairs->end('ben', $p, time()); check($pairs->look('ada', $p)['status'] === 'end', 'Ben hat beendet');
	$als('jana')->next($id, 0); $q = $sitzt('ada', time())['pair']; check($q !== $p && $pairs->look('ben', $q)['status'] === 'on' && $zahl('st_pairs', "status = 'on'") === 2, 'Ben und Ada üben wieder');
	// Wer die Gruppe verlässt, ist sofort draußen. Beim nächsten Wechsel übt die andere Person mit einem Gast.
	$ag->m = array_values(array_diff($ag->m, ['ben'])); check($sitzt('ben', time()) === [], 'Ben ist gegangen'); $als('jana')->next($id, 1); $x = $sitzt('ada', time()); check($x['one'] && $x['with'] === null && $x['pair'] === 0 && $pairs->look('ada', $q)['status'] === 'end' && $als('jana')->look($id)->data['boards'][0]['b'] === null, 'Ada hat einen Gast: ' . json_encode($x));
	// Ohne Rechte an der Gruppe ist auch die Runde nicht mehr zu sehen. Beenden geht trotzdem.
	$sub->of = []; check($als('jana')->look($id)->status === 404 && $sitzt('ada', time()) === [] && $rounds->running('jana', time()) === [], 'Jana verwaltet die Gruppe nicht mehr'); check($als('jana')->end($id)->status === 200 && $zahl('st_rounds') === 0 && $zahl('st_pairs', "status = 'on'") === 0 && $als('jana')->end($id)->status === 404, 'beendet'); $sub->of = $rechte;
	// Fragt lange niemand nach, geht es gleich zum richtigen Durchgang. Vergessenes räumt der tägliche Lauf weg.
	$x = $rounds->start('jana', 'ag', [$b('cem', 'dora')], $O, 4, 5, $t0); $y = $sitzt('cem', $t0 + 2 * 300 + 40); check([$y['turn'], $y['left'], $y['line']] === [2, 260, $O[2][0]], 'zwei auf einmal: ' . json_encode($y));
	$rounds->clean($t0 + 700); check($zahl('st_rounds') === 1, 'Laufendes bleibt'); $rounds->clean($t0 + 1200); check($zahl('st_rounds') === 0 && $zahl('st_pairs', "status = 'on'") === 0, 'aufgeräumt');
	echo "Klassenrunde: jedes Brett bekommt jede Eröffnung nur einmal, gewechselt wird nach der Uhr, Fehler erfährt der Dozent nicht\n";
}
