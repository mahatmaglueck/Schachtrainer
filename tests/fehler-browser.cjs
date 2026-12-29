/* Deine Fehler: Stellungen aus eigenen Partien nach Art, mit Fortschritt. Behoben zählt nur, was allein gelingt, die Wertung bewegt nur der erste Versuch. */
const assert=require('node:assert/strict'),path=require('node:path')
const {los,server,seed}=require('./browser-fixture.cjs')
const X=(fen,pre,best,mine,loss=30)=>({fen,pre,best,mine,loss,opp:'Anna',at:1.79e9,game:1,ply:9})
const M={hang:[X('4k3/8/8/3q4/8/8/4N3/4K3 b - - 0 1','d5h5','e2f4','e1d1',12),X('6k1/5ppp/8/8/8/8/r4PPP/1R4K1 b - - 0 1','a2a7','b1b8','g1f1'),X('r3k3/8/8/3N4/8/8/8/4K3 b - - 0 1','e8d8','d5b6','e1e2',30),X('4k3/8/8/8/3r4/8/3Q4/4K3 b - - 0 1','e8e7','d2d4','e1f1')],
 mate:[X('6k1/5ppp/8/8/8/8/5PPP/1R4K1 b - - 0 1','h7h6','b1b8','g1f1')],mated:[],other:[X('4k3/8/8/8/8/8/4P3/4K3 b - - 0 1','e8d7','e1d2','e2e4',10)]}
