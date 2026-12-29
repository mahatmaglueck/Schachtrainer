<?php
declare(strict_types=1);

// Gespeicherte Lösungen in „Deine Fehler“ nachprüfen: Eine falsche wird berichtigt oder aussortiert, eine richtige bleibt.
// Dieselben Fälle wie in tests/tablebase_test.py. Die Abfragen laufen gegen eine echte Datenbank im Speicher.
namespace OCP { interface IAppConfig {} }
namespace Psr\Log { interface LoggerInterface {} }
namespace OCA\Schachtrainer\Service {
	class Tablebase {}
	class Engine {
		public array $asked = []; public int $code = 200; public array $out = [];
		public function configured(): bool { return true; }
		public function call(string $m, string $p, ?array $b = null, int $t = 30, ?string $uid = null): array { $this->asked[] = [$p, $uid, $b['ex']]; return [$this->code, ['ex' => $this->out]]; }
	}
}
namespace {
	use OCA\Schachtrainer\Service\{Analyser, Engine, Stockfish, Tablebase};
	require __DIR__ . '/db-stubs.php';
	foreach (['Stockfish', 'Analyser'] as $f) { require __DIR__ . "/../lib/Service/$f.php"; }
	function check(bool $ok, string $what): void { if (!$ok) { fwrite(STDERR, "FAIL: $what\n"); exit(1); } }

	// 1 · Die ganze Zugfolge lesen
	$l = ['info depth 9 score cp 10 nodes 1 pv e2e4 e7e5', 'info depth 10 score cp 31 nodes 9 pv d2d4 d7d5 c2c4', 'info depth 11 score cp 35 lowerbound nodes 9 pv d2d4', 'bestmove d2d4 ponder d7d5'];
	check(Stockfish::readWay($l, 'd2d4') === ['d2d4', 'd7d5', 'c2c4'], 'Weg lesen');
	check(Stockfish::readWay($l, 'a2a3') === [] && Stockfish::readWay($l, null) === [], 'kein passender Weg');

