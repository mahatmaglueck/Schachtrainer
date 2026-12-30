/* Lernweg: Jeder Tipp sagt etwas Neues, Tipp kostet nur einen Teil, Misslungenes kommt nach 1, 3 und 7 Tagen wieder,
   Neulinge beginnen mit einer kurzen Probe. */
const assert=require('node:assert/strict'),path=require('node:path')
const {alleUebungen,los,server,seed}=require('./browser-fixture.cjs')
const MATE={id:'matt1',fen:'6k1/5ppp/8/8/8/8/r4PPP/1R4K1 b - - 0 1',moves:'a2a7 b1b8',rating:700,themes:'mateIn1',themes_de:['Matt in 1']}
const FORK={id:'gabel1',fen:'r3k3/8/8/3N4/8/8/8/4K3 b - - 0 1',moves:'e8d8 d5b6',rating:800,themes:'fork',themes_de:['Gabel']}
module.exports=async function path4(browser,out){
 const runs=[[320,568,'dark','ru'],[390,844,'light','de'],[768,1024,'dark','de'],[1280,800,'light','de']].filter(r=>!process.env.NUR||r[0]===+process.env.NUR)
 for(const r of runs)await one(browser,out,...r)
 console.log('PASS: Tipps, Teilwertung, Wiederholung und kurze Probe, vier Breiten')
}
async function one(browser,out,width,height,theme,lang){
 const de=lang==='de',open=async(neu)=>{
  seed({state:{lm:{},endg:{}},// Neuling, der den Prolog übersprungen hat. Den Anfang selbst prüft start-browser.cjs.
   hero:neu?{xp:0,done:{},pro:1,stgV:1,stg:0}:{xp:900,done:{dorf1:1,dorf2:2},pro:true,stgV:1,stg:99}})
  const p=await browser.newPage({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE'});p.errors=[];p.sent=[];p.next=MATE
  p.setDefaultTimeout(10000);p.on('pageerror',e=>p.errors.push(e.stack||e.message))
  await p.route('**/api/tactics/next**',r=>r.fulfill({json:p.next}));await p.route('**/api/tactics/result',r=>{p.sent.push(r.request().postDataJSON());r.fulfill({json:{rating:1000,delta:0}})})
  await p.addInitScript(([l,neu])=>{for(const [k,v] of Object.entries({lang:l,view:'heute',fx:'aus',...(neu?{}:{stgall:'1',hjlock:'0'})}))localStorage.setItem('ot-'+k,v)},[lang,neu])
  await p.goto('http://127.0.0.1:'+server.address().port+'/frame');await p.locator('#tdLos').waitFor();return p}
 const shot=(p,n)=>out&&p.screenshot({path:path.join(out,'lernweg-'+n+'-'+width+'-'+theme+'.jpg'),quality:84})
 const clean=async p=>assert.doesNotMatch(await p.locator('main').innerText(),/\b(tip|again|lp|tac|learn)\.[a-z]|\{\w\}|undefined/,'Texte vorhanden bei '+lang)
 const wide=async(p,w)=>assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,w+' passt bei '+width)
 const start=async(p,x)=>{p.next=x;await p.evaluate(()=>{goTab('train');TC.p=null;TC.state='idle';trainingOptions().find(o=>o[0]==='taktik')[4]()});await p.waitForFunction(id=>TC.state==='try'&&TC.p?.id===id,x.id)}
 const say=p=>p.evaluate(()=>document.querySelector('#otext').innerText.replace(/\s+/g,' '))
 const play=(p,u)=>p.evaluate(u=>{tacTap(u.slice(0,2));tacTap(u.slice(2,4))},u)
 let p=await open(false)
 try{
  /* 1 · Bei jedem Trainer und jeder Aufgabe sagt der erste Tipp etwas, das noch nicht dasteht, und verrät weder Figur noch Zielfeld. */
  for(const id of ['erna','theo','gustav','fridolin','irina'])for(const x of [MATE,FORK]){
   await p.evaluate(id=>{CO.id=id;CO.on=true;ls.set('ot-coach',id)},id);await start(p,x)
   const asked=await p.evaluate(()=>{const d=document.createElement('div');d.innerHTML=tacPrompt();return d.textContent.trim()});await p.evaluate(()=>tacA())
   const tip=await p.evaluate(()=>{const d=document.createElement('div');d.innerHTML=TC.msg;return d.textContent.trim()})
   assert.ok(tip&&!asked.includes(tip),`${id} ${x.id}: Tipp „${tip}“ steht schon in „${asked}“`);const u=x.moves.split(' ')[1];assert.ok(!tip.includes(u.slice(0,2))&&!tip.includes(u.slice(2)),'Tipp verrät den Zug: '+tip)
  }
  await p.evaluate(()=>{CO.id='erna';ls.set('ot-coach','erna')});await start(p,MATE);await p.evaluate(()=>tacA());assert.ok((await say(p)).includes(await p.evaluate(()=>goalAsk('mate1',TC.g.fen()))),'Der erste Tipp ist die passende Frage');await p.evaluate(()=>tacA());if(de)assert.match(await say(p),/noch auf 2 Felder/);await clean(p);await wide(p,'Tipp');await shot(p,'tipp')
  /* 2 · Gemeldet wird, was wirklich war: Tipp allein, Tipp mit Fehlversuch, nur Fehlversuch, ohne Hilfe. */
  p.sent.length=0;await play(p,'b1b8');await p.waitForFunction(()=>TC.state==='solved');await start(p,MATE);await play(p,'b1b7');await p.evaluate(()=>tacA());await play(p,'b1b8');await start(p,MATE);await play(p,'b1b7');await play(p,'b1b8');await start(p,MATE);await play(p,'b1b8');await p.waitForFunction(()=>TC.state==='solved')
  for(let i=0;i<50&&p.sent.length<4;i++)await p.waitForTimeout(30)
  assert.deepEqual(p.sent.map(x=>[x.outcome,x.help,x.miss]),[['clue',true,false],['clue',true,true],['retry',true,true],['clean',false,false]])
  /* 3 · Mehrere Aufgaben gemerkt, heute noch nicht fällig. Am nächsten Tag vor neuem Stoff, ohne Wertung. */
  await start(p,FORK);await play(p,'d5c7');await play(p,'d5b6');await p.waitForFunction(()=>TC.state==='solved')
  const Q=()=>p.evaluate(()=>Object.values(studyAgain()).map(x=>[x.id,x.s,Math.round((Date.parse(x.next)-Date.parse(hjToday()))/864e5)]))
  assert.deepEqual(await Q(),[['matt1',0,1],['gabel1',0,1]]);await p.evaluate(()=>goTab('train'));assert.equal(await p.locator('[data-td=study-retry]').count(),0,'Heute noch nicht')
  await p.evaluate(()=>{for(const x of Object.values(HJ.s.study.again))x.next=hjToday();HJ.s.eloH=[{t:Date.now()-864e5,r:800,o:'lotte',s:1}];ls.set('ot-today','null');goTab('heute')});await p.locator('#tdLos').waitFor()
  assert.equal(await p.evaluate(()=>{const t=tdPlan().tasks.map(t=>t.action),i=t.indexOf('again');return i>=0&&(t.indexOf('opening')<0||i<t.indexOf('opening'))}),true,'Vor neuem Stoff');await clean(p);await wide(p,'Heute');await shot(p,'heute')
  await p.evaluate(()=>goTab('train'));assert.equal(await p.locator('#today [data-td=study-retry]:not(#trAllW *)').count(),0,'Fälliges steht in Heute und unter Alle Übungen');await alleUebungen(p);if(de)assert.match(await p.locator('#trRepeat [data-td=study-retry]').innerText(),/2 Aufgaben fällig/)
  const n=p.sent.length;await p.locator('[data-td=study-retry]').click();await p.waitForFunction(()=>view==='study')
  const ids=[];for(let i=0;i<2;i++){const e=await p.evaluate(()=>[STUDY.entry.id,STUDY.entry.line]);ids.push(e[0]);if(i)await p.evaluate(()=>studyAnswer('e1e2'));for(const u of e[1].filter((_,k)=>k%2===0))await p.evaluate(u=>studyAnswer(u),u);await p.waitForFunction(()=>STUDY.done);if(de)assert.match(await p.locator('#againNext').innerText(),i?/morgen/:/in 3 Tagen/);await wide(p,'Wiederholung');if(!i)await shot(p,'wieder');await los(p.locator('#prepb'))}
  assert.equal(new Set(ids).size,2,'Beide nacheinander');assert.equal(await p.evaluate(()=>view),'training');assert.equal(p.sent.length,n,'Ohne Wertung')
  assert.deepEqual((await Q()).sort(),[[ids[0],1,3],[ids[1],0,1]].sort());assert.equal(await p.evaluate(()=>tdPlan().tasks.find(t=>t.action==='again').done),true)
  // Dreimal allein gelöst: fertig. Höchstens 40 bleiben gemerkt, eine alte Einzelmerkung zieht um.
  assert.deepEqual(await p.evaluate(id=>[studyAgainDone(id,true),studyAgainDone(id,true),studyAgain()[id]===undefined],ids[0]),[7,0,true])
  assert.deepEqual(await p.evaluate(()=>{HJ.s.study={retry:{id:'alt',fen:START_FEN,line:['e2e4']}};const a=studyAgainDue().map(x=>x.id).join();for(let i=0;i<45;i++)studyRemember({id:'n'+i,fen:START_FEN,moves:'e2e4 e7e5'});const k=Object.keys(studyAgain());return[a,HJ.s.study.retry===undefined,k.length,k.at(-1)]}),['alt',true,40,'n44'])
  assert.deepEqual(p.errors,[])
 }finally{await p.close()}
 /* 4 · Neuling: Die Probe steht vorn, hat sechs Stellungen, danach kommt der übrige Plan. Wer schon geübt hat, wird nicht gefragt. */
 p=await open(true)
 try{
  assert.equal(await p.evaluate(()=>tdPlan().tasks[0].action),'probe');if(de)assert.match(await p.locator('.tdMorgen .tdsub').innerText(),/Lernprobe · 6 Min/);await clean(p);await wide(p,'Neuling');await shot(p,'neuling')
  await p.locator('#tdLos').click();await p.waitForFunction(()=>TC.p?.lp?.probe&&TC.state==='try');assert.equal(await p.evaluate(()=>TC.p.lp.total),6);await wide(p,'Probe');await shot(p,'probe')
  const solve=wrong=>p.evaluate(w=>{if(w)TC.help=true;const go=()=>{if(TC.state!=='try')return;if(!TC.busy){const u=TC.sol[TC.step];tacTap(u.slice(0,2));tacTap(u.slice(2,4))}setTimeout(go,60)};go()},wrong)
  for(let i=0;i<3;i++){await p.waitForFunction(n=>TC.p?.lp?.probe&&TC.state==='try'&&TC.p.lp.number===n,i+1);await solve(i>0);await p.waitForFunction(()=>TC.state==='solved');await los(p.locator('#prepb:visible').first())}
  await p.waitForFunction(()=>lpLoad().probe.finished);const t=await p.evaluate(()=>{const P=tdPlan().tasks;return[P[0].done,P[0].target,P.length>1,lpFirst()]});assert.deepEqual(t,[true,3,true,false],'Nach zwei Fehlversuchen Schluss, dann der übrige Plan')
  assert.deepEqual(p.errors,[])
 }finally{await p.close()}
}
