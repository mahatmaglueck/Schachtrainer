<?php
declare(strict_types=1);

// Gemeinsam üben über Nextcloud: einladen, zusagen, abwechselnd ziehen, Pause, nächste Stufe. Vor allem: Fehler und Tipps der anderen Person verrät der Server nie.
namespace OCP {
	class IUserSession { public function __construct(private ?string $uid) {} public function getUser() { return $this->uid === null ? null : new \Mensch($this->uid); } }
	class IUserManager { public array $off = []; public array $gone = [];
		public function get(string $uid) { return $uid === '' || in_array($uid, $this->gone, true) ? null : new \Mensch($uid, !in_array($uid, $this->off, true)); } }
	class IGroupManager { public array $of = []; public function getUserGroupIds($u): array { return $this->of[$u->getUID()] ?? []; } }
}
namespace {
	class Mensch {
		public function __construct(private string $uid, private bool $on = true) {}
		public function getUID(): string { return $this->uid; }
		public function getDisplayName(): string { return ucfirst($this->uid); }
		public function isEnabled(): bool { return $this->on; }
	}
	require __DIR__ . '/nextcloud-stubs.php';
	require __DIR__ . '/db-stubs.php';
	foreach (['PgnPosition', 'MatchRules', 'Tasks', 'Reach', 'JourneyPlan', 'Pairs'] as $f) { require __DIR__ . "/../lib/Service/$f.php"; }
	require __DIR__ . '/../lib/Controller/PairController.php';
	use OCA\Schachtrainer\Service\Pairs;
	function check(bool $ok, string $what): void { if (!$ok) { throw new RuntimeException('Gemeinsam üben: ' . $what); } }
	$db = new OCP\IDBConnection();
	$db->pdo->exec("CREATE TABLE st_pairs (id INTEGER PRIMARY KEY AUTOINCREMENT, owner_uid TEXT, other_uid TEXT, side TEXT, line TEXT, half INTEGER, stage TEXT, status TEXT, moves TEXT, owner_note TEXT, other_note TEXT, run INTEGER, rev INTEGER, since INTEGER, game TEXT, updated INTEGER)");
	$db->pdo->exec('CREATE TABLE st_pair_best (id INTEGER PRIMARY KEY AUTOINCREMENT, one_uid TEXT, two_uid TEXT, line TEXT, n INTEGER)');
	$users = new OCP\IUserManager(); $nc = new OCP\IGroupManager();
	$conf = new class extends OCP\IConfig { public string $nur = 'no'; public function getAppValue(string $a, string $k, string $d = ''): string { return $k === 'shareapi_only_share_with_group_members' ? $this->nur : $d; } };
	$pairs = new Pairs($db, $users, $nc, $conf);
	$als = fn (?string $uid) => new OCA\Schachtrainer\Controller\PairController(new OCP\IRequest(), new OCP\IUserSession($uid), $pairs);
	$zahl = fn (): int => (int)$db->pdo->query('SELECT COUNT(*) FROM st_pairs')->fetchColumn();
	$note = fn (array $x): array => json_decode(json_encode($x['note']), true);
	$linie = 'e4|Italienisch (Giuoco Piano)'; $U = ['e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1c4', 'f8c5'];

	// Einladen: nur mit sinnvollen Angaben und nur, wen man auch sonst einladen dürfte
	foreach ([['ada', $linie, 6, 'see', 'w'], ['', $linie, 6, 'see', 'w'], ['ben', 'ohne Strich', 6, 'see', 'w'], ['ben', "e4|x\n", 6, 'see', 'w'], ['ben', 'e4|' . str_repeat('x', 111), 6, 'see', 'w'], ['ben', $linie, 1, 'see', 'w'], ['ben', $linie, 41, 'see', 'w'], ['ben', $linie, 6, 'free', 'w'], ['ben', $linie, 6, 'see', 'x']] as $x) {
		check($als('ada')->create(...$x)->status === 400, 'ungültig: ' . substr(json_encode($x), 0, 80));
	}
	check($als(null)->create('ben', $linie, 6, 'see', 'w')->status === 400 && $als(null)->index()->data['pairs'] === [], 'ohne Konto');
	$users->gone = ['ben']; check($als('ada')->create('ben', $linie, 6, 'see', 'w')->status === 400, 'gibt es nicht'); $users->gone = []; $users->off = ['ben']; check($als('ada')->create('ben', $linie, 6, 'see', 'w')->status === 400, 'gesperrt'); $users->off = [];
	$conf->nur = 'yes'; $nc->of = ['ada' => ['x'], 'ben' => ['y'], 'cem' => ['x']]; check($als('ada')->create('ben', $linie, 6, 'see', 'w')->status === 400 && $als('ada')->create('cem', $linie, 6, 'see', 'w')->status === 200, 'nur innerhalb der Gruppe'); $conf->nur = 'no';
	check($als('ada')->end(1)->status === 200 && $zahl() === 0, 'zurückgezogen');

	$x = $als('ada')->create('ben', $linie, 6, 'guide', 'w')->data; $id = $x['id'];
	check([$x['status'], $x['own'], $x['my'], $x['turn'], $x['with'], $x['moves'], $x['stage'], $x['half']] === ['ask', true, 'w', false, ['uid' => 'ben', 'name' => 'Ben'], [], 'guide', 6], 'eingeladen: ' . json_encode($x));
	$b = $als('ben')->index()->data['pairs']; check(count($b) === 1 && [$b[0]['own'], $b[0]['my'], $b[0]['with']['name'], $b[0]['line']] === [false, 'b', 'Ada', $linie], 'Ben sieht sie');
	$zug = fn (string $u, string $m, int $n, array $nt = [], int $run = 1) => $als($u)->move($id, $m, $run, $n, $nt);
	check($zug('ada', 'e2e4', 0)->status === 409 && $als('ada')->table($id, 2)->status === 409, 'vor der Zusage zieht niemand');
	// Fremde sehen und ändern nichts, und niemand sagt für sich selbst zu.
	foreach (['cem', null] as $f) { $k = $als($f); check([$k->look($id)->status, $k->answer($id, true)->status, $k->move($id, 'e2e4', 1, 0)->status, $k->remember($id, 1)->status, $k->next($id, 'see', false, 1)->status, $k->end($id)->status] === [404, 404, 404, 404, 404, 404], 'Fremde'); }
	check($als('ada')->answer($id, true)->status === 404 && $als('ben')->answer($id, true)->data['status'] === 'on', 'nur Ben sagt zu');

