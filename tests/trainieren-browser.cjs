/* „Trainieren“ im echten Browser: Wiederholen, Üben, Grundlagen und Anwendung als Karten, Rückweg zur selben Karte. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
module.exports=async function train(browser,out){
 const runs=[];for(const s of [[320,568],[390,844],[768,1024],[1280,800]])for(const theme of ['light','dark'])runs.push([...s,theme,'de'])
 runs.push([320,568,'light','ru'])
 for(const [width,height,theme,lang] of runs){
  seed({state:{lm:{},endg:{}},hero:{done:{dorf1:1},pro:true,stgV:1,stg:99}})
  const p=await browser.newPage({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE'}),errors=[],at=lang+' '+width
  p.setDefaultTimeout(8000);p.on('pageerror',e=>errors.push(e.stack||e.message))
  const card=id=>p.locator(`#today [data-td="${id}"]`),ids=g=>p.locator(`#${g} [data-td]`).evaluateAll(b=>b.map(x=>x.dataset.td)),small=id=>card(id).locator('small').innerText()
  const train=()=>p.locator('#sw [data-v="train"]').click()
  const shot=n=>out&&p.screenshot({path:path.join(out,`trainieren-${n}-${lang}-${width}-${theme}.jpg`),quality:84,fullPage:true})
  const bad=()=>p.evaluate(()=>{
   const out=[];if(document.documentElement.scrollWidth>innerWidth+1)out.push('Seite zu breit')
   for(const c of document.querySelectorAll('#today .tdCard')){const a=c.getBoundingClientRect();for(const e of c.querySelectorAll('.tdtx b,.tdtx small')){const g=document.createRange();g.selectNodeContents(e);for(const r of g.getClientRects())if(r.right>a.right+1||r.bottom>a.bottom+1)out.push(e.textContent)}}
   for(const e of document.querySelectorAll('#today :is(.btn,.pvlink)')){const r=e.getBoundingClientRect();if(r.width&&(r.height<44||r.right>innerWidth+1))out.push('Knopf: '+(e.textContent||e.ariaLabel))}
   for(const h of document.querySelectorAll('#today h3')){const r=h.getBoundingClientRect(),n=h.nextElementSibling.getBoundingClientRect();if(r.right>innerWidth||n.width&&n.top<r.bottom&&n.left<r.right-1&&n.left>r.left)out.push('Überschrift: '+h.textContent)}
   return out})
  try{
   await p.addInitScript(l=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus'}))localStorage.setItem('ot-'+k,v)},lang)
   await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(lang==='de'?'':'?lang='+lang));await p.locator('#tdgo').waitFor()
   // 1 · Ohne Daten: keine leere Reihe, die Lernprobe hat Vorrang, jede Karte sagt, worum es geht
   await train();await p.locator('#trainingFree').waitFor()
   assert.deepEqual(await p.locator('#trainingFree .tdGroup').evaluateAll(g=>g.map(x=>x.id)),['trGames','trTactics','trPhases','trRules'])
   assert.equal(await p.locator('.trStart #lpProbe').count(),1);assert.equal(await p.locator('#lpProbe').count(),1)
   assert.ok(await p.locator('#today .tdCard').evaluateAll(c=>c.every(x=>x.querySelector('small')?.textContent.trim())))
   assert.deepEqual(await bad(),[],'Leer bei '+at);await shot('leer')
   // 2 · Mit Daten: Fälliges steht vorn, am längsten Fälliges zuerst. Zahlen stammen aus dem gespeicherten Stand.
   await p.evaluate(()=>{
    const D=864e5,now=Date.now(),lm={}
    REP.slice(0,3).forEach((r,i)=>{lm[r.line.name]={n:1,learning:{[r.side+':3']:{seen:true,guided:true,days:['a'],box:1,due:i<2?now-i*D-1000:now+D,attempts:[]}}}})
    ls.set('ot-lm',JSON.stringify(lm));ls.set('ot-endg',JSON.stringify({[ENDG[0].id]:{help:false},[ENDG[1].id]:{help:true}}))
    HJ.s.study={intro:hjToday(5),review:{hold:{id:'holdC',day:hjToday(1)}}}
    const s=lpLoad();for(let i=0;i<6;i++)s.cards['k'+i]={id:1,next:i<4?hjToday(1):'2999-01-01'};s.rules={0:{next:'2999-01-01'},1:{next:'2999-01-01'}};lpStore(s)
    TV.data={games:Array.from({length:12},(_,i)=>({id:i,summary:{}})),tac:{n:20,rating:1030.4,themes:{}},srv:{}};TV.sk={W:{mot:{hang:4,mate:1}}}
    goTab('heute')
   })
   await train()
   assert.deepEqual(await ids('trRepeat'),['line-0','study-hold','end-'+await p.evaluate(()=>ENDG[1].id)],'Nur Fälliges und mit Hilfe Gelöstes, das Dringendste steht oben')
   assert.equal(await p.locator('.trAdvice [data-td=line-1]').count(),1)
   if(lang==='de')assert.deepEqual([await small('line-0'),await small('study-hold')].map(t=>t.replace(/\s+/g,' ')),['Fällig: heute','Zuletzt: gestern'])
   assert.deepEqual(await p.locator('#today .tdBig b').allInnerTexts(),['12','1030','2','3','5','8','4'])
   assert.equal(await p.locator('.trStart #lpProbe').count(),0,'Fälliges geht vor');assert.ok(await p.locator('.trMore #lpProbe').isVisible())
   assert.equal(await p.locator('#today .btn.pri').count(),1,'Genau eine Empfehlung')
   assert.deepEqual(await bad(),[],'Voll bei '+at);await shot('voll')
   // Die neun festen Zugänge stehen vorn in ihrer Reihe, ohne Wischen
   const fixed=async()=>{for(const [g,all] of [['trGames',['free-own','free-game','free-gegner']],['trPhases',['free-auto','free-endspiel','lernpfad']],['trRules',['lpStart','classRule','free-study']]])assert.ok(await p.locator('#'+g+' .tdShelf').evaluate((e,all)=>{const box=e.getBoundingClientRect(),c=[...e.querySelectorAll('[data-td]')].slice(0,all.length);return c.map(x=>x.dataset.td).join()===all.join()&&c.every(x=>x.getBoundingClientRect().right<=Math.min(box.right,innerWidth)+1)},all),g+' ohne Wischen bei '+at)}
   await fixed()
   // 3 · Jede Karte startet direkt, Zurück führt zur selben Karte an derselben Stelle
   for(const [id,want] of [['line-1',"view==='auto'&&OTRAIN?.name===REP[1].line.name"],['study-hold',"view==='study'&&STUDY.kind==='review'"],['classRule',"TC.p?.lp?.rule!=null"],['free-endspiel',"view==='endspiel'"],['free-gegner',"view==='gegner'"]]){
    await p.evaluate(()=>document.addEventListener('pointerdown',()=>{window.__y=scrollY},{capture:true,once:true}))
    await card(id).click();await p.waitForFunction(want)
    await p.locator('#trainingBack').click()
    assert.equal(await p.evaluate(()=>document.activeElement.dataset.td),id,'Rückweg zu '+id+' bei '+at)
    assert.ok(Math.abs(await p.evaluate(()=>scrollY-window.__y))<=1,'Scrollstand nach '+id+' bei '+at)
   }
   // Auch wenn freie Übungen dazukommen, bleiben die festen Zugänge ohne Wischen erreichbar.
   await p.evaluate(()=>{window.co=[CO.id,ls.get('ot-coach','')];CO.id='theo';ls.set('ot-coach','theo');goTab('heute')});await train();assert.ok((await ids('trRules')).length>3);await fixed();await p.evaluate(()=>{CO.id=co[0];ls.set('ot-coach',co[1]);goTab('heute')});await train()
   // Frei üben: Vorschau und Aufgabe zeigen dieselbe Stellung. Zeitdruck verrät sie nicht vorab.
   await p.evaluate(()=>{HJ.s.elo=800;SP.c='vera';goTab('heute')});await train()
   const all=await p.locator('#trainingFree [data-td]').evaluateAll(b=>b.map(x=>x.dataset.td)),trip=all.find(x=>/^trip-/.test(x));assert.equal(all.filter(x=>/^trip-/.test(x)).length,4);assert.equal(new Set(all).size,all.length,'Nichts doppelt');assert.ok((await ids('trTactics')).includes('speed')&&(await ids('trPhases')).includes('clock'));assert.deepEqual(await ids('trOdds'),['vg-n','vg-pp','vg-p','vg-learn'])
   if(lang==='de')assert.equal(await p.locator('#trOdds .tdGroupH small').innerText(),'ohne Wertung')
   assert.equal(await card('speed').locator('.mb').count(),0);assert.equal(await card('vg-n').locator('.mb').count(),1);assert.deepEqual(await bad(),[],'Frei üben bei '+at)
   const seen=await card(trip).locator('.mb b').count()
   for(const [id,want] of [[trip,"TC.p?.lp?.travel&&TC.state==='try'"],['speed',"!!TC.p?.lp?.pace"],['clock',"view==='endspiel'"]]){
    await card(id).click();await p.waitForFunction(want);assert.ok(await p.locator('#sw [data-v="train"].on').count(),'Trainieren bleibt aktiv')
    if(id===trip)assert.equal(await p.evaluate(()=>TC.g.fen().split(' ')[0].replace(/[^a-z]/gi,'').length),seen,'Gleich viele Figuren wie in der Vorschau')
    await p.locator('#trainingBack').click();assert.equal(await p.evaluate(()=>document.activeElement.dataset.td),id)
   }
   await card('vg-n').click();await p.locator('#ngw').waitFor();await p.locator('#ngno').click();assert.equal(await p.evaluate(()=>TR.back),null)
   // Am Rechner hat jede Reihe ihre eigene Fläche, zwei Reihen berühren sich nie
   if(width>850)assert.ok(await p.evaluate(()=>{const g=[...document.querySelectorAll('#trainingFree .tdGroup')],r=g.map(x=>x.getBoundingClientRect()),bg=getComputedStyle(document.body).backgroundColor;return g.every(x=>{const c=getComputedStyle(x).backgroundColor;return c!==bg&&!/^rgba\(.*, 0\)$|transparent/.test(c)})&&g.every(x=>[...x.querySelectorAll('.tdShelf')].every(s=>s.getBoundingClientRect().right<=x.getBoundingClientRect().right-8))&&r.every((a,i)=>r.every((b,j)=>i>=j||a.right+16<=b.left||b.right+16<=a.left||a.bottom+16<=b.top||b.bottom+16<=a.top))}),'Reihen getrennt bei '+at)
   // Aus einem anderen Bereich beginnt die Seite wieder oben
   await card('free-gegner').click();await p.locator('#sw [data-v="heute"]').click();await train()
   assert.deepEqual(await p.evaluate(()=>[scrollY,document.activeElement.dataset.td||null]),[0,null])
   // 4 · Lernprobe: angefangen steht sie oben, mit Stand
   await p.locator('#lpProbe').click();await p.waitForFunction(()=>TC.p?.lp?.probe&&TC.state==='try')
   await p.evaluate(()=>{const u=TC.sol[1];tacTap(u.slice(0,2));tacTap(u.slice(2,4))});await p.evaluate(()=>goTab('train'))
   assert.ok(await p.locator('.trStart #lpProbe').isVisible());assert.match(await p.locator('.trStart p').innerText(),/1\D+6/)
   // 5 · Eine Erinnerung hat Vorrang vor der Lernprobe. Rivalen führen zu ihrer Karte.
   await p.evaluate(()=>{const s=lpLoad();s.minutes=0;lpStore(s);return bellGo('goalhold')})
   assert.deepEqual(await p.evaluate(()=>[document.activeElement.id,document.querySelectorAll('#today .btn.pri').length,!!document.querySelector('.trMore #lpProbe')]),['bellPractice',1,true])
   assert.deepEqual(await bad(),[],'Erinnerung bei '+at)
   await p.locator('#bellPractice').click();await p.waitForFunction(()=>view==='study');await p.locator('#trainingBack').click();assert.equal(await p.locator('#bellPractice').count(),0)
   await p.evaluate(()=>{HJ.s.riv={kai:{lv:0,next:1}};return bellGo('rivalkai')})
   assert.deepEqual(await p.evaluate(()=>[view,document.activeElement.dataset.td,SPV.d]),['spiel','bot-kai',null])
   // 6 · Kalender unter der Serie auf „Heute“
   await p.locator('#sw [data-v="heute"]').click();await p.locator('#tdStreak').click();assert.equal(await p.locator('#classWeek .trWeek>span').count(),7)
   assert.deepEqual(await p.evaluate(()=>{const r=document.querySelector('#classWeek').getBoundingClientRect();return[r.height>=44,r.right<=innerWidth,document.documentElement.scrollWidth<=innerWidth+1]}),[true,true,true])
   await p.locator('#classWeek').click();assert.equal(await p.locator('#classYear [data-day]').count(),365);await p.locator('#classYear .pgBack').click();assert.equal(await p.evaluate(()=>document.activeElement.id),'classWeek')
   assert.deepEqual(errors,[])
  }finally{await p.close()}
 }
 console.log('PASS: Trainieren mit Kartenreihen, vier Breiten, zwei Farbschemata und Russisch')
}
