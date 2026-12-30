<?php
declare(strict_types=1);

// Analysen der Dozenten: Wer darf anlegen, geben und lesen, was geht dabei an wen, und was verschwindet wann. Die Abfragen laufen gegen eine echte Datenbank im Speicher.
namespace OCP {
	interface IUser {}
	interface IGroup {}
	class IUserSession { public function __construct(private ?string $uid) {} public function getUser() { return $this->uid === null ? null : new \Mensch($this->uid); } }
	class IUserManager { public function get(string $uid) { return $uid === '' ? null : new \Mensch($uid); } }
	class IGroupManager { public array $all = []; public function getUserGroups($u): array { return array_filter($this->all, fn ($g) => $g->inGroup($u)); } }
}
namespace OCP\Group {
	class ISubAdmin { public array $of = [];
		public function getSubAdminsGroups($u): array { return $this->of[$u->getUID()] ?? []; }
		public function getGroupsSubAdmins($g): array { return array_map(fn ($uid) => new \Mensch((string)$uid), array_keys(array_filter($this->of, fn ($l) => isset($l[$g->getGID()])))); } }
}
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
		public function searchUsers(string $s, ?int $limit = null): array { return array_map(fn ($u) => new Mensch($u), $this->m); }
	}
	require __DIR__ . '/nextcloud-stubs.php';
	require __DIR__ . '/db-stubs.php';
	foreach (['Groups', 'Tasks', 'Sheets'] as $f) { require __DIR__ . "/../lib/Service/$f.php"; }
	require __DIR__ . '/../lib/Controller/SheetController.php';
	use OCA\Schachtrainer\Service\Sheets;
	function check(bool $ok, string $what): void { if (!$ok) { throw new RuntimeException('Analysen: ' . $what); } }
	$db = new OCP\IDBConnection();
	$db->pdo->exec('CREATE TABLE st_sheets (id INTEGER PRIMARY KEY AUTOINCREMENT, owner_uid TEXT, talk_id INTEGER DEFAULT 0, info TEXT, nodes TEXT, rev INTEGER DEFAULT 1, changed INTEGER)');
	$db->pdo->exec('CREATE TABLE st_sheet_groups (id INTEGER PRIMARY KEY AUTOINCREMENT, sheet_id INTEGER, owner_uid TEXT, group_id TEXT, given INTEGER, UNIQUE(sheet_id, group_id))');
	$db->pdo->exec('CREATE TABLE st_sheet_seen (id INTEGER PRIMARY KEY AUTOINCREMENT, sheet_id INTEGER, user_id TEXT, UNIQUE(sheet_id, user_id))');
	$db->pdo->exec('CREATE TABLE st_game_talks (id INTEGER PRIMARY KEY, user_id TEXT, teacher_uid TEXT)');
	$db->pdo->exec("INSERT INTO st_game_talks VALUES (1, 'ada', 'jana'), (2, 'dora', 'otto')");
	$ag = new Gruppe('ag', ['ada', 'ben', 'jana']); $kurs = new Gruppe('kurs', ['carl']); $alt = new Gruppe('alt', ['dora']);
	$sub = new OCP\Group\ISubAdmin(); $sub->of = $rechte = ['jana' => ['ag' => $ag, 'kurs' => $kurs], 'otto' => ['alt' => $alt]];
	$nc = new OCP\IGroupManager(); $nc->all = [$ag, $kurs, $alt];
	$sheets = new Sheets($db, new OCA\Schachtrainer\Service\Groups($sub, new OCP\IUserManager(), $nc));
	$als = fn (?string $uid) => new OCA\Schachtrainer\Controller\SheetController(new OCP\IRequest(), new OCP\IUserSession($uid), $sheets);
	$zahl = fn (string $t): int => (int)$db->pdo->query("SELECT COUNT(*) FROM $t")->fetchColumn();
	$info = ['white' => 'Ada', 'black' => 'Ben', 'event' => 'Finale', 'date' => '2026.12.30', 'result' => '1-0', 'op' => 'Italienisch', 'geheim' => 'x'];
	$nodes = [[-1, '', '', "Ganze **Partie**\n- erstens", ''], [0, 'e2e4', '!', 'Zentrum', 'Ge4 Rd2d4'], [1, 'e7e5', '', '', ''], [1, 'c7c5', '?!', 'Variante', ''], [2, 'g1f3', '', '', '']];

	// Anlegen darf nur, wer eine Gruppe verwaltet, und nur Sinnvolles.
	foreach (['ada', null] as $u) { check($als($u)->save(0, 0, 0, $info, $nodes)->status === 400, 'kein Dozent: ' . $u); }
	foreach ([
		'leer' => [], 'ohne Anfang' => [[0, 'e2e4', '', '', '']], 'Anfang mit Zug' => [[-1, 'e2e4', '', '', '']], 'Vorgänger kommt erst' => [$nodes[0], [1, 'e2e4', '', '', '']], 'Vorgänger als Text' => [$nodes[0], ['0', 'e2e4', '', '', '']],
		'Zug' => [$nodes[0], [0, 'e2e9', '', '', '']], 'Zeichen' => [$nodes[0], [0, 'e2e4', '???', '', '']], 'Kommentar als Liste' => [$nodes[0], [0, 'e2e4', '', ['x'], '']], 'zu lang' => [$nodes[0], [0, 'e2e4', '', str_repeat('x', 4001), '']],
		'Feld' => [$nodes[0], [0, 'e2e4', '', '', 'Ge9']], 'Farbe' => [$nodes[0], [0, 'e2e4', '', '', 'Xe4']], 'zu viele Pfeile' => [$nodes[0], [0, 'e2e4', '', '', implode(' ', array_fill(0, 65, 'Ge4'))]], 'kein Eintrag' => [$nodes[0], 'x'],
		'zu viele Züge' => [$nodes[0], ...array_fill(0, 3000, [0, 'e2e4', '', '', ''])],
	] as $was => $n) { check($als('jana')->save(0, 0, 0, $info, $n)->status === 400, 'ungültig: ' . $was); }
	foreach ([['fen' => 'x'], ['pic' => 'x'], ['last' => 'e2'], ['fen' => ['x']]] as $x) { check($als('jana')->save(0, 0, 0, $x + $info, $nodes)->status === 400, 'Angaben: ' . json_encode($x)); }
	check($zahl('st_sheets') === 0, 'Abgelehntes hinterlässt nichts');
	$r = $als('jana')->save(0, 0, 0, $info, $nodes); $id = $r->data['id']; check($r->status === 200 && $r->data['rev'] === 1, 'angelegt: ' . json_encode($r->data));
	$da = $als('jana')->look($id)->data; check($da['nodes'] === $nodes && $da['white'] === 'Ada' && !isset($da['geheim']) && $da['groups'] === [] && $da['talk'] === 0, 'genau so zurück: ' . json_encode($da));

	// Zwei Geräte: Wer einen alten Stand speichert, überschreibt nichts.
	$neu = $nodes; $neu[1][2] = '!!';
	check($als('jana')->save($id, 1, 0, $info, $neu)->data === ['id' => $id, 'rev' => 2], 'gespeichert'); check($als('jana')->save($id, 1, 0, $info, $nodes)->status === 409 && $als('jana')->look($id)->data['nodes'] === $neu, 'überholter Stand');
	check($als('otto')->save($id, 2, 0, $info, $nodes)->status === 400 && $als('otto')->look($id)->status === 404 && $als('otto')->own()->data['sheets'] === [], 'fremde Analyse');
	check(!isset($als('jana')->own()->data['sheets'][0]['nodes']) && $als('jana')->own()->data['sheets'][0]['id'] === $id, 'Liste ohne Züge');

	// Vor dem Geben sieht niemand etwas. Danach nur die Gruppe, und nur, solange beides stimmt.
	$liest = fn (?string $u): array => array_column($als($u)->mine()->data['sheets'], 'id');
	check($liest('ada') === [] && $als('ada')->read($id)->status === 404 && $als('ada')->seen($id)->status === 404, 'nicht gegeben');
	foreach ([['otto', 'ag'], ['ada', 'ag'], ['jana', 'alt'], [null, 'ag']] as [$u, $g]) { check($als($u)->give($id, $g)->status === 404, "geben: $u an $g"); }
	check($als('jana')->give($id, 'ag')->data === ['groups' => ['ag']] && $als('jana')->give($id, 'ag')->data === ['groups' => ['ag']] && $zahl('st_sheet_groups') === 1, 'zweimal tippen gibt einmal');
	check($liest('ada') === [$id] && $liest('ben') === [$id] && $liest('carl') === [] && $liest('dora') === [] && $liest('jana') === [] && $liest(null) === [], 'nur die Gruppe');
	$a = $als('ada')->read($id)->data; check($a['nodes'] === $neu && $a['white'] === 'Ada' && $a['from'] === ['uid' => 'jana', 'name' => 'Jana'] && !isset($a['groups']) && !isset($a['talk']) && !isset($a['rev']), 'was Ada bekommt: ' . json_encode($a));
	check($als('ada')->delete($id)->status === 404 && $als('ada')->save($id, 2, 0, $info, $nodes)->status === 400, 'lesen heißt nicht ändern');
	// Gelesen: nur bei der Person selbst. Der Dozent erfährt es nicht.
	$neues = fn (string $u): bool => $als($u)->mine()->data['sheets'][0]['new'];
	check($neues('ada') && $als('ada')->seen($id)->status === 200 && $als('ada')->seen($id)->status === 200 && !$neues('ada') && $neues('ben') && $zahl('st_sheet_seen') === 1, 'gelesen');
	check(!str_contains(json_encode([$als('jana')->own()->data, $als('jana')->look($id)->data]), 'seen'), 'Jana erfährt nicht, wer gelesen hat');
	$ag->m = ['ben', 'jana']; check($liest('ada') === [] && $als('ada')->read($id)->status === 404, 'nicht mehr in der Gruppe'); $ag->m = ['ada', 'ben', 'jana'];
	unset($sub->of['jana']['ag']); check($liest('ada') === [] && $als('ada')->read($id)->status === 404, 'Jana verwaltet die Gruppe nicht mehr'); check($als('jana')->give($id, 'ag', false)->data === ['groups' => []] && $zahl('st_sheet_groups') === 0, 'wegnehmen geht trotzdem'); $sub->of = $rechte;
	$als('jana')->give($id, 'ag'); $als('jana')->give($id, 'ag', false); check($liest('ada') === [], 'wieder weggenommen');

	// Aus einer gezeigten Partie: nur aus einer, die einem gezeigt wird. An die Gruppe geht sie ohne Namen, Ort und Datum.
	foreach ([2, 99] as $t) { check($als('jana')->save(0, 0, $t, $info, $nodes)->status === 400, 'fremde Partie ' . $t); }
	$zeig = $als('jana')->save(0, 0, 1, $info, $nodes)->data['id']; $als('jana')->give($zeig, 'ag');
	check($als('jana')->look($zeig)->data['white'] === 'Ada' && $als('jana')->look($zeig)->data['talk'] === 1, 'Jana weiß, von wem sie ist');
	foreach ([$als('ben')->read($zeig)->data, $als('ben')->mine()->data['sheets'][0]] as $x) { check([$x['white'], $x['black'], $x['event'], $x['date'], $x['result']] === ['', '', '', '', '1-0'] && !str_contains(json_encode($x), 'Finale'), 'ohne Namen: ' . json_encode($x)); }
	// Nimmt Ada die Partie zurück, ist auch die Analyse weg, überall.
	$db->pdo->exec('DELETE FROM st_game_talks WHERE id = 1');
	check($liest('ben') === [] && $als('ben')->read($zeig)->status === 404 && $als('jana')->look($zeig)->status === 404 && $als('jana')->save($zeig, 1, 0, $info, $nodes)->status === 400 && $zahl('st_sheets') === 1 && $zahl('st_sheet_groups') === 0, 'zurückgenommen');
	$db->pdo->exec("INSERT INTO st_game_talks VALUES (3, 'ada', 'jana')"); $als('jana')->save(0, 0, 3, $info, $nodes); $db->pdo->exec('DELETE FROM st_game_talks WHERE id = 3'); $sheets->clean(); check($zahl('st_sheets') === 1, 'auch ohne dass jemand nachsieht');

	// Löschen und aufräumen
	$als('jana')->give($id, 'ag'); $als('ada')->seen($id);
	$db->pdo->exec("INSERT INTO st_sheet_groups (sheet_id, owner_uid, group_id, given) VALUES (77, 'weg', 'ag', 1)"); $db->pdo->exec("INSERT INTO st_sheet_seen (sheet_id, user_id) VALUES (77, 'ada')");
	$sheets->clean(); check([$zahl('st_sheets'), $zahl('st_sheet_groups'), $zahl('st_sheet_seen')] === [1, 1, 1], 'Reste weg, Gültiges bleibt');
	check($als('otto')->delete($id)->status === 404 && $als('jana')->delete($id)->status === 200 && [$zahl('st_sheets'), $zahl('st_sheet_groups'), $zahl('st_sheet_seen')] === [0, 0, 0], 'gelöscht');
	echo "PASS: Analysen anlegen, geben, lesen, zurücknehmen und aufräumen\n";
}
