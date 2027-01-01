/* Zwei offene Teile einer Geschichte: Jedes Bild bleibt nur bei seinem eigenen Text stehen, nie liegen zwei übereinander.
   Beim Öffnen des ersten Teils bleibt das Bild des Kapitels gleich groß an seiner Stelle. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
module.exports=async function szenenbild(browser,out){
 seed({state:{lm:{},endg:{}},hero:{pro:true,stgV:1,stg:99,xp:900,done:{dorf1:1}}})
 await Promise.all([[320,640,'dark'],[390,844,'light'],[820,1180,'light'],[1280,900,'dark']].map(r=>one(browser,out,...r)))
 console.log('PASS: Bilder in der Geschichte: eins nach dem anderen, gleich groß beim Öffnen, vier Breiten')
}
async function one(browser,out,width,height,colorScheme){
 const p=await browser.newPage({viewport:{width,height},colorScheme,reducedMotion:'reduce',locale:'de-DE'}),errors=[],at=' bei '+width
 p.setDefaultTimeout(9000);p.on('pageerror',e=>errors.push(e.stack||e.message))
 const mass=()=>p.evaluate(()=>[...document.querySelectorAll('#hview .mitB')].map(e=>{const r=e.firstElementChild.getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height,u:e.getBoundingClientRect().bottom}}))
 const shot=n=>out&&p.screenshot({path:path.join(out,`szenenbild-${n}-${width}-${colorScheme}.jpg`),type:'jpeg',quality:84})
 try{
  await p.addInitScript(()=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:'de',view:'held',fx:'aus',coach:'gustav','coach-on':'1'}))localStorage.setItem('ot-'+k,v)})
  await p.goto('http://127.0.0.1:'+server.address().port+'/frame');await p.waitForFunction(()=>typeof vlBind==='function'&&!!HJ.s.done.dorf1)
  await p.evaluate(()=>{goTab('held');HJ.open='dorf';hjRender()});await p.locator('.hjsc.cur').waitFor()
  const vorher=await mass();assert.equal(vorher.length,2);await p.locator('[data-hjread=dorf1]').click();await p.locator('[data-vl="dorf1-1"]').waitFor()
  const offen=await mass();assert.equal(offen.length,2);assert.deepEqual(offen[0],vorher[0],'Das Bild springt nicht'+at);await shot('offen')
  // Einmal ganz nach unten: Nirgends liegen zwei Bilder übereinander, und jeder Teil hat sein Bild über sich stehen.
  const steht=[0,0];let ganz=false
  for(let y=0;!ganz;y+=60){
   ganz=await p.evaluate(y=>{scrollTo(0,y);return scrollY+innerHeight>=document.documentElement.scrollHeight-1},y)
   const [a,b]=await mass();assert.ok(a.u<=b.y+1,`Übereinander bei ${y}${at}: ${JSON.stringify([a,b])}`)
   for(const [i,r] of [a,b].entries())if(r.y>=0&&r.y<=9)steht[i]++
  }
  assert.ok(steht[0]>2&&steht[1]>2,'Beide bleiben bei ihrem Text stehen'+at+': '+steht)
  await p.evaluate(()=>{const e=document.querySelector('.hjsc.cur [data-vl="dorf2-3"]');scrollBy(0,e.getBoundingClientRect().top-innerHeight/2)});await shot('zweiter')
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);assert.deepEqual(errors,[])
 }finally{await p.close()}
}