	// Wer nicht dran ist, zieht nicht. Unerlaubtes und Veraltetes gilt nicht.
	foreach ([['ben', 'e2e4', 0], ['ada', 'e2e5', 0], ['ada', 'quatsch', 0], ['ada', 'e2e4', 1], ['ada', 'e2e4', 0, [], 2]] as $z) { check($zug(...$z)->status === 409, 'geht nicht: ' . json_encode($z)); }
	// Ada verzieht sich und schaut nach. Ben erfährt davon nichts, in keinem Feld und auch nicht am Zähler.
	$vor = json_encode($als('ben')->look($id)->data);
	check($als('ada')->remember($id, 1, ['f' => ['0' => 2, '1' => 5, '99' => 1, 'x' => 1], 't' => [0, 1, 'y']])->status === 200, 'gemerkt');
	check($note($als('ada')->look($id)->data) === ['f' => ['0' => 2], 't' => [0]], 'nur an eigenen Zügen: ' . json_encode($als('ada')->look($id)->data));
	check(json_encode($als('ben')->look($id)->data) === $vor && json_encode($als('ben')->index()->data['pairs'][0]) === $vor, 'Ben merkt nichts');
	$x = $zug('ada', 'e2e4', 0, ['f' => ['0' => 2], 't' => [0]])->data; check([$x['moves'], $x['turn'], $note($x)] === [['e2e4'], false, ['f' => ['0' => 2], 't' => [0]]], 'erster Zug');
	$x = $als('ben')->look($id)->data; check([$x['moves'], $x['turn'], $note($x)] === [['e2e4'], true, []], 'Ben sieht den Zug, sonst nichts: ' . json_encode($x));
	check($als('ada')->next($id, 'recall', false, $x['rev'])->status === 409, 'mittendrin geht es nicht weiter');
	$x = $zug('ben', 'e7e5', 1, ['f' => ['1' => 1], 't' => []])->data; check($note($x) === ['f' => ['1' => 1], 't' => []] && $note($als('ada')->look($id)->data)['f'] === ['0' => 2], 'jeder nur das Eigene');
	foreach (array_slice($U, 2, null, true) as $n => $u) { check($zug($n % 2 ? 'ben' : 'ada', $u, $n)->status === 200, 'Zug ' . $n); }
	$x = $als('ada')->look($id)->data; check($x['moves'] === $U && !$x['turn'] && $zug('ada', 'd2d3', 6)->status === 409, 'am Ende der Variante ist Schluss');

	// Wie viel Hilfe jemand möchte, sehen beide. Fehler und Tipps bleiben dabei verborgen, und die Wahl überdauert den nächsten Durchgang.
	$hilfe = fn (string $u): array => $als($u)->look($id)->data['help'];
	check($hilfe('ada') === ['', ''], 'noch nichts gewählt'); $als('ada')->remember($id, 1, ['f' => ['0' => 2], 't' => [0], 'h' => 'viel']); $als('ben')->remember($id, 1, ['f' => ['1' => 1], 't' => [], 'h' => 'quatsch']);
	check($hilfe('ada') === ['viel', ''] && $hilfe('ben') === ['', 'viel'] && $note($als('ada')->look($id)->data) === ['f' => ['0' => 2], 't' => [0]] && $note($als('ben')->look($id)->data) === ['f' => ['1' => 1], 't' => []], 'Hilfe sehen beide: ' . json_encode($als('ben')->look($id)->data));
	$als('ben')->remember($id, 1, ['f' => ['1' => 1], 't' => [], 'h' => 'keine']); $als('ada')->remember($id, 1, ['f' => ['0' => 2], 't' => [0]]);

	// Den Trainer aus dem eigenen Konto sehen beide. Nur bekannte Namen gelten, und er überdauert den nächsten Durchgang.
	$trainer = fn (string $u): array => $als($u)->look($id)->data['coach'];
	check($trainer('ada') === ['', ''], 'noch kein Trainer'); $als('ada')->remember($id, 1, ['f' => ['0' => 2], 't' => [0], 'c' => 'erna']); $als('ben')->remember($id, 1, ['f' => ['1' => 1], 't' => [], 'c' => 'quatsch']);
	check($trainer('ada') === ['erna', ''] && $trainer('ben') === ['', 'erna'] && $note($als('ada')->look($id)->data) === ['f' => ['0' => 2], 't' => [0]], 'Trainer sehen beide: ' . json_encode($als('ben')->look($id)->data));
	$als('ben')->remember($id, 1, ['f' => ['1' => 1], 't' => [], 'c' => 'theo']); $als('ada')->remember($id, 1, ['f' => ['0' => 2], 't' => [0], 'c' => '']); check($trainer('ada') === ['', 'theo'], 'ohne Trainer'); $als('ada')->remember($id, 1, ['f' => ['0' => 2], 't' => [0], 'c' => 'erna']); $als('ada')->remember($id, 1, ['f' => ['0' => 2], 't' => [0]]);

