/* Eine Gegnerseite für alle Wege: überall dieselbe Auswahl, Zurück führt genau dorthin, woher man kam (Vorgabe von René, 29.12.2026). */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed,tippe}=require('./browser-fixture.cjs')
module.exports=async function choice(browser,out){
 await Promise.all([[390,844,'light','de'],[1280,800,'dark','de'],[320,568,'light','ru']].map(r=>one(browser,out,...r)))
 console.log('PASS: Eine Gegnerseite für alle Wege, drei Breiten')
}
async function one(browser,out,width,height,theme,lang){
 seed({state:{lm:{},endg:{}},hero:{done:{dorf1:1},pro:true,stgV:1,stg:99,elo:1000,eloN:9}})
 const p=await browser.newPage({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE'}),errors=[],at=lang+' '+width
 p.setDefaultTimeout(9000);p.on('pageerror',e=>errors.push(e.stack||e.message))
 const seite=p.locator('#spsetup'),shot=n=>out&&p.screenshot({path:path.join(out,`gegnerwahl-${n}-${lang}-${width}-${theme}.jpg`),quality:84})
 const lage=()=>p.evaluate(()=>({view,y:Math.round(scrollY)}))
 // Ein Weg: antippen, Seite prüfen, zurück. Danach stehen Ansicht, Scrollstand und Fokus wie zuvor
 const weg=async(name,knopf,tab)=>{
  await knopf.scrollIntoViewIfNeeded();const vor=await lage();await knopf.focus();await tippe(knopf);await seite.locator('.sprow,#mtq').first().waitFor()
  assert.deepEqual(await p.evaluate(()=>[scrollY,document.querySelectorAll('#spsetup').length,document.querySelectorAll('.cedw:not(.hide)').length,[...document.querySelectorAll('#spsetup [data-spg]')].map(b=>b.dataset.spg)]),[0,1,0,['reise','spezial','freunde']],name+': dieselbe Seite, kein Fenster '+at)
  assert.equal(await p.locator('#spsetup [data-spg][aria-pressed=true]').getAttribute('data-spg'),tab,name+': Reiter '+at)
  await seite.locator('.pgBack').click();assert.equal(await seite.isVisible(),false);assert.deepEqual(await lage(),vor,name+': zurück an dieselbe Stelle '+at)
  assert.ok(await knopf.evaluate(b=>b===document.activeElement),name+': Fokus wieder auf dem Knopf '+at)
 }
 try{
  await p.addInitScript(l=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus'}))localStorage.setItem('ot-'+k,v)},lang)
  await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(lang==='de'?'':'?lang='+lang));await p.locator('#tdLos').waitFor()
  await p.evaluate(()=>{window.__SERVER=true;window.__NC=window.__NC||{};const a=api;api=async(u,o)=>u==='/api/matches'?[{id:21,status:'active',myTurn:true,opp:'anna',oppName:'Anna',my:'w',uci:['e2e4','e7e5'],updated:Date.now()/1e3}]:a(u,o)})
  // Spielen: Knopf „Gegner“, letzte Kachel, „Freund herausfordern“
  await p.evaluate(()=>goTab('spielen'));await p.locator('#spside [data-td=invite]').waitFor()
  await weg('Spielen, Knopf',p.locator('#scur [data-spw]'),'reise')
  await weg('Spielen, Kachel',p.locator('#spside [data-td=more]'),'reise')
  await weg('Freund herausfordern',p.locator('#spside [data-td=invite]'),'freunde')
  // Trainieren
  await p.evaluate(()=>{goTab('train');trAll()});await weg('Trainieren',p.locator('#trAllW [data-td=free-gegner]'),'reise')
  // Acht Gegner auf einen Blick, zwei nebeneinander, nichts abgeschnitten. Was noch nicht dran ist, steht am Ende
  await p.evaluate(()=>goTab('spielen'));await p.locator('#scur [data-spw]').click();await seite.locator('.sprow').first().waitFor()
  const K=await seite.locator('.sprow').evaluateAll(L=>{const n=document.querySelector('#sw').getBoundingClientRect(),u=n.top>innerHeight/2?n.top:innerHeight;return L.map(e=>{const r=e.getBoundingClientRect();return{t:e.innerText,x:Math.round(r.left),h:Math.round(r.height),da:r.bottom<=u,zu:e.matches('.lockd'),raus:r.right>innerWidth||[...e.querySelectorAll('b,small')].some(t=>t.scrollWidth>t.clientWidth+1&&getComputedStyle(t).display!=='inline'||t.matches('b')&&t.scrollHeight>t.clientHeight+1)}})})
  assert.ok(K.length>=8,'Mindestens acht Gegner');await shot('reise');assert.equal(new Set(K.map(k=>k.h)).size,1,'Alle Karten gleich hoch '+at);assert.deepEqual(K.filter(k=>k.raus),[],'Nichts ragt heraus '+at)
  assert.ok(await seite.locator('[data-spg]').evaluateAll(L=>L.every(b=>b.scrollWidth<=b.clientWidth&&b.getBoundingClientRect().right<=innerWidth)),'Reiter passen '+at)
  if(height>=800)assert.ok(K.filter(k=>k.da).length>=8,'Acht Gegner ohne Scrollen '+at+': '+K.filter(k=>k.da).length);if(width<700)assert.equal(new Set(K.map(k=>k.x)).size,2,'Zwei nebeneinander '+at)
  assert.deepEqual(K.map(k=>k.zu),K.map(k=>k.zu).sort((a,b)=>a-b),'Verschlossene stehen am Ende')
  // Gewählt heißt: steht auf dem goldenen Knopf bereit. Gestartet ist noch nichts
  const wen=await seite.locator('button[data-spc]').last().getAttribute('data-spc');await seite.locator('[data-spc="'+wen+'"]').click();assert.deepEqual(await p.evaluate(()=>[spFrei().id,view,ls.get('ot-spsave',''),SEITEN.stack.length]),[wen,'spiel','',0])
  // Aus der Karte eines Gegners ans Brett: Die Seite darunter ist zu
  await p.locator('#spside [data-td=more]').click();await seite.locator('[data-spc="'+wen+'"]').click();await p.locator('#cpw [data-pract=play]').click();await p.waitForFunction(()=>mode==='play'&&!SPV.sel);assert.deepEqual(await p.evaluate(()=>[SEITEN.stack.length,document.querySelector('#board').checkVisibility()]),[0,true],'Am Brett liegt keine Seite mehr '+at)
  await p.evaluate(()=>{setView('coach');ls.set('ot-spsave','')})
  // Gegner vorbereiten: Kreis „Gegner wechseln“. Ein Tipp wechselt dort und startet nichts
  await p.evaluate(()=>setView('gegner'));await p.waitForFunction(()=>PR.data);const wechsel=p.locator('[data-kr=wahl]');const da=await lage();await tippe(wechsel);await seite.locator('.sprow').first().waitFor();await seite.locator('.pgBack').click();assert.deepEqual([await seite.isVisible(),await lage()],[false,da],'Gegner vorbereiten: zurück an dieselbe Stelle '+at)
  await tippe(wechsel);await seite.locator('[data-spc=lotte]').click();await p.waitForFunction(()=>view==='gegner'&&PR.data&&PR.c.id==='lotte'&&!SEITEN.stack.length)
  assert.doesNotMatch(await p.locator('main').innerText(),/undefined|\b(sp|mt|kz)\.[a-z]/);assert.deepEqual(errors,[],at)
 }catch(e){throw Object.assign(e,{message:e.message+' ('+at+') '+errors.join('\n')})}finally{await p.close()}
}
