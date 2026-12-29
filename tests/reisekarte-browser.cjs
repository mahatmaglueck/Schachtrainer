/* Reisekarte: kein Knopf, immer gleich klein, die Quest in der Mitte. Nach jedem Verschieben gleitet sie dorthin zurück. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
const FRUEH={dorf1:1,dorf2:2},MITTE={dorf1:1,dorf2:2,dorf3:3,dorf4:4,bru1:5,bru2:6}
module.exports=async function reisekarte(browser,out){
 for(const [width,height,theme,ruhig,done] of [[390,844,'light',false,MITTE],[390,844,'dark',true,FRUEH],[1280,850,'light',false,MITTE],[320,568,'dark',false,FRUEH]]){
  seed({state:{lm:{},endg:{}},hero:{xp:100,done,pro:true,stgV:1,stg:99}})
  const handy=width<700,c=await browser.newContext({viewport:{width,height},colorScheme:theme,reducedMotion:ruhig?'reduce':'no-preference',locale:'de-DE',hasTouch:handy}),p=await c.newPage(),errors=[],at=width+(ruhig?' ruhig':'')
  p.setDefaultTimeout(8000);p.on('pageerror',e=>errors.push(e.stack||e.message))
  const wo=()=>p.evaluate(()=>{const m=document.querySelector('#hjAtlas .mapScroll');return[m.scrollLeft,m.scrollTop]}),weg=([a,b],[x,y])=>Math.hypot(a-x,b-y)
  const mitte=()=>p.evaluate(()=>{const m=document.querySelector('#hjAtlas .mapScroll'),r=m.getBoundingClientRect(),h=document.querySelector('#hjAtlas .stop.hero').getBoundingClientRect()
   const achse=(ist,soll,pos,max)=>Math.abs(ist-soll)<3||ist>soll&&pos>max-2||ist<soll&&pos<2
   return achse(h.left+h.width/2,r.left+r.width/2,m.scrollLeft,m.scrollWidth-m.clientWidth)&&achse(h.top+h.height/2,r.top+r.height/2,m.scrollTop,m.scrollHeight-m.clientHeight)})
  const heim=was=>p.waitForFunction(([x,y])=>{const m=document.querySelector('#hjAtlas .mapScroll');return Math.hypot(m.scrollLeft-x,m.scrollTop-y)<2},start).catch(()=>{throw new Error(was+': Die Karte kommt nicht zurück, '+at)})
  let start
  try{
   await p.addInitScript(()=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:'de',view:'heute'}))localStorage.setItem('ot-'+k,v)})
   await p.goto('http://127.0.0.1:'+server.address().port+'/frame');await p.locator('#tdLos').waitFor()
   await p.evaluate(()=>mehr());await p.evaluate(()=>goTab('held'));await p.locator('#hjAtlas .stop.hero').waitFor();await p.waitForTimeout(250)
   assert.equal(await p.locator('#hjAtlas button:not(.stop)').count(),0,'Kein Knopf auf der Karte '+at)
   assert.equal(await mitte(),true,'Die Quest steht beim Öffnen in der Mitte '+at)
   const gross=await p.locator('#hjAtlas .mapScroll').boundingBox();assert.ok(gross.height<=height*.6,'Klein '+at+': '+gross.height)
   if(out)await p.locator('#hjAtlas').screenshot({path:path.join(out,`reisekarte-${theme}-${width}.png`)})
   start=await wo();const x=gross.x+gross.width/2,y=gross.y+gross.height*.3,zug=start[0]>60?90:-90
   // Maus: folgt der Hand, bleibt beim Halten stehen und kommt nach dem Loslassen zurück
   await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+zug,y+10,{steps:6});await p.waitForTimeout(400);const fern=await wo();assert.ok(weg(fern,start)>50,'Maus verschiebt '+at)
   await p.mouse.up();if(!ruhig){const kurz=await wo();assert.ok(weg(kurz,start)>5,'Gleitet, springt nicht '+at)}await heim('Maus');assert.equal(await p.evaluate(()=>HJ.open),null,'Ziehen öffnet nichts '+at)
   // Auch wer mitten auf dem Helden ansetzt, verschiebt die Karte und öffnet nichts
   {const h=await p.locator('#hjAtlas .stop.hero').boundingBox(),hx=h.x+h.width/2,hy=h.y+h.height/2;await p.mouse.move(hx,hy);await p.mouse.down();await p.mouse.move(hx+zug,hy,{steps:6});assert.ok(weg(await wo(),start)>50,'Am Helden gezogen '+at);await p.mouse.up();assert.equal(await p.evaluate(()=>HJ.open),null,'Ziehen am Helden öffnet nichts '+at);await heim('Am Helden')}
   // Wer die Karte im Gleiten wieder anfasst, hält sie
   await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+zug,y,{steps:4});await p.mouse.up();await p.mouse.down();const halt=await wo();await p.waitForTimeout(250);assert.ok(weg(await wo(),halt)<2,'Angefasst steht sie still '+at);await p.mouse.up();await heim('Nach dem Festhalten')
   // Mausrad und Tastatur
   await p.mouse.move(x,y);await p.mouse.wheel(start[0]>60?-80:80,0);await p.waitForFunction(x=>Math.abs(document.querySelector('#hjAtlas .mapScroll').scrollLeft-x)>10,start[0]);await heim('Mausrad')
   await p.locator('#hjAtlas .mapScroll').focus();await p.evaluate(()=>{window.__sc=[];const m=document.querySelector('#hjAtlas .mapScroll');document.addEventListener('keydown',()=>{window.__key=performance.now()},{capture:true,once:true});m.addEventListener('scroll',()=>window.__sc.push([performance.now(),m.scrollLeft]))});await p.keyboard.press(start[0]>60?'ArrowLeft':'ArrowRight');await heim('Tastatur')
   // In der Seite gemessen, damit ein langsamer Rechner nichts verfälscht: weit weg, und frühestens nach einer guten halben Sekunde zurück
   {const [weit,pause]=await p.evaluate(x=>{const l=window.__sc,m=Math.max(...l.map(e=>Math.abs(e[1]-x))),z=l.find(e=>e[0]>l.find(f=>Math.abs(f[1]-x)===m)[0]&&Math.abs(e[1]-x)<m-1);return[m,z[0]-window.__key]},start[0]);assert.ok(weit>10&&pause>=600,'Pfeiltaste, Zeit zum Umsehen '+at+': '+weit+' '+pause)}
   // Finger: Die Karte wartet, solange er liegt, und rollt danach aus
   if(handy){
    const cdp=await c.newCDPSession(p),t=(type,dx)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:x+dx,y}]})
    await t('touchStart',0);for(let i=1;i<=6;i++)await t('touchMove',zug*i/6);await p.waitForTimeout(500);assert.ok(weg(await wo(),start)>30,'Finger verschiebt und hält '+at);await t('touchEnd');await heim('Finger')
   }
   // Mit der Tastatur auf einem Ort: Er bleibt sichtbar, auch wenn die Karte danach zur Ruhe kommt
   await p.locator('#hjAtlas .mapScroll').focus();for(let i=0;i<await p.locator('#hjAtlas .stop').count();i++){await p.keyboard.press('Tab');await p.waitForTimeout(750);assert.equal(await p.evaluate(()=>{const m=document.querySelector('#hjAtlas .mapScroll').getBoundingClientRect(),b=document.activeElement,r=b.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;return b.matches('.stop')&&x>=m.left&&x<=m.right&&y>=m.top&&y<=m.bottom||[b.className,b.dataset.a,x,y,m.left,m.right,m.top,m.bottom].join()}),true,'Ort mit Fokus im Bild '+at)}
   await p.evaluate(()=>document.activeElement.blur());await heim('Ohne Fokus')
   // Ein verschlossener Ort sagt warum, und die Karte bleibt bei der Quest
   await p.locator('#hjAtlas .stop.locked').first().evaluate(b=>b.click());assert.ok((await p.locator('#hjAtlas .mapSay').innerText()).includes(await p.evaluate(()=>HJT('locked'))));await p.evaluate(()=>document.activeElement.blur());await heim('Verschlossen')
   // Gedreht oder verbreitert: wieder in der Mitte, auf keiner Breite ein Knopf
   await p.setViewportSize({width:height,height:width});await p.waitForTimeout(400);assert.equal(await mitte(),true,'Gedreht in der Mitte '+at);await p.setViewportSize({width,height});await p.waitForTimeout(400);assert.equal(await mitte(),true)
   // Mittendrin weg: kein Fehler, wenn die Karte im Gleiten verschwindet
   await p.evaluate(()=>{document.querySelector('#hjAtlas .mapScroll').scrollLeft+=60;goTab('heute')});await p.waitForTimeout(500)
   assert.deepEqual(errors,[],at)
  }catch(e){e.message+=' '+at+' '+JSON.stringify(errors);throw e}finally{await c.close()}
 }
}