	// Weiter geht es für beide zugleich. Drücken beide, gilt nur eines.
	$rev = $x['rev']; $x = $als('ben')->next($id, 'recall', true, $rev)->data;
	check([$x['stage'], $x['moves'], $x['run'], $x['my'], $x['turn'], $note($x)] === ['recall', [], 2, 'w', true, []], 'getauscht: ' . json_encode($x)); check($hilfe('ada') === ['viel', 'keine'] && $hilfe('ben') === ['keine', 'viel'], 'die Hilfe bleibt bei der Person'); check($trainer('ada') === ['erna', 'theo'], 'der Trainer auch'); check($als('ada')->next($id, 'see', false, $rev)->status === 409 && $als('ada')->remember($id, 1, ['f' => ['0' => 1]])->status === 404, 'zu spät');
	foreach ($U as $n => $u) { check($zug($n % 2 ? 'ada' : 'ben', $u, $n, [], 2)->status === 200, 'zweiter Durchgang'); }
	// Weiterspielen ab der Stellung, bis die Partie zu Ende ist
	$x = $als('ada')->next($id, 'free', false, $als('ada')->look($id)->data['rev'])->data; check([$x['stage'], count($x['moves']), $x['run']] === ['free', 6, 2] && $als('ada')->next($id, 'free', false, $x['rev'])->status === 409, 'frei');
	foreach (['e1g1', 'd8h4', 'a2a3', 'h4f2'] as $i => $u) { if ($i < 3) { check($zug($i % 2 ? 'ada' : 'ben', $u, 6 + $i, [], 2)->status === 200, 'freier Zug ' . $u); } }
	check($als('ben')->remember($id, 2, ['f' => ['0' => 1]])->status === 404, 'in der freien Partie gibt es nichts zu merken');
	$x = $als('ada')->next($id, 'see', false, $als('ada')->look($id)->data['rev'])->data; check([$x['stage'], $x['moves'], $x['run']] === ['see', [], 3], 'von vorn');
	// Nach einem Matt zieht niemand mehr.
	$db->pdo->exec("UPDATE st_pairs SET stage = 'free', moves = 'f2f3 e7e5 g2g4 d8h4' WHERE id = $id"); check($zug('ben', 'a2a3', 4, [], 3)->status === 409, 'Matt');

	// Geheimauftrag: Das Los trifft genau eine Person, und nur sie erfährt davon. Nach der Antwort geht es weiter, auch vor dem Ende der Variante.
	$db->pdo->exec("UPDATE st_pairs SET moves = 'e2e4 e7e5 g1f3 b8c6 f1c4 f8c5', stage = 'recall' WHERE id = $id"); $los = ['ada' => 0, 'ben' => 0]; $lauf = 3;
	for ($i = 0; $i < 60; $i++) {
		$x = $als('ada')->next($id, 'secret', false, $als('ada')->look($id)->data['rev']); check($x->status === 200 && $x->data['stage'] === 'secret' && $x->data['run'] === ++$lauf, 'Auftrag ' . $i);
		$s = array_map(fn (string $u) => $note($als($u)->look($id)->data)['s'] ?? 0, ['ada' => 'ada', 'ben' => 'ben']); check(count(array_filter($s)) === 1, 'genau einer: ' . json_encode($s)); $wer = array_search(max($s), $s, true); $los[$wer]++;
		$andere = $wer === 'ada' ? 'ben' : 'ada'; foreach ([$als($andere)->look($id)->data, $als($andere)->index()->data['pairs'][0]] as $d) { check($note($d) === [] && array_keys($d) === array_keys($als($wer)->look($id)->data), 'die andere Person merkt nichts: ' . json_encode($d)); }
		$w = $x->data['my'] === 'w' ? 'ada' : 'ben'; $b = $w === 'ada' ? 'ben' : 'ada'; check($zug($w, 'e2e4', 0, ['f' => ['0' => 1], 's' => 7], $lauf)->status === 200 && $als('ada')->next($id, 'secret', false, $als('ada')->look($id)->data['rev'])->status === 409, 'noch hat niemand geantwortet');
		check(($note($als($wer)->look($id)->data)['s'] ?? 0) === $s[$wer] && !isset($note($als($andere)->look($id)->data)['s']), 'das Los bleibt, und niemand gibt sich selbst eins'); check($zug($b, 'e7e5', 1, [], $lauf)->status === 200, 'Antwort');
	}
	check(min($los) > 5, 'mal die eine, mal die andere: ' . json_encode($los)); $x = $als('ada')->next($id, 'see', false, $als('ada')->look($id)->data['rev'])->data; check($note($x) === [] && $note($als('ben')->look($id)->data) === [], 'danach ist das Los weg');

	// Wünsche fürs Los: Meist kommt eine Nummer, die der antwortenden Person nützt. Wer abweicht, sieht nur die Zahl, und keine beweist etwas.
	$voll = "UPDATE st_pairs SET moves = 'e2e4 e7e5 g1f3 b8c6 f1c4 f8c5', stage = 'recall' WHERE id = $id"; $db->pdo->exec($voll); $lauf = $als('ada')->look($id)->data['run'];
	$wunsch = ['ada' => ['w' => [11, 12], 'b' => [21, 22, 21, 0, 10000, '7', null, 23, 24, 25, 26, 27]], 'ben' => ['w' => [31], 'b' => [41]]];
	foreach ($wunsch as $u => $w) { check($als($u)->remember($id, $lauf, ['w' => $w])->status === 200, 'Wünsche kommen an'); foreach (['ada', 'ben'] as $wem) { check(!isset($note($als($wem)->look($id)->data)['w']), 'Wünsche gehen an niemanden zurück'); } }
	$notiz = fn (string $u) => json_decode((string)$db->pdo->query('SELECT ' . ($als($u)->look($id)->data['own'] ? 'owner_note' : 'other_note') . " FROM st_pairs WHERE id = $id")->fetchColumn(), true);
	check($notiz('ada')['w']['b'] === [21, 22, 23, 24, 25, 26], 'nur gültige Nummern, höchstens sechs'); $treffer = ['passt' => 0, 'frei' => 0];
	for ($i = 0; $i < 120; $i++) {
		$x = $als('ada')->next($id, 'secret', $i % 3 === 0, $als('ada')->look($id)->data['rev']); check($x->status === 200, 'Wunschlos ' . $i);
		$s = array_filter(array_map(fn (string $u) => $note($als($u)->look($id)->data)['s'] ?? 0, ['ada' => 'ada', 'ben' => 'ben'])); $wer = array_key_first($s); $andere = $wer === 'ada' ? 'ben' : 'ada';
		check(count($s) === 1 && array_keys($note($als($wer)->look($id)->data)) === ['s'] && $note($als($andere)->look($id)->data) === [], 'niemand sieht mehr als die Zahl');
		$treffer[in_array($s[$wer], $notiz($andere)['w'][$als($wer)->look($id)->data['my']], true) ? 'passt' : 'frei']++; $db->pdo->exec($voll);
	}
	check($treffer['passt'] > 50 && $treffer['frei'] > 15, 'meist passend, aber nie sicher: ' . json_encode($treffer));
	$x = $als('ada')->next($id, 'see', false, $als('ada')->look($id)->data['rev'])->data; $w = $x['my'] === 'w' ? 'ada' : 'ben';
	check($zug($w, 'e2e4', 0, ['f' => []], $x['run'])->status === 200 && $notiz($w)['w'] === ($w === 'ada' ? ['w' => [11, 12], 'b' => [21, 22, 23, 24, 25, 26]] : $wunsch['ben']), 'ein Zug ohne Wünsche lässt sie stehen');
	check($als($w)->remember($id, $x['run'], ['w' => []])->status === 200 && !isset($notiz($w)['w']), 'fehlt nichts mehr, sind sie weg');

