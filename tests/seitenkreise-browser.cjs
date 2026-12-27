/* Eröffnungen, Gegnervorbereitung, Endspiele und Nachspielen: Was die Seite anbietet, steckt in den runden Knöpfen. Unter dem Brett steht kein Menü mehr. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
module.exports=async function seitenkreise(browser,out){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2,dorf3:3,dorf4:4,bru1:5,bru2:6},pro:true,stgV:1,stg:99,elo:1050,eloN:14}})
 await Promise.all([[390,844,'light','de'],[1280,800,'dark','de'],[320,640,'dark','ru']].map(s=>one(browser,out,...s)))
 console.log('PASS: Vier Seiten ohne Menü unter dem Brett, alles in den runden Knöpfen, zwei Größen am Handy, Rechner und Russisch')
}
async function one(browser,out,width,height,colorScheme,lang){
 const p=await browser.newPage({viewport:{width,height},colorScheme,reducedMotion:'reduce',locale:'de-DE'}),errors=[],de=lang==='de',handy=width<700,at=` bei ${lang} ${width}`
 p.setDefaultTimeout(9000);p.on('pageerror',e=>errors.push(e.stack||e.message))
 const kr=k=>p.locator(`#spKreise [data-kr=${k}]`),feld=k=>p.locator('#ks-'+k),namen=()=>p.evaluate(()=>KS.L.map(x=>x.k))
 // Unter den Kreisen: nichts zum Antippen außer dem, was in einer Sprechblase steht oder die Aufgabe selbst ist
 const leer=async(n,erlaubt='#none')=>{assert.deepEqual(await p.evaluate(erlaubt=>{const y=document.querySelector('#spKreise').getBoundingClientRect().bottom;return[...document.querySelectorAll('main :is(button,summary,select,input,a)')].filter(e=>{const r=e.getBoundingClientRect();return e.checkVisibility({visibilityProperty:true})&&r.width>1&&r.top>=y&&!e.closest('nav,#nav,.cobub,.obub,#bdTool,'+erlaubt)}).map(e=>(e.id||e.textContent).trim().slice(0,40))},erlaubt),[],n+': nichts unter den Kreisen'+at)
  assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('#spKreise button')].filter(e=>e.checkVisibility()).filter(e=>{const r=e.getBoundingClientRect();return Math.min(r.width,r.height)<43.5||!(e.ariaLabel||e.innerText).trim()}).map(e=>e.outerHTML.slice(0,90))),[],n+': groß genug und benannt'+at)
  assert.ok(await p.evaluate(()=>document.querySelectorAll('#spKreise .pri:not(.hide)').length<=1||[...document.querySelectorAll('#spKreise .pri')].filter(e=>e.checkVisibility()).length<=1),n+': höchstens ein goldener Knopf'+at)
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,n+': nicht zu breit'+at);if(out)await p.screenshot({path:path.join(out,`seitenkreise-${n}-${lang}-${width}.png`)})}
 try{
  await p.addInitScript(l=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus','coach-on':'1',kreise:'0'}))localStorage.setItem('ot-'+k,v)},lang)
  await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(de?'':'?lang='+lang));await p.locator('#tdgo').waitFor();await p.waitForFunction(()=>HJ.synced)
  // Eröffnungen
  await p.evaluate(()=>{tvGo('open');setMode('learn')})
  // Bei geschlossenem ⋯ bleibt am Handy nur der goldene Knopf
  if(handy){assert.equal(await kr('rep').isVisible(),false);assert.equal(await kr('weiter').isVisible(),true,'Goldener Knopf bleibt'+at);await p.locator('#nav .krMehr').click()}
  assert.deepEqual(await namen(),['selbst','rep','weiter']);await leer('eroeffnung')
  assert.equal(await kr('selbst').getAttribute('aria-pressed'),'false');await kr('selbst').click();assert.equal(await p.evaluate(()=>mode),'drill');assert.equal(await kr('selbst').getAttribute('aria-pressed'),'true')
  assert.deepEqual(await namen(),['selbst','farbe','rep','weiter']);if(de)assert.equal(await kr('farbe').getAttribute('title'),'Deine Farbe: Weiß');await kr('farbe').click();assert.equal(await p.evaluate(()=>side),'b');if(de)assert.equal(await kr('farbe').getAttribute('title'),'Deine Farbe: Schwarz');await leer('eroeffnungSelbst')
  await kr('selbst').click();assert.equal(await p.evaluate(()=>mode),'learn')
  // Repertoire: öffnen, schließen auf drei Wegen, der Fokus kommt zurück, eine Wahl schließt es
  await kr('rep').click();await feld('rep').waitFor();assert.equal(await kr('rep').getAttribute('aria-expanded'),'true');assert.ok(await feld('rep').locator('.notex').isVisible(),'Angaben zu den Daten bleiben erreichbar'+at);await leer('repertoire')
  await kr('rep').click();assert.equal(await feld('rep').count(),0);await kr('rep').click();await p.keyboard.press('Escape');assert.deepEqual([await feld('rep').count(),await p.evaluate(()=>document.activeElement.dataset.kr)],[0,'rep'],'Fokus zurück'+at)
  await kr('rep').click();await feld('rep').locator('[data-x]').click();assert.equal(await feld('rep').count(),0);assert.equal(await p.evaluate(()=>$('repFeld').parentElement.className),'krHeim')
  await kr('rep').click();await feld('rep').locator('[data-r="2"]').click();assert.deepEqual(await p.evaluate(()=>[line===REP[2].line,!BD.open]),[true,true],'Wahl gilt und schließt'+at)
  await kr('rep').click();await feld('rep').locator('[data-r=custom]').click();await feld('katalog').waitFor();assert.equal(await p.locator('#pickbody').isVisible(),true,'Der Katalog öffnet sich von selbst'+at);await kr('katalog').click();assert.equal(await p.locator('#pickbody').isVisible(),false);await leer('individuell')
  await kr('rep').click();await feld('rep').locator('[data-r="0"]').click()
  // Der goldene Knopf startet die Lektion. Darin gibt es ihn und die Farbe nicht
  await kr('weiter').click();assert.equal(await p.evaluate(()=>!!olActive()),true);assert.ok(!(await namen()).some(k=>['weiter','farbe'].includes(k)));await leer('lektion')
  // Gegner vorbereiten
  await p.evaluate(()=>setView('gegner'));await p.waitForFunction(()=>PR.data);assert.deepEqual(await namen(),['profil','wahl','spiel','ueben']);await leer('gegner')
  assert.equal(await p.locator('#otext [data-cta]').count(),0);await kr('ueben').click();await feld('ueben').locator('[data-t="quiz:w"]').click();assert.deepEqual(await p.evaluate(()=>[PR.mode,PR.q.col,!BD.open]),['quiz','w',true]);assert.ok((await namen()).includes('erkunden'));await leer('gegnerUeben')
  await kr('erkunden').click();assert.equal(await p.evaluate(()=>PR.mode),'explore');await p.evaluate(()=>prepPush('e2e4'));assert.equal((await namen()).at(-1),'abhier');await leer('gegnerZug');await kr('abhier').click();await p.waitForFunction(()=>view==='spiel'&&mode==='play');await p.evaluate(()=>setView('gegner'));await p.waitForFunction(()=>PR.data)
  await kr('co').click();await p.waitForFunction(()=>KS.L.some(x=>x.k==='frage'));await leer('gegnerOhneTrainer');await p.evaluate(()=>{CO.on=true;setView('gegner')});await p.waitForFunction(()=>PR.data)
  await kr('wahl').click();await p.locator('#pkbody').waitFor();await p.keyboard.press('Escape');await p.locator('#pkbody').waitFor({state:'hidden'});await kr('profil').click();await p.locator('#cpw').waitFor()
  // Endspiele: Die Liste der Stellungen ist die Auswahl selbst
  await p.evaluate(()=>tvGo('end'));assert.deepEqual(await namen(),['weg','liste']);await leer('endspiel');await kr('liste').click();await feld('liste').locator('[data-i="2"]').click();assert.deepEqual(await p.evaluate(()=>[EG.i,!BD.open]),[2,true],'Stellung gewählt'+at);await kr('weg').click();assert.equal(await feld('weg').locator('li').count(),3);await p.evaluate(()=>tvGo('tac'));assert.deepEqual([await p.locator('#bdTool').isVisible(),await namen()],[false,[]],'Andere Seite, nichts bleibt zurück'+at)
  // Partie nachspielen
  await p.evaluate(async()=>{goTab('spielen');await gmPlay({san:['e4','e5','Nf3'],white:'Anna',black:'Ben',result:'1-0',date:'2024',event:'Test'},{side:'w',label:'Profil',back:()=>goTab('trainer')})});await p.waitForFunction(()=>GMR.state==='intro');assert.deepEqual(await namen(),['gmNext','gmAi']);await leer('nachspielen')
  assert.deepEqual(errors,[])
 }catch(e){throw Object.assign(e,{message:e.message+at+' '+errors.join('\n')})}finally{await p.close()}
}
