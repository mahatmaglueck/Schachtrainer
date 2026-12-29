/* Lernkarten nach Zugtiefe: Die Zugzahl steht über dem Brett, drei gelöste führen eine Stufe höher, zwei Fehler eine zurück, und der Stand bleibt. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
module.exports=async function zugtiefe(browser,out){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2,dorf3:3,dorf4:4},pro:true,stgV:1,stg:99,elo:700,eloN:12}})
 await Promise.all([['erna','de',390],['fridolin','de',320],['theo','pl',1280]].map(async([trainer,lang,width])=>{
  const p=await browser.newPage({viewport:{width,height:844},reducedMotion:'reduce'}),errors=[],at=' bei '+trainer+' '+lang
  p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.stack||e.message))
  await p.addInitScript(([l,c])=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,coach:c,'coach-on':'1'}))if(localStorage.getItem('ot-'+k)==null)localStorage.setItem('ot-'+k,v)},[lang,trainer])
  const T=(k,o)=>p.evaluate(([k,o])=>lehrSie(T(k,o)),[k,o]),kopf=()=>p.evaluate(()=>TC.p.themes_de[0].replace(/\u00a0/g,' ')),stufe=()=>p.evaluate(()=>lpStufe(lpLoad(),8)),laden=async()=>{await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(lang==='de'?'':'?lang='+lang));await p.waitForFunction(()=>MEHR.da&&HJ.synced)}
  const karte=async()=>{await p.evaluate(()=>{goTab('train');lpFree(8)});await p.waitForFunction(()=>TC.p?.lp?.id===8&&TC.state==='try'&&!TC.busy&&!TC.done);return p.evaluate(()=>[TC.p.id,lpTiefe(8,TC.p.id)])}
  const loesen=async()=>{for(let n=0;n<9&&!await p.evaluate(()=>TC.done);n++){await p.waitForFunction(()=>TC.done||(TC.state==='try'&&!TC.busy));await p.evaluate(()=>{if(TC.done)return;const u=TC.sol[TC.step];tacAttempt({u,mv:TC.g.moves({verbose:true}).find(m=>m.from+m.to+(m.promotion||'')===u)})});await p.waitForFunction(()=>TC.done||(TC.state==='try'&&!TC.busy))}await p.waitForFunction(()=>TC.done)}
  try{
   await laden();assert.equal(await stufe(),1,at)
   // 1 · Drei verschiedene allein gelöst
   const ids=new Set;for(let i=0;i<3;i++){const [id,d]=await karte();assert.equal(d,1);ids.add(id);if(!i){assert.ok((await kopf()).endsWith(' · '+await T('zt.zug')),await kopf());assert.ok(await p.getByText(await kopf(),{exact:true}).filter({visible:true}).count()>0,'Die Zugzahl steht in der Überschrift'+at);if(out)await p.screenshot({path:path.join(out,`zugtiefe-${trainer}-${lang}.png`)})}await loesen();assert.equal((await p.evaluate(()=>TC.msg)).includes(await p.evaluate(s=>esc(s),await p.evaluate(()=>T('zt.hoch')))),i===2,'Nach der dritten sagt es der Trainer'+at)}
   assert.equal(ids.size,3);if(out)await p.screenshot({path:path.join(out,`zugtiefe-hoch-${trainer}-${lang}.png`)})
   // 2 · Der Stand bleibt nach dem Neuladen. Die nächste Karte ist einen Zug tiefer.
   await laden();assert.equal(await stufe(),2,'gemerkt'+at);assert.equal((await karte())[1],2);assert.ok((await kopf()).endsWith(' · '+await T('zt.zuege',{n:2})))
   // 3 · Wer es nicht vorher wissen will, sieht nur das Thema.
   await p.evaluate(()=>ls.set('ot-zugtiefe','zu'));await karte();assert.equal(await kopf(),await p.evaluate(()=>T(LP_SKILLS[7].label)));await p.evaluate(()=>ls.set('ot-zugtiefe','an'))
   // 4 · Zweimal die Lösung gebraucht: eine Stufe zurück, ohne Tadel
   for(let i=0;i<2;i++){await karte();await p.evaluate(()=>{for(let n=0;n<9&&TC.state==='try';n++)tacA()});await p.waitForFunction(()=>TC.done);assert.equal((await p.evaluate(()=>TC.msg)).includes(await p.evaluate(()=>esc(T('zt.runter')))),i===1,'zurück'+at)}
   assert.equal(await stufe(),1);assert.deepEqual(errors,[],at)
  }finally{await p.close()}
 }))
 console.log('PASS: Lernkarten steigen mit der Zugtiefe, drei Trainer, drei Breiten')
}
