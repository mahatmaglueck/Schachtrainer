/* Nach der Lösung erklärt der Trainer jeden Zug bis dahin, wo sich die Lösung auszahlt. Lösungen werden vorher nachgerechnet,
   eine falsche wird berichtigt oder verschwindet. Danach darf man selbst für den Gegner ziehen. */
const assert=require('node:assert/strict'),path=require('node:path')
const {los,tippe,server,seed}=require('./browser-fixture.cjs')
// Die Beispielstellung: 16. Lxg7 Txg7 17. Sxe6 fxe6 18. Dxg7. Danach rechnete die Auswertung noch weiter.
const BSP={fen:'rn2k1r1/pp2ppb1/2p1bn1p/4B1p1/3N1P2/2QP2P1/qPP4P/2K1RB1R b - - 0 15',pre:'f6g4',best:'e5g7',mine:'h2h3',reply:'g4e5',line:'e5g7 g8g7 d4e6 f7e6 c3g7 b8d7 g7g6 e8d8',t:'other',loss:30,opp:'Lotte',at:1.79e9,game:7,ply:30,ok:1}
const ARTEN={
 haengt:{fen:'4k3/8/8/8/3r4/8/8/2B1K1N1 w - - 0 1',line:['c1e3','d4d8','g1f3'],x:{mine:'g1h3',reply:'d4h4',opp:'Kim',t:'hang'},will:['att']},
 verpasst:{fen:'6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1',line:['e1e8'],x:{mine:'e1e7',reply:'g8f8',opp:'Irina',t:'mate'},will:['miss','mate']},
 zugelassen:{fen:'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3',line:['g7g6','h5f3','g8f6'],x:{mine:'g8f6',reply:'h5f7',opp:'Theo',t:'mated'},will:['stop']},
 ruhig:{fen:'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',line:['g1f3','b8c6','f1b5'],x:{mine:'d1h5',reply:'b8c6',opp:'Kim',t:'other'},will:['end.better']},
}
module.exports=async function loesungsweg(browser,out){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2},pro:1,stgV:1,stg:99,elo:1000,eloN:14}})
 await Promise.all([[390,844,'de'],[320,568,'ru'],[1280,800,'en'],[390,844,'ja']].map(a=>einer(browser,out,...a)))
 console.log('PASS: Lösung Zug für Zug bis zum Gewinn, Gegenzug probieren, Lösungen nachgerechnet, vier Sprachen')
}
async function einer(browser,out,width,height,lang){
 const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce',locale:'de-DE'}),errors=[],gemeldet=[];let liste=[BSP]
 p.setDefaultTimeout(25000);p.on('pageerror',e=>errors.push(e.stack||e.message))
 await p.route('**/api/mistakes**',r=>{const u=new URL(r.request().url());if(u.pathname.endsWith('/check')){gemeldet.push(r.request().postDataJSON());return r.fulfill({json:{ok:true}})}return r.fulfill({json:u.searchParams.get('type')==='other'?liste:[]})})
 await p.addInitScript(l=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus',sound:'0',coach:'gustav','coach-on':'1'}))localStorage.setItem('ot-'+k,v)},lang)
 try{
  await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(lang==='de'?'':'?lang='+lang));await p.waitForFunction(()=>MEHR.da&&HJ.synced)
  const de=lang==='de',shot=n=>out&&p.screenshot({path:path.join(out,`weg-${n}-${lang}-${width}.jpg`),type:'jpeg',quality:84})
  const T=(k,o)=>p.evaluate(([k,o])=>T(k,o),[k,o]),sagt=()=>p.evaluate(()=>(document.querySelector('#otext .cobub p, #otext p')||document.querySelector('#otext')).innerText.replace(/\s+/g,' ').trim())
  const oeffne=async()=>{await p.evaluate(()=>{MISTS.by=null;goTab('train');tvGo('mist:other')});await p.waitForFunction(()=>TC.own&&['try','ownDone','ownEmpty'].includes(TC.state)&&!TC.busy)}
  const brett=()=>p.evaluate(()=>extG().fen().split(' ')[0]),weiter=()=>los(p.locator('#prepb'))
  // 1 · Lösung zeigen lassen: jeder der fünf Züge bekommt seinen Satz, das Brett zieht mit
  await oeffne();for(let i=0;i<5;i++)await p.evaluate(()=>tacA());await p.waitForFunction(()=>TC.state==='show'&&TC.weg?.on)
  const schritte=[];for(;;){
   const s=await p.evaluate(()=>({i:TC.weg.i,n:TC.weg.steps.length,k:TC.weg.steps[TC.weg.i].k,art:TC.weg.steps[TC.weg.i].art,nav:document.querySelector('#vlbl').textContent}));schritte.push({...s,t:await sagt(),b:await brett()})
   const z=await p.evaluate(()=>{const e=document.querySelector('#otext .cobub p, #otext p')||document.querySelector('#otext');return Math.round(e.getBoundingClientRect().height/parseFloat(getComputedStyle(e).lineHeight))});assert.ok(z<=(width<350?4:3),`${z} Zeilen bei ${lang}: ${schritte.at(-1).t}`)
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);if([0,1,3,5].includes(s.i))await shot(s.i)
   if(s.i===s.n-1)break;assert.ok((await p.locator('#prepb').innerText()).includes(await p.evaluate(()=>trRaw('Weiter'))));await weiter();await p.waitForFunction(i=>TC.weg.i===i+1,s.i)}
  assert.deepEqual(schritte.map(s=>s.art||s.k),['problem',0,1,2,3,4,'sonst','merk'])
  const soll=await p.evaluate(()=>{const g=new Chess(TC.startFen);return['e5g7','g8g7','d4e6','f7e6','c3g7'].map(u=>{mvUci(g,u);return g.fen().split(' ')[0]})});assert.deepEqual(schritte.slice(1,6).map(s=>s.b),soll,'Brett zieht mit')
  const w=async(...k)=>(await Promise.all(k.map(x=>Array.isArray(x)?T(...x):T(x)))).join(' ')
  assert.deepEqual(schritte.slice(1,6).map(s=>s.t),[await w('weg.x.b'),await w('weg.er.back','weg.er.tausch'),await w('weg.x.b',['weg.frei.q',{s:'g7'}]),await w('weg.er.back'),await w('weg.x.r','weg.end.r')])
  if(de){assert.match(schritte[0].t,/Lotte.*h3.*Sxe5/);assert.match(schritte[5].t,/Unterm Strich hast du den Turm gewonnen/)}
  assert.equal(schritte.at(-1).t,await w('merk.t','merk.tief'));assert.equal(await p.locator('#otext .mentorRecap').count(),0,'Nach der Lösung keine neue Frage')
  // Blättern in der Zugleiste zeigt den Satz zum Zug
  await p.locator('#ntrack').evaluate(()=>navGo('f'));assert.equal(await sagt(),await T('tac.st.start',{c:await T('own.white')}));await p.evaluate(()=>tacView(4));assert.equal(await sagt(),schritte[3].t)
  // 2 · Selbst für den Gegner ziehen: Der Trainer antwortet und sagt, was es bringt
  await p.evaluate(()=>{window.echt=evalPos;evalPos=async f=>({src:'Stockfish',cp:300,mate:null,best:f.startsWith('rn2k3/pp2ppr1')?'d4e6':'c3g7',pv:[]})})
  await tippe(p.locator('#tacProbe'));assert.equal(await sagt(),await T('probe.start'));const zieh=u=>p.evaluate(u=>{tacTap(u.slice(0,2));tacTap(u.slice(2,4))},u)
  await zieh('g8g7');await p.waitForFunction(()=>TC.probe.us.length===3&&!TC.probe.busy);await zieh('f7e6');await p.waitForFunction(()=>TC.probe.us.length===5&&!TC.probe.busy);assert.equal(await brett(),soll[4]);assert.ok((await sagt()).includes(await T('weg.end.r')));await shot('probe')
  await tippe(p.locator('#prepa'));assert.deepEqual(await p.evaluate(()=>[TC.probe,TC.weg.on]),[null,true])
  // Allein gelöst: kurz, was es bringt, und der ganze Weg auf „Warum?“
  await oeffne();await zieh('e5g7');await p.waitForFunction(()=>TC.state==='solved');{const s=await sagt();assert.ok(s.startsWith(await p.evaluate(()=>tnT('own.ok',TC.startFen))),s)};assert.equal(await p.evaluate(()=>wegOffen()),false);assert.ok((await p.locator('#prepa').getAttribute('aria-label')).includes(await T('weg.why')));await tippe(p.locator('#prepa'));assert.equal(await sagt(),schritte[0].t)
  // 3 · Hängende Figur, verpasstes Matt, zugelassenes Matt, ruhiger Zug: jeder Schritt hat Text, nichts bleibt offen
  for(const [n,a] of Object.entries(ARTEN)){const r=await p.evaluate(a=>{const w=wegBauen(a.fen,a.line,a.x,null),d=k=>T('weg.'+k,{m:'\n',l:'\n',r:'\n',s:'\n'}).split('\n').map(t=>t.trim()).filter(t=>/[\p{L}]/u.test(t));return{t:w.steps.map(s=>s.x.join(' ')),k:w.steps.map(s=>s.k),n:w.L.n,will:a.will.map(d)}},a)
   assert.deepEqual(r.k.filter(k=>k!=null),[...Array(r.n).keys()],n);assert.ok(r.t.length>=3,n);assert.doesNotMatch(r.t.join(' '),/\b(weg|merk|reply|open|at)\.\w|\{\w+\}|undefined/,n+' '+r.t);for(const x of r.will.flat())assert.ok(r.t.join(' ').includes(x),`${n} ${lang}: „${x}“ in ${r.t.join(' | ')}`)}
  // Schlägt der Gegner in der Hauptfolge nicht zurück, zeigt der Trainer auch das
  const wenn=await p.evaluate(()=>wegBauen('4k3/8/3p4/4n3/8/3N4/4R3/4K3 w - - 0 1',['d3e5','e8d8','e5f7','d8c7','f7d6'],null,['d6e5','e2e5','e8d7']).steps.filter(s=>s.art==='wenn').map(s=>s.x));assert.ok(wenn.length>=2);assert.equal(wenn[0][0],await T('weg.wenn'));assert.deepEqual(wenn[1][0],await T('weg.back'))
  // 4 · Mit echter Rechnung: Eine absichtlich falsche Lösung wird berichtigt, bevor sie erscheint. War der Zug aus der Partie gut, gibt es keine Aufgabe.
  if(de||lang==='en'){
   await p.evaluate(()=>{evalPos=echt});const falsch={fen:'6k1/5pp1/7p/8/3q4/8/5PPP/3R2K1 b - - 0 1',pre:'g8h7',best:'g1f1',mine:'h2h3',reply:'d4d1',t:'other',loss:30,opp:'Anna',at:1.79e9,game:9,ply:11},gut={...falsch,best:'g1f1',mine:'d1d4',ply:13,game:10}
   liste=[gut,falsch];await p.evaluate(()=>{HJ.s.mist=null});await oeffne();assert.deepEqual(await p.evaluate(()=>[TC.p.own.best,TC.sol[1],TC.p.own.line[0],TC.own.list.length]),['d1d4','d1d4','d1d4',1]);assert.deepEqual(gemeldet.map(x=>[x.game,x.ply,x.best,x.keep]),[[10,13,'g1f1',false],[9,11,'d1d4',true]].filter(x=>x[0]===10||x[0]===9));assert.ok(await p.evaluate(()=>Object.keys(mistState().nix).length===1))
   // „Lösung stimmt nicht?“ rechnet sofort noch einmal lange nach
   await zieh('d1d4');await p.waitForFunction(()=>TC.state==='solved');const vorher=gemeldet.length;await tippe(p.locator('#tacZweifel'));await p.waitForFunction(()=>!TC.busy);assert.equal(await sagt(),await T('zwei.ok',{m:await p.evaluate(()=>de('Rxd4'))}));assert.equal(gemeldet.length,vorher+1);await shot('zweifel')
   // Eine falsche, die schon als geprüft galt, wird auf Nachfrage berichtigt. Eigene Stellung, denn die von oben ist aussortiert, und das kommt beim Speichern vom Server zurück.
   liste=[{...falsch,pre:'g8h8',ok:1,line:'g1f1 d4d1'}];await p.evaluate(()=>{HJ.s.mist=null});await oeffne();for(let i=0;i<5;i++)await p.evaluate(()=>tacA());await p.waitForFunction(()=>TC.weg?.on);await tippe(p.locator('#tacZweifel'));await p.waitForFunction(()=>!TC.busy);assert.equal(await sagt(),await T('zwei.neu',{m:await p.evaluate(()=>de('Rxd4'))}));assert.equal(await p.evaluate(()=>TC.weg.line[0]),'d1d4')
  }
  assert.deepEqual(errors,[])
 }finally{await p.close()}
}
