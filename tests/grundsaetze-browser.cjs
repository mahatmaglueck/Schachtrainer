/* Grundsätze üben: erst ein Beispiel, dann eigene Stellungen. Nie zweimal dieselbe hintereinander, keine Eröffnung am Tag einer Eröffnung,
   Ausnahmen erst nach drei gelungenen, ein Grundsatz sitzt nach drei verschiedenen Stellungen. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
module.exports=async function grundsaetze(browser,out){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2,dorf3:3,dorf4:4},pro:true,stgV:1,stg:99,elo:900,eloN:12}})
 await Promise.all([['erna','de',390],['fridolin','de',320],['theo','ru',1280]].map(async([trainer,lang,width])=>{
  const p=await browser.newPage({viewport:{width,height:844},reducedMotion:'reduce'}),errors=[],at=' bei '+trainer+' '+lang
  p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.stack||e.message))
  await p.addInitScript(([l,c])=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,coach:c,'coach-on':'1'}))localStorage.setItem('ot-'+k,v)},[lang,trainer])
  const text=()=>p.locator('#otext').innerText(),L=(k,o)=>p.evaluate(([k,o])=>lehrSie(T(k,o)),[k,o]),bereit=()=>p.waitForFunction(()=>TC.state==='try'&&!TC.busy)
  const loese=()=>p.evaluate(()=>{const u=TC.sol[1];tacTap(u.slice(0,2));tacTap(u.slice(2,4));if(u[4])promoPick?.('q')})
  try{
   await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(lang==='de'?'':'?lang='+lang));await p.waitForFunction(()=>MEHR.da&&HJ.synced)
   // 1 · Beim ersten Mal zieht der Trainer selbst und erklärt. Danach heißt der goldene Knopf „Selbst versuchen“.
   await p.evaluate(()=>{goTab('train');lpExample(7)});await p.waitForFunction(()=>TC.p?.lp?.demo&&TC.busy);assert.ok((await text()).includes(await p.evaluate(()=>lehrSie(T('lk.bsp.'+coach().id)))),at);assert.ok((await text()).includes(await L('lp.ask7')))
   await p.waitForFunction(()=>TC.done);assert.ok((await text()).includes(await L('lp.why7')),at);assert.equal((await p.locator('.pri:visible').first().innerText()).trim(),await L('lp.du'));if(out)await p.screenshot({path:path.join(out,`grundsatz-beispiel-${trainer}-${lang}.png`)})
   assert.ok((await p.locator('#olabel').innerText()).includes(await L('audit.result.seen')),at);assert.deepEqual(await p.evaluate(()=>[!!lpLoad().rules[7].next,lpRuleFest(lpLoad().rules[7])]),[false,false],'Das Beispiel zählt nicht')
   // 2 · Drei eigene Stellungen, jede eine andere. Danach sitzt der Grundsatz.
   const keys=[];await p.evaluate(()=>tacB())
   for(let i=0;i<3;i++){if(i)await p.evaluate(()=>lpExample(7));await bereit();keys.push(await p.evaluate(()=>TC.p.lp.row));assert.ok(!keys.at(-1).startsWith('x'),'Ausnahmen kommen später');assert.ok((await text()).includes(await L('lp.ask7')),at)
    assert.equal(await p.evaluate(()=>lpRuleFest(lpLoad().rules[7])),false);await loese();await p.waitForFunction(()=>TC.done);const r=await p.evaluate(()=>[lpLoad().rules[7].next,hjToday(-2)]);if(i<2)assert.ok(r[0]<=r[1],'kommt bald wieder')}
   assert.equal(new Set(keys).size,3);assert.equal(await p.evaluate(()=>lpRuleFest(lpLoad().rules[7])),true)
   // 3 · Alle Grundsätze: zehnmal hintereinander nie dieselbe Stellung, am Tag einer Eröffnung keine aus der Eröffnung
   const lauf=await p.evaluate(()=>{const F=[];for(let i=0;i<22;i++){lpRuleNote(i,()=>{});for(const tag of [false,true]){ls.set('ot-training-events',JSON.stringify({seq:1,items:tag?[{kind:'opening',t:Date.now()}]:[]}));let v='';for(let n=0;n<10;n++){lpExample(i);const k=(TC.inject||TC.p).lp.row;if(!k||k===v||tag&&/^x?o/.test(k))F.push([i,tag,n,k,v]);v=k}}}return F});assert.deepEqual(lauf,[])
   // 4 · Stärkere beginnen mit den schweren Stellungen
   assert.equal(await p.evaluate(()=>{lpRuleNote(9,r=>{r.last=[];r.ok=[]});const a=lpRulePick(9)[0];HJ.s.elo=1700;const b=lpRulePick(9)[0];HJ.s.elo=900;return a!==b}),true)
   // 5 · Die Ausnahme sagt vorher, worauf es ankommt. Die Frage mit Feld nennt das richtige.
   await p.evaluate(()=>{ls.set('ot-training-events','null');lpRuleNote(4,r=>{r.ok=['a','b','c'];r.last=LP_GS[4].filter(x=>x[0][0]!=='x').map(x=>x[0])});lpExample(4)});await bereit();assert.equal(await p.evaluate(()=>TC.p.lp.row[0]),'x');assert.ok((await text()).includes(await p.evaluate(()=>lehrSie(T('lk.aus.'+coach().id,{t:T('lp.limit4')})))),at);if(out)await p.screenshot({path:path.join(out,`grundsatz-ausnahme-${trainer}-${lang}.png`)})
   await loese();await p.waitForFunction(()=>TC.done);assert.ok((await text()).includes(await p.evaluate(()=>lehrSie(T('lk.ausw.'+coach().id)))),at)
   await p.evaluate(()=>{lpRuleNote(21,()=>{});lpExample(21)});await bereit();const s=await p.evaluate(()=>grPassed(TC.g,TC.g.turn()==='w'?'b':'w')[0]);assert.ok((await text()).includes(await L('lp.g21',{s})),at)
   // 6 · Lösung angesehen: Weiter geht es mit einer anderen Stellung.
   const vor=await p.evaluate(()=>TC.p.lp.row);await p.evaluate(()=>{tacA();tacA();tacA()});await p.waitForFunction(()=>TC.state==='show');await p.evaluate(()=>tacB());await bereit();assert.notEqual(await p.evaluate(()=>TC.p.lp.row),vor)
   assert.doesNotMatch(await text(),/\{\w\}|lp\.[a-z]/);assert.deepEqual(errors,[],at)
  }finally{await p.close()}
 }))
 console.log('PASS: Grundsätze mit Beispiel, wechselnden Stellungen, Ausnahmen und eigenem Stand')
}
