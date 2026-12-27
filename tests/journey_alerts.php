<?php
declare(strict_types=1);
use OCA\Schachtrainer\Service\JourneyPlan as Plan;
require __DIR__.'/../lib/Service/JourneyPlan.php';
require __DIR__.'/../lib/Service/Champions.php';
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
checkAlert(isset(eventsAt('2026-12-29')['event-neujahr-2026']) && isset(eventsAt('2027-01-04')['end-neujahr-2026']) && !isset(eventsAt('2027-01-05')['end-neujahr-2026']), 'turn of the year');
checkAlert(isset(eventsAt('2027-03-20')['event-putz-2027']) && isset(eventsAt('2027-06-27')['event-schlaf-2027']) && isset(eventsAt('2027-10-05')['event-drachen-2027']), 'seasons');
checkAlert(Plan::priority(['end','neujahr',0],['done'=>['nj1'=>1]]) === 0, 'started season article first');
$packs = fn (string $date, array $hero = []) => Plan::events($hero, new DateTimeImmutable($date, new DateTimeZone('Europe/Berlin')), ['muster'=>['04-23',7], 'silber'=>['12-28',10], 'putz'=>['04-23',7]]);
checkAlert(isset($packs('2027-04-23')['event-muster-2027']) && isset($packs('2027-04-29')['end-muster-2027']) && !isset($packs('2027-04-30')['end-muster-2027']), 'loaded story');
checkAlert(isset($packs('2027-01-06')['end-silber-2026']) && !isset($packs('2027-01-07')['end-silber-2026']) && !isset($packs('2027-04-23')['event-putz-2027']), 'loaded story, turn of the year, built-in wins');
checkAlert(!isset($packs('2027-04-24', ['nar'=>['muster'=>1808604000000]])['event-muster-2027']) && Plan::priority(['end','muster',0],['done'=>['muster1'=>1]]) === 0 && Plan::priority(['end','muster',0],[]) === 5, 'loaded story done or started');
checkAlert(!isset(eventsAt('2026-12-24',['nar'=>['bett'=>1798070400000]])['end-bett-2026']), 'completed');
$hero = ['riv'=>['ben'=>['lv'=>1,'next'=>123], 'kai'=>['lv'=>3,'next'=>123], 'vera'=>['lv'=>1,'next'=>123,'locked'=>true]],
	'exam'=>['erna'=>'alt','theo'=>'ok'],'cnt'=>['tac'=>101],'day'=>['d'=>'2026-03-01']];
$events = eventsAt('2026-03-08',$hero);
checkAlert(array_keys($events) === ['rival-ben-123','coach-theo'], 'inactivity alone is not a learning event');
$on = $hero;
$on['riv']['ben']['on'] = 2;
checkAlert(!isset(eventsAt('2026-03-08',$on)['rival-ben-123']), 'accepted rematch does not ask again');
$on['riv']['ben']['on'] = 1;
checkAlert(isset(eventsAt('2026-03-08',$on)['rival-ben-123']), 'next level asks again');
// Weltmeister: erst nach der Geschichte, der Erste mit den wenigsten Niederlagen, jedes Mal ein neuer Schlüssel.
$t = (new DateTimeImmutable('2026-03-08', new DateTimeZone('Europe/Berlin')))->getTimestamp() * 1000;
checkAlert(eventsAt('2026-03-08', ['done'=>['dorf1'=>1]]) === [], 'champions wait for the end of the story');
checkAlert(eventsAt('2026-03-08', ['done'=>['heim1'=>1]]) === ['champion-steinitz-0'=>['champion','steinitz',0]], 'first champion');
checkAlert(eventsAt('2026-03-08', ['done'=>['heim1'=>1], 'wc'=>['won'=>['steinitz'=>1], 'next'=>$t+1]]) === [], 'next champion waits');
checkAlert(array_keys(eventsAt('2026-03-08', ['wc'=>['won'=>['steinitz'=>1], 'next'=>$t]])) === ["champion-lasker-$t"], 'next champion');
$all = array_fill_keys(OCA\Schachtrainer\Service\Champions::LEGENDS, 1);
checkAlert(Plan::champion(['wc'=>['won'=>$all]]) === ['steinitz', 0] && Plan::champion(['ngp'=>1, 'wc'=>['won'=>['steinitz'=>2]+$all]]) === ['lasker', 0], 'second round');
checkAlert(count($all) === 10 && Plan::champion(['wc'=>['won'=>array_diff_key($all, ['fischer'=>1])]]) === ['fischer', 0], 'only the ten legends challenge');
checkAlert(isset(eventsAt('2026-03-08', ['riv'=>['schatten'=>['lv'=>0,'next'=>123]]])['rival-schatten-123']), 'shadow');
checkAlert(Plan::priority(['rival','ben',0],[]) < Plan::priority(['goal','take',0],[]) && Plan::priority(['champion','tal',0],[]) > Plan::priority(['end','winter',0],['done'=>['win1'=>1]]), 'challenges before learning, after a last day');
checkAlert(Plan::pref('champion') === 'rival' && Plan::pref('story') === 'event' && Plan::pref('goal') === 'goal', 'one box for all challenges');
$hero['lp'] = ['minutes'=>5, 'cards'=>[['next'=>'2026-03-08']]];
checkAlert(isset(eventsAt('2026-03-08',$hero)['cards-2026-03-08']), 'due learning cards');
checkAlert(!isset(eventsAt('2026-03-07',$hero)['cards-2026-03-08']), 'future cards');
unset($hero['lp']);
$hero['trainDays'] = [intdiv(strtotime('2026-03-07 UTC'),86400)=>1];
checkAlert(!isset(eventsAt('2026-03-08',$hero)['pause-2026-03-01']), 'recent training');
checkAlert(!isset(eventsAt('2026-02-28',['done'=>['win2'=>1]])['end-winter-2025']), 'completed winter');
checkAlert(!isset(eventsAt('2026-01-02',['done'=>['win2'=>1]])['event-winter-2025']), 'winter start after completion');
$transfer = ['study'=>['transfer'=>['mate'=>'2026-03-08','hold'=>'2026-03-01','take'=>'2026-03-09']]];
checkAlert(array_keys(eventsAt('2026-03-08',$transfer)) === ['transfer-mate'], 'only recent evidence');
checkAlert(!eventsAt('2026-03-08',['cnt'=>['tac'=>100]]), 'volume alone is not ability');
$end = ['end','winter',0];
$progress = ['goal','mate',0];
checkAlert(Plan::priority($end,[]) > Plan::priority($progress,[]), 'progress before untouched event');
checkAlert(Plan::priority($end,['done'=>['win1'=>1]]) < Plan::priority($progress,[]), 'last chance if started');
checkAlert(Plan::priority(['pause','',0],[]) < Plan::priority(['event','bett',0],[]), 'return before event');
echo "PASS journey alerts\n";
