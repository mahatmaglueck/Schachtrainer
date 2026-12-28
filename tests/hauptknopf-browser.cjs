/* Noch einmal auf den Hauptknopf des Bereichs, in dem man ist: Man landet auf dessen erster Seite, ganz oben. */
const assert=require('node:assert/strict'),path=require('node:path')
const {alleUebungen,server,seed}=require('./browser-fixture.cjs')
module.exports=async function hauptknopf(browser,out){
 for(const [width,theme] of [[320,'dark'],[390,'light'],[1280,'dark']]){
  seed({state:{lm:{},endg:{}},hero:{pro:true,stgV:1,stg:99,xp:900,done:{dorf1:1,dorf2:2}}})
  const p=await browser.newPage({viewport:{width,height:844},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE'}),errors=[];p.setDefaultTimeout(9000);p.on('pageerror',e=>errors.push(e.stack||e.message))
  await p.addInitScript(()=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:'de',view:'heute',fx:'aus','coach-on':'0'}))localStorage.setItem('ot-'+k,v)})
  await p.goto('http://127.0.0.1:'+server.address().port+'/frame');await p.locator('#tdLos').waitFor();await p.waitForFunction(()=>HJ.synced)
  const tab=t=>p.locator(`#sw [data-v=${t}]`).click(),top=()=>p.evaluate(()=>scrollY),shot=n=>out?p.screenshot({path:path.join(out,`hauptknopf-${n}-${width}-${theme}.jpg`),quality:84}):null
  const auswahl=async was=>{await p.waitForFunction(()=>view==='spiel'&&SPV.sel&&!SPV.d&&SPV.tab==='list');assert.ok(await p.locator('#scur').isVisible(),was);assert.equal(await p.locator('#spsetup').isVisible(),false,was);assert.equal(await p.locator('#spcrumb').isVisible(),false,was);assert.equal(await top(),0,was)}
  try{
   // Spielen: vom Gegner und vom Brett zurück zur Auswahl
   await tab('spielen');await p.evaluate(()=>spSetup());await p.locator('#spsetup').waitFor();await shot('gegner');await tab('spielen');await auswahl('vom Gegner');await shot('auswahl')
   await p.evaluate(()=>{spStart(spOpp('lotte'),'w','off')});await p.waitForFunction(()=>!SPV.sel);await p.evaluate(()=>{game.move('e4');spSave()});await tab('spielen');await auswahl('vom Brett')
   // Die angefangene Partie ist noch da.
   await p.evaluate(()=>spResume());assert.equal(await p.evaluate(()=>game.history()[0]),'e4');await tab('spielen')
   await p.evaluate(()=>oTab('spiel','friends'));await p.waitForFunction(()=>SPV.tab==='friends');await tab('spielen');await auswahl('von den Freunden')
   // Auf der ersten Seite wird nichts neu geladen, nur nach oben gerollt.
   await p.evaluate(()=>{window.__e=rnEpoch;scrollTo(0,200)});await tab('spielen');assert.deepEqual(await p.evaluate(()=>[rnEpoch===__e,scrollY]),[true,0])
   // Eine Live-Partie auf Lichess verlässt man so nicht.
   assert.equal(await p.evaluate(()=>{spStart(spOpp('lotte'),'w','off');LG.id='x';LG.on=true;try{document.querySelector('#sw [data-v=spielen]').click();return SPV.sel}finally{LG.id=null;LG.on=false}}),false);await tab('spielen')
   // Reise: Kapitel, Tagebuch und Minispiel
   const reise=async was=>{await p.waitForFunction(()=>view==='held'&&!HJ.open&&!HJ.diary);await p.locator('#hjAtlas').waitFor();assert.equal(await p.locator('#hjback').count(),0,was);assert.equal(await top(),0,was)}
   await tab('held');await p.locator('#hjAtlas').waitFor();await p.evaluate(()=>jrOpen('dorf'));await p.locator('#hjback').waitFor();await tab('held');await reise('vom Kapitel')
   await p.evaluate(()=>{HJ.diary=true;hjRender()});await tab('held');await reise('vom Tagebuch')
   await p.evaluate(()=>{jrOpen('dorf');mgStart('bauern')});await p.waitForFunction(()=>view==='mini');await tab('held');await reise('vom Minispiel')
   // Die übrigen Bereiche konnten es schon.
   await tab('train');await alleUebungen(p);await p.locator('#trainingFree').waitFor();await tab('train');if(p.viewportSize().width>850)assert.ok(await p.locator('#trainingFree').isVisible(),'Am Rechner bleibt alles offen');else{await p.locator('#trainingFree').waitFor({state:'detached'});assert.ok(await p.locator('#trAll').isVisible())}
   await tab('trainer');await p.locator('#prMine [data-prtab=games]').click();await tab('trainer');await p.waitForFunction(()=>PRT.me==='over')
   assert.deepEqual(errors,[])
  }finally{await p.close()}
 }
 console.log('PASS Hauptknopf: Noch ein Tipp führt zur ersten Seite des Bereichs, die Partie bleibt gespeichert')
}