	// Falle stellen: eine eigene Stufe mit eigener Zugfolge. Eine sichere Antwort beendet sie früher, danach folgt auf Wunsch eine andere Falle.
	$alt = $id; $alt_zug = $zug; $falle = 'falle|schaefer';
	foreach ([[$falle, 7, 'see'], [$falle, 7, 'secret'], ['e4|Italienisch', 6, 'trap'], [$falle, 0, 'trap'], [$falle, 41, 'trap'], ['falle|', 7, 'trap']] as [$l, $h, $st]) { check($als('ada')->create('ben', $l, $h, $st, 'w')->status === 400, 'ungültige Falle: ' . $l . ' ' . $h . ' ' . $st); }
	$id = $als('ada')->create('ben', $falle, 7, 'trap', 'w')->data['id']; $als('ben')->answer($id, true); $zug = fn (string $u, string $m, int $n, array $nt = [], int $run = 1) => $als($u)->move($id, $m, $run, $n, $nt);
	$rev = fn (): int => $als('ada')->look($id)->data['rev']; $weiter = fn (string $st, bool $tausch = false, string $l = '', int $h = 0) => $als('ada')->next($id, $st, $tausch, $rev(), $l, $h);
	check($zug('ada', 'e2e4', 0, [], 1)->status === 200 && $weiter('trap')->status === 409, 'noch hat niemand geantwortet');
	foreach (['e7e5', 'f1c4', 'b8c6', 'd1h5', 'g7g6'] as $i => $u) { check($zug($i % 2 ? 'ada' : 'ben', $u, $i + 1, [], 1)->status === 200, 'Falle ' . $u); }
	check($als('ben')->look($id)->data['line'] === $falle && $weiter('see')->status === 409 && $weiter('trap', false, 'e4|Italienisch', 6)->status === 409 && $weiter('trap', false, 'falle|x', 1)->status === 409 && $weiter('free', false, 'falle|caro', 11)->status === 409, 'aus einer Falle wird keine Lektion');
	$x = $weiter('trap', true)->data; check([$x['line'], $x['half'], $x['moves'], $x['my'], $x['run']] === [$falle, 7, [], 'b', 2], 'Rollen getauscht: ' . json_encode($x));
	foreach (['e2e4', 'e7e5'] as $i => $u) { $zug($i % 2 ? 'ada' : 'ben', $u, $i, [], 2); }
	$x = $weiter('trap', false, 'falle|caro', 11)->data; check([$x['line'], $x['half'], $x['moves'], $x['my'], $x['run'], $x['stage']] === ['falle|caro', 11, [], 'b', 3, 'trap'], 'die nächste Falle: ' . json_encode($x));
	foreach (['e2e4', 'c7c6'] as $i => $u) { $zug($i % 2 ? 'ada' : 'ben', $u, $i, [], 3); }
	$x = $weiter('free')->data; check([$x['stage'], $x['moves']] === ['free', ['e2e4', 'c7c6']] && $zug('ben', 'd2d4', 2, [], 3)->status === 200 && $weiter('trap')->status === 200, 'weiterspielen und von vorn'); $als('ada')->end($id); $id = $alt; $zug = $alt_zug;

	// Eine Stellung ausspielen: nur eine erlaubte und nur frei. Schwarz am Zug fängt an, von vorn geht es jederzeit, auch mit getauschten Farben.
	$st = 'fen|4k3/8/8/8/8/8/4P3/4K3 b - -';
	foreach ([['ben', $st, 6, 'free', 'w'], ['ben', $st, 0, 'see', 'w'], ['ben', 'fen|', 0, 'free', 'w'], ['ben', 'fen|Unsinn', 0, 'free', 'w'], ['ben', 'fen|4k3/8/8/8/8/8/8/8 w - -', 0, 'free', 'w'], ['ben', 'fen|7k/5Q2/6K1/8/8/8/8/8 b - -', 0, 'free', 'w'], ['ben', $st, 0, 'free', 'x'], ['ada', $st, 0, 'free', 'w']] as $x) {
		check($als('ada')->create(...$x)->status === 400, 'ungültige Stellung: ' . json_encode($x));
	}
	$alt = $id; $id = $als('ada')->create('ben', $st, 0, 'free', 'w')->data['id']; $alt_zug = $zug; $zug = fn (string $u, string $m, int $n, array $nt = [], int $run = 1) => $als($u)->move($id, $m, $run, $n, $nt); $x = $als('ben')->answer($id, true)->data;
	check([$x['status'], $x['stage'], $x['half'], $x['my'], $x['turn'], $x['line']] === ['on', 'free', 0, 'b', true, $st], 'Stellung angenommen: ' . json_encode($x));
	check($zug('ada', 'e2e4', 0)->status === 409 && $zug('ben', 'e8e6', 0)->status === 409 && $zug('ben', 'e8e7', 0)->status === 200 && $zug('ada', 'e2e4', 1)->data['moves'] === ['e8e7', 'e2e4'], 'Schwarz beginnt');
	$rev = $als('ben')->look($id)->data['rev']; check($als('ben')->next($id, 'see', false, $rev)->status === 409 && $als('ben')->next($id, 'recall', false, $rev)->status === 409, 'Lernstufen gibt es hier nicht');
	$x = $als('ben')->next($id, 'free', true, $rev)->data; check([$x['moves'], $x['run'], $x['my'], $x['turn'], $x['stage']] === [[], 2, 'w', false, 'free'] && $als('ada')->next($id, 'free', false, $rev)->status === 409 && $zug('ada', 'e8d7', 0, [], 2)->status === 200, 'von vorn mit getauschten Farben: ' . json_encode($x));
	check($als('ada')->end($id)->status === 200, 'Stellung beendet'); $als('ben')->end($id); $id = $alt; $zug = $alt_zug;

