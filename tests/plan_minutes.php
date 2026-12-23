<?php
declare(strict_types=1);

// Wer nichts gewählt hat, bekommt zehn Minuten. Jede eigene Wahl bleibt, auch „Aus“.
require __DIR__ . '/../lib/Service/PlanMinutes.php';
use OCA\Schachtrainer\Service\PlanMinutes;

foreach ([
	[[], [], '10'], [null, null, '10'], [['lang' => 'de'], ['minutes' => 0], '10'],
	[['planMinutes' => '0'], ['minutes' => 20], '0'], [['planMinutes' => '5'], [], '5'], [['planMinutes' => '20'], ['minutes' => 5], '20'],
	[[], ['minutes' => 5], '5'], [[], ['minutes' => 20], '20'], [['planMinutes' => '7'], ['minutes' => 'x'], '10'], [[], ['minutes' => ['a']], '10'],
] as $i => [$ui, $cards, $want]) {
	$got = PlanMinutes::of($ui, $cards);
	if ($got !== $want) {
		throw new RuntimeException("Lernzeit, Fall $i: $got statt $want");
	}
}
echo "Lernzeit: Standard zehn Minuten, eigene Wahl bleibt\n";
