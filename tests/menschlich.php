<?php
declare(strict_types=1);

// Menschlichkeit: Zählung wie in der Engine, Prozent, Verlauf, Orden, Bots und die offene Liste. Die Abfragen laufen gegen eine echte Datenbank im Speicher.
namespace Psr\Log { class LoggerInterface { public array $m = []; public function warning(string $m, array $c = []): void { $this->m[] = $m; } } }
namespace OCP\DB\QueryBuilder { interface IQueryBuilder { public const PARAM_INT = 1; public const PARAM_INT_ARRAY = 101; public const PARAM_STR_ARRAY = 102; } }
namespace OCP {
	class IDBConnection {
		public \PDO $pdo;
		public function __construct() { $this->pdo = new \PDO('sqlite::memory:', null, null, [\PDO::ATTR_ERRMODE => \PDO::ERRMODE_EXCEPTION]); }
		public function getQueryBuilder() { return new Query($this->pdo); }
	}
	/** Nur, was Humanness braucht. */
	class Query {
		private string $verb = ''; private string $cols = ''; private string $from = ''; private array $where = []; private array $order = [];
		private ?int $max = null; private array $values = []; private array $row = [];
		public function __construct(private \PDO $pdo) {}
		public function select(string ...$c) { $this->verb = 'SELECT'; $this->cols = implode(', ', $c); return $this; }
		public function selectDistinct(string $c) { $this->verb = 'SELECT DISTINCT'; $this->cols = $c; return $this; }
		public function from(string $t, string $a = '') { $this->from = trim("$t $a"); return $this; }
		public function leftJoin(string $f, string $t, string $a, string $on) { $this->from .= " LEFT JOIN $t $a ON $on"; return $this; }
		public function insert(string $t) { $this->verb = 'INSERT'; $this->from = $t; return $this; }
		public function values(array $r) { $this->row = $r; return $this; }
		public function delete(string $t) { $this->verb = 'DELETE'; $this->from = $t; return $this; }
		public function expr() { return $this; }
		public function eq(string $a, string $b): string { return "$a = $b"; }
		public function neq(string $a, string $b): string { return "$a <> $b"; }
		public function isNull(string $a): string { return "$a IS NULL"; }
		public function isNotNull(string $a): string { return "$a IS NOT NULL"; }
		public function andX(string ...$x): string { return '(' . implode(' AND ', $x) . ')'; }
		public function in(string $a, string $b): string { return "$a IN ($b)"; }
		public function where(string $w) { $this->where = [$w]; return $this; }
		public function andWhere(string $w) { $this->where[] = $w; return $this; }
		public function orderBy(string $c, string $d) { $this->order = ["$c $d"]; return $this; }
		public function addOrderBy(string $c, string $d) { $this->order[] = "$c $d"; return $this; }
		public function setMaxResults(int $n) { $this->max = $n; return $this; }
		public function createNamedParameter($v, int $type = 2): string {
			if (is_array($v)) { return implode(', ', array_map(fn ($x) => $this->createNamedParameter($x), $v)); }
			$k = ':p' . count($this->values); $this->values[$k] = $v; return $k;
		}
		private function go(string $sql): \PDOStatement {
			$s = $this->pdo->prepare($sql);
			foreach ($this->values as $k => $v) { $s->bindValue($k, $v, is_int($v) ? \PDO::PARAM_INT : \PDO::PARAM_STR); }
			$s->execute();
			return $s;
		}
		private function cond(): string { return $this->where ? ' WHERE ' . implode(' AND ', $this->where) : ''; }
		public function executeQuery() {
			$s = $this->go("$this->verb $this->cols FROM $this->from" . $this->cond() . ($this->order ? ' ORDER BY ' . implode(', ', $this->order) : '') . ($this->max ? " LIMIT $this->max" : ''));
			return new class($s) { public function __construct(private \PDOStatement $s) {} public function fetchAll(): array { return $this->s->fetchAll(\PDO::FETCH_ASSOC); } };
		}
		public function executeStatement(): int {
			if ($this->verb === 'INSERT') { return $this->go("INSERT INTO $this->from (" . implode(', ', array_keys($this->row)) . ') VALUES (' . implode(', ', $this->row) . ')')->rowCount(); }
			if (!$this->where) { throw new \RuntimeException('Ohne Bedingung träfe es alle'); }
			return $this->go("DELETE FROM $this->from" . $this->cond())->rowCount();
		}
	}
}
namespace OCA\Schachtrainer\Service {
	class Analyser { public string $b = 'engine'; public function backend(): string { return $this->b; } public function movetime(): int { return 120; } public function sfPath(): string { return ''; } }
	class Engine {
		public array $asked = []; public int $code = 200; public array $out = ['w' => [12, 5, 4, 3], 'b' => [12, 12, 4, 4]];
		public function call(string $m, string $p, ?array $b = null, int $t = 30, ?string $uid = null): array { $this->asked[] = [$p, $uid, $b['uci']]; return [$this->code, $this->out]; }
	}
}
namespace {
	use OCA\Schachtrainer\Service\{Analyser, Engine, Humanness, Stockfish};
	foreach (['Matches', 'Stockfish', 'Humanness'] as $f) { require __DIR__ . "/../lib/Service/$f.php"; }
	function check(bool $ok, string $what): void { if (!$ok) { fwrite(STDERR, "FAIL: $what\n"); exit(1); } }

