<?php
declare(strict_types=1);

// Dozenten-Bereich, Aufgaben: Wer darf verteilen, wer bekommt sie, was sehen beide. Die Abfragen laufen gegen eine echte Datenbank im Speicher.
namespace OCP {
	interface IGroup {}
	interface IUser {}
	class IUserSession { public function __construct(private ?string $uid) {} public function getUser() { return $this->uid === null ? null : new \Mensch($this->uid); } }
	class IGroupManager { public array $all = []; public function getUserGroups($u): array { return array_filter($this->all, fn ($g) => $g->inGroup($u)); } }
	interface ICache {}
	interface ICacheFactory {}
	class IUserManager { public array $off = []; public array $gone = [];
		public function get(string $uid) { return in_array($uid, $this->gone, true) ? null : new \Mensch($uid, !in_array($uid, $this->off, true)); } }
}
// Turniere prüft tests/cups.php.
namespace OCA\Schachtrainer\Service { class Cups { public function mine(string $uid, int $now): array { return $uid === 'ada' ? [['id' => 5]] : []; } } class Rounds { public array $da = []; public function running(string $o, int $now): array { return []; } public function mine(string $u, int $now): array { return $this->da[$u] ?? []; } } class Pairs { public function mine(string $uid): array { return $uid === 'ada' ? [['id' => 6]] : []; } } }
namespace OCP\Group {
	class ISubAdmin { public array $of = []; public function getSubAdminsGroups($u): array { return $this->of[$u->getUID()] ?? []; }
		public ?\OCP\IUserManager $users = null;
		public function getGroupsSubAdmins($g): array { return array_values(array_filter(array_map(fn ($uid) => isset($this->of[$uid][$g->getGID()]) ? $this->users->get((string)$uid) : null, array_keys($this->of)))); } }
}
namespace {
	class Mensch implements OCP\IUser {
		public function __construct(private string $uid, private bool $on = true) {}
		public function getUID(): string { return $this->uid; }
		public function getDisplayName(): string { return ucfirst($this->uid); }
		public function isEnabled(): bool { return $this->on; }
	}
	class Merker implements OCP\ICache, OCP\ICacheFactory { public array $d = []; public function createDistributed(string $p = ''): OCP\ICache { return $this; } public function get(string $k) { return $this->d[$k] ?? null; } public function set(string $k, $v, int $ttl = 0): bool { $this->d[$k] = $v; return $ttl === 86400; } }
	class Gruppe implements OCP\IGroup {
		public function __construct(private string $id, public array $m) {}
		public function getGID(): string { return $this->id; }
		public function getDisplayName(): string { return 'Gruppe ' . $this->id; }
		public function inGroup($u): bool { return in_array($u->getUID(), $this->m, true); }
		public function searchUsers(string $s, ?int $limit = null): array { return array_map(fn ($u) => new Mensch($u), $this->m); }
	}
	require __DIR__ . '/nextcloud-stubs.php';
	require __DIR__ . '/db-stubs.php';
	require __DIR__ . '/../lib/Service/Puzzles.php';
	require __DIR__ . '/../lib/Service/Groups.php';
	require __DIR__ . '/../lib/Service/Tasks.php';
	require __DIR__ . '/../lib/Service/GroupWeak.php';
	require __DIR__ . '/../lib/Service/Talks.php';
	require __DIR__ . '/../lib/Service/Live.php';
	require __DIR__ . '/../lib/Service/Sheets.php';
	require __DIR__ . '/../lib/Controller/GroupController.php';
	require __DIR__ . '/../lib/Controller/LiveController.php';
	use OCA\Schachtrainer\Service\Tasks;
	function check(bool $ok, string $what): void { if (!$ok) { throw new RuntimeException('Aufgaben: ' . $what); } }
	$db = new OCP\IDBConnection();
	$db->pdo->exec('CREATE TABLE st_tasks (id INTEGER PRIMARY KEY, owner_uid TEXT, group_id TEXT, kind TEXT, item TEXT, fen TEXT, moves TEXT, quiz TEXT, goal INTEGER, due TEXT, created INTEGER)');
	$db->pdo->exec('CREATE TABLE st_task_people (id INTEGER PRIMARY KEY, task_id INTEGER, owner_uid TEXT, user_id TEXT, n INTEGER DEFAULT 0, done INTEGER DEFAULT 0, answers TEXT, UNIQUE(task_id, user_id))');
	$sub = new OCP\Group\ISubAdmin(); $users = new OCP\IUserManager();
	$ag = new Gruppe('ag', ['ada', 'ben', 'carl']);
	$sub->of = ['jana' => ['ag' => $ag], 'otto' => ['alt' => new Gruppe('alt', ['dora'])]];
	$sub->users = $users; $nc = new OCP\IGroupManager(); $nc->all = [$ag, $sub->of['otto']['alt'], $leer = new Gruppe('leer', ['ada'])];
	$groups = new OCA\Schachtrainer\Service\Groups($sub, $users, $nc); $tasks = new Tasks($db, $groups); $merker = new Merker(); $weak = new OCA\Schachtrainer\Service\GroupWeak($db, $groups, $merker); $talks = new OCA\Schachtrainer\Service\Talks($db, $groups);
	$db->pdo->exec('CREATE TABLE st_games (id INTEGER PRIMARY KEY, user_id TEXT)'); $db->pdo->exec("INSERT INTO st_games VALUES (7,'ada'), (8,'ben'), (9,'ada')");
	$db->pdo->exec('CREATE TABLE st_game_talks (id INTEGER PRIMARY KEY, user_id TEXT, teacher_uid TEXT, game_id INTEGER, game TEXT, notes TEXT, created INTEGER, noted INTEGER DEFAULT 0, seen INTEGER DEFAULT 0, UNIQUE(user_id, game_id, teacher_uid))');
	$db->pdo->exec('CREATE TABLE st_live (id INTEGER PRIMARY KEY AUTOINCREMENT, owner_uid TEXT, group_id TEXT UNIQUE, fen TEXT, last TEXT, line TEXT, shown INTEGER DEFAULT 0, created INTEGER)'); $db->pdo->exec('CREATE TABLE st_live_moves (id INTEGER PRIMARY KEY, live_id INTEGER, user_id TEXT, move TEXT, UNIQUE(live_id, user_id))'); $live = new OCA\Schachtrainer\Service\Live($db, $groups);
	// Analysen prüft tests/sheets.php.
	$db->pdo->exec('CREATE TABLE st_sheets (id INTEGER PRIMARY KEY, owner_uid TEXT)'); $db->pdo->exec('CREATE TABLE st_sheet_groups (id INTEGER PRIMARY KEY, sheet_id INTEGER, owner_uid TEXT, group_id TEXT, given INTEGER)'); $db->pdo->exec('CREATE TABLE st_sheet_seen (id INTEGER PRIMARY KEY, sheet_id INTEGER, user_id TEXT)');
	$runden = new OCA\Schachtrainer\Service\Rounds();
	$als = fn (?string $uid) => new OCA\Schachtrainer\Controller\GroupController(new OCP\IRequest(), new OCP\IUserSession($uid), $groups, $tasks, $weak, $talks, $live, new OCA\Schachtrainer\Service\Cups(), new OCA\Schachtrainer\Service\Pairs(), $runden, new OCA\Schachtrainer\Service\Sheets($db, $groups));
	$stunde = fn (?string $uid) => new OCA\Schachtrainer\Controller\LiveController(new OCP\IRequest(), new OCP\IUserSession($uid), $live, $runden);
	$bald = gmdate('Y-m-d', time() + 7 * 86400);
	$zahl = fn (string $t) => (int)$db->pdo->query("SELECT COUNT(*) FROM $t")->fetchColumn();

