<?php
declare(strict_types=1);

// Partien werden im Hintergrund von selbst geprüft: mit jeder Stellung für das Analysebrett, und eine Partie, die scheitert, hält keine andere auf.
namespace OCP { interface IAppConfig {} }
namespace Psr\Log { interface LoggerInterface {} }
namespace OCA\Schachtrainer\Service {
	class Tablebase { public static function enabled($c): bool { return false; } public function ask(string $f, string $u): ?array { return null; } }
	class Engine {
		public array $asked = []; public array $bad = []; public bool $up = true; public bool $old = false; public bool $on = true;
		public function configured(): bool { return $this->on; }
		public function call(string $m, string $p, ?array $b = null, int $t = 30, ?string $uid = null): array {
			if ($p === '/engine/v1/info') { return [$this->up ? 200 : 502, []]; }
			$this->asked[] = [$b['uci'], $uid, $b['ms']];
			if (!$this->up || in_array($b['uci'], $this->bad, true)) { return [502, []]; }
			if (str_starts_with($b['uci'], 'h2h3')) { return [422, []]; }
			$an = array_fill(0, count(explode(' ', $b['uci'])) + 1, ['cp' => 20, 'mate' => null, 'best' => 'e2e4', 'pv' => ['e2e4', 'e7e5'], 'depth' => 14, 'src' => 'Stockfish']);
			return [200, ['blun' => 1, 'ex' => [], 'src' => 'server'] + ($this->old ? [] : ['an' => $an])];
		}
	}
}
namespace {
	use OCA\Schachtrainer\Service\{Analyser, Engine, Stockfish, Tablebase};
	require __DIR__ . '/db-stubs.php';
	foreach (['Stockfish', 'Analyser'] as $f) { require __DIR__ . "/../lib/Service/$f.php"; }
	function check(bool $ok, string $what): void { if (!$ok) { fwrite(STDERR, "FAIL: $what\n"); exit(1); } }
	class Conf implements OCP\IAppConfig {
		public array $v = ['sf_path' => '/gibt/es/nicht'];
		public function getValueString(string $a, string $k, string $d = ''): string { return (string)($this->v[$k] ?? $d); }
		public function getValueInt(string $a, string $k, int $d = 0): int { return (int)($this->v[$k] ?? $d); }
		public function clearCache(): void {}
		public function setValueInt(string $a, string $k, int $v): bool { $this->v[$k] = $v; return true; }
	}
	$db = new OCP\IDBConnection(); $en = new Engine(); $conf = new Conf();
	$log = new class implements Psr\Log\LoggerInterface { public array $m = []; public function warning(string $m, array $c = []): void { $this->m[] = $m; } };
	$an = new Analyser($db, $log, $conf, $en, new Tablebase());
	$now = time();
	$db->pdo->exec('CREATE TABLE st_games (id INTEGER, user_id TEXT, uci TEXT, my_color TEXT, summary TEXT, analysis TEXT, played_at INTEGER, retry_at INTEGER, source TEXT)');
	$add = function (int $id, string $uid, string $uci, ?string $sum = null, ?string $ana = null, int $age = 100) use ($db, $now): void {
		$db->pdo->prepare('INSERT INTO st_games VALUES (?, ?, ?, ?, ?, ?, ?, NULL, NULL)')->execute([$id, $uid, $uci, 'w', $sum, $ana, $now - $age]);
	};
	$row = fn (int $id) => $db->pdo->query("SELECT * FROM st_games WHERE id = $id")->fetch(PDO::FETCH_ASSOC);
	$places = fn (int $id) => count(json_decode((string)$row($id)['analysis'], true)['an'] ?? []);
	$clear = fn () => $db->pdo->exec('DELETE FROM st_games');

