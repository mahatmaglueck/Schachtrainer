/* Zugliste mit Abzweigung: oben die Partie, darunter der bessere Zug und eigene Versuche. Jeder Zug ist antippbar, das Brett steht dann
   richtig, die Pfeile gehen durch die gewählte Zeile. Bewertete Züge tragen überall dasselbe Zeichen und dieselbe Farbe, hell wie dunkel. */
const assert=require('node:assert/strict'),path=require('node:path')
const {tippe,server,seed}=require('./browser-fixture.cjs')
const WEISS={fen:'rn2k1r1/pp2ppb1/2p1bn1p/4B1p1/3N1P2/2QP2P1/qPP4P/2K1RB1R b - - 0 15',pre:'f6g4',best:'e5g7',mine:'h2h3',reply:'g4e5',line:'e5g7 g8g7 d4e6 f7e6 c3g7 b8d7 g7g6 e8d8',t:'other',loss:30,opp:'Lotte',at:1.79e9,game:7,ply:30,ok:1}
const SCHWARZ={fen:'rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2',pre:'g1f3',best:'b8c6',mine:'f7f6',reply:'f3e5',t:'other',loss:12,opp:'Kim',at:1.79e9,game:8,ply:3,ok:1}
SCHWARZ.fen='rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2';SCHWARZ.line='b8c6 f1b5 a7a6'
module.exports=async function zugliste(browser,out){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2},pro:1,stgV:1,stg:99,elo:1000,eloN:14}})
 await Promise.all([[390,844,'de','light'],[390,844,'de','dark'],[320,568,'ru','light'],[1280,800,'en','dark']].map(a=>einer(browser,out,...a)))
 console.log('PASS: Zugliste mit Abzweigung, Weiß und Schwarz am Zug, Züge in der Farbe ihrer Qualität, hell und dunkel')
}
async function einer(browser,out,width,height,lang,farbe){
 const at=`${lang} ${width} ${farbe}`,p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce',colorScheme:farbe,locale:'de-DE'}),errors=[];let liste=[WEISS]
 p.setDefaultTimeout(25000);p.on('pageerror',e=>errors.push(e.stack||e.message))
 await p.route('**/api/mistakes**',r=>{const u=new URL(r.request().url());if(u.pathname.endsWith('/check'))return r.fulfill({json:{ok:true}});return r.fulfill({json:u.searchParams.get('type')==='other'?liste:[]})})
 await p.addInitScript(l=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus',sound:'0',coach:'gustav','coach-on':'1'}))localStorage.setItem('ot-'+k,v)},lang)
 try{
  await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(lang==='de'?'':'?lang='+lang));await p.waitForFunction(()=>MEHR.da&&HJ.synced)
  const shot=n=>out&&p.screenshot({path:path.join(out,`zugliste-${n}-${lang}-${width}-${farbe}.jpg`),type:'jpeg',quality:84})
  // Alles, was die Liste zeigt: Zeilen mit Zug, Zeichen, Farbe und Kontrast zum eigenen Hintergrund
  const lies=wo=>p.evaluate(wo=>{
   const rgb=c=>{const x=document.createElement('canvas').getContext('2d');x.fillStyle=c;x.fillRect(0,0,1,1);return[...x.getImageData(0,0,1,1).data]},hell=c=>{const[r,g,b]=c.map(v=>(v/=255)<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*r+.7152*g+.0722*b}
   // Ohne eigenen Hintergrund zählt, was darunter liegt: Sprechblase, Karte oder Seite
   const grund=e=>{const x=document.createElement('canvas').getContext('2d'),L=[];for(;e;e=e.parentElement)L.unshift(getComputedStyle(e).backgroundColor);for(const c of L){x.fillStyle=c;x.fillRect(0,0,1,1)}return[...x.getImageData(0,0,1,1).data]}
   return[...document.querySelectorAll(wo+' .tslz')].map(z=>({ast:z.classList.contains('ast'),z:[...z.querySelectorAll('button')].map(b=>{const c=getComputedStyle(b),h=hell(grund(b)),k=e=>{const t=hell(rgb(getComputedStyle(e).color));return(Math.max(t,h)+.05)/(Math.min(t,h)+.05)},r=b.getBoundingClientRect();return{ln:b.dataset.ln,i:+b.dataset.sk,t:[...b.childNodes].filter(n=>n.nodeName==='I'||n.nodeType===3).map(n=>n.textContent).join('').trim(),q:b.querySelector('.zg')?.textContent||'',wort:b.querySelector('.vh')?.textContent.trim()||'',farbe:c.color,an:b.classList.contains('on'),k:Math.min(k(b),...[...b.querySelectorAll('i,.zg')].map(k)),klein:r.height<24||r.width<24,hoch:r.height,raus:r.right>innerWidth+1}})}))},wo)
  const pruef=(L,w)=>{for(const b of L.flatMap(z=>z.z)){assert.ok(b.k>=4.5,`${w} ${b.t}: Kontrast ${b.k.toFixed(1)} bei ${at}`);assert.ok(!b.klein&&!b.raus,`${w} ${b.t} zu klein oder abgeschnitten bei ${at}`);assert.equal(!!b.q,!!b.wort,'Zeichen wird vorgelesen')}assert.ok(L.flatMap(z=>z.z).filter(b=>b.an).length<=1,w)}
  const brett=()=>p.evaluate(()=>extG().fen().split(' ')[0]),soll=(fen,us)=>p.evaluate(([f,us])=>{const g=new Chess(f);us.forEach(u=>{if(!mvUci(g,u))throw Error(u)});return g.fen().split(' ')[0]},[fen,us])
  const zu=(wo,ln,i)=>tippe(p.locator(`${wo} [data-ln="${ln}"][data-sk="${i}"]`))
  // Wie im Schachbuch: Zahl vor Weiß und am Anfang der Zeile
  const san=(fen,us,ab=0)=>p.evaluate(([f,us,ab])=>zlZuege(f,us).map((m,i)=>(m.c==='w'||i===ab?zlZahl(f,i)+' ':'')+de(m.san)).slice(ab),[fen,us,ab])
  const oeffne=async()=>{await p.evaluate(()=>{MISTS.by=null;goTab('train');tvGo('mist:other')});await p.waitForFunction(()=>TC.own&&TC.state==='try'&&!TC.busy)}
  // 1 · „Deine Fehler“ mit Weiß und mit Schwarz am Zug
  for(const [x,q] of [[WEISS,'??'],[SCHWARZ,'?']]){
   liste=[x];await p.evaluate(()=>{HJ.s.mist=null});await oeffne();const n=x===WEISS?5:1,line=x.line.split(' '),wo='#otext'
   assert.equal(await p.locator('.tsl').count(),0,'Vor der Lösung verrät die Liste nichts '+at)
   await p.evaluate(()=>{const u=TC.sol[1];tacTap(u.slice(0,2));tacTap(u.slice(2,4))});await p.waitForFunction(()=>TC.state==='solved'&&!TC.busy)
   let L=await lies(wo);pruef(L,'gelöst');assert.ok(await p.evaluate(n=>document.querySelector('#otext .tsl').offsetHeight<=24*n,width<350?4:3),'Die Zugfolge ist eng gesetzt '+at);assert.deepEqual(L.slice(0,2).map(z=>z.ast),[false,true]);assert.deepEqual(L[0].z.map(b=>b.t),await san(x.fen,[x.pre,x.mine,x.reply]),at);assert.deepEqual(L[1].z.map(b=>b.t),await san(x.fen,[x.pre,...line.slice(0,n)],1),at)
   assert.deepEqual(L[0].z.map(b=>b.q),['',q,'']);assert.equal(L[1].z[0].q,'!');assert.ok(L[1].z.slice(1).every(b=>!b.q));assert.ok(L[1].z[0].an,'Der gespielte Zug leuchtet '+at)
   // Der eigene Fehler, der bessere Zug und die übrigen Züge haben drei verschiedene Farben
   assert.equal(new Set([L[0].z[1].farbe,L[0].z[2].farbe]).size,2);await shot(x===WEISS?'weiss':'schwarz')
   // Jeder Zug beider Zeilen: antippen, richtige Stellung
   for(const [ln,us] of [['spiel',[x.pre,x.mine,x.reply]],['weg',[x.pre,...line.slice(0,n)]]])for(let i=ln==='weg'?2:1;i<=us.length;i++){
    await zu(wo,ln,i);assert.equal(await brett(),await soll(x.fen,us.slice(0,i)),`${ln} ${i} ${at}`);const an=(await lies(wo)).flatMap(z=>z.z).filter(b=>b.an);assert.deepEqual(an.map(b=>[b.ln,b.i]),[[ln,i]],at)}
   // Die Pfeile unter dem Brett bleiben in der Zeile
   await zu(wo,'spiel',3);assert.equal(await p.locator('#bn').isDisabled(),true);await tippe(p.locator('#bp'));assert.equal(await brett(),await soll(x.fen,[x.pre,x.mine]));assert.match(await p.locator('#vlbl .zg').innerText(),q==='??'?/^\?\?$/:/^\?$/);await tippe(p.locator('#bp'));await tippe(p.locator('#bn'));assert.equal(await brett(),await soll(x.fen,[x.pre,x.mine]),'weiter in derselben Zeile '+at)
   if(x!==WEISS)continue
   // Selbst für den Gegner gezogen: Der Versuch steht als eigene Abzweigung da
   await p.evaluate(()=>{window.echt=evalPos;evalPos=async f=>({src:'Stockfish',cp:300,mate:null,best:'d4e6',pv:[]});probeAuf();tacTap('h6');tacTap('h5')});await p.waitForFunction(()=>TC.probe?.us.length===3&&!TC.probe.busy);L=await lies(wo);pruef(L,'Versuch');const eigen=L.find(z=>z.z[0].ln==='eigen0');assert.deepEqual(eigen.z.map(b=>b.t),await san(x.fen,[x.pre,'e5g7','h6h5','d4e6'],2));assert.equal(eigen.z.at(-1).an,true)
   await p.evaluate(()=>probeZu());await zu(wo,'eigen0',3);assert.equal(await brett(),await soll(x.fen,[x.pre,'e5g7','h6h5']));assert.ok((await lies(wo)).some(z=>z.z[0].ln==='eigen0'),'Der Versuch bleibt stehen');await shot('versuch');await p.evaluate(()=>{evalPos=echt})
  }
  // 2 · Partieanalyse
  await p.evaluate(()=>{
   evalPos=async()=>({src:'keine',cp:0,mate:null,best:null,pv:[]});setView('game');loadGame('[White "Ich"]\n[Black "Lotte"]\n\n1. e4 e5 2. Nf3 Nf6 3. h3 Nxe4 4. a3 Nc5 5. Nc3 Nc6 *');Object.assign(GV,{my:'w',myKnown:true,op:null})
   const e=(cp,best,pv)=>({src:'Stockfish',depth:18,cp,mate:null,best,pv:[best,...(pv||[])]})
   GV.an=[e(20,'e2e4'),e(20,'e7e5'),e(20,'g1f3'),e(20,'b8c6'),e(60,'f3e5',['d7d6','e5f3']),e(-300,'f6e4'),e(250,'d2d3',['e4c5','f3e5']),e(-300,'d7d5'),e(-300,'f3e5'),e(-300,'b8c6'),e(-300,'d2d4')];classify();gRender();openZen()})
  const z='#ztext',START=await p.evaluate(()=>GV.fens[0]),spiel=await p.evaluate(()=>GV.uci),zb=()=>p.evaluate(()=>(ZV?ZV.g.fen():Z.weg?(()=>{const s=Z.weg.steps[Z.weg.i],g=new Chess(s.fen);s.us.forEach(u=>mvUci(g,u));return g.fen()})():zFen()).split(' ')[0])
  await p.evaluate(()=>goMove(6));let L=await lies(z);pruef(L,'Analyse');assert.deepEqual(L.map(r=>r.z[0].ln),['spiel','folge','weg'],at);assert.deepEqual(L[0].z.map(b=>b.q),['','??','','',''],at);assert.equal(L[2].z[0].q,'!');await shot('analyse')
  // Punkt in der Leiste, Marke auf dem Brett, Karte und Zugliste: dasselbe Rot
  const rot=await p.evaluate(()=>{const f=(e,k)=>getComputedStyle(e)[k],b=document.querySelector('#zen .badge');return[f(document.querySelector('.zdot[data-k="6"]'),'backgroundColor'),f(b,'backgroundColor'),f(document.querySelector('#zicon'),'backgroundColor'),f(document.querySelector('#zvlbl [data-zg]'),'color'),b.textContent,document.querySelector('#zicon').textContent]})
  await zu(z,'spiel',1);L=await lies(z);assert.deepEqual(rot,[...Array(4).fill(L[0].z[1].farbe),'??','??'],at)
  for(let i=1;i<=5;i++){await zu(z,'spiel',i);assert.equal(await zb(),await soll(START,spiel.slice(0,5+i)),`Partie ${i} ${at}`);assert.deepEqual((await lies(z)).flatMap(r=>r.z).filter(b=>b.an).map(b=>[b.ln,b.i]),[['spiel',i]])}
  for(const [i,us] of [[2,['d2d3']],[3,['d2d3','e4c5']],[4,['d2d3','e4c5','f3e5']]]){await zu(z,'weg',i);assert.equal(await zb(),await soll(START,[...spiel.slice(0,6),...us]),`besser ${i} ${at}`)}
  await tippe(p.locator('#zprev'));assert.equal(await zb(),await soll(START,[...spiel.slice(0,6),'d2d3','e4c5']),'Pfeil bleibt in der Abzweigung')
  // Ein eigener Versuch auf dem Analysebrett zweigt ab, geht zurück und wieder vor
  await zu(z,'spiel',1);await p.evaluate(()=>{for(const s of ['f3','g1','e4','g3'])zVarTap(s)});await p.waitForFunction(()=>ZV&&!ZV.busy);L=await lies(z);pruef(L,'eigener Versuch');const own=L.find(r=>r.z[0].ln==='eigen');assert.equal(own.z.length,2);assert.equal(own.z[1].an,true);await shot('eigen')
  await tippe(p.locator('#zprev'));await p.waitForFunction(()=>ZV&&!ZV.busy);assert.equal(await zb(),await soll(START,[...spiel.slice(0,6),'f3g1']));await tippe(p.locator('#znext'));await p.waitForFunction(()=>ZV&&!ZV.busy);assert.equal(await zb(),await soll(START,[...spiel.slice(0,6),'f3g1','e4g3']));assert.equal(await p.locator('#znext').isDisabled(),true)
  await zu(z,'weg',2);await zu(z,'eigen',2);assert.equal(await zb(),await soll(START,[...spiel.slice(0,6),'f3g1']))
  // Weiter weg in der Partie und in der Übung ist die Liste weg
  await p.evaluate(()=>goPos(2));assert.equal(await p.locator('#ztext .tsl').count(),0);await p.evaluate(()=>openPuzzle(false));assert.equal(await p.locator('#ztext .tsl').count(),0,'Beim Üben verrät die Liste nichts')
  // Nach der Übung sind beide Zeilen da, das Ende der Lösung leuchtet, und „Weiter“ geht danach mit der Übung weiter
  await p.evaluate(()=>{const n=P.list.indexOf(6);if(n!==P.n)startP(n)});assert.equal(await p.locator('#ztext .tsl').count(),0);await p.evaluate(()=>pSolution());await p.waitForFunction(()=>P.state!=='try'&&!P.busy&&document.querySelector('#ztext .tsl'))
  L=await lies(z);pruef(L,'Übung');assert.deepEqual(L.map(r=>r.z[0].ln),['spiel','folge','weg'],at);assert.equal(L.flatMap(r=>r.z).filter(b=>b.an&&b.ln==='weg').length,1);await shot('uebung')
  assert.ok(await p.evaluate(()=>{const t=performance.now();for(let i=0;i<10;i++)zZeilen();return performance.now()-t})<1500,'Die Liste ist schnell gebaut')
  for(const [ln,i,us] of [['spiel',1,[]],['spiel',2,['a2a3']],['spiel',4,spiel.slice(6,9)],['weg',2,['d2d3']],['weg',4,['d2d3','e4c5','f3e5']],['folge',3,['a2a3','d7d5']]]){await zu(z,ln,i);assert.equal(await zb(),await soll(START,[...spiel.slice(0,6),...us]),`Übung ${ln} ${i} ${at}`);assert.deepEqual((await lies(z)).flatMap(r=>r.z).filter(b=>b.an).map(b=>[b.ln,b.i]),[[ln,i]],at)}
  // 3 · Nachbesprechung derselben Partie: dieselben Zeichen und Farben. Eine andere Partie bleibt neutral.
  const nb=async key=>{await p.evaluate(async key=>{window.echteApi??=api;const uci=[...GV.uci];window.api=async(u,...r)=>u.startsWith('/api/review/')?{side:'w',revision:1,moves:uci,notes:{},shares:[],result:'1-0'}:echteApi(u,...r);await rnOpen(key==='diese'?'game-'+GV.id:key)},key);await p.waitForFunction(()=>RN);await p.evaluate(()=>{const t=RN.taten.find(t=>t?.k==='zuege'),d=document.createElement('div');d.id='probe';d.innerHTML=t.feld();document.body.append(d)});const r=await p.evaluate(()=>[...document.querySelectorAll('#probe [data-zg]')].map(b=>[+b.dataset.rn,b.querySelector('.zg').textContent,getComputedStyle(b).color]));await p.evaluate(()=>document.querySelector('#probe').remove());return r}
  await p.evaluate(()=>{GV.id='77'});const eigene=await nb('diese');assert.deepEqual(eigene.find(x=>x[0]===7),[7,'??',rot[0]],at+' '+JSON.stringify(eigene));assert.deepEqual(await nb('match-41'),[],at)
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,at);assert.deepEqual(errors,[])
 }finally{await p.close()}
}
