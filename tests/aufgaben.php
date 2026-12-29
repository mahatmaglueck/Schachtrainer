<?php
declare(strict_types=1);

// Dozenten-Bereich, Aufgaben: Wer darf verteilen, wer bekommt sie, was sehen beide. Die Abfragen laufen gegen eine echte Datenbank im Speicher.
namespace OCP {
	interface IGroup {}
	interface IUser {}
	class IUserSession { public function __construct(private ?string $uid) {} public function getUser() { return $this->uid === null ? null : new \Mensch($this->uid); } }
	class IGroupManager { public array $all = []; public function getUserGroups($u): array { return array_filter($this->all, fn ($g) => $g->inGroup($u)); } }
	class IUserManager { public array $off = []; public array $gone = [];
		public function get(string $uid) { return in_array($uid, $this->gone, true) ? null : new \Mensch($uid, !in_array($uid, $this->off, true)); } }
}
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
	require __DIR__ . '/../lib/Controller/GroupController.php';
	use OCA\Schachtrainer\Service\Tasks;
	function check(bool $ok, string $what): void { if (!$ok) { throw new RuntimeException('Aufgaben: ' . $what); } }
	$db = new OCP\IDBConnection();
	$db->pdo->exec('CREATE TABLE st_tasks (id INTEGER PRIMARY KEY, owner_uid TEXT, group_id TEXT, kind TEXT, item TEXT, fen TEXT, moves TEXT, goal INTEGER, due TEXT, created INTEGER)');
	$db->pdo->exec('CREATE TABLE st_task_people (id INTEGER PRIMARY KEY, task_id INTEGER, owner_uid TEXT, user_id TEXT, n INTEGER DEFAULT 0, done INTEGER DEFAULT 0, UNIQUE(task_id, user_id))');
	$sub = new OCP\Group\ISubAdmin(); $users = new OCP\IUserManager();
	$ag = new Gruppe('ag', ['ada', 'ben', 'carl']);
	$sub->of = ['jana' => ['ag' => $ag], 'otto' => ['alt' => new Gruppe('alt', ['dora'])]];
	$sub->users = $users; $nc = new OCP\IGroupManager(); $nc->all = [$ag, $sub->of['otto']['alt'], $leer = new Gruppe('leer', ['ada'])];
	$groups = new OCA\Schachtrainer\Service\Groups($sub, $users, $nc); $tasks = new Tasks($db, $groups);
	$als = fn (?string $uid) => new OCA\Schachtrainer\Controller\GroupController(new OCP\IRequest(), new OCP\IUserSession($uid), $groups, $tasks);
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
	check(array_keys($g) === ['id', 'name', 'members', 'more', 'tasks'] && array_keys($g['members'][0]) === ['uid', 'name'], 'Gruppe: ' . json_encode($g));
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
	echo "Aufgaben: nur an die eigene Gruppe, jeder sieht nur seine, wer geht, verschwindet\n";
}
