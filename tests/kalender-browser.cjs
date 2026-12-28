/* Reisekalender: echte Tage, neue Erfolge heute, zweites Gerät, Neuanfang, Trainer, Breiten und Farbschemata. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed,calendarPuts}=require('./browser-fixture.cjs')
module.exports=async function calendar(browser,out){
 const at=n=>{const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-n);return d},key=n=>{const d=at(n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
 const hero=()=>({pro:true,stgV:1,stg:99,xp:900,elo:900,eloN:3,rst:0,done:{dorf1:at(7).getTime(),dorf2:1,bru1:at(7).getTime()},stars:{},skip:{},cnt:{tac:3,own:0,end:0,line:0},th:{fork:2},
  opp:{ben:{w:3,g:4,l:1,d:0,last:at(7).getTime()}},eloH:[{t:at(7).getTime(),r:880,o:'ben',s:1},{t:at(7).getTime()-36e5,r:870,o:'ben',s:0}],badges:[{wk:'2026-W50',type:'fork',ts:at(7).getTime()}],exam:{erna:'alt',fridolin:'ok'}})
 async function open(width,theme,data){
  seed({state:{lm:{},endg:{kpk:{help:false}}},hero:hero(),...data})
  const p=await browser.newPage({viewport:{width,height:844},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE'}),errors=[]
  p.setDefaultTimeout(9000);p.on('pageerror',e=>errors.push(e.stack||e.message))
  await p.addInitScript(()=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:'de',view:'heute',fx:'aus',coach:'fridolin','coach-on':'1'}))localStorage.setItem('ot-'+k,v)})
  await p.goto('http://127.0.0.1:'+server.address().port+'/frame');await p.waitForFunction(()=>JC.ok)
  return{p,errors}
 }
 for(const width of [320,390,430,1280])for(const theme of ['light','dark']){
  const {p,errors}=await open(width,theme,{}),shot=n=>out&&p.screenshot({path:path.join(out,'kalender-'+n+'-'+width+'-'+theme+'.jpg'),quality:84,fullPage:true})
  const fits=async what=>assert.deepEqual(await p.locator('.jrBook').evaluate(el=>[document.documentElement.scrollWidth<=innerWidth,...[...el.querySelectorAll('button,summary')].filter(b=>{const r=b.getBoundingClientRect();return r.width&&(r.right>innerWidth||r.height<43.5)&&!b.closest('.jrFront')}).map(b=>b.outerHTML.slice(0,80))]),[true],what)
  try{
   // Erster Start: Datiertes an seinem Tag, der Rest ohne Tag, heute nichts erfunden
   assert.deepEqual(await p.evaluate(()=>Object.keys(JC.d.days)),[key(7)])
   assert.deepEqual(await p.evaluate(d=>JC.d.days[d],key(7)),{'s:dorf1':1,'s:bru1':1,'b:2026-W50 fork':1,'w:ben':1})
   await p.evaluate(()=>{HJ.open=null;HJ.diary=true;goTab('held')});await p.locator('.jcWeek').waitFor()
   assert.equal(await p.locator('.jcDay').count(),7);assert.equal(await p.locator('.jcDay.now .jcRow').count(),0,'Altes gilt nicht als heute')
   assert.match(await p.locator('.jcDay').first().innerText(),/^Mo/);assert.match(await p.locator('.jcDay').last().innerText(),/^So/)
   await p.locator('.jcOld summary').click();const old=await p.locator('.jcOld').innerText()
   assert.match(old,/Sieg gegen Ben ×2/);assert.match(old,/Prüfung bei .*Fridolin.* bestanden/);assert.doesNotMatch(old,/Prüfung bei .*Erna/,'Freischaltung ist keine Prüfung')
   // Neuer Erfolg erscheint heute, mit dem gewählten Trainer, und wird einmal gesendet
   await p.evaluate(()=>{HJ.s.opp.ben.w=5;HJ.s.th.pin=1;HJ.s.done.bru2=Date.now();hjSave()});await p.waitForFunction(d=>JC.d.days[d]?.['w:ben']===2,key(0))
   await p.evaluate(()=>{hjSave();jcScan();hjRender()})
   const today=await p.locator('.jcDay.now').innerText();assert.match(today,/Sieg gegen Ben ×2/);assert.match(today,/Fesselung/);assert.match(today,/Trainer: .*Fridolin/)
   assert.match(await p.locator('.jcSum').innerText(),/Siege: 2/);assert.doesNotMatch(await p.locator('.jrBook').innerText(),/\bjc\.[a-z]|undefined|\{\w\}/)
   assert.equal(await p.locator('.jcRow').evaluateAll(L=>L.every(r=>{const a=r.firstElementChild,v=(a.querySelector('svg')||a).getBoundingClientRect(),b=r.lastElementChild.getBoundingClientRect();return v.right<=b.left+1})),true,'Bild und Text überlappen nicht')
   assert.equal(await p.locator('.jcRow b').evaluateAll(L=>L.every(b=>{const n=b.firstChild,r=document.createRange();return [...n.data.matchAll(/\S+/g)].every(m=>{r.setStart(n,m.index);r.setEnd(n,m.index+m[0].length);return new Set([...r.getClientRects()].map(x=>Math.round(x.top))).size===1})})),true,'Kein Wort bricht mitten durch')
   await fits('Woche passt bei '+width);await shot('woche')
   await p.waitForTimeout(1500);const put=calendarPuts.at(-1);assert.equal(put.days[key(0)]['w:ben'],2,'Doppeltes Speichern zählt nicht doppelt');assert.equal(put.by['t:pin'],'fridolin')
   // Blättern: bis zum ersten Eintrag, zurück zu dieser Woche
   await p.locator('[data-jcgo="1"]').click();assert.match(await p.locator('.jcWeek').innerText(),/Sieg gegen Ben/);assert.equal(await p.locator('[data-jcgo="1"]').isDisabled(),true)
   assert.equal(await p.evaluate(()=>document.activeElement.id),'jcTitle','Fokus geht nicht verloren');await shot('vorwoche')
   await p.locator('[data-jcnow]').click();assert.equal(await p.locator('.jcDay.now').count(),1);assert.equal(await p.locator('[data-jcgo="-1"]').isDisabled(),true)
   // Trainer
   await p.locator('[data-jcview=teach]').click();await p.locator('[data-jcteach=fridolin] summary').click()
   assert.match(await p.locator('[data-jcteach=fridolin]').innerText(),/Fesselung/);assert.match(await p.locator('[data-jcteach=gustav]').innerText(),/Etappen: 2/)
   const none=p.locator('[data-jcteach=""]');await none.locator('summary').click();assert.match(await none.innerText(),/ohne Datum/)
   await fits('Trainer passt bei '+width);await shot('trainer')
   await p.locator('[data-jcview=album]').click();assert.equal(await p.locator('[data-memory=dorf1]').count(),1);assert.equal(await p.locator('.jcWeek').count(),0)
   assert.deepEqual(errors,[])
  }finally{await p.close()}
 }
 // Zweites Gerät: kennt den Serverstand, erfindet nichts und löscht nichts
 {
  const {p}=await open(390,'light',{calendar:{v:1,rst:0,base:true,seen:{'w:ben':2,'s:dorf1':1,'t:fork':1},days:{[key(3)]:{'w:ben':2}},by:{}}})
  try{assert.deepEqual(await p.evaluate(([a,b])=>[JC.d.days[a],JC.d.days[b]['w:ben'],JC.d.seen['w:ben']],[key(3),key(0)]),[{'w:ben':2},1,3])}finally{await p.close()}
 }
 // „Fortschritt zurücksetzen“ leert den Kalender, danach zählt der erste Sieg sofort
 {
  const {p}=await open(390,'light',{calendar:{v:1,rst:0,base:true,seen:{'w:ben':9},days:{[key(3)]:{'w:ben':9}},by:{}}})
  try{
   await p.evaluate(()=>{HJ.s=hjNorm({rst:Date.now(),pro:true});ls.set('ot-endg','{}');jcScan()});assert.deepEqual(await p.evaluate(()=>JC.d.days),{})
   await p.evaluate(()=>{HJ.s.opp={ben:{w:1}};jcScan()});assert.equal(await p.evaluate(d=>JC.d.days[d]['w:ben'],key(0)),1)
  }finally{await p.close()}
 }
 console.log('PASS: Reisekalender mit Woche, Trainern, Geräteabgleich und Neuanfang, vier Breiten')
}
