/* Vom ersten Tag an: eigenen Gegner anlegen und Spieler nachbauen unter „Alle Bots › Spezial“, und von „Trainieren“ ohne Suche zu allen Weltmeistern. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
module.exports=async function neulinge(browser,out){
 seed({state:{lm:{},endg:{}},hero:{pro:true,from:'new',stgV:1,stg:0}})
 await Promise.all([[320,568,'ru'],[390,844,'de'],[1280,900,'ja']].map(async([width,height,lang])=>{
  const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'}),errors=[],at=' bei '+lang+' '+width
  p.setDefaultTimeout(12000);p.on('pageerror',e=>errors.push(e.stack||e.message))
  const shot=n=>out&&p.screenshot({path:path.join(out,`neulinge-${n}-${width}.png`)})
  await p.addInitScript(l=>localStorage.setItem('ot-lang',l),lang)
  try{
   await p.goto('http://127.0.0.1:'+server.address().port+'/frame');await p.waitForFunction(()=>MEHR.da&&HJ.synced);assert.equal(await p.evaluate(()=>stgCur()),0,'ein neuer Nutzer'+at)
   // Spezial: beide Wege offen
   await p.evaluate(()=>{goTab('spielen');spSetup();SPV.grp='spezial';spRender()})
   for(const k of ['import','create'])assert.equal(await p.locator(`[data-spbuild=${k}]`).isEnabled(),true,k+at)
   await p.evaluate(()=>{SPV.eng='off';spRender()});assert.equal(await p.locator('[data-spbuild=import] small').textContent(),await p.evaluate(()=>T('sp.engOff')),'fehlende Engine steht dabei'+at)
   await p.locator('[data-spbuild=create]').click();await p.locator('#cedtitle').waitFor({state:'visible'});await p.keyboard.press('Escape')
   // Weltmeister: Kachel, Übersicht, Seite und denselben Weg zurück
   await p.evaluate(()=>{goTab('train');trAll()});const kachel=p.locator('#trPhases [data-td=chp]');await kachel.scrollIntoViewIfNeeded();await kachel.click()
   const L=p.locator('#chpW .tdCard');assert.equal(await L.count(),await p.evaluate(()=>WC_ALL.length));assert.equal(await L.count(),23)
   const maße=await L.evaluateAll(a=>a.map(b=>{const r=b.getBoundingClientRect();return[Math.round(r.width),Math.round(r.height)]+''}));assert.equal(new Set(maße).size,1,'alle Kacheln gleich groß'+at+' '+[...new Set(maße)])
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,'nicht zu breit'+at);await shot('weltmeister')
   for(const id of ['steinitz','sindarov']){
    await p.locator(`#chpW [data-td=chp-${id}]`).click();await p.locator('#cpw .cpname').waitFor();assert.equal(await p.locator('#cpw .cpname').innerText(),await p.evaluate(i=>WC_ALL.find(c=>c.id===i).n,id))
    await p.evaluate(()=>$('cpw').__close());await p.waitForFunction(id=>!document.querySelector('#cpw:not(.hide)')&&document.activeElement?.dataset.td==='chp-'+id,id)
   }
   await p.evaluate(()=>$('chpW').__close());assert.equal(await p.evaluate(()=>view),'training');await kachel.scrollIntoViewIfNeeded();await shot('trainieren')
   assert.deepEqual(errors,[],at)
  }finally{await p.close()}
 }))
 console.log('PASS: Eigene Gegner und Weltmeister sind vom ersten Tag an da')
}
