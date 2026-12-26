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
   await p.goto('http://127.0.0.1:'+server.address().port+'/frame');await p.locator('#tdgo').waitFor()
   const elo=await p.evaluate(()=>{HJ.s.riv={};['kai','ben','mira'].forEach((id,i)=>HJ.s.riv[id]={lv:0,next:i+1});goTab('spielen');return spOpp('ben').elo})
   assert.deepEqual(await p.locator('#spBots [data-td]:has(.hot)').evaluateAll(b=>b.map(x=>x.dataset.td)),['bot-kai','bot-ben','bot-mira'],'Alle Rückkehrer stehen vorn')
   if(out)await p.screenshot({path:path.join(out,'rival-auswahl-'+width+'-'+theme+'.jpg'),quality:84})
   await p.locator('#scur [data-sp=setup],#spside [data-td=more]').first().click()
   const ben=p.locator('#spsetup [data-spc=ben]')
   assert.equal(await p.locator('#spsetup .rvTag').count(),3)
   await ben.click();await p.locator('.rvAsk [data-rvyes]').waitFor()
   assert.equal(await p.locator('.cedw:visible').count(),0,'Kein Fenster')
   assert.deepEqual(await p.locator('#spsetup .btn.pri:visible').evaluateAll(b=>b.map(x=>x.hasAttribute('data-rvyes'))),[true],'Annehmen ist die einzige Hauptaktion')
   assert.deepEqual(await p.locator('.spcfg').evaluate(el=>[...el.querySelectorAll('.ocur,.rvSay,p,button')].filter(b=>{const r=b.getBoundingClientRect();return r.left<0||r.right>innerWidth+1||b.tagName==='BUTTON'&&r.height<44||b.scrollWidth>b.clientWidth+1}).map(b=>b.className||b.textContent)),[],'Alles passt bei '+width)
   if(out)await p.screenshot({path:path.join(out,'rival-frage-'+width+'-'+theme+'.jpg'),quality:84})
   await p.locator('.rvAsk [data-rvno]').click()
   assert.equal(await p.evaluate(()=>spOpp('ben').elo),elo,'Absage ändert nichts')
   await p.locator('[data-rvgo=ben]').click();await p.locator('.rvAsk [data-rvyes]').click()
   assert.equal(await p.evaluate(()=>spOpp('ben').elo),elo+200)
   assert.ok(await p.locator('#spsetup [data-sp=go]').evaluate(b=>new Promise(r=>setTimeout(()=>r(b===document.activeElement),50))),'Nach dem Annehmen liegt der Fokus auf dem Start')
   if(out)await p.screenshot({path:path.join(out,'rival-liste-'+width+'-'+theme+'.jpg'),quality:84})
   assert.deepEqual(errors,[])
  }finally{await p.close()}
 }
 console.log('PASS: Rückkehrer fragen in der Einrichtung, vier Breiten')
}
