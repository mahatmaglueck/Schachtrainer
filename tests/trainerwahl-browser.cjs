/* Den Trainer wechselt man von „Heute“ und vom Profil mit einem Tipp, vom ersten Tag an und in jeder Breite. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
module.exports=async function trainerwahl(browser,out){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2,dorf3:3,dorf4:4,gew1:5},pro:true,stgV:1,stg:99,elo:1000,eloN:12}})
 await Promise.all([[390,'light','de'],[320,'dark','ru'],[768,'light','fr'],[1280,'light','de']].map(async([width,theme,lang])=>{
  const p=await browser.newPage({viewport:{width,height:844},colorScheme:theme,reducedMotion:'reduce'}),errors=[],at=` ${lang} ${width}`
  p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.stack||e.message))
  await p.addInitScript(l=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,coach:'erna','coach-on':'1',view:'heute'}))if(localStorage.getItem('ot-'+k)==null)localStorage.setItem('ot-'+k,v)},lang)
  try{
   await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(lang==='de'?'':'?lang='+lang));await p.waitForFunction(()=>MEHR.da&&HJ.synced&&document.querySelector('#tdLos'))
   const T=k=>p.evaluate(k=>T(k),k),passt=async sel=>{const r=await p.evaluate(sel=>{const e=document.querySelector(sel),b=e.getBoundingClientRect(),k=e.closest('.tdhero,.prHead').getBoundingClientRect(),i=e.querySelector('.coKl').getBoundingClientRect(),auf=[...e.closest('.tdhero,.prHead').querySelectorAll('h2,p,small,.prElo,.prSource,.prPic,#tdStreak,#tdLos')].filter(x=>!x.closest(sel)&&x.checkVisibility()&&x.textContent.trim()).filter(x=>{const g=document.createRange();g.selectNodeContents(x);const r=x.matches('button,.prPic')?x.getBoundingClientRect():g.getBoundingClientRect();return r.left<b.right-1&&r.right>b.left+1&&r.top<b.bottom-1&&r.bottom>b.top+1}).map(x=>x.id||x.className||x.tagName);return{drin:b.left>=k.left&&b.right<=k.right&&b.top>=k.top&&b.bottom<=k.bottom,bild:i.width>=24&&i.width<=32&&getComputedStyle(e.querySelector('.coKl')).backgroundImage!=='none',auf,breit:document.documentElement.scrollWidth<=innerWidth+1}},sel);assert.deepEqual(r,{drin:true,bild:true,auf:[],breit:true},sel+at)}
   const shot=n=>out&&p.screenshot({path:path.join(out,`trainerwahl-${n}-${lang}-${width}.png`)}),waehle=async id=>{await p.locator('#colist').waitFor();await p.locator(`#colist [data-co="${id}"]`).click();await p.locator('#colist').waitFor({state:'hidden'})}
   // Auch wenn nicht die Lernprobe dran ist, steht der Trainer im Kopf
   await p.evaluate(()=>{const s=lpLoad();s.probe={finished:hjToday(),solved:8,top:1000,answers:[]};lpStore(s);tdRender();if(tdProbe(tdPlan().tasks.find(t=>!t.done)))throw Error('noch Lernprobe')});await passt('#tdcoachname');await shot('heute')
   assert.equal(await p.locator('#tdcoachname').count(),1);assert.ok((await p.locator('#tdcoachname').getAttribute('aria-label')).startsWith(await T('co.change')))
   await p.locator('#tdcoachname').click();await waehle('gustav');assert.equal(await p.evaluate(()=>coach().id),'gustav');assert.deepEqual([(await p.locator('#tdcoachname').textContent()).trim()],[await p.evaluate(()=>trRaw(coach().n))],at)
   // Alles geschafft: Der Trainer bleibt wählbar.
   assert.match(await p.evaluate(()=>tdKopfHTML([],null)),/id="tdcoachname"/)
   // Vor der dritten Stufe gibt es keine Sperre mehr.
   assert.equal(await p.evaluate(()=>'#tdcoachname' in STG_EL),false)
   // Im Profil steht der Knopf im Kopf und wechselt Gesicht und Trainer sofort.
   await p.evaluate(()=>goTab('trainer'));await p.locator('#prTrainer').waitFor();await passt('#prTrainer');assert.equal((await p.locator('#prTrainer').innerText()).trim(),await T('co.change'));await shot('profil')
   assert.ok((await p.locator('#prTrainer').boundingBox()).height>=44);const bild=()=>p.locator('#prTrainer .coKl').evaluate(e=>getComputedStyle(e).backgroundImage),vor=await bild()
   await p.locator('#prTrainer').click();await waehle('erna');assert.equal(await p.evaluate(()=>[view,coach().id].join()),'coach,erna');assert.notEqual(await bild(),vor,'Neues Gesicht'+at)
   assert.deepEqual(errors,[],at)
  }finally{await p.close()}
 }))
 console.log('PASS: Trainer wechseln von „Heute“ und vom Profil, vier Breiten')
}
