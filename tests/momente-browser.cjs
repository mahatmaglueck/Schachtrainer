/* Besprechen nach Spielstärke (#271): Dieselbe Partie wird für 700, 1100 und 1700 Elo verschieden besprochen. Höchstens zwei Momente,
   jede Erklärung reicht bis zur Pointe und zum Merksatz. Alle übrigen Fehler bleiben antippbar. */
const assert=require('node:assert/strict'),path=require('node:path')
const {los,server,seed}=require('./browser-fixture.cjs'),X=require('./momente-fixture.json')
module.exports=async function momente(browser,out){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1},pro:1,stgV:1,stg:99,elo:1100,eloN:14}})
 await Promise.all([[390,844,'de','erna'],[320,568,'fr','irina'],[1280,800,'de','fridolin']].map(a=>einer(browser,out,...a)))
 console.log('PASS: Dieselbe Partie für 700, 1100 und 1700 Elo verschieden besprochen, immer bis zum Merksatz, der Rest bleibt antippbar')
}
async function einer(browser,out,width,height,lang,wer){
 const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce',locale:'de-DE'}),errors=[],at=lang+' '+width;p.setDefaultTimeout(12000);p.on('pageerror',e=>errors.push(e.stack||e.message))
 await p.addInitScript(([l,w])=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus',sound:'0',coach:w}))localStorage.setItem('ot-'+k,v)},[lang,wer])
 try{
  await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(lang==='de'?'':'?lang='+lang));await p.waitForFunction(()=>MEHR.da&&HJ.synced)
  await p.evaluate(X=>{evalPos=async()=>({src:'keine',cp:0,mate:null,best:null,pv:[]})
   window.partie=(elo,tief)=>{HJ.s.elo=elo;HJ.s.tief=tief;setView('game');loadGame('[White "Ada"]\n[Black "Ben"]\n\n'+X.pgn);ls.set('ot-pz-'+GV.id,'{}');P.res={}
    Object.assign(GV,{my:'w',myKnown:true,op:null});GV.an=X.an.map(([cp,mate,pv])=>({src:'Stockfish',depth:12,cp,mate,best:pv.split(' ')[0]||null,pv:pv?pv.split(' '):[]}));classify();gRender();openZen()}},X)
  const wahl={},schritte={},text=q=>p.locator(q).innerText().then(t=>t.replace(/\s+/g,' ').trim())
  for(const elo of [700,1100,1700]){
   await p.evaluate(e=>partie(e,[]),elo)
   const {M,keys,stufe}=await p.evaluate(()=>({M:momente(),keys:keyMoves(),stufe:moStufe()}));wahl[elo]=M.join();assert.equal(M.length,2,at);assert.ok(keys.length>M.length)
   assert.equal(await p.evaluate(()=>momente().every(k=>moAb(k)<=moStufe())),true,'Nichts über der eigenen Stufe '+at)
   assert.equal(stufe,{700:1,1100:2,1700:4}[elo]);assert.equal(await p.evaluate(()=>Z.k),M[0],'Beginnt beim ersten Moment '+at)
   assert.equal(await p.locator('#ztrack .zdot').count(),keys.length,'Alle Stellen bleiben in der Zeitleiste');assert.equal(await p.locator('#ztrack .zdot:not(.klein)').count(),2)
   // Nur mit dem goldenen Knopf durch die ganze Besprechung
   const gesehen=[];schritte[elo]=[]
   for(let i=0;i<60&&await p.evaluate(()=>Z.summary)!=='ende';i++){
    const s=await p.evaluate(()=>({k:Z.k,weg:Z.weg&&{art:Z.weg.steps[Z.weg.i].art,us:Z.weg.steps[Z.weg.i].us.length,n:Z.weg.L.n,k:Z.weg.steps[Z.weg.i].k}}))
    if(!s.weg){assert.ok((await text('#znum')).length,at);gesehen.push({k:s.k,w:[]});if(out&&gesehen.length===1&&elo!==1100)await p.screenshot({path:path.join(out,`momente-${elo}-${lang}-${width}.jpg`),type:'jpeg',quality:84})}
    else gesehen.at(-1).w.push(s.weg)
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,at);assert.equal(await p.evaluate(()=>[...document.querySelectorAll('#zen button.pri')].filter(b=>b.offsetParent).length),1,'Ein goldener Knopf '+at)
    await los(p.locator('#zgo'))
   }
   assert.deepEqual(gesehen.map(x=>x.k),M,'Genau die gewählten Momente '+at)
   for(const {w} of gesehen){assert.equal(w.at(-1)?.art,'merk','Merksatz am Ende '+at);assert.ok(w.some(s=>s.k===s.n-1),'Die Pointe ist dabei '+at);assert.ok(w.some(s=>s.k===0),'Der bessere Zug ist dabei '+at)}
   assert.ok(await p.evaluate(()=>momente().map(k=>zWegBau(k).merk).includes(P.res.ende)),'Der Merksatz am Schluss gehört zu einem besprochenen Moment')
   schritte[elo]=await p.evaluate(()=>keyMoves().filter(k=>isErr(k)&&!isBook(k)).map(k=>zWegBau(k)).filter(Boolean).map(w=>[w.steps.length,moSchritte(w.steps).length]))
   // „Nochmal ansehen“ beginnt wieder vorn
   await p.locator('#zshow').click();assert.equal(await p.evaluate(()=>Z.k),M[0])
  }
  assert.equal(new Set(Object.values(wahl)).size,3,'Drei Stärken, drei Besprechungen: '+JSON.stringify(wahl))
  for(const elo of [700,1100])assert.ok(schritte[elo].every(([a,b])=>a===b),'Wer anfängt, sieht jeden Zug');assert.ok(schritte[1700].every(([a,b])=>b<=a)&&schritte[1700].some(([a,b])=>b<=a-3),'Größere Schritte für Stärkere')
  // Ein Fehler, den der Trainer nicht anspricht: antippbar, mit voller Erklärung über „Warum?“, danach geht es mit den Momenten weiter
  await p.evaluate(()=>partie(1100,[]));const rest=await p.evaluate(()=>keyMoves().find(k=>isErr(k)&&!momente().includes(k)&&k<momente()[1]));await p.evaluate(k=>document.querySelector(`#ztrack .zdot[data-k="${k}"]`).click(),rest)
  assert.equal(await p.evaluate(()=>Z.k),rest);await p.locator('#ztext .zwhy').click();assert.equal(await p.evaluate(()=>Z.weg.von),rest);while(await p.evaluate(()=>!!Z.weg))await los(p.locator('#zgo'));assert.ok(await p.evaluate(()=>momente().includes(Z.k)),at)
  // In der Zugliste angetippt, ist jeder Zug der Lösung einzeln zu sehen
  await p.evaluate(()=>partie(1700,[]));await p.evaluate(()=>{const k=keyMoves().filter(k=>isErr(k)&&!isBook(k)).find(k=>{const w=zWegBau(k);return w&&moSchritte(w.steps).length<=w.steps.length-3});goMove(k);zWegAuf(k)})
  const kurz=await p.evaluate(()=>[Z.weg.steps.length,Z.weg.alle.length]);assert.ok(kurz[0]<kurz[1]);for(const n of [1,2,3]){await p.evaluate(n=>zZeileZu('weg',Z.ast-zAstVor()+n),n);assert.deepEqual(await p.evaluate(()=>[Z.weg.steps[Z.weg.i].k,Z.weg.steps[Z.weg.i].us.length]),[n-1,n],at)}
  // Wie weit jemand wirklich rechnet, zählt mehr als die Elo
  await p.evaluate(()=>partie(700,Array.from({length:12},()=>[3,1])));assert.equal(await p.evaluate(()=>moStufe()),4);await p.evaluate(()=>partie(1700,Array.from({length:12},(_,i)=>i<5?[1,1]:[2,0])));assert.equal(await p.evaluate(()=>moStufe()),2)
  // Zeitnot ist kein Thema, solange es andere Fehler gibt
  await p.evaluate(()=>{partie(1100,[]);P.res.why={[momente()[0]]:'zeit'}});assert.equal(await p.evaluate(()=>momente().some(k=>uwZug(k)?.s==='zeit')),false)
  assert.deepEqual(errors,[])
 }finally{await p.close()}
}
