/* Die sieben Endspiele aus docs/schachwissen.md, mit echtem Stockfish: Nur nach den eigenen Tipps gespielt, führt jede Stellung ans Ziel.
   Ein typischer Fehler wird sofort gesagt. ALLE=1 spielt alle vier Stellungen je Endspiel, sonst die erste. NUR=fern,halt beschränkt die Auswahl. */
const assert=require('node:assert/strict'),path=require('node:path'),{tippe,server,seed}=require('./browser-fixture.cjs')
// Endspiel, Zug des typischen Denkfehlers in der ersten Stellung, der Schritt, an den der Trainer erinnert
const FEHLER=[['zwei','a7a6',1],['ecke','e7d6',1],['lauf','b3c4',1],['bruch','h1h2',1],['fern','e1d2',1],['tempo','g2g4',1],['halt','g7h6',2]]
module.exports=async function(browser,out){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2},pro:true,stgV:1,stg:99,elo:1500,eloN:14}})
 const L=FEHLER.map((f,i)=>[...f,i%2?390:1280]).filter(f=>!process.env.NUR||process.env.NUR.split(',').includes(f[0]));while(L.length)await Promise.all(L.splice(0,2).map(x=>eins(browser,out,...x)))
 await runde(browser,out)
 console.log('PASS: Sieben neue Endspiele mit eigenen Tipps gewonnen oder gehalten, Fehler sofort gesagt, eigene Dame beim Remishalten')
}
async function seite(browser,width,lang='de',trainer='gustav'){
 const p=await browser.newPage({viewport:{width,height:844},reducedMotion:'reduce',locale:'de-DE'});p.fehler=[];p.setDefaultTimeout(20000);p.on('pageerror',e=>p.fehler.push(e.stack||e.message))
 await p.addInitScript(([l,t])=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus',coach:t,'coach-on':'1'}))localStorage.setItem('ot-'+k,v)},[lang,trainer])
 await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(lang==='de'?'':'?lang='+lang));await p.locator('#tdLos').waitFor();await p.waitForFunction(()=>MEHR.da);await p.evaluate(()=>setView('endspiel'));return p
}
async function eins(browser,out,id,schlecht,schritt,width){
 const p=await seite(browser,width)
 try{
  const start=v=>p.evaluate(([id,v])=>{EG.i=ENDG.findIndex(e=>e.id===id);endStart(v)},[id,v]),ruhe=()=>p.waitForFunction(()=>EG.state!=='think')
  await start(0);if(out)await p.screenshot({path:path.join(out,`endspielneu-${id}-${width}.jpg`),quality:84})
  await p.evaluate(u=>{tap(u.slice(0,2));tap(u.slice(2,4))},schlecht);await ruhe()
  assert.equal(await p.evaluate(()=>EG.state),'miss',id+': '+schlecht+' verschenkt das Ziel');assert.ok((await p.locator('#otext [data-say]').innerText()).endsWith(await p.evaluate(k=>T(k),`end.${id}.${schritt}`)),id)
  for(let v=0;v<(process.env.ALLE?4:1);v++){
   await start(v);const weg=await p.evaluate(async()=>{const e=ENDG[EG.i];while(EG.state==='try'){const h=await endPlanMove(e.id,EG.g,e.goal,EG.my,EG.top);tap(h.u.slice(0,2));tap(h.u.slice(2,4));document.querySelector('#lessonPromotion [data-promote='+(h.u[4]||'q')+']')?.click();while(EG.state==='think')await new Promise(r=>setTimeout(r,10))}return{state:EG.state,n:Math.ceil(EG.plies/2),lim:e.lim,zug:EG.g.history().join(' '),msg:EG.msg}})
   if(process.env.ALLE)console.log(id,v,weg.state,weg.n+'/'+weg.lim,weg.zug);assert.equal(weg.state,'win',id+' '+v+': '+weg.zug+' · '+weg.msg)
  }
  assert.deepEqual(p.fehler,[])
 }finally{await p.close()}
}
// Eigene Umwandlung beim Remishalten, Fridolin siezt, die Liste passt auch schmal und auf Russisch
async function runde(browser,out){
 const p=await seite(browser,390,'de','fridolin')
 try{
  await p.evaluate(()=>{EG.i=ENDG.findIndex(e=>e.id==='zwei');endStart(0);EG.g=new Chess('8/8/8/8/P7/3k2K1/1p6/8 b - - 0 1');draw();tap('b2');tap('b1');document.querySelector('#lessonPromotion [data-promote=q]')?.click()})
  await p.waitForFunction(()=>EG.state!=='think');assert.equal(await p.evaluate(()=>EG.state),'win','Eine eigene Dame ist mehr als Remis')
  // Ein Bauer, den niemand mehr einholt, läuft. Kommt der König noch heran, steht etwas im Weg oder ist der andere Bauer schneller, gilt das nicht.
  assert.deepEqual(await p.evaluate(()=>['3k4/6K1/8/7P/8/8/6P1/8 w','8/4k2K/8/7P/8/8/6P1/8 w','4k3/6K1/8/7P/8/8/8/8 w','k7/8/8/8/8/8/6P1/K7 w','8/7P/8/8/8/8/k7/2K5 w','8/8/8/7P/8/p7/8/k6K w','8/8/7p/7P/8/8/8/k6K w','8/8/8/7P/8/8/r7/k6K w'].map(f=>endLaeufer(new Chess(f+' - - 0 1')))),['h5h6',null,null,'g2g4','h7h8q',null,null,null])
  const du=await p.evaluate(()=>['zwei','ecke','lauf','bruch','fern','tempo','halt'].flatMap(id=>[lehrSie(T('end.'+id+'.q')),0,1,2].map((x,i)=>i?endStepText(id,x):x)).filter(t=>/\b(du|dich|dir|dein\w*)\b/i.test(t)));assert.deepEqual(du,[],'Fridolin siezt')
  assert.deepEqual(p.fehler,[])
 }finally{await p.close()}
 const r=await seite(browser,320,'ru')
 try{
  await tippe(r.locator('#krSeite [data-kr=liste]'));await r.locator('#endbody .eg').first().waitFor();assert.equal(await r.locator('#endbody .eg:visible').count(),14);assert.deepEqual(await r.locator('#endbody .eg').evaluateAll(l=>l.filter(b=>b.scrollWidth>b.clientWidth+1).map(b=>b.innerText)),[],'Nichts abgeschnitten');assert.equal(await r.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);assert.doesNotMatch(await r.locator('#endbody').innerText(),/[A-Za-zÄÖÜäöüß]{4}/,'Alle Namen übersetzt')
  if(out)await r.screenshot({fullPage:true,path:path.join(out,'endspielneu-liste-ru-320.jpg'),quality:84})
  assert.deepEqual(await r.evaluate(()=>[...document.querySelectorAll('[data-kurz]')].filter(b=>b.getClientRects().length&&/[A-Za-zÄÖÜäöüß]{3}/.test(b.dataset.kurz)).map(b=>b.dataset.kurz)),[],'Die Wörter unter den Kreisen sind übersetzt')
  assert.deepEqual(r.fehler,[])
 }finally{await r.close()}
}
