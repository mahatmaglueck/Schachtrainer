/* Endspiele: Leitfrage, Lösungsweg mit laufendem Schritt, drei Tipps, Rückmeldung bei verschenktem Ziel, wechselnde Stellungen. Mit echtem Stockfish. */
const assert=require('node:assert/strict'),path=require('node:path')
const {tippe,server,seed}=require('./browser-fixture.cjs')
// Stellung und erwarteter Schritt (0 bis 2, null ohne Aussage)
const STEPS=[
 ['kqk','8/8/8/4k3/8/8/8/4K2Q w',0],['kqk','4k3/1Q6/8/8/8/8/8/4K3 w',1],['kqk','7k/8/5K2/6Q1/8/8/8/8 w',2],
 ['krk','8/8/8/4k3/8/8/8/R3K3 w',0],['krk','8/8/8/4k3/R7/8/8/4K3 w',1],['krk','8/8/4k3/R7/4K3/8/8/8 w',2],['krk','8/8/8/4k3/3R4/8/8/K7 w',0],
 ['krrk','8/8/3k4/8/8/8/8/R3K2R w',0],['krrk','8/8/3k4/7R/8/8/8/R3K3 w',1],['krrk','8/8/3k4/2R4R/8/8/8/4K3 w',2],
 ['kpk','8/8/4k3/8/8/4P3/4K3/8 w',0],['kpk','8/8/4k3/8/4K3/8/4P3/8 w',1],['kpk','4k3/8/4K3/4P3/8/8/8/8 w',2],['kpk','4k3/8/4P3/4K3/8/8/8/8 w',2],
 ['kpkd','4k3/8/8/4P3/3K4/8/8/8 b',0],['kpkd','8/2k5/2P5/2K5/8/8/8/8 b',1],['kpkd','4k3/8/8/4K3/4P3/8/8/8 b',2],
 ['lucena','1K1k4/1P6/8/8/8/8/r7/2R5 w',0],['lucena','1K6/1P2k3/8/8/8/8/r7/3R4 w',1],['lucena','1K6/1P2k3/8/8/3R4/8/r7/8 w',2],['lucena','1K6/1P2k3/8/8/8/8/8/3R4 w',null],
 ['philidor','4k3/8/8/4PK2/8/8/r7/7R b',0],['philidor','4k3/8/r7/4PK2/8/8/8/7R b',1],['philidor','4k3/8/r3P3/5K2/8/8/8/7R b',2],
 ['zwei','8/p7/8/5k2/P7/5K2/1P6/8 b',0],['zwei','8/8/8/p4k2/P7/6K1/1P6/8 b',1],['zwei','8/8/8/5k2/pP6/6K1/8/8 b',2],
 ['ecke','8/4k3/8/5K2/8/3B4/7P/8 b',0],['ecke','6k1/8/6K1/8/8/3B4/7P/8 b',1],['ecke','7k/7P/6K1/8/8/3B4/8/8 b',2],
 ['lauf','8/p5kp/8/1P6/8/1K6/P7/8 w',0],['lauf','8/p5k1/8/PP6/7p/1K6/8/8 w',1],['lauf','8/6k1/Pp6/8/7p/1K6/8/8 w',2],
 ['bruch','8/ppp4k/8/PPP5/8/8/8/7K w',0],['bruch','8/1pp4k/1p6/P1P5/8/8/8/7K w',1],['bruch','8/2p4k/Ppp5/8/8/8/8/7K w',2],
 ['fern','4k3/8/8/1p5p/1P5P/8/8/4K3 w',0],['fern','8/8/4k3/1p5p/1P2K2P/8/8/8 w',1],['fern','8/8/8/1p2K1kp/1P5P/8/8/8 w',2],
 ['tempo','6k1/7p/7K/7P/8/8/6P1/8 w',0],['tempo','7k/7p/7K/7P/8/6P1/8/8 w',1],['tempo','7k/7p/6PK/7P/8/8/8/8 w',2],
 ['halt','3K4/6k1/5p2/8/4P1P1/8/8/8 b',0],['halt','8/6k1/4Kp2/8/4P1P1/8/8/8 b',1],['halt','8/6k1/4K3/6p1/6P1/8/8/8 b',2]]
