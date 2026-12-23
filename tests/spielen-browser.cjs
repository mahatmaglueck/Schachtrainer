/* „Spielen“ im echten Browser: Startkarte, Kartenreihen, Einrichtung und Rückweg in vier Breiten und zwei Farbschemata. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
const DAY=86400
module.exports=async function play(browser,out){
 const runs=[];for(const s of [[320,568],[390,844],[768,1024],[1280,800]])for(const theme of ['light','dark'])runs.push([...s,theme,'de'])
 // Lange Wörter: Russisch auf dem schmalsten Handy
 runs.push([320,568,'light','ru'])
 for(const [width,height,theme,lang] of runs){
  seed({state:{lm:{},endg:{}},hero:{done:{dorf1:1},pro:true,stgV:1,stg:99}})
  const p=await browser.newPage({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE'}),errors=[],at=lang+' '+width
  p.setDefaultTimeout(8000);p.on('pageerror',e=>errors.push(e.stack||e.message))
  const card=id=>p.locator(`#spside [data-td="${id}"]`),ids=g=>p.locator(`#${g} [data-td]`).evaluateAll(b=>b.map(x=>x.dataset.td)),shelf=g=>p.locator(`#${g} .tdShelf`),left=g=>shelf(g).evaluate(e=>e.scrollLeft)
  try{
   await p.addInitScript(l=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus'}))localStorage.setItem('ot-'+k,v)},lang)
   await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(lang==='de'?'':'?lang='+lang));await p.locator('#tdgo').waitFor()
   await p.evaluate(DAY=>{
    const now=Math.floor(Date.now()/1000),G=(black,result,my_color,d)=>({id:d,white:my_color==='w'?'tester':black,black:my_color==='w'?black:'tester',result,my_color,played_at:now-d*DAY,summary:{}})
    const list=[G('Lotte (≈600)','1-0','w',1),G('Lotte (≈600)','0-1','w',2),G('Vera','1-0','b',3),G('MeisterMuster-Bot','1/2-1/2','w',5),G('Mira','0-1','b',20),G('Unbekannt','1-0','w',21)],a0=api
    window.__SERVER=true;loadBots=()=>{};api=async(u,o)=>u.startsWith('/api/games?source=trainer')?{games:list}:a0(u,o)
    SP.bots=[{id:7,site:'lichess',name:'MeisterMuster',status:'ready',profile:{elo:2105,speed:'rapid',games:180,span:'2025'}}]
    HJ.s.riv={kai:{lv:0,next:1},ben:{lv:0,next:2},mira:{lv:0,next:3}};goTab('spielen')
   },DAY)
   await card('last-lotte').waitFor()
   // 1 · Reihenfolge und Inhalt, eine Hauptaktion, ohne Scrollen erreichbar
   assert.deepEqual(await p.locator('#spside .tdGroup').evaluateAll(g=>g.map(x=>x.id)),['spRivals','spLast','spAll'])
   assert.deepEqual(await ids('spRivals'),['rv-kai','rv-ben','rv-mira'])
   assert.deepEqual(await ids('spLast'),['last-lotte','last-vera','last-b7','last-mira','history'],'Jeder Gegner einmal, Unbekannte entfallen')
   if(lang==='de')assert.deepEqual((await p.locator('#spLast small').allInnerTexts()).slice(0,3).map(t=>t.replace(/\s+/g,' ')),['Gewonnen · gestern','Verloren · vor 3 Tagen','Remis · vor 5 Tagen'])
   assert.equal(await p.locator('#spielbox .btn.pri:visible').count(),1)
   assert.ok(await p.locator('#scur [data-sp=quick]').evaluate(b=>{const r=b.getBoundingClientRect(),n=document.querySelector('#sw').getBoundingClientRect();return r.top>=0&&r.bottom<=(n.top>innerHeight/2?n.top:innerHeight)}),'Start ohne Scrollen bei '+at)
   const bad=()=>p.evaluate(()=>{
    const out=[];if(document.documentElement.scrollWidth>innerWidth+1)out.push('Seite zu breit')
    for(const c of document.querySelectorAll('#spside .tdCard')){const a=c.getBoundingClientRect();for(const e of c.querySelectorAll('b,small')){if(e.closest('.tdArt'))continue;const g=document.createRange();g.selectNodeContents(e);for(const r of g.getClientRects())if(r.right>a.right+1||r.bottom>a.bottom+1)out.push(e.textContent)}}
    for(const b of document.querySelectorAll('#spielbox .btn')){const r=b.getBoundingClientRect();if(r.width&&r.height<40)out.push('niedrig: '+(b.textContent||b.getAttribute('aria-label')))}
    for(const h of document.querySelectorAll('#spside h3')){const r=h.getBoundingClientRect(),n=h.nextElementSibling.getBoundingClientRect();if(r.right>innerWidth||n.width&&r.right>n.left+1)out.push('Überschrift: '+h.textContent)}
    return out})
   assert.deepEqual(await bad(),[],'Alles passt bei '+at)
   if(out)await p.screenshot({path:path.join(out,`spielen-${lang}-${width}-${theme}.jpg`),quality:84,fullPage:true})
   // 2 · Bis zu drei Karten stehen fest, ab vier wird gewischt
   assert.ok(await shelf('spRivals').evaluate(e=>e.classList.contains('tdFew')&&e.scrollWidth<=e.clientWidth+1),'Drei Karten ohne Wischen bei '+at)
   assert.ok(!await p.locator('#spRivals .tdPager').isVisible())
   assert.equal(await shelf('spAll').evaluate(e=>e.classList.contains('tdFew')),false)
   if(width<=390){
    await shelf('spAll').scrollIntoViewIfNeeded()
    const r=await shelf('spAll').boundingBox(),x=r.x+r.width-40,y=r.y+50
    await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x-100,y,{steps:6});await p.mouse.up();await p.waitForTimeout(60)
    assert.ok(await left('spAll')>40,'Ziehen bewegt die Reihe');assert.equal(await p.evaluate(()=>SPV.d),null,'Ziehen wählt niemanden')
   }
   // 3 · Nachladen: Unverändertes bleibt dasselbe Element, sonst bleiben Fokus und Stand
   await card('all-vera').focus();const y0=await left('spAll')
   assert.ok(await p.evaluate(()=>{const a=document.querySelector('[data-td=all-vera]');renderChars();return a===document.querySelector('[data-td=all-vera]')}),'Unveränderte Karten bleiben beim Nachladen dieselben')
   await p.evaluate(()=>{SP.recent=SP.recent.slice(0,2);renderChars()})
   assert.equal(await p.evaluate(()=>document.activeElement.dataset.td),'all-vera');assert.equal(await left('spAll'),y0)
   // 4 · Karte öffnet die Einrichtung dieser Figur. Kein Fenster, keine Partie. Zurück genau zur Karte.
   // Der Klick selbst kann die Seite noch rücken. Es zählt der Stand beim Antippen.
   await p.evaluate(()=>document.addEventListener('pointerdown',()=>{window.__at=[scrollY,document.querySelector('#spAll .tdShelf').scrollLeft]},{capture:true,once:true}))
   await card('all-vera').locator('.tdArt').click()
   const [y,x0]=await p.evaluate(()=>window.__at)
   assert.deepEqual(await p.evaluate(()=>[SPV.d.c,view,SPV.sel,document.querySelectorAll('.cedw:not(.hide)').length,!!document.querySelector('#spside'),scrollY]),['vera','spiel',true,0,false,0])
   assert.ok(await p.locator('#spsetup [data-sp=go]').isVisible())
   await p.locator('#spsetx').click()
   assert.deepEqual(await p.evaluate(()=>[document.activeElement.dataset.td,SPV.d]),['all-vera',null])
   assert.ok(Math.abs(await p.evaluate(()=>scrollY)-y)<=1&&Math.abs(await left('spAll')-x0)<=1,'Scrollstand bleibt bei '+at+': '+[y,x0,await p.evaluate(()=>scrollY),await left('spAll')])
   // Der Knopf der Startkarte führt weiter zu sich selbst zurück
   await p.locator('#scur [data-sp=setup]').click();await p.locator('#spsetx').click();assert.equal(await p.evaluate(()=>document.activeElement.dataset.sp),'setup')
   // 5 · Rivale fragt zuerst, die Absage räumt seine Karte weg
   await card('rv-ben').click();await p.locator('.rvAsk [data-rvno]').click();await p.locator('#spsetx').click()
   assert.deepEqual(await ids('spRivals'),['rv-kai','rv-mira'])
   // 6 · Viele Gegner: zwölf Karten und der Weg zu allen. Ein einziger: keine Reihe
   await p.evaluate(()=>{SP.bots=Array.from({length:14},(_,i)=>({id:100+i,site:'lichess',name:'Ein sehr langer Name '+i,status:'ready',profile:{elo:1000+i,speed:'rapid',games:9,span:'2025'}}));renderChars()})
   const all=await ids('spAll');assert.equal(all.length,13);assert.equal(all.at(-1),'more');assert.deepEqual(await bad(),[],'Lange Namen bei '+at)
   await card('more').click();assert.ok(await p.locator('#splisth').isVisible());await p.locator('#spsetx').click();assert.equal(await p.evaluate(()=>document.activeElement.dataset.td),'more')
   assert.equal(await p.evaluate(()=>{const f=hjLocked;SP.bots=[];hjLocked=id=>id!=='lotte';renderChars();const n=!!document.querySelector('#spAll');hjLocked=f;renderChars();return n}),false)
   // 7 · Alle Partien stehen im Profil
   await card('history').click();assert.deepEqual(await p.evaluate(()=>[view,PV.on]),['coach',true])
   assert.deepEqual(errors,[])
  }finally{await p.close()}
 }
 console.log('PASS: Spielen mit Kartenreihen, vier Breiten, zwei Farbschemata und Russisch')
}
