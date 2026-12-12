/* DOM integration test with real packaged scripts and mocked Nextcloud API. Requires jsdom. */
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {JSDOM,VirtualConsole}=require('jsdom');const root=path.resolve(__dirname,'..');let state={lm:{},endg:{}},hero=null,requests=[];
const server=http.createServer(async(req,res)=>{const u=new URL(req.url,'http://localhost');let body='';for await(const c of req)body+=c;
 if(u.pathname.startsWith('/api/')){requests.push(req.url);let out={};const p=u.pathname;
  if(p==='/api/state'){if(req.method==='PUT'){const j=JSON.parse(body);state[j.k]=j.v}out=state}
  else if(p==='/api/hero'){if(req.method==='PUT')hero=JSON.parse(body);out={me:{id:'tester',name:'René'},hero}}
  else if(p==='/api/me')out={user:{name:'tester'},claude:{enabled:false,used:0,limit:0},engine:{remote:false}};
  else if(p==='/api/insights')out={games:[],tac:{n:0,themes:{}},srv:{backend:'none'}};
  else if(p==='/api/games')out={games:[],total:0};
  else if(p==='/api/hero/board')out={list:[]};
  else if(p==='/api/tactics/status')out={count:1,job:{running:false},themes:{fork:'Gabel',pin:'Fesselung'},levels:['auto'],me:{rating:1000,n:0}};
  else if(p==='/api/tactics/next')out={id:'fixture',fen:'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',moves:'e2e4 e7e5',rating:1000,themes:u.searchParams.get('theme')||'fork',themes_de:['Gabel']};
  res.writeHead(200,{'Content-Type':'application/json'});res.end(JSON.stringify(out));return;
 }
 if(u.pathname==='/frame'){let html=fs.readFileSync(path.join(root,'templates/frame.html'),'utf8').replaceAll('__NCCFG__',JSON.stringify({rt:'test',name:'René',lang:'de',img:'/img/hero/',sf:'/js/stockfish-19-lite-single.js',ui:{}})).replaceAll('__NONCE__','test').replaceAll('__STLEARNING__','/js/learning.js').replaceAll('__STJS__','/js/st-app.js').replaceAll('__STCSS__','/css/st-frame.css');res.writeHead(200,{'Content-Type':'text/html'});res.end(html);return}
 const f=path.join(root,decodeURIComponent(u.pathname));if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404);res.end();return}
 res.writeHead(200,{'Content-Type':f.endsWith('.js')?'application/javascript':f.endsWith('.css')?'text/css':f.endsWith('.jpg')?'image/jpeg':'application/octet-stream'});fs.createReadStream(f).pipe(res);
});