	// Minispiele (#306): nur bekannte, nur frei und nur mit Losnummer. Die Regeln prüfen die Geräte, der Server nur Reihenfolge, Form und Durchgang.
	foreach (['mini|', 'mini|bauern', 'mini|bauern|', 'mini|bauern|0', 'mini|bauern|1234567890', 'mini|naschen|5', 'mini|bauern|5|x', "mini|bauern|5\n", 'mini|Bauern|5'] as $l) {
		check($als('ada')->create('ben', $l, 0, 'free', 'w')->status === 400, 'kein Minispiel: ' . json_encode($l));
	}
	check($als('ada')->create('ben', 'mini|bauern|5', 6, 'see', 'w')->status === 400 && $als('ada')->create('ben', 'mini|bauern|5', 0, 'see', 'w')->status === 400 && !$pairs->opening('mini|bauern|5', 6), 'ein Minispiel hat keine Lernstufen');
	$alt = $id; $alt_zug = $zug; $id = $als('ada')->create('ben', 'mini|wuerfel|4711', 0, 'free', 'b')->data['id']; $zug = fn (string $u, string $m, int $n, int $run = 1) => $als($u)->move($id, $m, $run, $n, []); $x = $als('ben')->answer($id, true)->data;
	check([$x['status'], $x['stage'], $x['half'], $x['my'], $x['turn'], $x['line']] === ['on', 'free', 0, 'w', true, 'mini|wuerfel|4711'], 'Minispiel angenommen: ' . json_encode($x));
	check($zug('ada', 'e7e5', 0)->status === 409 && $zug('ben', 'e2e9', 0)->status === 409 && $zug('ben', 'a1a1', 0)->status === 200 && $zug('ben', 'e2e4', 1)->status === 409 && $zug('ada', 'a2a5', 1)->data['moves'] === ['a1a1', 'a2a5'] && $zug('ben', 'e2e4', 1)->status === 409, 'aussetzen und abwechselnd ziehen');
	$rev = $als('ada')->look($id)->data['rev']; check($als('ada')->next($id, 'see', false, $rev)->status === 409 && $als('ada')->next($id, 'free', false, $rev, 'mini|dame|5')->status === 409, 'es bleibt dieses Minispiel');
	$x = $als('ada')->next($id, 'free', true, $rev)->data; check([$x['moves'], $x['run'], $x['my'], $x['turn'], $x['line']] === [[], 2, 'w', true, 'mini|wuerfel|4711'] && $zug('ada', 'e2e4', 0)->status === 409 && $zug('ada', 'e2e4', 0, 2)->status === 200, 'noch einmal mit getauschten Seiten: ' . json_encode($x));
	check($als('ada')->end($id)->status === 200, 'Minispiel beendet'); $als('ben')->end($id); $id = $alt; $zug = $alt_zug;

	// Ein Brett für beide (#302): Erst wenn beide zusagen, meldet das verbundene Gerät auch die Züge der anderen Person. Was sie falsch macht, liest nur sie.
	$alt = $id; $id = $als('ada')->create('ben', $linie, 6, 'guide', 'w')->data['id']; $als('ben')->answer($id, true); $tisch = fn (string $u): array => $als($u)->look($id)->data['table'];
	$zug = fn (string $u, string $m, int $n, array $nt = [], int $run = 1, array $da = []) => $als($u)->move($id, $m, $run, $n, $nt, $da);
	check($tisch('ada') === [0, 0] && $als('cem')->table($id, 1)->status === 404 && $als('ada')->table($id, 3)->status === 409 && $als('ada')->table($id, -1)->status === 409, 'nur die beiden und nur sinnvolle Angaben');
	check($als('ada')->table($id, 2)->data['table'] === [2, 0] && $tisch('ben') === [0, 2] && $zug('ada', 'e2e4', 0)->status === 200 && $zug('ada', 'e7e5', 1)->status === 409, 'ohne Zusage zieht Ada nur für sich');
	$als('ada')->remember($id, 1, [], ['f' => ['1' => 4], 'm' => 'a7a6']); check($note($als('ben')->look($id)->data) === [], 'ohne Zusage meldet Ada nichts über Ben');
	check($als('ben')->table($id, 1)->data['table'] === [1, 2] && $zug('ben', 'e7e5', 1)->status === 200 && $zug('ben', 'g1f3', 2)->status === 409, 'Bens Gerät ist nicht verbunden und meldet nur Ben');
	check($zug('ada', 'g1f3', 2)->status === 200, 'Ada zieht selbst'); $vor = json_encode($als('ada')->look($id)->data);
	check($als('ada')->remember($id, 1, [], ['f' => ['3' => 1, '2' => 9, '77' => 1, 'x' => 1], 'm' => 'b8a6', 's' => 5])->status === 200, 'Ben hat danebengegriffen');
	check($note($als('ben')->look($id)->data) === ['f' => ['3' => 1], 't' => [], 'm' => 'b8a6'] && $note($als('ada')->look($id)->data)['f'] === [], 'nur Ben liest es, und nur an seinen Zügen: ' . json_encode($als('ben')->look($id)->data));
	check(json_encode($als('ada')->look($id)->data['table']) === '[2,1]' && !str_contains(json_encode($als('ada')->look($id)->data), 'b8a6') && !str_contains(json_encode($als('ada')->index()->data), 'b8a6') && !str_contains($vor, 'b8a6'), 'Ada bekommt es nie zurück');
	$als('ada')->remember($id, 1, [], ['f' => ['3' => 1], 'm' => 'quatsch']); check($note($als('ben')->look($id)->data)['m'] === 'b8a6', 'nur Züge');
	// Bens Gerät weiß noch nichts von dem Fehlversuch und schickt einen Tipp. Beides bleibt.
	$als('ben')->remember($id, 1, ['f' => [], 't' => [3], 'h' => 'viel']); check($note($als('ben')->look($id)->data) === ['f' => ['3' => 1], 't' => [3]] && $tisch('ben') === [1, 2], 'nichts geht verloren: ' . json_encode($als('ben')->look($id)->data));
	$x = $zug('ada', 'b8c6', 3, [], 1, ['f' => ['3' => 2], 'm' => 'b8a6']); check($x->status === 200 && $x->data['moves'] === array_slice($U, 0, 4) && $note($als('ben')->look($id)->data)['f'] === ['3' => 2], 'Bens Zug kommt von Adas Gerät');
	check($zug('ada', 'b8c6', 3)->status === 409 && $zug('ada', 'f1c4', 4)->status === 200 && $zug('ada', 'f8c5', 5)->status === 200, 'jeder Zug einmal');
	$x = $als('ben')->next($id, 'recall', true, $als('ben')->look($id)->data['rev'])->data; check($x['table'] === [1, 2] && $x['help'][0] === 'viel' && $note($x) === [] && $zug('ada', 'e2e4', 0, [], 2)->status === 200, 'gilt auch in der nächsten Stufe und mit getauschten Farben');
	check($als('ben')->table($id, 0)->data['table'] === [0, 0] && $tisch('ada') === [0, 0] && $als('ben')->look($id)->data['help'][0] === 'viel' && $zug('ada', 'g1f3', 2, [], 2)->status === 409, 'Sagt eine Person nein, gilt es für beide nicht mehr');
	$rev = $als('ada')->look($id)->data['turn']; check($rev && $zug('ada', 'e7e5', 1, [], 2)->status === 200 && $zug('ada', 'g1f3', 2, [], 2)->status === 409, 'danach zieht jeder wieder nur für sich');
	$als('ada')->end($id); $id = $alt; $zug = $alt_zug;

