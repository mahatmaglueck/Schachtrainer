/* Eigener Browserkontext, damit die fünf Karten keine anderen Tests beeinflussen. */
const assert=require('node:assert/strict')
const {server,seed}=require('./browser-fixture.cjs')
module.exports=async function cards(browser){
 seed({state:{lm:{},endg:{}},hero:{done:{dorf1:1},pro:true,stgV:1,stg:6}})
 const p=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce',locale:'de-DE'})
 const errors=[],results=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('request',r=>{if(r.url().includes('/tactics/result'))results.push(r.url())})
 p.setDefaultTimeout(10000)
 try{
  await p.addInitScript(()=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:'de',view:'heute',fx:'aus'}))localStorage.setItem('ot-'+k,v)})
  await p.goto('http://127.0.0.1:'+server.address().port+'/frame')
  await p.locator('#tdPreview').click()
  const minutes=p.locator('[data-lpmin="5"]')
  await minutes.evaluate(b=>b.closest('details').open=true)
  await minutes.click()
  await p.locator('#trainingStart').click()
  for(let i=1;i<=5;i++){
   await p.waitForFunction(()=>TC.p?.lp&&TC.state==='try')
   await p.evaluate(()=>{const u=TC.sol[1];tacTap(u.slice(0,2));tacTap(u.slice(2,4))})
   assert.equal(await p.evaluate(()=>tdPlan().tasks.find(t=>t.action==='lp').solved),i)
   await p.locator('#prepb:visible, #navnext:visible').first().click()
  }
  await p.locator('#trainingFree').waitFor({state:'attached'})
  assert.equal(await p.evaluate(()=>Object.keys(lpLoad().cards).length),5)
  assert.deepEqual(results,[])
  assert.deepEqual(errors,[])
  console.log('PASS: fünf persönliche Karten im mobilen Browser ohne Taktikwertung')
 }finally{await p.close()}
}