	// Verteilen darf nur, wer die Gruppe verwaltet, und nur an ihre Mitglieder.
	foreach (['otto', 'ada', null] as $uid) {
		check($als($uid)->give('ag', ['ada'], 'tac', 'fork', 5, $bald)->status === 403, 'fremde Gruppe: ' . $uid);
	}
	foreach ([['dora'], ['ada', 'dora'], [], [['x']]] as $to) {
		check($als('jana')->give('ag', $to, 'tac', 'fork', 5, $bald)->status === 400, 'an Fremde oder niemanden: ' . json_encode($to));
	}
	check($zahl('st_tasks') === 0 && $zahl('st_task_people') === 0, 'Abgelehntes hinterlässt nichts');
	$r = $als('jana')->give('ag', ['ada', 'ben', 'ben'], 'tac', 'fork', 5, $bald);
	check($r->status === 200 && $r->data['id'] === 1 && $zahl('st_task_people') === 2, 'Aufgabe für zwei');

	// Was nicht stimmt, geht nicht hinaus.
	$fen = 'r1bqkb1r/pppp1ppp/2n1p3/4P3/3Pn3/2N2N2/PPP2PPP/R1BQKB1R b KQkq - 0 6'; $jetzt = time();
	foreach ([['tac', 'gibtsnicht', 5, $bald], ['tac', 'fork', 0, $bald], ['tac', 'fork', 11, $bald], ['tac', 'fork', 5, gmdate('Y-m-d', $jetzt - 3 * 86400)], ['tac', 'fork', 5, '2027-02-31'],
		['tac', 'fork', 5, 'morgen'], ['tac', 'fork', 5, gmdate('Y-m-d', $jetzt + 400 * 86400)], ['end', 'kqk', 2, $bald], ['end', 'xyz', 1, $bald], ['opening', '4', 1, $bald], ['card', '0', 3, $bald],
		['card', '49', 3, $bald], ['pos', '', 1, $bald, 'keine', 'e4c3 b2c3'], ['pos', '', 1, $bald, $fen, 'e4c3'], ['pos', 'fork', 1, $bald, $fen, 'e4c3 b2c3'], ['spiel', '', 1, $bald]] as $x) {
		check(Tasks::check($x[0], $x[1], $x[2], $x[3], $x[4] ?? '', $x[5] ?? '', $jetzt) === null, 'ungültig: ' . json_encode($x));
	}
	foreach ([['tac', 'mateIn2', 10, $bald], ['end', 'lucena', 1, $bald], ['opening', '3', 1, $bald], ['card', '48', 3, $bald], ['pos', '', 1, $bald, $fen, 'e4c3 b2c3 d7d5']] as $x) {
		check(Tasks::check($x[0], $x[1], $x[2], $x[3], $x[4] ?? '', $x[5] ?? '', $jetzt) !== null, 'gültig: ' . json_encode($x));
	}

