/* Was Menschen schicken, sieht man vom ersten Tag an: Rätsel, Einladung und Zug stehen auf „Heute“, und die Benachrichtigung öffnet das Rätsel. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
const FEN='r1bqkb1r/pppp1ppp/2n1p3/4P3/3Pn3/2N2N2/PPP2PPP/R1BQKB1R b KQkq - 0 6'
module.exports=async function freundepost(browser,out){
 seed({state:{lm:{},endg:{}},hero:{pro:true,from:'new',stgV:1,stg:0}})
 const now=Math.floor(Date.now()/1000),brief=id=>({id,fromName:'Jonas',note:'Siehst du die Gabel?',ts:now-900,res:null,fen:FEN,moves:'e4c3 b2c3'})
 const matches=[{id:11,status:'active',myTurn:true,oppName:'Mira',uci:['e2e4','c7c5'],my:'w',updated:now-300},{id:12,status:'open',canJoin:true,oppName:'Jonas',uci:[],my:'b',updated:now-200}]
 const open=async(briefe,hash='')=>{
  const p=await browser.newPage({viewport:{width:390,height:844},locale:'de-DE',reducedMotion:'reduce'}),errors=[]
  p.setDefaultTimeout(12000);p.on('pageerror',e=>errors.push(e.stack||e.message))
  await p.route(/\/api\/(inbox|matches)(\?.*)?$/,r=>r.fulfill({json:/inbox/.test(r.request().url())?{in:briefe,sent:[]}:matches}))
  await p.addInitScript(()=>localStorage.setItem('ot-lang','de'));await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+hash);await p.waitForFunction(()=>MEHR.da&&HJ.synced)
  return{p,errors}
 }
 await Promise.all([
  (async()=>{const {p,errors}=await open([brief(7)]);try{
   await p.locator('[data-row="inbox"]').waitFor();assert.ok(await p.evaluate(()=>stgCur())<2,'ein neuer Nutzer');assert.equal(await p.evaluate(()=>HJ.s.eloN||0),0)
   assert.match(await p.locator('[data-row="inbox"]').innerText(),/Jonas/);assert.match(await p.locator('[data-row="match-12"]').innerText(),/Jonas/);assert.match(await p.locator('[data-row="match-11"]').innerText(),/Mira/)
   assert.equal(await p.locator('[data-row="daily"]').count(),0,'das Tagesrätsel kommt weiter erst später')
   if(out)await p.screenshot({path:path.join(out,'freundepost.png'),fullPage:true})
   assert.deepEqual(errors,[])
  }finally{await p.close()}})(),
  (async()=>{const {p,errors}=await open([brief(7)],'#go=inbox');try{
   await p.waitForFunction(()=>mode==='tactic'&&TC.p?.share===7&&TC.state==='try');assert.equal(await p.evaluate(()=>TC.p.fen),FEN);assert.equal(await p.evaluate(()=>location.hash),'')
   assert.ok(await p.locator('#board cg-board').isVisible());assert.deepEqual(errors,[])
  }finally{await p.close()}})(),
  (async()=>{const {p,errors}=await open([brief(7),brief(8)],'#go=inbox');try{
   await p.locator('#tdZoom [data-sop="8"]').click();await p.waitForFunction(()=>mode==='tactic'&&TC.p?.share===8);assert.deepEqual(errors,[])
  }finally{await p.close()}})(),
 ])
 console.log('PASS: Post von Freunden steht vom ersten Tag an auf „Heute“')
}