	// 1 · Neueste zuerst, mit jeder Stellung. Die gescheiterte wartet, die anderen kommen trotzdem dran.
	$add(1, 'anna', 'e2e4 e7e5 g1f3 b8c6', age: 300);
	$add(2, 'anna', 'd2d4 d7d5 c2c4 e7e6', age: 100);
	$add(3, 'anna', 'c2c4 e7e5 b1c3 g8f6', age: 200);
	$add(4, 'anna', 'h2h3 h7h6 g2g3 g7g6', age: 400);
	$en->bad = ['d2d4 d7d5 c2c4 e7e6'];
	check($an->step('anna', 100, 60) === ['done' => 3, 'error' => null], 'drei von vier');
	check(array_column($en->asked, 0)[0] === 'd2d4 d7d5 c2c4 e7e6' && array_column($en->asked, 0)[1] === 'c2c4 e7e5 b1c3 g8f6', 'neueste zuerst');
	check($places(3) === 5 && $places(1) === 5 && json_decode($row(1)['summary'], true)['blun'] === 1, 'jede Stellung gespeichert');
	check($row(2)['summary'] === null && (int)$row(2)['retry_at'] > $now + 3600, 'gescheiterte Partie wartet');
	check($row(4)['summary'] === '{"err":1}' && $row(4)['analysis'] === null, 'nicht auswertbar');
	$en->asked = [];
	check($an->step('anna', 100, 60)['done'] === 0 && $en->asked === [] && $an->usersWithWork() === [], 'nicht in jedem Lauf wieder');
	check($an->waiting('anna') === [['id' => 2, 'sum' => false]], 'steht weiter als offen da');
	$db->pdo->exec('UPDATE st_games SET retry_at = 1 WHERE id = 2'); $en->bad = [];
	check($an->step('anna', 100, 60)['done'] === 1 && $places(2) === 5, 'später noch einmal');

	// 2 · Ist die Engine weg, liegt es nicht an der Partie
	$clear(); $add(1, 'anna', 'e2e4 e7e5 g1f3 b8c6'); $en->up = false; $en->asked = [];
	check($an->step('anna', 100, 60) === ['done' => 0, 'error' => 'engine'] && count($en->asked) === 1 && $row(1)['retry_at'] === null, 'niemand wird zurückgestellt');
	$en->up = true;
	foreach ([2, 3, 4, 5] as $i) { $add($i, 'anna', 'd2d4 d7d5 c2c4 e7e6', age: $i); }
	$en->bad = ['d2d4 d7d5 c2c4 e7e6']; $en->asked = [];
	check($an->step('anna', 100, 60)['error'] === 'engine' && count($en->asked) === 3, 'nach drei Fehlschlägen Pause');
	$en->bad = [];