function checkHome(w,lang){
 const q=s=>w.document.querySelector(s)
 assert.ok(q('#today .homeAtlas .stop.hero'),lang+' home')
 assert.equal(q('#today .scenery .airship')?.localName,'g')
 assert.equal(q('#today .mist'),null)
 assert.equal(q('#today [data-a="visit-turm"]'),null)
 assert.equal(q('#today .paths').querySelectorAll('g').length,2)
 assert.ok(q('#today .world').src.endsWith('/atlas-s.jpg'))
 assert.equal(q('#today img[src$="/atlas.jpg"]'),null)
 assert.equal(q('#today .detail .scene'),null)
 assert.equal(q('#tdcoachname').dataset.stg,'3')
 if(lang!=='de')assert.doesNotMatch(q('#today .tdsay').textContent,/Apfelkuchen/)
}
function checkSkills(w){
 const run=code=>w.eval(code),q=s=>w.document.querySelector(s)
 assert.equal(w.document.querySelectorAll('#tvf [data-f]').length,5)
 assert.equal(q('#tvf [data-f="tac"] .tvmsv'),null)
 assert.equal(run("tvRecallTrend([{t:1,passed:true},{t:2,passed:false},{t:2,passed:true}]).join(',')"),'100,50')
 assert.ok(run("tvRecalls(lmGet()[REP[0].line.name],REP[0]).length>0"))
 assert.equal(run("tvRecalls(lmGet()[REP[0].line.name],REP[0]).every(a=>a.stage==='recall')"),true)
 run(`TV.data={games:[1,3,2,4].map(t=>({played_at:t,summary:{ph:{o:[0,0,t,9],m:[0,t,0,10],e:[0,0,1,7]},mot:{hang:t,mated:0,mate:0,other:1}}})),tac:{hist:{'2026-03-03':1010,'2026-03-01':980},n:4,rating:1010,themes:{}}};tvRender()`)
 assert.equal(run("tvGameHistory(TV.data.games).safe.length"),2)
 assert.equal(w.document.querySelectorAll('#tvf [data-f] svg').length,5)
 assert.equal(w.document.querySelectorAll('#tvc-net').length,1)
 assert.match(q('#tvf [data-f="tac"] b').textContent,/1010.*\+30/)
 q('#tvf [data-f="mid"]').click()
 assert.equal(q('#tvf [data-f="mid"]').getAttribute('aria-pressed'),'true')
 assert.ok(q('#tvlist .tvr'))
 assert.match(run("tdWelcome('theo',null,null)"),/10×/)
 run("TV.data={games:[]};TV.sk=null")
 assert.doesNotMatch(run("tdWelcome('theo',null,null)"),/10×/)
}
function checkDuels(w){
 const run=code=>w.eval(code)
 for(const [res,outcome] of [['0-1','loss'],['1/2-1/2','draw'],['1-0','win']]){
  run(`view='spiel';game=new Chess();SP.c='lotte';side='w';PG.over={res:'${res}'};
   HJ.s.done={dorf1:1,dorf2:2,dorf3:3};HJ.s.duel={bot:'lotte',k:'dorf4'};hjEnd()`)
  assert.equal(run('HJ.s.res.dorf4'),outcome)
  assert.equal(run('hjChOpen(HCH[1])'),true)
  run("view='held';HJ.open='dorf';HJ.read='dorf4';hjRender()")
  assert.equal(w.document.querySelector('.hjout').textContent,run("HL(hjStep('dorf4'),'"+(outcome==='win'?'out':'outOther')+"')"))
 }
 run("view='spiel';SP.c='ben';PG.over={res:'0-1'};HJ.s.done.bru1=5;HJ.s.duel={bot:'ben',k:'bru2'};hjEnd()")
 assert.equal(run('!!HJ.s.done.bru2'),false)
 assert.equal(run("hjLandscape({done:{turm2:1},res:{turm2:'loss'}},'0 0 1 1').includes('summit')"),false)
 assert.equal(run("hjLandscape({done:{turm2:1},res:{turm2:'win'}},'0 0 1 1').includes('summit')"),true)
}

