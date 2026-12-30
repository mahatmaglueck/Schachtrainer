/* Rückkehrende Rivalen im echten Browser: Frage in der Einrichtung, Annehmen, Absagen, Breiten und Farbschemata. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
module.exports=async function rivals(browser,out){
 for(const [width,height] of [[320,568],[390,844],[430,932],[1280,800]])for(const theme of ['light','dark']){
  seed({state:{lm:{},endg:{}},hero:{done:{dorf1:1},pro:true,stgV:1,stg:99}})
  const p=await browser.newPage({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE'}),errors=[]
  p.setDefaultTimeout(8000);p.on('pageerror',e=>errors.push(e.stack||e.message))
  try{
   await p.addInitScript(()=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:'de',view:'heute',fx:'aus'}))localStorage.setItem('ot-'+k,v)})
   await p.goto('http://127.0.0.1:'+server.address().port+'/frame');await p.locator('#tdLos').waitFor()
   const elo=await p.evaluate(()=>{HJ.s.riv={};['kai','ben','mira'].forEach((id,i)=>HJ.s.riv[id]={lv:0,next:i+1});goTab('spielen');return spOpp('ben').elo})
   assert.deepEqual(await p.locator('#spBots [data-td]:has(.hot)').evaluateAll(b=>b.map(x=>x.dataset.td)),['next','bot-kai','bot-ben','bot-mira'],'Nach dem Duell der Geschichte stehen alle Rückkehrer vorn')
   if(out)await p.screenshot({path:path.join(out,'rival-auswahl-'+width+'-'+theme+'.jpg'),quality:84})
   await p.locator('#spside [data-td=more]').click()
   const ben=p.locator('#spsetup [data-spc=ben]')
   assert.equal(await p.locator('#spsetup .rvTag').count(),3)
   await ben.click();await p.locator('#cpw [data-rvyes]').waitFor();const lage=async()=>(await p.waitForFunction(()=>{
    // Nach dem Antippen wird die Seite einmal neu gezeichnet. Gemessen wird erst, was wirklich dasteht.
    const n=document.querySelector('#cpw .prActs'),k=n?.querySelector('.prKreise'),r=n?.firstElementChild?.getBoundingClientRect()
    return k&&r.width>0&&{links:Math.round(r.left),gold:n.firstElementChild.matches('.btn.pri'),reihe:k.getBoundingClientRect().top>=r.bottom}})).jsonValue(),frage=await lage()
   assert.equal(await p.locator('.cedw:visible').count(),0,'Kein Fenster')
   assert.deepEqual(await p.locator('#cpw .btn.pri:visible').evaluateAll(b=>b.map(x=>x.hasAttribute('data-rvyes'))),[true],'Annehmen ist die einzige Hauptaktion')
   assert.equal(await p.locator('#cpw [data-pract=play],#cpw [data-rvno]').count(),0,'Kein zweiter Start, kein eigenes Nein')
   assert.deepEqual(await p.locator('#cpw .ced-b').evaluate(el=>[...el.querySelectorAll('.cpq,.rvElo,.prActs button')].filter(b=>{const r=b.getBoundingClientRect();return r.left<0||r.right>innerWidth+1||b.tagName==='BUTTON'&&r.height<44||b.scrollWidth>b.clientWidth+1}).map(b=>b.className||b.textContent)),[],'Alles passt bei '+width)
   if(out)await p.screenshot({path:path.join(out,'rival-frage-'+width+'-'+theme+'.jpg'),quality:84})
   await p.locator('#cpw .pgBack').first().click();await ben.click();await p.locator('#cpw [data-pract=play]').waitFor()
   assert.deepEqual(await lage(),frage,'„Annehmen“ steht genau dort, wo sonst „Spielen“ steht')
   assert.equal(await p.evaluate(()=>spOpp('ben').elo),elo,'„Zurück“ ändert nichts')
   await p.locator('[data-rvgo=ben]').click();await p.locator('#cpw [data-rvyes]').click()
   assert.equal(await p.evaluate(()=>spOpp('ben').elo),elo+200)
   assert.ok(await p.locator('#cpw [data-pract=play]').evaluate(b=>new Promise(r=>setTimeout(()=>r(b===document.activeElement),50))),'Nach dem Annehmen liegt der Fokus auf dem Start')
   await p.locator('#cpw .pgBack').first().click();assert.ok((await ben.innerText()).includes((elo+200).toLocaleString('de')),'Die Liste nennt die neue Stärke')
   if(out)await p.screenshot({path:path.join(out,'rival-liste-'+width+'-'+theme+'.jpg'),quality:84})
   assert.deepEqual(errors,[])
  }finally{await p.close()}
 }
 console.log('PASS: Rückkehrer fragen auf ihrer Karte, vier Breiten')
}
