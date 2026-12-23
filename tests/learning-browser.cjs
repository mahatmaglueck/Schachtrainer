/* Local integration fixture: real packaged UI and chess rules, mocked Nextcloud HTTP API. */
const {server,requests}=require('./browser-fixture.cjs');
const assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{let browser;try{await new Promise(r=>server.listen(0,'127.0.0.1',r));browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||chromium.executablePath(),headless:true,args:['--no-sandbox']});const page=await browser.newPage({viewport:{width:390,height:844}});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{localStorage.setItem('ot-stgall','1');localStorage.setItem('ot-hjlock','0');localStorage.setItem('ot-coach','erna');localStorage.setItem('ot-lang','de')});
 await page.goto('http://127.0.0.1:'+server.address().port+'/frame');await page.locator('#tdgo').waitFor();
 assert.match(await page.locator('#today').innerText(),/Kennenlernen/);assert.doesNotMatch(await page.locator('#today').innerText(),/4.*fällig/);
 await page.locator('#sw [data-v="train"]').click();await page.locator('#sw [data-v="train"].on').waitFor();
 await page.locator('#trainingStart').click();await page.locator('#openingLesson').waitFor({state:'visible'});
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
 await page.locator('#trainingBack').click();await page.waitForFunction(()=>!!document.querySelector('.tdrow.done'));assert.match(await page.locator('.tdrow.done').first().innerText(),/Kennenlernen/);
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
 await page.evaluate(()=>goTab('train'))
 await page.locator('[data-lpmin="5"]').evaluate(b=>b.closest('details').open=true)
 await page.locator('[data-lpmin="5"]').click()
 await page.evaluate(()=>tdGo(tdPlan().tasks.find(t=>t.action==='lp')))
 await page.waitForFunction(()=>TC.p?.lp&&TC.state==='try')
 const key=await page.evaluate(()=>TC.p.id)
 await page.evaluate(()=>{const u=TC.sol[1];tacTap(u.slice(0,2));tacTap(u.slice(2,4))})
 await page.waitForFunction(k=>lpLoad().cards[k],key)
 assert.equal(await page.evaluate(()=>tdPlan().tasks.find(t=>t.action==='lp').solved),1)
 await page.evaluate(()=>goTab('train'))
 await page.locator('[data-lpmin="0"]').evaluate(b=>b.click())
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
 await page.locator('[data-jcview=album]').click()
 await page.locator('[data-memory=bru2]').click()
 await page.locator('#jrScene .hjp').first().waitFor()
 assert.deepEqual(errors,[]);console.log('PASS: mobile UI startup, no false reviews, bounded learning, no jump-to-end credit, guided lesson, hint-aware recall, delayed repetition, exact tactic theme, progress reload; no JavaScript page errors.');
 }finally{if(browser)await browser.close();await new Promise(r=>server.close(r))}})().catch(e=>{console.error(e);process.exitCode=1});
