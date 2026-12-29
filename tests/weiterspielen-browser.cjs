/* Eröffnung: Nach dem geübten Abschnitt geht es sofort weiter. Der Gegner antwortet, und wer die nächsten Züge kennt, spielt sie einfach.
   Fremde Züge kosten nichts und führen zum Knopf „Weiter“ zurück. */
const assert=require('node:assert/strict')
const {server,seed}=require('./browser-fixture.cjs')
module.exports=async function weiterspielen(browser){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1},pro:true,from:'new',stgV:1,stg:99,elo:1134,eloN:30}})
 await Promise.all([[0,'recall'],[2,'guide']].map(async([rep,stage])=>{
  const p=await browser.newPage({viewport:{width:390,height:844},locale:'de-DE',reducedMotion:'reduce'}),errors=[],at=stage
  p.setDefaultTimeout(12000);p.on('pageerror',e=>errors.push(e.stack||e.message))
  const stand=()=>p.evaluate(()=>({ply,count:OTRAIN.count,frei:!!OTRAIN.frei,sauber:OTRAIN.frei?.sauber,gold:[...document.querySelectorAll('#krGold button')].map(b=>b.textContent.trim()).join(),ziel:document.querySelector('#oprogtx').textContent,errs,wort:document.querySelector('#olBlase')?.innerText||'',tage:Object.values(lmGet()[line.name]?.learning||{}).filter(v=>v.days?.length).length}))
  const dran=()=>p.waitForFunction(()=>myDrill()&&!busy)
  const zug=async u=>{await dran();await p.evaluate(u=>{const v=u||line.uci[ply];tap(v.slice(0,2),parse(curFen()));tap(v.slice(2,4),parse(curFen()))},u);await p.waitForTimeout(200)}
  try{
   await p.goto('http://127.0.0.1:'+server.address().port+'/frame');await p.waitForFunction(()=>MEHR.da&&HJ.synced)
   await p.evaluate(([rep,stage])=>olStart({...olSpec(rep),rep,count:3,stage,mentor:'theo'}),[rep,stage]);await p.waitForTimeout(500)
   for(let i=0;i<3;i++)await zug()
   await p.waitForFunction(()=>OTRAIN.done);await dran()
   const a=await stand();assert.ok(a.frei,at+': freies Weiterspielen offen');assert.ok(a.gold,at+': Knopf bleibt stehen');
   // Ist sonst nichts zu sagen, lädt der Trainer zum Weiterspielen ein
   if(stage==='guide')assert.ok(a.wort.includes(await p.evaluate(()=>T('ol.free'))),at+': Einladung zum Weiterspielen: '+a.wort);else assert.ok(a.wort,at)
   // Ein unmögliches Feld ist kein Fehler
   await p.evaluate(()=>{const s=line.uci[ply].slice(0,2);tap(s,parse(curFen()));tap('a5',parse(curFen()))});assert.equal((await stand()).errs,0,at);assert.ok((await stand()).sauber,at)
   if(stage==='guide'){
    // Ein fremder Zug zählt nicht als Fehler und ändert nichts am Fortschritt
    const fremd=await p.evaluate(()=>new Chess(lineFullFen(line,ply)).moves({verbose:true}).map(m=>m.from+m.to).find(m=>m!==line.uci[ply].slice(0,4)))
    await zug(fremd);const b=await stand();assert.deepEqual([b.ply,b.count,b.tage,b.sauber],[a.ply,a.count,a.tage,false],at+': fremder Zug');assert.ok(b.gold);assert.notEqual(b.wort,a.wort)
   }
   const vor=(await stand()).tage;await zug();const c=await stand();assert.ok(c.ply>a.ply,at+': der nächste Buchzug gilt sofort')
   for(let i=0;i<20&&(await stand()).frei;i++)await zug()
   await p.waitForTimeout(300);const e=await stand();assert.equal(e.ply,await p.evaluate(()=>line.uci.length),at+': bis zum Ende der Eröffnung')
   // Nur wer ohne Hilfe und ohne Fehler weiterspielt, bekommt die nächsten Abschnitte gutgeschrieben
   if(stage==='recall')assert.ok(e.tage>vor,at+': Abschnitte gutgeschrieben')
   assert.deepEqual(errors,[])
  }finally{await p.close()}
 }))
 console.log('PASS: Eröffnung geht nach dem geübten Abschnitt ohne Halt weiter')
}
