/* „Trainieren → Taktik“: 2, 3, 5 und 8 Züge finden, dazu GM-Züge, wenn Partien geladen sind. Mit echten Aufgaben aus der App. */
const assert=require('node:assert/strict'),path=require('node:path')
const {alleUebungen,server,seed}=require('./browser-fixture.cjs'),gm=require('./gm-fixture.json')
const pool=[...require('../data/puzzles.json'),...require('../data/puzzles-lang.json')]
module.exports=async function tactics(browser,out){
 const runs=[[320,568,'light','de'],[390,844,'dark','de'],[768,1024,'light','de'],[1280,800,'light','de'],[320,568,'dark','ru']].filter(r=>!process.env.NUR||r[0]===+process.env.NUR)
 await Promise.all(runs.map(r=>one(browser,out,...r)))
 console.log('PASS: Taktik nach Zugzahl und GM-Züge in fünf Größen')
}
async function one(browser,out,width,height,theme,lang){
 seed({state:{lm:{},endg:{}},hero:{xp:40,done:{dorf1:1},pro:true,stgV:1,stg:99}})
 const p=await browser.newPage({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE'}),errors=[],at=lang+' '+width,asked=[]
 p.setDefaultTimeout(12000);p.on('pageerror',e=>errors.push(e.stack||e.message))
 const shot=n=>out&&p.screenshot({path:path.join(out,`taktik-${n}-${lang}-${width}-${theme}.jpg`),quality:84})
 const json=(r,x)=>r.fulfill({contentType:'application/json',body:JSON.stringify(x)}),used=new Set();let games=false
 await p.route(/\/api\/tactics\/next/,r=>{
  const q=new URL(r.request().url()).searchParams,n=+q.get('moves')||0;asked.push(q.toString())
  // Ohne Umwandlung, damit der Test alle Züge einfach nachspielen kann
  const x=pool.find(x=>!used.has(x[0])&&x[2].split(' ').length===2*(n||1)&&!/[a-h][18][qrbn]/.test(x[2]));used.add(x[0])
  return json(r,{id:x[0],fen:x[1],moves:x[2],rating:x[3],themes:x[4],themes_de:['Gabel']})
 })
 // Der Server antwortet oft erst nach einem Moment. Bis dahin steht der alte Satz da.
 await p.route(/\/api\/tactics\/result/,async r=>{await new Promise(f=>setTimeout(f,400));return json(r,{rating:1010,delta:10})})
 await p.route(/\/api\/insights/,r=>json(r,{games:[],tac:{n:9,rating:1234,themes:{},lengths:{2:7,3:0,5:1,8:0}},srv:{backend:'none'}}))
 await p.route(/\/api\/gm(\?|\/)/,r=>{
  const u=new URL(r.request().url())
  if(u.pathname.endsWith('/api/gm'))return json(r,games?{ready:true,state:'ok',players:[{id:4100018,name:'Kasparov, Garry',fed:'RUS',std:2812,games:3},{id:1,name:'Ohne, Partien',fed:'GER',std:2700,games:0}],total:2,more:false,feds:[]}:{ready:false,state:'empty',players:[]})
  if(u.pathname.endsWith('/games'))return json(r,{games:[{id:'kaspTopa',evals:true},{id:'ohneBewe',evals:false}],total:3})
  return json(r,{...gm,white_id:4100018})
 })
 const row=()=>p.locator('#trTactics [data-td]').evaluateAll(b=>b.map(x=>x.dataset.td)),card=id=>p.locator('#trTactics [data-td="'+id+'"]'),train=async()=>{await p.locator('#sw [data-v="train"]').click();if(!await p.locator('#trainingFree').count())await alleUebungen(p)}
 const fits=()=>p.evaluate(()=>{const out=[];if(document.documentElement.scrollWidth>innerWidth+1)out.push('Seite zu breit');for(const c of document.querySelectorAll('#trTactics .tdCard')){const a=c.getBoundingClientRect();for(const e of c.querySelectorAll('.tdtx b,.tdtx small')){if(e.matches('small')&&e.getBoundingClientRect().top>=e.parentElement.getBoundingClientRect().bottom-1)continue/* Zwei-Zeilen-Regel: Der Titel braucht beide, die Angabe entfällt ganz */;const g=document.createRange();g.selectNodeContents(e);for(const r of g.getClientRects())if(r.right>a.right+1||r.bottom>a.bottom+1)out.push(e.textContent)}}if(/\btm\.\w+/.test(document.querySelector('#trTactics').innerText))out.push('Schlüssel statt Text');return out})
 const ready=n=>p.waitForFunction(n=>mode==='tactic'&&TC.state==='try'&&!TC.busy&&TC.sol.length===2*n,n)
 try{
  await p.addInitScript(l=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus'}))localStorage.setItem('ot-'+k,v)},lang)
  await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(lang==='de'?'':'?lang='+lang));await p.locator('#tdLos').waitFor()
  await p.evaluate(async()=>{TV.data=await api('/api/insights')});await train();await p.locator('#trTactics').waitFor()
  // 1 · Eigene Reihe, aufsteigend. Ohne geladene Großmeisterpartien keine leere Karte.
  assert.deepEqual((await row()).slice(0,5),['free-taktik','moves-2','moves-3','moves-5','moves-8']);assert.ok((await row()).slice(5).every(x=>/^trip-|^speed$/.test(x)));assert.equal(await p.locator('[data-td=free-taktik]').count(),1);assert.deepEqual(await fits(),[],at)
  if(lang==='de')assert.equal(await card('free-taktik').locator('b').last().innerText(),'Bunt gemischt','Reihe und Karte heißen nicht gleich')
  if(lang==='de')assert.deepEqual([await card('moves-5').locator('.tdtx').innerText(),await card('moves-2').locator('small').innerText()].map(t=>t.replace(/\s+/g,' ')),['5 Züge finden Gelöst: 1','Gelöst: 7'])
  await p.locator('#trTactics').scrollIntoViewIfNeeded();await shot('reihe')

  // 2 · Fünf Züge: genau so viele, mit Stand am Brett, danach wieder fünf
  await card('moves-5').click();await ready(5);assert.equal(asked.at(-1),'moves=5')
  if(lang==='de'){assert.equal(await p.locator('#otitle').innerText(),'5 Züge finden');assert.match(await p.locator('#oprogtx').innerText(),/Zug 1 von 5/)}
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);await shot('brett')
  for(let i=0;i<5;i++){
   await p.waitForFunction(i=>TC.step===2*i+1&&!TC.busy&&TC.state==='try',i);if(lang==='de')assert.match(await p.locator('#oprogtx').innerText(),new RegExp('Zug '+(i+1)+' von 5'))
   await p.evaluate(()=>{const u=TC.sol[TC.step];tacTap(u.slice(0,2));tacTap(u.slice(2,4))})
  }
  await p.waitForFunction(()=>TC.done);assert.equal(await p.evaluate(()=>TC.help||TC.hinted),false,'Ohne Fehler gelöst')
  await p.evaluate(()=>tacB());await ready(5);assert.equal(asked.at(-1),'moves=5','Weiter bleibt bei fünf Zügen')
  // 3 · Zurück zur selben Karte. Die gemischte Taktik fragt danach nicht mehr nach der Zugzahl.
  await p.locator('#trainingBack').click();await p.locator('#trTactics').waitFor();assert.equal(await p.evaluate(()=>document.activeElement.dataset.td),'moves-5');assert.equal(await p.evaluate(()=>TC.len),0)
  await card('moves-8').click();await ready(8);await p.locator('#trainingBack').click()
  await card('free-taktik').click();await ready(1);assert.ok(!asked.at(-1).includes('moves='),'Gemischt ohne Zugzahl: '+asked.at(-1));if(lang==='de')assert.equal(await p.locator('#otitle').innerText(),'Taktik')
  // Eine Reiseaufgabe mit Thema hat hier keinen Vorrang, wenn man ausdrücklich eine Zugzahl wählt
  await p.locator('#trainingBack').click();await p.evaluate(()=>{window.oldMis=hjMisTheme;hjMisTheme=()=>'fork'});await card('moves-3').click();await ready(3);assert.equal(asked.at(-1),'moves=3');assert.equal(await p.evaluate(()=>TC.mt),null,'Zählt nicht als Reiseaufgabe');await p.evaluate(()=>{hjMisTheme=oldMis});await p.locator('#trainingBack').click()

  // Nach der Lösung nennt der Trainer das Motiv und erklärt es. Vorher verrät er nichts, eine Frage zu einem leeren Feld kommt nicht mehr.
  const motif=async(themes,name,says)=>{
   const x=pool.find(x=>x[2].split(' ').length===4&&!/[a-h][18][qrbn]/.test(x[2])&&(themes.length?themes.every(t=>x[4].split(' ').includes(t))&&!/mate/i.test(x[4]):x[4].split(' ').every(t=>/^mateIn|^endgame$/.test(t))&&/mateIn2/.test(x[4])))
   await p.evaluate(x=>soPlay({id:null,fen:x[1],moves:x[2],rating:x[3],themes:x[4],themes_de:[],review:1}),x);await ready(2)
   assert.ok(!(await p.locator('#otext').innerText()).includes(name),at+' verrät das Motiv vorher: '+name)
   for(let i=0;i<2;i++){await p.waitForFunction(i=>TC.step===2*i+1&&!TC.busy&&TC.state==='try',i);await p.evaluate(()=>{const u=TC.sol[TC.step];tacTap(u.slice(0,2));tacTap(u.slice(2,4))})}
   await p.waitForFunction(()=>TC.done&&TC.msg!==esc(tnT('tn.und')));const t=(await p.locator('#otext').innerText()).replace(/\s+/g,' ')
   assert.ok(says?t.includes(says):!t.includes('Das Motiv'),at+' '+themes+': '+t);assert.equal(await p.locator('#otext .mentorRecap').count(),0,at+' Frage ohne Bezug')
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);return t
  }
  if(lang==='de'){
   await motif(['fork','endgame'],'Gabel','Das Motiv: Gabel. Eine Figur greift zwei Ziele zugleich an.');await shot('motif')
   await motif(['pin','sacrifice'],'Fesselung','Das Motiv: Fesselung. Eine Figur kann nicht gut wegziehen')
   // Ein reines Matt erklärt sich über die Mattstellung
   assert.match(await motif([],'Endspiel',''),/Schachmatt/)
   // Jede mitgelieferte Aufgabe hat danach ein Motiv oder eine Matterklärung, jede Motiv-Lernkarte auch
   assert.deepEqual(await p.evaluate(P=>[P.filter(t=>!tacMotif({themes:t})&&!/mateIn/.test(t)).length,TAC_MOTIFS.filter(k=>T('motif.'+k)==='motif.'+k||T('theme.'+k)==='theme.'+k),Object.keys(TAC_CARD).filter(l=>!LP_SKILLS.some(s=>s.label===l)),tacMotif({lp:{id:LP_SKILLS.findIndex(s=>s.label==='skill.fork.knight')+1}})],pool.map(x=>x[4])),[0,[],[],'fork'])
  }else assert.match(await motif(['fork'],'Вилка','Мотив: Вилка.'),/нападает сразу на две цели/)
  await p.evaluate(()=>{goTab('train')});await p.evaluate(()=>trAll());await p.locator('#trTactics').waitFor()

  // 4 · Großmeisterpartien geladen: Die Karte kommt dazu, ohne Fokus und Reihe zu verschieben
  games=true;await card('moves-3').focus();await p.evaluate(()=>{TR.gm=null;TR.gmAsk=false;return tmGmLoad()});await card('moves-gm').waitFor()
  assert.deepEqual((await row()).slice(0,6),['free-taktik','moves-2','moves-3','moves-5','moves-8','moves-gm']);assert.equal(await p.evaluate(()=>document.activeElement.dataset.td),'moves-3');assert.deepEqual(await fits(),[],'Mit GM-Karte bei '+at)
  await card('moves-gm').click();await p.waitForFunction(()=>mode==='gm'&&GMR?.state==='intro');assert.deepEqual(await p.evaluate(()=>[GMR.gid,GMR.side]),['kaspTopa','w']);await shot('gm')
  await p.locator('#spback').click();await p.locator('#trTactics').waitFor();assert.equal(await p.evaluate(()=>document.activeElement.dataset.td),'moves-gm','Zurück zur GM-Karte bei '+at)
  assert.deepEqual(errors,[],at)
 }catch(e){e.message=at+': '+e.message;await shot('fehler');throw e}finally{await p.close()}
}
