/* Führung auf jeder Seite: „Trainieren“ empfiehlt mit Grund, im Kapitel bleibt der nächste Schritt sichtbar,
   das Profil zeigt erst das Geschaffte und dann, wie es weitergeht. Jeder Reiter öffnet oben. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
const now=Date.now()
const HERO={xp:900,done:{dorf1:1,dorf2:2,dorf3:3,dorf4:4,bru1:5,bru2:6},pro:1,stgV:1,stg:99,elo:1050,eloN:14,opp:{lotte:{w:3,d:0,l:1}},eloH:[[-9,1010],[-6,1032],[-4,1050]].map(([t,r])=>({t:now+t*864e5,r,d:10,o:'ben',s:1}))}
module.exports=async function advice(browser,out){
 seed({state:{lm:{},endg:{}},hero:HERO})
 const runs=[[320,568,'dark','ru'],[390,844,'light','de'],[768,1024,'light','en'],[1280,800,'dark','de']].filter(r=>!process.env.NUR||r[0]===+process.env.NUR)
 await Promise.all((await Promise.all(runs.map(r=>one(browser,out,...r)))).map(f=>f()))
 console.log('PASS: Empfehlung mit Grund, Schritt im Kapitel, Profil mit nächstem Schritt, Reiter öffnen oben, vier Breiten und drei Sprachen')
}
async function one(browser,out,width,height,theme,lang){
 const de=lang==='de',at=lang+' '+width,p=await browser.newPage({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE'}),errors=[]
 p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.stack||e.message))
 await p.addInitScript(l=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus',sound:'0'}))localStorage.setItem('ot-'+k,v)},lang)
 await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(de?'':'?lang='+lang));await p.locator('#tdgo').waitFor();await p.waitForFunction(()=>HJ.synced)
 const shot=x=>out&&p.screenshot({path:path.join(out,`empfehlung-${x}-${lang}-${width}-${theme}.jpg`),quality:84}),T=(k,o)=>p.evaluate(([k,o])=>window.eval('T')(k,o),[k,o]),tab=v=>p.locator(`#sw [data-v="${v}"]`).click()
 const fits=async w=>{assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,w+' passt bei '+at);assert.doesNotMatch(await p.locator('main').innerText(),/\b(adv|tr|focus|reason|today)\.[a-z]|\{\w\}|undefined/,w+' '+at)}
 const card=()=>p.evaluate(()=>{const c=document.querySelector('.trAdvice');return c&&{by:c.querySelector('.trBy').textContent.trim(),t:c.querySelector('h3').textContent,why:c.querySelector('.tdsub').firstChild.textContent.trim(),art:getComputedStyle(c,'::before').backgroundImage.includes('url('),id:c.querySelector('.btn').dataset.td,gold:[...document.querySelectorAll('#today .btn.pri')].filter(b=>b.getClientRects().length).length,row:trContent(false).groups[0][2].map(x=>x.id),pick:[...document.querySelectorAll('#trPick [data-td]')].map(b=>b.dataset.td.slice(5))}})
 const again=()=>p.evaluate(()=>{goTab('heute');goTab('train')}),start=async want=>{await p.locator('.trAdvice .btn').click();await p.waitForFunction(want);await p.locator('#trainingBack').click();await p.waitForFunction(()=>view==='training')}
 return async()=>{try{
  await p.evaluate(()=>{const s=lpLoad();LP_PLACE.forEach(([id])=>{s.skills[id]={attempts:[],probe:true,placed:true}});s.probe={cards:[],solved:6,right:6,finished:hjToday(1),level:1000};s.minutes=10;lpStore(s);ls.set('ot-today','null')})
  // 1 · Ohne Fälliges und ohne belegte Schwäche: neuer Stoff, mit Bild, Grund und genau einem goldenen Knopf
  await tab('train');let c=await card();const name=await p.evaluate(()=>tdMethod().n);assert.equal(c.by,await T('adv.by',{n:name}));assert.equal(c.why,await T('reason.end.new'));assert.ok(c.art&&c.t);assert.equal(c.gold,1);await fits('Neuer Stoff');await shot('neu')
  if(width===390)assert.ok(await p.evaluate(()=>document.querySelector('.trAdvice .btn').getBoundingClientRect().bottom<innerHeight/2),'Gold in der oberen Hälfte')
  const eg=await p.evaluate(()=>endNext().id);await p.locator('.trAdvice .btn').click();await p.waitForFunction(()=>view==='endspiel');assert.equal(await p.evaluate(()=>ENDG[EG.i].id),eg);await p.locator('#trainingBack').click();assert.equal(await p.evaluate(()=>document.activeElement.dataset.td),'advice','Zurück zur Empfehlung');await p.evaluate(()=>tdRender());assert.equal(await p.evaluate(()=>document.activeElement.dataset.td),'advice','Nachladen verliert den Fokus nicht')
  // Darunter nur drei Karten, ohne zweites Gold und ohne die Empfehlung zu wiederholen.
  assert.equal(c.pick.length,3);assert.equal(await p.locator('#trPick .btn.pri').count(),0);assert.ok(!(await p.locator('#trPick .tdtx b').allInnerTexts()).includes(c.t));assert.ok(await p.evaluate(()=>document.querySelector('.trAdvice').compareDocumentPosition(document.querySelector('#trPick'))&4))
  // 2 · Belegte Schwäche in Taktik: Der Grund nennt die Zahlen, der Knopf öffnet genau dieses Thema.
  await p.evaluate(()=>{window.pr=ST_LEARNING.tacticFocus;ST_LEARNING.tacticFocus=()=>({theme:'fork',clean:2,total:9})});await again();c=await card();assert.equal(c.t,await p.evaluate(()=>tvTheme('fork')));assert.equal(c.why,await T('focus.practice',{theme:c.t,n:2,m:9}));await start(()=>view==='taktik'&&TC.focus==='fork')
  await p.evaluate(()=>{ST_LEARNING.tacticFocus=()=>({theme:'fork',motif:'hang',hits:4,total:7})});await again();assert.equal((await card()).why,await T('focus.game.hang',{n:4,m:7,theme:c.t}))
  // 3 · Fälliges ist Pflicht und steht in „Heute“. Hier bleibt die Empfehlung zusätzlich, das Fällige steht nur unter „Alle Übungen“.
  await p.evaluate(()=>{const lm={};REP.slice(0,2).forEach((r,i)=>{lm[r.line.name]={n:1,learning:{[r.side+':3']:{seen:true,guided:true,days:['a'],box:1,due:Date.now()-i*864e5-1000,attempts:[]}}}});ls.set('ot-lm',JSON.stringify(lm))});await again();c=await card()
  assert.equal(c.id,'advice');assert.deepEqual(c.row,['line-1','line-0']);assert.ok(!c.pick.some(x=>x.startsWith('line-')),'Oben nichts Fälliges');await fits('Fälliges');await shot('faellig')
  await p.evaluate(()=>{(HJ.s.study||={}).again={x:{id:'x',fen:'6k1/r4ppp/8/8/8/8/5PPP/1R4K1 w - - 0 1',line:['b1b8'],s:0,next:'2020-01-01'}}});await again();c=await card();assert.equal(c.id,'advice');assert.deepEqual(c.row,['study-retry','line-1','line-0'])
  assert.equal(await p.evaluate(()=>tdPlan().tasks.some(t=>t.action==='again')||tdFaellig(tdPlan().tasks).acts[0].t===trRepeats(true).find(x=>x.id==='study-retry').t),true,'Misslungenes steht in „Heute“ vorn')
  // 4 · Der eigene Partiefehler kommt vor der Statistik, mit Datum der Partie.
  await p.evaluate(()=>{HJ.s.study.again={};ls.set('ot-lm','{}');window.keep=[chainCur,chainNext,chainCheck];const at=Math.floor(Date.now()/1000)-86400;chainCur=()=>({t:'hang',at,color:'w'});chainNext=()=>'orig';chainCheck=()=>new Chess()});await again();c=await card();assert.match(c.why,new RegExp((await T('own.goal')).slice(0,8)));assert.equal(c.t,await T('class.errors'))
  await p.evaluate(()=>{[chainCur,chainNext,chainCheck]=keep;ST_LEARNING.tacticFocus=pr})
  // 5 · Kapitel: Der Schritt der Szene ist sofort sichtbar, bleibt es beim Lesen und verdeckt am Ende nichts.
  const btn='.hjsc.cur .hjbtns .btn.pri',seen=()=>p.evaluate(s=>{const b=document.querySelector(s).getBoundingClientRect(),n=document.querySelector('#sw').getBoundingClientRect(),low=n.top>innerHeight/2?n.top:innerHeight;return b.top>=0&&b.bottom<=low+1},btn)
  await p.evaluate(()=>hjStory('festung'));await p.locator(btn).waitFor();await p.evaluate(()=>scrollTo(0,0));if(height>600)assert.equal(await seen(),true,'Sofort sichtbar bei '+at);await shot('kapitel')
  await p.evaluate(()=>document.querySelector('.hjsc.cur').scrollIntoView());assert.equal(await seen(),true,'Beim Lesen bei '+at);assert.equal(await p.locator('#hview .btn.pri:visible').count(),1);await fits('Kapitel')
  assert.ok(await p.evaluate(s=>{const b=document.querySelector(s);b.scrollIntoView({block:'center'});scrollTo(0,9e9);const a=document.querySelector('.hjsc.cur .cobub').getBoundingClientRect(),c=document.querySelector('.hjsc.cur .hjbtns').getBoundingClientRect();return a.bottom<=c.top+14},btn),'Am Ende steht er unter dem Text')
  // 6 · Profil öffnet oben, auch nach langem Scrollen: Dort steht nur, was geschafft ist. Der nächste Schritt aus dem Plan ist die erste Karte unter „Üben“.
  const next=p.locator('#meTrain [data-prtrain]').first()
  await p.evaluate(()=>{ls.set('ot-today','')});await tab('trainer');await next.waitFor();assert.equal(await p.evaluate(()=>scrollY),0);assert.equal(await next.getAttribute('data-prtrain'),'next')
  assert.equal(await p.evaluate(()=>ls.get('ot-today','')),'','Der Besuch legt keinen Plan an');await next.click();await p.locator('#tdgo').waitFor();assert.equal(await p.evaluate(()=>view),'heute')
  await p.evaluate(()=>scrollTo(0,700));await tab('trainer');assert.equal(await p.evaluate(()=>scrollY),0)
  const raw=await p.evaluate(()=>ls.get('ot-today',''));await p.evaluate(()=>prMine());assert.equal(await p.evaluate(()=>ls.get('ot-today','')),raw,'Das Profil schreibt den Plan nicht um')
  const plan=await p.evaluate(()=>{const t=tdPlan().tasks.find(t=>!t.done);return{t:t.t,id:t.id}});assert.ok((await next.innerText()).includes(plan.t));assert.doesNotMatch(await next.innerText(),/[:：]\s*$/)
  assert.equal(await p.evaluate(()=>document.querySelector('#prMine').firstElementChild.className),'prGrow');assert.equal(await p.locator('#tview .btn.pri:visible').count(),0,'Kein Drängen im Profil');await fits('Profil');await shot('profil')
  await next.click();assert.deepEqual(await p.evaluate(()=>[TDL.run,TDL.task]),[true,plan.id],'Der Plan läuft weiter')
  await p.evaluate(()=>{setView('coach');const P=tdPlan().P;P.tasks.forEach(t=>t.done=true);ls.set('ot-today',JSON.stringify(P));prMine()});assert.notEqual(await next.getAttribute('data-prtrain'),'next','Nach dem Plan keine nächste Aufgabe')
  // 7 · Jeder Reiter beginnt oben.
  for(const v of ['spielen','held','heute','trainer','train']){await p.evaluate(()=>scrollTo(0,600));await tab(v);await p.waitForTimeout(60);assert.equal(await p.evaluate(()=>scrollY),0,v+' öffnet oben bei '+at)}
  assert.deepEqual(errors,[])
 }finally{await p.close()}}
}
