/* Zu jeder Ursache das passende Training: eine Karte auf „Heute“ mit Grund, echte Stellung, eigene Denkfrage. Danach ruht sie zwei Tage (#269). */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
const UW=['rush','miss','calc','plan','wert','nach','zeit']
module.exports=async function training(browser,out){
 seed({state:{lm:{},endg:{}},hero:{done:{dorf1:1},pro:true,stgV:1,stg:99,elo:1100,eloN:9}})
 await Promise.all([[390,'light','de'],[390,'dark','ru'],[1280,'light','ja']].map(r=>one(browser,out,...r)))
 console.log('PASS: Jede Ursache führt zu ihrem Training, auf „Heute“ steht der Grund')
}
async function one(browser,out,width,colorScheme,lang){
 const p=await browser.newPage({viewport:{width,height:844},colorScheme,reducedMotion:'reduce',locale:'de-DE'}),errors=[],at=lang+' '+width
 p.setDefaultTimeout(12000);p.on('pageerror',e=>errors.push(e.stack||e.message))
 const karte=p.locator('[data-row="ursache"]')
 // n von fünf Partien zeigen die Ursache
 const muster=(c,n)=>p.evaluate(([c,n])=>{TV.data={...TV.data,games:Array.from({length:5},(_,i)=>({id:900+i,my_color:'w',played_at:1790000000-i*9000,summary:{why:{v:1,e:i<n?[{p:8,k:'blun',c}]:[]}}}))};delete HJ.s.ut;utStand=null;ls.set('ot-heute','null');HJ.s.tl=null;goTab('train');goTab('heute')},[c,n])
 try{
  await p.addInitScript(l=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus'}))localStorage.setItem('ot-'+k,v)},lang)
  await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(lang==='de'?'':'?lang='+lang));await p.locator('#tdLos').waitFor();await p.waitForFunction(()=>HJ.synced&&MEHR.da)
  await p.evaluate(()=>{const s=lpLoad();s.minutes=0;s.probe={finished:hjToday(),level:1100};lpStore(s)})
  await muster('miss',2);assert.equal(await karte.count(),0,'Zweimal ist kein Muster '+at)
  const wege=new Set()
  for(const c of UW){
   await muster(c,3);await karte.waitFor();const soll=await p.evaluate(c=>({w:T('uw.'+c),t:T('ut.'+c),g:T('ut.grund',{n:3,m:5}),k:utStand?.cards||[]}),c),text=await karte.innerText()
   for(const x of [soll.t,soll.g])assert.ok(text.includes(x),c+' '+at+': '+x)
   assert.ok(await karte.evaluate(e=>e.getBoundingClientRect().right<=innerWidth&&document.documentElement.scrollWidth<=innerWidth+1),'Passt in die Breite '+at)
   wege.add(soll.k.map(x=>x.id).join()||c)
   if(out&&['miss','zeit'].includes(c))await p.screenshot({path:path.join(out,`ursachentraining-${c}-${lang}-${width}.png`),fullPage:true})
   const los=()=>karte.locator('button').click()
   if(c==='zeit'){
    // Zeitnot: eine Partie mit mehr Bedenkzeit
    await p.evaluate(()=>{CK.tc='5+3'});await los();await p.waitForFunction(()=>mode==='play'&&!!game);assert.equal(await p.evaluate(()=>CK.tc),'10+5')
   }else{
    assert.ok(soll.k.length>=1&&soll.k.every(k=>k.cause===c));await los();await p.waitForFunction(()=>TC.p?.lp&&TC.state==='try'&&!TC.busy);assert.equal(await p.evaluate(()=>TC.p.lp.key),soll.k[0].key,'Bild und Aufgabe '+c)
    // Übersehen: weiter Weg oder Rückwärtszug
    if(c==='miss')assert.ok(await p.evaluate(K=>K.every(k=>utWeit(LP_DECK[k.id].find(r=>r[0]===k.key))),soll.k))
    if(c==='rush')assert.ok(await p.evaluate(()=>tacPrompt().includes(T('think.q2'))&&tacPrompt().includes(T('think.q5'))),'Feste Fragen vor dem Zug')
    if(c==='wert'){
     // Die Runde zu Ende: Die Karte ruht zwei Tage und kommt danach wieder, solange das Muster da ist
     await p.evaluate(()=>{lpFreeRound.solved=lpFreeRound.target-1;TC.done=true;TC.state='ok';tacB()});assert.equal(await p.evaluate(()=>HJ.s.ut?.c),'wert')
     await p.evaluate(()=>goTab('heute'));assert.deepEqual([await karte.locator('button').count(),await karte.locator('.tdOk').count()],[0,1],'Geübt, mit Haken')
     await p.evaluate(()=>{HJ.s.ut.d=hjToday(1);goTab('train');goTab('heute')});assert.equal(await karte.locator('button').count(),0,'Einen Tag Ruhe')
     await p.evaluate(()=>{HJ.s.ut.d=hjToday(2);ls.set('ot-heute','null');HJ.s.tl=null;goTab('train');goTab('heute')});await karte.waitFor()
    }
   }
  }
  assert.equal(wege.size,UW.length,'Jede Ursache hat ihr eigenes Training: '+[...wege].join(' | '))
  assert.deepEqual(errors,[],at)
 }catch(e){throw Object.assign(e,{message:e.message+' ('+at+') '+errors.join('\n')})}finally{await p.close()}
}