	// 3 · Nachholen: Zahlen bleiben, eigene Analysen bleiben, sehr alte Partien rechnet niemand ungefragt
	$clear();
	$add(1, 'anna', 'e2e4 e7e5 g1f3 b8c6', '{"blun":7,"src":"lichess","ex":[]}');
	$add(2, 'ben', 'c2c4 e7e5 b1c3 g8f6', '{"blun":3,"src":"app"}', '{"an":[1],"eng":"x"}');
	$add(3, 'ben', 'c2c4 e7e5 b1c3 g8f6', '{"blun":3,"src":"server","ex":[]}', age: 400 * 86400);
	$add(4, 'ben', 'h2h3 h7h6', '{"err":1}');
	$en->old = true;
	check($an->waiting('anna') === [['id' => 1, 'sum' => true]] && $an->waiting('ben') === [], 'was fehlt');
	// Bewertet, aber noch ohne Ursachen: die rechnet der Browser aus. Gespeichert wird nur, was dort vorgesehen ist.
	$add(71, 'cleo', 'a', '{"blun":1}', '{"an":[]}', 200); $add(72, 'cleo', 'a', '{"blun":1}', '{"an":[]}', 100);
	$add(73, 'cleo', 'a', '{"blun":1,"why":{"v":1,"ix":4,"e":[]}}', '{"an":[]}'); $add(74, 'cleo', 'a', '{"blun":1}'); $add(75, 'cleo', 'a', '{"err":1}', '{"an":[]}');
	$add(76, 'cleo', 'a', '{"blun":1,"why":{"v":1,"e":[]}}', '{"an":[]}', 300); // Ursachen da, Merkmale fehlen
	check($an->withoutWhy('cleo') === [72, 71, 76] && $an->withoutWhy('dora') === [], 'Ursachen fehlen');
	// Stand des Index: Unlesbares, fremde Partien und solche zu zweit zählen nicht mit. Bewertete kommen zuerst, sehr alte auch.
	$add(77, 'cleo', 'a', null, null, 50); $add(78, 'cleo', 'a', '{"blun":1}', null, 500 * 86400); $add(79, 'cleo', 'a', null, null, 10);
	$add(80, 'cleo', 'a'); $db->pdo->exec("UPDATE st_games SET source = 'duo' WHERE id = 79"); $db->pdo->exec('UPDATE st_games SET my_color = NULL WHERE id = 80');
	$ix = $an->indexed('cleo');
	check([$ix['n'], $ix['m']] === [1, 7], 'eine von sieben im Index: ' . json_encode($ix));
	check($ix['open'] === [['id' => 72, 'an' => true], ['id' => 71, 'an' => true], ['id' => 76, 'an' => true], ['id' => 77, 'an' => false], ['id' => 74, 'an' => false], ['id' => 78, 'an' => false]], 'was fehlt: ' . json_encode($ix['open']));
	check($an->indexed('cleo', 0) === ['n' => 1, 'm' => 7, 'open' => []] && $an->indexed('dora')['m'] === 0, 'nur der Stand');
	$ok = ['p' => 6, 'k' => 'blun', 'c' => 'miss', 's' => 'calc', 'r' => 300, 't' => 4, 'x' => 1, 'ph' => 'm', 'by' => 'b'];
	check(Analyser::cleanWhy([$ok, ['p' => 7, 'k' => 'blun', 'c' => '<b>'], 'x', ['p' => 8, 'k' => 'mist', 'c' => 'offen', 's' => 'offen', 't' => 'x', 'by' => 'bb', 'zu' => 1]])
		=== [$ok, ['p' => 8, 'k' => 'mist', 'c' => 'offen']], 'Ursachen geputzt');
	// Merkmale aus dem Index: Bauernstruktur, Schwächen, Zugtiefe. Alles andere fällt weg.
	$ix = ['p' => 6, 'k' => 'blun', 'c' => 'calc', 'z' => 2, 'bo' => 1, 'bs' => 'iso', 'w' => 'difn', 'ws' => 'd', 'nm' => 'h7', 'ng' => 'waechter'];
	check(Analyser::cleanWhy([$ix, ['p' => 7, 'k' => 'mist', 'c' => 'offen', 'z' => 10, 'bo' => 2, 'bs' => 'xx', 'w' => 'fd', 'ws' => 'n', 'nm' => 'quatsch', 'ng' => 7], ['p' => 8, 'k' => 'mist', 'c' => 'offen', 'w' => '']])
		=== [$ix, ['p' => 7, 'k' => 'mist', 'c' => 'offen'], ['p' => 8, 'k' => 'mist', 'c' => 'offen']], 'Merkmale geputzt');
	$why = fn (array $w) => Analyser::clean(['blun' => 1, 'why' => $w + ['v' => 1, 'e' => []]])['why'];
	check($why(['ix' => 4, 'bs' => ['k' => 'iso', 'o' => 1, 'n' => 30]]) === ['v' => 1, 'ix' => 4, 'bs' => ['k' => 'iso', 'o' => 1, 'n' => 30], 'e' => []], 'Struktur der Partie');
	check($why(['ix' => 4, 'bs' => ['k' => 'wolga', 'o' => 0, 'n' => 12]])['bs']['k'] === 'wolga' && !isset($why(['ix' => 4, 'bs' => ['k' => 'quatsch', 'o' => 0, 'n' => 12]])['bs']), 'auch Strukturen ohne Plan, aber nur bekannte');
	check($why(['ix' => 4, 'bs' => ['k' => 'iso', 'o' => 3, 'n' => 30]]) === ['v' => 1, 'ix' => 4, 'e' => []] && $why(['ix' => 9]) === ['v' => 1, 'e' => []], 'nur Bekanntes');
	// Lob für starke Züge: höchstens drei, nur bekannte Schlagwörter und Antworten
	$l = ['p' => 24, 'c' => 'calc', 'a' => 'ja'];
	check($why(['l' => [$l, ['p' => 26, 'c' => 'plan', 'a' => 'x'], ['p' => 28, 'c' => 'offen'], $l]])['l'] === [$l, ['p' => 26, 'c' => 'plan']], 'Lob geputzt');
	check($why(['l' => []])['l'] === [] && !isset($why([])['l']) && $why(['l' => ['x', ['p' => '1', 'c' => 'calc'], ['p' => 4, 'c' => ['calc']]]])['l'] === [], 'Lob nur in gültiger Form');
	$db->pdo->exec("DELETE FROM st_games WHERE user_id = 'cleo'");
	check($an->details(60) === 0 && $row(1)['analysis'] === null, 'ältere Engine kann es noch nicht');
	$en->old = false; $en->asked = [];
	check($an->details(60) === 0 && $en->asked === [], 'und wird erst morgen wieder gefragt');
	$conf->v['analysis_old_engine'] = 0;
	check($an->details(60) === 1 && $places(1) === 5 && $en->asked[0][1] === 'anna', 'nachgeholt');
	check(json_decode($row(1)['summary'], true)['blun'] === 7 && $row(2)['analysis'] === '{"an":[1],"eng":"x"}' && $row(3)['analysis'] === null, 'nichts überschrieben');
	check($an->details(60) === 0, 'fertig');
	// Wer währenddessen selbst analysiert, dessen Ergebnis gilt
	$clear(); $add(1, 'anna', 'e2e4 e7e5 g1f3 b8c6');
	$mine = new class($db) extends Engine { public function __construct(private $db) {} public function call(string $m, string $p, ?array $b = null, int $t = 30, ?string $uid = null): array { $this->db->pdo->exec("UPDATE st_games SET summary = '{\"blun\":0,\"src\":\"app\"}', analysis = '{\"an\":[2]}'"); return parent::call($m, $p, $b, $t, $uid); } };
	(new Analyser($db, $log, $conf, $mine, new Tablebase()))->step('anna', 1, 60);
	check($row(1)['analysis'] === '{"an":[2]}' && str_contains($row(1)['summary'], 'app'), 'eigene Analyse gewinnt');

