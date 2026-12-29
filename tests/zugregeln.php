<?php
declare(strict_types=1);

// Der Server stellt selbst fest, ob ein Zug erlaubt und die Partie zu Ende ist, und kommt dabei zum selben Schluss wie chess.js im Browser.
use OCA\Schachtrainer\Service\MatchRules;
require __DIR__ . '/../lib/Service/PgnPosition.php';
require __DIR__ . '/../lib/Service/MatchRules.php';
function check(bool $ok, string $what): void { if (!$ok) { throw new RuntimeException('Zugregeln: ' . $what); } }
$games = json_decode((string)stream_get_contents(STDIN), true);
check(is_array($games) && count($games) > 300, 'keine Partien von tests/zugregeln.cjs');
$refused = 0;
$ends = [];
foreach ($games as $g) {
	$is = MatchRules::play($g['moves']);
	$line = implode(' ', $g['moves']);
	check($is['fen'] === $g['fen'], "Stellung nach $line: {$is['fen']} statt {$g['fen']}");
	check($is['end'] == $g['end'], "Ende nach $line: " . json_encode($is['end']) . ' statt ' . json_encode($g['end']));
	$ends[$g['end']['reason'] ?? 'offen'] = true;
	foreach ($g['bad'] as $u) {
		try {
			MatchRules::play([...$g['moves'], $u]);
		} catch (InvalidArgumentException $e) {
			$refused++;
			continue;
		}
		check(false, "$u ist nach $line nicht erlaubt");
	}
}
// Aus einer Stellung mitten in der Partie geht es genauso weiter wie von Anfang an.
$weiter = 0;
foreach ($games as $g) {
	$n = intdiv(count($g['moves']), 2);
	$mitte = implode(' ', array_slice(explode(' ', MatchRules::play(array_slice($g['moves'], 0, $n))['fen']), 0, 4));
	$is = MatchRules::play(array_slice($g['moves'], $n), $mitte);
	$felder = fn (string $fen): string => implode(' ', array_slice(explode(' ', $fen), 0, 4));
	check($felder($is['fen']) === $felder($g['fen']), "weiter ab $mitte: {$is['fen']} statt {$g['fen']}");
	if (($g['end']['reason'] ?? 'draw') !== 'draw') { check($is['end'] == $g['end'], "Ende ab $mitte"); $weiter++; }
}
check($weiter > 2, 'Matt und Patt auch ab einer Stellung');
// Stellungen, die es nicht geben kann
$falsch = ['', 'quatsch', '8/8/8/8/8/8/8/8 w - -', '4k3/8/8/8/8/8/8/8 w - -', '4k3/8/8/8/8/8/8/3KK3 w - -', '4k3/8/8/8/8/8/8/4K3 w - - 0 1', '4k3/8/8/8/8/8/8/4K3 x - -', '4k3/8/8/8/8/8/8/P3K3 w - -', 'p3k3/8/8/8/8/8/8/4K3 w - -',
	'4k3/8/8/8/8/8/4R3/4K3 w - -', '4k3/8/8/8/8/8/8/4K3 w K -', '4k3/8/8/8/8/8/8/4K2R w KQ -', '4k3/8/8/8/8/8/8/4K3 w - e6', '4k3/8/8/4p3/8/8/8/4K3 b - e6', '4k3/9/8/8/8/8/8/4K3 w - -', '4k3/8/8/8/8/8/4K3 w - -', "4k3/8/8/8/8/8/8/4K3 w - -\n"];
foreach ($falsch as $fen) {
	try { MatchRules::start($fen); } catch (InvalidArgumentException) { continue; }
	check(false, 'keine Stellung: ' . json_encode($fen));
}
check(MatchRules::play([], '4k3/8/8/4pP2/8/8/8/4K2R w K e6')['end'] === null && str_starts_with(MatchRules::play(['f5e6'], '4k3/8/8/4pP2/8/8/8/4K2R w K e6')['fen'], '4k3/8/4P3/8/8/8/8/4K2R b K -'), 'en passant ab einer Stellung');
check(count($ends) === 4, 'Matt, Patt, Remis und offene Partien kommen alle vor');
echo count($games) . " Stellungen wie im Browser, $refused unerlaubte Züge abgelehnt\n";