	// 1 · Dieselbe Partie, dieselben Zahlen wie in der Engine (tests/human_test.py).
	$F = json_decode((string)file_get_contents(__DIR__ . '/human-fixture.json'), true);
	$uci = explode(' ', $F['uci']);
	$lines = fn (array $m) => isset($F['lines'][count($m)]) ? array_map(fn ($l) => ['uci' => $l[0], 'cp' => $l[1], 'mate' => $l[2]], $F['lines'][count($m)]) : null;
	check(Humanness::count($uci, $lines) === $F['count'], 'Zählung ' . json_encode(Humanness::count($uci, $lines)));
	check(Humanness::count(array_slice($uci, 0, 16), $lines) === ['w' => [0, 0, 0, 0], 'b' => [0, 0, 0, 0]], 'Eröffnung zählt nicht');
	$l = Stockfish::readLines(['info depth 9 multipv 1 score cp 10 nodes 1 pv e2e4 e7e5', 'info depth 9 multipv 2 score mate -3 nodes 1 pv a2a3', 'info depth 10 multipv 1 score cp 31 nodes 9 pv d2d4', 'bestmove d2d4']);
	check($l === [['uci' => 'd2d4', 'cp' => 31, 'mate' => null], ['uci' => 'a2a3', 'cp' => null, 'mate' => -3]], 'mehrere Züge lesen');

	// 2 · Prozent: Mensch, Engine, gedrosselter Bot, Mensch mit häufiger Hilfe.
	$p = fn (array $g) => Humanness::percent(array_fill(0, 10, $g));
	check([$p([14, 7, 4, 3]), $p([14, 13, 4, 4]), $p([14, 4, 4, 1]), $p([14, 10, 4, 3])] === [100, 0, 0, 76], 'Prozent');
	$row = fn (array $g) => array_combine(['n', 'hit', 'rn', 'rhit'], $g);
	$c = Humanness::course(array_fill(0, 5, $row([14, 7, 4, 3])));
	check($c['games'] === 5 && $c['now'] === null && $c['line'] === [100, 100, 100], 'fünf Partien sind zu wenig');
	check(Humanness::course(array_fill(0, 6, $row([14, 7, 4, 3])))['now'] === 100, 'sechs reichen');
	check(Humanness::course(array_fill(0, 6, $row([3, 1, 1, 1])))['now'] === null, 'zu wenig Stellungen');
	check(Humanness::course(array_fill(0, 9, $row([0, 0, 0, 0]))) === ['games' => 0, 'now' => null, 'line' => []], 'Kurzpartien zählen nicht mit');
	// Nur die letzten zehn gelten: Wer aufhört, sich helfen zu lassen, steht nach zehn Partien wieder bei 100.
	$c = Humanness::course([...array_fill(0, 10, $row([14, 13, 4, 4])), ...array_fill(0, 10, $row([14, 7, 4, 3]))]);
	check($c['line'][7] === 0 && $c['now'] === 100 && count($c['line']) === 18, 'Verlauf ' . json_encode($c));