	// Zwei Lernende sehen sie, die dritte und Fremde nicht. Mit Namen des Dozenten, ohne die Namen der anderen.
	foreach (['ada', 'ben'] as $uid) {
		$m = $als($uid)->mine()->data['tasks'];
		check(count($m) === 1 && $m[0]['from'] === ['uid' => 'jana', 'name' => 'Jana', 'group' => 'Gruppe ag'] && [$m[0]['kind'], $m[0]['item'], $m[0]['goal'], $m[0]['n'], $m[0]['due']] === ['tac', 'fork', 5, 0, $bald], $uid . ' sieht sie: ' . json_encode($m));
		check(!isset($m[0]['to']), 'ohne die anderen');
	}
	foreach (['carl', 'dora', null] as $uid) { check($als($uid)->mine()->data['tasks'] === [], 'nichts für ' . $uid); }

	// Der Stand wächst nur, eigene Zeile, höchstens bis zum Ziel. Fertig verschwindet von „Heute“.
	check($als('ada')->progress(1, 2)->status === 200 && $als('ada')->progress(1, 1)->status === 200 && $als('ada')->mine()->data['tasks'][0]['n'] === 2, 'verspätete Meldung zählt nicht zurück');
	check($als('ben')->mine()->data['tasks'][0]['n'] === 0, 'Bens Stand bleibt');
	foreach (['carl', 'jana', 'otto', null] as $uid) { check($als($uid)->progress(1, 5)->status === 404, 'fremde Aufgabe: ' . $uid); }
	check($als('ada')->progress(1, 99)->status === 200 && $als('ada')->mine()->data['tasks'] === [], 'Ada ist fertig');
	check($db->pdo->query("SELECT n FROM st_task_people WHERE user_id = 'ada'")->fetchColumn() == 5, 'nicht über das Ziel');

	// Was der Dozent bekommt: Aufgaben und an wen. Keine Elo, keine Partien, keine Prozentzahl, keine Übungen.
	$sieht = function () use ($als): array { return $als('jana')->index()->data['groups'][0]; };
	$g = $sieht();
	check(array_keys($g) === ['id', 'name', 'members', 'more', 'tasks', 'talks', 'live', 'round'] && array_keys($g['members'][0]) === ['uid', 'name'], 'Gruppe: ' . json_encode($g));
	check(array_keys($g['tasks'][0]) === ['id', 'kind', 'item', 'fen', 'moves', 'goal', 'due', 'to', 'begun', 'done'] && $g['tasks'][0]['to'] === ['ada', 'ben'], 'Aufgabe: ' . json_encode($g['tasks']));
	// Fertig, angefangen oder offen. Die Zahl dahinter bleibt bei der lernenden Person.
	$stand = fn (): array => [$sieht()['tasks'][0]['begun'], $sieht()['tasks'][0]['done']];
	check($stand() === [[], ['ada']], 'Ada fertig, Ben offen: ' . json_encode($stand()));
	check($als('ben')->progress(1, 2)->status === 200 && $stand() === [['ben'], ['ada']], 'Ben hat angefangen: ' . json_encode($stand()));
	check($als('ben')->progress(1, 0)->status === 200 && $stand() === [['ben'], ['ada']], 'eine verspätete Meldung nimmt nichts weg');
	check($als('otto')->index()->data['groups'][0]['tasks'] === [], 'Otto sieht Janas Aufgaben nicht');

	// „Was sieht mein Dozent?“ geht auch ohne Aufgabe: Carl hat keine und erfährt trotzdem, wer ihn sieht. Niemand steht für sich selbst da.
	$wer = fn (?string $uid): array => $als($uid)->mine()->data['teachers'];
	check($wer('carl') === [['group' => 'Gruppe ag', 'uid' => 'jana', 'name' => 'Jana']] && $als('carl')->mine()->data['tasks'] === [], 'Carl: ' . json_encode($wer('carl')));
	check($wer('jana') === [] && $wer(null) === [] && array_column($wer('dora'), 'uid') === ['otto'], 'nur wer einen wirklich sieht');
	$zweite = new Gruppe('zwei', ['ada', 'jana']); $nc->all[] = $zweite; $sub->of['jana']['zwei'] = $zweite; $sub->of['otto']['zwei'] = $zweite;
	check(array_map(fn ($t) => $t['uid'] . ':' . $t['group'], $wer('ada')) === ['jana:Gruppe ag, Gruppe zwei', 'otto:Gruppe zwei'] && array_column($wer('jana'), 'uid') === ['otto'], 'zwei Gruppen: ' . json_encode($wer('ada')));
	$users->off = ['otto']; check(array_column($wer('ada'), 'uid') === ['jana'], 'gesperrter Dozent'); $users->off = [];
	unset($sub->of['jana']['zwei'], $sub->of['otto']['zwei']); array_pop($nc->all);

	// Wer die Gruppe verlässt oder gesperrt wird, verschwindet beim Dozenten und verliert die Aufgabe.
	$ag->m = ['ada', 'carl'];
	check($sieht()['tasks'][0]['to'] === ['ada'] && $stand() === [[], ['ada']] && $als('ben')->mine()->data['tasks'] === [] && $als('ben')->progress(1, 3)->status === 404 && $wer('ben') === [], 'Ben hat die Gruppe verlassen');
	$ag->m = ['ada', 'ben', 'carl']; $users->off = ['ben'];
	check($sieht()['tasks'][0]['to'] === ['ada'], 'Ben ist gesperrt'); $users->off = [];
	// Wer die Gruppe nicht mehr verwaltet, sieht nichts mehr, und seine Aufgaben sind weg.
	$vorher = $sub->of; $sub->of = [];
	check($als('jana')->index()->status === 403 && $als('ben')->mine()->data['tasks'] === [], 'Jana verwaltet die Gruppe nicht mehr'); $sub->of = $vorher;
	$users->gone = ['jana']; check($als('ben')->mine()->data['tasks'] === [], 'Janas Konto ist weg'); $users->gone = [];

