<?php
// 1.70.0: Analyser::clean behält Gelegenheiten je Fehlerart (occ) nur in gültiger Form.
declare(strict_types=1);
require __DIR__ . '/../lib/Service/Analyser.php';
use OCA\Schachtrainer\Service\Analyser;
function check(bool $ok, string $msg): void { if (!$ok) { fwrite(STDERR, "FAIL: $msg\n"); exit(1); } }
$base = ['blun' => 0, 'mist' => 1, 'mot' => ['hang' => 1, 'mate' => 0, 'mated' => 0, 'other' => 0], 'src' => 'app'];
$o = Analyser::clean($base + ['occ' => ['hang' => [3, 2], 'mate' => [0, 0], 'mated' => [1, 5], 'other' => [4, 4]]]);
check($o['occ']['hang'] === [3, 2], 'hang bleibt erhalten');
check($o['occ']['mate'] === [0, 0], 'keine Gelegenheit bleibt als 0/0 erhalten');
check($o['occ']['mated'] === [1, 1], 'genutzt nie größer als Anzahl');
check(!isset($o['occ']['other']), 'unbekannte Fehlerart entfällt');
$o = Analyser::clean($base + ['occ' => ['hang' => [1], 'mate' => 'x', 'mated' => [-2, 'a']]]);
check(!isset($o['occ']), 'ungültige Werte entfallen vollständig');
$o = Analyser::clean($base);
check(!isset($o['occ']), 'ohne Analyse der Gelegenheiten keine Angabe');
echo "PASS: Analyser occ\n";