	// Erklär es mir (#246): Beide sehen, wer fertig ist und was geschrieben wurde. Voraus geht es nur so weit, wie gezogen ist, zurück nie.
	$alt = $id; $id = $als('ada')->create('ben', $linie, 6, 'tell', 'w')->data['id']; $als('ben')->answer($id, true); $gesagt = fn (string $u): array => $als($u)->look($id)->data['told'];
	$zug = fn (string $u, string $m, int $n, array $nt = [], int $run = 1) => $als($u)->move($id, $m, $run, $n, $nt); $nichts = ['n' => 0, 'w' => ''];
	foreach (array_slice($U, 0, 3, true) as $n => $u) { check($zug($n % 2 ? 'ben' : 'ada', $u, $n)->status === 200, 'Zug ' . $n); }
	check($gesagt('ada') === [$nichts, $nichts], 'noch nichts erklärt'); $als('ada')->remember($id, 1, ['e' => ['n' => 4, 'w' => 'zu früh']]); check($gesagt('ada') === [$nichts, $nichts], 'nicht voraus');
	$als('ada')->remember($id, 1, ['e' => ['n' => 3, 'w' => "  Er greift\n<b>e5</b> an \u{0}" . str_repeat('ä', 300)]]); [$x] = $gesagt('ada');
	check($x['n'] === 3 && str_starts_with($x['w'], 'Er greift <b>e5</b> an ä') && mb_strlen($x['w']) === 200 && $gesagt('ben') === [$nichts, $x], 'eine Zeile, nicht zu lang: ' . json_encode($x));
	check(!isset($als('ada')->look($id)->data['note']->e) && $als('cem')->remember($id, 1, ['e' => ['n' => 3, 'w' => 'x']])->status === 404, 'nur die beiden');
	foreach ([['n' => 2, 'w' => 'zurück'], ['n' => 3, 'w' => ''], ['n' => '3', 'w' => 'x'], 'quatsch', ['w' => 'x']] as $e) { $als('ada')->remember($id, 1, ['e' => $e]); check($gesagt('ada')[0] === $x, 'bleibt: ' . json_encode($e)); }
	$als('ben')->remember($id, 1, ['e' => ['n' => 3, 'w' => ['x']]]); check($gesagt('ada') === [$x, ['n' => 3, 'w' => '']] && $zug('ben', $U[3], 3, ['e' => ['n' => 3, 'w' => '']])->data['told'][0]['n'] === 3, 'beide fertig, und der Zug ändert nichts daran');
	foreach (array_slice($U, 4, null, true) as $n => $u) { check($zug($n % 2 ? 'ben' : 'ada', $u, $n)->status === 200, 'Zug ' . $n); }
	$x = $als('ada')->next($id, 'guide', false, $als('ada')->look($id)->data['rev'])->data; $als('ada')->remember($id, 2, ['e' => ['n' => 0, 'w' => 'x']]); check($x['told'] === [$nichts, $nichts] && $gesagt('ben') === [$nichts, $nichts], 'in der nächsten Stufe ist alles weg');
	$als('ada')->end($id); $id = $alt; $zug = $alt_zug;