	// Nach dem Termin noch eine Woche, dann nicht mehr.
	$in = fn (int $tage) => time() + (7 + $tage) * 86400;
	check(count($tasks->mine('ben', $in(7))) === 1 && $tasks->mine('ben', $in(9)) === [] && $tasks->given('jana', $in(9)) === [], 'abgelaufen');

	// Zurücknehmen nur die eigene, samt Stand.
	check($als('otto')->take(1)->status === 404 && $als('ben')->take(1)->status === 404 && $zahl('st_task_people') === 2, 'fremde Aufgabe bleibt');
	check($als('jana')->take(1)->status === 200 && $zahl('st_tasks') === 0 && $zahl('st_task_people') === 0 && $als('ben')->mine()->data['tasks'] === [], 'zurückgenommen');

	// Partie mit Fragen: Der Dozent stellt sie, die Lernenden antworten der Reihe nach. Was schon beantwortet ist, bleibt.
	$partie = ['white' => 'Morphy', 'black' => 'Herzog', 'event' => 'Paris', 'date' => '1858', 'result' => '1-0', 'moves' => 'e2e4 e7e5 g1f3', 'geheim' => 'x', 'q' => [
		['at' => 1, 'k' => 'pick', 't' => ' Was greift der Bauer an? ', 'o' => [['d5', true], ['e5', false], ['f5', true]], 'x' => 1],
		['at' => 2, 'k' => 'move', 't' => 'Was spielst du?', 'm' => ['g1f3', 'b1c3']], ['at' => 3, 'k' => 'text', 't' => "Was nimmst\x07 du mit?"]]];
	$mit = function (callable $f) use ($partie, $bald, $jetzt): ?array { $p = $partie; $f($p); return Tasks::check('game', '', 1, $bald, '', '', $jetzt, $p); };
	foreach (['keine Züge' => fn (&$p) => $p['moves'] = '', 'Unsinn' => fn (&$p) => $p['moves'] = 'e2e4 <script>', 'keine Fragen' => fn (&$p) => $p['q'] = [], 'zu viele' => fn (&$p) => $p['q'] = array_fill(0, 31, $p['q'][0]),
		'hinter dem Ende' => fn (&$p) => $p['q'][2]['at'] = 4, 'nicht der Reihe nach' => fn (&$p) => $p['q'][0]['at'] = 3, 'Text als Stelle' => fn (&$p) => $p['q'][0]['at'] = '1', 'ohne Frage' => fn (&$p) => $p['q'][0]['t'] = ' ',
		'Frage zu lang' => fn (&$p) => $p['q'][0]['t'] = str_repeat('ä', 301), 'fremde Art' => fn (&$p) => $p['q'][0]['k'] = 'html', 'eine Antwort' => fn (&$p) => $p['q'][0]['o'] = [['d5', true]], 'nichts richtig' => fn (&$p) => $p['q'][0]['o'] = [['a', false], ['b', 'ja']],
		'leere Antwort' => fn (&$p) => $p['q'][0]['o'][1][0] = '', 'ohne Zug' => fn (&$p) => $p['q'][1]['m'] = [], 'kein Zug' => fn (&$p) => $p['q'][1]['m'] = ['Sf3'], 'keine Liste' => fn (&$p) => $p['q'] = ['x']] as $was => $f) {
		check($mit($f) === null, 'Partie ungültig: ' . $was);
	}
	check(Tasks::check('game', 'fork', 1, $bald, '', '', $jetzt, $partie) === null && Tasks::check('tac', 'fork', 1, $bald, '', '', $jetzt, $partie) !== null && !isset(Tasks::check('tac', 'fork', 1, $bald, '', '', $jetzt, $partie)['quiz']), 'nur bei dieser Art');
	$pid = $als('jana')->give('ag', ['ada', 'ben'], 'game', '', 1, $bald, '', '', $partie)->data['id'];
	$m = $als('ada')->mine()->data['tasks'][0];
	check([$m['kind'], $m['goal'], $m['n'], $m['answers']] === ['game', 3, 0, []] && !isset($m['quiz']['geheim'], $m['quiz']['q'][0]['x']) && array_column($m['quiz']['q'], 't') === ['Was greift der Bauer an?', 'Was spielst du?', 'Was nimmst du mit?'] && $m['quiz']['q'][0]['o'] === [['d5', true], ['e5', false], ['f5', true]], 'Partie kommt an: ' . json_encode($m));
	$sagt = fn (string $uid, array $a, int $n = 0): int => $als($uid)->progress($pid, $n, $a)->status;
	$hat = fn (string $uid): array => $als($uid)->mine()->data['tasks'][0]['answers'];
	foreach ([[[]], [[3]], [['0']], ['d5'], [7], [[0], 'Sf3'], [[0], [1]], [[0], 'g1f3', ' '], [[0], 'g1f3', str_repeat('a', 1001)]] as $a) { check($sagt('ada', $a) === 404 && $hat('ada') === [], 'passt nicht zur Frage: ' . json_encode($a)); }
	check($sagt('ada', [], 3) === 200 && $als('ada')->mine()->data['tasks'][0]['n'] === 0, 'Ohne Antworten zählt die gemeldete Zahl nicht');
	check($sagt('ada', [[2, 0, 0]], 1) === 200 && $hat('ada') === [[0, 2]] && $sagt('ada', [[1], 'b1c3']) === 200 && $hat('ada') === [[0, 2], 'b1c3'] && $sagt('ada', [[0]]) === 200 && $hat('ada') === [[0, 2], 'b1c3'], 'Beantwortetes bleibt: ' . json_encode($hat('ada')));
	check($als('carl')->progress($pid, 0, [[0]])->status === 404 && $als('jana')->progress($pid, 0, [[0]])->status === 404 && $hat('ben') === [], 'niemand antwortet für andere');
	// Lesen kann die Antworten nur Jana, nicht Otto und nicht Ben.
	check($sagt('ada', [[0, 2], 'b1c3', "Entwickeln!\n<b>Zentrum</b>"]) === 200 && $als('ada')->mine()->data['tasks'] === [], 'Ada ist fertig');
	$t = $sieht()['tasks'][0]; check($t['to'] === ['ada', 'ben'] && $t['done'] === ['ada'] && $t['answers'] === [[[0, 2], 'b1c3', "Entwickeln!\n<b>Zentrum</b>"], []] && $t['quiz']['white'] === 'Morphy', 'Jana liest: ' . json_encode($t));
	check(!str_contains(json_encode([$als('ben')->mine()->data, $als('otto')->index()->data, $als('ben')->index()->data]), 'Zentrum'), 'sonst liest es niemand');
	// Wer geht, dessen Antworten sind sofort nicht mehr zu sehen und nach dem täglichen Aufräumen gelöscht. Eine Sperre löscht nichts.
	$users->off = ['ada']; $tasks->clean(time()); $users->off = []; check($zahl('st_task_people') === 2, 'gesperrt ist nicht ausgetreten');
	$ag->m = ['ben', 'carl']; check($sieht()['tasks'][0]['answers'] === [[]], 'Ada hat die Gruppe verlassen');
	$tasks->clean(time()); check($zahl('st_task_people') === 1 && !str_contains(json_encode($db->pdo->query('SELECT * FROM st_task_people')->fetchAll()), 'Zentrum'), 'Adas Antworten sind gelöscht'); $ag->m = ['ada', 'ben', 'carl'];
	$sub->of = []; $tasks->clean(time()); $sub->of = $vorher; check($zahl('st_task_people') === 1, 'Ohne Dozenten bleibt es bis zum Ablauf');
	$tasks->clean($in(7)); check($zahl('st_tasks') === 1, 'eine Woche nach dem Termin noch da'); $tasks->clean($in(9)); check($zahl('st_tasks') === 0 && $zahl('st_task_people') === 0, 'abgelaufen und gelöscht');

