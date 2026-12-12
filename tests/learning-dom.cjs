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
 const snapshot=w.localStorage.getItem('ot-today');assert.match(w.document.querySelector('#today').textContent,/Kennenlernen/);assert.doesNotMatch(w.document.querySelector('#today').textContent,/4.*fällig/);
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
 await new Promise(r=>setTimeout(r,900));checkAtlas(w,'de');dom.window.close();
 for(const lang of ['en','fr','es','pt','ru','nl','it','pl','ja','zh']){
  state={lm:{},endg:{}};hero=null;dom=await JSDOM.fromURL(url,options(lang,snapshot));const lw=dom.window;
  await wait(()=>lw.document.querySelector('#tdgo'));
  const file=fs.readFileSync(path.join(root,'js/lang-'+lang+'.js'),'utf8'),d=JSON.parse(file.slice(file.indexOf('=')+1,file.lastIndexOf(';')));
  assert.ok(lw.document.querySelector('.tdrow b').textContent.startsWith(d.ui['Kennenlernen']),lang+' task title');
  assert.ok(lw.document.querySelector('.tdrow small').textContent.includes(d.ui['Die ersten {n} eigenen Züge'].replace('{n}',3)),lang+' section');
  assert.equal(lw.eval('tdPlan().P.tasks[0].lesson.count'),3);checkAtlas(lw,lang);dom.window.close();
 }
 assert.deepEqual(errors,[]);console.log('PASS: journey map and all 11 UI languages and persisted task language changes; full DOM startup, lesson navigation, jump-to-end rejection, Erna guided practice, Theo recall, hints, retry, daily completion, exact theme request, saved progress, profile, black-side section.');
 }catch(e){if(dom)console.error(dom.window.eval('({ply,mode,limit:olLimit(),visited:OTRAIN&&[...OTRAIN.visited],done:OTRAIN&&OTRAIN.done,msg:document.getElementById("msg").textContent,log:typeof LOG!=="undefined"?LOG.slice(-3):[]})'));if(errors.length)console.error(errors);throw e}finally{if(dom)dom.window.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e);process.exitCode=1});