module.exports=async function endgames(browser,out){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2},pro:true,stgV:1,stg:99,elo:1400,eloN:14}})
 const runs=[[320,568,'light','de'],[390,844,'dark','de'],[1280,800,'light','de'],[390,844,'light','ru']].filter(r=>!process.env.NUR||r[0]===+process.env.NUR)
 await Promise.all(runs.map(r=>one(browser,out,...r)))
 console.log('PASS: Endspiele mit Schritten, Tipps, Rückmeldung und wechselnden Stellungen, drei Breiten und Russisch')
}
async function one(browser,out,width,height,theme,lang){
 const de=lang==='de',at=lang+' '+width,p=await browser.newPage({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE'}),errors=[]
 p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.stack||e.message))
 const shot=n=>out&&p.screenshot({path:path.join(out,`endspiel-${n}-${lang}-${width}-${theme}.jpg`),quality:84})
 const say=()=>p.locator('#otext [data-say]').innerText(),T=(k,x)=>p.evaluate(([k,x])=>T(k,x),[k,x]),idle=()=>p.waitForFunction(()=>EG.state!=='think')
 const go=(id,v=0,fen)=>p.evaluate(([id,v,fen])=>{EG.i=ENDG.findIndex(e=>e.id===id);endStart(v);if(fen){EG.g=new Chess(fen+' - - 0 1');draw()}},[id,v,fen])
 const move=async u=>{await p.evaluate(u=>{tap(u.slice(0,2));tap(u.slice(2,4))},u);await idle()}
 const hint=async()=>{await p.locator('#prepa').click();await idle()}
 const fits=async()=>{assert.doesNotMatch(await p.locator('main').innerText(),/\bend\.[a-z]|\{\w\}|undefined/,at);assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,'Passt bei '+at)}
 try{
  await p.addInitScript(l=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus'}))localStorage.setItem('ot-'+k,v)},lang)
  await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(de?'':'?lang='+lang));await p.locator('#tdLos').waitFor();await p.evaluate(()=>setView('endspiel'))
  // 1 · Die App erkennt, welcher Schritt dran ist
  assert.deepEqual(await p.evaluate(l=>l.map(([id,f])=>endStep(id,new Chess(f+' - - 0 1'))),STEPS),STEPS.map(x=>x[2]))
  // 2 · Je Endspiel vier verschiedene, regelgerechte Stellungen derselben Farbe
  assert.deepEqual(await p.evaluate(()=>ENDG.filter(e=>{const l=endList(e);return l.length!==4||new Set(l).size!==4||l.some(f=>{const g=new Chess(f);return g.fen()!==f||g.game_over()||g.turn()!==(e.goal==='draw'?'b':'w')||endStep(e.id,g)==null})}).map(e=>e.id)),[])
  // 3 · Zuerst nur die Frage, der Weg bleibt zu und verrät nichts. Kopf in der Sprache des Nutzers.
  const alle=await p.evaluate(()=>ENDG.map(e=>e.id));assert.equal(alle.length,14);for(const id of alle){
   await go(id);assert.equal(await say(),await T('end.'+id+'.q'));assert.equal(await p.locator('.endWay').count(),0,'Der Weg steckt im runden Knopf');assert.equal(await p.evaluate(()=>(endWay(ENDG[EG.i]).match(/aria-current/g)||[]).length),1);await fits()
   if(!de)assert.doesNotMatch(await p.locator('#bdTitle').innerText(),/Dame|König|Turm|Bauer|Zug|Stellung/)
  }
  // 4 · Drei Tipps: Schritt (zählt nicht als Hilfe), Figur, Zug. Danach bringt der Zug den nächsten Schritt.
  await go('lucena');await tippe(p.locator('#krSeite [data-kr=weg]'));await p.locator('#bdTool .endWay li').first().waitFor();const dran=()=>p.evaluate(()=>[...document.querySelectorAll('#bdTool .endWay li')].findIndex(e=>e.hasAttribute('aria-current')));assert.equal(await dran(),0);await shot('weg')
  await hint();assert.equal(await say(),await T('end.lucena.1'));assert.deepEqual(await p.evaluate(()=>[EG.hinted,hintSq,EG.arrow]),[false,null,null]);assert.ok(await p.locator('#bdTool .endWay li').first().isVisible(),'Der Weg bleibt offen')
  await hint();assert.deepEqual(await p.evaluate(()=>[EG.hinted,hintSq,EG.arrow]),[true,'c1',null]);await hint();assert.equal(await p.evaluate(()=>EG.arrow),'c1d1');assert.match(await say(),de?/Td1\+ passt zum Plan/:/Лd1\+/);await shot('tipp')
  await move('c1d1');assert.equal(await p.evaluate(()=>[EG.state,EG.tip,endStep('lucena',EG.g)].join()),'try,0,1');assert.equal(await dran(),1,'Der Weg zeigt den nächsten Schritt');await tippe(p.locator('#krSeite [data-kr=weg]'));assert.equal(await p.locator('.endWay').count(),0);await fits()
  // 5 · Verschenkt: sofort gesagt, mit dem passenden Schritt. Zurücknehmen stellt die Stellung wieder her, gelöst gilt dann als „mit Hilfe“.
  for(const [id,bad,good,key] of [['kpk','e6d5','e6d6','end.misswin'],['kpkd','e8d7','e8e7','end.missdraw']]){
   await go(id);const fen=await p.evaluate(()=>EG.g.fen());await move(bad);assert.equal(await p.evaluate(()=>EG.state),'miss',id)
   const m=await p.evaluate(()=>de(EG.g.history().at(-1)));assert.ok((await say()).startsWith(await T(key,{m})),await say());assert.ok((await say()).endsWith(await T('end.'+id+'.3')))
   assert.equal(await p.locator('main .pri:visible').count(),1);await fits();// Ganz lesbar: nichts gekürzt, keine leeren Absätze, das Urteil in voller Farbe
   assert.deepEqual(await p.evaluate(()=>{const b=document.querySelector('#otext .cobub');return[b.querySelectorAll('.comore,.clamp').length,[...b.querySelectorAll('p')].filter(x=>!x.textContent.trim()).length,getComputedStyle(b.querySelector('[data-say] strong')).color===getComputedStyle(document.body).color]}),[0,0,true]);if(id==='kpk')await shot('verschenkt')
   await p.locator('#prepa').click();assert.deepEqual(await p.evaluate(()=>[EG.g.fen(),EG.state,EG.hinted,EG.plies]),[fen,'try',true,0]);await move(good);assert.equal(await p.evaluate(()=>EG.state),'try',id+' richtig')
  }
  // Patt lässt sich ebenfalls zurücknehmen
  await go('kqk',0,'7k/8/8/5QK1/8/8/8/8 w');await move('f5f7');assert.deepEqual(await p.evaluate(()=>[EG.state,endCanBack()]),['lost',true]);await p.locator('#prepa').click();assert.equal(await p.evaluate(()=>EG.state),'try')
  // 6 · Gelöst: nächste Stellung statt derselben. Neu starten bleibt bei derselben. Das Ergebnis merkt sich beides.
  await p.evaluate(()=>ls.set('ot-endg','{}'));await go('kqk',0,'7k/8/5K2/6Q1/8/8/8/8 w');await move('g5g7');assert.equal(await p.evaluate(()=>EG.state),'win');assert.deepEqual(await p.evaluate(()=>{const r=egRes().kqk;return[r.help,r.n,r.v,r.day===hjToday()]}),[false,1,1,true])
  assert.equal(await p.locator('#prepb').innerText(),await T('end.next'));assert.equal(await p.locator('#prepa').isVisible(),false);await fits();await p.locator('#prepb').click()
  assert.equal(await p.evaluate(()=>EG.g.fen()===endList(ENDG[EG.i])[1]),true);await p.locator('#prepb').click();assert.equal(await p.evaluate(()=>EG.v),1)
  await p.evaluate(()=>{setView('training');setView('endspiel')});assert.equal(await p.evaluate(()=>EG.v),1,'Beim nächsten Mal die andere Stellung');assert.equal(await p.evaluate(()=>{ls.set('ot-endg',JSON.stringify({kqk:{help:false,v:3}}));endStart();const a=EG.v;ls.set('ot-endg',JSON.stringify({kqk:{help:false}}));endStart();return a+','+EG.v}),'3,0')
  // Führt der beste Zug in eine Stellung zurück, die schon da war, nennt der Tipp einen anderen, der den Gewinn behält
  await go('lucena');assert.deepEqual(await p.evaluate(async()=>{
   const g=EG.g,first=(await endPlanMove('lucena',g,'promote','w')).u,old=endSeen,h=new Chess(g.fen());mvUci(h,first);endSeen=()=>new Set([endPlace(h)])
   try{const u=(await endPlanMove('lucena',g,'promote','w')).u,k=new Chess(g.fen());mvUci(k,u);return[first,u!==first,endSpoiled('promote','w',await evalPos(k.fen(),400))]}finally{endSeen=old}}),['c1d1',true,false])
  await p.evaluate(()=>{const g=new Chess(ENDG[1].fen);for(const m of ['Ra4','Kd5','Ra1','Ke5'])g.move(m);window.__seen=[endSeen(g).size,endSeen(g).has(endPlace(g))]});assert.deepEqual(await p.evaluate(()=>window.__seen),[4,true],'Zugwiederholung erkannt')
  // 7 · Ausgerechnet statt geschätzt: Auch wenn Stockfish nichts taugt, führen die Tipps in allen Stellungen ins Ziel, und das Urteil stimmt.
  if(!process.env.NUR&&width===390||process.env.NUR){
   await p.evaluate(()=>{window.real=evalPos;window.asked=0;evalPos=async fen=>{asked++;const m=new Chess(fen).moves({verbose:true}),x=m[Math.floor(Math.random()*m.length)];return{src:'Stockfish',cp:0,mate:null,best:x&&x.from+x.to+(x.promotion||'')}}})
   const play=(id,v)=>p.evaluate(async([id,v])=>{EG.i=ENDG.findIndex(e=>e.id===id);endStart(v);const e=ENDG[EG.i];window.detour=0
    while(EG.state==='try'){const h=await endPlanMove(e.id,EG.g,e.goal,EG.my,EG.top),f=EG.g.fen(),now=etLook(f)?.n;if(now>1){const g=new Chess(f);mvUci(g,h.u);detour=Math.max(detour,(etLook(g.fen())?.n??99)+1-now)}tap(h.u.slice(0,2));tap(h.u.slice(2,4));document.querySelector('#lessonPromotion [data-promote='+(h.u[4]||'q')+']')?.click();while(EG.state==='think')await new Promise(r=>setTimeout(r,10))}
    return EG.state},[id,v])
   for(const id of de?['kpk','krrk','kpkd']:['kpk','kqk','krk'])for(let v=0;v<4;v++){const before=await p.evaluate(()=>asked);assert.equal(await play(id,v),'win',id+' '+v+' bei '+at);assert.ok(await p.evaluate(()=>detour)<=1,'Höchstens ein Zug Umweg: '+id+' '+v);if(id!=='kpkd')assert.equal(await p.evaluate(()=>asked),before,'Ohne Stockfish: '+id)}
   await go('kpk');await move('e6d5');assert.equal(await p.evaluate(()=>EG.state),'miss');await go('kpk');await move('e6d6');assert.equal(await p.evaluate(()=>EG.state),'try','Ein guter Zug gilt nie als verschenkt')
   await go('kpkd');await move('e8d7');assert.equal(await p.evaluate(()=>EG.state),'miss');await go('kpkd');await move('e8e7');assert.equal(await p.evaluate(()=>EG.state),'try')
   // Der Gegner wehrt sich so lange wie möglich.
   assert.deepEqual(await p.evaluate(()=>['8/8/8/4k3/8/8/8/Q3K3','8/8/3k4/8/8/8/R7/4K3','8/8/4k3/8/4K3/4P3/8/8','3k4/R7/8/8/8/8/8/4K2R'].filter(b=>{const f=b+' b - - 0 1',n=u=>{const g=new Chess(f);mvUci(g,u);return etLook(g.fen())?.n??-1},all=new Chess(f).moves({verbose:true}).map(m=>n(m.from+m.to)),u=endDefend(f);return all.length<2||!u||n(u)!==Math.max(...all)})),[])
   assert.ok(await p.evaluate(()=>{const f='8/8/8/4k3/8/8/8/Q3K3 b - - 0 1',all=new Chess(f).moves({verbose:true}).map(m=>{const g=new Chess(f);g.move(m);return etLook(g.fen()).n});return new Set(all).size>1}),'Es gibt bessere und schlechtere Züge')
   // Wandelt der Gegner um, aber die neue Dame hängt, ist nichts verloren: schlagen und Remis.
   await go('kpkd',0,'8/3kP3/8/8/8/8/8/K7 b');await p.evaluate(()=>{evalPos=async()=>({src:'Stockfish',cp:0,mate:null,best:'e7e8q'});etOld=etLook;etLook=()=>null});await move('d7c7');await p.evaluate(()=>{etLook=etOld});assert.equal(await p.evaluate(()=>EG.state),'lost','Von c7 aus ist die Dame nicht zu schlagen')
   await go('kpkd',0,'8/5kP1/8/8/8/8/8/K7 b');await p.evaluate(()=>{evalPos=async()=>({src:'Stockfish',cp:0,mate:null,best:'g7g8q'});etOld=etLook;etLook=()=>null});await move('f7f6');await p.evaluate(()=>{etLook=etOld});assert.equal(await p.evaluate(()=>EG.state),'lost')
   await go('kpkd',0,'8/6P1/6k1/8/8/8/8/K7 b');await p.evaluate(()=>{etOld=etLook;etLook=()=>null});await move('g6h7');await p.evaluate(()=>{etLook=etOld});assert.equal(await p.evaluate(()=>EG.state),'try','Die Dame auf g8 hängt');await move('h7g8');assert.equal(await p.evaluate(()=>EG.state),'win')
   // Setzt die Dame patt, nennt der Tipp den Turm.
   await go('kpk',0,'8/k1P5/8/K7/8/8/8/8 w');assert.equal(await p.evaluate(async()=>{const e=ENDG[EG.i];return(await endPlanMove(e.id,EG.g,e.goal,EG.my,EG.top)).u}),'c7c8r')
   await p.evaluate(()=>{evalPos=real})
  }
  assert.deepEqual(errors,[],at)
 }catch(e){e.message=at+': '+e.message;await shot('fehler');throw e}finally{await p.close()}
}
