/* „Reise“ im echten Browser: Karte, vier Reihen, Tagebuch als Kachel, Seiten statt Fenster, Rückwege vom Brett. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
module.exports=async function journey(browser,out){
 const runs=[];for(const s of [[320,568],[390,844],[768,1024],[1280,850]])for(const theme of ['light','dark'])runs.push([...s,theme,'de'])
 runs.push([320,568,'light','ru'])
 for(const [width,height,theme,lang] of runs){
  seed({state:{lm:{},endg:{}},hero:{xp:100,done:{dorf1:1,dorf2:2,dorf3:3,dorf4:4,bru1:5,bru2:6},mg:{bauern:{w:1,st:2,seen:1}},pro:true,stgV:1,stg:99}})
  const p=await browser.newPage({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE'}),errors=[],at=lang+' '+width
  p.setDefaultTimeout(8000);p.on('pageerror',e=>errors.push(e.stack||e.message))
  // Fester Tag im Winter: ein Kalenderblatt offen, eines angekündigt
  await p.clock.setFixedTime(new Date('2026-12-30T12:00:00'))
  const card=id=>p.locator(`#hview [data-td="${id}"]`),ids=g=>p.locator(`#${g} [data-td]`).evaluateAll(b=>b.map(x=>x.dataset.td)),focus=()=>p.evaluate(()=>document.activeElement.dataset.td||document.activeElement.id)
  const mark=()=>p.evaluate(()=>document.addEventListener('pointerdown',()=>{window.__y=scrollY},{capture:true,once:true})),same=async id=>{assert.equal(await focus(),id,'Rückweg zu '+id+' bei '+at);assert.ok(Math.abs(await p.evaluate(()=>scrollY-window.__y))<=1,'Scrollstand nach '+id+' bei '+at+': '+await p.evaluate(()=>[scrollY,window.__y]))}
  const windows=()=>p.locator('.cedw:visible').count()
  const bad=()=>p.evaluate(()=>{
   const out=[];if(document.documentElement.scrollWidth>innerWidth+1)out.push('Seite zu breit')
   for(const c of document.querySelectorAll('#hview .tdCard')){const a=c.getBoundingClientRect();for(const e of c.querySelectorAll('.tdtx b,.tdtx small')){if(e.matches('b')&&/^(ev|soon)-/.test(c.dataset.td))continue/* Titel einer Geschichte: nach zwei Zeilen „…“, ganz steht er in der Geschichte */;if(e.matches('small')&&e.getBoundingClientRect().top>=e.parentElement.getBoundingClientRect().bottom-1)continue/* Zwei-Zeilen-Regel: Der Titel braucht beide, die Angabe entfällt ganz */;const g=document.createRange();g.selectNodeContents(e);for(const r of g.getClientRects())if(r.right>a.right+1||r.bottom>a.bottom+1)out.push(e.textContent)}}
   for(const e of document.querySelectorAll('#hview :is(.tdPager .btn,.pgBack),.pg:not(.hide) .btn')){const r=e.getBoundingClientRect();if(r.width&&(r.height<44||r.right>innerWidth+1))out.push('Knopf: '+(e.textContent||e.ariaLabel))}
   for(const h of document.querySelectorAll('#hview .tdGroupH')){const r=[...h.children].map(x=>x.getBoundingClientRect()).filter(x=>x.width);r.forEach((x,i)=>{if(x.right>innerWidth+1||r[i+1]&&x.right>r[i+1].left+1)out.push('Überschrift: '+h.textContent)})}
   return out})
  try{
   await p.addInitScript(l=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus','journey-motion':'0'}))localStorage.setItem('ot-'+k,v)},lang)
   await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(lang==='de'?'':'?lang='+lang));await p.locator('#tdLos').waitFor()
   await p.evaluate(()=>{HJ.s.elo=800;SP.c='vera'});await p.locator('#sw [data-v="held"]').click();await p.locator('#hjAtlas .stop.hero').waitFor();await p.waitForTimeout(150)
   // 1 · Karte oben, fünf Reihen darunter: Aufgaben des Trainers (mehr: tests/trainerreihe-browser.cjs), Hauptgeschichte, Trainer (mehr: tests/reisetrainer-browser.cjs), Saison, Minispiele. Keine Kachel dazwischen, der Held selbst führt weiter.
   assert.deepEqual(await p.locator('#hview .tdGroup').evaluateAll(g=>g.map(x=>x.id)),['jrLehre','jrChapters','jrTrainer','jrSpecial','jrSide'])
   assert.deepEqual(await ids('jrChapters'),['ch-dorf','ch-bruecke','ch-festung','ch-gewitter','diary'],'Offene Kapitel, das nächste verschlossene, am Ende das Tagebuch')
   assert.deepEqual(await p.locator('#jrChapters .tdCard').evaluateAll(c=>c.map(x=>[x.classList.contains('done'),x.disabled])),[[true,false],[true,false],[false,false],[false,true],[false,false]])
   assert.deepEqual(await ids('jrSpecial'),['ep-episode','ev-neujahr','ev-winter','soon-quak','calendar'],'Alles auf Zeit steht in der Saison, am Ende der ganze Kalender')
   assert.deepEqual(await ids('jrSide'),['mini-bauern','mini-kuchen','mini-baeren','mini-koenig','mini-lauf','mini-kaefig','mini-mauer','mini-suche','mini-wuerfel','mini-meins','mini-turm','mini-herde','mini-schafe','mini-platz','mini-reise','mini-huegel','mini-dame','mini-zwei','mini-jagd','mini-tausch','mini-frieden','mini-wache','mini-ueberleben','mini-vorteil'])
   assert.equal(await p.locator('#hjAtlas .detail,#hjAtlas .atlasGo').count(),0);assert.equal(await p.locator('#hview .btn.pri:visible').count(),0)
   if(lang==='de')assert.deepEqual([await card('mini-bauern').locator('small').innerText(),await p.locator('#jrChapters .tdGroupH small').innerText()],['2 von 3 Sternen','2 von 8'])
   assert.ok(await card('soon-quak').isDisabled())
   // Das aktuelle Kapitel steht im Blick
   assert.ok(await card('ch-festung').evaluate(e=>{const r=e.getBoundingClientRect(),s=e.closest('.tdShelf').getBoundingClientRect();return r.left>=s.left-1&&r.right<=s.right+1}),'Aktuelles Kapitel sichtbar bei '+at)
   assert.deepEqual(await bad(),[],'Alles passt bei '+at)
   if(out)await p.screenshot({path:path.join(out,`reise-${lang}-${width}-${theme}.jpg`),quality:84,fullPage:true})
   // Der Held steht im ersten Bildschirm und öffnet genau die Szene, die dran ist
   assert.ok(await p.locator('#hjAtlas .stop.hero').evaluate(b=>{const r=b.getBoundingClientRect(),n=$('sw').getBoundingClientRect();return r.top>=0&&r.bottom<=(n.top>innerHeight/2?n.top:innerHeight)&&r.width>=44&&r.height>=44&&b.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))}),'Held erreichbar bei '+at)
   const scene=()=>p.evaluate(()=>{const c=document.querySelector('#hview .hjsc.cur'),r=c?.getBoundingClientRect(),_=0;return[HJ.open,c?.querySelector('[data-hjread]').dataset.hjread,!!r&&r.top>=-1&&(r.top<=90||scrollY+innerHeight>=document.documentElement.scrollHeight-2)&&c.contains(document.elementFromPoint(r.left+r.width/2,r.top+24)),!!c?.contains(document.activeElement)]})
   await p.evaluate(()=>{HJ.s.done.fes1=9;hjRender()});await p.locator('#hjAtlas .stop.hero').click();assert.deepEqual(await scene(),['festung','fes2',true,true],'Direkt bei der zweiten Szene bei '+at)
   await p.locator('#hjback').click();await p.waitForTimeout(80);await p.evaluate(()=>{delete HJ.s.done.fes1;hjRender()});await p.locator('#hjAtlas .stop.hero').focus();await p.keyboard.press('Enter');assert.deepEqual((await scene()).slice(0,2),['festung','fes1'],'Auch mit der Tastatur')
   // Verschlossenes öffnet nichts und sagt, warum
   await p.locator('#hjback').click();await p.waitForTimeout(80);await p.locator('#hjAtlas .stop.locked').first().evaluate(b=>b.click());assert.equal(await p.evaluate(()=>HJ.open),null);assert.ok((await p.locator('#hjAtlas .mapSay').innerText()).includes(await p.evaluate(()=>HJT('locked'))));await p.evaluate(()=>{hjRender();scrollTo(0,0)});await p.waitForTimeout(80)
   // 2 · Episode: Geschichte als Seite, Brett, zurück zur Karte
   await mark();await card('ep-episode').click();await p.locator('#epGo').waitFor();assert.equal(await windows(),0);assert.deepEqual(await bad(),[],'Episode bei '+at)
   await p.locator('#epBook .pgBack').click();await same('ep-episode')
   await mark();await card('ep-episode').click();await p.locator('#epGo').click();await p.waitForFunction(()=>view==='taktik'&&TC.state==='try');await p.locator('#trainingBack').click();await same('ep-episode')
   // 3 · Kapitel, darin ein Minispiel: jede Ebene führt eine Stufe zurück
   await mark();await card('ch-dorf').click();await p.locator('#hjback').waitFor();assert.deepEqual(await ids('jrSide'),['mini-bauern','mini-kuchen','mini-baeren','mini-koenig','mini-lauf','mini-kaefig','mini-mauer','mini-suche']);assert.equal(await p.evaluate(()=>scrollY),0)
   const outer=await p.evaluate(()=>window.__y)
   await card('mini-bauern').click();await p.waitForFunction(()=>mode==='mini');assert.equal(await p.locator('#prepb').isVisible(),false,'Zurück führt nur der Pfeil');await p.locator('#trainingBack').click()
   assert.equal(await p.evaluate(()=>HJ.open),'dorf');assert.equal(await focus(),'mini-bauern')
   await p.evaluate(y=>{window.__y=y},outer);await p.locator('#hjback').click();await same('ch-dorf')
   // Erststart: Zurück verbraucht die Geschichte nicht
   await mark();await card('mini-wuerfel').click();await p.locator('#mgIntro').waitFor();await p.locator('#hjback').click();await same('mini-wuerfel');assert.equal(await p.evaluate(()=>!!HJ.s.mg.wuerfel),false)
   // 4 · Gustavs Kalender: letzte Karte der Saison, eine Seite mit allen Tagen, zurück zur Karte
   await card('calendar').scrollIntoViewIfNeeded();await mark();await card('calendar').click();assert.equal(await windows(),0);assert.ok(await p.locator('#narw .nart').first().isVisible());assert.equal(await p.locator('#narw .nart').count(),await p.evaluate(()=>HNAR.length));await p.locator('#narw .pgBack').click();await same('calendar')
   // 5 · Nachladen lässt Fokus und Reihen stehen
   await card('mini-vorteil').focus();const left=await p.locator('#jrSide .tdShelf').evaluate(e=>e.scrollLeft);await p.waitForTimeout(60);await p.evaluate(()=>hjRender())
   assert.equal(await focus(),'mini-vorteil');assert.ok(Math.abs(await p.locator('#jrSide .tdShelf').evaluate(e=>e.scrollLeft)-left)<=1,'Stand der Reihe bei '+at)
   // 6 · Tagebuch: letzte Karte der Hauptgeschichte. Szenen und Figurenbild sind Seiten, Zurück führt zur Karte.
   await card('diary').scrollIntoViewIfNeeded();await mark();await card('diary').click();const back=await p.evaluate(()=>window.__y);assert.equal(await p.evaluate(()=>scrollY),0);assert.deepEqual(await bad(),[],'Tagebuch bei '+at);assert.equal(await p.locator('#hview .tdGroup').count(),0);await p.locator('[data-jcview=album]').click()
   for(const [open,id] of [['[data-memory=bru2]','jrScene'],['#hjfigb','figw']]){await p.locator(open).click();await p.locator('#'+id).waitFor();assert.equal(await windows(),0);assert.ok(await p.locator('#sw').isVisible());await p.locator('#'+id+' .pgBack').click();assert.ok(await p.locator('.jrBook').isVisible())}
   // 7 · Nach einem Bereichswechsel beginnt die Reise oben. Nach dem Finale fehlt nichts.
   await p.evaluate(y=>{window.__y=y},back);await p.locator('#hjback').click();await same('diary');await card('ch-dorf').click();await p.evaluate(()=>{HJ.open=null});await p.locator('#sw [data-v="heute"]').click();await p.locator('#sw [data-v="held"]').click();await p.waitForTimeout(80);assert.equal(await p.evaluate(()=>scrollY),0)
   await p.evaluate(()=>{HCH.forEach(c=>c.steps.forEach(s=>HJ.s.done[s.k]=100));hjRender()});assert.equal((await ids('jrChapters')).length,await p.evaluate(()=>HCH.length+1));assert.ok(await p.locator('#hjngpb').isVisible());assert.deepEqual(await bad(),[],'Finale bei '+at)
   assert.deepEqual(errors,[])
  }finally{await p.close()}
 }
 console.log('PASS: Reise mit Karte und Kartenreihen, vier Breiten, zwei Farbschemata und Russisch')
}