module.exports=async function mistakes(browser,out){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2},pro:1,stgV:1,stg:99,elo:1000,eloN:14}})
 const runs=[[320,568,'dark','ru'],[390,844,'light','de'],[1280,800,'dark','en']].filter(r=>!process.env.NUR||r[0]===+process.env.NUR)
 await Promise.all((await Promise.all(runs.map(r=>one(browser,out,...r)))).map(f=>f()))
 console.log('PASS: Eigene Fehler nach Art, behoben nur allein, Wertung nur beim ersten Versuch, zwei Geräte, drei Breiten und drei Sprachen')
}
async function one(browser,out,width,height,theme,lang){
 const de=lang==='de',at=lang+' '+width,p=await browser.newPage({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE'}),errors=[],asked=[];let down=true
 p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.stack||e.message))
 await p.route('**/api/mistakes**',r=>{const t=new URL(r.request().url()).searchParams.get('type');asked.push(t);return down?r.fulfill({status:500,json:{error:'x'}}):r.fulfill({json:M[t]})})
 await p.addInitScript(l=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus',sound:'0'}))localStorage.setItem('ot-'+k,v)},lang)
 await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(de?'':'?lang='+lang));await p.locator('#tdLos').waitFor();await p.waitForFunction(()=>HJ.synced)
 const shot=x=>out&&p.screenshot({path:path.join(out,`fehler-${x}-${lang}-${width}-${theme}.jpg`),quality:84}),T=(k,o)=>p.evaluate(([k,o])=>window.eval('T')(k,o),[k,o]),card=()=>p.locator('#trGames [data-td=free-own]'),pick=()=>p.locator('[data-td=pick-free-own]'),all=async()=>{if(!await p.locator('#trainingFree').count())await p.locator('#trAll').click()}
 const fits=async w=>{assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,w+' passt bei '+at);assert.doesNotMatch(await p.locator('main').innerText(),/\b(mist|tr|tm)\.[a-z]|\{\w\}|undefined|NaN/,w+' '+at)}
 const rows=()=>p.evaluate(()=>[...document.querySelectorAll('.miList li')].map(l=>[l.dataset.mist,l.querySelector('small').textContent,l.querySelector('.btn').classList.contains('pri'),l.querySelectorAll('small').length]))
 const state=()=>p.evaluate(()=>{const M=mistState();return{ok:Object.keys(M.ok).length,tr:Object.keys(M.tr).length,r:M.r.hang&&[Math.round(M.r.hang.r),M.r.hang.n]}})
 const open=async()=>{await card().click();await p.locator('.miList').waitFor()},ready=()=>p.waitForFunction(()=>TC.own&&TC.p?.own&&TC.state==='try'&&!TC.busy),want=()=>p.evaluate(()=>TC.p.own.best)
 const move=u=>p.evaluate(u=>{tacTap(u.slice(0,2));tacTap(u.slice(2,4))},u),solved=()=>p.waitForFunction(()=>TC.state==='solved')
 return async()=>{try{
  // Ein falscher Zug ist hier immer deutlich schlechter. Das hängt nicht an der Rechenzeit.
  await p.evaluate(()=>{evalPos=async fen=>({src:'Stockfish',cp:window.good===fen.split(' ')[0]?900:-900,mate:null,best:null})
   TV.data={games:Array.from({length:4},(_,i)=>({id:i+1,summary:{},played_at:1.79e9})),tac:{n:0,themes:{}},srv:{}}
   const s=lpLoad();LP_PLACE.forEach(([id])=>{s.skills[id]={attempts:[],probe:true,placed:true}});s.probe={cards:[],solved:6,right:6,finished:hjToday(1),level:1000};lpStore(s)})
  // 1 · Antwortet der Server nicht, bleibt der bisherige Zugang. Beim nächsten Besuch wird noch einmal gefragt.
  await p.locator('#sw [data-v=train]').click();await p.waitForFunction(()=>MISTS.asked==='');assert.equal(await pick().count(),0,'Ohne Stellungen kein Platz unter den drei Karten');await all();assert.equal(await card().locator('b').last().innerText(),await T('class.errors'))
  down=false;await p.evaluate(()=>{goTab('heute');goTab('train')});await p.waitForFunction(()=>MISTS.by);await pick().waitFor();assert.ok((await pick().innerText()).includes(await T('tr.open',{n:6})));await all();assert.deepEqual(asked.slice(-4).sort(),['hang','mate','mated','other'])
  // 2 · Die Karte zählt alle Stellungen, die Seite ordnet nach Art: das meiste Offene zuerst, leere Arten fehlen, genau ein Gold.
  assert.ok((await card().innerText()).includes(await T('mist.t'))&&(await card().innerText()).replace(/\\s+/g,' ').includes((await T('mist.fixed',{n:0,m:6}))));const n=asked.length;await p.evaluate(()=>{goTab('heute');goTab('train')});assert.equal(asked.length,n,'Nicht bei jedem Besuch neu laden');await all()
  await open();const none=await T('mist.fixed',{n:0,m:4});let r=await rows();assert.deepEqual(r.map(x=>x[0]),['hang','mate','other']);assert.equal(r[0][1],none);assert.deepEqual(r.map(x=>x[2]),[true,false,false]);assert.ok(r.every(x=>x[3]===1),'Keine Elo ohne Grundlage');assert.ok(await p.evaluate(()=>[...document.querySelectorAll('.miList .mb')].every(m=>m.querySelectorAll('b').length>=4||m.childElementCount===64)),'Der Ausschnitt zeigt genug Figuren');await fits('Seite');await shot('seite')
  assert.ok(await p.evaluate(()=>[...document.querySelectorAll('.miList .btn')].every(b=>b.getBoundingClientRect().height>=44)))
  // 3 · Leichte zuerst: Schach oder Schlagen mit großem Verlust. Allein gelöst ist behoben und hebt die Wertung.
  await p.locator('[data-mistgo=hang]').click();await ready();assert.equal(await want(),'b1b8');await move('b1b8');await solved();const a=await state();assert.deepEqual([a.ok,a.tr,a.r[1]],[1,1,1]);assert.ok(a.r[0]>1000)
  // Erst falsch, dann richtig: nicht behoben, die Wertung sinkt.
  await los(p.locator('#prepb'));await ready();const u=await want();await p.evaluate(u=>{const g=new Chess(TC.g.fen());mvUci(g,u);window.good=g.fen().split(' ')[0]},u);await move('e1f1');await p.waitForFunction(()=>TC.help&&!TC.busy);await ready();await move(u);await solved();const b=await state();assert.deepEqual([b.ok,b.tr,b.r[1]],[1,2,2]);assert.ok(b.r[0]<a.r[0])
  // Mit Tipp gelöst: ebenfalls noch offen.
  await los(p.locator('#prepb'));await ready();await p.evaluate(()=>tacA());const v=await want();await move(v);await solved();assert.deepEqual([(await state()).ok,(await state()).tr],[1,3])
  // 4 · Zurück zur Karte, der Stand stimmt überall und ist gespeichert.
  await p.locator('#trainingBack').click();await p.locator('.miList').waitFor();assert.ok((await p.locator('.miAll').innerText()).includes(await T('mist.fixed',{n:1,m:6})));await p.locator('#mistW .pgBack').click();assert.ok((await pick().innerText()).includes(await T('tr.open',{n:5})));await all();assert.equal(await p.evaluate(()=>Object.keys(JSON.parse(ls.get('ot-hero')).mist.ok).length),1)
  // 5 · Noch einmal: Behobenes kommt nicht wieder. Allein gelöst zählt jetzt, die Wertung bleibt, sonst stiege sie durch Auswendiglernen.
  await open();assert.equal((await rows())[0][1],await T('mist.fixed',{n:1,m:4}));const before=(await state()).r;assert.deepEqual([before[1],(await rows())[0][3]],[3,1],'Drei Versuche reichen nicht für eine Elo');await p.locator('[data-mistgo=hang]').click();await ready();assert.equal(await p.evaluate(()=>TC.own.list.length),3);assert.notEqual(await want(),'b1b8');await move(await want());await solved();assert.equal((await state()).ok,2);assert.deepEqual((await state()).r,before)
  // 6 · Ab fünf ersten Versuchen steht die Stärke da. Alles behoben: Haken, kein Gold, trotzdem noch einmal möglich.
  await p.evaluate(()=>{const M=mistState();for(const g of mistGroups())for(const x of g.list)M.ok[mistKey(x)]=hjToday();M.r.hang.n=5;M.r.hang.r=1043});await p.locator('#sw [data-v=train]').click();assert.equal(await p.locator('.pg:not(.hide)').count(),0,'Der Reiter beginnt vorn');assert.equal(await pick().count(),0,'Nichts offen');await all();assert.ok(await card().locator('.tdDone').isVisible());await open();r=await rows();assert.ok(r.every(x=>!x[2]));assert.ok((await p.locator('.miList li').first().innerText()).includes(await T('mist.elo',{n:1040}))||(await p.locator('[data-mist=hang]').innerText()).includes(await T('mist.elo',{n:1040})));await fits('Alles behoben');await shot('behoben')
  await p.locator('[data-mistgo=hang]').click();await ready();assert.equal(await p.evaluate(()=>TC.own.list.length),4)
  // Misslingt es jetzt, ist der Fehler wieder offen.
  await p.evaluate(()=>mistDone(TC.p.own,'retry'));assert.equal((await state()).ok,5)
  // 7 · Zwei Geräte: Behobenes beider bleibt, bei der Wertung zählt die mit mehr Versuchen. Der Speicher wächst nicht endlos.
  assert.deepEqual(await p.evaluate(()=>mistMerge({ok:{a:1},tr:{a:1},r:{hang:{r:1,n:2},other:{r:5,n:6}}},{ok:{b:2},tr:{b:2},r:{hang:{r:9,n:7},mate:{r:3,n:1},other:{r:4,n:2}}})),{ok:{a:1,b:2},tr:{a:1,b:2},r:{hang:{r:9,n:7},other:{r:5,n:6},mate:{r:3,n:1}},at:{},re:{},nix:{},q:[]});assert.deepEqual(await p.evaluate(()=>{const m=mistMerge({ok:{},at:{a:'2026-01-02',b:'2026-01-01'},re:{a:'x'},nix:{c:'x'},q:[]},{ok:{},at:{a:'2026-01-01',b:'2026-01-03'},re:{b:'y'},nix:{d:'y'},q:[1]});return[m.at,m.re,m.nix,m.q]}),[{a:'2026-01-02',b:'2026-01-03'},{a:'x',b:'y'},{c:'x',d:'y'},[1]]);assert.deepEqual(await p.evaluate(()=>[mistMerge(undefined,{ok:{}}),mistMerge({ok:{}},undefined)]),[{ok:{}},{ok:{}}])
  assert.equal(await p.evaluate(()=>{const M=mistState();for(let i=0;i<900;i++)M.ok['z'+i]=1;mistDone({fen:START_FEN,pre:'e2e4',best:'e7e5',t:'other'},'clean');return Object.keys(M.ok).length}),600)
  // 8 · Eigene Fehler gehören in den Tagesplan: jeden zweiten Übungstag als Schwerpunkt, höchstens drei, leichte zuerst. Auch ohne Netz, denn der Vorrat ist gemerkt.
  await p.evaluate(async()=>{pgClear();HJ.s.mist=null;HJ.s.gr=null;mistKeep();await api('/api/hero',{method:'PUT',body:JSON.stringify(HJ.s)});MISTS.keep=MISTS.by;MISTS.by=null;HJ.s.eloH=[{t:Date.now()-864e5,r:1000,o:'lotte',s:1}];HJ.s.study={intro:hjToday(9),sched:Object.fromEntries(STUDY_GOALS.map(g=>[g,{next:hjToday(-9)}]))};window.__NC.ui.planMinutes='10';const s=lpLoad();s.minutes=10;lpStore(s)
   window.day=E=>{ls.set('ot-training-events',JSON.stringify({seq:9,items:E.map(([kind,n,own],i)=>({seq:i+1,kind,own,t:Date.now()-n*864e5,themes:[],result:'clean',puzzle:'q'+i}))}));ls.set('ot-today','null');return tdPlan().tasks.map(t=>t.action+(t.action==='own'?t.target:''))}})
  assert.deepEqual(await p.evaluate(()=>[mistState().q.length,mistDue().length,day([]),day([['tac',1,true],['tac',5]]).includes('own3'),day([['tac',3,true],['end',1]])]),[6,6,['lp','own3'],false,['lp','own3']])
  assert.ok(await p.evaluate(()=>{const p=tdPlan().tasks;return p.reduce((n,t)=>n+t.min,0)<=10}))
  // Vom Plan ans Brett: genau drei Stellungen, gemischt nach Art, der Fortschritt zählt mit, danach geht der Plan weiter.
  await p.evaluate(()=>{day([['tac',3,true],['end',1]]);goTab('heute')});const own=()=>p.evaluate(()=>{const t=tdPlan().tasks.find(t=>t.action==='own');return[t.solved||0,!!t.done]});await fits('Plan mit eigenen Fehlern');await shot('plan')
  await p.evaluate(()=>{TDL.run=true;trainingLaunch(tdPlan().tasks.find(t=>t.action==='own'))});await ready();assert.deepEqual(await p.evaluate(()=>[TC.own.list.length,TC.own.plan]),[3,true]);await fits('Eigene Stellung aus dem Plan')
  for(let i=1;i<=3;i++){await move(await want());await solved();assert.deepEqual(await own(),[i,i===3]);if(i<3){await los(p.locator('#prepb'));await p.waitForFunction(n=>TC.own.i===n&&TC.state==='try',i+1)}}
  assert.equal(await p.evaluate(()=>mistDue().length),3,'Gelöst und heute versucht ist nicht mehr dran')
  // 9 · Nach einer Woche einmal zur Probe. Gewusst: fertig. Nicht gewusst: wieder offen.
  assert.deepEqual(await p.evaluate(()=>{const M=mistState(),[a,b]=M.q.filter(x=>M.ok[mistKey(x)]),k=mistKey(a),l=mistKey(b),has=x=>mistDue().some(y=>mistKey(y)===x);M.ok[k]=M.ok[l]=hjToday(6);const r=[has(k)];M.ok[k]=M.ok[l]=hjToday(7);r.push(has(k));mistDone(a,'clean');r.push(!!M.re[k],has(k));M.ok[k]=hjToday(30);r.push(has(k));mistDone(b,'retry');r.push(!!M.ok[l],has(l));M.at[l]=hjToday(1);r.push(has(l));return r}),[false,true,true,false,false,false,false,true])
  // 10 · Auch die Auswertung im Browser merkt sich die Stellung, nicht nur die Anzahl.
  assert.deepEqual(await p.evaluate(async()=>{const old=evalPos,g=new Chess();'e4 e5 Qh5 Nc6 Bc4 Nf6'.split(' ').forEach(s=>g.move(s));const end=g.fen().split(' ')[0];evalPos=async f=>({src:'Stockfish',cp:f.split(' ')[0]===end?900:0,mate:null,best:f.split(' ')[0]===end?'h5f7':'g7g6'});try{const s=await tvQuick(g.pgn(),'b');return[s.blun,s.ex.length,s.ex[0].pre,s.ex[0].mine,s.ex[0].best,s.ex[0].ply,s.ex[0].fen.split(' ')[1]]}finally{evalPos=old}}),[1,1,'f1c4','g8f6','g7g6',5,'w'])
  // 11 · „Angegriffene Figur retten“: eigener Auftrag, und jeder geprüfte Rettungszug zählt, nicht nur der beste.
  for(const u of await p.evaluate(()=>LP_DECK[13].find(r=>r[0]==='save-0')[5].slice(0,3))){
   await p.evaluate(()=>{const s=lpLoad();delete s.cards['save-0'];lpStore(s);trainingLaunch({go:()=>lpLaunch({cards:[{id:13,key:'save-0',free:true}],solved:0,target:1})})});await p.waitForFunction(()=>TC.state==='try'&&TC.p?.id==='save-0');assert.ok((await p.locator('#otext').innerText()).includes(await T('lp.save')));await fits('Retten')
   await move(u);await solved();assert.equal(await p.evaluate(()=>TC.help||TC.hinted),false,u)}
  assert.deepEqual(errors,[])
 }finally{await p.close()}}
}
