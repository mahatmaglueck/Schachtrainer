/* Das eigene Profil zeigt ab dem ersten Tag, was geschafft ist: nur Belegtes, nie eine Null, nie ein Minus. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server}=require('./browser-fixture.cjs')
const day=(()=>{const n=new Date();return Date.UTC(n.getFullYear(),n.getMonth(),n.getDate())/864e5})(),now=Date.now()
const elo=rows=>rows.map(([t,r,d])=>({t:now+t*864e5,r,d,o:'lotte',s:1}))
const HEROES={
 neu:{xp:0,done:{},pro:1,stgV:1,stg:0},
 tag:{xp:20,done:{},pro:1,stgV:1,stg:0,trainDays:{[day]:1}},
 woche:{xp:300,done:{dorf1:1,dorf2:2,dorf3:3,dorf4:4},pro:1,stgV:1,stg:2,elo:842,eloN:5,trainDays:{[day]:2,[day-1]:1,[day-3]:3,[day-5]:1,[day-9]:1},opp:{lotte:{w:3,d:0,l:1},ben:{w:1,d:0,l:0},mira:{w:0,d:0,l:2}},eloH:elo([[-5,812,12],[-3,804,-8],[-2,820,16],[-1,832,12],[0,842,10]])},
 minus:{xp:900,done:{dorf1:1,dorf2:2,dorf3:3,dorf4:4,bru1:5,bru2:6},pro:1,stgV:1,stg:99,elo:1002,eloN:14,trainDays:{[day-20]:2,[day-30]:1},eloH:elo([[-22,1050,10],[-21,1020,-30],[-20,1002,-18]])}
}
module.exports=async function progress(browser,out){
 const sizes=[[320,700,'dark','de'],[390,844,'light','de'],[1280,900,'light','ru']].filter(r=>!process.env.NUR||r[0]===+process.env.NUR)
 await Promise.all(sizes.map(async r=>{for(const k of Object.keys(HEROES))await one(browser,out,k,...r)}))
 console.log('PASS: Profil zeigt Geschafftes ab dem ersten Tag, vier Spielstände, drei Breiten und Russisch')
}
async function one(browser,out,state,width,height,theme,lang){
 const de=lang==='de',at=state+' '+lang+' '+width,p=await browser.newPage({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE'}),errors=[]
 p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.stack||e.message))
 let hero=HEROES[state];const st={lm:{},endg:{}}
 await p.route('**/api/hero',async r=>{if(r.request().method()==='PUT')hero=r.request().postDataJSON();await r.fulfill({json:{me:{id:'tester',name:'René'},hero}}).catch(()=>{})})
 await p.route('**/api/state',async r=>{if(r.request().method()==='PUT'){const j=r.request().postDataJSON();st[j.k]=j.v}await r.fulfill({json:st}).catch(()=>{})})
 await p.addInitScript(l=>localStorage.setItem('ot-lang',l),lang)
 try{
  await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(de?'':'?lang='+lang));await p.locator('#tdLos').waitFor();await p.waitForFunction(()=>HJ.synced)
  // Lernprobe und eigene Lösungen wie nach echtem Üben. Thema 1 ist nur abgeleitet, eine Lösung mit Hilfe und eine alte zählen nicht.
  if(state==='tag'||state==='woche')await p.evaluate(n=>{const s=lpLoad();LP_PLACE.slice(0,n).forEach(([id])=>{s.skills[id]={attempts:[],probe:true,placed:true}});s.skills[1]={attempts:[],placed:true};s.skills[10]={attempts:[{ok:false,day:hjToday(),time:Date.now()}]};lpStore(s)
   for(let i=0;i<n;i++)tdEvent('lp',{key:'x'+i,grade:3,outcome:'ok'});tdEvent('lp',{key:'h',grade:2,outcome:'help'});tdEvent('tac',{puzzle:'c',themes:[],result:'clean'});tdEvent('tac',{puzzle:'r',themes:[],result:'retry'})
   const E=tdEvents();E.items.push({seq:++E.seq,kind:'tac',result:'clean',t:Date.now()-9*864e5});ls.set('ot-training-events',JSON.stringify(E))},state==='tag'?4:6)
  await p.evaluate(()=>goTab('trainer'));const box=p.locator('#prMine .prGrow');await box.waitFor();await p.waitForTimeout(250)
  const facts=()=>p.locator('[data-grow]').evaluateAll(a=>a.map(e=>[e.dataset.grow,e.querySelector('b').textContent])),text=(await box.innerText()).replace(/\s+/g,' ')
  assert.deepEqual(await facts(),{neu:[],tag:[['alone','5'],['skills','4']],woche:[['alone','7'],['skills','6'],['foes','2'],['elo','+42']],minus:[['games','14'],['story','2']]}[state],at)
  assert.doesNotMatch(text,/grow\.|undefined|NaN|\{\w\}|[-−]\d/,at)
  // Die Woche: geübte Tage tragen einen Haken und fallen stärker auf als leere.
  const week=await p.locator('#growWeek .trWeek i').evaluateAll(a=>a.map(e=>[!!e.querySelector('svg'),getComputedStyle(e).backgroundColor]));assert.equal(week.length,7);assert.equal(week.filter(x=>x[0]).length,{neu:0,tag:1,woche:5,minus:0}[state],at+' (gespielte Partien zählen als Übungstag)')
  if(state==='woche')assert.notEqual(week.find(x=>x[0])[1],week.find(x=>!x[0])[1])
  if(de)assert.match(text,{neu:/^Deine ersten Schritte Ab heute wächst hier/,tag:/^Das hast du geschafft An 1 von 7 Tagen geübt.*Matt in einem Zug · Ungedeckte Figur erkennen/,woche:/An 5 von 7 Tagen geübt.*Matt in zwei Zügen.*Lotte, Ben.*seit dem/,minus:/Schön, dass du wieder da bist\.(?!.*Elo).*gewertete Partien gespielt 14.*Die Gambit-Brücke/}[state])
  // Oben steht nie, was noch fehlt. Der Hinweis bleibt unter „Deine Entwicklung“.
  const missing=await p.evaluate(()=>T('prof.trend.missing',{n:3}));assert.equal((await p.locator('#prMine').innerText()).includes(missing),false)
  // Gleiche Breite wie jede andere Seite, auch ohne Daten
  const w=await p.evaluate(()=>{const a=document.querySelector('.prGrow').getBoundingClientRect(),n=document.querySelector('#sw').getBoundingClientRect();return[Math.round(a.left),Math.round(a.width),Math.round(n.left),document.documentElement.scrollWidth<=innerWidth+1]});assert.equal(w[1],Math.min(1160,width-32),at);if(width>=900)assert.equal(w[0],w[2],at);assert.equal(w[3],true)
  // Auch mit breiter Schrift läuft nichts aus der Karte (GitHub und viele Android-Geräte haben breitere Schriften als der Mac).
  assert.deepEqual(await p.evaluate(()=>{const f=document.createElement('style');f.textContent='*{font-family:Verdana,"DejaVu Sans",sans-serif!important}';document.head.append(f);const b=document.querySelector('.prGrow'),r=b.getBoundingClientRect(),o=[...b.querySelectorAll('*')].filter(e=>e.getClientRects().length&&(e.getBoundingClientRect().right>r.right+1||e.matches('button,dt,small')&&e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!=='inline')).map(e=>e.className||e.tagName);f.remove();return o}),[],'Breite Schrift '+at)
  if(out)await p.screenshot({path:path.join(out,`fortschritt-${state}-${width}-${theme}.jpg`),quality:82})
  // Die Woche öffnet den Kalender und führt zurück.
  assert.ok((await p.locator('#growWeek').boundingBox()).height>=44);await p.locator('#growWeek').click();await p.locator('#classYear').waitFor();await p.locator('#classYear [data-x]').click();await box.waitFor();assert.equal(await p.evaluate(()=>document.activeElement?.id),'growWeek')
  // Fremde Profile haben den Block nicht.
  if(state==='woche'){await p.evaluate(()=>cpOpen('lotte'));await p.locator('#cpw').waitFor();assert.equal(await p.locator('#cpw .prGrow').count(),0)}
  assert.deepEqual(errors,[],at)
 }catch(e){e.message=at+': '+e.message;if(out)await p.screenshot({path:path.join(out,'fortschritt-fehler.jpg')}).catch(()=>{});throw e}finally{await p.close()}
}
