/* „Trainieren“ im echten Browser: eine Empfehlung, drei Karten zur Wahl, alle Übungen auf eigener Seite, Rückweg zur selben Karte. */
const assert=require('node:assert/strict'),path=require('node:path')
const {alleUebungen,server,seed}=require('./browser-fixture.cjs')
module.exports=async function train(browser,out){
 const runs=[];for(const s of [[320,568],[390,844],[768,1024],[1280,800]])for(const theme of ['light','dark'])runs.push([...s,theme,'de'])
 runs.push([320,568,'light','ru'])
 for(const [width,height,theme,lang] of runs){
  seed({state:{lm:{},endg:{}},hero:{done:{dorf1:1},pro:true,stgV:1,stg:99}})
  const p=await browser.newPage({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE'}),errors=[],at=lang+' '+width
  p.setDefaultTimeout(8000);p.on('pageerror',e=>errors.push(e.stack||e.message))
  const card=id=>p.locator(`#trAllW [data-td="${id}"]`),ids=g=>p.locator(`#${g} [data-td]`).evaluateAll(b=>b.map(x=>x.dataset.td)),small=id=>card(id).locator('small').innerText()
  const main=()=>p.locator('#sw [data-v="train"]').click(),all=()=>alleUebungen(p),train=async()=>{await main();await all();await p.locator('#trainingFree').waitFor()},picks=()=>p.locator('#trPick [data-td]').evaluateAll(b=>b.map(x=>x.dataset.td.slice(5)))
  const shot=n=>out&&p.screenshot({path:path.join(out,`trainieren-${n}-${lang}-${width}-${theme}.jpg`),quality:84,fullPage:true})
  const bad=()=>p.evaluate(()=>{
   const out=[];if(document.documentElement.scrollWidth>innerWidth+1)out.push('Seite zu breit')
   for(const c of [...document.querySelectorAll('#today .tdCard,#trAllW .tdCard')].filter(c=>c.getClientRects().length)){const a=c.getBoundingClientRect();for(const e of c.querySelectorAll('.tdtx b,.tdtx small')){if(e.matches('small')&&e.getBoundingClientRect().top>=e.parentElement.getBoundingClientRect().bottom-1)continue/* Zwei-Zeilen-Regel: Der Titel braucht beide, die Angabe entfällt ganz */;const g=document.createRange();g.selectNodeContents(e);for(const r of g.getClientRects())if(r.right>a.right+1||r.bottom>a.bottom+1)out.push(e.textContent)}}
   for(const e of document.querySelectorAll('#today :is(.btn,.pvlink,.geMore),#trAllW .btn')){const r=e.getBoundingClientRect();if(r.width&&(r.height<44||r.right>innerWidth+1))out.push('Knopf: '+(e.textContent||e.ariaLabel))}
   for(const h of document.querySelectorAll('#today h3,#trAllW h3')){if(!h.getClientRects().length)continue;const r=h.getBoundingClientRect(),n=(h.closest('.tdhead')||h).nextElementSibling.getBoundingClientRect();if(r.right>innerWidth||n.width&&n.top<r.bottom&&n.left<r.right-1&&n.left>r.left)out.push('Überschrift: '+h.textContent)}
   return out})
  try{
   await p.addInitScript(l=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus'}))localStorage.setItem('ot-'+k,v)},lang)
   await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(lang==='de'?'':'?lang='+lang));await p.locator('#tdLos').waitFor()
   // 1 · Ohne Daten: keine leere Reihe, die Lernprobe hat Vorrang, jede Karte sagt, worum es geht
   // Die Lernprobe startet nur auf „Heute“ (René, 28.12.2026): dort oben im Kopf, ohne zweite Karte und nicht noch einmal hier
   assert.equal(await p.locator('.tdMorgen #tdnext').innerText(),await p.evaluate(()=>T('lp.probe')));assert.equal(await p.locator('#tdRow-train,#tdTrain').count(),0);assert.ok(await p.locator('.tdMorgen #tdcoachname').isVisible())
   await main();assert.equal(await p.locator('#lpProbe,[data-td=lpProbe]').count(),0);assert.equal(await p.locator('.trAdvice [data-td=advice]').count(),1)
   // Wer neu ist, hat drei Karten zur Wahl, nichts Schweres. Alles Übrige ist einen Tipp entfernt und nicht gesperrt.
   assert.deepEqual(await picks(),['free-taktik','lpStart',await p.evaluate(()=>{const e=trOptions().find(o=>o.id==='free-endspiel'),t=document.querySelector('.trAdvice').textContent;return t.includes(e.t)||t.includes(e.r)})?'free-study':'free-endspiel']);assert.equal(await p.locator('#today .tdCard:not(#trAllW *)').count(),3);assert.equal(await p.locator('#trainingFree').count(),width>850?1:0,'Am Rechner steht alles offen da');assert.equal(await p.locator('#today .btn.pri').count(),1);assert.ok(await p.locator('#trPick .tdCard').evaluateAll(c=>c.every(x=>x.getBoundingClientRect().right<=innerWidth+1)),'Ohne Wischen')
   assert.deepEqual(await bad(),[],'Neu bei '+at);await shot('neu');await all();await p.locator('#trainingFree').waitFor();assert.equal(await p.locator('#trAllW .stgl').count(),0)
   assert.deepEqual(await p.locator('#trainingFree .tdGroup').evaluateAll(g=>g.map(x=>x.id)),['trGames','trTactics','trPhases','trRules'])
   assert.ok(await p.locator('#trAllW .tdCard').evaluateAll(c=>c.every(x=>x.querySelector('small')?.textContent.trim())))
   assert.deepEqual(await bad(),[],'Leer bei '+at);await shot('leer')
   // Zurück führt zum Einstieg
   assert.equal(await p.locator('#trAll').getAttribute('aria-expanded'),'true');assert.equal(await p.evaluate(()=>SEITEN.stack.length),0,'Keine neue Seite');assert.ok(await p.locator('#trPick').isVisible());if(p.viewportSize().width>850)assert.ok(!await p.locator('#trAll').isVisible(),'Am Rechner ist alles offen, ohne Zeile zum Aufklappen');else{const y=await p.evaluate(()=>scrollY);await p.locator('#trAll').click();assert.equal(await p.locator('#trainingFree').count(),0);assert.deepEqual(await p.evaluate(()=>[document.activeElement.id,document.querySelector('#trAll').getAttribute('aria-expanded'),document.querySelector('#trAllW').hidden]),['trAll','false',true]);assert.equal(await p.locator('#trAll~:not(#trAllW)').count(),0,'Darunter steht kein weiterer Link')}
   // 2 · Mit Daten: Fälliges steht vorn, am längsten Fälliges zuerst. Zahlen stammen aus dem gespeicherten Stand.
   await p.evaluate(()=>{
    const D=864e5,now=Date.now(),lm={}
    REP.slice(0,3).forEach((r,i)=>{lm[r.line.name]={n:1,learning:{[r.side+':3']:{seen:true,guided:true,days:['a'],box:1,due:i<2?now-i*D-1000:now+D,attempts:[]}}}})
    ls.set('ot-lm',JSON.stringify(lm));ls.set('ot-endg',JSON.stringify({[ENDG[0].id]:{help:false},[ENDG[1].id]:{help:true}}))
    HJ.s.study={intro:hjToday(5),review:{hold:{id:'holdC',day:hjToday(1)}}}
    const s=lpLoad(),karten=LP_DECK[8].filter(r=>lpActive(8,r));for(let i=0;i<6;i++)s.cards[karten[i][0]]={id:8,next:i<4?hjToday(1):'2999-01-01'};s.rules={0:{next:'2999-01-01'},1:{next:'2999-01-01'}};lpStore(s)
    TV.data={games:Array.from({length:12},(_,i)=>({id:i,summary:{}})),tac:{n:20,rating:1030.4,themes:{}},srv:{}};TV.sk={W:{mot:{hang:4,mate:1}}}
    goTab('heute')
   })
   await main()
   // Drei Stufen: Fälliges steht in „Heute“, hier oben nur Zusätzliches. Den Lernpfad bekommt, wer eine Eröffnung begonnen hat.
   assert.deepEqual(await picks(),['free-taktik','lernpfad','lpStart']);assert.equal(await p.locator('.trAdvice [data-td=advice]').count(),1);assert.equal(await p.locator('#today :is([data-td*=line-],[data-td*=study-hold]):not(#trAllW *)').count(),0,'Oben nichts Fälliges')
   assert.ok(await p.evaluate(()=>{const x=tdPlan().tasks.filter(t=>t.action==='opening').map(t=>'line-'+t.lesson.rep),k=tdFaellig(tdFaelligAlle(tdPlan().tasks)).acts.map(a=>a.t);return[0,1].every(i=>x.includes('line-'+i)||k.includes(trRaw(REP[i].line.name)))}),'Beide Eröffnungen stehen in „Heute“')
   assert.equal(await p.locator('.trStart #lpProbe').count(),0,'Fälliges geht vor');assert.equal(await p.locator('#lpProbe,.trMore').count(),0)
   assert.equal(await p.locator('#today .btn.pri').count(),1,'Genau eine Empfehlung');assert.deepEqual(await bad(),[],'Voll bei '+at);await shot('voll')
   // Ein Ausschnitt nur bei echten Stellungen: vier mal vier Felder, der letzte Zug ist dabei. Themen haben ein Zeichen.
   const arten=s=>p.evaluate(s=>[...document.querySelectorAll(s)].map(a=>[a.querySelectorAll('.mb i').length,a.querySelectorAll('.mb .lm').length>0,!!a.querySelector('.ic')]),s);assert.deepEqual(await arten('#trPick .tdArt'),[[0,false,true],[0,false,true],[16,true,false]])
   // Jeder Ausschnitt zeigt die zuletzt gezogene Figur und genug drumherum.
   if(width===390)assert.deepEqual(await p.evaluate(()=>[8,16,18,19,27].flatMap(id=>LP_DECK[id]).filter(r=>{const a=artRow(r),d=document.createElement('div');d.innerHTML=miniZoom(a.fen,a.flip,a.last);return!d.querySelector('.lm b')||d.querySelectorAll('b').length<4}).map(r=>r[0])),[])
   await p.locator('[data-td=pick-free-taktik]').click();await p.waitForFunction(()=>view==='taktik');await p.locator('#trainingBack').click();assert.equal(await p.evaluate(()=>document.activeElement.dataset.td),'pick-free-taktik','Zurück zur gewählten Karte')
   await all();await p.locator('#trainingFree').waitFor()
   assert.deepEqual(await arten('#trRepeat [data-td=line-0] .tdArt'),[[16,true,false]]);assert.deepEqual(await ids('trRepeat'),['line-1','line-0','study-hold','end-'+await p.evaluate(()=>ENDG[1].id)],'Nur Fälliges und mit Hilfe Gelöstes, das Dringendste steht oben')
   if(lang==='de')assert.deepEqual([await small('line-0'),await small('study-hold')].map(t=>t.replace(/\s+/g,' ')),['Fällig','Zuletzt: gestern'])
   assert.deepEqual(await p.locator('#trAllW .tdBig b').allInnerTexts(),['12','1030','2','3','5','8']);assert.match(await small('lpStart'),/^4 · \S/,'Lernkarten: Anzahl und Thema')
   assert.deepEqual(await bad(),[],'Alle bei '+at);await shot('alle')
   // Die neun festen Zugänge stehen vorn in ihrer Reihe, ohne Wischen
   const fixed=async()=>{for(const [g,all] of [['trGames',['free-own','free-game','free-gegner']],['trPhases',['lernpfad','free-endspiel']],['trRules',['lpStart','free-study']]])assert.ok(await p.locator('#'+g+' .tdShelf').evaluate((e,all)=>{const box=e.getBoundingClientRect(),c=[...e.querySelectorAll('[data-td]')].slice(0,all.length);return c.map(x=>x.dataset.td).join()===all.join()&&c.every(x=>x.getBoundingClientRect().right<=Math.min(box.right,innerWidth)+1)},all),g+' ohne Wischen bei '+at)}
   await fixed()
   // 3 · Jede Karte startet direkt, Zurück führt zur selben Karte an derselben Stelle
   for(const [id,want] of [['line-0',"view==='auto'&&OTRAIN?.name===REP[0].line.name"],['study-hold',"view==='study'&&STUDY.kind==='review'"],['free-endspiel',"view==='endspiel'"],['free-gegner',"$('spsetup')?.checkVisibility()&&view==='training'"]]){
    await p.evaluate(()=>document.addEventListener('pointerdown',()=>{window.__y=scrollY},{capture:true,once:true}))
    await card(id).click();await p.waitForFunction(want)
    if(id==='free-gegner')await p.keyboard.press('Escape');else await p.locator('#trainingBack').click()
    assert.equal(await p.evaluate(()=>document.activeElement.dataset.td),id,'Rückweg zu '+id+' bei '+at)
    assert.ok(Math.abs(await p.evaluate(()=>scrollY-window.__y))<=1,'Scrollstand nach '+id+' bei '+at)
   }
   // Auch wenn freie Übungen dazukommen, bleiben die festen Zugänge ohne Wischen erreichbar.
   await p.evaluate(()=>{window.co=[CO.id,ls.get('ot-coach','')];CO.id='theo';ls.set('ot-coach','theo');goTab('heute')});await train();assert.ok((await ids('trRules')).length>3);await fixed();await p.evaluate(()=>{CO.id=co[0];ls.set('ot-coach',co[1]);goTab('heute')});await train()
   // Frei üben: Vorschau und Aufgabe zeigen dieselbe Stellung. Zeitdruck verrät sie nicht vorab.
   await p.evaluate(()=>{HJ.s.elo=800;SP.c='vera';goTab('heute')});await train()
   const ids2=await p.locator('#trainingFree [data-td]').evaluateAll(b=>b.map(x=>x.dataset.td)),trip=ids2.find(x=>/^trip-/.test(x));assert.equal(ids2.filter(x=>/^trip-/.test(x)).length,4);assert.equal(new Set(ids2).size,ids2.length,'Nichts doppelt');assert.ok((await ids('trTactics')).includes('speed')&&(await ids('trPhases')).includes('clock'));assert.deepEqual(await ids('trOdds'),['vg-n','vg-pp','vg-p','vg-learn'])
   if(lang==='de')assert.equal(await p.locator('#trOdds .tdGroupH small').innerText(),'ohne Wertung')
   assert.equal(await card('speed').locator('.mb').count(),0);assert.equal(await card('vg-n').locator('.mb').count(),1);assert.deepEqual(await bad(),[],'Frei üben bei '+at)
   const seen=await card(trip).locator('.mb b').evaluateAll(b=>b.map(x=>x.className));assert.ok(seen.length)
   for(const [id,want] of [[trip,"TC.p?.lp?.travel&&TC.state==='try'"],['speed',"!!TC.p?.lp?.pace"],['clock',"view==='endspiel'"]]){
    await card(id).click();await p.waitForFunction(want);assert.ok(await p.locator('#sw [data-v="train"].on').count(),'Trainieren bleibt aktiv')
    if(id===trip)assert.ok(await p.evaluate(seen=>{const have=TC.g.board().flat().filter(Boolean).map(x=>x.color+' p'+x.type);return seen.every(k=>{const i=have.indexOf(k);return i>=0&&!!have.splice(i,1)})},seen),'Jede Figur der Vorschau steht in der Aufgabe')
    await p.locator('#trainingBack').click();assert.equal(await p.evaluate(()=>document.activeElement.dataset.td),id)
   }
   const alt=await p.evaluate(()=>ls.get('ot-spsave',''));await card('vg-n').click();await p.waitForFunction(()=>view==='spiel'&&game?.__odds==='n');await p.evaluate(a=>{ls.set('ot-spsave',a);goTab('train');trAll()},alt)
   // Am Rechner hat jede Reihe ihre eigene Fläche, zwei Reihen berühren sich nie
   if(width>850)assert.ok(await p.evaluate(()=>{const g=[...document.querySelectorAll('#trainingFree .tdGroup')],r=g.map(x=>x.getBoundingClientRect()),bg=getComputedStyle(document.body).backgroundColor;return g.every(x=>{const c=getComputedStyle(x).backgroundColor;return c!==bg&&!/^rgba\(.*, 0\)$|transparent/.test(c)})&&g.every(x=>[...x.querySelectorAll('.tdShelf')].every(s=>s.getBoundingClientRect().right<=x.getBoundingClientRect().right-8))&&r.every((a,i)=>r.every((b,j)=>i>=j||a.right+16<=b.left||b.right+16<=a.left||a.bottom+16<=b.top||b.bottom+16<=a.top))}),'Reihen getrennt bei '+at)
   // Aus einem anderen Bereich beginnt die Seite wieder oben
   await card('free-gegner').click();await p.locator('#spsetup [data-spc=lotte]').click();await p.locator('#cpw [data-prtrain^=quiz]').first().click();await p.waitForFunction(()=>view==='gegner'&&PR.data);await p.locator('#trainingBack').click();assert.equal(await p.locator('#cpw .cpname').innerText(),'Lotte','Zurück zu ihrer Seite');await p.locator('#sw [data-v="heute"]').click();await main()
   assert.deepEqual(await p.evaluate(()=>[scrollY,document.activeElement.dataset.td||null]),[0,null])
   // 4 · Lernprobe: angefangen steht sie oben auf „Heute“ und nur dort
   if(!await p.locator('#lpProbe').count()&&!await p.locator('#trainingFree').isVisible())await all();await p.locator('#lpProbe,[data-td=lpProbe]').first().click();await p.waitForFunction(()=>TC.p?.lp?.probe&&TC.state==='try')
   await p.evaluate(()=>{const u=TC.sol[1];tacTap(u.slice(0,2));tacTap(u.slice(2,4))});await p.evaluate(()=>goTab('train'))
   assert.equal(await p.locator('#lpProbe,[data-td=lpProbe]').count(),0);await p.locator('#sw [data-v="heute"]').click();assert.equal(await p.locator('.tdMorgen #tdnext').innerText(),await p.evaluate(()=>T('lp.probe')));await p.locator('#tdLos').click();await p.waitForFunction(()=>TC.p?.lp?.probe&&lpLoad().probe.solved===1&&TC.state==='try');await p.evaluate(()=>goTab('train'))
   // 5 · Eine Erinnerung hat Vorrang vor der Lernprobe. Rivalen führen zu ihrer Karte.
   await p.evaluate(()=>{const s=lpLoad();s.minutes=0;lpStore(s);return bellGo('goalhold')})
   assert.deepEqual(await p.evaluate(()=>[document.activeElement.id,document.querySelectorAll('#today .btn.pri').length,!!document.querySelector('.trMore')]),['bellPractice',1,false])
   if(width<=850&&await p.locator('#trainingFree').isVisible())await p.locator('#trAll').click()
   assert.deepEqual(await bad(),[],'Erinnerung bei '+at)
   await p.locator('#bellPractice').click();await p.waitForFunction(()=>view==='study');await p.locator('#trainingBack').click();assert.equal(await p.locator('#bellPractice').count(),0)
   await p.evaluate(()=>{HJ.s.riv={kai:{lv:0,next:1}};return bellGo('rivalkai')})
   assert.deepEqual(await p.evaluate(()=>[view,document.activeElement.dataset.td,!!SEITEN.stack.length]),['spiel','bot-kai',false])
   // 6 · Kalender unter der Serie auf „Heute“
   await p.locator('#sw [data-v="heute"]').click();await p.locator('#tdStreak').click();assert.equal(await p.locator('#classWeek .trWeek>span').count(),7)
   assert.deepEqual(await p.evaluate(()=>{const r=document.querySelector('#classWeek').getBoundingClientRect();return[r.height>=44,r.right<=innerWidth,document.documentElement.scrollWidth<=innerWidth+1]}),[true,true,true])
   await p.locator('#classWeek').click();assert.equal(await p.locator('#classYear [data-day]').count(),365);await p.locator('#classYear .pgBack').click();assert.equal(await p.evaluate(()=>document.activeElement.id),'classWeek')
   assert.deepEqual(errors,[])
  }finally{await p.close()}
 }
 console.log('PASS: Trainieren mit Kartenreihen, vier Breiten, zwei Farbschemata und Russisch')
}
