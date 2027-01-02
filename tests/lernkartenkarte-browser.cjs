/* Fällige Lernkarten haben auf „Heute“ eine eigene Karte mit der nächsten Stellung (Wunsch von René, 29.12.2026). Ein Tipp startet genau diese Stellung. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
module.exports=async function dueCard(browser,out){
 await Promise.all([[390,844,'light','de'],[390,844,'dark','ru'],[1280,800,'light','de']].map(r=>one(browser,out,...r)))
 console.log('PASS: Lernkarten auf „Heute“ und „Trainieren“, Bild gleich Aufgabe')
}
async function one(browser,out,width,height,theme,lang){
 seed({state:{lm:{},endg:{}},hero:{done:{dorf1:1},pro:true,stgV:1,stg:99,elo:1000,eloN:9}})
 const p=await browser.newPage({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE'}),errors=[],at=lang+' '+width
 p.setDefaultTimeout(9000);p.on('pageerror',e=>errors.push(e.stack||e.message))
 const karte=p.locator('[data-row="karten"]')
 try{
  await p.addInitScript(l=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus'}))localStorage.setItem('ot-'+k,v)},lang)
  await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(lang==='de'?'':'?lang='+lang));await p.locator('#tdLos').waitFor();await p.waitForFunction(()=>MEHR.da)
  assert.equal(await karte.count(),0,'Nichts fällig, keine Karte')
  // Drei Gabeln und ein Grundsatz sind dran. Der Tagesplan enthält sie nicht noch einmal
  const soll=await p.evaluate(()=>{const s=lpLoad(),R=LP_DECK[16].filter(r=>lpActive(16,r));s.minutes=0;s.probe={finished:hjToday(),level:1000};for(let i=0;i<3;i++)s.cards[R[i][0]]={id:16,next:hjToday(3-i)};s.rules={8:{next:hjToday(1)}};lpStore(s);ls.set('ot-heute','null');HJ.s.tl=null;goTab('train');goTab('heute');const x=tdFaelligAlle(tdPlan().tasks),k=x.find(x=>x.id==='karten');return{n:x.filter(x=>TD_KARTEN.includes(x.id)).reduce((a,x)=>a+x.n,0),thema:T('theme.fork'),key:k.c.key}})
  await karte.waitFor();assert.equal(soll.n,4)
  assert.ok((await karte.innerText()).includes(await p.evaluate(n=>T('today.cards',{n}),soll.n)),'Anzahl');assert.ok((await karte.innerText()).includes(soll.thema),'Nächstes Thema');assert.equal(await p.locator('[data-row=karten]').count(),1,'Nur einmal')
  // Ohne Scrollen zu sehen, in einer einzigen Zeile
  assert.ok(await karte.evaluate(e=>{const r=e.getBoundingClientRect(),n=document.querySelector('#sw').getBoundingClientRect();return r.top>=0&&r.bottom<=(n.top>innerHeight/2?n.top:innerHeight)+1&&r.right<=innerWidth}),'Ohne Scrollen sichtbar '+at)
  assert.equal(await p.evaluate(()=>tdListe().filter(x=>TD_KARTEN.includes(x.id)||[T('class.cards'),T('class.rule')].includes(x.t)).length),1,'Eine Zeile für alle Karten')
  if(out)await p.screenshot({path:path.join(out,`lernkartenkarte-heute-${lang}-${width}-${theme}.jpg`),quality:84})
  const bild=await karte.locator('.tdArt .mb b').evaluateAll(L=>L.map(b=>b.className).sort());assert.ok(bild.length>=3,'Echte Stellung');const ganz=await p.evaluate(()=>{const d=document.createElement('div');d.innerHTML=miniBoard(tdListe().find(x=>x.id==='karten').art.fen);return[...d.querySelectorAll('.mb b')].map(b=>b.className).sort()})
  // Die Zeile zeigt einen Ausschnitt, jede Figur darin gehört zur Stellung
  {const rest=[...ganz];for(const b of bild){const i=rest.indexOf(b);assert.ok(i>=0,'Ausschnitt '+b);rest.splice(i,1)}}
  // Ein Tipp startet sofort, und zwar genau die gezeigte Stellung
  await karte.locator('button').click();await p.waitForFunction(()=>TC.p?.lp&&TC.state==='try'&&!TC.busy);assert.equal(await p.evaluate(()=>TC.p.lp.key),soll.key)
  assert.deepEqual(await p.evaluate(()=>{const d=document.createElement('div');d.innerHTML=miniBoard(TC.g.fen());return[...d.querySelectorAll('.mb b')].map(b=>b.className).sort()}),ganz,'Bild und Aufgabe zeigen dieselbe Stellung '+at)
  await p.locator('#trainingBack').click();assert.equal(await p.evaluate(()=>view),'heute','Zurück führt zu „Heute“')
  // Trainieren: eine Kachel für alles, mit Anzahl und Ausschnitt derselben Stellung
  await p.evaluate(()=>{goTab('train');trAll()});const kachel=p.locator('#trAllW [data-td=lpStart]');assert.match(await kachel.locator('small').innerText(),new RegExp('^4 · '+soll.thema+'$'));assert.ok(await kachel.locator('.mb b').count()>=2);assert.equal(await p.locator('[data-td=classRule]').count(),0,'Grundsätze gehören zu den Lernkarten');assert.ok(await kachel.locator('small').evaluate(e=>e.scrollWidth<=e.clientWidth+1),'Text passt '+at)
  assert.ok(await p.locator('#trAllW [data-td=free-endspiel] .mb b').count()>=2,'Die Endspiele zeigen eine Stellung');if(out)await p.screenshot({path:path.join(out,`lernkartenkarte-trainieren-${lang}-${width}-${theme}.jpg`),quality:84})
  await kachel.click();await p.waitForFunction(()=>TC.p?.lp&&TC.state==='try');assert.equal(await p.evaluate(()=>TC.p.lp.key),soll.key,'Dieselbe Karte wie auf „Heute“')
  assert.deepEqual(errors,[],at)
 }catch(e){throw Object.assign(e,{message:e.message+' ('+at+') '+errors.join('\n')})}finally{await p.close()}
}
