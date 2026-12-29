/* Tagesplan: regelmäßig eine Partie, Endspiele und Karten passend zur Spielstärke, längere Probe für Starke. Dazu zwei berichtigte Regeln. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
module.exports=async function plan(browser,out){
 const runs=[[320,568,'light','de'],[390,844,'dark','de'],[1280,800,'light','de'],[390,844,'light','ru']].filter(r=>!process.env.NUR||r[0]===+process.env.NUR)
 // Erst alle Seiten laden, dann arbeiten: Der Testserver hält nur einen Spielstand. So laufen die Größen gleichzeitig.
 for(const hero of [HERO,null]){
  // Ohne Spielstand: Neuling, der den Prolog übersprungen hat. Den Anfang selbst prüft start-browser.cjs.
  seed({state:{lm:{},endg:{}},hero:hero||{xp:0,done:{},pro:1,stgV:1,stg:0}})
  const work=await Promise.all(runs.map(r=>one(browser,out,hero,...r)));await Promise.all(work.map(f=>f()))
 }
 console.log('PASS: Tagesplan mit Partien, Stoff nach Spielstärke und längerer Probe, drei Breiten und Russisch')
}
const HERO={xp:3000,done:{dorf1:1,dorf2:2,dorf3:3,dorf4:4,bru1:5,bru2:6,fes1:7,fes2:8,gew1:9,gew2:10},pro:true,stgV:1,stg:99,elo:1600,eloN:30}
async function one(browser,out,hero,width,height,theme,lang){
 const de=lang==='de',at=lang+' '+width+' '+theme
 const open=async()=>{
  const p=await browser.newPage({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE'});p.errors=[];p.setDefaultTimeout(10000);p.on('pageerror',e=>p.errors.push(e.stack||e.message))
  await p.addInitScript(([l,neu])=>{for(const [k,v] of Object.entries({lang:l,view:'heute',fx:'aus',...(neu?{}:{stgall:'1',hjlock:'0'})}))localStorage.setItem('ot-'+k,v)},[lang,!hero])
  await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(de?'':'?lang='+lang));await p.locator('#tdLos').waitFor();return p}
 const shot=(p,n)=>out&&p.screenshot({path:path.join(out,`tagesplan-${n}-${lang}-${width}-${theme}.jpg`),quality:84})
 const fits=async p=>{assert.doesNotMatch(await p.locator('main').innerText(),/\b(plan|lp|tac|learn|end)\.[a-z]|\{\w\}|undefined/,at);assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,'Passt bei '+at)}
 // Plan mit gesetzten Spieltagen (Tage zurück) und gelösten Endspielen
 const tasks=(p,ago,ends={},minutes=0)=>p.evaluate(([ago,ends,minutes])=>{
  HJ.s.eloH=ago.map(n=>({t:Date.now()-n*864e5,r:1600,o:'lotte',s:1}));ls.set('ot-endg',JSON.stringify(ends));tdEvent('x',{})
  window.__NC.ui.planMinutes=String(minutes);const s=lpLoad();s.minutes=minutes;lpStore(s);ls.set('ot-today','null');return tdPlan().tasks.map(t=>t.action+(t.eg?':'+t.eg:''))},[ago,ends,minutes])
 const p=await open()
 if(hero)return async()=>{try{
  // 1 · Zwei Tage ohne Partie: Sie schließt den Tag ab. Gestern oder heute gespielt: Endspiel.
  assert.deepEqual(await tasks(p,[2]),['opening','tac','game'],at);assert.deepEqual(await tasks(p,[1]),['opening','tac','end:kpk']);assert.deepEqual(await tasks(p,[0]),['opening','tac','end:kpk'])
  assert.ok(!(await tasks(p,[2,4,6])).includes('game'),'Drei Spieltage in der Woche genügen')
  // Partien von verbundenen Konten zählen mit
  assert.ok(!(await p.evaluate(()=>{const old=TV.data;TV.data={...old,games:[{played_at:Date.now()/1000-3600}]};HJ.s.eloH=[];const r=tdCands().find(t=>t.id==='game')?.due;TV.data=old;return r})))
  // 2 · Das Zeitbudget lässt Platz: zehn Minuten sind eine Partie, bei fünf gibt es keine
  assert.deepEqual(await tasks(p,[2],{},10),['game']);assert.ok(!(await tasks(p,[1],{},10)).includes('game'));assert.ok(!(await tasks(p,[2],{},5)).includes('game'))
  const long=await tasks(p,[2],{},20);assert.equal(long.at(-1),'game');assert.equal(long[0],'lp');assert.ok(await p.evaluate(()=>tdPlan().tasks.reduce((a,t)=>a+t.min,0)<=20))
  // Zehn Minuten sind voreingestellt. An Übungstagen kommen Lernkarten, fällige Fehler und belegte Schwächen gehen ihnen vor.
  assert.equal(await p.evaluate(()=>lpLoad().minutes),20);assert.equal((await tasks(p,[1],{},10))[0],'lp')
  const busy=await p.evaluate(()=>{
   const ev=ls.get('ot-training-events',null),again=HJ.s.study
   for(let i=0;i<4;i++)tdEvent('tac',{puzzle:'schwach'+i,themes:['pin'],focus:'pin',result:'retry'})
   HJ.s.study={...again,again:{}};for(const id of ['f1','f2'])HJ.s.study.again[id]={id,fen:START_FEN,line:['e2e4'],s:0,next:hjToday()}
   ls.set('ot-today','null');const t=tdPlan().tasks,r={ids:t.map(x=>x.action+(x.theme?':'+x.theme:'')),min:t.reduce((a,x)=>a+x.min,0)}
   HJ.s.study=again;ls.set('ot-training-events',ev);ls.set('ot-today','null');return r})
  assert.equal(busy.ids[0],'again');assert.ok(busy.ids.includes('tac:pin'),'Schwäche im Plan: '+busy.ids);assert.ok(busy.min<=10,'Zeit eingehalten: '+busy.min)
  // Eine Schwäche bei Theo braucht fünf Minuten. Die Karten machen genau so viel Platz, statt ganz auszufallen.
  const share=await p.evaluate(()=>{
   const ev=ls.get('ot-training-events',null),old=[ls.get('ot-coach',''),CO.id];ls.set('ot-coach','theo');CO.id='theo'
   for(let i=0;i<4;i++)tdEvent('tac',{puzzle:'schwach'+i,themes:['pin'],focus:'pin',result:'retry'})
   ls.set('ot-today','null');const r=tdPlan().tasks.map(t=>t.action+':'+t.min);ls.set('ot-training-events',ev);ls.set('ot-coach',old[0]);CO.id=old[1];ls.set('ot-today','null');return r})
  assert.deepEqual(share,['lp:5','tac:5'])
  // 2b · Jeder Übungstag hat neben den Karten einen Schwerpunkt: was am längsten nicht dran war. Eine angesehene Eröffnung kommt wieder, auch das Endspiel.
  const lead=await p.evaluate(()=>{
   const ev=ls.get('ot-training-events',null),st=HJ.s.study,lm=ls.get('ot-lm','{}'),eg=ls.get('ot-endg','{}'),R=REP[0],D=864e5,now=Date.now()
   HJ.s.study={intro:hjToday(9),sched:Object.fromEntries(STUDY_GOALS.map(g=>[g,{next:hjToday(-9)}]))};HJ.s.eloH=[{t:now-D,r:1600,o:'lotte',s:1}];ls.set('ot-endg','{}')
   ls.set('ot-lm',JSON.stringify({[R.line.name]:ST_LEARNING.record({},R.line,R.side,ST_LEARNING.sections(R.line,R.side)[0],'see',{errors:0,hints:0,mistakes:{}},now-2*D).entry}))
   window.__NC.ui.planMinutes='10';const s=lpLoad();s.minutes=10;s.seconds=46;lpStore(s) // 46 Sekunden je Karte: Aufgerundet passten die Karten nicht mehr neben den Schwerpunkt
   const day=E=>{ls.set('ot-training-events',JSON.stringify({seq:9,items:Object.entries(E).map(([kind,n],i)=>({seq:i+1,kind,t:now-n*D,themes:[],result:'clean',puzzle:'q'+i}))}));ls.set('ot-today','null');const t=tdPlan().tasks;return t.map(x=>x.action).join('+')+(t.reduce((n,x)=>n+x.min,0)<=10?'':' zu lang')}
   const r=[day({opening:9,end:3,tac:2,lp:1}),day({opening:1,end:5,tac:2}),day({opening:2,end:1,tac:6}),day({opening:1,end:1,tac:1,study:1})]
   ls.set('ot-lm',lm);ls.set('ot-endg',eg);HJ.s.study=st;ls.set('ot-training-events',ev);ls.set('ot-today','null');return r})
  assert.deepEqual(lead.slice(0,3),['lp+opening','lp+end','lp+tac'],at);assert.match(lead[3],/^lp\+(tac|opening|end)$/)
  // 2c · Wer nicht spielt, bekommt am nächsten Tag wieder Übungen statt noch einmal nur „Partie“.
  const pause=await p.evaluate(()=>{const old=ls.get('ot-game-offer',null);HJ.s.eloH=[];window.__NC.ui.planMinutes='10';const s=lpLoad();s.minutes=10;lpStore(s);const plan=o=>{ls.set('ot-game-offer',JSON.stringify(o));ls.set('ot-today','null');return tdPlan().tasks.map(t=>t.action)},r=[plan(null),JSON.parse(ls.get('ot-game-offer','null')),plan({d:hjToday(1),n:1}),plan({d:hjToday(2),n:1})];ls.set('ot-game-offer',old||'null');ls.set('ot-today','null');return[r[0].join(),r[1]?.n,r[1]?.d===hjToday(),r[2].includes('game'),r[2][0],r[3].join()]})
  assert.deepEqual(pause,['game',1,true,false,'lp','game'],at)
  // Verlangt die Reise ein Duell, ist das die Partie des Tages und fällt nicht aus Zeitmangel weg.
  assert.deepEqual(await p.evaluate(()=>{const s=lpLoad();s.minutes=10;lpStore(s);return lpBudget([{action:'study',min:3},{action:'opening',min:5},{action:'reise',due:true,min:10}]).map(t=>t.action)}),['reise'])
  // Reicht die Zeit nicht für alles, weichen die Karten, nicht die Fehler
  assert.deepEqual(await p.evaluate(()=>lpBudget([{action:'lp',min:6},{action:'opening',min:3},{action:'again',min:4},{action:'tac',practice:{},min:5}]).map(t=>t.action)),['again','tac'])
  // Nach einer Pause wartet auch mit Lernzeit genau die eine Stellung, die der Hinweis verspricht
  assert.ok(await p.evaluate(async()=>{await bellGo('pause');const r=view==='training'&&!!$('bellPractice');bellPractice=null;goTab('heute');return r}))
  // 3 · Endspiele nach Stärke. Ist alles frisch gelöst, macht das Endspiel Platz, statt täglich Dame gegen König zu bringen.
  const day=n=>p.evaluate(n=>hjToday(n),n),d1=await day(1),d8=await day(8),solved=d=>Object.fromEntries(['kqk','krk','krrk','kpk','kpkd','lucena','philidor'].map(k=>[k,{help:false,day:d,n:1}]))
  assert.ok(!(await tasks(p,[1],solved(d1))).some(t=>t.startsWith('end')));assert.deepEqual((await tasks(p,[1],solved(d8))).filter(t=>t.startsWith('end')),['end:kpk'])
  assert.equal(await p.evaluate(()=>{HJ.s.elo=2100;ls.set('ot-endg','{}');const e=endNext();HJ.s.elo=1600;return e.id}),'lucena')
  // 4 · Karten: Mit belegter Stärke kein Anfängerstoff, ohne Angabe schon
  const fresh=elo=>p.evaluate(elo=>{const o=HJ.s.elo,n=HJ.s.eloN;HJ.s.elo=elo;HJ.s.eloN=elo?30:0;const s={v:1,minutes:20,cards:{},skills:{}},r=lpPlan(s,hjToday(),[]).map(c=>LP_SKILLS[c.id-1].stage);HJ.s.elo=o;HJ.s.eloN=n;return r},elo)
  assert.ok((await fresh(1600)).length&&(await fresh(1600)).every(s=>s>=4));assert.ok((await fresh(0)).every(s=>s===1))
  // Eine Lücke aus eigenen Fehlern kommt trotzdem
  assert.ok(await p.evaluate(()=>lpPlan({v:1,minutes:20,cards:{},skills:{}},hjToday(),[{id:8}]).some(c=>c.id===8)))
  await tasks(p,[2]);await p.evaluate(()=>{const P=JSON.parse(ls.get('ot-today'));P.tasks=P.tasks.filter(t=>t.action==='game');ls.set('ot-today',JSON.stringify(P));tdRender()})
  if(de)assert.match(await p.locator('.tdMorgen .tdsub').innerText()+'\n'+await p.locator('#tdRow-train').innerText(),/Partie gegen \S+[\s\S]*Spielen gehört zum Training[\s\S]*Gegen \S+ spielen/);await fits(p);await shot(p,'partie')
  // 5 · Ld3 vor dem eigenen d-Bauern gilt nicht mehr als gute Entwicklung und wird begründet, Lc4 schon
  await p.evaluate(()=>{goTab('train');LP_GS[4]=[];lpRuleNote(4,()=>{});lpExample(4)});await p.waitForFunction(()=>TC.state==='try'&&TC.p?.lp?.rule===4);await p.evaluate(()=>{tacTap('f1');tacTap('d3')});await p.waitForFunction(()=>TC.help)
  assert.equal(await p.evaluate(()=>TC.state),'try');if(de)assert.match(await p.locator('#otext').innerText(),/Ld3 bringt eine Figur ins Spiel, versperrt aber Ihrem d-Bauern den Weg/);await fits(p);await shot(p,'ld3')
  await p.evaluate(()=>{tacTap('f1');tacTap('c4')});await p.waitForFunction(()=>TC.state==='solved')
  await p.evaluate(()=>{tvGo('end');EG.i=ENDG.findIndex(e=>e.id==='kpkd');endStart();document.querySelector('#krSeite [data-kr=weg]').click()});if(de){const t=await p.locator('#otext').innerText()+await p.locator('#bdTool').innerText();assert.doesNotMatch(t,/ist es Remis/);assert.match(t,/vor seinem Bauern die 6\. Reihe, gewinnt Weiß/)}await fits(p)
  assert.deepEqual(p.errors,[],at)
 }catch(e){e.message=at+': '+e.message;await shot(p,'fehler');throw e}finally{await p.close()}}
 // 6 · Neuling: zehn Minuten ohne eigene Wahl. Löst alles: Die Probe geht mit schwereren Stellungen weiter und endet beim ersten Fehler. Danach kein Anfängerstoff.
 return async()=>{try{
  assert.equal(await p.evaluate(()=>window.__NC.ui.planMinutes),'10')
  await p.locator('#tdLos').click();await p.waitForFunction(()=>TC.p?.lp?.probe&&TC.state==='try')
  const solve=wrong=>p.evaluate(w=>{if(w)TC.help=true;const go=()=>{if(TC.state!=='try')return;if(!TC.busy){const u=TC.sol[TC.step];tacTap(u.slice(0,2));tacTap(u.slice(2,4))}setTimeout(go,40)};go()},wrong)
  for(let i=0;i<8;i++){
   await p.waitForFunction(n=>TC.p?.lp?.probe&&TC.state==='try'&&TC.p.lp.number===n,i+1)
   assert.equal(await p.evaluate(()=>TC.p.lp.total),i<6?6:10,'Stellung '+(i+1));if(i===6){await fits(p);await shot(p,'probe')}
   await solve(i===7);await p.waitForFunction(()=>TC.state==='solved');await p.locator('#prepb:visible').first().click()
  }
  await p.waitForFunction(()=>lpLoad().probe.finished)
  assert.deepEqual(await p.evaluate(()=>{const s=lpLoad(),t=tdPlan().tasks[0];return[s.probe.level,s.probe.cards.length,t.done,t.target]}),[1200,8,true,8],'Letzte sicher gelöste Stufe')
  assert.ok(await p.evaluate(()=>{const s=lpLoad();s.minutes=20;return lpPlan(s,hjToday(),[]).every(c=>LP_SKILLS[c.id-1].stage>=3||s.skills[c.id])}),'Nichts Neues unter Stufe 3')
  assert.deepEqual(p.errors,[],at)
 }catch(e){e.message=at+' Probe: '+e.message;await shot(p,'fehler');throw e}finally{await p.close()}}
}
