<?php
/* Aufgaben nach Zugzahl: Länge, Nähe zur eigenen Wertung, Grenzen. Ohne Datenbank, mit den echten Aufgabendateien. */
declare(strict_types=1);
require __DIR__ . '/../lib/Service/Puzzles.php';
use OCA\Schachtrainer\Service\Puzzles;

class Pool extends Puzzles {
	public array $rows = [];
	public array $done = [];
	public function names(): array {
		return $this->files();
	}
	protected function open(string $uid, int $lo, int $hi, callable $keep, string $like = ''): array {
		return array_values(array_filter($this->rows, fn (array $r) => $r['rating'] >= $lo && $r['rating'] <= $hi && !isset($this->done[$r['id']]) && $keep($r)));
	}
}
function check(bool $ok, string $what): void {
	if (!$ok) {
		fwrite(STDERR, "FEHLER: $what\n");
		exit(1);
	}
}
$pool = (new ReflectionClass(Pool::class))->newInstanceWithoutConstructor();
check(array_map('basename', $pool->names()) === ['puzzles.json', 'puzzles-lang.json'], 'Beide Aufgabendateien werden geladen');
foreach ($pool->names() as $f) {
	foreach (json_decode((string)file_get_contents($f), true) as $r) {
		$pool->rows[] = ['id' => $r[0], 'fen' => $r[1], 'moves' => $r[2], 'rating' => $r[3], 'themes' => $r[4]];
	}
}
check(Puzzles::length('e2e4 e7e5') === 1 && Puzzles::length('a b c d e f g h i j') === 5, 'Der erste Halbzug gehört dem Gegner');
foreach (Puzzles::LENGTHS as $n) {
	foreach ([400, 900, 1200, 1700, 2400, 3300] as $rating) {
		$ids = [];
		for ($i = 0; $i < 12; $i++) {
			$p = $pool->pickLength('a', $n, $rating);
			check($p !== null && Puzzles::length($p['moves']) === $n, "$n Züge bei Wertung $rating");
			$ids[$p['id']] = true;
		}
		check(count($ids) > 2, "Abwechslung bei $n Zügen und Wertung $rating");
	}
}
// Für die übliche Anfangswertung ist auch „5 Züge“ machbar
for ($i = 0; $i < 40; $i++) {
	check(abs($pool->pickLength('a', 5, 1200)['rating'] - 1200) <= 150, '5 Züge passend zur Wertung 1200');
	check(abs($pool->pickLength('a', 8, 1500)['rating'] - 1500) <= 150, '8 Züge passend zur Wertung 1500');
}
// Ist alles in der Nähe gelöst, kommt die nächstliegende. Ist alles gelöst, kommt nichts.
foreach ($pool->rows as $r) {
	if ($r['rating'] < 2000) {
		$pool->done[$r['id']] = true;
	}
}
$p = $pool->pickLength('a', 8, 1200);
check($p !== null && $p['rating'] >= 2000 && $p['rating'] < 2150, 'Nächstliegende Aufgabe, wenn die passenden gelöst sind');
$pool->done = array_fill_keys(array_column($pool->rows, 'id'), true);
check($pool->pickLength('a', 5, 1200) === null, 'Ohne offene Aufgabe kommt keine');
$pool->done = [];
$p = $pool->pick('a', 'fork', 1000, 1300);
check($p !== null && in_array('fork', explode(' ', $p['themes']), true) && $p['rating'] >= 1000 && $p['rating'] <= 1300, 'Thema und Wertungsbereich wie bisher');
// Wertung: allein ganz, nur mit dem ersten Tipp halb, nach Fehlversuch oder gezeigter Figur ein Viertel, angesehen nichts
check([Puzzles::score(true, false, 'clean', false), Puzzles::score(true, true, 'clue', false), Puzzles::score(true, true, 'clue', true), Puzzles::score(true, true, 'piece', false), Puzzles::score(true, true, 'retry', true), Puzzles::score(true, true, null, false), Puzzles::score(false, false, 'shown', false)] === [1.0, 0.5, 0.25, 0.25, 0.25, 0.25, 0.0], 'Abstufung der Wertung');
echo "PASS: Aufgaben mit 2, 3, 5 und 8 Zügen, passend zur Wertung\n";