	// Was der Gruppe schwerfällt: nur Werte der ganzen Gruppe, erst ab fünf Personen mit genug Aufgaben.
	$db->pdo->exec('CREATE TABLE st_pres (user_id TEXT, pid TEXT, ok INTEGER, help INTEGER, ts INTEGER); CREATE TABLE st_puzzles (id TEXT PRIMARY KEY, themes TEXT)');
	foreach (['fork' => 'fork short', 'pin' => 'pin middlegame', 'skewer' => 'skewer', 'mateIn2' => 'mateIn2 sacrifice', 'endgame' => 'endgame', 'fremd' => 'kingsideAttack'] as $k => $th) { foreach (range(1, 10) as $i) { $db->pdo->exec("INSERT INTO st_puzzles VALUES ('$k$i', '$th')"); } }
	$ueben = function (string $uid, string $thema, int $geloest, int $n, int $tage = 1, int $hilfe = 0) use ($db): void { foreach (range(1, $n) as $i) { $db->pdo->prepare('INSERT INTO st_pres VALUES (?, ?, ?, ?, ?)')->execute([$uid, $thema . $i, $i <= $geloest + $hilfe ? 1 : 0, $i > $geloest && $i <= $geloest + $hilfe ? 1 : 0, time() - $tage * 86400]); } };
	$schwer = function (string $uid = 'jana', bool $frisch = true) use ($als, $merker) { if ($frisch) { $merker->d = []; } return $als($uid)->weak()->data['groups'][0]['weak'] ?? null; };
	$ag->m = ['ada', 'ben', 'carl', 'dora', 'jana'];
	foreach ($ag->m as $u) { $ueben($u, 'fork', 1, 5); }
	check($schwer() === null, 'Jana selbst zählt nicht, vier sind zu wenige'); $ag->m[] = 'emil';
	check($schwer() === null, 'fünf Mitglieder, aber nur vier haben geübt'); $ueben('emil', 'fork', 0, 2); check($schwer() === null, 'zwei Aufgaben sind zu wenige');
	$db->pdo->exec("DELETE FROM st_pres WHERE user_id = 'emil'"); $ueben('emil', 'fork', 1, 5, 200); check($schwer() === null, 'Altes zählt nicht');
	$db->pdo->exec("DELETE FROM st_pres WHERE user_id = 'emil'"); $ueben('emil', 'fork', 1, 5, 1, 2); check($schwer() === [['item' => 'fork', 'of10' => 2]], 'mit Hilfe gelöst zählt nicht: ' . json_encode($schwer()));
	// Alle zählen gleich viel: Zehnmal alles richtig wiegt nicht mehr als dreimal.
	foreach (['ada', 'ben', 'carl', 'dora'] as $u) { $ueben($u, 'pin', 0, 3); $ueben($u, 'skewer', 3, 4); $ueben($u, 'mateIn2', 0, 3); $ueben($u, 'endgame', 0, 3); $ueben($u, 'fremd', 0, 3); }
	$ueben('emil', 'pin', 10, 10); $ueben('emil', 'skewer', 3, 4); $ueben('emil', 'mateIn2', 0, 3); $ueben('emil', 'endgame', 0, 3); $ueben('emil', 'fremd', 0, 3);
	$w = $schwer(); check($w === [['item' => 'mateIn2', 'of10' => 1], ['item' => 'sacrifice', 'of10' => 1], ['item' => 'fork', 'of10' => 2]], 'höchstens drei, das schwerste zuerst, nie null von zehn, nur Themen zum Aufgeben: ' . json_encode($w));
	$db->pdo->exec("DELETE FROM st_pres WHERE pid LIKE 'mateIn2%' OR pid LIKE 'fork%'"); check($schwer() === [['item' => 'pin', 'of10' => 2]], 'zehnmal richtig wiegt nicht mehr als dreimal falsch');
	check(!preg_match('/ada|ben|carl|dora|emil/', json_encode($als('jana')->weak()->data)) && array_keys($als('jana')->weak()->data['groups'][0]) === ['id', 'weak'], 'keine Namen, keine Anzahl');
	// Einen Tag lang derselbe Wert, auch wenn jemand gerade etwas gelöst hat.
	$db->pdo->exec("UPDATE st_pres SET ok = 1, help = 0"); check($schwer('jana', false) === [['item' => 'pin', 'of10' => 2]] && $schwer() === [], 'steht einen Tag fest, danach fällt nichts mehr schwer');
	foreach (['ada', null] as $uid) { check($als($uid)->weak()->status === 403, 'nur für die eigene Gruppe: ' . $uid); }
	check(array_column($als('otto')->weak()->data['groups'], 'id') === ['alt'] && $als('otto')->weak()->data['groups'][0]['weak'] === null, 'Otto sieht nur seine Gruppe');
	$merker->d = ['x' => 1]; $sub->of = []; check($als('jana')->weak()->status === 403, 'Rechte weg, Zugang weg, auch mit gemerktem Wert'); $sub->of = $vorher;

