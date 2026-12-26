/* ✕ an jeder Sprechblase am Brett: schließt, bleibt beim Neuzeichnen zu, neue Worte öffnen sie wieder. Wer am Zug ist, bleibt zu lesen. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
module.exports=async function closeBubbles(browser,out){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2,dorf3:3},pro:1,stgV:1,stg:99,elo:900,eloN:14}})
 await Promise.all([[320,640,'light','de'],[390,844,'dark','ru'],[1280,900,'light','de']].filter(r=>!process.env.NUR||r[0]===+process.env.NUR).map(async([width,height,theme,lang])=>{
  const p=await browser.newPage({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE'}),errors=[],at=' bei '+lang+' '+width
  p.setDefaultTimeout(9000);p.on('pageerror',e=>errors.push(e.stack||e.message))
  try{
   await p.addInitScript(l=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus',coach:'erna','coach-on':'1'}))localStorage.setItem('ot-'+k,v)},lang)
   await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(lang==='de'?'':'?lang='+lang));await p.locator('#tdgo').waitFor();await p.waitForFunction(()=>HJ.synced)
   const trainer=p.locator('#otext .cobub>.cotx'),gegner=p.locator('#otext .obub>.obtx')
   // 1 · Minispiel: Gegner und Trainer haben jeder ihr ✕ und schließen einzeln
   await p.evaluate(()=>{HJ.s.mg||={};HJ.s.mg.bauern={lv:0};mgStart('bauern');MGS.say='Diesmal komme ich durch!';MGS.co='Zähle die Schritte.';draw()});await trainer.waitFor();assert.equal(await p.locator('#otext .sayx:visible').count(),2,'Zwei Blasen, zwei ✕'+at);if(out)await p.screenshot({path:path.join(out,`chatkreuz-${lang}-${width}-${theme}.jpg`),quality:86})
   await trainer.locator('.sayx').click();await trainer.waitFor({state:'hidden'});await p.evaluate(()=>{draw();draw()});assert.equal(await trainer.isVisible(),false,'Bleibt beim Neuzeichnen zu'+at)
   await gegner.locator('.sayx').click();assert.deepEqual(await gegner.evaluate(e=>[e.querySelector('p').getClientRects().length,!!e.querySelector('.obst').getClientRects().length,e.querySelector('.sayx').getClientRects().length]),[0,true,0],'Worte weg, Zugrecht bleibt'+at)
   await p.evaluate(()=>{MGS.co='Welcher Bauer hat freie Bahn?';draw()});await trainer.waitFor();assert.equal(await trainer.locator('.sayx').isVisible(),true,'Neue Worte öffnen die Blase'+at)
   // 2 · Taktik: Tipp schließen, die nächste Hilfe erscheint wieder
   await p.evaluate(()=>{window.__SERVER=true;tvGo('tac')});await p.waitForFunction(()=>TC.state==='try'&&!TC.busy);await p.locator('#prepa').click();await trainer.waitFor();await trainer.locator('.sayx').click();await trainer.waitFor({state:'hidden'});await p.locator('#prepa').click();await trainer.waitFor()
   assert.deepEqual(errors,[])
  }catch(e){throw Object.assign(e,{message:e.message+at+' '+errors.join('\n')})}finally{await p.close()}
 }))
 console.log('PASS: Jede Sprechblase am Brett hat ihr ✕, schließt und kommt mit neuen Worten wieder, drei Breiten und Russisch')
}
