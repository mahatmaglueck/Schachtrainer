/* Lernpfad: Eröffnung, Taktik, Plan und Endspiel gehören zusammen. Stand aus echten Übungen, Empfehlung nach einer gelernten Eröffnung, Rückweg. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
module.exports=async function way(browser,out){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2,dorf3:3},pro:1,stgV:1,stg:99,elo:1200,eloN:14}})
 const runs=[[320,568,'dark','ru'],[390,844,'light','de'],[1280,800,'dark','en']].filter(r=>!process.env.NUR||r[0]===+process.env.NUR)
 await Promise.all((await Promise.all(runs.map(r=>one(browser,out,...r)))).map(f=>f()))
 console.log('PASS: Lernpfad von der Eröffnung bis ins Endspiel, Empfehlung nach der Eröffnung und Rückweg, drei Breiten und drei Sprachen')
}
async function one(browser,out,width,height,theme,lang){
 const de=lang==='de',at=lang+' '+width,p=await browser.newPage({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE'}),errors=[]
 p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.stack||e.message))
 await p.route('**/api/gm/**',r=>r.fulfill({status:502,json:{}}))
 await p.addInitScript(l=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus',sound:'0'}))localStorage.setItem('ot-'+k,v)},lang)
 await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(de?'':'?lang='+lang));await p.locator('#tdgo').waitFor();await p.waitForFunction(()=>HJ.synced)
 await p.evaluate(()=>{const s=lpLoad();LP_PLACE.forEach(([id])=>{s.skills[id]={attempts:[],probe:true,placed:true}});s.probe={cards:[],solved:6,right:6,finished:hjToday(1),level:1000};s.minutes=10;lpStore(s);ls.set('ot-today','null')})
 const shot=x=>out&&p.screenshot({path:path.join(out,`lernpfad-${x}-${lang}-${width}-${theme}.jpg`),quality:84,fullPage:true}),T=(k,o)=>p.evaluate(([k,o])=>window.eval('T')(k,o),[k,o])
 const fits=async w=>{assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,w+' passt bei '+at);assert.doesNotMatch(await p.locator('main').innerText(),/\b(bs|lw|tr)\.[a-z0-9]|\{\w\}|undefined|NaN/,w+' '+at);assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('.pg:not(.hide):not(.pgUnder) .btn')].filter(b=>b.getClientRects().length&&(b.getBoundingClientRect().height<44||b.scrollWidth>b.clientWidth+1)).map(b=>b.textContent)),[],w+' '+at)}
 const state=rep=>p.evaluate(rep=>lwSteps(rep).map(s=>[s.k,s.n,s.m,s.done]),rep),gold=()=>p.locator('#lwW .btn.pri:visible')
 // Eine Eröffnung lernen: jeden Abschnitt einmal ohne Hilfe, über denselben Weg wie die App
 const learn=(rep,upto)=>p.evaluate(([rep,upto])=>{const r=REP[rep],m=lmGet();ST_LEARNING.sections(r.line,r.side).slice(0,upto).forEach(n=>{m[r.line.name]=ST_LEARNING.record(m[r.line.name],r.line,r.side,n,'recall',{errors:0,hints:0},Date.now()).entry});ls.set('ot-lm',JSON.stringify(m))},[rep,upto])
 return async()=>{try{
  // 1 · Vier Wege mit gültigem Inhalt: Karten vorhanden, Endspiel vorhanden, jeder Schritt mit eigenem Grund
  assert.deepEqual(await p.evaluate(()=>LW.map((x,i)=>[!!REP[i],LP_DECK[x.skill].filter(r=>lpActive(x.skill,r)).length>=LW_CARDS,!!bsOf(x.bs),ENDG.some(e=>e.id===x.eg),lwSteps(i).every(s=>lwWhy(s)&&!lwWhy(s).startsWith('lw.')&&s.t&&s.art)])),Array(4).fill(Array(5).fill(true)))
  assert.equal(await p.evaluate(()=>LW.length===REP.length),true)
  // 2 · Zugang unter „Trainieren“, dritte Karte der Reihe, ohne Wischen
  await p.locator('#sw [data-v=train]').click();await p.locator('#trAll').click();const card=p.locator('#trPhases [data-td=lernpfad]');await card.waitFor();assert.equal(await p.evaluate(()=>new Set(['free-endspiel','lernpfad'].map(k=>document.querySelector('[data-td='+k+'] .tdArt').innerHTML)).size),2,'Jede Karte hat ihr eigenes Bild');assert.ok(await card.evaluate(b=>b.getBoundingClientRect().right<=innerWidth+1));assert.ok((await card.innerText()).includes(await T('kz.path')))
  assert.equal(await p.evaluate(()=>lwAdvice()),null,'Ohne gelernte Eröffnung keine Empfehlung');await card.click();await p.locator('.lwList>li').first().waitFor();assert.equal(await p.locator('.lwList>li').count(),4);await fits('Liste');await shot('liste')
  // 3 · Ein Weg: vier Schritte, einer davon golden, zuerst die Eröffnung
  await p.locator('[data-lw="0"]>summary').click();await p.locator('[open] .lwSteps li').first().waitFor();assert.equal(await p.locator('.lwSteps li:visible').count(),4);assert.equal(await gold().count(),1);assert.equal(await gold().getAttribute('data-lws'),'0');assert.equal(await p.locator('.lwSteps [aria-current=step]:visible').count(),1);await fits('Weg')
  await gold().click();await p.waitForFunction(()=>view==='auto'&&OTRAIN?.rep===0);await p.locator('#trainingBack').click();await p.locator('#lwW [open] .lwSteps').waitFor();assert.equal(await p.evaluate(()=>view),'training','Zurück zum selben Weg')
  await p.locator('#lwW .pgBack').click();assert.equal(await p.locator('.pg:not(.hide)').count(),0)
  // 4 · Nicht alle Abschnitte: noch nicht gelernt. Alle: Die Eröffnung zählt, und der Trainer empfiehlt die Taktik dazu.
  const parts=await p.evaluate(()=>ST_LEARNING.sections(REP[0].line,REP[0].side).length);await learn(0,parts-1);assert.deepEqual((await state(0))[0],['open',parts-1,parts,false]);assert.equal(await p.evaluate(()=>lwAdvice()),null)
  await learn(0);assert.deepEqual(await state(0),[['open',parts,parts,true],['tac',0,3,false],['plan',0,2,false],['end',0,1,false]]);await p.evaluate(()=>trRepaint());const advice=p.locator('.trAdvice');const text=await advice.innerText()
  assert.ok(text.includes(await p.evaluate(()=>T('lw.after',{o:trRaw(REP[0].line.name)})))&&text.includes(await T('lw.0.tac')),text);await fits('Empfehlung');await shot('empfehlung')
  // Schritt für Schritt: die Stufe des Spielers begrenzt, was empfohlen wird
  assert.deepEqual(await p.evaluate(()=>{const old=stgCur,r=[];for(const n of [1,2]){window.stgCur=stgCur=()=>n;r.push(lwAdvice()?.k||null)}window.stgCur=stgCur=old;return r}),[null,'tac'])
  await advice.locator('.btn.pri').click();await p.waitForFunction(()=>TC.p?.lp?.id===16)
  // Eine gezeigte Lösung zählt nicht, eine selbst gelöste schon.
  const solve=(id,n,o={})=>p.evaluate(([id,n,o])=>{const s=lpLoad();LP_DECK[id].filter(r=>lpActive(id,r)).slice(0,n).forEach(r=>{s.cards[r[0]]={...lpSchedule(null,3,hjToday()),id,first:hjToday(),day:hjToday(),...o}});lpStore(s)},[id,n,o])
  await solve(16,3,{shown:'2026-01-01'});assert.equal((await state(0))[1][1],0);await solve(16,2);assert.deepEqual((await state(0))[1],['tac',2,3,false]);await solve(16,5);assert.deepEqual((await state(0))[1],['tac',3,3,true])
  await p.locator('#trainingBack').click();await p.locator('#lwW [open] .lwSteps').waitFor();assert.equal(await gold().getAttribute('data-lws'),'2');await fits('Halber Weg');await shot('weg')
  // 5 · Der Plan liegt über dem Weg. Gelesen heißt noch nicht gekonnt: Er wartet bis morgen, solange geht es mit dem Endspiel weiter.
  await gold().click();await p.locator('#bsOne .bsPlan').first().waitFor();assert.deepEqual((await state(0))[2],['plan',1,2,false]);assert.equal(await p.locator('.pg:not(.hide):not(.pgUnder) .btn.pri:visible').count(),1);await p.locator('#bsOne .pgBack').click();await p.locator('#lwW [open] .lwSteps').waitFor();assert.equal(await gold().getAttribute('data-lws'),'3');assert.equal(await p.evaluate(()=>document.activeElement.dataset.lws),'2');assert.ok((await p.locator('#lwW [open]').innerText()).includes(await T('lq.wait')));assert.equal(await p.evaluate(()=>lqDue('iso')),false)
  // 6 · Das Endspiel. Mit Hilfe gelöst zählt nicht.
  await gold().click();await p.waitForFunction(()=>mode==='endg'&&ENDG[EG.i].id==='kpk');const end=help=>p.evaluate(help=>{const r=egRes();r.kpk={n:1,help,day:hjToday()};ls.set('ot-endg',JSON.stringify(r))},help);await end(true);assert.equal((await state(0))[3][3],false);await end(false);assert.equal((await state(0))[3][3],true)
  // 6b · Am nächsten Tag: Der Trainer fragt nach dem Plan. Falsch heißt morgen noch einmal, richtig zählt. Danach erst nach 7 und 21 Tagen.
  await p.locator('#trainingBack').click();await p.locator('#lwW [open] .lwSteps').waitFor();assert.equal(await p.locator('.lwAll:visible').count(),0);assert.equal(await gold().count(),0)
  const later=()=>p.evaluate(()=>{HJ.s.lw.iso=hjToday(1);if(HJ.s.lq?.iso)HJ.s.lq.iso.next=hjToday();trRepaint();lwPaint(0)}),pick=async right=>{await gold().click();await p.locator('#bsAsk .lqOpt').first().waitFor();assert.equal(await p.locator('#bsAsk .lqOpt').count(),3);await fits('Frage nach dem Plan');await shot('plan-frage');await p.locator(right?'#bsAsk [data-lq=iso]':'#bsAsk .lqOpt:not([data-lq=iso])').first().click();await p.locator('#lqGo').waitFor();assert.equal(await p.locator('#bsAsk .btn.pri').count(),1)}
  await later();assert.ok(await p.evaluate(()=>trRepeats().some(x=>x.id==='bs-iso')),'Fällig unter „Wiederholen“');await pick(false);assert.ok((await p.locator('#lqSay').innerText()).includes(await T('lq.no')));await shot('plan-falsch');assert.deepEqual(await p.evaluate(()=>[HJ.s.lq.iso.s,HJ.s.lq.iso.next===hjToday(-1),!!HJ.s.lq.iso.ok]),[0,true,false]);await p.locator('#lqGo').click();await p.locator('#lwW [open] .lwSteps').waitFor();assert.deepEqual((await state(0))[2],['plan',1,2,false])
  await later();await pick(true);assert.ok((await p.locator('#lqSay').innerText()).includes(await T('lq.yes')));assert.deepEqual(await p.evaluate(()=>[HJ.s.lq.iso.s,HJ.s.lq.iso.next===hjToday(-7),HJ.s.lq.iso.ok]),[1,true,true]);await p.locator('#lqGo').click()
  assert.deepEqual(await p.evaluate(()=>{const o=[];for(let i=0;i<2;i++){lqDone('iso',true);o.push(HJ.s.lq.iso.next===hjToday(-21))}HJ.s.lq.iso.next=hjToday();o.push(lqDue('iso'));return o}),[true,true,false],'Nach dem dritten Mal ist Schluss')
  await p.locator('#lwW [open] .lwAll').waitFor();assert.equal(await gold().count(),0);assert.equal(await p.evaluate(()=>lwAdvice()),null);await fits('Geschafft');await shot('fertig')
  // 7 · Am Brett: Sitzt der letzte Abschnitt, führt der goldene Knopf weiter zur Taktik derselben Eröffnung.
  const n1=await p.evaluate(()=>ST_LEARNING.sections(REP[2].line,REP[2].side).length);await learn(2,n1-1);await p.evaluate(()=>{pgClear();const c=ST_LEARNING.sections(REP[2].line,'b').at(-1);olStart({rep:2,count:c,stage:'recall',mentor:coach().id});const o=olActive();for(let i=0;i<o.count;i++)o.solved.add(i);errs=0;olFinish()})
  const more=p.locator('#krGold .btn.pri');await more.waitFor();assert.ok((await more.innerText()).includes(await p.evaluate(()=>T(LP_SKILLS[17].label))));assert.equal(await more.count(),1);await fits('Am Brett');await shot('brett');await more.click();await p.waitForFunction(()=>TC.p?.lp?.id===18);await p.locator('#trainingBack').click();await p.locator('#lwW [open] .lwSteps').waitFor();assert.equal(await p.locator('#lwW [open] summary h3').innerText(),await p.evaluate(()=>trRaw(REP[2].line.name)))
  // Ist die Taktik schon geübt, geht es vom Brett direkt zum Plan. Darunter liegt der Weg.
  await solve(18,4);await p.evaluate(()=>{pgClear();olStart({rep:2,count:ST_LEARNING.sections(REP[2].line,'b').at(-1),stage:'recall',mentor:coach().id});const o=olActive();for(let i=0;i<o.count;i++)o.solved.add(i);errs=0;olFinish()});await more.click();await p.locator('#bsOne .bsPlan').first().waitFor();await p.locator('#bsOne .pgBack').click();await p.locator('#lwW [open] .lwSteps').waitFor();assert.equal(await gold().getAttribute('data-lws'),'3')
  // Die Taktik passt zur Spielstärke: Wer stark spielt, bekommt nicht die leichtesten Karten. Ohne Beleg beginnt es leicht.
  const level=elo=>p.evaluate(elo=>{const old=strategyElo,s=lpLoad(),cards=s.cards,probe=s.probe;s.cards={};s.probe=null;lpStore(s);strategyElo=()=>elo;try{lpFree(16,true);return LP_DECK[16].find(r=>r[0]===lpFreeRound.cards[0].key)[3]}finally{strategyElo=old;const t=lpLoad();t.cards=cards;t.probe=probe;lpStore(t)}},elo)
  const low=await p.evaluate(()=>Math.min(...LP_DECK[16].map(r=>r[3])));assert.equal(await level(null),low);assert.ok(Math.abs(await level(1800)-1800)<150);await p.evaluate(()=>goTab('train'))
  // 8 · Zwei Geräte: Gelesenes und Gezähltes beider bleibt.
  assert.deepEqual(await p.evaluate(()=>{const a={lw:{iso:'2026-01-02'},bs:{iso:{n:3,w:1},hang:{n:1,w:0}}},b={lw:{hole:'2026-01-03'},bs:{iso:{n:2,w:2},block:{n:4,w:4}}};lwMerge(a,b);return[a,JSON.stringify(a)===JSON.stringify(b)]}),[{lw:{hole:'2026-01-03',iso:'2026-01-02'},bs:{iso:{n:3,w:1},hang:{n:1,w:0},block:{n:4,w:4}}},true])
  assert.deepEqual(errors,[])
 }finally{await p.close()}}
}
