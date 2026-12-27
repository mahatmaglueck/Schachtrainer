/* Der Rundgang zeigt sichtbar, welcher Knopf gerade erklärt wird. Gemessen an echten Bildpunkten, hell und dunkel. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
module.exports=async function tour(browser,out){
 seed({state:{lm:{},endg:{}},hero:{xp:40,trainDays:{[Math.floor(Date.now()/864e5)-1]:1},stgV:1,stg:1}})
 const runs=[[320,568,'dark'],[390,844,'dark'],[390,844,'light'],[1280,800,'dark'],[1280,800,'light']].filter(r=>!process.env.NUR||r[0]===+process.env.NUR)
 await Promise.all(runs.map(r=>one(browser,out,...r)))
 console.log('PASS: Rundgang: Rahmen und Pfeil am erklärten Knopf, hell und dunkel, Handy und Rechner')
}
async function one(browser,out,width,height,theme){
 const p=await browser.newPage({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE'}),errors=[],at=theme+' '+width
 p.setDefaultTimeout(12000);p.on('pageerror',e=>errors.push(e.stack||e.message))
 try{
  await p.addInitScript(()=>{for(const [k,v] of Object.entries({lang:'de',view:'heute',fx:'aus',sound:'0'}))localStorage.setItem('ot-'+k,v)})
  await p.goto('http://127.0.0.1:'+server.address().port+'/frame');await p.locator('#tdLos').waitFor()
  await p.evaluate(()=>{goTab('held');hjProlog(2)})
  for(const tab of ['held','heute','train','spielen','trainer']){
   await p.locator('#hjpspot #hjpn2').waitFor()
   await p.evaluate(()=>Promise.all(document.getAnimations().map(a=>a.finished.catch(()=>{}))))
   const m=await p.evaluate(tab=>{
    const r=e=>{const q=e.getBoundingClientRect();return {l:q.left,t:q.top,r:q.right,b:q.bottom}},tip=document.querySelector('.hjptip'),a=getComputedStyle(tip,'::after')
    const x=r(tip).l+parseFloat(a.left)+parseFloat(a.marginLeft)+parseFloat(a.width)/2
    return {b:r(document.querySelector('#sw [data-v="'+tab+'"]')),h:r(document.querySelector('.hjphole')),tip:r(tip),x,up:tip.classList.contains('up'),txt:document.querySelector('.hjptxt').innerText,w:innerWidth,hh:innerHeight}
   },tab),say=at+' '+tab+' '+JSON.stringify(m)
   // Der Rahmen umschließt genau diesen Knopf und bleibt samt Rand im Bild
   assert.ok(m.h.l>=3&&m.h.t>=3&&m.h.r<=m.w-3&&m.h.b<=m.hh-3,'Rahmen im Bild: '+say)
   assert.ok(Math.abs((m.h.l+m.h.r)/2-(m.b.l+m.b.r)/2)<6&&m.h.r-m.h.l<=m.b.r-m.b.l+13,'Rahmen am Knopf: '+say)
   // Der Pfeil zeigt auf den Knopf, das Fenster verdeckt den Rahmen nicht
   assert.ok(m.x>m.b.l&&m.x<m.b.r,'Pfeil auf den Knopf: '+say)
   assert.ok(m.up?m.tip.b<=m.h.t-3:m.tip.t>=m.h.b+3,'Fenster neben dem Rahmen: '+say)
   assert.ok(m.tip.l>=8&&m.tip.r<=m.w-8&&m.tip.t>=0&&m.tip.b<=m.hh,'Fenster im Bild: '+say)
   // Bildpunkte: Rahmen gegen die abgedunkelte Seite, Knopf gegen seinen Nachbarn
   const png='data:image/png;base64,'+(await p.screenshot({type:'png'})).toString('base64')
   const c=await p.evaluate(async([src,h,w])=>{
    const i=new Image();i.src=src;await i.decode();const k=document.createElement('canvas');k.width=i.width;k.height=i.height;const g=k.getContext('2d');g.drawImage(i,0,0)
    const lum=(x,y)=>{const d=[...g.getImageData(Math.round(x),Math.round(y),1,1).data].slice(0,3).map(v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*d[0]+.7152*d[1]+.0722*d[2]}
    const con=(a,b)=>(Math.max(a,b)+.05)/(Math.min(a,b)+.05),y=(h.t+h.b)/2,far=h.r+60<w?h.r+45:h.l-45
    return {ring:con(lum(h.l-1.5,y),lum(far,h.t+4)),innen:con(lum(h.l+9,h.t+9),lum(far,h.t+4))}
   },[png,m.h,m.w])
   assert.ok(c.ring>=3,'Rahmen hebt sich nicht ab ('+c.ring.toFixed(1)+'): '+at+' '+tab)
   assert.ok(c.innen>=1.4,'Knopf ist nicht aufgehellt ('+c.innen.toFixed(2)+'): '+at+' '+tab)
   if(out&&tab==='train')await p.screenshot({path:path.join(out,`rundgang-${theme}-${width}.jpg`),quality:84})
   await p.locator('#hjpspot #hjpn2').click()
  }
  assert.equal(await p.locator('.hjpOn').count(),0,'Hervorhebung bleibt nach dem Rundgang stehen')
  assert.equal(await p.locator('#hjpspot').count(),0,'Nach dem Profil ist der Rundgang vorbei')
  assert.deepEqual(errors,[],at)
 }finally{await p.close()}
}
