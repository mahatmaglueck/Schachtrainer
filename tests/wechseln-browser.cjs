/* Sehr schnell zwischen Aufgaben wechseln: Was für die alte Aufgabe noch unterwegs ist, darf die neue nicht stören. Früher kam „Cannot read properties of null (reading 'lp')“. */
const assert=require('node:assert/strict')
const {server,seed}=require('./browser-fixture.cjs')
module.exports=async function wechseln(browser){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1},pro:true,from:'new',stgV:1,stg:99,elo:1134,eloN:30}})
 const p=await browser.newPage({viewport:{width:390,height:844},locale:'de-DE',reducedMotion:'reduce'}),errors=[]
 p.setDefaultTimeout(12000);p.on('pageerror',e=>errors.push(e.stack||e.message))
 try{
  await p.goto('http://127.0.0.1:'+server.address().port+'/frame');await p.waitForFunction(()=>MEHR.da&&HJ.synced)
  await p.evaluate(()=>{
   window.warte=ms=>new Promise(r=>setTimeout(r,ms))
   window.eigen={fen:'rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2',pre:'b8c6',mine:'f3g5',best:'f1b5',reply:'d8g5',opp:'Lotte',t:'hang',ok:1,line:['f1b5']}
   window.wege={frei:()=>tvGo('tac'),karte:()=>{lpRuleNote(2,()=>{});lpExample(2)},zugzahl:()=>tmStart(2),eigener:()=>grStart(2,{...eigen}),tipp:()=>TC.state==='try'&&tacA(),weiter:()=>tacB(),weg:()=>goTab('heute')}
  })
  // Genau der alte Fall: Die Aufgabe ist weg, bevor der Zug des Gegners kommt
  await p.evaluate(()=>tvGo('tac'));await p.waitForFunction(()=>TC.state==='try')
  await p.evaluate(async()=>{const alt=tacStatus;tacStatus=()=>new Promise(r=>setTimeout(r,1200)).then(alt);tacNext();for(let i=0;i<100&&TC.state!=='intro';i++)await warte(5);TC.len=0;tmStart(2);await warte(1000);tacStatus=alt})
  // Und quer durch alle Wege, jedes Mal nach einer anderen kurzen Pause
  await p.evaluate(async()=>{let z=7;const los=n=>(z=(z*1103515245+12345)%2147483648)%n,k=Object.keys(wege);for(let i=0;i<90;i++){try{wege[k[los(k.length)]]()}catch(e){stErr(e,'Wechsel')}await warte([0,5,30,120,350,720][los(6)])}})
  await p.waitForTimeout(1500)
  assert.deepEqual(await p.evaluate(()=>STERR.map(e=>e.m+' '+e.at)),[],'keine Meldung im Protokoll')
  // Danach geht es normal weiter
  await p.evaluate(()=>{TC.len=0;TC.own=null;tacLeer();tvGo('tac')});await p.waitForFunction(()=>TC.state==='try'&&TC.p&&!TC.p.lp)
  assert.equal(await p.evaluate(()=>TC.g.fen()===TC.startFen&&TC.step===1),true,'Die Aufgabe steht richtig da')
  assert.deepEqual(errors,[])
 }finally{await p.close()}
 console.log('PASS: Schnelles Wechseln zwischen Aufgaben')
}
