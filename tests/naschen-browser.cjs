/* Naschspiele: Kuchen allein auf dem kürzesten Weg, Bärchen gegen jemanden, Warnung des Trainers, Empfehlung nach einem Fehler und Rückweg. */
const assert=require('node:assert/strict'),path=require('node:path')
const {tippe,server,seed}=require('./browser-fixture.cjs')
module.exports=async function snack(browser,out){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2,dorf3:3,dorf4:4},pro:1,stgV:1,stg:99,elo:800,eloN:14}})
 const runs=[[320,568,'dark','ru'],[390,844,'light','de'],[1280,800,'dark','en']].filter(r=>!process.env.NUR||r[0]===+process.env.NUR)
 await Promise.all((await Promise.all(runs.map(r=>one(browser,out,...r)))).map(f=>f()))
 console.log('PASS: Naschspiele allein und gegeneinander, Trainer warnt und empfiehlt, Rückweg zur selben Seite, drei Breiten und drei Sprachen')
}
async function one(browser,out,width,height,theme,lang){
 const de=lang==='de',at=lang+' '+width,p=await browser.newPage({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE'}),errors=[]
 p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.stack||e.message));await p.route('**/api/gm/**',r=>r.fulfill({status:502,json:{}}))
 await p.addInitScript(l=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus',sound:'0','coach-on':'1',coach:'erna'}))localStorage.setItem('ot-'+k,v)},lang)
 await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(de?'':'?lang='+lang));await p.locator('#tdLos').waitFor();await p.waitForFunction(()=>HJ.synced)
 const shot=x=>out&&p.screenshot({path:path.join(out,`naschen-${x}-${lang}-${width}-${theme}.jpg`),quality:84,fullPage:true}),T=(k,o)=>p.evaluate(([k,o])=>window.eval('T')(k,o),[k,o])
 const fits=async w=>{assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,w+' passt bei '+at);assert.doesNotMatch(await p.locator('main').innerText(),/\b(na|mg|mini|gr)\.[a-z]|\{\w\}|undefined|NaN/,w+' '+at)}
 const tap=(a,b)=>p.evaluate(([a,b])=>{mgTap(a);mgTap(b)},[a,b]),say=()=>p.locator('#otext .cobub').innerText(),score=()=>p.locator('.naScore').innerText()
 // Mehrere Siege in Sekunden: Die Erfolgsmeldungen liegen kurz über der Kopfzeile, hier geht es um den Rückweg.
 const back=async()=>{await p.evaluate(()=>stgToastOff());await p.locator('#trainingBack').click()}
 // Eine feste Aufstellung statt der zufälligen. Der Gegner zieht nur, wenn er soll.
 const set=(id,men,food,own)=>p.evaluate(([id,men,food,own])=>{mgStart(id);MGS.set={own,solo:NA[id].solo,par:2,men:men.map(([k,c,t])=>({q:naSq(k),c,t})),food:food.map(([k,c])=>[naSq(k),c||'f'])};MGS.g=naGame(MGS.set);MGS.mine=0;draw();window.keep=window.keep||naBot;naBot=g=>window.reply?g.moves().find(m=>m.from+m.to===reply)||keep(g,1):keep(g,1)},[id,men,food,own])
 return async()=>{try{
  // 1 · Alle Minispiele in der Reise, sieben davon zum Naschen. Beim ersten Mal kommt die Geschichte.
  await p.evaluate(()=>goTab('held'));await p.locator('#jrSide').waitFor();assert.deepEqual(await p.locator('#jrSide [data-td]').evaluateAll(b=>b.map(x=>x.dataset.td.slice(5))),['bauern','kuchen','baeren','koenig','lauf','kaefig','mauer','suche','wuerfel','meins','turm','herde','schafe','platz','reise','huegel','dame','zwei','jagd','tausch','frieden','wache','ueberleben','vorteil']);await fits('Reise')
  await p.locator('[data-td=mini-kuchen]').click();await p.locator('#mgIntro').waitFor();assert.ok((await p.locator('#mgIntro').innerText()).includes(await T('na.kuchen.r')));await fits('Geschichte');await p.locator('#mgGo').click();await p.waitForFunction(()=>mode==='mini'&&MGS.id==='kuchen')
  // 2 · Kuchen: Drei Stücke liegen da, niemand spielt dagegen. Der kürzeste Weg bringt drei Sterne und den nächsten Kuchen.
  await p.waitForFunction(()=>document.querySelectorAll('#board square.naT').length===3);assert.equal(await p.locator('#otext .obub').count(),0);await fits('Kuchen');await shot('kuchen')
  assert.equal(await p.evaluate(()=>{const t=MGS.set.men[0].t,left=()=>naPar(t,naSq(MGS.g.moves()[0].from),[...MGS.g.na.food.keys()]);let n=0;while(!MGS.res&&n++<30){const now=left(),m=MGS.g.moves().find(m=>{MGS.g.move(m);const r=MGS.g.result()?0:left();MGS.g.undo();return r===now-1});mgTap(m.from);mgTap(m.to)}return MGS.stars}),3)
  assert.equal(await p.evaluate(()=>[MGS.res,HJ.s.mg.kuchen.lv,HJ.s.mg.kuchen.st].join()),'w,1,3');assert.equal(await p.locator('#prepa').innerText(),await T('na.go'));await tippe(p.locator('#prepa'));assert.equal(await p.evaluate(()=>MGS.step.i),1)
  // Auf einem Umweg gelöst: ein Stern, derselbe Kuchen noch einmal.
  await set('kuchen',[['a1','w','r']],[['a4'],['d4']]);await tap('a1','b1');assert.equal(await score(),await T('na.left',{n:2,m:1}));assert.deepEqual(await p.evaluate(()=>[vwG(),[...document.querySelectorAll('#bf,#bp,#bn,#bl,#bflip')].filter(e=>e.getClientRects().length&&!e.disabled).length]),[null,0],'Kein Zurückblättern, auch nach einem Zug');for(const m of ['b1c1','c1a1','a1a4','a4d4'])await tap(m.slice(0,2),m.slice(2));assert.equal(await p.evaluate(()=>MGS.stars),1);assert.ok((await say()).includes(await T('na.solved',{n:5,m:2})));assert.equal(await p.evaluate(()=>HJ.s.mg.kuchen.lv),1)
  // 3 · Gegen Lotte: Wer dort steht, wo sie schlagen kann, bekommt eine Warnung und wird gefangen.
  await set('baeren',[['b1','w','n'],['e5','b','n']],[['a7'],['h7'],['h2']]);await p.evaluate(()=>{window.reply='e5c4'});await p.waitForFunction(()=>document.querySelectorAll('#board square.naT').length===3);assert.equal(await score(),await T('na.score',{a:0,n:'Lotte',b:0,r:3}))
  await tap('b1','d2');await p.waitForFunction(()=>MGS.g.turn()==='w'&&!MGS.busy);assert.equal(await p.evaluate(()=>{mgTap('d2');mgTap('b3');return MGS.g.moves().some(m=>m.captured)}),false,'Lotte kann den Springer nicht schlagen, geprüft vor ihrer Antwort')
  await set('baeren',[['b1','w','n'],['b5','b','n']],[['a7'],['h7'],['h2']]);await p.evaluate(()=>{window.reply='b5c3';const old=mgBot;window.go=null;mgBot=function(){window.go=()=>{mgBot=old;old()}}});await tap('b1','c3');await p.waitForFunction(()=>window.go);{const s=await say();assert.ok(s.includes((await T('mp.s.haengt',{s:'c3',n:'Lotte',m:'#'})).split('#')[0]),'warnt vor c3: '+s);assert.match(s,/[a-h][1-8] → [a-h][1-8]/,'und nennt den besseren Zug')};await fits('Warnung');await shot('warnung')
  await p.evaluate(()=>window.go());await p.waitForFunction(()=>MGS.res);assert.equal(await p.evaluate(()=>MGS.res),'b');assert.ok((await say()).includes(await T('na.caught',{n:'Lotte'})));await fits('Verloren')
  // Selbst gefangen gewinnt sofort, der nächste Gegner ist stärker. Gegen Lotte gibt es höchstens zwei Sterne.
  await set('baeren',[['b1','w','n'],['c3','b','n']],[['a7'],['h7'],['h2']]);await tap('b1','c3');assert.deepEqual(await p.evaluate(()=>[MGS.res,MGS.stars,HJ.s.mg.baeren.lv]),['w',2,1]);assert.ok((await say()).includes(await T('na.took',{n:'Lotte'})));await fits('Gewonnen');await shot('gewonnen')
  // 4 · Meins und deins: Die fremden Bärchen sind keine Ziele.
  await set('meins',[['a1','w','k'],['h8','b','k']],[['a2','w'],['b1','b'],['h7','b']],true);assert.deepEqual(await p.evaluate(()=>[...mgDests().get('a1')].sort()),['a2','b2']);assert.equal(await p.locator('#board square.na-gelb').count(),1);await tap('a1','a2');assert.equal(await p.evaluate(()=>MGS.res),'w')
  // 5 · Jedes Spiel startet mit eigener Aufstellung und lässt sich bis zum Ende spielen.
  await p.evaluate(()=>{window.reply=null});for(const id of ['koenig','turm','dame','zwei']){await p.evaluate(id=>mgStart(id),id);await p.waitForFunction(()=>document.querySelectorAll('#board square.naT').length===MGS.g.total.all);await fits(id);assert.ok(await p.evaluate(()=>{let n=0;while(!MGS.g.result()&&n++<300)MGS.g.move(keep(MGS.g,2));return!!MGS.g.result()}),id+' endet')}
  await back();assert.equal(await p.evaluate(()=>view),'held','Aus der Reise gestartet, zurück in die Reise')
  // 6 · Der Trainer kennt zum Grundsatz das passende Spiel. Zurück führt zur selben Seite.
  assert.deepEqual(await p.evaluate(()=>[2,1,9,11,12,6,7].map(naFor)),['baeren','turm','koenig','baeren','zwei','dame',null])
  await p.evaluate(()=>{const x={fen:'rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2',pre:'b8c6',mine:'f3g5',best:'f1b5',reply:'d8g5',t:'hang',loss:20,opp:'Lotte',ply:4,day:hjToday()};HJ.s.gr={g:1,r:{2:{n:1,g:1,day:hjToday(),d:1,x:[x]}}};goTab('train');grPage(2)});await p.locator('#grGame').waitFor();assert.equal(await p.locator('#grW .btn.pri').count(),1);await fits('Grundsatz');await shot('grundsatz')
  await p.locator('#grGame').click();await p.waitForFunction(()=>mode==='mini'&&MGS.id==='baeren');assert.ok((await p.locator('#trainingBack').getAttribute('aria-label')).endsWith(await T('train.back')));await tippe(p.locator('#prepa'));await back();await p.locator('#grW .lwSteps').waitFor();assert.equal(await p.evaluate(()=>view),'training','Auch nach „Neu starten“')
  // 6b · Brücke zur eigenen Partie: Nach dem Spiel erinnert der Trainer an die eigene Stellung und führt mit einem Tipp dorthin. Ohne offenen Grundsatz nicht.
  const over=()=>p.evaluate(()=>{pgClear();mgStart('baeren');MGS.set={men:[{q:naSq('b1'),c:'w',t:'n'},{q:naSq('c3'),c:'b',t:'n'}],food:[[naSq('a7'),'f'],[naSq('h7'),'f'],[naSq('h2'),'f']]};MGS.g=naGame(MGS.set);draw();mgTap('b1');mgTap('c3')})
  await over();assert.equal(await p.evaluate(()=>MGS.res),'w');const line=await p.evaluate(()=>T('na.bridge',{n:'Lotte',s:grSay(2,HJ.s.gr.r[2].x[0])}));assert.ok((await say()).includes(line),line);assert.equal(await p.locator('#prepb').innerText(),await T('gr.own'));assert.deepEqual(await p.evaluate(()=>['prepa','prepb'].map(k=>$(k).getClientRects().length>0&&$(k).classList.contains('pri'))),[true,false],'Gold bleibt der nächste Gegner');await fits('Brücke');await shot('bruecke')
  // Ohne Bluetooth (iPhone, Firefox) steht nur der zweite Knopf im Menü. Es bleibt offen, auch wenn die Reihe sich dabei neu ordnet.
  await p.evaluate(()=>stgToastOff());if(width===390){
   const reihe=p.locator('#spKreise');await p.evaluate(()=>{const r=$('spKreise');r.querySelector('.bgBtn')?.classList.add('hide');krPlatz(r);r.style.boxSizing='border-box';for(let w=r.offsetWidth;w>120&&!$('prepb').classList.contains('krIm');w-=4){r.style.width=w+'px';krPlatz(r)}});assert.equal(await p.evaluate(()=>$('prepb').classList.contains('krIm')),true)
   await reihe.locator('[data-krmehr]').click();await p.evaluate(()=>new Promise(r=>{krPlatz($('spKreise'));requestAnimationFrame(()=>requestAnimationFrame(r))}));assert.equal(await p.locator('#krMenue:visible [data-km]').count(),1,'Das Menü bleibt offen');await p.keyboard.press('Escape');await p.evaluate(()=>{$('spKreise').style.width='';$('spKreise').querySelector('.bgBtn')?.classList.remove('hide');krPlatz($('spKreise'))})}
  await tippe(p.locator('#prepb'));await p.waitForFunction(()=>mode==='tactic'&&TC.p?.own?.mine==='f3g5');await back();await p.locator('#grW .lwSteps').waitFor()
  await p.evaluate(()=>{HJ.s.gr={g:1,r:{}}});await over();assert.equal(await p.locator('#prepb:visible').count(),0)
  // 7 · Einsteiger bekommen das Spiel gleich auf der Ergebniskarte, Gold bleibt die eigene Stellung. Ab etwa 1000 Elo nicht mehr.
  const end=async elo=>{await p.evaluate(elo=>{pgClear();HJ.s.elo=elo;ls.set('ot-spsave','');goTab('spielen');spStart(spOpp('lotte'),'w','off');side='w';flip=false;game.load_pgn('1. e4 e5 2. Nf3 Nc6 3. Bc4 Nf6 4. d3 h6 5. Ba6');game.__gr=[{i:2,ply:8,d:.5,san:'Ba6',x:{fen:'r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/3P1N2/PPP2PPP/RNBQK2R b KQkq - 0 4',pre:'h7h6',best:'e1g1',mine:'c4a6',reply:'b7a6',ply:8,t:'hang',opp:'Lotte',day:hjToday()}}];CO.stats.acc=[90,80,70,95,60,88];PG.over={res:'0-1',why:'resign'};finishTrainerGame()},elo);await p.locator('.geCard').waitFor();return p.evaluate(()=>[...document.querySelectorAll('#spKreise [data-ge]')].filter(b=>b.getClientRects().length||b.matches('.krIm')).sort((a,b)=>a.dataset.ge-b.dataset.ge).map(b=>b.ariaLabel||b.textContent))}
  const play=await T('na.play',{t:await T('na.baeren.t')});assert.deepEqual(await end(800),[await T('gr.own'),play,await T('ge.look'),await T('ge.again'),await p.evaluate(()=>stT(['Gegen {n} trainieren','Train against {n}']).replace('{n}','Lotte'))]);await fits('Karte');await shot('karte');await tippe(p.locator('#spKreise [data-ge="1"]'));await p.waitForFunction(()=>mode==='mini');await back();await p.locator('.geCard').waitFor();assert.equal(await p.evaluate(()=>mode),'play')
  assert.ok(!(await end(1300)).includes(play))
  assert.deepEqual(errors,[])
 }finally{await p.close()}}
}
