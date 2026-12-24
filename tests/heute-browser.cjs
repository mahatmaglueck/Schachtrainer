/* „Heute“ zeigt alles, was heute möglich ist: vier Reihen mit Vorschaukarten, eine Hauptaktion,
   Karten wachsen auf die ganze Seite, kein Fenster, Rückweg nach Heute.
   Server nachgestellt. Jede Messung läuft auch gegen einen absichtlich kaputten Zustand. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
const FEN='r1bqkb1r/pppp1ppp/2n1p3/4P3/3Pn3/2N2N2/PPP2PPP/R1BQKB1R b KQkq - 0 6'
module.exports=async function today(browser,out){
 for(const width of [320,390,430,1280])for(const theme of ['light','dark']){
  seed({state:{lm:{},endg:{}},hero:{done:{dorf1:1},pro:true,stgV:1,stg:99}})
  const p=await browser.newPage({viewport:{width,height:844},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE'}),errors=[],now=Math.floor(Date.now()/1000)
  p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.stack||e.message))
  let server500=false
  const data={daily:{date:'2026-12-23',streak:3,me:null,p:{id:'d1',fen:FEN,moves:'e4c3 b2c3',rating:1450,themes:'fork'},board:[{name:'Mira',ok:true,ms:45000,streak:3},{name:'<b>Jonas</b>',ok:true,ms:71000,help:true}]},
   inbox:{in:[{id:7,fromName:'Jonas',note:'Siehst du die Gabel?',ts:now-9000,res:null,fen:FEN,moves:'e4c3 b2c3'}],sent:[{id:3,toNames:['Mira'],res:{},ts:now-99000}]},
   matches:[{id:11,status:'active',myTurn:true,oppName:'Mira Berger-Hohenstein',uci:['e2e4','c7c5','g1f3','d7d6'],my:'w'},{id:12,status:'active',myTurn:false,oppName:'Wartet selbst',uci:[],my:'b'}]}
  await p.route(/\/api\/(daily|inbox|matches)(\?.*)?$/,r=>server500?r.fulfill({status:500,body:'{}'}):r.fulfill({contentType:'application/json',body:JSON.stringify(data[/(daily|inbox|matches)/.exec(new URL(r.request().url()).pathname)[1]])}))
  const shot=name=>out&&p.screenshot({path:path.join(out,'heute-'+name+'-'+width+'-'+theme+'.jpg'),type:'jpeg',quality:80,fullPage:true})
  const row=id=>p.locator(`[data-td="${id}"]`),home=async()=>{await p.locator('#sw [data-v="heute"]').click();await p.locator('#tdgo').waitFor()}
  try{
   await p.addInitScript(()=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:'de',view:'heute',fx:'aus'}))localStorage.setItem('ot-'+k,v)})
   await p.goto('http://127.0.0.1:'+server.address().port+'/frame')
   await p.evaluate(()=>{HJ.s.riv={kai:{lv:0,next:1}};HJ.s.opp={kai:{w:1,last:1}};ls.set('ot-spsave',JSON.stringify({c:'lotte',m:['e2e4','e7e5','g1f3','b8c6'],side:'w',ts:Date.now()}));tdPlan();const P=JSON.parse(ls.get('ot-today','null'));P.tasks=P.tasks.filter(t=>t.action!=='resume');ls.set('ot-today',JSON.stringify(P));goTab('spielen')})
   await home();await row('match-11').waitFor()
   // 1 · Gruppen in fester Reihenfolge, alles Offene genau einmal, echte Stellungen als Vorschau
   assert.deepEqual(await p.locator('#today .tdGroup').evaluateAll(g=>g.map(x=>x.id)),['tdTrain','tdWaiting','tdBrief','tdTrip'])
   const ids=await p.locator('[data-td]').evaluateAll(b=>b.map(x=>x.dataset.td))
   assert.equal(new Set(ids).size,ids.length);for(const id of ['game','match-11','inbox','rival','daily','episode','week'])assert.ok(ids.includes(id),id+' fehlt')
   assert.ok(!ids.includes('match-12'),'Wer selbst wartet, steht nicht unter „Wartet auf dich“')
   assert.match(await row('daily').innerText(),/Tagesrätsel[\s\S]*1450/);assert.match(await row('game').innerText(),/Lotte[\s\S]*Zug 3/)
   const pieces=id=>row(id).locator('.mb b').count();assert.equal(await pieces('match-11'),32);assert.equal(await pieces('game'),32)
   assert.equal(await pieces('daily'),0,'Vor dem ersten Versuch verrät die Karte keine Stellung, denn die Zeit zählt')
   const boards=()=>p.evaluate(()=>[...document.querySelectorAll('#today .tdCard .mb')].every(m=>{const a=m.closest('.tdArt').getBoundingClientRect(),r=[...m.children].map(x=>x.getBoundingClientRect());return Math.max(...r.map(x=>x.bottom))<=a.bottom+1&&Math.max(...r.map(x=>x.right))<=a.right+1&&Math.abs(r[0].width-r[0].height)<1}))
   assert.ok(await boards(),'Alle acht Reihen sind zu sehen')
   await p.evaluate(()=>{document.querySelector('.tdCard .mb').style.height='140%'});assert.ok(!await boards(),'Die Messung erkennt abgeschnittene Bretter');await p.evaluate(()=>{document.querySelector('.tdCard .mb').style.height=''})
   const measure=()=>p.evaluate(()=>{
    const v=e=>e.getClientRects().length>0,bad=[]
    for(const e of document.querySelectorAll('#today button,#today b,#today small,#today h2,#today h3,#today h4,#today p')){if(!v(e)||e.closest('.mb')||e.id==='tdTripH')continue;const r=e.getBoundingClientRect(),shelf=e.closest('.tdShelf')
     // In der Reihe darf eine Karte rechts hinausragen, ihr Text aber nie aus der Karte.
     const box=shelf?e.closest('li').getBoundingClientRect():{left:0,right:innerWidth}
     if(r.left<box.left-1||r.right>box.right+1||e.tagName==='BUTTON'&&r.height<44&&e.id!=='tdcoachname'||e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!=='inline')bad.push((e.id||e.className)+':'+e.textContent.trim().slice(0,24))}
    if(document.documentElement.scrollWidth>innerWidth)bad.push('Seite scrollt seitlich')
    return {bad,gold:[...document.querySelectorAll('#today .btn.pri')].filter(v).map(e=>e.id||Object.keys(e.dataset)[0]),start:document.querySelector('#tdgo').getBoundingClientRect().bottom<=(innerWidth<700?document.querySelector('#sw').getBoundingClientRect().top:innerHeight)}
   })
   assert.deepEqual(await measure(),{bad:[],gold:['tdgo'],start:true},'Breite '+width)
   // Die Länge hängt an den Reihen, nicht an der Schrift des Rechners: jede Gruppe bleibt eine einzige Reihe, egal wie viele Einträge sie hat.
   const rows=()=>p.evaluate(()=>[...document.querySelectorAll('#today .tdShelf')].map(s=>new Set([...s.children].map(c=>Math.round(c.getBoundingClientRect().top))).size))
   assert.deepEqual(await rows(),[1,1,1],'Karten stehen nebeneinander')
   // In einem Zug: Zeichnet „Heute“ zwischendurch neu, wären die angehängten Karten sonst schon weg.
   assert.deepEqual(await p.evaluate(()=>{
    const box=document.querySelector('#tdBrief'),s=box.querySelector('.tdShelf'),tall=()=>box.getBoundingClientRect().height,rows=()=>new Set([...s.children].map(c=>Math.round(c.getBoundingClientRect().top))).size
    const before=tall(),extra=Array.from({length:6},()=>s.lastElementChild.cloneNode(true));s.append(...extra)
    const same=tall()===before;s.style.flexWrap='wrap';const wraps=rows()>1;s.style.flexWrap='';extra.forEach(x=>x.remove())
    return{same,wraps,back:tall()===before}}),{same:true,wraps:true,back:true},'Mehr Einträge machen die Seite nicht länger, die Messung erkennt eine umbrechende Liste')
   await shot('reihen')
   // Gegenprobe: zweiter goldener Knopf und überlaufender Text fallen auf
   await p.evaluate(()=>{document.querySelector('#tdStreak').classList.add('btn','pri');document.querySelector('#tdStreak').style.cssText='min-height:0;height:40px';document.querySelector('[data-td=week] b').style.cssText='display:block;transform:translateX(2000px)'})
   const broken=await measure();assert.ok(broken.gold.length===2&&broken.bad.length>=2,'Die Messung erkennt Fehler');await p.evaluate(()=>{document.querySelector('#tdStreak').classList.remove('btn','pri');document.querySelector('#tdStreak').style.cssText='';document.querySelector('[data-td=week] b').style.cssText=''})
   // Dein Training: auf dem Handy eine Karte in voller Breite. Ein Pfeil nur, wenn dahinter weitere Aufgaben warten.
   if(width<=850){
    const now=()=>p.evaluate(()=>{const s=document.querySelector('#tdTrain .tdShelf'),c=s.querySelector('.tdNow').getBoundingClientRect(),h=document.querySelector('#tdTrain .tdGroupH').getBoundingClientRect(),g=document.querySelector('#tdTrain [data-shelf="1"]');return{full:Math.abs(c.width-h.width)<2,more:s.children.length>1,arrow:!!g.getClientRects().length&&!g.disabled,left:s.scrollLeft}})
    const a=await now();assert.deepEqual([a.full,a.arrow],[true,a.more],'Trainingskarte bei '+width);assert.equal(a.more,true)
    await p.locator('#tdTrain [data-shelf="1"]').click();await p.waitForFunction(()=>{const s=document.querySelector('#tdTrain .tdShelf'),r=s.children[1].getBoundingClientRect();return r.left<innerWidth-60});await p.evaluate(()=>{document.querySelector('#tdTrain .tdShelf').scrollLeft=0})
    // Ohne weitere Aufgabe: gleiche Breite, kein Pfeil. Auch wenn das Gerät keine Maus hat.
    assert.deepEqual(await p.evaluate(()=>{const g=document.querySelector('#tdTrain'),s=g.querySelector('.tdShelf'),extra=[...s.children].slice(1);extra.forEach(x=>x.remove());tdShelfBind(g);const w=s.querySelector('.tdNow').getBoundingClientRect().width,r=[Math.abs(w-g.querySelector('.tdGroupH').getBoundingClientRect().width)<2,g.querySelector('.tdPager').getClientRects().length];s.append(...extra);tdShelfBind(g);return r}),[true,0])
   }
   // 2 · Reihe: angeschnittene Karte zeigt mehr, Ziehen öffnet nichts, Blättern geht auch ohne Ziehen
   const shelf=p.locator('#tdBrief .tdShelf'),left=()=>shelf.evaluate(e=>e.scrollLeft)
   if(await shelf.evaluate(e=>e.scrollWidth>e.clientWidth+4)){
    await shelf.scrollIntoViewIfNeeded();const b=await shelf.boundingBox(),x=b.x+b.width*.7,y=b.y+60
    await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x-90,y,{steps:6});await p.mouse.up();await p.waitForTimeout(60)
    // Je nach Datum stehen drei oder mehr Karten da. Ist wenig Platz zum Ziehen, muss sie bis ans Ende gehen.
    const room=await shelf.evaluate(e=>e.scrollWidth-e.clientWidth);assert.ok(await left()>=Math.min(41,room-2),'Ziehen bewegt die Reihe');assert.ok(!await p.locator('#tdZoom').isVisible(),'Ziehen öffnet keine Karte')
    await shelf.evaluate(e=>{e.scrollLeft=0});await p.waitForTimeout(60)
    const next=p.locator('#tdBrief [data-shelf="1"]');if(await next.isVisible()){await next.click();await p.waitForFunction(m=>document.querySelector('#tdBrief .tdShelf').scrollLeft>=m,Math.min(41,room-2))}else await shelf.evaluate(e=>{e.scrollLeft=e.scrollWidth})
    await p.evaluate(()=>tdListPaint());assert.ok(await left()>0,'Nachladen behält den Stand der Reihe')
   }
   // 3 · Karte wächst auf die Seite: alles darin, kein Fenster, Zurück und Escape führen zur Karte
   for(const id of ['daily','inbox','episode','week','rival','match-11']){
    await row(id).focus();await p.keyboard.press('Enter')
    assert.deepEqual(await p.evaluate(()=>[TDL.open,document.activeElement.id,document.querySelectorAll('.cedw:not(.hide)').length,!!document.querySelector('.tdcolumns').getClientRects().length]),[id,'tdZoomH',0,false])
    const z=await measure2();assert.deepEqual(z.bad,[],id+' bei '+width);assert.ok(z.gold.length<=1,id+': höchstens eine Hauptaktion')
    await shot(id)
    if(id==='week')await p.keyboard.press('Escape');else await p.locator('#tdZoomBack').click()
    assert.deepEqual(await p.evaluate(()=>[TDL.open,document.activeElement.dataset.td,document.querySelector('#tdZoom').hidden]),[null,id,true])
   }
   async function measure2(){return p.evaluate(()=>{const v=e=>e.getClientRects().length>0,bad=[];for(const e of document.querySelectorAll('#tdZoom :is(button,h3,h4,p,b,small,span)')){if(!v(e)||e.closest('.tdArt'))continue;const r=e.getBoundingClientRect();if(r.left<-1||r.right>innerWidth+1||e.tagName==='BUTTON'&&r.height<44)bad.push((e.id||e.className)+':'+e.textContent.trim().slice(0,20))}return {bad,gold:[...document.querySelectorAll('#today .btn.pri')].filter(v)}})}
   // Auch ein Tipp mitten auf das Figurenbild öffnet die Karte, nicht das Profil
   await row('rival').locator('.tdArt').click();assert.deepEqual(await p.evaluate(()=>[TDL.open,document.querySelectorAll('.cedw:not(.hide)').length]),['rival',0]);await p.locator('#tdZoomBack').click()
   await row('daily').click();assert.equal(await p.locator('#tdZoom .hjrank li').count(),2);assert.equal(await p.locator('#tdZoom .hjrank li b b').count(),0,'Namen sicher ausgegeben')
   // Der Reiter „Heute“ schließt die offene Karte
   await p.locator('#sw [data-v="heute"]').click();assert.ok(await p.locator('#tdgo').isVisible())
   await p.locator('#tdStreak').click();assert.match(await p.locator('#tdStreakBox').innerText(),/Tagesziel[\s\S]*0 von 3/);await p.locator('#tdStreak').click();assert.ok(!await p.locator('#tdStreakBox').isVisible())
   // Nachladen stört eine offene Karte nicht
   await row('inbox').click();await p.locator('[data-sop]').focus();await p.evaluate(()=>tdListPaint());assert.equal(await p.evaluate(()=>'sop' in document.activeElement.dataset),true)
   await p.locator('#tdZoomBack').click()
   // 4 · Starten und zurück nach Heute
   for(const id of ['daily','inbox']){
    await row(id).click();await p.locator(id==='inbox'?'[data-sop]':'#tdZoomGo').click()
    await p.locator('#trainingBack').waitFor();await p.waitForFunction(fen=>TC.p?.fen===fen,FEN)
    await p.locator('#trainingBack').click();assert.deepEqual(await p.evaluate(()=>[view,TDL.open]),['heute',null]);assert.ok(await p.locator('#tdgo').isVisible(),'Nach dem Rückweg steht die Übersicht da')
   }
   // Unveränderte Karten bleiben beim Nachladen dieselben, sonst ginge ein Tipp verloren
   assert.ok(await p.evaluate(()=>{const a=document.querySelector('[data-td=week]');tdListPaint();return a===document.querySelector('[data-td=week]')}))
   // Von einer offenen Karte direkt in einen anderen Bereich
   await row('week').click();await p.locator('#sw [data-v="train"]').click();assert.ok(await p.locator('#trPick').isVisible());await home();assert.ok(await p.locator('#tdgo').isVisible())
   // Aus Trainieren gestartet, führt der Rückweg weiter dorthin
   await p.locator('#sw [data-v="train"]').click();await p.locator('[data-td=pick-free-taktik]').click();await p.locator('#trainingBack').click();assert.equal(await p.evaluate(()=>view),'training')
   await home();await row('game').click();await p.locator('#tdZoomGo').click();assert.deepEqual(await p.evaluate(()=>[view,mode,game.history().length]),['spiel','play',4])
   // Revanche: ablehnen räumt die Karte weg, annehmen führt zum Start
   await home();await row('rival').click();await p.locator('[data-rvno]').click();assert.equal(await row('rival').count(),0);assert.ok(await p.locator('#tdgo').isVisible())
   await p.evaluate(()=>{delete HJ.s.riv.kai.no;tdListPaint()});await row('rival').click();await p.locator('[data-rvyes]').click()
   assert.deepEqual(await p.evaluate(()=>new Promise(r=>setTimeout(()=>r([view,SPV.d.c,rvBonus('kai'),document.activeElement.dataset.sp]),50))),['spiel','kai',200,'go'])
   // 5 · Neu für dich: Karte statt Fenster, „Später“ räumt sie weg
   await home();await p.evaluate(()=>{HJ.s.stgQ=[4];HJ.s.stg=6;stgTick()});await p.locator('#stggo').waitFor()
   assert.equal(await p.locator('.cedw:visible').count(),0);await shot('neu');await p.locator('#stglater').click();assert.equal(await p.locator('.tdNews').count(),0)
   // 6 · Leere Gruppen entfallen, ein Serverfehler lässt die Seite stehen
   server500=true
   await p.evaluate(()=>{SO.daily=null;SO.inbox=null;MT.list=null;HJ.s.riv={kai:{lv:0,next:Date.now()+9e9}};ls.set('ot-spsave','');goTab('train')});await home()
   await p.waitForFunction(()=>!document.querySelector('#tdWaiting'));assert.ok(await p.locator('#tdTrip').isVisible()&&await p.locator('#tdgo').isVisible())
   assert.equal(await row('daily').count(),0)
   assert.deepEqual(errors,[])
  }finally{await p.close()}
 }
 // Echtes Touchgerät: Dort sind Pfeile sonst ausgeblendet. Beim Training steht der Pfeil trotzdem, Wischen geht auch.
 seed({state:{lm:{},endg:{}},hero:{done:{dorf1:1},pro:true,stgV:1,stg:99}})
 const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce',locale:'de-DE'}),t=await ctx.newPage()
 try{
  await t.addInitScript(()=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:'de',view:'heute',fx:'aus'}))localStorage.setItem('ot-'+k,v)})
  await t.goto('http://127.0.0.1:'+server.address().port+'/frame?zeit=0');await t.locator('#tdgo').waitFor();await t.locator('#tdTrip').waitFor()
  assert.equal(await t.evaluate(()=>matchMedia('(hover:none)').matches),true);const more=t.locator('#tdTrain [data-shelf="1"]')
  assert.ok(await more.isVisible());assert.equal(await t.locator('#tdBrief [data-shelf="1"]').isVisible(),false);await more.tap();await t.waitForFunction(()=>document.querySelector('#tdTrain .tdShelf').scrollLeft>200)
 }finally{await ctx.close()}
 console.log('PASS: Heute zeigt alles Offene ohne Fenster, vier Breiten und zwei Farbschemata')
}
if(require.main===module)(async()=>{
 const {chromium}=require('playwright')
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||chromium.executablePath(),args:['--no-sandbox']})
 try{await module.exports(browser,process.argv[2])}finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)})
