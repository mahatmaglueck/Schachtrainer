/* Starke Züge (#274, 21d-starkezuege.js): Gelobt wird nur, was deutlich besser war als der zweitbeste Zug und nicht selbstverständlich.
   Die Beispiele in starkezuege-fixture.json sind mit Rechentiefe 18 bis 20 nachgerechnet, zwei davon stehen im Ticket. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs'),F=require('./starkezuege-fixture.json'),X=require('./momente-fixture.json')
module.exports=async function starkezuege(browser,out){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1},pro:1,stgV:1,stg:99,elo:1500,eloN:14}})
 await Promise.all([[390,844,'de','gustav'],[1280,800,'fr','erna']].map(a=>einer(browser,out,...a)))
 console.log('PASS: Starke Züge bekommen ! oder !!, selbstverständliche nichts, höchstens drei je Partie, der Vergleich kostet höchstens ein Drittel mehr Zeit')
}
async function einer(browser,out,width,height,lang,wer){
 const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce',locale:'de-DE'}),errors=[],at=lang+' '+width;p.setDefaultTimeout(12000);p.on('pageerror',e=>errors.push(e.stack||e.message))
 await p.addInitScript(([l,w])=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus',sound:'0',coach:w}))localStorage.setItem('ot-'+k,v)},[lang,wer])
 try{
  await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(lang==='de'?'':'?lang='+lang));await p.waitForFunction(()=>MEHR.da&&HJ.synced)
  // Die geprüften Beispiele
  const z=await p.evaluate(F=>[...F.stark,...F.klar].map(x=>[x.san,szZeichen(x.fen,x.u,x.vor,x.zw,x.pv)]),F)
  assert.deepEqual(z,[...F.stark,...F.klar].map(x=>[x.san,x.z]));assert.ok(F.stark.length>=10&&F.klar.length>=10)
  assert.equal(F.stark[0].san+F.stark[0].z,'Bxg7brill');assert.equal(F.stark[1].san+F.stark[1].z,'Nxe6great')
  // Grenzfälle: der einzige legale Zug, eine längst entschiedene Stellung, ein kaum schlechterer zweiter Zug, nichts verglichen
  const x=F.stark[2];assert.deepEqual(await p.evaluate(x=>[szZeichen('7k/8/8/8/8/8/r7/1r5K w - - 0 1','h1h2','b2b1',[0,-900],[]),szZeichen(x.fen,x.u,x.vor,[1000,700],x.pv),szZeichen(x.fen,x.u,x.vor,[-700,-1000],x.pv),szZeichen(x.fen,x.u,x.vor,[300,150],x.pv),szZeichen(x.fen,x.u,x.vor,[],x.pv),szZeichen(x.fen,x.u,x.vor,undefined,x.pv)],x),['','','','','',''])
  // Eine ganze Partie, ausgewertet mit dem Vergleich: höchstens drei, !! zuerst
  await p.evaluate(X=>{evalPos=async()=>({src:'keine',cp:0,mate:null,best:null,pv:[]})
   window.partie=(zw,best=[])=>{setView('heute');setView('game');loadGame('[White "Ada"]\n[Black "Ben"]\n\n'+X.pgn);ls.set('ot-pz-'+GV.id,'{}');P.res={}
    GV.an=X.an.map(([cp,mate,pv],i)=>({src:'Stockfish',depth:12,cp,mate,best:pv.split(' ')[0]||null,pv:pv?pv.split(' '):[]}));for(const k of best)GV.an[k].best=GV.uci[k]
    if(zw){GV.an[0].zw=[];for(const [k,v] of Object.entries(zw))GV.an[k].zw=v}
    Object.assign(GV,{my:'w',myKnown:true,op:null});classify();gRender();openZen()}},X)
  const eigene=await p.evaluate(()=>{partie({});return GV.uci.map((u,k)=>k).filter(k=>k>=10&&myMove(k)&&!szKlar(GV.fens[k],u=GV.uci[k],GV.uci[k-1])).slice(0,6)});assert.ok(eigene.length>=5,at)
  const zw=Object.fromEntries(eigene.map((k,i)=>[k,[300,50-60*i]]));await p.evaluate(([a,b])=>partie(a,b),[zw,eigene])
  assert.deepEqual(await p.evaluate(()=>keyMoves().filter(szStark)),eigene.slice(-3),'Die drei deutlichsten '+at)
  const k=eigene.at(-1);await p.evaluate(k=>goMove(k),k);const art=await p.evaluate(k=>kind(k),k),zeichen=art==='brill'?'!!':'!'
  assert.equal(await p.locator('#zicon').innerText(),zeichen);assert.equal(await p.locator('#zboard .badge').innerText(),zeichen);assert.ok((await p.locator('#zvlbl').innerText()).includes(zeichen))
  const grund=await p.evaluate(k=>szGrund(k),k);assert.ok(grund.length>10&&!grund.startsWith('sz.'));assert.ok((await p.locator('#ztext').innerText()).includes(grund),at)
  // Beide Zeichen, Wort und Satz stehen in der Sprache der Seite
  await p.evaluate(()=>{window.kindAlt=kind;kind=k=>k===Z.k?'brill':kindAlt(k);renderZen()});assert.equal(await p.locator('#zicon').innerText(),'!!');assert.equal(await p.locator('#zlabel').innerText(),{de:'Brillant',fr:'Brillant'}[lang])
  const still=await p.evaluate(()=>szGrund(Z.k));assert.ok([await p.evaluate(()=>T('sz.still')),await p.evaluate(()=>T('sz.opfer'))].includes(still));assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,at)
  if(out)await p.screenshot({path:path.join(out,`starkezuege-${lang}-${width}.jpg`),type:'jpeg',quality:84});await p.evaluate(()=>{kind=kindAlt})
  // Verglichen, aber nichts Besonderes: kein Lob. Ältere Auswertungen loben eine genutzte Chance, aber kein bloßes Zurückschlagen.
  assert.equal(await p.evaluate(b=>{partie({},b);return keyMoves().filter(szStark).length},eigene),0)
  const alt=await p.evaluate(([b])=>{partie(null,b);const mit=GV.uci.map((u,k)=>k).filter(k=>k>=10&&myMove(k)&&GV.uci[k-1].slice(2,4)===GV.uci[k].slice(2,4));for(const k of [...mit,b[0]]){GV.an[k].best=GV.uci[k];GV.an[k].cp=200;GV.an[k].mate=null;GV.an[k-1]={...GV.an[k-1],cp:0,mate:null}}classify();return {mit,stark:keyMoves().filter(szStark)}},[eigene])
  assert.ok(alt.mit.length&&alt.stark.includes(eigene[0])&&alt.stark.length<=3&&!alt.mit.some(k=>alt.stark.includes(k)),JSON.stringify(alt)+at)
  // Der Vergleich selbst: nur eigene beste Züge in offener Stellung, höchstens ein Sechstel der Halbzüge mit doppelter Zeit
  const v=await p.evaluate(async G=>{const g=new Chess();g.load_pgn(G.pgn);const h=g.history({verbose:true}).map(uciOf),c=new Chess(),fens=[c.fen()];for(const u of h){mvUci(c,u);fens.push(c.fen())}
   const ev=G.an.map(e=>({...e})),own=i=>i%2===0,L=szKandidaten(fens,h,ev,own),alt=szZwei,rufe=[];szZwei=async(f,ms)=>{rufe.push(ms);const i=fens.indexOf(f);return [{uci:rufe.length===1?'a1a1':h[i],cp:200,mate:null},{uci:'x',cp:-100,mate:null}]}
   await szVergleich({fens,uci:h,ev,own,ms:240});const erst=ev.map((e,i)=>e.zw&&[i,...e.zw]).filter(Boolean),n=rufe.length;await szVergleich({fens,uci:h,ev:G.an.map(e=>({...e})),own,ms:240,stop:()=>true});const nach=rufe.length
   szZwei=alt;return {S:szKandidaten(fens,h,ev,i=>i%2===1),L,erst,n,nach,max:Math.max(2,Math.floor(h.length/6)),best:L.every(i=>own(i)&&i>=10&&G.an[i].best===h[i]&&h[i].slice(2,4)!==h[i-1].slice(2,4))}},F.partie)
  assert.deepEqual(v.S,F.wahl_schwarz);assert.deepEqual(v.L,F.wahl,'Dieselbe Auswahl wie am Server und in der Engine');assert.ok(v.best&&v.L.length&&v.L.length<=v.max);assert.equal(v.n,v.L.length);assert.equal(v.nach,v.n,'Abbruch rechnet nichts mehr')
  assert.deepEqual(v.erst[0],[0],'Merkmal: hier wurde verglichen');assert.equal(v.erst.length,v.L.length,'Bestätigt die längere Rechnung den Zug nicht, zählt er nicht');for(const [i,a,b] of v.erst.slice(1))assert.ok(v.L.includes(i)&&Math.abs(a)>Math.abs(b)&&Math.abs(a)<1000&&a*b<0)
  // Einmal mit der echten Rechnung
  if(width===390){const [a,b]=await p.evaluate(f=>szZwei(f,1500),F.stark[0].fen);assert.equal(a.uci,F.stark[0].u);assert.ok(b.uci!==a.uci&&a.cp-b.cp>250,JSON.stringify([a,b]));assert.equal((await p.evaluate(f=>szZwei(f,150),'7k/8/8/8/8/8/r7/1r5K w - - 0 1')).length,0,'Matt gesetzt: nichts zu vergleichen')}
  assert.deepEqual(errors,[])
 }finally{await p.close()}
}
