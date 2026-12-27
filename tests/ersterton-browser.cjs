/* Der erste Satz ist zu hören, auch auf iPhone und iPad. Dort darf ein Audio-Element erst dann von selbst sprechen,
   wenn play() einmal direkt in touchend oder click lief. pointerup zählt nicht. Der Test stellt diese Regel nach. */
const assert=require('node:assert/strict'),path=require('node:path')
const {alleUebungen,server,seed}=require('./browser-fixture.cjs')
function ios(){
 const echt=HTMLMediaElement.prototype.play,L=window.__laut=[];let tipp=false
 for(const t of ['touchend','click']){addEventListener(t,e=>{if(e.isTrusted){tipp=true;setTimeout(()=>{tipp=false})}},true);addEventListener(t,()=>{tipp=false})}
 HTMLMediaElement.prototype.play=function(){if(tipp)this.__frei=true;const id=(/([^/]+)\.mp3/.exec(this.src)||[])[1]
  if(!this.muted&&!this.__frei){L.push('zu früh');return Promise.reject(new DOMException('The request is not allowed by the user agent','NotAllowedError'))}
  if(!this.muted)L.push(id);return echt.call(this)}
}
function stille(){const n=2000,b=Buffer.alloc(44+n,128);b.write('RIFF',0);b.writeUInt32LE(36+n,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(8000,24);b.writeUInt32LE(8000,28);b.writeUInt16LE(1,32);b.writeUInt16LE(8,34);b.write('data',36);b.writeUInt32LE(n,40);return b}
module.exports=async function firstVoice(browser,out){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2,dorf3:3,dorf4:4},pro:1,stgV:1,stg:99,elo:900,eloN:14}})
 await Promise.all([[320,'dark'],[390,'light'],[820,'light']].filter(r=>!process.env.NUR||r[0]===+process.env.NUR).map(async([width,theme])=>{
  const c=await browser.newContext({viewport:{width,height:844},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE',hasTouch:true}),p=await c.newPage(),errors=[],at=' bei '+width
  p.setDefaultTimeout(9000);p.on('pageerror',e=>errors.push(e.stack||e.message))
  try{
   await p.route('**/audio/de/*',r=>r.fulfill({contentType:'audio/wav',body:stille()}));await p.addInitScript(ios)
   await p.addInitScript(()=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:'de',view:'heute',fx:'aus',coach:'erna','coach-on':'1'}))localStorage.setItem('ot-'+k,v)})
   const load=async()=>{await p.goto('http://127.0.0.1:'+server.address().port+'/frame?ui='+encodeURIComponent('{"sound":"0","voices":"1"}'));await p.locator('#tdLos').waitFor();await p.waitForFunction(()=>HJ.synced);assert.equal(await p.evaluate(()=>vlCoachOn()),true)}
   const laut=()=>p.evaluate(()=>__laut.slice())
   // 1 · App öffnen, Lernkarten antippen: Schon die erste Karte spricht, ohne noch eine Berührung.
   await load();await p.evaluate(()=>goTab('train'));await alleUebungen(p);await p.locator('#trAllW [data-td=lpStart]').tap();await p.waitForFunction(()=>Object.keys(VLB.seen).length)
   await p.waitForFunction(()=>__laut.some(x=>x!=='zu früh'),null,{timeout:4000}).catch(()=>{});const L=await laut();assert.ok(L.length&&!L.includes('zu früh'),'Die erste Karte spricht sofort'+at+': '+JSON.stringify(L));if(out)await p.screenshot({path:path.join(out,`ersterton-${width}-${theme}.jpg`),quality:84})
   // 2 · Spricht jemand, bevor du etwas berührt hast, holt die erste Berührung den Satz nach. Genau einmal.
   await load();await p.evaluate(()=>{goTab('spielen');spStart(spOpp('lotte'),'w','off');SP.say=SAY_CHAR.lotte.start[0];draw()});await p.waitForFunction(()=>__laut.includes('zu früh'));assert.deepEqual((await laut()).filter(x=>x!=='zu früh'),[])
   await p.touchscreen.tap(3,3);await p.waitForFunction(()=>__laut.some(x=>x!=='zu früh'));await p.waitForFunction(()=>!VL.say&&!VLB.q.length);const n=(await laut()).length;await p.touchscreen.tap(3,3);await p.waitForTimeout(150);assert.equal((await laut()).length,n,'Nicht noch einmal'+at)
   // 3 · Ist die Partie schon verlassen, kommt nichts mehr nach.
   await load();await p.evaluate(()=>{goTab('spielen');spStart(spOpp('lotte'),'w','off');SP.say=SAY_CHAR.lotte.start[0];draw()});await p.waitForFunction(()=>__laut.includes('zu früh'));await p.evaluate(()=>goTab('heute'));await p.touchscreen.tap(3,3);await p.waitForTimeout(200);assert.deepEqual((await laut()).filter(x=>x!=='zu früh'),[],'Kein verspäteter Satz'+at)
   assert.deepEqual(errors,[])
  }finally{await c.close()}
 }))
 console.log('PASS: Der erste Satz ist zu hören, auch unter den Tonregeln von iPhone und iPad, drei Breiten')
}
