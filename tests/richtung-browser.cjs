/* Richtung: Profil passt auf einen Handybildschirm. In der Partieanalyse stehen alle Knöpfe an einer Stelle, jeder führt woanders hin,
   und der Pfeil oben führt dorthin zurück, wo man herkam. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
module.exports=async function richtung(browser,out){
 const D=864e5,n=Date.now()
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:n-9*D,dorf2:n-8*D,dorf3:n-7*D,dorf4:n-6*D},pro:true,stgV:1,stg:99,elo:912,eloN:14,q:'Erst denken, dann ziehen.',opp:{lotte:{w:3,l:1},ben:{w:1,l:2}},eloH:[{t:n-20*D,r:810,d:10},{t:n-10*D,r:860,d:50},{t:n-D,r:912,d:52}]}})
 // 390 × 664: so viel zeigt Safari auf einem iPhone, wenn die Adressleiste zu sehen ist.
 await Promise.all([[390,664,'light'],[320,568,'dark'],[1280,800,'light']].map(async([width,height,theme])=>{
  const p=await browser.newPage({viewport:{width,height},colorScheme:theme,locale:'de-DE'}),errors=[],at=width+' × '+height,phone=width===390;p.setDefaultTimeout(9000);p.on('pageerror',e=>errors.push(e.message))
  try{
   await p.route('**/api/games/7',r=>r.fulfill({json:{id:7,pgn:'[Event "Test"]\n[White "Ada"]\n[Black "Ben"]\n[Result "*"]\n\n1. f3 e5 2. g4 Nc6 *',my_color:'b'}}))
   await p.addInitScript(()=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:'de',view:'heute',fx:'aus'}))localStorage.setItem('ot-'+k,v)})
   await p.goto('http://127.0.0.1:'+server.address().port+'/frame');await p.locator('#tdgo').waitFor();await p.waitForFunction(()=>HJ.synced)
   const box=s=>p.locator(s).evaluate(e=>{const r=e.getBoundingClientRect();return{t:Math.round(r.top),b:Math.round(r.bottom)}}),low=()=>p.evaluate(()=>{const n=document.querySelector('#sw').getBoundingClientRect();return n.top>innerHeight/2?n.top:innerHeight})
   const shot=name=>out&&p.screenshot({path:path.join(out,`richtung-${name}-${width}.jpg`),quality:84})
   // 1 · Profil: Bild, Spruch und alles Geschaffte auf einen Blick, auch mit vier Fakten. Danach kommt der Überblick, keine Aufgabe.
   await p.evaluate(()=>{for(let i=0;i<5;i++)tdEvent('tac',{puzzle:'c'+i,themes:[],result:'clean'});goTab('trainer')});await p.locator('.prGrow').waitFor();await p.waitForTimeout(250)
   assert.equal(await p.locator('[data-grow]').count(),4);if(phone)assert.ok((await box('.prGrow')).b<=await low(),'Profilkarte endet bei '+(await box('.prGrow')).b);await shot('profil')
   assert.equal(await p.evaluate(()=>document.querySelector('.prGrow').nextElementSibling.querySelector('h3')?.textContent),'Überblick')
   // 2 · Spielkonto verbinden: Zurück führt wieder oben ins Profil, nicht in die Partienliste.
   await p.locator('[data-prsrc]').click();await p.locator('#impw').waitFor();assert.equal(await p.locator('#gt-acc').isVisible(),true);await p.locator('#impx').click();await p.locator('.prGrow').waitFor()
   assert.deepEqual(await p.evaluate(()=>[view,PV.on,scrollY,document.activeElement.hasAttribute('data-prsrc')]),['coach',false,0,true])
   // 3 · Analyse aus „Meine Partien“ und aus einer Profilkarte: Der Pfeil oben kennt beide Wege.
   const analyse=()=>p.evaluate(()=>{GV.my='b';GV.myKnown=true;GV.op=null;GV.an=['f2f3','e7e5','g2g4','d8h4','e2e4'].map((best,i)=>({cp:i===3?null:0,mate:i===3?-1:null,best,pv:[best],depth:16,src:'Stockfish'}));classify();openZen(true);gRender()})
   await p.evaluate(()=>{goPartien();return pvAnalyse(7)});await analyse();assert.equal(await p.locator('#trainingBack').getAttribute('title'),'Meine Partien')
   await p.locator('#trainingBack').click();assert.deepEqual(await p.evaluate(()=>[view,PV.on]),['coach',true],'Zurück in die Liste')
   await p.evaluate(()=>{GV.srvId=null;prTab('over');prGameOpen(7,'prMine',()=>{setView('coach');prTab('over')})});await p.waitForFunction(()=>GV.srvId===7);await analyse();assert.equal(await p.locator('#trainingBack').getAttribute('title'),'Zurück zum Profil')
   // 4 · Alle Knöpfe an einer Stelle: eine Reihe unter der Zugleiste, ohne Scrollen zu sehen, in jedem Zustand gleich.
   const tools=()=>p.locator('#ztools button:visible').evaluateAll(L=>L.map(b=>{const r=b.getBoundingClientRect();return[b.ariaLabel,Math.round(r.top),Math.round(r.bottom),r.height>=44]}))
   const T0=await tools();assert.deepEqual(T0.map(x=>x[0]),['Üben (1)','Trainer fragen','Teilen','Erklären'].filter(x=>x!=='Teilen'||T0.length===4),at);assert.equal(new Set(T0.map(x=>x[1])).size,1,'Eine Reihe');assert.ok(T0.every(x=>x[3]))
   if(width<700){const nav=await box('#znav');assert.ok(T0[0][1]-nav.b>=0&&T0[0][1]-nav.b<=24,'Direkt unter der Zugleiste');if(phone)assert.ok(T0[0][2]<=await low(),'Ohne Scrollen zu sehen')}
   assert.deepEqual(await p.locator('#zen button:visible').evaluateAll(L=>L.filter(b=>!b.closest('#zkreise,#znav')&&!b.matches('#zcob .sayx')).map(b=>b.id)),[],'Sonst nirgends ein Knopf');await shot('analyse')
   // 5 · Jeder Knopf führt woanders hin.
   const where=()=>p.evaluate(()=>[Z.mode,zOverview()?'Überblick':Z.st,!$('zsheet').classList.contains('hide')].join()),start=await where(),seen=new Set()
   for(const [id,want] of [['zshow','puzzle'],['zgo','analysis,view,false'],['zchatb','analysis,Überblick,true']]){
    // Beim Üben gibt es keine Zugleiste, dann stehen sie direkt unter dem Brett.
    await p.locator('#'+id).click();const w=await where();assert.ok(w.startsWith(want),id+' → '+w);assert.ok(!seen.has(w)&&w!==start,id+' führt an einen eigenen Ort');seen.add(w)
    const T=await p.locator('#zkreise').evaluate(e=>Math.round(e.getBoundingClientRect().top+scrollY));if(width<700)assert.ok(Math.abs(T-await p.evaluate(()=>Math.round(Math.max($('znav').getBoundingClientRect().bottom,$('zboard').getBoundingClientRect().bottom)+scrollY)))<=24,'Bleibt an seinem Platz: '+id)
    if(id==='zchatb')assert.equal(await p.locator('#zsheet #zai').isVisible(),true,'Die KI-Erklärung steht beim Gespräch')
    await p.evaluate(()=>{closeZen();scrollTo(0,0)});assert.equal(await where(),start)
   }
   await p.locator('#trainingBack').click();assert.deepEqual(await p.evaluate(()=>[view,PV.on]),['coach',false],'Zurück ins Profil')
   // 6 · Ohne Auswertung steht an derselben Stelle genau ein Knopf.
   await p.evaluate(()=>{setView('game');loadGame('[White "A"]\n[Black "B"]\n\n1. e4 e5 *');GV.my='w';GV.myKnown=true;gRender()});assert.deepEqual(await p.locator('#zact button:visible').evaluateAll(L=>L.map(b=>b.id||b.dataset.kr||'bt').filter(x=>x!=='bt')),['gstart'])
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,at);assert.deepEqual(errors,[],at)
  }finally{await p.close()}
 }))
 console.log('PASS: Richtung: Profil auf einem Bildschirm, Analyse mit einer Knopfreihe, jeder Weg eigen, Rückwege stimmen')
}
