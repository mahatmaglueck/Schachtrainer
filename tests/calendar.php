<?php
declare(strict_types=1);

// Reisekalender: Zusammenführen zweier Geräte, Neuanfang, Grenzen und ungültige Daten.
require __DIR__ . '/../lib/Service/Calendar.php';
use OCA\Schachtrainer\Service\Calendar;
function check(bool $ok, string $what): void { if (!$ok) { throw new RuntimeException('Reisekalender: ' . $what); } }

$a = Calendar::merge([], ['base' => true, 'seen' => ['w:ben' => 3, 's:dorf1' => 1], 'days' => ['2026-12-22' => ['w:ben' => 1]], 'by' => ['s:dorf1' => 'gustav']]);
check($a['seen']['w:ben'] === 3 && $a['base'], 'erster Stand');
$b = Calendar::merge($a, ['seen' => ['w:ben' => 2, 't:fork' => 1], 'days' => ['2026-12-22' => ['t:fork' => 1], '2026-12-21' => ['w:mira' => 2]], 'by' => ['t:fork' => 'erna']]);
check($b['seen'] == ['w:ben' => 3, 's:dorf1' => 1, 't:fork' => 1], 'nichts geht verloren');
check($b['days'] === ['2026-12-21' => ['w:mira' => 2], '2026-12-22' => ['w:ben' => 1, 't:fork' => 1]], 'Tage vereint und sortiert');
check($b['by'] === ['s:dorf1' => 'gustav', 't:fork' => 'erna'] && $b['base'], 'Trainer bleiben');
check(Calendar::merge($b, $b) === $b, 'doppelt gesendet ändert nichts');
$r = Calendar::merge($b, ['rst' => 5, 'base' => true]);
check($r['days'] === [] && $r['rst'] === 5, 'Neuanfang leert');
check(Calendar::merge($r, $b) === $r, 'altes Gerät bringt nichts zurück');
$bad = Calendar::clean(['seen' => ['x' => 1, 'a:<b>' => 1, 'a:ok' => '3', 'a:gut' => -1, 'o:Caro-Kann · Vorstoß' => 2], 'days' => ['2026-02-31' => ['a:x' => 1], 'heute' => ['a:x' => 1], '2026-02-01' => 'x'], 'by' => ['a:fremd' => 'erna', 'o:Caro-Kann · Vorstoß' => '<b>']]);
check($bad['seen'] === ['o:Caro-Kann · Vorstoß' => 2] && !$bad['days'] && !$bad['by'], 'Ungültiges fällt weg');
check(str_contains(Calendar::json($r), '"days":{}'), 'leere Tage bleiben ein Objekt');
echo "Reisekalender: Zusammenführen, Neuanfang und Prüfung in Ordnung\n";
