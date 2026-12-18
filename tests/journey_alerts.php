<?php
declare(strict_types=1);
use OCA\Schachtrainer\Service\JourneyPlan as Plan;
require __DIR__.'/../lib/Service/JourneyPlan.php';
function checkAlert(bool $ok, string $msg): void {
	if (!$ok) {
		throw new RuntimeException($msg);
	}
}
function eventsAt(string $date, array $hero = []): array {
	return Plan::events($hero, new DateTimeImmutable($date, new DateTimeZone('Europe/Berlin')));
}
$s = ['types'=>['rival'], 'zone'=>'Europe/Berlin', 'from'=>22, 'until'=>8];
checkAlert(Plan::settings($s) === $s, 'settings');
foreach (['types'=>['anything'], 'from'=>24, 'zone'=>'wrong'] as $k=>$v) {
	checkAlert(Plan::settings([$k=>$v]+$s) === null, 'invalid '.$k);
}
checkAlert(Plan::quiet(22,22,8) && Plan::quiet(7,22,8) && !Plan::quiet(8,22,8), 'midnight');
checkAlert(!Plan::quiet(8,8,8) && Plan::quiet(12,10,14), 'daytime');
checkAlert(isset(eventsAt('2026-02-13')['event-pulli-2026']), 'second Friday');
checkAlert(isset(eventsAt('2026-01-01')['event-winter-2025']), 'winter');
checkAlert(isset(eventsAt('2028-02-29')['end-winter-2027']), 'leap year');
checkAlert(isset(eventsAt('2026-04-04 23:59')['end-narr-2026']), 'DST');
checkAlert(!isset(eventsAt('2026-04-05')['end-narr-2026']), 'expiry');
checkAlert(isset(eventsAt('2026-12-24')['end-bett-2026']), 'four days');
checkAlert(!isset(eventsAt('2026-12-24',['nar'=>['bett'=>1798070400000]])['end-bett-2026']), 'completed');
$hero = ['riv'=>['ben'=>['lv'=>1,'next'=>123], 'kai'=>['lv'=>3,'next'=>123], 'vera'=>['lv'=>1,'next'=>123,'locked'=>true]],
	'exam'=>['erna'=>'alt','theo'=>'ok'],'cnt'=>['tac'=>101],'day'=>['d'=>'2026-03-01']];
$events = eventsAt('2026-03-08',$hero);
checkAlert(array_keys($events) === ['rival-ben-123','coach-theo','goal-100','pause-2026-03-01'], 'eligible only');
$hero['trainDays'] = [intdiv(strtotime('2026-03-07 UTC'),86400)=>1];
checkAlert(!isset(eventsAt('2026-03-08',$hero)['pause-2026-03-01']), 'recent training');
echo "PASS journey alerts\n";
