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
// 1.83.0: Ein bekannter Name kommt nicht über den allgemeinen Spieler-QR zurück (nur persönlicher QR).
callTour('join',['name'=>' anna '],$invite,409);
check(count($s['players'])===1);
callTour('join',['name'=>'Elo','elo'=>50],$invite,400);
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

// 1.83.0: Einstellungen, Bearbeiten, Entfernen, Sammelbestätigung, Siegerehrung, Partie des Abends
$s=Tournament::fresh();$now=(int)floor(microtime(true)*1000);
$invite=callTour('invite')['state']['join'];
$p1=callTour('join',['name'=>'Anna','elo'=>1600],$invite);
$p2=callTour('join',['name'=>'Ben'],$invite);
$p3=callTour('join',['name'=>'Cleo','elo'=>900],$invite);
$p4=callTour('join',['name'=>'Dana'],$invite);
check($s['players'][1]['elo']===null);
check($s['tickets'][hash('sha256',$p1['ticket'])]['exp']===$now+48*3600*1000);
callTour('settings',['k'=>40,'start'=>1000,'scoring'=>'classic','title'=>' Familienabend ']);
check($s['k']===40 && $s['start']===1000 && $s['scoring']==='classic' && $s['title']==='Familienabend' && $s['mode']==='fair');
callTour('settings',['k'=>5],null,400);
callTour('settings',['scoring'=>'mut'],null,400);
callTour('settings',['title'=>str_repeat('x',61)],null,400);
callTour('settings',['k'=>32],$p1['ticket'],403);
callTour('edit',['id'=>2,'name'=>'Benno','elo'=>1300]);
check($s['players'][1]['name']==='Benno' && $s['players'][1]['elo']===1300);
callTour('edit',['id'=>2,'name'=>'anna'],null,409);
callTour('edit',['id'=>2,'elo'=>null]);
check($s['players'][1]['elo']===null);
callTour('edit',['id'=>2,'name'=>'X'],$p2['ticket'],403);
callTour('draw',['pairs'=>[['w'=>1,'b'=>2],['w'=>3,'b'=>4]]]);
callTour('settings',['mode'=>'swiss'],null,400);
callTour('remove',['id'=>1],null,409);
$g0=$s['rounds'][0][0]['gid'];$g1=$s['rounds'][0][1]['gid'];
callTour('report',['gid'=>$g0,'r'=>'1'],$p1['ticket']);
callTour('report',['gid'=>$g0,'r'=>'1'],$p2['ticket']);
callTour('report',['gid'=>$g1,'r'=>'h'],$p3['ticket']);
callTour('report',['gid'=>$g1,'r'=>'0'],$p4['ticket']);
callTour('finish',['on'=>true],null,400);
callTour('confirmAll',[],$p1['ticket'],403);
callTour('confirmAll');
check($s['rounds'][0][0]['r']==='1' && $s['rounds'][0][0]['p']===[] && $s['rounds'][0][1]['r']===null);
callTour('vote',['key'=>'0-1'],$p1['ticket'],409);
callTour('result',['gid'=>$g1,'r'=>'h']);
callTour('finish',['on'=>'ja'],null,400);
callTour('finish',['on'=>true],$p1['ticket'],403);
callTour('finish',['on'=>true]);
callTour('draw',['pairs'=>[['w'=>1,'b'=>3],['w'=>2,'b'=>4]]],null,409);
callTour('undo',[],null,409);
callTour('vote',['key'=>'0-0'],$p1['ticket'],400);
callTour('vote',['key'=>'0-9'],$p1['ticket'],400);
$tv2=callTour('tv')['state']['tv'];callTour('vote',['key'=>'0-1'],$tv2,403);callTour('vote',['key'=>'0-1'],null,403);
$v=callTour('vote',['key'=>'0-1'],$p1['ticket']);
check($v['state']['myVote']==='0-1' && $v['state']['tally']===['0-1'=>1] && !isset($v['state']['votes']));
callTour('vote',['key'=>'0-1'],$p2['ticket']);
$view=callTour('sync',[],$p3['ticket'])['state'];
check($view['tally']===['0-1'=>2] && $view['voters']===2 && $view['myVote']===null);
callTour('vote',['key'=>null],$p2['ticket']);
check(callTour('sync')['state']['tally']===['0-1'=>1] && !array_key_exists('myVote',callTour('sync')['state']));
callTour('finish',['on'=>false]);
$p5=callTour('join',['name'=>'Emil'],$invite);
callTour('remove',['id'=>5]);
check(count($s['players'])===4);
callTour('sync',[],$p5['ticket'],403);
callTour('remove',['id'=>99],null,400);
// 1.83.0: Persönlicher QR-Login, Rauswerfen, Startzeit
$s=Tournament::fresh();$now=(int)floor(microtime(true)*1000);
$invite=callTour('invite')['state']['join'];
$q1=callTour('join',['name'=>'Anna'],$invite);
$q2=callTour('join',['name'=>'Ben'],$invite);
check(callTour('sync')['state']['online']===[1,2] && !isset(callTour('sync',[],$q1['ticket'])['state']['online']));
callTour('join',['name'=>'ANNA'],$invite,409);
check(callTour('join',['name'=>'ANNA'],$invite,409)===[]);
callTour('login',['id'=>1],$q1['ticket'],403);
callTour('login',['id'=>9],null,400);
$code=callTour('login',['id'=>1])['code'];
check(strlen($code)===48 && !isset($s['logins'][$code]) && !isset(callTour('sync')['state']['logins']) && !array_key_exists('code',callTour('sync')));
callTour('sync',[],$q1['ticket'],403);
$back=callTour('relogin',[],$code);
check($back['pid']===1 && $back['role']==='player' && strlen($back['ticket'])===48 && !$s['players'][0]['away']);
callTour('relogin',[],$code,403);
$code2=callTour('login',['id'=>1])['code'];
$code3=callTour('login',['id'=>1])['code'];
callTour('relogin',[],$code2,403);
callTour('sync',[],$back['ticket'],403);
$now+=24*3600*1000+1;
callTour('relogin',[],$code3,403);
$code4=callTour('login',['id'=>1])['code'];
callTour('relogin',[],$code4);
callTour('kick',['id'=>2],$q1['ticket'],403);
callTour('kick',['id'=>2]);
check($s['players'][1]['away']===true);
callTour('sync',[],$q2['ticket'],403);
callTour('join',['name'=>'Ben'],$invite,403); // Anmeldung inzwischen abgelaufen
$code5=callTour('login',['id'=>2])['code'];
callTour('kick',['id'=>2]);
callTour('relogin',[],$code5,403);
check($s['started']===0);
callTour('draw',['pairs'=>[['w'=>1,'b'=>2]]],null,400);
callTour('away',['id'=>2,'away'=>false]);
callTour('draw',['pairs'=>[['w'=>1,'b'=>2]]]);
$started=$s['started'];check($started===$now);
callTour('result',['gid'=>$s['rounds'][0][0]['gid'],'r'=>'1']);
$now+=5000;callTour('draw',['pairs'=>[['w'=>2,'b'=>1]]]);
check($s['started']===$started);
$s['started']=0;callTour('sync');check($s['started']===$now);
// Ältere gespeicherte Turniere ohne neue Felder laufen weiter.
$s=['players'=>[],'rounds'=>[],'mode'=>'fair','boards'=>0,'total'=>5,'start'=>1200,'k'=>32,'next'=>1,'v'=>0,'join'=>'','expires'=>0,'tv'=>'','tickets'=>[],'clocks'=>[]];
$old=callTour('sync');
check($old['state']['scoring']==='bonus' && $old['state']['finished']===false && $old['state']['tally']===[]);
echo "OK: Gastzugang, TV, Paarungen, Uhr, Meldungen, Widerruf, persönlicher QR-Login, Rauswerfen, Startzeit, Einstellungen, Bearbeiten, Sammelbestätigung, Siegerehrung, Abstimmung\n";