	// Als Team (#250): Züge beider am Stück ohne Fehler und Tipp. Beide sehen dieselbe Zahl und denselben Rekord, aber nicht, was danebenging.
	$alt = $id; $id = $als('ada')->create('ben', $linie, 6, 'team', 'w')->data['id']; $als('ben')->answer($id, true); $team = fn (string $u): array => $als($u)->look($id)->data['team'] ?? [];
	$zug = fn (string $u, string $m, int $n, array $nt = [], int $run = 1) => $als($u)->move($id, $m, $run, $n, $nt); $weiter = fn (string $st, bool $tausch = false) => $als('ada')->next($id, $st, $tausch, $als('ada')->look($id)->data['rev']);
	check($team('ada') === [0, 0, 0] && $team('ben') === [0, 0, 0], 'noch nichts gezählt');
	$zug('ada', $U[0], 0); $zug('ben', $U[1], 1); check($team('ada') === [2, 2, 0] && $team('ben') === [2, 2, 0], 'beide zählen zusammen');
	$vor = json_encode($als('ben')->look($id)->data); $als('ada')->remember($id, 1, ['f' => ['2' => 1], 't' => []]); check(json_encode($als('ben')->look($id)->data) === $vor, 'vor dem Zug merkt Ben nichts');
	$zug('ada', $U[2], 2, ['f' => ['2' => 1], 't' => []]); check($team('ada') === [0, 2, 0] && $team('ben') === [0, 2, 0] && $note($als('ben')->look($id)->data)['f'] === [], 'nach einem Fehler von vorn, und Ben liest nicht, was es war');
	$zug('ben', $U[3], 3, ['f' => [], 't' => [3]]); $zug('ada', $U[4], 4, ['f' => ['2' => 1], 't' => []]); check($team('ben') === [1, 2, 0], 'auch ein Tipp zählt nicht, und mittendrin gibt es keinen Rekord');
	$zug('ben', $U[5], 5, ['f' => [], 't' => [3]]); check($team('ada') === [2, 2, 2] && $team('ben') === [2, 2, 2] && $als('ada')->index()->data['pairs'][0]['team'] === [2, 2, 2], 'am Ende steht der Rekord bei beiden');
	$x = $weiter('team', true)->data; check([$x['team'], $x['my']] === [[0, 0, 2], 'b'], 'er bleibt, auch mit getauschten Farben: ' . json_encode($x));
	foreach ($U as $n => $u) { $zug($n % 2 ? 'ada' : 'ben', $u, $n, $n === 5 ? ['f' => ['5' => 1]] : [], 2); } check($team('ada') === [0, 5, 5] && $team('ben') === [0, 5, 5], 'neuer Rekord');
	$weiter('team'); foreach ($U as $n => $u) { $zug($n % 2 ? 'ada' : 'ben', $u, $n, $n % 2 && $n > 2 ? ['t' => [3]] : [], 3); } check($team('ben') === [2, 3, 5], 'weniger ändert ihn nicht');
	check(!isset($weiter('recall')->data['team']), 'sonst gibt es keine Zahl'); $als('ada')->end($id);
	// Er gehört dem Paar: Lädt Ben ein, gilt derselbe. In einer anderen Eröffnung und mit Cem beginnt er bei null.
	foreach ([['ben', 'ada', $linie, 5], ['ben', 'ada', 'e4|Vierspringerspiel', 0], ['cem', 'ada', $linie, 0]] as [$a, $b, $l, $soll]) { $x = $als($a)->create($b, $l, 6, 'team', 'b')->data; check($x['team'] === [0, 0, $soll] && $als($b)->look($x['id'])->data['team'][2] === $soll, "Rekord $a und $b: " . json_encode($x)); $als($a)->end($x['id']); }
	check((int)$db->pdo->query('SELECT COUNT(*) FROM st_pair_best')->fetchColumn() === 1, 'je Paar und Eröffnung eine Zeile'); $id = $alt; $zug = $alt_zug;

	// Eine Partie nachspielen (#253): Es gilt nur der gespielte Zug. An Schlüsselstellen rät, wer am Zug ist, und die andere Person liest es erst, wenn der richtige Zug auf dem Brett steht.
	$alt = $id; $spiel = ['white' => "Morphy\n", 'black' => 'Herzog ' . str_repeat('ä', 90), 'event' => 'Paris', 'date' => '1858', 'result' => '1-0', 'from' => 'woanders', 'extra' => '<b>', 'moves' => 'e2e4 e7e5 g1f3 d7d6 d2d4 c8g4', 'keys' => [[2, 0], [3, 1], [4, 3]]];
	$lad = fn (array $g, string $st = 'master', string $l = '', int $h = 0) => $als('ada')->create('ben', $l, $h, $st, 'w', $g);
	foreach (['leer' => [], 'unerlaubt' => ['moves' => 'e2e4 e7e4'] + $spiel, 'kein Zug' => ['moves' => 'e2e4 quatsch'] + $spiel, 'zu kurz' => ['moves' => 'e2e4', 'keys' => []] + $spiel, 'als Liste' => ['moves' => ['e2e4', 'e7e5']] + $spiel, 'zu lang' => ['moves' => implode(' ', array_fill(0, 401, 'g1f3'))] + $spiel,
		'Stelle dahinter' => ['keys' => [[6, 0]]] + $spiel, 'doppelt' => ['keys' => [[2, 0], [2, 0]]] + $spiel, 'falsche Art' => ['keys' => [[2, 4]]] + $spiel, 'keine Paare' => ['keys' => [2]] + $spiel, 'Text' => ['keys' => [['2', 0]]] + $spiel] as $was => $g) { check($lad($g)->status === 400, 'Partie ungültig: ' . $was); }
	check($lad($spiel, 'see', 'meister|abc', 6)->status === 400 && $lad([], 'see', 'meister|abc', 6)->status === 400 && !$pairs->opening('meister|abc', 6), 'ohne Partie gibt es sie nicht als Eröffnung');
	$x = $lad($spiel)->data; $id = $x['id']; $als('ben')->answer($id, true);
	check([$x['stage'], $x['half'], $x['my'], $x['game']['white'], mb_strlen($x['game']['black']), $x['game']['from'], isset($x['game']['extra']), $x['game']['moves'], $x['game']['keys']] === ['master', 6, 'w', 'Morphy', 80, '', false, explode(' ', $spiel['moves']), $spiel['keys']] && str_starts_with($x['line'], 'meister|'), 'Partie: ' . json_encode($x));
	$g = $als('ben')->index()->data['pairs'][0]['game']; check($g['white'] === 'Morphy' && !isset($g['moves']) && !isset($g['keys']), 'in der Liste nur die Namen');
	$rat = fn (string $u): array => json_decode(json_encode($als($u)->look($id)->data['guess']), true); $run = 1; $zug = function (string $u, string $m, int $n, array $g = [], array $bei = []) use ($als, &$id, &$run) { return $als($u)->move($id, $m, $run, $n, ['g' => $g], $bei); };
	check($zug('ada', 'd2d4', 0)->status === 409 && $zug('ada', 'e2e4', 0)->status === 200 && $zug('ben', 'e7e5', 1)->status === 200, 'nur der gespielte Zug gilt');
	$vor = json_encode($als('ben')->look($id)->data); $als('ada')->remember($id, 1, ['g' => ['2' => 'f1c4', '3' => 'a7a6', '4' => 'h2h3', '0' => 'a2a3', 'x' => 'a2a3']]);
	check($rat('ada') === [['2' => 'f1c4'], []] && json_encode($als('ben')->look($id)->data) === $vor && $rat('ben') === [[], []], 'geraten: nur an der eigenen Stelle, und Ben merkt nichts: ' . json_encode($rat('ada')));
	$als('ada')->remember($id, 1, ['g' => ['2' => 'g1f3']]); check($rat('ada')[0] === ['2' => 'f1c4'], 'es zählt der erste Versuch'); $als('ada')->remember($id, 1, ['g' => ['2' => 'quatsch']]); $als('ada')->remember($id, 1, []); check($rat('ada')[0] === ['2' => 'f1c4'], 'er bleibt');
	$zug('ada', 'g1f3', 2); check($rat('ben') === [[], ['2' => 'f1c4']], 'nach der Auflösung sieht ihn auch Ben: ' . json_encode($rat('ben')));
	$zug('ben', 'd7d6', 3, ['3' => '-']); check($rat('ada')[1] === ['3' => '-'] && $rat('ben')[0] === ['3' => '-'], 'nachgesehen');
	// Mittendrin selbst weiterspielen, dann zurück in die Partie. Dort steht alles noch da.
	$vor = fn (string $u, string $st, int $at = -1, bool $tausch = false) => $als($u)->next($id, $st, $tausch, $als($u)->look($id)->data['rev'], '', 0, $at);
	check($vor('ben', 'master')->status === 409 && $vor('ben', 'free')->status === 409 && $vor('ben', 'free', 5)->status === 409 && $vor('ben', 'see')->status === 409 && $als('cem')->next($id, 'free', false, 1, '', 0, 2)->status === 404, 'geht noch nicht');
	$x = $vor('ben', 'free', 3)->data; check([$x['stage'], $x['moves'], $x['run'], $x['turn']] === ['free', ['e2e4', 'e7e5', 'g1f3'], 2, true], 'ab hier frei: ' . json_encode($x)); $run = 2;
	check($zug('ben', 'b8c6', 3)->status === 200 && $zug('ada', 'f1c4', 4)->status === 200 && $vor('ada', 'free', 2)->status === 409, 'freie Züge');
	$x = $vor('ada', 'master', -1, true)->data; $run = 3; check([$x['stage'], $x['moves'], $x['my'], $x['run']] === ['master', ['e2e4', 'e7e5', 'g1f3', 'd7d6'], 'w', 3] && $rat('ada') === [['2' => 'f1c4'], ['3' => '-']], 'zurück an derselben Stelle: ' . json_encode($x));
	// Am gemeinsamen Brett meldet das verbundene Gerät auch, was die andere Person geraten hat. Sie selbst sieht es gleich.
	$als('ben')->table($id, 2); $als('ada')->table($id, 1); $als('ben')->remember($id, 3, [], ['f' => [], 'g' => ['4' => 'h2h3', '5' => 'a7a6']]); check($rat('ada')[0] === ['2' => 'f1c4', '4' => 'h2h3'] && !isset($rat('ben')[1]['4']), 'vom Brett: ' . json_encode($rat('ada')));
	check($zug('ben', 'd2d4', 4)->status === 200 && $rat('ben')[1] === ['2' => 'f1c4', '4' => 'h2h3'] && $zug('ben', 'c8g4', 5)->status === 200 && $zug('ada', 'd4e5', 6)->status === 409, 'zu Ende');
	$x = $vor('ada', 'master', -1, true)->data; check([$x['moves'], $x['my'], $x['run']] === [[], 'b', 4] && $rat('ada') === [[], []] && $x['table'] === [1, 2], 'noch einmal mit getauschten Farben: ' . json_encode($x)); $als('ada')->end($id);
	$falle = $als('ada')->create('ben', $linie, 6, 'see', 'w')->data; check(!isset($falle['game']) && !isset($falle['guess']), 'sonst gibt es keine Partie'); $als('ben')->answer($falle['id'], true); $id = $falle['id']; foreach (['master', 'free'] as $st) { check($vor('ada', $st, 0)->status === 409, 'und keinen Weg hinein'); } $als('ada')->end($id); $id = $alt; $zug = $alt_zug;

