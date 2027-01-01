/* Stimme am Brett (#354): Unter „Mehr“ geht sie aus und wieder an, für Trainer, Bot und Gegner. Der Text bleibt, die Einstellung geht an den Server.
   Ein Tipp auf die Sprechblase lässt die Person ihren Satz noch einmal sprechen. Die Töne sind erzeugte Stille. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
function stille(ms){const n=Math.round(8*ms),b=Buffer.alloc(44+n,128);b.write('RIFF',0);b.writeUInt32LE(36+n,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(8000,24);b.writeUInt32LE(8000,28);b.writeUInt16LE(1,32);b.writeUInt16LE(8,34);b.write('data',36);b.writeUInt32LE(n,40);return b}
module.exports=async function stimmeschalter(browser,out){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2,dorf3:3,dorf4:4},pro:1,stgV:1,stg:99,elo:900,eloN:14}})
 await Promise.all([[320,640,'dark'],[390,844,'light'],[1280,800,'light']].map(async([width,height,theme])=>{
  const p=await browser.newPage({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE'}),errors=[],gehoert=[],ui=[],at=' bei '+width,len={ms:200}
  p.setDefaultTimeout(12000);p.on('pageerror',e=>errors.push(e.stack||e.message))
  await p.route('**/audio/de/*',r=>{if(r.request().resourceType()==='media')gehoert.push(new URL(r.request().url()).pathname.split('/').pop().replace('.mp3',''));return r.fulfill({contentType:'audio/wav',body:stille(len.ms)})})
  await p.route('**/api/ui',r=>{ui.push(r.request().postDataJSON());return r.fulfill({json:{}})})
  try{
   await p.addInitScript(()=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:'de',view:'heute',fx:'aus',coach:'erna','coach-on':'1'}))localStorage.setItem('ot-'+k,v)})
   await p.goto('http://127.0.0.1:'+server.address().port+'/frame?lang=de&ui='+encodeURIComponent(JSON.stringify({sound:'0',voices:'1'})));await p.waitForFunction(()=>HJ.synced&&MEHR.da)
   // Jeder gesuchte Satz gilt als aufgenommen, damit der Test nicht von den Aufnahmen abhängt
   await p.evaluate(()=>{for(const w of ['erna','gustav'])VL_FILES[w+'-pr1']='abc';const f0=vlFind;vlFind=(w,t,m)=>window.__ohne===w?[]:t?[w+'-satz']:f0(w,t,m)});await p.mouse.click(2,2)
   const T=(k,o)=>p.evaluate(([k,o])=>T(k,o),[k,o]),ruhe=()=>p.waitForFunction(()=>!VL.say&&!VLB.q.length),bild=n=>out&&p.screenshot({path:path.join(out,`stimmeschalter-${n}-${width}-${theme}.jpg`),quality:86}),
    zeile=async(row,wort)=>{await p.locator(row+' [data-krmehr]').click();const z=p.locator('#krMenue [data-km]',{hasText:wort});await z.waitFor();return z}
   await p.evaluate(()=>{ls.set('ot-spsave','');goTab('spielen');spStart(spOpp('lotte'),'w','off');SP.say=SAY_CHAR.lotte.start[0];draw()});await p.waitForFunction(()=>VLB.seen.foe);await ruhe()
   // 1 · Aus: hört sofort auf, der Text bleibt, neue Sätze von Gegner und Trainer kommen nur als Text
   len.ms=4000;gehoert.length=0;await p.evaluate(()=>{SP.say='Mampf!';draw()});await p.waitForFunction(()=>VL.say);let z=await zeile('#spKreise',await T('vl.aus'));assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'Breite'+at);await bild('menue');await z.click()
   assert.deepEqual(await p.evaluate(()=>[VL.say,VLB.q.length,VL.au.paused]),[null,0,true],'Hört sofort auf'+at);assert.deepEqual(ui,[{voices:'0'}]);len.ms=200;gehoert.length=0
   await p.evaluate(()=>{SP.say='Noch ein Keks?';draw();coSay('Was droht dir?')});await p.waitForFunction(()=>VLB.seen.foe?.includes('Keks')&&VLB.seen.coach?.includes('droht'));await p.waitForTimeout(250);assert.deepEqual(gehoert,[],'Es bleibt still'+at);assert.ok((await p.locator('#otext .obub p').first().innerText()).includes('Noch ein Keks?'))
   // 2 · Ein Tipp auf die Blase spricht trotzdem, genau diese Person. Pfeil und ✕ behalten ihre Aufgabe.
   const tipp=async(sel,wer)=>{gehoert.length=0;await p.locator(sel).first().click();await p.waitForFunction(()=>VL.say);assert.equal(await p.evaluate(()=>VL.say),wer+'-satz');await ruhe();assert.deepEqual([...new Set(gehoert)],[wer+'-satz'])}
   await tipp('#otext .obub p','lotte');await tipp('#cotext','erna');await tipp('#otext .obub p','lotte')
   gehoert.length=0;await p.evaluate(()=>{window.__ohne='lotte'});await p.locator('#otext .obub p').first().click();await p.waitForTimeout(150);assert.deepEqual(gehoert,[],'Ohne Aufnahme bleibt es beim Text');await p.evaluate(()=>{window.__ohne=''})
   await p.locator('#otext .obub .sayx').first().click();await p.waitForTimeout(150);assert.deepEqual(gehoert,[],'Das ✕ schließt nur'+at)
   // 3 · Wieder an: Der nächste Satz ist zu hören, und die Seite merkt es sich
   z=await zeile('#spKreise',await T('vl.an'));await bild('menue-an');await z.click();assert.deepEqual(ui.at(-1),{voices:'1'});await p.evaluate(()=>{SP.say='Schach, glaub ich.';draw()});await p.waitForFunction(()=>VL.say);await ruhe();assert.ok(gehoert.includes('lotte-satz'))
   // 4 · Bei jedem Bot steht die Zeile da, bei der Aufgabe, im Minispiel und am Analysebrett auch. In der Partie gegen Menschen spricht niemand.
   const hat=row=>p.evaluate(r=>!!document.querySelector(r+' [data-kr=stimme]'),row)
   for(const id of ['ben','mira','kai','vera']){await p.evaluate(id=>{ls.set('ot-spsave','');spStart(spOpp(id),'w','off');draw()},id);assert.equal(await hat('#spKreise'),true,id+at)}
   await p.evaluate(()=>soPlay({id:null,fen:'4k3/8/8/8/8/2n5/8/R3K2R b KQ - 0 1',moves:'c3e4 e1g1',rating:900,themes:'fork short',themes_de:[],review:1}));await p.waitForFunction(()=>TC.state==='try'&&!TC.busy);assert.equal(await hat('#spKreise'),true,'Taktik'+at);await p.evaluate(()=>tacA());await p.waitForFunction(()=>VLB.seen.coach?.length>9&&!document.querySelector('#otext [data-typing]'));await ruhe();await tipp('#otext .cobub .cotx>p','erna')
   // Auf der Blase wird gesprochen und nicht geblättert. Ohne Aufnahmen blättert der Tipp wie bisher, am Analysebrett genauso.
   await p.evaluate(()=>{window.__blatt=0;$('bp').disabled=$('bn').disabled=false;for(const id of ['bp','bn'])$(id).addEventListener('click',e=>{__blatt++;e.stopImmediatePropagation()},true)});await tipp('#otext .cobub .cotx>p','erna');assert.equal(await p.evaluate(()=>__blatt),0,'Kein Blättern auf der Blase'+at);await p.evaluate(()=>{window.__a=window.__NC.audio;window.__NC.audio='';$('bp').disabled=$('bn').disabled=false});await p.locator('#otext .cobub .cotx>p').first().click();assert.equal(await p.evaluate(()=>__blatt),1,'Ohne Stimmen blättert es'+at);await p.evaluate(()=>{window.__NC.audio=__a})
   assert.equal(await p.evaluate(()=>{const m=mode;try{mode='match';return stDa()}finally{mode=m}}),'');assert.equal(await p.evaluate(()=>{const a=window.__NC.audio;try{window.__NC.audio='';return stDa()}finally{window.__NC.audio=a}}),'','Ohne Aufnahmen kein Schalter')
   assert.deepEqual(errors,[])
  }catch(e){if(out)await p.screenshot({path:path.join(out,`stimmeschalter-rot-${width}.png`)}).catch(()=>{});throw Object.assign(e,{message:e.message+at+' '+errors.join('\n')})}finally{await p.close()}
 }))
 console.log('PASS: Stimme am Brett aus und an, Tipp auf die Sprechblase spricht noch einmal, drei Breiten')
}