	// 4 · Antworten der Engine: nur vollständig und in gültiger Form
	$e = ['cp' => 20, 'mate' => null, 'best' => 'e2e4', 'pv' => ['e2e4'], 'depth' => 14, 'src' => 'Stockfish'];
	check(Analyser::cleanDetail([$e, $e], 1)['an'][0] === $e && Analyser::cleanDetail([$e], 1) === null && Analyser::cleanDetail(null, 1) === null, 'Zahl der Stellungen');
	foreach ([['pv' => ['<b>']], ['best' => 'x'], ['src' => 'y'], ['cp' => null], ['pv' => 'e2e4']] as $x) { check(Analyser::cleanDetail([$x + $e, $e], 1) === null, 'ungültig: ' . json_encode($x)); }

	// Starke Züge: dieselbe Auswahl wie im Browser und in der Engine. Gespeichert werden nur zwei gültige Werte.
	$z = json_decode((string)file_get_contents(__DIR__ . '/starkezuege-fixture.json'), true);
	$ev = array_map(fn (array $x, int $i) => $x + ['stm' => $i % 2 ? -1 : 1], $z['partie']['an'], array_keys($z['partie']['an']));
	check(Analyser::strongPlies($z['uci'], 'w', $ev) === $z['wahl'] && Analyser::strongPlies($z['uci'], 'b', $ev) === $z['wahl_schwarz'], 'gleiche Auswahl');
	foreach ([[], [300, -200]] as $x) { check(Analyser::cleanDetail([$e + ['zw' => $x], $e], 1)['an'][0] === $e + ['zw' => $x], 'Vergleich bleibt'); }
	foreach (['x', [1], [1, 2, 3], [1, 'x'], [1001, 0], ['a' => 1, 'b' => 2]] as $x) { check(Analyser::cleanDetail([$e + ['zw' => $x], $e], 1)['an'][0] === $e, 'ungültiger Vergleich fällt weg'); }
	$two = new class extends Stockfish { public int $ms = 0; public function __construct() {} public function evaluate(array $m, int $ms): ?array { return ['cp' => 0, 'mate' => null, 'over' => false, 'stm' => count($m) % 2 ? -1 : 1, 'best' => $GLOBALS['zug'][count($m)] ?? 'a1a1', 'pv' => [], 'depth' => 12]; }
		public function fen(array $m): ?string { return null; } public function lines(array $m, int $ms, int $n): ?array { $this->ms += $ms; return [['uci' => $GLOBALS['zug'][count($m)], 'cp' => null, 'mate' => 3], ['uci' => 'a1a1', 'cp' => -100, 'mate' => null]]; } };
	$GLOBALS['zug'] = $z['uci'];
	$zw = array_filter(array_column($an->analyseGame($two, $z['uci'], 'b')['analysis']['an'], 'zw', null), fn ($x) => $x !== []);
	check(count($zw) === intdiv(count($z['uci']), 6) && array_values(array_unique($zw, SORT_REGULAR)) === [[1000, -182]], 'beide Werte aus einer Rechnung');
	check($two->ms <= count($z['uci']) * $an->movetime() / 3, 'höchstens ein Drittel mehr Rechenzeit');

