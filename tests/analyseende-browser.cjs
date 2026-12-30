/* Partieanalyse: „Warum?“ erklärt den besseren Zug Schritt für Schritt. Nach dem letzten Moment beginnt sie nicht von vorn, sondern
   der Trainer fasst zusammen und führt mit genau einem goldenen Knopf auf die passende Seite. Von dort geht es zurück zur Partie. */
const assert=require('node:assert/strict'),path=require('node:path')
const {los,tippe,server,seed}=require('./browser-fixture.cjs')
module.exports=async function analyseende(browser,out){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2},pro:1,stgV:1,stg:99,elo:1250,eloN:14}})
 await Promise.all([[390,844,'de','erna'],[320,568,'ru','theo'],[1280,800,'de','fridolin'],[390,844,'ja','irina']].map(a=>einer(browser,out,...a)))
 console.log('PASS: Analyse erklärt Zug für Zug und führt am Ende weiter: Geschichte, Heute, eigene Fehler, Übung')
}
async function einer(browser,out,width,height,lang,wer){
 const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce',locale:'de-DE'}),errors=[];p.setDefaultTimeout(12000);p.on('pageerror',e=>errors.push(e.stack||e.message))
 await p.addInitScript(([l,w])=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus',sound:'0',coach:w}))localStorage.setItem('ot-'+k,v)},[lang,wer])
 try{
  await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(lang==='de'?'':'?lang='+lang));await p.waitForFunction(()=>MEHR.da&&HJ.synced)
  const at=lang+' '+width,T=(k,o)=>p.evaluate(([k,o])=>T(k,o),[k,o]),text=q=>p.locator(q).innerText().then(t=>t.replace(/\s+/g,' ').trim()),shot=n=>out&&p.screenshot({path:path.join(out,`ende-${n}-${lang}-${width}.jpg`),type:'jpeg',quality:84})
  const passt=async w=>{assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,w+' passt bei '+at);assert.doesNotMatch(await text('#zen'),/\b(weg|merk|ende|goal|audit)\.\w|\{\w+\}|undefined|null/,w+' '+at)}
  // Zwei Fehler: 3. Dh5 lässt Sf6 liegen, 5. a3 übersieht einen ungedeckten Springer
  await p.evaluate(()=>{
   evalPos=async()=>({src:'keine',cp:0,mate:null,best:null,pv:[]})
   window.partie=von=>{GV.from=von;setView('game');loadGame('[White "Ich"]\n[Black "Lotte"]\n\n1. e4 e5 2. Nf3 Nf6 3. h3 Nxe4 4. a3 Nc5 *');Object.assign(GV,{my:'w',myKnown:true,op:null})
    const e=(cp,best,pv)=>({src:'Stockfish',depth:18,cp,mate:null,best,pv:[best,...(pv||[])]})
    GV.an=[e(20,'e2e4'),e(20,'e7e5'),e(20,'g1f3'),e(20,'b8c6'),e(60,'f3e5',['d7d6','e5f3']),e(-300,'f6e4'),e(250,'d2d3',['e4c5','f3e5']),e(-300,'e4c5'),e(-300,'f3e5')];classify();gRender();openZen()}
   partie({art:'story',t:'x',go:()=>hjStory('dorf')})
  })
  assert.deepEqual(await p.evaluate(()=>keyMoves()),[4,6],at)
  // 1 · „Warum?“ geht Schritt für Schritt, das Brett zieht mit, höchstens drei Zeilen, danach geht es mit der Partie weiter
  await p.evaluate(()=>goMove(6));await p.locator('#ztext .zwhy').click();const weg=[];for(;;){const w=await p.evaluate(()=>({i:Z.weg.i,n:Z.weg.steps.length,s:Z.weg.steps[Z.weg.i]}));weg.push(await text('#ztext .zk'));assert.equal(weg.at(-1),await p.evaluate(()=>new DOMParser().parseFromString(lehrSie(wegText(Z.weg.steps[Z.weg.i]),coach().id),'text/html').body.textContent));await passt('Schritt');if(!w.i)await shot('warum');if(w.i===w.n-1)break;await los(p.locator('#zgo'))}
  assert.ok(weg.length>=3,weg.join(' | '));assert.equal(new Set(weg).size,weg.length);if(wer==='fridolin')assert.doesNotMatch(weg.join(' '),/\b(du|dir|dich|dein\w*)\b/i,weg.join(' | '))
  if(lang==='de')assert.match(weg[0],/Lotte.*a3/);await p.locator('#zprev').click();assert.equal(await text('#ztext .zk'),weg.at(-2));await p.locator('#znext').click()
  // 2 · Aus der Reise: Abschluss mit Merksatz und ein goldener Knopf zurück in die Geschichte
  const ende=async(gold,w)=>{assert.equal(await p.evaluate(()=>Z.summary),w||'ende',at);assert.equal(await p.evaluate(()=>document.querySelector('#zgo').dataset.wort),gold,at);assert.equal(await p.locator('#ztools .btn.pri:visible, #zkreise .pri:visible, .zact .pri:visible').count()>=1,true);assert.equal(await p.evaluate(()=>[...document.querySelectorAll('#zen button.pri')].filter(b=>b.offsetParent).length),1,'Genau ein goldener Knopf '+at);assert.ok((await text('#ztext')).includes((await T('merk.t')).slice(0,4))||wer==='fridolin');await passt('Abschluss')}
  // „Weiter“ erklärt einen Moment immer bis zum Merksatz, bevor es weitergeht
  const durch=async()=>{await los(p.locator('#zgo'));let letzter='';for(let i=0;i<20&&await p.evaluate(()=>!!Z.weg);i++){letzter=await p.evaluate(()=>Z.weg.steps[Z.weg.i].art);await los(p.locator('#zgo'))}assert.equal(letzter,'merk',at)}
  await los(p.locator('#zgo'));await ende(await T('today.tostory'));assert.equal(await text('#zlabel'),await T('ende.t'));await shot('schluss');await los(p.locator('#zgo'));assert.equal(await p.evaluate(()=>[view,HJ.open].join()),'held,dorf')
  // 3 · Wieder geöffnet: schon besprochen, und „Nochmal ansehen“ beginnt beim ersten Moment
  await p.evaluate(()=>partie({art:'plan',t:'x',go:()=>goTab('heute')}));await ende(await T('today.back'),'schon');assert.equal(await text('#zlabel'),await T('ende.schon'));await tippe(p.locator('#zshow'));assert.equal(await p.evaluate(()=>Z.k),4)
  // 4 · Aus dem Tagesplan: zu „Heute“
  await p.evaluate(()=>goMove(6));await durch();await ende(await T('today.back'));await los(p.locator('#zgo'));assert.equal(await p.evaluate(()=>view),'heute')
  // 5 · Sonst zu genau den Fehlern dieser Partie, der Pfeil führt zurück zum Abschluss
  await p.evaluate(()=>{partie(null);goMove(6)});await durch();await ende(await T('ende.fehler'));await shot('fehler');await los(p.locator('#zgo'));await p.waitForFunction(()=>TC.own&&TC.state==='try'&&!TC.busy);assert.deepEqual(await p.evaluate(()=>[view,TC.own.list.map(x=>[x.pre,x.mine,x.best,x.opp].join())]),['taktik',['e7e5','g8f6'].slice(1).concat('f6e4').map((x,i)=>[x,['h2h3','a2a3'][i],['f3e5','d2d3'][i],'Lotte'].join())]);await p.locator('#trainingBack').click();await ende(await T('ende.fehler'))
  // 6 · In der Analyse geübt zählt auch: Danach kommt der Abschluss, und die Fehler werden nicht noch einmal vorgeschlagen
  await p.evaluate(()=>openPuzzle(false));for(let i=0;i<2;i++){await p.evaluate(()=>pSolution());await p.waitForFunction(()=>P.state!=='try'&&!P.busy);assert.equal(await p.locator('#ztext .zwhy').count(),1);await los(p.locator('#zgo'))}
  assert.equal(await p.evaluate(()=>P.state),'done');await los(p.locator('#zgo'));await ende(await T('ende.ueben'));await los(p.locator('#zgo'));await p.waitForFunction(()=>view==='taktik');await p.locator('#trainingBack').click();await ende(await T('ende.ueben'))
  await tippe(p.locator('#zbetter'));assert.equal(await p.evaluate(()=>view),'spiel');assert.deepEqual(errors,[])
 }finally{await p.close()}
}