	// 2 · Rechnen: beste Züge und Werte je Zugfolge sind vorgegeben
	class Fake extends Stockfish {
		public int $n = 0;
		public function __construct(private array $v) {}
		public function evaluate(array $m, int $ms): ?array {
			$this->n++;
			$v = $this->v[implode(' ', $m)] ?? null;
			return $v === null ? null : ['cp' => $v[0], 'mate' => null, 'over' => false, 'stm' => 1, 'best' => $v[1][0] ?? null, 'pv' => $v[1]];
		}
	}
	class Conf implements OCP\IAppConfig {
		public function getValueString(string $a, string $k, string $d = ''): string { return $d; }
		public function getValueInt(string $a, string $k, int $d = 0): int { return $d; }
	}
	$db = new OCP\IDBConnection(); $en = new Engine();
	$log = new class implements Psr\Log\LoggerInterface { public array $m = []; public function warning(string $m, array $c = []): void { $this->m[] = $m; } };
	$an = new Analyser($db, $log, new Conf(), $en, new Tablebase());
	$uci = ['e2e4', 'e7e5', 'd1h5', 'b8c6'];
	$ex = ['t' => 'other', 'ply' => 2, 'fen' => 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1', 'pre' => 'e7e5', 'best' => 'a2a3', 'mine' => 'd1h5', 'loss' => 12];
	$eval = fn (int $mine, int $stored) => new Fake(['e2e4 e7e5' => [200, ['g1f3', 'b8c6', 'f1b5']], 'e2e4 e7e5 d1h5' => [$mine, ['b8c6']], 'e2e4 e7e5 a2a3' => [$stored, ['g8f6']]]);
	$run = fn (int $mine, int $stored, array $e = []) => $an->checkExamples($eval($mine, $stored), $uci, 'w', [$e + $ex], 700);
	check($run(-200, -150) === [2 => ['best' => 'g1f3', 'line' => 'g1f3 b8c6 f1b5']], 'falsche Lösung wird berichtigt');
	check($run(-200, 195) === [2 => ['best' => 'a2a3', 'line' => 'a2a3 g8f6']], 'etwa gleich gute Lösung bleibt');
	check($run(190, -150) === [2 => false], 'war gar kein Fehler');
	check($run(-200, 0, ['best' => 'g1f3'])[2]['line'] === 'g1f3 b8c6 f1b5', 'richtige Lösung bekommt ihren Weg');
	check($run(-200, 0, ['mine' => 'g1f3']) === [] && $an->checkExamples(new Fake([]), $uci, 'w', [$ex], 700) === [], 'passt nicht oder nicht gerechnet: unverändert');

	// 3 · In die Zusammenfassung übernehmen
	$s = ['blun' => 1, 'ex' => [$ex, ['ply' => 6] + $ex, ['ply' => 8] + $ex]];
	$r = Analyser::applyCheck($s, [2 => ['best' => 'g1f3', 'line' => 'g1f3 b8c6'], 6 => false, 8 => ['best' => 'g1f3', 'line' => 'e2e4 b8c6']]);
	check($r['blun'] === 1 && count($r['ex']) === 2 && $r['ex'][0]['best'] === 'g1f3' && $r['ex'][0]['ok'] === 1 && $r['ex'][0]['mine'] === 'd1h5', 'berichtigt und gestrichen');
	check($r['ex'][1]['best'] === 'a2a3' && !isset($r['ex'][1]['ok']), 'unpassende Zugfolge wird nicht übernommen');
	$c = Analyser::clean($r + ['exv' => 1]);
	check($c['exv'] === 1 && $c['ex'][0]['line'] === 'g1f3 b8c6' && $c['ex'][0]['ok'] === 1 && !isset($c['ex'][1]['ok']), 'übersteht das Aufräumen');
	check(!isset(Analyser::clean(['blun' => 0, 'ex' => [['line' => 'a2a3 <b>', 'ok' => 1] + $ex]])['ex'][0]['ok']), 'ohne gültige Zugfolge nicht geprüft');

	// 4 · Gespeicherte Partien nach und nach, jede nur einmal
	$db->pdo->exec('CREATE TABLE st_games (id INTEGER, user_id TEXT, uci TEXT, my_color TEXT, summary TEXT, played_at INTEGER)');
	$add = $db->pdo->prepare("INSERT INTO st_games VALUES (?, 'anna', ?, 'w', ?, ?)");
	$add->execute([1, implode(' ', $uci), json_encode($s), 1]);
	$add->execute([2, implode(' ', $uci), json_encode(['blun' => 0, 'ex' => []]), 2]);
	$add->execute([3, implode(' ', $uci), json_encode(['blun' => 1, 'ex' => [['ok' => 1, 'line' => 'a2a3 g8f6'] + $ex]]), 3]);
	$sum = fn (int $id) => json_decode((string)$db->pdo->query("SELECT summary FROM st_games WHERE id = $id")->fetchColumn(), true);
	$en->code = 404;
	check($an->checkStored(100) === 1 && !isset($sum(1)['exv']) && $sum(3)['exv'] === 1, 'ältere Engine: später noch einmal');
	$en->code = 200; $en->out = [2 => ['best' => 'g1f3', 'line' => 'g1f3 b8c6'], 6 => false]; $en->asked = [];
	check($an->checkStored(5) === 0 && $en->asked === [], 'zu wenig Zeit');
	check($an->checkStored(100) === 1 && count($en->asked) === 1 && $en->asked[0][0] === '/engine/v1/check' && $en->asked[0][1] === 'anna' && count($en->asked[0][2]) === 3, 'eine Partie');
	check($sum(1)['ex'][0]['best'] === 'g1f3' && count($sum(1)['ex']) === 2 && $sum(1)['blun'] === 1, 'gespeichert');
	check($an->checkStored(100) === 0 && $log->m === [], 'fertig ' . json_encode($log->m));
	echo "Gespeicherte Lösungen werden nachgeprüft\n";
}