	// 5 · Prüft der Server gerade von selbst?
	check(!$an->alive(), 'noch nie gelaufen');
	$an->seen(); check($an->alive(), 'gerade gelaufen');
	$conf->v['analysis_seen'] = time() - 4000; check(!$an->alive(), 'seit über einer Stunde nichts');
	$an->seen(); $en->on = false; check(!$an->alive(), 'nichts eingerichtet'); $en->on = true;

	// 6 · Stockfish auf dem Server, hier ein kleines Programm, das dieselbe Sprache spricht. Bei a2a3 stürzt es ab.
	$bin = tempnam(sys_get_temp_dir(), 'sf');
	file_put_contents($bin, '#!' . PHP_BINARY . "\n" . <<<'P'
<?php
$n = 0;
while (($l = fgets(STDIN)) !== false) {
	$l = trim($l);
	if ($l === 'uci') { echo "id name Probe\nuciok\n"; }
	if ($l === 'isready') { echo "readyok\n"; }
	if (str_starts_with($l, 'position')) { if (str_contains($l, 'moves a2a3')) { exit(1); } $n = max(0, count(explode(' ', $l)) - 3); }
	if (str_starts_with($l, 'go')) { echo $n === 4 ? "info depth 0 score mate 0\nbestmove (none)\n" : "info depth 9 score cp 11 pv d2d4\ninfo depth 13 seldepth 17 score cp 25 nodes 9 pv e2e4 e7e5\nbestmove e2e4 ponder e7e5\n"; }
	if ($l === 'd') { echo "Fen: 4k3/8/8/8/8/8/8/4K3 w - - 0 1\nCheckers:\n"; }
	if ($l === 'quit') { exit(0); }
	flush();
}
P);
	chmod($bin, 0755);
	$conf->v['sf_path'] = $bin;
	$clear(); $log->m = [];
	$add(1, 'anna', 'a2a3 e7e5 g1f3 b8c6', age: 1);
	$add(2, 'anna', 'f2f3 e7e5 g2g4 d8h4', age: 2);
	check($an->backend() === 'local' && $an->step('anna', 5, 60) === ['done' => 1, 'error' => null], 'nach dem Absturz geht es weiter ' . json_encode($log->m));
	check($row(1)['summary'] === null && $row(1)['retry_at'] !== null && count($log->m) === 1, 'abgestürzte Partie gilt nicht als fehlerfrei');
	$d = json_decode($row(2)['analysis'], true)['an'];
	check(count($d) === 5 && $d[0] === ['cp' => 25, 'mate' => null, 'best' => 'e2e4', 'pv' => ['e2e4', 'e7e5'], 'depth' => 13, 'src' => 'Stockfish', 'zw' => []], 'Form wie im Browser ' . json_encode($d[0]));
	check($d[1]['cp'] === -25, 'immer aus Sicht von Weiß');
	check($d[4] === ['cp' => -10000, 'mate' => 0, 'best' => null, 'pv' => [], 'depth' => 0, 'src' => 'Regel', 'over' => true], 'Matt gegen Weiß ' . json_encode($d[4]));
	unlink($bin);
	echo "Partien werden im Hintergrund von selbst geprüft\n";
}
