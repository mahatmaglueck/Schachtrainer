/* „Heute“ zeigt alles, was heute möglich ist: vier Gruppen, eine Hauptaktion, kein Fenster, Rückweg nach Heute.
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
   matches:[{id:11,status:'active',myTurn:true,oppName:'Mira Berger-Hohenstein',uci:Array(26).fill('e2e4'),my:'w'},{id:12,status:'active',myTurn:false,oppName:'Wartet selbst',uci:[],my:'b'}]}
  await p.route(/\/api\/(daily|inbox|matches)(\?.*)?$/,r=>server500?r.fulfill({status:500,body:'{}'}):r.fulfill({contentType:'application/json',body:JSON.stringify(data[/(daily|inbox|matches)/.exec(new URL(r.request().url()).pathname)[1]])}))
  const shot=name=>out&&p.screenshot({path:path.join(out,'heute-'+name+'-'+width+'-'+theme+'.jpg'),type:'jpeg',quality:80,fullPage:true})
  const row=id=>p.locator(`[data-td="${id}"]`),home=async()=>{await p.locator('#sw [data-v="heute"]').click();await p.locator('#tdgo').waitFor()}
  try{
   await p.addInitScript(()=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:'de',view:'heute',fx:'aus'}))localStorage.setItem('ot-'+k,v)})
   await p.goto('http://127.0.0.1:'+server.address().port+'/frame')
   await p.evaluate(()=>{HJ.s.riv={kai:{lv:0,next:1}};HJ.s.opp={kai:{w:1,last:1}};ls.set('ot-spsave',JSON.stringify({c:'lotte',m:['e2e4','e7e5','g1f3','b8c6'],side:'w',ts:Date.now()}));tdPlan();const P=JSON.parse(ls.get('ot-today','null'));P.tasks=P.tasks.filter(t=>t.action!=='resume');ls.set('ot-today',JSON.stringify(P));goTab('spielen')})
   await home();await row('match-11').waitFor()
   // 1 · Gruppen in fester Reihenfolge, alles Offene genau einmal
   assert.deepEqual(await p.locator('#today .tdGroup').evaluateAll(g=>g.map(x=>x.id)),['tdTrain','tdWaiting','tdBrief','tdTrip'])
   const ids=await p.locator('[data-td]').evaluateAll(b=>b.map(x=>x.dataset.td))
   assert.equal(new Set(ids).size,ids.length);for(const id of ['game','match-11','inbox','rival','daily','episode','week'])assert.ok(ids.includes(id),id+' fehlt')
   assert.ok(!ids.includes('match-12'),'Wer selbst wartet, steht nicht unter „Wartet auf dich“')
   assert.match(await row('daily').innerText(),/Tagesrätsel[\s\S]*1450/);assert.match(await row('game').innerText(),/Lotte[\s\S]*Zug 3/)
   const measure=()=>p.evaluate(()=>{
    const v=e=>e.getClientRects().length>0,bad=[]
    for(const e of document.querySelectorAll('#today button,#today b,#today small,#today h2,#today h3,#today h4,#today p,#today .tdmin')){if(!v(e))continue;const r=e.getBoundingClientRect()
     if(r.left<-1||r.right>innerWidth+1||e.tagName==='BUTTON'&&r.height<44&&e.id!=='tdcoachname'||e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!=='inline')bad.push(e.className+':'+e.textContent.trim().slice(0,24))}
    return {bad,gold:[...document.querySelectorAll('#today .btn.pri')].filter(v).map(e=>e.id),start:document.querySelector('#tdgo').getBoundingClientRect().bottom<=(innerWidth<700?document.querySelector('#sw').getBoundingClientRect().top:innerHeight)}
   })
   const m=await measure();assert.deepEqual(m,{bad:[],gold:['tdgo'],start:true},'Breite '+width)
   await shot('liste')
   // Gegenprobe: zweiter goldener Knopf und zu breite Zeile fallen auf
   await p.evaluate(()=>{const b=document.querySelector('[data-tdmore]');b.classList.add('pri');document.querySelector('[data-td=week] b').style.cssText='display:block;width:2000px'})
   const broken=await measure();assert.ok(broken.gold.length===2&&broken.bad.length,'Die Messung erkennt Fehler');await p.evaluate(()=>tdListPaint())
   // 2 · Aufklappen: höchstens eine Zeile, Fokus bleibt, nirgends ein Fenster, Namen sicher ausgegeben
   for(const id of ['inbox','rival','week']){
    await row(id).focus();await p.keyboard.press('Enter')
    assert.deepEqual(await p.evaluate(()=>[document.activeElement.dataset.td,[...document.querySelectorAll('.tdFold')].filter(e=>!e.hidden).map(e=>e.id),document.querySelectorAll('.cedw:not(.hide)').length]),[id,['td-'+id],0])
    assert.equal(await row(id).getAttribute('aria-expanded'),'true');assert.deepEqual((await measure()).bad,[],id+' bei '+width)
    await shot(id)
   }
   await p.locator('[data-tdmore=daily]').click();assert.equal(await p.locator('#td-daily li').count(),2);assert.equal(await p.locator('#td-daily li b b').count(),0)
   await p.locator('[data-tdmore=daily]').click();assert.equal(await p.locator('.tdFold:visible').count(),0)
   await p.locator('#tdStreak').click();assert.match(await p.locator('#tdStreakBox').innerText(),/Tagesziel[\s\S]*0 von 3/);await p.locator('#tdStreak').click();assert.ok(!await p.locator('#tdStreakBox').isVisible())
   // 3 · Starten und zurück nach Heute
   for(const id of ['daily','inbox']){
    if(id==='inbox'){await row(id).click();await p.locator('[data-sop]').click()}else await row(id).click()
    await p.locator('#trainingBack').waitFor();await p.waitForFunction(fen=>TC.p?.fen===fen,FEN)
    await p.locator('#trainingBack').click();assert.equal(await p.evaluate(()=>view),'heute')
   }
   // Aus Trainieren gestartet, führt der Rückweg weiter dorthin
   await p.locator('#sw [data-v="train"]').click();await p.locator('#free-taktik').click();await p.locator('#trainingBack').click();assert.equal(await p.evaluate(()=>view),'training')
   await home();await row('game').click();assert.deepEqual(await p.evaluate(()=>[view,mode,game.history().length]),['spiel','play',4])
   // 4 · Revanche: ablehnen räumt die Zeile weg, annehmen führt zum Start
   await home();if(!await p.locator('[data-rvno]').isVisible())await row('rival').click()
   await p.locator('[data-rvno]').click();assert.equal(await row('rival').count(),0)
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
 console.log('PASS: Heute zeigt alles Offene ohne Fenster, vier Breiten und zwei Farbschemata')
}
if(require.main===module)(async()=>{
 const {chromium}=require('playwright')
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||chromium.executablePath(),args:['--no-sandbox']})
 try{await module.exports(browser,process.argv[2])}finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)})