	// 3 · Offene Partien prüfen. Partien gegen Freunde zuerst, Botpartien für beide Seiten, eingefügte PGN nie.
	$db = new OCP\IDBConnection(); $pdo = $db->pdo; $log = new Psr\Log\LoggerInterface(); $an = new Analyser(); $en = new Engine();
	$pdo->exec('CREATE TABLE st_human (id INTEGER PRIMARY KEY, user_id TEXT, who TEXT, src TEXT, ref INTEGER, played INTEGER, n INTEGER, hit INTEGER, rn INTEGER, rhit INTEGER)');
	$pdo->exec('CREATE TABLE st_matches (id INTEGER, white TEXT, black TEXT, uci TEXT, status TEXT, updated INTEGER)');
	$pdo->exec('CREATE TABLE st_games (id INTEGER, user_id TEXT, source TEXT, white TEXT, black TEXT, my_color TEXT, uci TEXT, played_at INTEGER)');
	$long = implode(' ', array_slice($uci, 0, 40));
	$pdo->exec("INSERT INTO st_matches VALUES (1,'anna','ben','$long','done',10), (2,'anna','ben','$long','active',11), (3,'anna','?','$long','done',12)");
	$pdo->exec("INSERT INTO st_games VALUES (1,'anna','trainer','anna','Lotte (≈1050)','w','$long',20), (2,'anna','lichess','fremd','anna','b','$long',21),
		(3,'anna','pgn','anna','fremd','w','$long',22), (4,'anna','trainer','MeisterX-Bot (≈2105)','anna','b','e2e4 e7e5',23), (5,'anna','trainer','anna','x','w',NULL,24)");
	$h = new Humanness($db, $log, $an, $en);
	$an->b = 'off'; check($h->step(100) === 0 && !$en->asked, 'Auswertung aus: keine Prüfung');
	$an->b = 'engine'; $en->code = 404; check($h->step(100) === 0 && count($en->asked) === 1 && !$log->m, 'alte Engine: einmal fragen, still bleiben');
	$en->code = 200; $en->asked = []; check($h->step(100) === 5, 'fünf Partien ' . json_encode($log->m));
	check(count($en->asked) === 4 && $en->asked[0][0] === '/engine/v1/human' && $en->asked[0][1] === 'anna', 'kurze Partie ohne Engine, Freunde zuerst');
	$rows = $pdo->query('SELECT user_id, who, src, ref, n, hit FROM st_human ORDER BY src, ref, user_id, who')->fetchAll(PDO::FETCH_NUM);
	check(array_map(fn ($r) => implode('|', $r), $rows) === ['anna||g|1|12|5', 'anna|lotte|g|1|12|12', 'anna||g|2|12|12', 'anna||g|4|0|0', 'anna|meisterx-bot|g|4|0|0',
		'anna||m|1|12|5', 'ben||m|1|12|12', 'anna||m|3|12|5'], json_encode($rows, JSON_UNESCAPED_UNICODE));
	check($h->step(100) === 0 && count($en->asked) === 4, 'nichts doppelt');

	// 4 · Die Zahl für alle nur aus Partien gegen andere hier. Botpartien überdecken nichts, wer zu wenig Partien hat, fehlt. Der eigene Verlauf trennt Spieler und Bots.
	$add = function (string $u, string $who, string $src, int $k, array $g) use ($pdo) {
		for ($i = 0; $i < $k; $i++) { $pdo->prepare('INSERT INTO st_human (user_id, who, src, ref, played, n, hit, rn, rhit) VALUES (?,?,?,?,?,?,?,?,?)')->execute([$u, $who, $src, 1000 + $i, 1000 + $i, ...$g]); }
	};
	$add('mensch', '', 'm', 8, [14, 7, 4, 3]); $add('engine', '', 'm', 8, [14, 13, 4, 4]); $add('engine', '', 'g', 30, [14, 7, 4, 3]); $add('neu', '', 'm', 3, [14, 7, 4, 3]); $add('nurbots', '', 'g', 9, [14, 7, 4, 3]);
	$add('mensch', 'lotte', 'g', 8, [14, 5, 4, 3]); $add('mensch', 'profi', 'g', 8, [14, 13, 4, 4]);
	$s = $h->shown(['mensch', 'engine', 'neu', 'nurbots', 'fehlt', 'mensch']); ksort($s);
	check($s === ['engine' => 0, 'mensch' => 100], 'Zahl für alle ' . json_encode($s));
	check($h->shown([]) === [], 'niemand da');
	$pdo->exec("INSERT INTO st_matches VALUES (7,'mensch','engine','','active',50), (8,'?','mensch','','done',51), (9,'mensch','*','','open',52), (10,'neu','engine','','active',53)");
	$o = json_decode((string)json_encode($h->own('mensch')), true);
	check($o['need'] === 6 && $o['me']['now'] === 100 && $o['bots']['lotte']['now'] === 100 && $o['bots']['profi']['now'] === 0, json_encode($o));
	ksort($o['people']); check($o['people'] === ['engine' => 0, 'mensch' => 100], 'Mitspieler ' . json_encode($o['people']));
	check(json_encode($h->own('neu')['people']) === '{"engine":0}', 'wer selbst zu wenig Partien hat, sieht die anderen trotzdem');
	check(json_encode($h->own('fehlt')) === '{"need":6,"me":{"games":0,"now":null,"line":[]},"bots":{},"people":{}}', 'leer');

	// 5 · Partie gelöscht: Ihr Wert geht mit, auch der des Bots.
	$h->forget('anna', 1);
	check((int)$pdo->query("SELECT COUNT(*) FROM st_human WHERE user_id = 'anna' AND ref = 1")->fetchColumn() === 1, 'Löschen lässt die Freundespartie stehen');
	check(str_contains((string)file_get_contents(__DIR__ . '/../lib/Controller/ApiController.php'), '$this->humanness->forget($this->uid, $id);'), 'Löschen ruft forget');
	check(!$log->m, 'keine Fehler im Protokoll');
	echo "Menschlichkeit: gleiche Zählung wie die Engine, Zahl nur aus Partien gegen andere, Löschen räumt auf\n";
}
