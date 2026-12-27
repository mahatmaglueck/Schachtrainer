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
check(count($ends) === 4, 'Matt, Patt, Remis und offene Partien kommen alle vor');
echo count($games) . " Stellungen wie im Browser, $refused unerlaubte Züge abgelehnt\n";
