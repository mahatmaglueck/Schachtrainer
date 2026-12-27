/* Ein Browser, zwei Konten: Der Lernstand bleibt bei dem, dem er gehört, auch ohne Abmelden dazwischen und mit einem vergessenen Tab. */
const assert=require('node:assert/strict')
const {server}=require('./browser-fixture.cjs')
module.exports=async function accounts(browser){
 const base='http://127.0.0.1:'+server.address().port,errors=[],c=await browser.newContext({locale:'de-DE',viewport:{width:390,height:844}})
 const hero=(xp,done)=>({xp,done,stars:[],pro:true,stgV:1,stg:99,elo:900+xp,eloN:3,pub:true,last:1000+xp})
 const S={anna:{hero:hero(500,{dorf1:1}),lm:{annas:{ok:3,n:4,due:1,last:1}}},ben:{hero:null,lm:{}}},puts=[];let who='anna'
 await c.route('**/api/hero',r=>{const put=r.request().method()==='PUT'&&r.request().postDataJSON();if(put){puts.push([who,'hero',put.xp]);S[who].hero=put}return r.fulfill({json:put?{ok:true,last:put.last}:{me:{id:who,name:who},hero:S[who].hero}}).catch(()=>{})})
 await c.route('**/api/state',r=>{const put=r.request().method()==='PUT'&&r.request().postDataJSON();if(put){puts.push([who,put.k,Object.keys(put.v)]);S[who][put.k]=put.v}return r.fulfill({json:put?{ok:true}:{lm:S[who].lm,endg:{}}}).catch(()=>{})})
 const open=async()=>{const p=await c.newPage();p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.stack||e.message))
  await p.goto(base+'/frame?konto='+who);await p.waitForFunction(()=>HJ.synced);await p.waitForTimeout(3200);return p}
 const xp=p=>p.evaluate(()=>HJ.s.xp),lm=p=>p.evaluate(()=>Object.keys(lmGet()))
 try{
  // Anna spielt. Eine Partie konnte noch nicht gespeichert werden, sie trägt ihren Namen.
  const a=await open();assert.equal(await xp(a),500);assert.deepEqual(await lm(a),['annas'])
  await a.evaluate(()=>{ls.set('ot-pgn-pending:anna:1','{}');ls.set('ot-today','{"von":"anna"}')})
  // Ben meldet sich an, ohne dass Anna sich abgemeldet hat
  who='ben';puts.length=0
  const b=await open();assert.equal(await xp(b),0,'Ben fängt bei null an');assert.deepEqual(await lm(b),[])
  assert.ok(!puts.some(p=>p[2]===500||String(p[2]).includes('annas')),'Annas Stand geht nicht auf Bens Konto: '+JSON.stringify(puts))
  assert.equal(await b.evaluate(()=>localStorage.getItem('ot-pgn-pending:anna:1')),'{}','Annas ungespeicherte Partie wartet auf sie')
  assert.notEqual(await b.evaluate(()=>localStorage.getItem('ot-today')),'{"von":"anna"}')
  // Annas Tab ist noch offen und schreibt nicht mehr dazwischen
  await a.evaluate(()=>ls.set('ot-hero',JSON.stringify(HJ.s)));assert.notEqual(JSON.parse(await b.evaluate(()=>localStorage.getItem('ot-hero')||'null'))?.xp,500)
  await a.close();await b.close()
  // Anna ist wieder da: alles vom Server. Beim Neuladen mit demselben Konto bleibt der Speicher, wie er ist.
  who='anna';const d=await open();assert.equal(await xp(d),500);assert.deepEqual(await lm(d),['annas'])
  await d.evaluate(()=>ls.set('ot-spsave','bleibt'));await d.reload();await d.waitForFunction(()=>HJ.synced);assert.equal(await d.evaluate(()=>localStorage.getItem('ot-spsave')),'bleibt')
  assert.deepEqual(errors,[])
 }finally{await c.close()}
}
