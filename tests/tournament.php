<?php
declare(strict_types=1);
use OCA\Schachtrainer\Service\Tournament;

require __DIR__.'/../lib/Service/Tournament.php';

$s=Tournament::fresh();
$service=new Tournament();
$now=(int)floor(microtime(true)*1000);
function check(bool $value): void {
    if (!$value) {
        throw new RuntimeException('Turniertest fehlgeschlagen');
    }
}
function callTour(string $op, array $in=[], ?string $token=null, int $expect=200): array {
    global $service,$s,$now;
    $before=$s;
    try {
        $response=$service->handle($s,$token===null,$in+['op'=>$op,'v'=>$s['v'],'token'=>$token],$now);
        check($expect===200);
        return $response;
    } catch (DomainException $e) {
        check($expect===$e->getCode());
        $s=$before;
        return [];
    }
}

callTour('sync',[],'',403);
$invite=callTour('invite')['state']['join'];
$tv=callTour('tv')['state']['tv'];
check(callTour('sync',[],$tv)['state']['join']===$invite);
$a=callTour('join',['name'=>'Anna'],$invite);
check(!isset($a['state']['join'])&&!isset($a['state']['tickets'])&&!isset($a['state']['tv']));
callTour('join',['name'=>'anna'],$invite,409);
$b=callTour('join',['name'=>'Ben'],$invite);
$c=callTour('join',['name'=>'Chris'],$invite);
callTour('end',[],$tv,403);
callTour('draw',[],$a['ticket'],403);
callTour('draw',['pairs'=>[['w'=>1,'b'=>1]]],null,400);
callTour('draw',['pairs'=>[['w'=>1,'b'=>2],['w'=>3]]]);
$key=['gid'=>$s['rounds'][0][0]['gid']];
callTour('clock',$key,$tv,403);
callTour('clock',$key,$c['ticket'],403);
callTour('report',$key+['r'=>'1'],$c['ticket'],403);
callTour('clock',$key+['cv'=>0,'action'=>'reset','preset'=>'3+2'],$a['ticket']);
callTour('clock',$key+['cv'=>1,'action'=>'start'],$b['ticket']);
$now+=1400;
$tap=$key+['cv'=>2,'action'=>'tap','side'=>'w'];
$clock=callTour('clock',$tap,$a['ticket'])['clock'];
check($clock['w']===180600 && $clock['turn']==='b');
callTour('clock',$tap,$b['ticket'],409);
$now+=1000;
callTour('clock',$key+['action'=>'pause','cv'=>3]);
$now+=5000;
check(callTour('clock',$key)['clock']['b']===179000);
callTour('clock',$key+['action'=>'start','cv'=>4]);
$now+=180000;
check(callTour('clock',$key)['clock']['fallen']==='b' && $s['rounds'][0][0]['r']===null);
callTour('report',$key+['r'=>'1'],$a['ticket']);
callTour('report',$key+['r'=>'0'],$b['ticket']);
check(count($s['rounds'][0][0]['p'])===2);
callTour('result',$key+['r'=>'1'],$a['ticket'],403);
callTour('result',$key+['r'=>'1','v'=>0],null,409);
callTour('result',$key+['r'=>'1']);
callTour('clock',$key,$a['ticket'],410);
callTour('away',['id'=>1],$a['ticket'],403);
callTour('away',['id'=>1],$tv,403);
callTour('away',['id'=>999],null,400);
callTour('away',['id'=>1,'away'=>'false'],null,400);
$prior=$s['rounds'];
callTour('away',['id'=>1,'away'=>true]);
check(callTour('sync',[],$a['ticket'])['state']['players'][0]['away']);
callTour('draw',['pairs'=>[['w'=>1,'b'=>2]]],null,400);
callTour('draw',['pairs'=>[['w'=>2,'b'=>3]]]);
check($s['rounds'][0]===$prior[0]);
callTour('away',['id'=>1,'away'=>false]);
check(!$s['players'][0]['away'] && count($s['rounds'][1])===1);
callTour('result',['gid'=>$s['rounds'][1][0]['gid'],'r'=>'h']);
callTour('draw',['pairs'=>[['w'=>1,'b'=>3],['w'=>2]]]);
callTour('stop');
callTour('join',['name'=>'D'],$invite,403);
check(callTour('sync',[],$a['ticket'])['pid']===1);
callTour('tv');
callTour('sync',[],$tv,403);
callTour('end');
callTour('sync',[],$a['ticket'],403);
check(!$s['players'] && !$s['rounds']);
echo "OK: Gastzugang, TV, Paarungen, Uhr, Meldungen, Widerruf\n";
