/* „Heute“: oben die Liste zum Abhaken, darunter „Außerdem“ mit kleinen Kacheln. Zeilen und Kacheln kommen ohne Knopf aus, ein Tipp genügt.
   Was die Liste am Morgen festhält und wann sie abhakt, prüft tests/faellig-browser.cjs.
   Mehr zu lesen gibt es auf einer ganzen Seite, kein Fenster, Rückweg nach Heute.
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
   matches:[{id:11,status:'active',myTurn:true,oppName:'Mira Berger-Hohenstein',uci:['e2e4','c7c5','g1f3','d7d6'],my:'w',updated:now-300},{id:12,status:'active',myTurn:false,oppName:'Wartet selbst',uci:[],my:'b'}]}
  await p.route(/\/api\/(daily|inbox|matches)(\?.*)?$/,r=>server500?r.fulfill({status:500,body:'{}'}):r.fulfill({contentType:'application/json',body:JSON.stringify(data[/(daily|inbox|matches)/.exec(new URL(r.request().url()).pathname)[1]])}))
  const shot=name=>out&&p.screenshot({path:path.join(out,'heute-'+name+'-'+width+'-'+theme+'.jpg'),type:'jpeg',quality:80,fullPage:true})
  const handy=width<=850,row=id=>p.locator(`[data-row="${id}"]`),mehr=id=>p.locator(`[data-td="${id}"]`),los=id=>p.locator(`[data-row="${id}"] button`),home=async()=>{await p.locator('#sw [data-v="heute"]').click();await p.locator('#tdLos').waitFor()}
  try{
   await p.addInitScript(()=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:'de',view:'heute',fx:'aus'}))localStorage.setItem('ot-'+k,v)})
   await p.goto('http://127.0.0.1:'+server.address().port+'/frame')
   // Die Lernprobe ist gemacht. Vorher steht sie allein oben im Kopf (tests/trainieren-browser.cjs).
   await p.evaluate(()=>{const s=lpLoad();s.probe={cards:[],solved:0,finished:hjToday()};lpStore(s);ls.set('ot-today','null');HJ.s.riv={kai:{lv:0,next:1}};HJ.s.opp={kai:{w:1,last:1}};ls.set('ot-spsave',JSON.stringify({c:'lotte',m:['e2e4','e7e5','g1f3','b8c6'],side:'w',ts:Date.now()-3*864e5}));tdPlan();const P=JSON.parse(ls.get('ot-today','null'));P.tasks=P.tasks.filter(t=>t.action!=='resume');ls.set('ot-today',JSON.stringify(P));goTab('spielen')})
   await home();await row('match-11').waitFor()
   // 1 · Gruppen in fester Reihenfolge, alles Offene genau einmal, echte Stellungen als Vorschau
   assert.deepEqual(await p.locator('#today .tdGroup').evaluateAll(g=>g.map(x=>x.id)),['tdTodo','tdMehr'])
   const ids=await p.locator('[data-row]').evaluateAll(b=>b.map(x=>x.dataset.row))
   assert.equal(new Set(ids).size,ids.length);for(const id of ['game','match-11','inbox','rival','daily','episode','week'])assert.ok(ids.includes(id),id+' fehlt')
   // Lernen steht vorn. In „Außerdem“ zuerst Freunde, die neuesten vorn, dann Reise, was heute dran ist, was Zeit hat, zuletzt Herausforderungen
   const liste=await p.locator('#tdListe>li').evaluateAll(b=>b.map(x=>x.dataset.row)),dazu=ids.filter(i=>!liste.includes(i)&&!/^nar-/.test(i))
   assert.ok(liste.length&&liste.every(i=>/^(task-(opening|tac|end|study|lp|again|own)|line-|study-|gr-|kette|own|bs-|regel|karten|strategie|runde|turm|end-)/.test(i)),'Nur Lernen in der Liste: '+liste);assert.deepEqual(dazu,['match-11','inbox','trip','daily','episode','week','game','rival'])
   // Ohne zu blättern sieht man, was zu tun ist.
   assert.ok(await p.evaluate(()=>document.querySelector('#tdgo').getBoundingClientRect().bottom<=(innerWidth<700?document.querySelector('#sw').getBoundingClientRect().top:innerHeight)),'Die erste Aufgabe ist sofort zu sehen '+width)
   assert.deepEqual(await p.evaluate(()=>[tdcount.textContent,document.querySelectorAll('#tdBalken i').length,document.querySelectorAll('#tdBalken .an').length]),['0 von '+liste.length,liste.length,0])
   {
    // Kommt etwas dazu, bleibt alles andere stehen. Erledigtes verschwindet, seine Seite steht noch hinter der Flamme.
    assert.deepEqual(await p.evaluate(()=>{const alle=()=>[...document.querySelectorAll('#today [data-row]')],alt=alle(),l=MT.list,d=document.querySelector('#tdDazu');d.scrollLeft=88;const weit=d.scrollLeft;MT.list=[{...l[0],id:99,oppName:'Ben',updated:Date.now()/1000},...l];tdListPaint();const r=[d.children[0].dataset.row,alt.every(x=>x.isConnected),d.scrollLeft>=weit];SO.daily.me={ok:true,ms:52000};tdListPaint();r.push(document.querySelectorAll('[data-row=daily]').length);document.querySelector('#tdStreak').click();r.push(!!document.querySelector('#tdStreakBox [data-td=daily]'));document.querySelector('#tdStreakBox [data-td=daily]').click();r.push(document.querySelectorAll('#tdZoom .hjrank li').length);document.querySelector('#tdZoomBack').click();document.querySelector('#tdStreak').click();SO.daily.me=null;MT.list=l;d.scrollLeft=0;tdListPaint();return r}),['match-99',true,true,0,true,2])
    // Herausforderungen stehen ganz unten, die der Weltmeister als letzte: erst Einladung und Revanche, dann Steinitz (Entscheidung von René, 27.12.2026).
    assert.deepEqual(await p.evaluate(()=>{const l=MT.list,d=HJ.s.done;MT.list=[...l,{...l[0],id:77,status:'open',canJoin:true,myTurn:false}];HJ.s.done={...d,heim1:1};tdListPaint();const r=[...document.querySelectorAll('#tdDazu>li')].map(x=>x.dataset.row).slice(-3);MT.list=l;HJ.s.done=d;tdListPaint();return r}),['match-77','rival','wc'])
    // Nicht gelöst, eine Partie gespielt, eine Szene gelesen, alle Freundesrätsel gelöst: für heute erledigt. Übersprungene Szenen zählen nicht.
    assert.deepEqual(await p.evaluate(()=>{const da=()=>['daily','week','trip','inbox'].filter(i=>{tdListPaint();return document.querySelector(`[data-row="${i}"]`)}),r=[da()],C=tdCnt,I=SO.inbox,k=hjActive().k,zug=f=>{f();r.push(da())};zug(()=>{SO.daily.me={ok:false,ms:9000}});zug(()=>{tdCnt=()=>({...C(),games:C().games+1})});zug(()=>{HJ.s.done[k]=Date.now();HJ.s.skip={...HJ.s.skip,[k]:1}});zug(()=>{delete HJ.s.skip[k]});zug(()=>{SO.inbox={...I,in:[]}});SO.daily.me=null;tdCnt=C;delete HJ.s.done[k];SO.inbox=I;tdListPaint();return r}),[['daily','week','trip','inbox'],['week','trip','inbox'],['trip','inbox'],['trip','inbox'],['inbox'],[]])
   }
   assert.ok(!ids.includes('match-12'),'Wer selbst wartet, steht nicht unter „Wartet auf dich“')
   assert.match(await row('daily').innerText(),/Tagesrätsel[\s\S]*1450/i);assert.match(await row('game').innerText(),/Lotte[\s\S]*Zug 3/)
   const pieces=id=>row(id).locator('.mb b').count();assert.equal(await pieces('match-11'),32);assert.equal(await pieces('game'),32)
   assert.equal(await pieces('daily'),0,'Vor dem ersten Versuch verrät die Karte keine Stellung, denn die Zeit zählt')
   const boards=(zuHoch=false)=>p.evaluate(zuHoch=>{const mb=document.querySelector('.tdCard .mb');if(zuHoch)mb.style.height='140%';try{return [...document.querySelectorAll('#today :is(.tdCard,.tdZeile) .mb')].every(m=>{const a=m.closest('.tdArt').getBoundingClientRect(),r=[...m.children].map(x=>x.getBoundingClientRect());return Math.max(...r.map(x=>x.bottom))<=a.bottom+1&&Math.max(...r.map(x=>x.right))<=a.right+1&&Math.abs(r[0].width-r[0].height)<1})}finally{if(zuHoch)mb.style.height=''}},zuHoch)
   assert.ok(await boards(),'Jedes Brett ist ganz zu sehen');assert.ok(!await boards(true),'Die Messung erkennt abgeschnittene Bretter')
   const measure=()=>p.evaluate(()=>{
    const v=e=>e.getClientRects().length>0,bad=[]
    for(const e of document.querySelectorAll('#today button,#today b,#today small,#today h2,#today h3,#today h4,#today p')){if(!v(e)||e.closest('.mb')||e.matches('.vh'))continue;const r=e.getBoundingClientRect(),shelf=e.closest('.tdShelf')
     // In der Reihe darf eine Karte rechts hinausragen, ihr Text aber nie aus der Karte.
     const box=shelf?e.closest('li').getBoundingClientRect():{left:0,right:innerWidth}
     if(r.left<box.left-1||r.right>box.right+1||e.tagName==='BUTTON'&&r.height<44&&e.id!=='tdcoachname'||e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!=='inline'&&!e.closest('.tdTx'))bad.push((e.id||e.className)+':'+e.textContent.trim().slice(0,24))}
    if(document.documentElement.scrollWidth>innerWidth)bad.push('Seite scrollt seitlich')
    return {bad,gold:[...document.querySelectorAll('#today .btn.pri')].filter(v).map(e=>e.id||Object.keys(e.dataset)[0]),start:tdStart().getBoundingClientRect().bottom<=(innerWidth<700?document.querySelector('#sw').getBoundingClientRect().top:innerHeight)}
   })
   assert.deepEqual(await measure(),{bad:[],gold:['tdLos'],start:true},'Breite '+width)
   await shot('reihen')
   // Gegenprobe: zweiter goldener Knopf und überlaufender Text fallen auf
   await p.evaluate(()=>{document.querySelector('#tdStreak').classList.add('btn','pri');document.querySelector('#tdStreak').style.cssText='min-height:0;height:40px';document.querySelector('[data-row=week] b').style.cssText='display:block;transform:translateX(2000px)'})
   const broken=await measure();assert.ok(broken.gold.length===2&&broken.bad.length>=2,'Die Messung erkennt Fehler');await p.evaluate(()=>{document.querySelector('#tdStreak').classList.remove('btn','pri');document.querySelector('#tdStreak').style.cssText='';document.querySelector('[data-row=week] b').style.cssText=''})
   // 2 · Aufbau: Jede Zeile ist ein einziger Schalter über die ganze Breite, alle Zeilen und alle Kacheln sind gleich groß. Höchstens zwei Zeilen Text.
   const bau=()=>p.evaluate(()=>{const Z=[...document.querySelectorAll('#tdListe>li')],K=[...document.querySelectorAll('#tdDazu>li')],mass=e=>{const r=e.getBoundingClientRect();return[Math.round(r.width),Math.round(r.height)]+''},h=document.querySelector('.tdhero').getBoundingClientRect(),L=document.querySelector('#tdListe').getBoundingClientRect()
    return{zeilen:new Set(Z.map(e=>Math.round(e.firstChild.getBoundingClientRect().height))).size,kacheln:new Set(K.map(e=>mass(e.firstChild))).size,schalter:[...Z,...K].every(e=>e.querySelectorAll('button').length===1&&e.firstChild.tagName==='BUTTON'),knopf:document.querySelectorAll('#tdTodo .btn,#tdMehr li .btn').length,voll:Math.abs(L.width-h.width)<2,texte:[...Z,...K].every(e=>e.querySelectorAll('.tdTx>*,.tdtx>*').length<=2),hoch:Math.min(...Z.map(e=>e.firstChild.getBoundingClientRect().height))>=44}})
   assert.deepEqual(await bau(),{zeilen:1,kacheln:1,schalter:true,knopf:0,voll:true,texte:true,hoch:true},'Aufbau '+width)
   await p.evaluate(()=>{document.querySelector('#tdDazu>li').firstChild.style.width='60px'});assert.equal((await bau()).kacheln,2,'Die Messung erkennt ungleiche Kacheln');await p.evaluate(()=>{document.querySelector('#tdDazu>li').firstChild.style.width=''})
   // 3 · Karte wächst auf die Seite: alles darin, kein Fenster, Zurück und Escape führen zur Karte
   for(const id of ['daily','inbox','week','rival']){
    await mehr(id).focus();await p.keyboard.press('Enter')
    assert.deepEqual(await p.evaluate(()=>[TDL.open,document.activeElement.id,document.querySelectorAll('.cedw:not(.hide)').length,!!document.querySelector('#tdTodo').getClientRects().length]),[id,'tdZoomH',0,false])
    const z=await measure2();assert.deepEqual(z.bad,[],id+' bei '+width);assert.ok(z.gold.length<=1,id+': höchstens eine Hauptaktion')
    await shot(id)
    if(id==='week')await p.keyboard.press('Escape');else await p.locator('#tdZoomBack').click()
    assert.deepEqual(await p.evaluate(()=>[TDL.open,document.activeElement.dataset.td,document.querySelector('#tdZoom').hidden]),[null,id,true])
   }
   async function measure2(){return p.evaluate(()=>{const v=e=>e.getClientRects().length>0,bad=[];for(const e of document.querySelectorAll('#tdZoom :is(button,h3,h4,p,b,small,span)')){if(!v(e)||e.closest('.tdArt'))continue;const r=e.getBoundingClientRect();if(r.left<-1||r.right>innerWidth+1||e.tagName==='BUTTON'&&r.height<44)bad.push((e.id||e.className)+':'+e.textContent.trim().slice(0,20))}return {bad,gold:[...document.querySelectorAll('#today .btn.pri')].filter(v)}})}
   // Auch ein Tipp mitten auf das Figurenbild öffnet die Karte, nicht das Profil
   await mehr('rival').locator('.tdArt').click();assert.deepEqual(await p.evaluate(()=>[TDL.open,document.querySelectorAll('.cedw:not(.hide)').length]),['rival',0]);await p.locator('#tdZoomBack').click()
   await mehr('daily').click();assert.equal(await p.locator('#tdZoom .hjrank li').count(),2);assert.equal(await p.locator('#tdZoom .hjrank li b b').count(),0,'Namen sicher ausgegeben')
   // Der Reiter „Heute“ schließt die offene Karte
   await p.locator('#sw [data-v="heute"]').click();assert.ok(await p.locator('#tdgo').isVisible())
   await p.locator('#tdStreak').click();assert.match(await p.locator('#tdStreakBox').innerText(),/Tagesziel[\s\S]*0 von 3/);await p.locator('#tdStreak').click();assert.ok(!await p.locator('#tdStreakBox').isVisible())
   // Nachladen stört eine offene Karte nicht
   await mehr('inbox').click();await p.locator('[data-sop]').focus();await p.evaluate(()=>tdListPaint());assert.equal(await p.evaluate(()=>'sop' in document.activeElement.dataset),true)
   await p.locator('#tdZoomBack').click()
   // 4 · Starten und zurück nach Heute
   for(const id of ['daily','inbox']){
    if(id==='inbox'){await mehr(id).click();await p.locator('[data-sop]').click()}else{await mehr(id).click();await p.locator('#tdZoomGo').click()}
    await p.locator('#trainingBack').waitFor();await p.waitForFunction(fen=>TC.p?.fen===fen,FEN)
    await p.locator('#trainingBack').click();assert.deepEqual(await p.evaluate(()=>[view,TDL.open]),['heute',null]);assert.ok(await p.locator('#tdgo').isVisible(),'Nach dem Rückweg steht die Übersicht da')
   }
   // Unveränderte Karten bleiben beim Nachladen dieselben, sonst ginge ein Tipp verloren
   assert.ok(await p.evaluate(()=>{const a=[...document.querySelectorAll('#today [data-row]')];tdListPaint();return a.every(x=>x.isConnected)}))
   // Von einer offenen Karte direkt in einen anderen Bereich
   await mehr('week').click();await p.locator('#sw [data-v="train"]').click();assert.ok(await p.locator('#trPick').isVisible());await home();assert.ok(await p.locator('#tdgo').isVisible())
   // Aus Trainieren gestartet, führt der Rückweg weiter dorthin
   await p.locator('#sw [data-v="train"]').click();await p.locator('[data-td=pick-free-taktik]').click();await p.locator('#trainingBack').click();assert.equal(await p.evaluate(()=>view),'training')
   await home();await los('game').click();assert.deepEqual(await p.evaluate(()=>[view,mode,game.history().length]),['spiel','play',4])
   // Revanche: ablehnen räumt die Karte weg, annehmen führt zum Start
   await home();await mehr('rival').click();await p.locator('[data-rvno]').click();assert.equal(await row('rival').count(),0);assert.ok(await p.locator('#tdgo').isVisible())
   await p.evaluate(()=>{delete HJ.s.riv.kai.no;tdListPaint()});await mehr('rival').click();await p.locator('[data-rvyes]').click()
   assert.deepEqual(await p.evaluate(()=>new Promise(r=>setTimeout(()=>r([view,prKey,rvLive('kai'),rvBonus('kai'),document.activeElement.dataset.pract]),50))),['spiel','kai',true,0,'play'],'Angenommen, aber ohne Sprung in der Stärke (#351)')
   // Fenster breiter oder schmaler gezogen: Jede Aufgabe und jede Kachel bleibt genau einmal da
   if(width===390&&theme==='light'){await home();const n=await p.locator('#today [data-row]').count();for(const w of [1280,390]){await p.setViewportSize({width:w,height:844});await p.waitForTimeout(150);assert.equal(await p.locator('#today [data-row]').count(),n);assert.equal(await p.locator('#tdgo').count(),1);assert.equal((await bau()).voll,true)}}
   // 5 · Neu für dich: Kachel mit eigener Seite statt Fenster, „Später“ räumt sie weg
   await home();await p.evaluate(()=>{HJ.s.stgQ=[4];HJ.s.stg=6;stgTick()});await row('news').waitFor();await shot('neu-kachel');await mehr('news').click();await p.locator('#stggo').waitFor()
   assert.equal(await p.locator('.cedw:visible').count(),0);await shot('neu');await p.locator('#stglater').click();assert.equal(await row('news').count(),0);assert.equal(await p.evaluate(()=>TDL.open),null,'Danach steht wieder „Heute“ da')
   // 6 · Leere Gruppen entfallen, ein Serverfehler lässt die Seite stehen
   server500=true
   await p.evaluate(()=>{SO.daily=null;SO.inbox=null;MT.list=null;HJ.s.riv={kai:{lv:0,next:Date.now()+9e9}};ls.set('ot-spsave','');goTab('train')});await home()
   await p.waitForFunction(()=>!document.querySelector('[data-row=game],[data-row^=match]'));assert.ok(await row('trip').isVisible()&&await p.locator('#tdgo').isVisible())
   assert.equal(await row('daily').count(),0)
   assert.deepEqual(errors,[])
  }finally{await p.close()}
 }
 // Echtes Touchgerät: Ein Tipp auf die Zeile startet das Training.
 seed({state:{lm:{},endg:{}},hero:{done:{dorf1:1},pro:true,stgV:1,stg:99}})
 const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce',locale:'de-DE'}),t=await ctx.newPage()
 try{
  await t.addInitScript(()=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:'de',view:'heute',fx:'aus'}))localStorage.setItem('ot-'+k,v)})
  await t.goto('http://127.0.0.1:'+server.address().port+'/frame?zeit=0');await t.locator('#tdLos').waitFor();await t.waitForFunction(()=>HJ.synced)
  assert.equal(await t.evaluate(()=>matchMedia('(hover:none)').matches),true);assert.equal(await t.evaluate(()=>{tdGoPlan();const e=document.activeElement;return e.checkVisibility()&&e.id}),'tdLos','Der Fokus steht auf etwas Sichtbarem')
  await t.evaluate(()=>{const s=lpLoad();s.probe={cards:[],solved:0,finished:hjToday()};lpStore(s);ls.set('ot-today','null');tdRender()})
  await t.locator('#tdgo').tap();await t.waitForFunction(()=>view!=='heute'&&document.querySelector('#board').checkVisibility())
 }finally{await ctx.close()}
 console.log('PASS: Heute zeigt alles Offene ohne Fenster, vier Breiten und zwei Farbschemata')
}
if(require.main===module)(async()=>{
 const {chromium}=require('playwright')
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||chromium.executablePath(),args:['--no-sandbox']})
 try{await module.exports(browser,process.argv[2])}finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)})
