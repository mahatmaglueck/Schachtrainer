<?php
declare(strict_types=1);

use OCA\Schachtrainer\Service\Broadcast;
require __DIR__.'/../lib/Service/PgnPosition.php';
require __DIR__.'/../lib/Service/MatchRules.php';
require __DIR__.'/../lib/Service/Broadcast.php';
function check(bool $ok): void {
	if (!$ok) throw new RuntimeException('Broadcast test failed');
}
function denied(callable $run): void {
	try { $run(); } catch (DomainException $e) { return; }
	throw new RuntimeException('Should have been denied');
}
$m = ['status'=>'active','draw_side'=>'-','updated'=>time()];
$offered = Broadcast::change($m,'w',['action'=>'offer']) + $m;
denied(fn()=>Broadcast::change($offered,'w',['action'=>'accept']));
check(Broadcast::change($offered,'b',['action'=>'accept'])['result']==='1/2-1/2');
check(Broadcast::change($offered,'b',['action'=>'decline'])['draw_side']==='-');
$pending = Broadcast::change($m,'w',['action'=>'propose','scope'=>'public','delay'=>true]) + $m;
check(!Broadcast::permits(Broadcast::summary($pending),'','',[]));
denied(fn()=>Broadcast::change($pending,'w',['action'=>'approve']));
$live = Broadcast::change($pending,'b',['action'=>'approve']) + $pending;
$v = Broadcast::summary($live);
$token = $v['token'];
check(Broadcast::permits($v,$token,'',[]) && !Broadcast::permits($v,'wrong','a',[]));
$v['scope']='cloud';
check(!Broadcast::permits($v,$token,'',[]) && Broadcast::permits($v,$token,'a',[]));
$v['scope']='user';$v['target']='b';
check(!Broadcast::permits($v,$token,'a',[]) && Broadcast::permits($v,$token,'b',[]));
$v['scope']='group';
check(!Broadcast::permits($v,$token,'a',[]) && Broadcast::permits($v,$token,'a',['b']));
$s=Broadcast::snapshot($live+['notes'=>'private','fen'=>'secret'],['e2e4','e7e5','g1f3'],'White','Black');
check($s['moves']===['e2e4'] && array_keys($s)===['white','black','start','moves','result','delay'] && $s['start']==='');
// Schach960: Wer zusieht, bekommt die Aufstellung dazu.
check(Broadcast::snapshot($live+['neun'=>0],[],'White','Black')['start']==='bbqnnrkr/pppppppp/8/8/8/8/PPPPPPPP/BBQNNRKR w KQkq - 0 1' && Broadcast::snapshot($live+['neun'=>'518'],[],'White','Black')['start']==='');
$revoked=Broadcast::change($live,'b',['action'=>'revoke'])+$live;
check(!Broadcast::permits(Broadcast::summary($revoked),$token,'a',[]));
echo "PASS match tools\n";