	// Beenden: Es verschwindet bei beiden aus der Liste, wer es offen hat, sieht das Ende.
	check($als('ben')->end($id)->status === 200 && $als('ada')->index()->data['pairs'] === [] && $als('ada')->look($id)->data['status'] === 'end', 'beendet');
	// Ablehnen: Nur wer eingeladen hat, sieht es noch, bis er es wegräumt. Eine neue Einladung ersetzt die alte.
	$n1 = $als('ada')->create('ben', $linie, 6, 'see', 'b')->data['id']; $n2 = $als('ada')->create('ben', $linie, 8, 'see', 'b')->data['id']; check($als('ada')->look($n1)->status === 404 && count($als('ben')->index()->data['pairs']) === 1, 'ersetzt');
	check($als('ben')->end($n2)->status === 200 && $als('ben')->index()->data['pairs'] === [] && $als('ada')->index()->data['pairs'][0]['status'] === 'no' && $als('ben')->answer($n2, true)->status === 404, 'abgelehnt'); $als('ada')->end($n2); check($als('ada')->index()->data['pairs'] === [], 'weggeräumt');
	for ($i = 0; $i < Pairs::OPEN; $i++) { check($als('dora')->create('p' . $i, $linie, 6, 'see', 'w')->status === 200, 'Einladung ' . $i); } check($als('dora')->create('zuviel', $linie, 6, 'see', 'w')->status === 400, 'nicht beliebig viele');
	// Aufräumen: Einladungen nach einem Monat, laufende Übungen erst nach einem halben Jahr
	$db->pdo->exec('DELETE FROM st_pairs'); $jetzt = time(); $alt = $als('ada')->create('ben', $linie, 6, 'see', 'w')->data['id']; $an = $als('ada')->create('cem', $linie, 6, 'see', 'w')->data['id']; $als('cem')->answer($an, true);
	$pairs->clean($jetzt); check($zahl() === 2, 'Frisches bleibt'); $pairs->clean($jetzt + 40 * 86400); check($als('ada')->look($alt)->status === 404 && $als('cem')->look($an)->status === 200, 'nach 40 Tagen'); $pairs->clean($jetzt + 200 * 86400); check($zahl() === 0, 'nach 200 Tagen');
	echo "Gemeinsam üben: Einladung, Züge und Stufen für beide gleich, Fehler, Tipps und der Geheimauftrag bleiben bei jedem selbst\n";
}
