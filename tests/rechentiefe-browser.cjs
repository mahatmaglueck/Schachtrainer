/* Der Trainer erkennt am Zug, wie weit jemand gerechnet hat: bekannte Stellungen, fünf Trainer, kein falsches Lob, das Bild im Profil. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
// Die Beispielstellung aus #263: Sxe6 übersieht die Antwort, ist aber der zweite Zug der Lösung.
const BSP=['rn2k1r1/pp2ppb1/2p1b2p/4B1p1/3N1Pn1/2QP2P1/qPP4P/2K1RB1R w - - 0 16','e5g7 g8g7 d4e6 f7e6 c3g7']
// [Stellung, Lösung, versuchter Zug, erkannte Tiefe, kommt später in der Lösung]
const BEKANNT=[
 [...BSP,'d4e6',1,true],[...BSP,'h2h3',0,false],[...BSP,'e5b8',1,false],[...BSP,'c3c6',0,false],
 ['r2qk2r/ppp2pp1/3b1n2/6B1/3nP3/2N2Bp1/PPP4P/R2QK2R w KQkq - 0 12','d1d4 g3g2 d4a4','g5f6',1,false],
 ['3r2k1/1p3ppp/p5b1/4N1Q1/q7/P7/5PPP/2r1R1K1 w - - 0 31','g5d8 a4e8 d8e8','g5c1',2,false],
 ['b3r2k/1q3p1p/pp6/4RN2/P7/1BP3r1/1P3K1P/4R3 w - - 0 30','e5e8 g3g8 e8g8 h8g8 e1e8','f2g3',2,false],
 ['b3r2k/1q3p1p/pp6/4RN2/P7/1BP3r1/1P3K1P/4R3 w - - 0 30','e5e8 g3g8 e8g8 h8g8 e1e8','f5g3',2,false],
 ['8/1R6/3p3k/2b1n1Rp/1p2P3/2p4K/1P2B2P/8 b - - 0 43','c3c2 b7g7 c2c1q g7g8 c1g5 g8g5 h6g5','h6g5',2,false],
 ['6k1/6p1/2q4p/2p1p2Q/1pP5/1P2r2P/6P1/3R2K1 w - - 2 40','d1d8 g8h7 h5f5 c6g6 d8h8 h7h8 f5g6','h5h6',1,false],
 ['6k1/6p1/2q4p/2p1p2Q/1pP5/1P2r2P/6P1/3R2K1 w - - 2 40','d1d8 g8h7 h5f5 c6g6 d8h8 h7h8 f5g6','h5f5',0,true],
 ['5rk1/1Q1R1pp1/7p/4P1b1/1p3q2/1P6/r4PPP/B4RK1 b - - 2 26','f4f2 f1f2 a2a1 d7d1 a1d1 f2f1 g5e3 g1h1 d1f1','a2a1',1,true],
 ['8/8/p3p3/1p4K1/1P3P2/Pk6/8/8 w - - 4 40','g5f6 b3a3 f6e6 a3b4 f4f5 b4a4 f5f6 b5b4 f6f7 b4b3 f7f8q','f4f5',0,true],
 // Unterverwandlung, gleiches Feld mit anderer Absicht, einfach übersehene Dame: Dazu sagt der Trainer nichts.
 ['8/1K5P/1Q6/8/8/5n2/6k1/7q w - - 1 63','b6b2 g2g3 h7h8q h1h8 b2h8','h7h8n',0,false],
 ['3rk2r/p3bp1p/2p3p1/8/P4P2/1bQq1N2/6PP/2K1R2R w k - 0 21','c3h8 e8d7 f3e5 d7c7 e5d3 e7a3 h8b2','c3b2',0,false],
 ['4k3/8/2p5/3p4/q1P5/1P6/8/4K3 w - - 0 1','b3a4 d5c4','c4d5',0,false],
]
module.exports=async function rechentiefe(browser,out){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2,dorf3:3,dorf4:4},pro:true,stgV:1,stg:99,elo:1000,eloN:12}})
 await Promise.all([['erna','de',390],['theo','de',390],['gustav','de',320],['irina','en',768],['fridolin','de',1280]].map(async([trainer,lang,width],nr)=>{
  const p=await browser.newPage({viewport:{width,height:844},reducedMotion:'reduce'}),errors=[],at=' bei '+trainer+' '+lang
  p.setDefaultTimeout(25000);p.on('pageerror',e=>errors.push(e.stack||e.message))
  await p.route('**/api/mistakes**',r=>{const u=new URL(r.request().url());return r.fulfill({json:u.pathname.endsWith('/check')?{ok:true}:u.searchParams.get('type')==='other'?[{fen:'rn2k1r1/pp2ppb1/2p1bn1p/4B1p1/3N1P2/2QP2P1/qPP4P/2K1RB1R b - - 0 15',pre:'f6g4',best:'e5g7',mine:'h2h3',reply:'g4e5',line:'e5g7 g8g7 d4e6 f7e6 c3g7',t:'other',loss:30,opp:'Lotte',at:1.79e9,game:7,ply:30,ok:1}]:[]})})
  await p.addInitScript(([l,c])=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,coach:c,'coach-on':'1',sound:'0'}))localStorage.setItem('ot-'+k,v)},[lang,trainer])
  const T=(k,o)=>p.evaluate(([k,o])=>lehrSie(T(k,o)),[k,o]),sagt=()=>p.evaluate(()=>(document.querySelector('#otext .cobub p, #otext p')||document.querySelector('#otext')).textContent.replace(/\s+/g,' ').trim())
  try{
   await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(lang==='de'?'':'?lang='+lang));await p.waitForFunction(()=>MEHR.da&&HJ.synced)
   assert.equal(await p.evaluate(()=>coach().id),trainer)
   // 1 · Stellungen mit bekannter Tiefe
   if(!nr)for(const [fen,line,u,n,sp] of BEKANNT)assert.deepEqual(await p.evaluate(([f,l,u])=>{const x=rtStufe(f,u,l.split(' '));return[x?.n||0,!!x?.spaeter]},[fen,line,u]),[n,sp],u+' in '+fen)
   // 2 · In der Beispielstellung: Sxe6 bekommt das Lob für die Idee und die Antwort des Gegners
   await p.evaluate(()=>{MISTS.by=null;HJ.s.tief=null;evalPos=async f=>({src:'Stockfish',cp:f.includes(' b ')&&f.startsWith('rn2k1r1/pp2ppB1')?500:-300,mate:null,best:null,pv:[]});goTab('train');tvGo('mist:other')});await p.waitForFunction(()=>TC.own&&TC.state==='try'&&!TC.busy)
   const zieh=async u=>{await p.evaluate(u=>{tacTap(u.slice(0,2));tacTap(u.slice(2,4))},u);await p.waitForFunction(()=>!TC.busy)}
   await zieh('d4e6');let t=await sagt();assert.ok(t.startsWith(await T('rt.spaeter')),t+at);assert.match(t,/e5/,'nennt die Antwort'+at);assert.deepEqual(await p.evaluate(()=>TC.reply.line),['d4e6','g7e5']);if(out)await p.screenshot({path:path.join(out,`rechentiefe-${trainer}.png`)})
   assert.deepEqual(await p.evaluate(()=>HJ.s.tief),[[2,0]])
   // 3 · Lxb8 nimmt etwas, der Turm nimmt zurück: Der Trainer nennt die Antwort. Ein ruhiger Zug ohne Bezug bekommt weder Lob noch Vermutung.
   await zieh('e5b8');t=await sagt();assert.ok(t.startsWith((await T('rt.eins'))+' '+(await T('rt.antwort',{r:await p.evaluate(()=>de('Rxb8'))}))),t+at);await zieh('b2b3');t=await sagt();for(const k of ['rt.eins','rt.zwei','rt.spaeter'])assert.ok(!t.includes(await T(k)),t+at)
   assert.ok(t.includes(await p.evaluate(()=>tnT('rt.tausch',TC.g.fen()))),'Der dritte Hinweis zeigt über den Tausch hinaus: '+t+at);assert.deepEqual(await p.evaluate(()=>HJ.s.tief),[[2,0]],'Nur der erste Fehlversuch zählt')
   if(trainer==='fridolin')assert.match(await T('rt.zwei')+await T('rt.tausch'),/Rechnen Sie.*können Sie/)
   // 4 · Ohne Hilfe gelöst zählt mit drei eigenen Zügen
   await p.evaluate(()=>{MISTS.by=null;goTab('train');tvGo('mist:other')});await p.waitForFunction(()=>TC.own&&TC.state==='try'&&!TC.busy);await zieh('e5g7');await p.waitForFunction(()=>TC.state==='solved');assert.deepEqual(await p.evaluate(()=>HJ.s.tief),[[2,0],[3,1]])
   // 5 · Erst viele Aufgaben geben ein Bild. Danach beginnen neue Themen einen Zug tiefer.
   const bild=L=>p.evaluate(L=>{HJ.s.tief=L;const d=document.createElement('div');d.innerHTML=lpGains();return[rtWeite(),d.querySelector('#rtBild')?.textContent||'',lpStufe({skills:{},cards:{}},8)]},L),mal=(n,x)=>Array.from({length:n},()=>x)
   assert.deepEqual((await bild(mal(9,[2,1]))).slice(0,2),[0,'']);assert.deepEqual(await bild([...mal(8,[2,1]),...mal(5,[3,0]),...mal(3,[3,1])]),[2,await p.evaluate(()=>T('rt.bild',{n:2})),3]);assert.deepEqual((await bild([...mal(6,[1,1]),...mal(6,[2,0])])).slice(0,2),[1,await p.evaluate(()=>T('rt.bild1'))]);assert.equal((await bild(mal(12,[1,0])))[0],0)
   assert.deepEqual(errors,[],at)
  }finally{await p.close()}
 }))
 console.log('PASS: Rechentiefe am Zug erkannt, sechzehn Stellungen, fünf Trainer')
}
