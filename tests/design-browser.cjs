// Snapshot-Matrix mit ausschließlich synthetischen Daten. Keine echte Nextcloud nötig.
const {chromium}=require('playwright')
const {server,seed}=require('./browser-fixture.cjs')
const fs=require('node:fs'),path=require('node:path')
const out=path.resolve(process.argv[2]||'design-report')
const views={heute:'#tdgo',training:'.trainingHero',board:'#board',spielen:'#spielbox',held:'#hjAtlas .actor',stationen:'#hjJournal',minibrett:'#mgOpponent [data-mgo][aria-pressed=true]',trainer:'#tvgrid'}
const failures=[], gallery=[]
async function capture(browser,width,height,theme){
 const now=new Date('2026-03-10T12:00:00Z'),today=Math.floor(now.getTime()/86400000)
 const trainDays={}
 for(let i=0;i<365;i++)if(i<8||i%11<5)trainDays[today-i]=1+(i%4)
 seed({state:{lm:{},endg:{}},hero:{trainDays,mg:{bauern:{w:1,st:2}},xp:100,done:{dorf1:1,dorf2:2,dorf3:3,dorf4:4,bru1:5,bru2:6},pro:true,stgV:1,stg:6}})
 const page=await browser.newPage({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE',timezoneId:'Europe/Berlin'})
 page.setDefaultTimeout(7000)
 page.on('pageerror',e=>failures.push([width,theme,e.stack||e.message]))
 await page.clock.setFixedTime(now)
 await page.addInitScript(()=>{
  for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:'de',view:'heute','journey-motion':'0'}))
   localStorage.setItem('ot-'+k,v)
 })
 await page.goto('http://127.0.0.1:'+server.address().port+'/frame')
 await page.locator('#tdgo').waitFor()
 for(const [tab,ready] of Object.entries(views)){
  const file=tab+'-'+width+'-'+theme+'.jpg'
  try{
   if(tab==='training')await page.locator('#tdgo').click()
   else if(tab==='board')await page.locator('#free-auto').click()
   else if(tab==='stationen')await page.locator('[data-journey=chapters]').click()
   else if(tab==='minibrett'){const t=page.locator('.mgtoggle[aria-expanded=false]');if(await t.count())await t.first().click();await page.locator('[data-mg=bauern]').click()}
   else if(tab!=='heute')await page.locator('#sw [data-v="'+tab+'"]').click()
   await page.locator(ready).waitFor()
   await page.mouse.move(0,0)
   await page.evaluate(async()=>{
    window.scrollTo(0,0)
    await document.fonts.ready
    await Promise.all([...document.images].filter(el=>el.offsetWidth).map(el=>el.decode().catch(()=>{})))
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
   })
   const issues=await page.evaluate(()=>{
    const problems=[]
    if(document.documentElement.scrollWidth>innerWidth+1)problems.push('Seite breiter als Bildschirm')
    const visible=e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden'
    const size=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--tap'))
    const controls='#sw button,.comore,#hjAtlas .stop,.ztopb,.tdrow,#tdgo,#trainingBack,#trainingStart,.trTile,.jrTabs button,.mgcard,.mgtoggle,#mgOpponent .chip,#hjAtlas .pan,#hjAtlas .zoom button,.oswap,.btn.sm,.tgb button'
    for(const el of document.querySelectorAll(controls)){
     if(!visible(el))continue
     const {width:w,height:h}=el.getBoundingClientRect()
     if(w<size-0.1||h<size-0.1)problems.push([el.id||el.className,el.textContent.slice(0,24),w,h])
    }
    if(document.querySelector('#spielbox [data-t=mini],#spielbox [data-mg],#so-mini'))problems.push('Minispiele unter Spielen')
    const journey=document.querySelector('#hview')
    if(visible(journey)){
     const cards=journey.querySelectorAll('.mgreise .mgcard')
     if(cards.length!==5||journey.querySelectorAll('.mgreise').length!==1)problems.push('Stationen fehlen oder sind doppelt')
     if(!journey.querySelector('.mgreise .mgtoggle')?.textContent.trim().endsWith('★ 2 / 15'))problems.push('Sterne falsch gezählt')
     const chapters=Array.from(cards,c=>Number(c.querySelector('.mgmeta').firstChild.textContent.trim().split(' ').pop()))
     if(chapters.some((n,i)=>!n||n<chapters[i-1]))problems.push('Falsche Kapitelreihenfolge')
     const probe=document.createElement('span')
     journey.appendChild(probe)
     function check(el,prop,token){
      probe.style.color='var('+token+')'
      if(!el||getComputedStyle(el)[prop]!==getComputedStyle(probe).color)problems.push([el?.className,prop,token])
     }
     check(journey.querySelector('.mgreise .mgtoggle'),'color','--acc')
     for(const card of cards){
      check(card,'backgroundColor','--card')
      check(card.querySelector('b'),'color','--ink')
      check(card.querySelector('small'),'color','--mute')
      check(card.querySelector('.mgst'),'color','--acc')
      check(card.querySelector('.mgic'),'backgroundColor','--acc-soft')
      if(card.scrollWidth>card.clientWidth+1||!card.querySelector('.mgic svg'))problems.push('Station überläuft oder Symbol fehlt: '+card.dataset.mg)
     }
     probe.remove()
    }
    if(visible(document.querySelector('#mgOpponent'))){
     if(!document.querySelector('#sw [data-v=held].on')||visible(document.querySelector('#spielbox'))||!visible(document.querySelector('#board')))problems.push('Minispiel außerhalb der Reise')
    }
    const chart=document.querySelector('.trainingScroll')
    if(chart&&visible(chart)){
     if(visible(document.querySelector('#board')))problems.push('Brett vor der Übung sichtbar')
     if(!document.querySelector('#sw [data-v="train"].on'))problems.push('Falscher aktiver Reiter')
     if(document.querySelector('.trainingFire strong').textContent!=='8')problems.push('Serie muss acht Tage anzeigen')
     const cells=chart.querySelectorAll('[data-heat]')
     const last=chart.querySelector('[aria-current="date"]')
     if(cells.length!==365||!last||last.getBoundingClientRect().right>chart.getBoundingClientRect().right+1)
      problems.push('Jahreskalender unvollständig oder heutiger Tag nicht sichtbar')
     if(getComputedStyle(cells[1]).backgroundColor===getComputedStyle(last).backgroundColor&&cells[1].dataset.heat!==last.dataset.heat)
      problems.push('Aktivitätsstufen ohne Farbunterschied')
    }
    const groups=new Map()
    for(const el of document.querySelectorAll('button.pri')){
     if(!visible(el))continue
     const group=el.parentElement
     if(groups.has(group))problems.push('Mehrere Hauptaktionen in '+(group.id||group.className))
     groups.set(group,el)
     if(el.classList.contains('tl'))problems.push('Listenaktion hervorgehoben')
    }
    const pan=document.querySelector('#hjAtlas .pan.down'),zoom=document.querySelector('#hjAtlas .zoom')
    if(pan&&zoom&&visible(pan)&&visible(zoom)){
     const a=pan.getBoundingClientRect(),b=zoom.getBoundingClientRect()
     if(a.right>b.left&&a.left<b.right&&a.bottom>b.top&&a.top<b.bottom)problems.push('Kartensteuerung überlappt')
    }
    return problems
   })
   if(issues.length)failures.push([file,issues])
  }catch(e){failures.push([file,e.message])}
  await page.screenshot({path:path.join(out,file),fullPage:true,animations:'disabled',quality:82})
  gallery.push(file)
  if(tab==='minibrett'){
   try{
    await page.locator('#prepb').click()
    await page.locator('#hjJournal').waitFor()
    await page.locator('[data-mg=bauern]').waitFor()
   }catch(e){failures.push([file,e.message])}
  }
 }
 await page.close()
}
;(async()=>{
 fs.mkdirSync(out,{recursive:true})
 let browser
 try{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined})
  for(const [w,h] of [[390,844],[768,1024],[1280,900]])
   for(const theme of ['light','dark'])await capture(browser,w,h,theme)
 }finally{
  if(browser)await browser.close()
  await new Promise(resolve=>server.close(resolve))
  fs.writeFileSync(path.join(out,'index.html'),'<!doctype html><meta charset="utf-8"><title>Schachtrainer – Designprüfung</title><style>body{font:16px system-ui;margin:2em}section{display:grid;grid-template-columns:1fr 1fr;gap:1em}img{width:100%}figure{margin:0}</style>'+
   Object.keys(views).map(tab=>'<h2>'+tab+'</h2><section>'+gallery.filter(f=>f.startsWith(tab+'-')).map(f=>'<figure><figcaption>'+f+'</figcaption><a href="'+f+'"><img src="'+f+'"></a></figure>').join('')+'</section>').join(''))
  fs.writeFileSync(path.join(out,'errors.json'),JSON.stringify(failures,null,2))
 }
 if(failures.length)throw Error(JSON.stringify(failures))
 console.log(gallery.length+' Ansichten geprüft.')
})().catch(e=>{console.error(e);process.exitCode=1})
