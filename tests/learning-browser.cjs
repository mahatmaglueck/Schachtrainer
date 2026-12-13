/* Local integration fixture: real packaged UI and chess rules, mocked Nextcloud HTTP API. */
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');const root=path.resolve(__dirname,'..');let state={lm:{},endg:{}},hero=null,requests=[];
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
(async()=>{let browser;try{await new Promise(r=>server.listen(0,'127.0.0.1',r));browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||chromium.executablePath(),headless:true,args:['--no-sandbox']});const page=await browser.newPage({viewport:{width:390,height:844}});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{localStorage.setItem('ot-stgall','1');localStorage.setItem('ot-hjlock','0');localStorage.setItem('ot-coach','erna');localStorage.setItem('ot-lang','de')});
 await page.goto('http://127.0.0.1:'+server.address().port+'/frame');await page.locator('#tdgo').waitFor();
 assert.match(await page.locator('#today').innerText(),/Kennenlernen/);assert.doesNotMatch(await page.locator('#today').innerText(),/4.*fällig/);
 await page.locator('#tdgo').click();await page.locator('#openingLesson').waitFor({state:'visible'});
 assert.equal(await page.evaluate(()=>olLimit()),5);
 assert.equal(await page.locator('#chap .st').count(),5);
 assert.equal(await page.locator('#oprogtx').innerText(),'0/3');
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 // Jumping straight to the end does not prove that the explanations were visited.
 await page.locator('#bl').click();assert.equal(await page.evaluate(()=>OTRAIN.done),false);
 await page.locator('#openingLesson button').click();
 assert.equal(await page.evaluate(()=>ply),1);
 await page.locator('#bf').click();for(let i=0;i<5;i++){await page.locator('#bn').click();await page.waitForTimeout(20)}
 await page.waitForFunction(()=>OTRAIN.done);assert.equal(await page.evaluate(()=>lmGet()[line.name].learning['w:3'].seen),true);
 await page.evaluate(()=>setView('heute'));await page.waitForFunction(()=>!!document.querySelector('.tdrow.done'));assert.match(await page.locator('.tdrow.done').first().innerText(),/Kennenlernen/);
 // Erna supplies a guided lesson; the next concrete lesson updates only its section.
 await page.evaluate(()=>olStart(olSpec()));assert.equal(await page.evaluate(()=>OTRAIN.stage),'guide');
 assert.match(await page.locator('#openingLesson').innerText(),/e2 → e4/);
 async function playSection(useHint){for(let i=0;i<3;i++){await page.waitForFunction(()=>myDrill()&&!busy);if(useHint&&i===0)await page.locator('#hint').click();const board=page.locator('#board cg-board');await board.scrollIntoViewIfNeeded();
  const box=await board.boundingBox(),u=await page.evaluate(()=>line.uci[ply]);
  for(const sq of [u.slice(0,2),u.slice(2,4)]){
   await page.mouse.click(box.x+(sq.charCodeAt(0)-97+0.5)*box.width/8,box.y+(8.5-Number(sq[1]))*box.height/8);
  }
  await page.waitForFunction(n=>OTRAIN.solved.size===n,i+1,{timeout:3500});await page.waitForTimeout(620)}}
 await playSection(false);await page.waitForFunction(()=>OTRAIN.done);assert.equal(await page.evaluate(()=>lmGet()[line.name].learning['w:3'].guided),true);assert.equal(await page.evaluate(()=>lmGet()[line.name].clean||false),false);
 await page.evaluate(()=>{CO.id='theo';olStart(olSpec())});assert.equal(await page.evaluate(()=>OTRAIN.stage),'recall');
 assert.equal(await page.locator('#pgn').inputValue(),'');
 assert.equal(await page.locator('#copy').isDisabled(),true);
 assert.doesNotMatch(await page.locator('#ocard').innerText(),/e4/);
 await playSection(true);await page.waitForFunction(()=>OTRAIN.done);assert.equal(await page.evaluate(()=>lmGet()[line.name].learning['w:3'].days.length),0);
 await page.locator('#openingLesson button').click();await playSection(false);await page.waitForFunction(()=>OTRAIN.done);assert.equal(await page.evaluate(()=>lmGet()[line.name].learning['w:3'].days.length),1);
 assert.equal(await page.evaluate(()=>olSpec()),null);
 // Exact tactics theme is actually requested by the running UI, not just displayed.
 await page.evaluate(()=>{TC.state='try';tdGo({action:'tac',theme:'pin'})});await page.waitForFunction(()=>mode==='tactic'&&TC.p&&TC.p.id==='fixture');assert.ok(requests.some(r=>r.includes('/api/tactics/next?theme=pin&level=auto')));
 // Progress round trip survives reload; snapshot task titles do not disappear after completion.
 await page.waitForTimeout(900);await page.reload();await page.locator('#tdgo').waitFor();assert.equal(await page.evaluate(()=>Object.values(lmGet())[0].learning['w:3'].days.length),1);
 // Die Hauptaktion muss bei Theo auch oberhalb der mobilen Navigation Platz finden.
 await page.evaluate(()=>{
  HJ.s=hjNorm({pro:true,xp:500})
  HCH.slice(0,2).forEach(c=>c.steps.forEach(s=>HJ.s.done[s.k]=100))
  HJ.open=null
  setView('held')
 })
 await page.locator('#hjAtlas .actor').waitFor({timeout:5000})
 assert.match(await page.locator('#hjAtlas .actor').innerText(),/Theo/)
 const action=await page.locator('#hjAtlas [data-a=enter]').boundingBox()
 const nav=await page.locator('#sw').boundingBox()
 assert.ok(action.y+action.height<=nav.y)
 await page.locator('[data-journey=chapters]').click()
 await page.setViewportSize({width:320,height:680})
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
 await page.locator('[data-journey=diary]').click()
 await page.locator('[data-memory=bru2]').click()
 await page.locator('#jrScene .hjp').first().waitFor()
 assert.deepEqual(errors,[]);console.log('PASS: mobile UI startup, no false reviews, bounded learning, no jump-to-end credit, guided lesson, hint-aware recall, delayed repetition, exact tactic theme, progress reload; no JavaScript page errors.');
 }finally{if(browser)await browser.close();await new Promise(r=>server.close(r))}})().catch(e=>{console.error(e);process.exitCode=1});
