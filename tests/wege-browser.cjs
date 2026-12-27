/* Wege: Aus dem Tagesplan geht es bis zum Schluss weiter, eine Partie beginnt sofort am Brett, und jeder Rückweg führt dorthin, wo man herkam. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
const now=Date.now(),MATE={fen:'6k1/5ppp/8/8/8/8/r4PPP/1R4K1 b - - 0 1',moves:'a2a7 b1b8',rating:700,themes:'mateIn1 hangingPiece fork mateIn2',themes_de:['Matt in 1']}
const HERO={xp:900,done:{dorf1:1,dorf2:2,dorf3:3,dorf4:4,bru1:5,bru2:6},pro:1,stgV:1,stg:99,elo:1050,eloN:14,eloH:[{t:now-9*864e5,r:1050,d:5,o:'ben',s:1}],
 study:{again:{alt:{id:'alt',fen:'6k1/r4ppp/8/8/8/8/5PPP/1R4K1 w - - 0 1',line:['b1b8'],s:0,next:'2020-01-01'}}}}
module.exports=async function ways(browser,out){
 seed({state:{lm:{},endg:{}},hero:HERO})
 const runs=[[320,568,'dark','ru'],[390,844,'light','de'],[1280,800,'dark','de']].filter(r=>!process.env.NUR||r[0]===+process.env.NUR)
 await Promise.all((await Promise.all(runs.map(r=>one(browser,out,...r)))).map(f=>f()))
 console.log('PASS: Tagesplan ohne Sackgasse, Partie mit einem Tipp, Rückwege aus Partie, Duell und Analyse, drei Breiten')
}
async function one(browser,out,width,height,theme,lang){
 const de=lang==='de',at=lang+' '+width,p=await browser.newPage({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE'}),errors=[];let n=0
 p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.stack||e.message))
 await p.route('**/api/tactics/next**',r=>r.fulfill({json:{...MATE,id:'w'+n++}}));await p.route('**/api/tactics/result',r=>r.fulfill({json:{rating:1000,delta:0}}))
 await p.addInitScript(l=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus',sound:'0'}))localStorage.setItem('ot-'+k,v)},lang)
 await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(de?'':'?lang='+lang));await p.locator('#tdgo').waitFor();await p.waitForFunction(()=>HJ.synced)
 const shot=x=>out&&p.screenshot({path:path.join(out,`wege-${x}-${lang}-${width}-${theme}.jpg`),quality:84})
 const T=(k,o)=>p.evaluate(([k,o])=>window.eval('T')(k,o),[k,o]),view=()=>p.evaluate(()=>view),fits=async w=>{assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,w+' passt bei '+at);assert.doesNotMatch(await p.locator('main').innerText(),/\b(today|train|sp|tab)\.[a-z]|\{\w\}|undefined/,w+' '+at)}
 // Ein fester Plan aus echten Aufgaben, kurz gehalten
 const plan=ids=>p.evaluate(ids=>{
  const s=lpLoad();LP_PLACE.forEach(([id])=>{s.skills[id]={attempts:[],probe:true,placed:true}});s.probe={cards:[],solved:6,right:6,finished:hjToday(1),level:1000};s.minutes=20;lpStore(s)
  setView('coach');ls.set('ot-today','null');ls.set('ot-spsave','');const P=tdPlan().P,C=tdCands()
  P.tasks=ids.map(id=>{
   if(id==='lp'){const cards=LP_DECK[8].slice(0,2).map(r=>({id:8,key:r[0]}));return{id,ic:'tac',action:id,cards,target:2,min:1,solved:0}}
   const t=id==='game'?{id,ic:id,action:id,due:true}:C.find(t=>t.id===id);t.min=1;if(id==='tac'){t.target=2;t.theme='mateIn1'}if(id==='opening')t.lesson.stage='see';return t})
  ls.set('ot-today',JSON.stringify(P));setView('heute')},ids)
 const solve=()=>p.evaluate(async()=>{for(let i=0;TC.state==='try';i++){if(i>400)throw Error('Aufgabe endet nicht: '+[TC.p.id,TC.step,TC.sol,TC.busy,TC.g.fen()]);if(!TC.busy){const u=TC.sol[TC.step];tacTap(u.slice(0,2));tacTap(u.slice(2,4));document.querySelector('#lessonPromotion [data-promote=q]')?.click()}await new Promise(r=>setTimeout(r,25))}})
 const task=async()=>{await p.waitForFunction(()=>TC.state==='try'&&!TC.busy);await solve();await p.waitForFunction(()=>TC.done)},next=()=>p.locator('#prepb')
 const back=()=>p.evaluate(()=>[...document.querySelectorAll('#trainingBack,#spback')].find(b=>b.getClientRects().length)?.title)
 const mate=()=>p.evaluate(()=>{side='w';flip=false;game.load_pgn('1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6');draw();playTap('h5');playTap('f7')})
 const analyse=async()=>{await p.waitForFunction(()=>game?.in_checkmate()&&!thinking);await p.waitForTimeout(200);await p.evaluate(()=>{$('hjtoast')?.classList.remove('on');$('playan').click()});await p.waitForFunction(()=>view==='game')}
 const gone=()=>p.evaluate(()=>[...document.querySelectorAll('#trainingBack')].find(b=>b.getClientRects().length).click())
 return async()=>{try{
  // 0 · Eine leere Beschriftung darf die Übersetzung nicht in eine Endlosschleife schicken. Die Analyse fror dadurch in jeder Fremdsprache ein.
  assert.equal(await p.evaluate(async()=>{let n=0;const b=document.createElement('button'),set=b.setAttribute;b.setAttribute=(k,v)=>{if(n++<20)set.call(b,k,v)};document.body.append(b);b.title='x';await 0;b.title='';await new Promise(r=>setTimeout(r,50));b.remove();return n}),0,'Leere Beschriftung bei '+at)
  const go=await T('train.next'),today=await T('today.back')
  // 1 · Fehler von neulich, Karten, Taktik, Endspiel, Eröffnung: Jede erledigte Aufgabe öffnet die nächste, die letzte führt nach „Heute“.
  await plan(['again','lp','tac','end','opening']);assert.equal(await p.evaluate(()=>tdPlan().tasks.length),5);await p.locator('#tdgo').click()
  await p.waitForFunction(()=>view==='study');await p.evaluate(()=>studyAnswer('b1b8'));await p.waitForFunction(()=>STUDY.done);assert.equal(await p.locator('#prepb').innerText(),go);await p.locator('#prepb').click()
  await task();assert.notEqual(await next().innerText(),go,'Erst nach der letzten Karte');await next().click()
  await task();assert.equal(await next().innerText(),go,at);await fits('Letzte Karte');await shot('karte');await next().click()
  await p.waitForFunction(()=>TC.p&&!TC.p.lp);await task();assert.notEqual(await next().innerText(),go);await next().click()
  await task();assert.equal(await next().innerText(),go,'Die Taktik hat ein Ende');await next().click()
  await p.waitForFunction(()=>view==='endspiel');await p.evaluate(()=>{endFinish(true,'');draw()});assert.equal(await p.locator('#prepb').innerText(),go);await p.locator('#prepb').click()
  await p.waitForFunction(()=>view==='auto'&&!!olActive());await p.evaluate(()=>{for(let i=0;i<=olLimit();i++){ply=i;draw()}});await p.waitForFunction(()=>olActive().done)
  const gold=p.locator('#krGold .btn.pri');assert.equal(await gold.count(),1,'Ein Hauptknopf');assert.equal(await gold.innerText(),today);assert.equal(await p.locator('#krSeite [data-kr^=ol]').count(),1,'Weiterlernen bleibt möglich');await fits('Eröffnung');await shot('eroeffnung')
  await gold.click();assert.equal(await view(),'heute');assert.equal(await p.evaluate(()=>tdPlan().tasks.every(t=>t.done)),true)
  // 2 · Frei geübt: Der letzte Knopf sagt, dass es zurück nach „Trainieren“ geht. Eine Aufgabe ohne Plan hat kein Ende.
  await p.evaluate(()=>{goTab('train');lpFree(9)});while(await p.evaluate(()=>TC.p?.lp?.number<TC.p?.lp?.total)){await task();await next().click()}
  await task();assert.equal(await next().innerText(),await T('train.back'));await fits('Freie Karte');await next().click();assert.equal(await view(),'training')
  await p.evaluate(()=>trainingOptions().find(o=>o[0]==='taktik')[4]());for(let i=0;i<3;i++){await task();assert.notEqual(await next().innerText(),go);await next().click()}assert.equal(await view(),'taktik')
  // 3 · „Partie gegen …“: ein Tipp, dann das Brett. Vorgeschlagen wird, wer zur eigenen Stärke passt.
  await plan(['game']);const c=await p.evaluate(()=>({n:tdOpp().n,id:tdOpp().id,gap:Math.abs(tdOpp().elo-1050),best:Math.min(...spLists().reise.filter(c=>spOk(c)&&c.elo).map(c=>Math.abs(c.elo-1050)))}));assert.ok(c.gap===c.best&&c.gap<=150,'Passend: '+c.n);assert.equal(await p.locator('#tdnext').innerText(),await T('today.game',{n:c.n}));assert.ok((await p.locator('#tdgo .tdtx b').innerText()).includes(c.n))
  await fits('Partie auf Heute');await shot('heute');const h=await p.locator('#tdOther').boundingBox();assert.ok(h.height>=44,'Trefferfläche')
  await p.locator('#tdOther').click();assert.ok(await p.locator('#spsetup [data-spc=lotte]').isVisible(),'Ein anderer Gegner bleibt wählbar');await p.locator('#sw [data-v=heute]').click()
  await p.locator('#tdgo').click();await p.waitForFunction(()=>view==='spiel'&&mode==='play'&&!SPV.sel);assert.equal(await p.evaluate(()=>SP.c),c.id);assert.equal(await back(),await T('today.back'));await fits('Brett')
  // Angefangen und zurück: Derselbe Knopf setzt fort, ohne zu fragen und ohne zweite Karte.
  await p.evaluate(()=>{side='w';game.load_pgn('1. e4 e5');draw();spSave()});await p.locator('#spback').click();assert.equal(await view(),'heute');assert.equal(await p.locator('[data-td=game]').count(),0);assert.equal(await p.locator('#tdOther').count(),0)
  assert.equal((await p.locator('#tdgo .tdtx b').innerText()).trim(),await T('today.resume'));await p.locator('#tdgo').click();await p.waitForFunction(()=>mode==='play'&&game?.history().length===2);assert.equal(await p.locator('.askw:visible,#askw:visible').count(),0)
  await mate();await analyse();assert.equal(await back(),await T('today.back'));await gone();assert.equal(await view(),'heute');assert.equal(await p.evaluate(()=>tdPlan().tasks[0].done),true)
  // Wer selbst wählt, behält den Gegner, solange er passt. Ist er viel schwächer, kommt der nächste passende.
  assert.deepEqual(await p.evaluate(()=>['ben','lotte','mira'].map(id=>{SP.c=id;ls.set('ot-char',id);return[id,spFit().id]})),[['ben','ben'],['lotte',c.id],['mira','mira']])
  // 4 · Selbst gestartet: von der Karte des Gegners direkt ans Brett, zurück zur Karte in der Reihe, aus der Analyse zu „Spielen“.
  await p.evaluate(()=>{ls.set('ot-spsave','');goTab('spielen')});const card=p.locator('#spside [data-td=bot-lotte]');await card.click();const set=p.locator('#prFarbe');assert.ok((await set.boundingBox()).height>=44);await shot('karte-gegner')
  await set.click();assert.equal(await p.evaluate(()=>SPV.w.col),'b','Ein Tipp wechselt die Farbe');await set.click();await set.click();await p.locator('#cpw [data-pract=play]').click()
  await p.waitForFunction(()=>mode==='play'&&!SPV.sel);assert.equal(await p.evaluate(()=>SP.c),'lotte');const list=await back();assert.notEqual(list,await T('today.back'));await p.locator('#spback').click();await p.waitForFunction(()=>SPV.sel);assert.equal(await p.evaluate(()=>document.activeElement?.dataset.td),'bot-lotte')
  await p.evaluate(()=>{ls.set('ot-spsave','');spStart(spOpp('lotte'),'w','off')});await mate();await analyse();assert.equal(await back(),list);await gone();assert.deepEqual(await p.evaluate(()=>[view,SPV.sel]),['spiel',true])
  // Wer gerade eine Revanche anbietet, fragt vorher. Eine laufende Partie geht nie still verloren.
  await p.evaluate(()=>{window.asks=rvAsks;rvAsks=()=>true;cpOpen('lotte')});const due=await p.evaluate(()=>{window.due=rvDue;rvDue=()=>['lotte'];HJ.s.riv.lotte={lv:0,next:1};return 1});await p.locator('#cpw [data-pract=play]').click();await p.locator('#cpw [data-rvyes]').waitFor();assert.deepEqual(await p.evaluate(()=>[view,SPV.sel,prKey]),['spiel',true,'lotte']);await p.evaluate(()=>{rvDue=window.due;delete HJ.s.riv.lotte})
  await p.evaluate(()=>{rvAsks=window.asks;spStart(spOpp('ben'),'w','off');game.load_pgn('1. e4 e5');spSave();spBack();cpOpen('lotte')});await p.locator('#cpw [data-pract=play]').click();assert.equal(await p.evaluate(()=>SPV.sel&&spRaw().c),'ben','Erst fragen');await p.keyboard.press('Escape');assert.equal(await p.evaluate(()=>spRaw().c),'ben')
  // 5 · Nach einem Duell geht es ins Kapitel zurück, vom Brett und aus der Analyse.
  for(const from of ['brett','analyse']){
   await p.evaluate(()=>{ls.set('ot-spsave','');goTab('spielen');spStart(spOpp('ben'),'w','off');HJ.s.duel={k:'bru2',bot:'ben'}});await mate();await p.waitForFunction(()=>!HJ.s.duel);await p.evaluate(()=>$('hjtoast')?.classList.remove('on'))
   if(from==='analyse')await analyse();assert.equal(await back(),await T('tab.hero'),from);if(from==='analyse')await gone();else await p.locator('#spback').click();assert.deepEqual(await p.evaluate(()=>[view,HJ.open]),['held','bruecke'],from)
  }
  // Danach hat eine geöffnete Partie wieder ihren gewohnten Rückweg.
  await p.evaluate(()=>{goTab('train');setView('game')});assert.equal(await back(),await T('train.back'))
  assert.deepEqual(errors,[])
 }finally{await p.close()}}
}