	// Partien besprechen: Ohne Zeigen sieht der Dozent nichts. Zeigen geht nur mit der eigenen Partie und dem eigenen Dozenten.
	$ag->m = ['ada', 'ben', 'carl']; $zug = ['white' => 'Ada', 'black' => 'Otto', 'event' => '', 'date' => '2026.12.29', 'result' => '0-1', 'moves' => 'e2e4 e7e5 g1f3', 'side' => 'b', 'geheim' => 'Notiz'];
	$bei = fn (string $uid = 'jana'): array => $als($uid)->index()->data['groups'][0]['talks'];
	$neu = fn (string $uid = 'ada'): array => $als($uid)->mine()->data['talks'];
	check($bei() === [] && $als('ada')->talks()->data['talks'] === [], 'nichts gezeigt');
	foreach ([['ada', 8, 'jana'], ['ada', 7, 'otto'], ['ada', 7, 'ben'], ['ada', 7, 'ada'], ['dora', 7, 'jana'], [null, 7, 'jana'], ['jana', 7, 'jana']] as [$u, $g, $an]) { check($als($u)->show($g, $an, $zug)->status === 400, "zeigen: $u $g $an"); }
	foreach ([['moves' => 'e4 e5'], ['moves' => ''], ['moves' => ['x']], ['fen' => 'kaputt'], ['moves' => implode(' ', array_fill(0, 601, 'e2e4'))]] as $x) { check($als('ada')->show(7, 'jana', $x + $zug)->status === 400, 'ungültig: ' . substr(json_encode($x), 0, 60)); }
	check($bei() === [] && $zahl('st_game_talks') === 0, 'nichts davon ist angekommen');
	$x = $als('ada')->show(7, 'jana', $zug)->data; $id = $x['id'];
	check($x['notes'] === [] && $x['side'] === 'b' && $x['from'] === ['uid' => 'jana', 'name' => 'Jana'] && !isset($x['geheim']), 'gezeigt: ' . json_encode($x));
	check($als('ada')->show(7, 'jana', $zug)->data['id'] === $id && $zahl('st_game_talks') === 1, 'zweimal zeigen ergibt eine');
	check(count($bei()) === 1 && $bei()[0]['by'] === ['uid' => 'ada', 'name' => 'Ada'] && $bei()[0]['moves'] === 'e2e4 e7e5 g1f3' && $bei('otto') === [], 'nur Jana sieht sie');
	// Anmerken darf nur, wem sie gezeigt wird, und nur zu Zügen, die es gibt.
	foreach ([['otto', $id, 1, 'x'], ['ada', $id, 1, 'x'], [null, $id, 1, 'x'], ['jana', $id, 4, 'x'], ['jana', $id, -1, 'x'], ['jana', $id + 1, 1, 'x'], ['jana', $id, 1, str_repeat('x', 1001)]] as [$u, $i, $p, $t]) { check($als($u)->note($i, $p, $t)->status === 404, "anmerken: $u $i $p"); }
	check($neu() === [], 'noch nichts zu lesen');
	check($als('jana')->note($id, 3, ' Gut entwickelt! ')->data['notes'] === [[3, 'Gut entwickelt!']] && $als('jana')->note($id, 0, 'Schöne Partie')->data['notes'] === [[0, 'Schöne Partie'], [3, 'Gut entwickelt!']], 'nach Zügen geordnet');
	check(count($neu()) === 1 && $neu()[0]['notes'][1] === [3, 'Gut entwickelt!'] && $neu('ben') === [], 'Ada hat etwas zu lesen');
	$als('ben')->seen($id); check(count($neu()) === 1, 'Ben liest nicht für Ada'); $als('ada')->seen($id); check($neu() === [] && count($als('ada')->talks()->data['talks']) === 1, 'gelesen, aber noch da');
	check($als('jana')->note($id, 3, 'Oder c4')->data['notes'][1] === [3, 'Oder c4'] && count($neu()) === 1, 'geändert ist wieder neu'); $als('ada')->seen($id);
	check($als('jana')->note($id, 3, '')->data['notes'] === [[0, 'Schöne Partie']] && $neu() === [], 'Löschen meldet sich nicht');
	// Noch nicht besprochene stehen vorn. Besprochene gehen beim Dozenten nach 30 Tagen, bei Ada bleiben sie.
	$als('ada')->show(9, 'jana', $zug); check(array_column($bei(), 'game') === [9, 7], 'offene zuerst');
	check(array_column($talks->shown('jana', time() + 31 * 86400)['ag'], 'game') === [9] && count($talks->mine('ada')) === 2, 'nach 30 Tagen');
	check($als('jana')->note($id, 0, '')->data['notes'] === [] && array_column($talks->shown('jana', time() + 31 * 86400)['ag'], 'game') === [9, 7], 'ohne Anmerkung wieder offen'); $als('jana')->note($id, 0, 'Schöne Partie');
	// Gruppe verlassen, Rechte weg oder gesperrt: sofort nichts mehr. Gelöscht wird beim Aufräumen, gesperrte Konten bleiben.
	$ag->m = ['ben']; check($bei() === [] && $talks->mine('ada') === [] && $als('jana')->note($id, 1, 'x')->status === 404, 'Ada ist gegangen');
	$users->off = ['ada']; $talks->clean(); check($zahl('st_game_talks') === 2, 'gesperrt ist nicht gegangen'); $users->off = []; $ag->m = ['ada', 'ben', 'carl']; $talks->clean(); check($zahl('st_game_talks') === 2 && count($bei()) === 2, 'wieder da');
	$sub->of = []; check($als('jana')->note($id, 1, 'x')->status === 404 && $talks->mine('ada') === [], 'Jana verwaltet die Gruppe nicht mehr'); $sub->of = $vorher;
	// Zurücknehmen kann nur Ada, dann ist auch die Anmerkung weg.
	foreach (['ben', 'jana', null] as $u) { check($als($u)->hide($id)->status === 404, 'fremd zurücknehmen: ' . $u); }
	check($als('ada')->hide($id)->status === 200 && array_column($bei(), 'game') === [9] && $als('jana')->note($id, 1, 'x')->status === 404, 'zurückgenommen');
	$ag->m = ['ben']; $talks->clean(); check($zahl('st_game_talks') === 0, 'aufgeräumt');
	// ---------- Gemeinsam lösen: Zehn Geräte antworten auf eine Stellung, die Auflösung zeigt die Verteilung ohne Namen. ----------
	$sub->of = $vorher; $ag->m = ['ada', 'ben', 'carl', 'dora', 'emil', 'finn', 'greta', 'hanna', 'ivo', 'jette', 'jana'];
	$matt = ['ag', 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4', 'g8f6', 'h5f7']; $sieht = fn (string $u) => $stunde($u)->mine()->data['live'];
	foreach (['otto', 'ada', null] as $u) { check($stunde($u)->start(...$matt)->status === 400, 'fremde Gruppe: ' . $u); }
	foreach ([[1, 'kaputt'], [2, 'Sf6'], [2, 'g8f6 a2a3'], [3, ''], [3, 'Dxf7#'], [3, implode(' ', array_fill(0, 16, 'h5f7'))]] as [$k, $x]) { check($stunde('jana')->start(...array_replace($matt, [$k => $x]))->status === 400, "ungültig: $k $x"); }
	check($zahl('st_live') === 0 && $sieht('ada') === [] && $als('ada')->mine()->data['live'] === [], 'es läuft nichts');
	$r = $stunde('jana')->start(...$matt)->data; $id = $r['id'];
	check([$r['group'], $r['n'], $r['shown'], $r['last']] === ['ag', 0, false, 'g8f6'] && !isset($r['line']) && $als('jana')->index()->data['groups'][0]['live'] === $r, 'gezeigt: ' . json_encode($r));
	check(($x = $sieht('ada')) === [['id' => $id, 'fen' => $matt[1], 'last' => 'g8f6', 'shown' => false, 'mine' => '', 'from' => ['uid' => 'jana', 'name' => 'Jana']]] && $als('ada')->mine()->data['live'] === $x, 'Ada sieht die Stellung, nicht die Lösung: ' . json_encode($x));
	check($als('ada')->mine()->data['cups'] === [['id' => 5]] && $als('ben')->mine()->data['cups'] === [], 'eigene Turniere kommen mit'); check($als('ada')->mine()->data['pairs'] === [['id' => 6]] && $als('ben')->mine()->data['pairs'] === [], 'eigene Übungen kommen mit'); $runden->da = ['ada' => [['id' => 7]]]; check($als('ada')->mine()->data['rounds'] === [['id' => 7]] && $stunde('ada')->mine()->data['rounds'] === [['id' => 7]] && $als('ben')->mine()->data['rounds'] === [], 'die eigene Klassenrunde kommt mit');
	check($sieht('jana') === [] && $sieht('otto') === [] && $stunde(null)->mine()->data['live'] === [], 'nur die Gruppe');
	// Ziehen darf nur die Gruppe. Bis zum Auflösen gilt der letzte Zug.
	foreach ([['otto', $id, 'h5f7'], ['jana', $id, 'h5f7'], [null, $id, 'h5f7'], ['ada', $id + 1, 'h5f7'], ['ada', $id, 'Dxf7'], ['ada', $id, ''], ['ada', $id, 'h5f7 a2a3']] as [$u, $i, $z]) { check($stunde($u)->move($i, $z)->status === 404, "ziehen: $u $i $z"); }
	foreach (['ada' => 'c4f7', 'ben' => 'h5f7', 'carl' => 'h5f7', 'dora' => 'h5f7', 'emil' => 'c4f7', 'finn' => 'h5e5', 'greta' => 'h5f7', 'hanna' => 'h5f7', 'ivo' => 'h5f7', 'jette' => 'c4f7'] as $u => $z) { check($stunde($u)->move($id, $z)->status === 200, 'Zug von ' . $u); }
	check($stunde('ada')->move($id, 'h5f7')->status === 200 && $zahl('st_live_moves') === 10 && $sieht('ada')[0]['mine'] === 'h5f7' && $sieht('ben')[0]['mine'] === 'h5f7', 'Ada hat sich umentschieden');
	$r = $stunde('jana')->look($id)->data; check($r['n'] === 10 && !isset($r['moves']) && !isset($r['line']), 'vorher nur die Anzahl: ' . json_encode($r));
	foreach (['otto', 'ada', null] as $u) { foreach (['look', 'show', 'end'] as $f) { check($stunde($u)->$f($id)->status === 404, "$f: $u"); } }
	$r = $stunde('jana')->show($id)->data; $wie = [['h5f7', 7], ['c4f7', 2], ['h5e5', 1]];
	check($r['shown'] && $r['moves'] === $wie && $r['line'] === 'h5f7' && $r['n'] === 10, 'aufgelöst: ' . json_encode($r));
	foreach ($ag->m as $u) { check(stripos(json_encode([$r['moves'], array_diff_key($r, ['group' => 1])]), '"' . $u) === false, 'kein Name: ' . $u); }
	$x = $sieht('emil')[0]; check($x['moves'] === $wie && $x['line'] === 'h5f7' && $x['mine'] === 'c4f7' && !isset($x['n']) && !isset($x['group']), 'Emil sieht die Verteilung und seinen eigenen Zug: ' . json_encode($x));
	check($stunde('ada')->move($id, 'h5e5')->status === 404 && $stunde('jana')->look($id)->data['moves'] === $wie, 'nach dem Auflösen zieht niemand mehr');
	// Die nächste Stellung löscht die Züge der vorigen.
	$neu = $stunde('jana')->start(...$matt)->data['id']; check($zahl('st_live') === 1 && $zahl('st_live_moves') === 0 && $stunde('jana')->look($id)->status === 404 && $stunde('ada')->move($id, 'h5f7')->status === 404 && $sieht('ada')[0]['mine'] === '', 'nächste Stellung');
	// Wer geht oder keine Rechte mehr hat, ist sofort draußen. Vergessenes gilt nach drei Stunden als beendet.
	$stunde('ada')->move($neu, 'h5f7'); $ag->m = ['ben']; check($sieht('ada') === [] && $stunde('ada')->move($neu, 'c4f7')->status === 404 && count($sieht('ben')) === 1, 'Ada ist gegangen');
	$sub->of = []; check($sieht('ben') === [] && $stunde('jana')->look($neu)->status === 404 && $stunde('jana')->show($neu)->status === 404, 'Jana verwaltet die Gruppe nicht mehr'); $sub->of = $vorher;
	$spaet = time() + 3 * 3600 + 5; check($live->mine('ben', $spaet) === [] && $live->look('jana', $neu, $spaet) === null && !$live->move('ben', $neu, 'h5f7', $spaet), 'vergessen');
	$live->clean(time()); check($zahl('st_live') === 1 && $zahl('st_live_moves') === 1, 'Laufendes bleibt'); $live->clean($spaet); check($zahl('st_live') === 0 && $zahl('st_live_moves') === 0, 'aufgeräumt');
	$id = $stunde('jana')->start(...$matt)->data['id']; $stunde('ben')->move($id, 'h5f7'); check($stunde('jana')->end($id)->status === 200 && $sieht('ben') === [] && $zahl('st_live_moves') === 0 && $stunde('jana')->end($id)->status === 404, 'beendet');
	$id = $stunde('jana')->start(...$matt)->data['id']; $stunde('ben')->move($id, 'h5f7'); $db->pdo->exec('DELETE FROM st_live'); $live->clean(time()); check($zahl('st_live_moves') === 0, 'Züge ohne Stellung');
	echo "Aufgaben: nur an die eigene Gruppe, jeder sieht nur seine, wer geht, verschwindet\n";
}
