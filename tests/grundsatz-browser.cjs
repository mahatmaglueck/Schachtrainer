/* Grundsätze zu eigenen Fehlern: nur bei klarem Verstoß, höchstens zwei nach der Partie, danach Training mit der eigenen Stellung. */
const assert=require('node:assert/strict'),path=require('node:path')
const {los,server,seed}=require('./browser-fixture.cjs'),FIX=require('./grundsatz-fixture.json')
// Beispiele aus echten Partien haben nur die Stellung. Dazu ein möglicher gegnerischer Zug davor, damit sie denselben Weg gehen wie in der App.
const {Chess}=require('../src/vendor/chess.js')
for(const x of FIX.filter(x=>!x.line)){
 const at=new Chess(x.fen),foe=at.turn()==='w'?'b':'w',place=x.fen.split(' ')[0]
 find:for(const s of at.SQUARES){
  const q=at.get(s);if(q?.color!==foe||q.type==='p')continue
  for(const t of at.SQUARES){
   if(at.get(t))continue
   const g=new Chess(x.fen);g.remove(s);g.put(q,t);const f=g.fen().split(' ');f[1]=foe;f[2]=f[3]='-';if(!g.load(f.join(' ')))continue
   const m=g.move({from:t,to:s});if(m&&g.fen().split(' ')[0]===place){x.fen=f.join(' ');x.line=m.san;break find}
  }
 }
 assert.ok(x.line,x.w)
}
module.exports=async function principles(browser,out){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2,dorf3:3},pro:1,stgV:1,stg:99,elo:1200,eloN:14}})
 const runs=[[320,568,'dark','ru'],[390,844,'light','de'],[1280,800,'dark','en']].filter(r=>!process.env.NUR||r[0]===+process.env.NUR)
 await Promise.all((await Promise.all(runs.map(r=>one(browser,out,...r)))).map(f=>f()))
 console.log('PASS: Grundsätze aus eigenen Fehlern erkannt, höchstens zwei genannt, geübt, erinnert und als eingehalten gemeldet, drei Breiten und drei Sprachen')
}
async function one(browser,out,width,height,theme,lang){
 const de=lang==='de',at=lang+' '+width,p=await browser.newPage({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE'}),errors=[]
 p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.stack||e.message))
 await p.route('**/api/gm/**',r=>r.fulfill({status:502,json:{}}))
 await p.addInitScript(l=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus',sound:'0','coach-on':'1',coach:'erna'}))localStorage.setItem('ot-'+k,v)},lang)
 await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(de?'':'?lang='+lang));await p.locator('#tdLos').waitFor();await p.waitForFunction(()=>HJ.synced)
 await p.evaluate(()=>{const s=lpLoad();LP_PLACE.forEach(([id])=>{s.skills[id]={attempts:[],probe:true,placed:true}});s.probe={cards:[],solved:6,right:6,finished:hjToday(1),level:1000};s.minutes=10;lpStore(s);ls.set('ot-today','null')})
 const shot=x=>out&&p.screenshot({path:path.join(out,`grundsatz-${x}-${lang}-${width}-${theme}.jpg`),quality:84,fullPage:true}),T=(k,o)=>p.evaluate(([k,o])=>window.eval('T')(k,o),[k,o])
 const fits=async w=>{assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,w+' passt bei '+at);assert.doesNotMatch(await p.locator('main').innerText(),/\b(gr|ge|lp|tr)\.[a-z0-9]|\{\w\}|undefined|NaN/,w+' '+at);assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('.pg:not(.hide):not(.pgUnder) .btn,.geCard button')].filter(b=>b.getClientRects().length&&(b.getBoundingClientRect().height<44||b.scrollWidth>b.clientWidth+1)).map(b=>b.textContent)),[],w+' '+at)}
 const start=()=>p.evaluate(()=>{$('hjtoast')?.classList.remove('on');ls.set('ot-spsave','');goTab('spielen');spStart(spOpp('lotte'),'w','off');side='w';flip=false})
 // Ein eigener Zug mit fester Bewertung, über denselben Weg wie in der Partie
 const move=(pgn,san,best,reply,cp=-500,mate)=>p.evaluate(async([pgn,san,best,reply,cp,mate])=>{const old=evalPos;try{if(pgn)game.load_pgn(pgn);const fb=game.fen();CO.pre=null;const r=game.move(san);evalPos=async f=>f===fb?{cp:30,best,depth:14,pv:[best]}:{...(mate?{mate}:{cp}),best:reply,depth:14,pv:[reply]};await coReview(fb,r)}finally{evalPos=old}return(game.__gr||[]).map(x=>x.i)},[pgn,san,best,reply,cp,mate])
 const end=async(res='0-1')=>{await p.evaluate(res=>{CO.wait=false;CO.stats.acc=[90,80,70,95,60,88];PG.over={res,why:'resign'};finishTrainerGame()},res);await p.waitForFunction(()=>game?.__end);return p.evaluate(()=>({fact:game.__end.fact,notes:game.__end.notes,top:game.__end.gr.map(x=>x.i)}))}
 const LINE='1. e4 e5 2. Nf3 Nc6 3. Bc4 Nf6 4. d3 h6'
 return async()=>{try{
  // 1 · Erkennung: jede Stellung mit genau ihrer Regel, Unklares bleibt stumm
  const got=await p.evaluate(F=>F.map(x=>{const g=new Chess(x.fen);x.line.split(' ').forEach(s=>{if(!g.move(s))throw Error(x.w)});const h=g.history({verbose:true}),fen=g.fen(),u=m=>m.from+m.to+(m.promotion||''),of=s=>u(new Chess(fen).move(s)),t=new Chess(fen);t.move(x.mine);return[x.w,grRule({fen,pre:u(h.at(-1)),mine:of(x.mine),best:of(x.best),reply:x.reply?u(t.move(x.reply)):'',ply:x.fen?80:h.length,mated:!!x.mated})]}),FIX)
  assert.deepEqual(got,FIX.map(x=>[x.w,x.rule]))
  // 2 · In der Partie: Der Verstoß wird gemerkt. Ein kleiner Verlust nicht, ein zurückgenommener zählt am Ende nicht.
  await start();assert.deepEqual(await move(LINE,'Ba6','e1g1','b7a6'),[2]);await p.evaluate(()=>{game.undo()});assert.deepEqual(await move('','Nbd2','e1g1','f8c5',10),[2]);let e=await end();assert.deepEqual(e.top,[],'Zurückgenommen');assert.equal(await p.evaluate(()=>HJ.s.gr.g),1)
  // 3 · Die Karte nennt den Grundsatz statt der Zahl der Patzer. Üben steht daneben, Gold bleibt der eine Hauptschritt.
  await start();await move(LINE,'Ba6','e1g1','b7a6');e=await end();assert.deepEqual(e.top,[2]);assert.equal(e.fact,'');await p.locator('.geCard').waitFor();const card=await p.locator('.geCard').innerText();assert.equal(await p.locator('.geRule b').innerText(),await T('lp.rule2'));assert.equal(await p.locator('.geRule small').innerText(),await T('gr.s2',{s:'a6'}),'Was in dieser Partie passiert ist');assert.ok(!card.includes(await T('ge.blun',{n:1}))&&!card.includes(await T('ge.q.lost')));assert.equal(await p.locator('#krGold .pri').innerText(),await T('gr.own'),'Gold führt zum genannten Grundsatz');assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('#spKreise [data-ge]')].filter(b=>b.getClientRects().length||b.matches('.krIm')).sort((a,b)=>a.dataset.ge-b.dataset.ge).map(b=>b.ariaLabel||b.textContent)),[await T('gr.own'),await T('ge.look'),await T('ge.again'),await p.evaluate(()=>stT(['Gegen {n} trainieren','Train against {n}']).replace('{n}','Lotte'))]);assert.equal(await p.locator('.geCard q').count(),0);assert.ok(card.split(/\s+/).length<45,'Kurz: '+card.split(/\s+/).length);await fits('Karte');await shot('karte')
  // Gold öffnet sofort die eigene Stellung. Zurück führt zur eigenen Partie, solange nichts gelöst ist unverändert.
  await los(p.locator('#krGold .pri'));await p.waitForFunction(()=>mode==='tactic'&&TC.state==='try'&&TC.p?.own?.best==='e1g1');assert.ok((await p.locator('#trainingBack').getAttribute('aria-label')).endsWith(await T('gmv.back')));await p.locator('#trainingBack').click();await p.locator('.geCard').waitFor();assert.deepEqual(await p.evaluate(()=>[view,mode,PG.over.res,TR.game]),['spiel','play','0-1',null]);assert.equal(await p.locator('.geCard').innerText(),card)
  await p.evaluate(()=>grPage(2,T('gmv.back')));await p.locator('#grW .lwSteps li').first().waitFor();assert.equal(await p.locator('#grW [data-gr]').count(),2);assert.equal(await p.locator('#grW .btn.pri').getAttribute('data-gr'),'0');assert.ok((await p.locator('#grW').innerText()).includes(await p.evaluate(()=>T('gr.pos',{n:5,m:de('Ba6')}))));assert.equal(await p.locator('#zentop').isVisible(),false,'Kein Zen-Knopf ohne Brett');await fits('Seite');await shot('seite');await p.locator('#grW .pgBack').click();assert.ok(await p.locator('.geCard').isVisible(),'Zurück zur Karte')
  // 4 · Vor der nächsten Partie erinnert der Trainer, ohne Trainer nicht.
  await start();assert.equal(await p.locator('#cotext').innerText(),await T('gr.mind',{r:await T('lp.rule2')}));await p.evaluate(()=>{CO.on=false});await start();assert.equal(await p.locator('#cobub').evaluate(b=>b.classList.contains('hide')),true);await end();assert.equal(await p.evaluate(()=>{CO.on=true;return HJ.s.gr.g}),2,'Ohne Trainer zählt keine Partie')
  // 5 · Der Grundsatz ist Pflicht: Er steht in „Heute“, nicht oben in „Trainieren“. Die eigene Stellung zuerst, dann die neue. Danach ist er erledigt.
  await p.evaluate(()=>goTab('train'));const advice=p.locator('.trAdvice');await advice.waitFor();assert.ok(!(await advice.innerText()).includes(await T('lp.rule2')));const pflicht=()=>p.evaluate(()=>!!tdFaellig(tdFaelligAlle(tdPlan().tasks))?.acts.some(a=>a.t===grText(2)));assert.equal(await pflicht(),true,'Der Grundsatz steht in „Heute“');assert.equal(await p.evaluate(()=>lessonRule()),2);await fits('Empfehlung');await p.evaluate(()=>grPage(2));await p.locator('#grW .btn.pri').click()
  await p.waitForFunction(()=>mode==='tactic'&&TC.state==='try'&&TC.p?.own);assert.deepEqual(await p.evaluate(()=>[TC.p.own.best,TC.me]),['e1g1','w']);await p.evaluate(()=>tacAttempt({u:'e1g1',mv:TC.g.moves({verbose:true}).find(m=>m.san==='O-O')}));await p.waitForFunction(()=>TC.state==='solved');await p.locator('#trainingBack').click();await p.locator('#grW .lwSteps').waitFor();assert.equal(await p.locator('#grW .btn.pri').getAttribute('data-gr'),'1')
  await p.locator('#grW .btn.pri').click();await p.waitForFunction(()=>TC.p?.lp?.rule===2&&TC.p.lp.demo&&TC.done);await p.evaluate(()=>tacB());await p.waitForFunction(()=>TC.p?.lp?.rule===2&&TC.state==='try'&&!TC.busy);await p.evaluate(()=>{const u=TC.p.lp.answers[0];tacAttempt({u,mv:TC.g.moves({verbose:true}).find(m=>m.from+m.to===u.slice(0,4))})});await p.waitForFunction(()=>TC.state==='solved');await p.locator('#trainingBack').click();await p.locator('#grW .lwSteps').waitFor();assert.equal(await p.locator('#grW .btn.pri').count(),0);assert.deepEqual(await p.evaluate(()=>grOpen()),[]);assert.equal(await pflicht(),false,'Danach steht er nicht mehr in „Heute“');await fits('Erledigt')
  // 6 · Drei Verstöße: Genannt werden die zwei teuersten. Dieselbe Regel zählt zusammen.
  await start();await move(LINE,'Ba6','e1g1','b7a6',-150);await p.evaluate(()=>{game.move('bxa6')});await move('','a3','e1g1','c8b7',-400);await p.evaluate(()=>{game.move('Bb7')});await move('','Nxe5','e1g1','c6e5',-600);e=await end();assert.deepEqual(e.top,[12,7]);await p.locator('.geCard').waitFor();assert.equal(await p.locator('.geRule b').innerText(),await T('lp.rule12'));assert.ok(!(await p.locator('.geCard').innerText()).includes(await T('lp.rule7')),'Der zweite wartet unter Mehr');await fits('Zwei');
  // Gold bleibt ohne Scrollen sichtbar, auch mit der längsten Regel und dem längsten Satz.
  if(width===390)for(const i of [1,2,5,6,7,9,11,12,14,15])assert.ok(await p.evaluate(i=>{const r=game.__end.gr[0],old={...r};r.i=i;r.say=T('gr.s'+i,{n:24,m:'Sf3xe5+',o:'Dh4xf2+',s:'e5'});draw();scrollTo(0,0);const ok=document.querySelector('#krGold .pri').getBoundingClientRect().bottom<=document.querySelector('#sw').getBoundingClientRect().top;Object.assign(r,old);draw();return ok},i),'Gold ohne Scrollen, Regel '+i)
  await p.locator('#geMore').click();assert.ok((await p.locator('#geExtra').innerText()).includes(await T('lp.rule7')));await fits('Mehr');await p.locator('#geRule2').click();assert.equal(await p.locator('#grW .pgH').innerText(),await T('lp.rule7'));await p.locator('#grMore').click();assert.equal(await p.locator('#grW .pgH').innerText(),await T('lp.rule12'));await p.locator('#grW .pgBack').click()
  // Jede erkennbare Regel hat ihren Satz, ohne den besseren Zug zu verraten.
  assert.deepEqual(await p.evaluate(F=>F.filter(x=>x.rule!=null).map(x=>{const g=new Chess(x.fen),h=x.line.split(' ');h.slice(0,-1).forEach(s=>g.move(s));const fen=g.fen(),p=g.move(h.at(-1)),u=m=>m.from+m.to+(m.promotion||''),f2=g.fen(),of=s=>u(new Chess(f2).move(s)),t=new Chess(f2);t.move(x.mine);const say=grSay(x.rule,{fen,pre:u(p),mine:of(x.mine),best:of(x.best),reply:x.reply?u(t.move(x.reply)):'',ply:h.length});return!say||/\{\w\}|gr\.s/.test(say)||say.includes(de(x.best))?x.w+': '+say:''}).filter(Boolean),FIX),[])
  // Bei Regel 11 sagt der Satz, womit der Gegner antwortete, statt nur „etwas übersehen“.
  assert.deepEqual(await p.evaluate(F=>F.map(x=>{const g=new Chess(x.fen),p=g.move(x.line),f=g.fen(),u=m=>m.from+m.to+(m.promotion||''),of=s=>u(new Chess(f).move(s)),t=new Chess(f),m=t.move(x.mine),r=t.move(x.reply),say=grSay(11,{fen:x.fen,pre:u(p),mine:u(m),best:of(x.best),reply:u(r),ply:40});return['s','m','x','f','a'].filter(k=>say===T('gr.s11'+k,{n:21,m:de(m.san),s:r.to})).join()}),FIX.filter(x=>/^Gegner /.test(x.w))),['s','s','f','x'])
  // 7 · Drei Partien ohne denselben Verstoß: Der Trainer sagt es genau einmal, je Partie höchstens einen Grundsatz.
  const said=[];for(let i=0;i<6;i++){await start();await p.evaluate(L=>game.load_pgn(L),LINE);e=await end('1-0');said.push(await p.evaluate(ns=>[2,7,12].filter(i=>ns.includes(T('gr.kept',{r:grText(i)}))),e.notes))}
  assert.deepEqual(said.slice(0,2),[[],[]]);assert.deepEqual(said.slice(2),[[2],[7],[12],[]])
  // 8 · „Deine Fehler“: häufigster Grundsatz je Art, erst ab zwei Belegen
  const most=n=>p.evaluate(n=>{const g=new Chess();'e4 e5 Nf3 Nc6 Bc4 Nf6 d3'.split(' ').forEach(s=>g.move(s));const x={fen:g.fen(),pre:'h7h6',best:'e1g1',mine:'c4a6',loss:20,t:'hang',opp:'x'};return grMost(Array.from({length:n},()=>({...x})))},n);assert.deepEqual([await most(1),await most(2)],[null,2])
  // 9 · Auch andere Partien zählen: Wiederholt sich dort ein Grundsatz und ist sonst keiner offen, nennt ihn der Trainer. Ob es besser wird, behauptet er hier nicht.
  assert.deepEqual(await p.evaluate(()=>{const keep=[HJ.s.gr,MISTS.by],g=new Chess();'e4 e5 Nf3 Nc6 Bc4 Nf6 d3'.split(' ').forEach(s=>g.move(s));const now=Math.floor(Date.now()/1000),x=(ago,o)=>({fen:g.fen(),pre:'h7h6',best:'e1g1',mine:'c4a6',loss:20,t:'hang',opp:'Netzgegner',at:now-ago*86400,...o}),run=(L,gr={g:7,r:{}})=>{HJ.s.gr=gr;MISTS.by={hang:L};grFromGames();return HJ.s.gr.r}
   const one=run([x(1)]),old=run([x(20),x(21)]),two=run([x(1),x(2)]),e=two[2],kept=HJ.s.gr.g;HJ.s.gr.g+=9;const fake={__gr:[],history:()=>[]};CO.stats.acc=[1,1,1,1,1,1];const end=grEnd(fake).kept,open=run([x(1),x(2)],{g:7,r:{7:{n:1,g:7,day:hjToday(),d:1,x:[]}}})
   HJ.s.gr=keep[0];MISTS.by=keep[1];return[Object.keys(one).length,Object.keys(old).length,Object.keys(two).join(),e.x.length,e.x[0].opp,e.x[0].ply,e.ext,end,Object.keys(open).join()]}),[0,0,'2',2,'Netzgegner',8,1,null,'7'])
  assert.equal(await p.evaluate(()=>grMerge({g:3,r:{}},{g:5,r:{1:{}}}).g),5)
  assert.deepEqual(errors,[])
 }finally{await p.close()}}
}