// Real chapter states feed the map. The map itself must never grant credit.
function checkAtlas(w,lang){
 const run=code=>w.eval(code),q=s=>w.document.querySelector(s)
 run("view='held';HJ.open=null;HJ.s.pro=true;HJ.s.done={};hjRender()")
 const map=q('#hjAtlas')
 assert.ok(map&&map.querySelector('.mapScroll'),lang+' map')
 assert.equal(map.querySelectorAll('.pan').length,4)
 assert.equal(map.querySelectorAll('.stop.hero').length,1)
 if(lang!=='de')assert.notEqual(q('.journalButton').textContent,'Reisetagebuch',lang)
 q('[data-a="enter"]').click()
 assert.equal(run('HJ.open'),'dorf')
 assert.ok(q('#hjback'))
 run("HJ.open=null;HCH.slice(0,4).forEach((c,i)=>c.steps.forEach(s=>HJ.s.done[s.k]=100+i));hjRender()")
 assert.ok(q('.stop.hero[data-a="visit-hoehle"]'))
 assert.equal(w.document.querySelectorAll('#hjAtlas .stop').length,5)
 assert.equal(w.document.querySelectorAll('#hjAtlas .stop.won').length,2)
 assert.equal(w.document.querySelectorAll('#hjAtlas .stop.locked').length,2)
 assert.equal(q('#hjAtlas [data-a="visit-dorf"]'),null)
 assert.ok(q('#hjJournal [data-hjch="dorf"]'))
 assert.equal(q('#hjAtlas .mist'),null)
 assert.equal(q('#hjAtlas .storm'),null)
 assert.ok(q('#hjAtlas .kitchen'))
 assert.equal(w.document.querySelectorAll('#hjAtlas .passable').length,2)
 assert.equal(w.document.querySelectorAll('#hjAtlas .paths > g').length,4)
 const distance=selector=>Number(q(selector).style.getPropertyValue('--distance'))
 const fade=distance('.stop.fading')
 assert.ok(fade>distance('.stop.yesterday'))
 run("HJ.s.done.hoe1=200;hjRender()")
 assert.ok(distance('.stop.fading')>fade)
 const before=run('JSON.stringify(HJ.s.done)')
 q('[data-a="visit-turm"]').click()
 assert.equal(q('#hjAtlas [data-a="enter"]'),null)
 q('#hjAtlas .detail [data-a="locate"]').click()
 q('[data-a="visit-festung"]').click()
 q('#hjAtlas [data-a="enter"]').click()
 assert.equal(run('HJ.open'),'festung')
 assert.equal(run('JSON.stringify(HJ.s.done)'),before)
 run("HJ.open=null;HJ.s.done={};HCH.slice(0,2).forEach((c,i)=>c.steps.forEach(s=>HJ.s.done[s.k]=100+i));hjRender()")
 if(run('HJ_SEASON()')){
  assert.ok(q('[data-a="visit-win1"]'))
  q('[data-a="visit-win1"]').click()
  q('[data-a="enter"]').click()
  assert.equal(run('HJ.open'),'winter')
 }else assert.equal(q('[data-a="visit-win1"]'),null)
}
(async()=>{let dom;const errors=[];const wait=async(f)=>{for(let i=0;i<120;i++){if(f())return;await new Promise(r=>setTimeout(r,25))}throw new Error('Timed out waiting for DOM state')};
 try{await new Promise(r=>server.listen(0,'127.0.0.1',r));const vc=new VirtualConsole();vc.on('jsdomError',e=>errors.push(String(e.message)));
 const options=(lang,snapshot)=>({resources:'usable',runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:vc,beforeParse(w){
  w.fetch=(u,o)=>fetch(new URL(u,w.location.href),o);w.matchMedia=()=>({matches:false,addEventListener(){},removeEventListener(){},addListener(){},removeListener(){}});w.ResizeObserver=class{observe(){}disconnect(){}unobserve(){}};w.scrollTo=()=>{};w.HTMLElement.prototype.scrollIntoView=()=>{};w.CSS={escape:s=>s};w.crypto.randomUUID=()=>require('node:crypto').randomUUID();
  if(lang!=='de'){const file=fs.readFileSync(path.join(root,'js/lang-'+lang+'.js'),'utf8');w.ST_LANGD=JSON.parse(file.slice(file.indexOf('=')+1,file.lastIndexOf(';')))}
  w.localStorage.setItem('ot-stgall','1');w.localStorage.setItem('ot-hjlock','0');w.localStorage.setItem('ot-coach','erna');w.localStorage.setItem('ot-lang',lang);if(snapshot)w.localStorage.setItem('ot-today',snapshot);
 }});
 const url='http://127.0.0.1:'+server.address().port+'/frame';dom=await JSDOM.fromURL(url,options('de'));
 const w=dom.window,ev=s=>w.eval(s),click=id=>{const e=w.document.querySelector(id);assert.ok(e,'Missing '+id);e.click()};
 await wait(()=>w.document.querySelector('#tdgo'));assert.equal(errors.length,0,errors.join('\n'));
 checkHome(w,'de');const snapshot=w.localStorage.getItem('ot-today');assert.match(w.document.querySelector('#today').textContent,/Kennenlernen/);assert.doesNotMatch(w.document.querySelector('#today').textContent,/4.*fällig/);
 click('#tdgo');assert.equal(ev('olLimit()'),5);click('#bl');assert.equal(ev('OTRAIN.done'),false);click('#bf');for(let i=0;i<5;i++){click('#bn');await new Promise(r=>setTimeout(r,25))}await wait(()=>ev('OTRAIN.done'));
 assert.equal(ev("lmGet()[line.name].learning['w:3'].seen"),true);ev("setView('heute')");await wait(()=>w.document.querySelector('.tdrow.done'));assert.match(w.document.querySelector('.tdrow.done').textContent,/Kennenlernen/);
 ev('olStart(olSpec())');assert.equal(ev('OTRAIN.stage'),'guide');
 async function playSection(hint){for(let i=0;i<3;i++){await wait(()=>ev('myDrill()&&!busy'));if(hint&&i===0)click('#hint');ev("{const u=line.uci[ply];tap(u.slice(0,2),parse(curFen()));tap(u.slice(2,4),parse(curFen()))}");await new Promise(r=>setTimeout(r,600))}}
 await playSection(false);await wait(()=>ev('OTRAIN.done'));assert.equal(ev("lmGet()[line.name].learning['w:3'].guided"),true);assert.equal(ev('lmGet()[line.name].clean||false'),false);
 ev("CO.id='theo';olStart(olSpec())");assert.equal(ev('OTRAIN.stage'),'recall');await playSection(true);await wait(()=>ev('OTRAIN.done'));assert.equal(ev("lmGet()[line.name].learning['w:3'].days.length"),0);
 ev("setMode('drill',true)");await playSection(false);await wait(()=>ev('OTRAIN.done'));assert.equal(ev("lmGet()[line.name].learning['w:3'].days.length"),1);assert.equal(ev('olSpec()'),null);
 ev("tdGo({action:'tac',theme:'pin'})");await wait(()=>requests.some(r=>r.includes('/api/tactics/next?theme=pin&level=auto')));assert.ok(requests.some(r=>r.includes('/api/tactics/next?theme=pin&level=auto')));
 await new Promise(r=>setTimeout(r,900));assert.equal(Object.values(state.lm)[0].learning['w:3'].days.length,1);
 ev("setView('coach')");await ev('tvOpen()');assert.match(w.document.querySelector('#tvlist').textContent,/Abschnitte:/);
 ev("olStart({rep:2,count:3,stage:'guide'})");assert.equal(ev('side'),'b');assert.equal(ev('olLimit()'),6);await playSection(false);await wait(()=>ev('OTRAIN.done'));assert.equal(ev('ply'),6);
 await new Promise(r=>setTimeout(r,900));checkSkills(w);checkAtlas(w,'de');checkDuels(w);dom.window.close();
 for(const lang of ['en','fr','es','pt','ru','nl','it','pl','ja','zh']){
  state={lm:{},endg:{}};hero=null;dom=await JSDOM.fromURL(url,options(lang,snapshot));const lw=dom.window;
  await wait(()=>lw.document.querySelector('#tdgo'));
  const file=fs.readFileSync(path.join(root,'js/lang-'+lang+'.js'),'utf8'),d=JSON.parse(file.slice(file.indexOf('=')+1,file.lastIndexOf(';')));
  assert.ok(lw.document.querySelector('.tdrow b').textContent.startsWith(d.ui['Kennenlernen']),lang+' task title');
  assert.ok(lw.document.querySelector('.tdrow small').textContent.includes(d.ui['Die ersten {n} eigenen Züge'].replace('{n}',3)),lang+' section');
  assert.equal(lw.eval('tdPlan().P.tasks[0].lesson.count'),3);checkHome(lw,lang);checkAtlas(lw,lang);dom.window.close();
 }
 assert.deepEqual(errors,[]);console.log('PASS: home map, fog, landmarks, Lotte, skill charts and all 11 UI languages and persisted task language changes; full DOM startup, lesson navigation, jump-to-end rejection, Erna guided practice, Theo recall, hints, retry, daily completion, exact theme request, saved progress, profile, black-side section.');
 }catch(e){if(dom)console.error(dom.window.eval('({ply,mode,limit:olLimit(),visited:OTRAIN&&[...OTRAIN.visited],done:OTRAIN&&OTRAIN.done,msg:document.getElementById("msg").textContent,log:typeof LOG!=="undefined"?LOG.slice(-3):[]})'));if(errors.length)console.error(errors);throw e}finally{if(dom)dom.window.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e);process.exitCode=1});
