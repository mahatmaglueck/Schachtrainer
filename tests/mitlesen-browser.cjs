/* Mitlesen in den Geschichten: Das Titelbild bleibt stehen, der Text gleitet langsam dahinter weg. Ein Tipp auf einen Absatz liest ab dort vor.
   Anders als die übrigen Tests läuft dieser mit Bewegung. Die Töne sind erzeugte Stille. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
const stille=ms=>{const n=8*ms,b=Buffer.alloc(44+n,128);b.write('RIFF',0);b.writeUInt32LE(36+n,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(8000,24);b.writeUInt32LE(8000,28);b.writeUInt16LE(1,32);b.writeUInt16LE(8,34);b.write('data',36);b.writeUInt32LE(n,40);return b}
module.exports=async function mitlesen(browser,out){
 seed({state:{lm:{},endg:{}},hero:{pro:true,stgV:1,stg:99,xp:900,done:{dorf1:1}}})
 await Promise.all([one(browser,out,390,844,'light'),one(browser,out,320,568,'dark'),one(browser,out,1280,800,'light'),ruhig(browser)])
 console.log('PASS: Mitlesen: Bild bleibt stehen, Text gleitet im Lesetempo, Tipp liest ab dem Absatz, eigenes Scrollen hat Vorrang')
}
async function auf(browser,width,height,colorScheme,reducedMotion,ton=true){
 const p=await browser.newPage({viewport:{width,height},colorScheme,reducedMotion,locale:'de-DE'}),errors=[],gehoert=[];p.setDefaultTimeout(8000);p.on('pageerror',e=>errors.push(e.stack||e.message))
 await p.route('**/audio/de/*',r=>{gehoert.push(new URL(r.request().url()).pathname.split('/').pop().replace('.mp3',''));return r.fulfill({contentType:'audio/wav',body:stille(2500)})})
 await p.addInitScript(()=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:'de',view:'held',fx:'aus','coach-on':'0'}))localStorage.setItem('ot-'+k,v)})
 await p.goto('http://127.0.0.1:'+server.address().port+'/frame');await p.waitForFunction(()=>typeof mlStart==='function'&&!!HJ.s?.done?.dorf1)
 await p.evaluate(ton=>{for(const k of Object.keys(VL_FILES))delete VL_FILES[k];if(ton)for(const id of ['1','2','3','4','5','say'])VL_FILES['dorf2-'+id]='abc';goTab('held');hjStory('dorf')},ton);await p.locator('.hjsc.cur .mitB').waitFor();return{p,errors,gehoert}
}
// Wo das Bild steht, wie weit gescrollt ist, welcher Text gerade unter dem Bild verschwindet
const lage=p=>p.evaluate(()=>{const b=document.querySelector('.hjsc.cur .mitB').getBoundingClientRect(),L=[...document.querySelectorAll('.hjsc.cur .hjp')].map(e=>e.getBoundingClientRect());return{y:scrollY,bild:Math.round(b.top),unten:b.bottom,absatz:L.findIndex(r=>r.bottom>b.bottom+4),oben:L.map(r=>r.top)}})
async function one(browser,out,width,height,theme){
 const at=` bei ${width}`,{p,errors,gehoert}=await auf(browser,width,height,theme,'no-preference')
 try{
  // 1 · Erst steht alles still, dann gleitet der Text so langsam, dass jede Zeile lange genug zu sehen ist
  const a=await lage(p);await p.waitForTimeout(1200);assert.ok(Math.abs((await lage(p)).y-a.y)<1,'Am Anfang ruhig'+at)
  await p.evaluate(()=>{ML.ab=0});await p.waitForTimeout(400);const b=await lage(p);await p.waitForTimeout(2000);const c=await lage(p),tempo=(c.y-b.y)/2;assert.ok(tempo>3&&tempo<24,`Lesetempo ${tempo.toFixed(1)} Pixel je Sekunde`+at)
  // 2 · Weiter unten steht das Bild oben fest, und der Text verschwindet dahinter, auch in den Ecken
  await p.evaluate(()=>{mlHand();document.querySelectorAll('.hjsc.cur .hjp')[1].scrollIntoView({block:'start'})});await p.waitForTimeout(100);const d=await lage(p);assert.equal(d.bild,0,'Bild steht oben'+at);assert.ok(d.absatz>=1&&d.unten<=height*.42,'Unter dem Bild bleibt Platz zum Lesen'+at)
  assert.deepEqual(await p.evaluate(()=>{const b=document.querySelector('.hjsc.cur .mitB'),r=b.getBoundingClientRect();return[[r.left+1,r.top+2],[r.right-1,r.top+2],[r.left+1,r.bottom-1],[r.right-1,r.bottom-1],[r.left+r.width/2,r.top+r.height/2]].map(([x,y])=>!!document.elementFromPoint(x,y)?.closest('.mitB'))}),[true,true,true,true,true],'Kein Text neben dem Bild'+at)
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true)
  // 3 · Selbst gescrollt: still bleibt es stehen
  const e0=await lage(p);await p.evaluate(()=>{mlTipp()});await p.mouse.move(width/2,height*.7);await p.mouse.wheel(0,30);await p.waitForTimeout(300);const e1=await lage(p);await p.waitForTimeout(900);assert.ok(Math.abs((await lage(p)).y-e1.y)<1,'Wer scrollt, übernimmt'+at);assert.equal(await p.evaluate(()=>ML.still),false);void e0
  // 4 · Tipp auf den dritten Absatz: genau der wird vorgelesen, trägt das Zeichen und gleitet unter das Bild. Danach kommt der vierte
  const dritter=p.locator('.hjsc.cur .hjp').nth(2);await dritter.scrollIntoViewIfNeeded();await dritter.click({position:{x:60,y:40}});await p.waitForFunction(()=>VL.id==='dorf2-3'&&VL.au.currentTime>.2);assert.deepEqual(gehoert,['dorf2-3'],'Nichts davor'+at)
  assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('.hjsc.cur .hjp')].map(e=>!!e.querySelector('.vlHier svg')&&e.classList.contains('vlOn'))),[false,false,true,false,false].slice(0,await p.locator('.hjsc.cur .hjp').count()));assert.deepEqual(await p.evaluate(()=>{const b=document.querySelector('.hjsc.cur .mitB .hjscn').getBoundingClientRect(),t=document.querySelector('.hjsc.cur .hjp').getBoundingClientRect(),z=document.querySelector('.vlHier').getBoundingClientRect(),q=document.createRange(),n=document.querySelector('.vlOn').firstChild;q.selectNodeContents(n);return[Math.abs(b.width-t.width)<1.5,[...q.getClientRects()].some(r=>r.right>z.left+1&&r.left<z.right&&r.top+4<z.bottom&&r.bottom>z.top)]}),[true,false],'Bild so breit wie der Text, das Zeichen verdeckt kein Wort'+at);if(out)await p.screenshot({path:path.join(out,`mitlesen-${width}-${theme}.jpg`),quality:86})
  await p.waitForFunction(()=>VL.id==='dorf2-4');const f=await lage(p);assert.ok(f.oben[2]<f.unten,'Der gelesene Absatz ist hinter dem Bild'+at);assert.ok(f.oben[3]<height*.75,'Der nächste steht gut lesbar da'+at);for(let i=0;i<100&&gehoert.length<2;i++)await p.waitForTimeout(50);assert.deepEqual(gehoert.slice(0,2),['dorf2-3','dorf2-4'])
  // 5 · Noch einmal auf denselben Absatz: Pause, und nichts gleitet weiter
  const vierter=p.locator('.hjsc.cur .hjp').nth(3);await vierter.evaluate(e=>e.click());assert.equal(await p.evaluate(()=>VL.au.paused&&VL.id),'dorf2-4');await p.waitForTimeout(150);const g=await lage(p);await p.waitForTimeout(500);assert.ok(Math.abs((await lage(p)).y-g.y)<1,'Pause'+at)
  await vierter.evaluate(e=>e.click());await p.waitForFunction(()=>!VL.au.paused)
  // 6 · Seite verlassen: Ton aus, kein Gleiten auf der nächsten Seite
  await p.evaluate(()=>goTab('train'));await p.waitForFunction(()=>!VL.k&&ML.k==='');const h=await p.evaluate(()=>scrollY);await p.waitForTimeout(400);assert.equal(await p.evaluate(()=>scrollY),h);assert.deepEqual(errors,[])
 }catch(e){throw Object.assign(e,{message:e.message+at+' '+errors.join('\n')})}finally{await p.close()}
}
// Weniger Bewegung im System, und eine Szene ohne Aufnahmen
async function ruhig(browser){
 {const {p,errors}=await auf(browser,390,844,'light','reduce');try{await p.evaluate(()=>{ML.ab=0;mlLos()});const y=(await lage(p)).y;await p.waitForTimeout(700);assert.equal((await lage(p)).y,y,'Ohne Bewegung gleitet nichts');await p.locator('.hjsc.cur .hjp').nth(3).evaluate(e=>e.click());await p.waitForFunction(()=>VL.id==='dorf2-4');const L=await lage(p);assert.ok(L.oben[3]>=L.unten-1,'Der Absatz ist ganz zu sehen');assert.deepEqual(errors,[])}finally{await p.close()}}
 {const {p,errors}=await auf(browser,390,844,'light','no-preference',false);try{assert.equal(await p.locator('.hjsc.cur .vlKann').count(),0);const x=p.locator('.hjsc.cur .hjp').nth(1);await x.evaluate(e=>e.click());assert.equal(await p.evaluate(()=>ML.still),false,'Tipp hält an');await x.evaluate(e=>e.click());const y=(await lage(p)).y;await p.waitForTimeout(1200);assert.ok((await lage(p)).y>y+2,'Tipp lässt weitergleiten');assert.equal(await p.evaluate(()=>VL.k),null);assert.deepEqual(errors,[])}finally{await p.close()}}
}
