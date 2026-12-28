/* Reise: Nach drei ernsthaften Partien ohne Sieg öffnet sich ein Lernweg. Dazu die Trainerprüfung im Duell mit Gustav. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
const HERO={xp:500,done:{dorf1:1,dorf2:2,dorf3:3,dorf4:4,bru1:5},pro:true,stgV:1,stg:99,elo:800,eloN:14,title:'Wanderer'}
module.exports=async function second(browser,out){
 seed({state:{lm:{},endg:{}},hero:HERO})
 const runs=[[320,568,'light','de'],[390,844,'dark','de'],[1280,800,'light','de'],[390,844,'light','ru']].filter(r=>!process.env.NUR||r[0]===+process.env.NUR)
 await Promise.all((await Promise.all(runs.map(r=>one(browser,out,...r)))).map(f=>f()))
 console.log('PASS: Zweiter Weg an starken Gegnern vorbei und stufengerechte Prüfung, drei Breiten und Russisch')
}
async function one(browser,out,width,height,theme,lang){
 const de=lang==='de',at=lang+' '+width,p=await browser.newPage({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE'}),errors=[]
 p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.stack||e.message))
 const shot=n=>out&&p.screenshot({path:path.join(out,`zweiterweg-${n}-${lang}-${width}-${theme}.jpg`),quality:84})
 const fits=async()=>{assert.doesNotMatch(await p.locator('main').innerText(),/\b(way|exam|learn|lp)\.[a-z]|\{\w\}|undefined/,at);assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,'Passt bei '+at)}
 // Eine Partie gegen Ben mit n eigenen Zügen, dann das Ergebnis aus Sicht des Spielers
 const game=(n,res)=>p.evaluate(([n,res])=>{const s=hjStep('bru2');HJ.s.duel={k:'bru2',bot:'ben'};const g=new Chess(),dance=['Nf3','Nf6','Ng1','Ng8'];for(let i=0;i<2*n;i++)g.move(dance[i%4]);const o=[view,SP.c,game,side,PG.over];view='spiel';SP.c='ben';game=g;side='w';PG.over={res};try{hjEnd()}finally{[view,SP.c,game,side,PG.over]=o}return[HJ.s.tries?.bru2||0,!!HJ.s.done.bru2,$('hjtoast')?.innerText||'']},[n,res])
 const chapter=()=>p.evaluate(()=>{$('hjtoast')?.classList.remove('on');hjStory('bruecke')})
 const solve=how=>p.evaluate(async how=>{
  if(how==='tipp')TC.hinted=true;if(how==='gezeigt'){TC.state='try';await tacDone(false,0);return}
  while(TC.state==='try'){if(!TC.busy){const u=TC.sol[TC.step];tacTap(u.slice(0,2));tacTap(u.slice(2,4));document.querySelector('#lessonPromotion [data-promote=q]')?.click()}await new Promise(r=>setTimeout(r,30))}},how)
 const round=async hows=>{for(const [i,h] of hows.entries()){await p.waitForFunction(()=>TC.p?.lp?.free&&TC.state==='try'&&!TC.busy);await solve(h);await p.waitForFunction(()=>TC.done);await p.evaluate(()=>tacB())}}
 await p.addInitScript(l=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus'}))localStorage.setItem('ot-'+k,v)},lang)
 await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(de?'':'?lang='+lang));await p.locator('#tdLos').waitFor()
 return async()=>{try{
  // 1 · Schnell aufgegebene Partien zählen nicht. Remis und Niederlage ohne Sieg zählen, beim dritten Mal kommt der Hinweis.
  assert.deepEqual((await game(6,'0-1')).slice(0,2),[0,false]);assert.deepEqual((await game(12,'0-1')).slice(0,2),[1,false]);assert.deepEqual((await game(12,'1/2-1/2')).slice(0,2),[2,false])
  await chapter();assert.equal(await p.locator('[data-way]').count(),0,'Vor dem dritten Versuch kein Umweg');assert.ok(await p.locator('[data-hjduel=bru2]').isVisible())
  const third=await game(12,'0-1');assert.equal(third[0],3);if(de)assert.match(third[2],/Ben ist gerade noch zu stark\. In der Reise gibt es jetzt einen zweiten Weg/)
  await chapter();assert.ok(await p.locator('[data-way=bru2]').isVisible()&&await p.locator('[data-hjduel=bru2]').isVisible(),'Beide Wege stehen da');assert.equal(await p.locator('#hview .btn.pri:visible').count(),1)
  if(de)assert.match(await p.locator('#wayHint').innerText(),/in 5 Aufgaben[\s\S]*wie Ben spielt[\s\S]*4 davon allein/);await fits();await p.locator('[data-way]').scrollIntoViewIfNeeded();await shot('kapitel')
  // 2 · Fünf Aufgaben zu Bens Spiel, nah an der eigenen Stärke. Der Pfeil führt ins Kapitel zurück.
  await p.locator('[data-way]').click();await p.waitForFunction(()=>TC.p?.lp?.free&&TC.state==='try')
  const cards=await p.evaluate(()=>lpFreeRound.cards.map(c=>[c.id,LP_DECK[c.id].find(r=>r[0]===c.key)[3]]));assert.equal(cards.length,5);assert.ok(cards.every(c=>[8,13,21].includes(c[0]))&&new Set(cards.map(c=>c[0])).size===3);assert.ok(cards.every(c=>Math.abs(c[1]-800)<=350),'Nah an 800: '+cards.map(c=>c[1]))
  await fits();await shot('aufgabe');await p.locator('#trainingBack').click();await p.waitForFunction(()=>view==='held'&&HJ.open==='bruecke');assert.equal(await p.evaluate(()=>lpFreeRound),null)
  // 3 · Drei von fünf genügen nicht. Eine angesehene Lösung kommt noch einmal, zählt aber nicht als allein gelöst.
  await p.locator('[data-way]').click();await round(['ok','tipp','gezeigt','ok','ok','ok']);await p.waitForFunction(()=>view==='held')
  assert.equal(await p.evaluate(()=>!!HJ.s.done.bru2),false);if(de)assert.match(await p.locator('#hjtoast').innerText(),/3 von 5 allein gelöst\. 4 reichen/)
  // 4 · Vier von fünf: Das Kapitel geht weiter, ohne Stern, Titel und Erfolg. Der Text behauptet keinen Sieg.
  await chapter();await p.locator('[data-way]').click();const again=await p.evaluate(()=>lpFreeRound.cards.map(c=>c.key));assert.equal(again.length,5)
  await round(['ok','tipp','ok','ok','ok']);await p.waitForFunction(()=>view==='held'&&!!HJ.s.done.bru2)
  assert.deepEqual(await p.evaluate(()=>[HJ.s.title,HJ.s.stars.bru2||0,!!HJ.s.way.bru2,hjEntries().bru2.won,hjStepSkill(hjStep('bru2')),hjActive().k,hjChOpen(HCH[2])]),['Wanderer',0,true,false,null,'fes1',true])
  await p.evaluate(()=>hjStory('bruecke','bru2'));const txt=await p.locator('.hjout').innerText();if(de){assert.match(txt,/Ben reicht dir die Hand/);assert.match(txt,/Gewonnen hast du noch nicht/)}assert.equal(await p.locator('.hjout').count(),1);assert.ok(await p.locator('[data-hjagain=bru2]').isVisible(),'Eine Revanche bleibt möglich');await fits();await shot('danach')
  // 5 · Ein späterer Sieg zählt voll
  assert.deepEqual(await p.evaluate(()=>{const o=[view,SP.c,game,side,PG.over];HJ.s.duel={k:'bru2',bot:'ben',again:true};view='spiel';SP.c='ben';game=new Chess();side='w';PG.over={res:'1-0'};try{hjEnd()}finally{[view,SP.c,game,side,PG.over]=o}return[!!HJ.s.way.bru2,HJ.s.stars.bru2>0,HJ.s.title!=='Wanderer']}),[false,true,true])
  // Für jeden Gegner der Reise, der einen Sieg verlangt, gibt es den Weg, und genug Aufgaben auf jeder Stärke
  assert.deepEqual(await p.evaluate(()=>{const need=HCH.flatMap(c=>c.steps).filter(s=>s.task.type==='duel'&&s.task.need==='win').map(s=>s.k);return[need.sort().join()===Object.keys(WAY.ids).sort().join(),[500,1000,1800].every(e=>{const o=HJ.s.elo;HJ.s.elo=e;const r=need.every(k=>new Set(wayCards(hjStep(k)).map(c=>c.key)).size===5);HJ.s.elo=o;return r})]}),[true,true])
  // 6 · Gustavs Duell: auf der eigenen Stärke, nichts verdeckt. Das Ergebnis ist egal, eine verschenkte Figur nicht, schnelles Verlieren zählt nicht.
  await p.evaluate(()=>{ls.set('ot-hjlock','1');for(const s of HSTEPS)HJ.s.done[s.k]=1;HJ.s.exam={__init:1};HJ.s.elo=800;openCoaches()});const box=p.locator('#colist .exbox').first();assert.equal(await box.locator('p').nth(1).innerText(),await p.evaluate(()=>T('exam.about.erna')));await box.locator('summary').click();if(de)assert.match(await box.innerText(),/Wer gewinnt, ist mir gleich/);await shot('pruefung');await p.evaluate(()=>closeCoaches())
  assert.deepEqual(await p.evaluate(async()=>{
   const old=tvQuick,pgn=trainerPgn,d=exDef('erna'),play=n=>{const g=new Chess(),m=['Nf3','Nf6','Ng1','Ng8'];for(let i=0;i<n;i++)g.move(m[i%4]);return g},mate=new Chess();for(const m of ['e4','e5','Bc4','Nc6','Qh5','Nf6','Qxf7#'])mate.move(m)
   trainerPgn=()=>'';const r=[];for(const [g,hang] of [[play(40),0],[play(40),1],[play(10),0],[mate,0]]){tvQuick=async()=>({mot:{hang}});r.push(await exAspect(d,g,'w'))}
   r.push(await exAspect(d,mate,'b'));tvQuick=old;trainerPgn=pgn;exStart('erna');const c=CHARS.find(x=>x.id==='ex_gustav');return[...r,c.elo]}),[true,false,false,true,false,800])
  assert.deepEqual(errors,[],at)
 }catch(e){e.message=at+': '+e.message;await shot('fehler');throw e}finally{await p.close()}}
}
