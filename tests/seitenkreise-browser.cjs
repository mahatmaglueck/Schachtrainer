/* Eröffnungen, Gegnervorbereitung, Endspiele und Nachspielen: Was die Seite anbietet, steckt in den runden Knöpfen. Unter dem Brett steht kein Menü mehr. */
const assert=require('node:assert/strict'),path=require('node:path')
const {los,tippe,server,seed}=require('./browser-fixture.cjs')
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
  await p.addInitScript(l=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus','coach-on':'1'}))localStorage.setItem('ot-'+k,v)},lang)
  await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(de?'':'?lang='+lang));await p.locator('#tdLos').waitFor();await p.waitForFunction(()=>HJ.synced)
  // Eröffnungen
  await p.evaluate(()=>{tvGo('open');setMode('learn')})
  // Zu sehen sind der Umschalter mit Wörtern, der goldene Knopf und „Mehr“. Alles andere ist eine Zeile im Menü.
  const offen=()=>p.evaluate(()=>[...document.querySelectorAll('#spKreise button')].filter(b=>b.checkVisibility()).map(b=>b.dataset.kr||b.id||'mehr'));assert.deepEqual(await offen(),['selbst','erklaert','weiter','mehr'],'Leiste'+at)
  assert.deepEqual(await namen(),['selbst','erklaert','rep','pfeile','pgn','weiter']);await leer('eroeffnung')
  assert.equal(await kr('selbst').getAttribute('aria-pressed'),'false');await kr('selbst').click();assert.equal(await p.evaluate(()=>mode),'drill');assert.equal(await kr('selbst').getAttribute('aria-pressed'),'true')
  assert.deepEqual(await namen(),['selbst','erklaert','farbe','rep','pfeile','pgn','weiter']);if(de)assert.equal(await kr('farbe').getAttribute('title'),'Deine Farbe: Weiß');await tippe(kr('farbe'));assert.equal(await p.evaluate(()=>side),'b');if(de)assert.equal(await kr('farbe').getAttribute('title'),'Deine Farbe: Schwarz');await leer('eroeffnungSelbst')
  await kr('selbst').click();assert.equal(await p.evaluate(()=>mode),'learn')
  // Eröffnungen: derselbe Ort wie in „Trainieren“. Zurück steht das Brett wieder da, der Fokus auf dem Kreis
  await tippe(kr('rep'));await p.locator('#lwW .lwList>li').first().waitFor();assert.deepEqual(await p.evaluate(()=>[document.querySelectorAll('#lwW .lwList>li').length,REP.findIndex(r=>r.line===line)===[...document.querySelectorAll('#lwW details')].findIndex(d=>d.open)]),[4,true],'Die Eröffnung am Brett steht schon offen'+at)
  await p.keyboard.press('Escape');await p.locator('#board').waitFor();assert.equal(await p.evaluate(()=>document.activeElement.hasAttribute('data-krmehr')),true,'Fokus zurück'+at)
  await tippe(kr('rep'));await p.locator('#lwKat').click();await p.waitForFunction(()=>view==='man');await feld('katalog').waitFor();assert.equal(await p.locator('#pickbody').isVisible(),true,'Der Katalog öffnet sich von selbst'+at);assert.ok(await feld('katalog').locator('.notex').isVisible(),'Angaben zu den Daten bleiben erreichbar'+at);await tippe(kr('katalog'));assert.equal(await p.locator('#pickbody').isVisible(),false);await leer('individuell')
  await p.evaluate(()=>setView('auto'))
  // Den Pfeilen sieht man an, ob sie an sind, auch wenn auf dem Brett gerade keine stehen. In der Prüfung zeigt das Brett nie welche, dort fehlt der Knopf.
  await p.evaluate(()=>setMode('learn'));const pf=()=>p.evaluate(()=>{const b=document.querySelector('#spKreise [data-kr=pfeile]');return[b.ariaPressed,kmZeile(b,0).includes('</svg></button>'),b.title]});assert.equal(await p.evaluate(()=>ply),0)
  const an=await pf();await tippe(kr('pfeile'));await p.mouse.move(2,2);const aus=await pf();assert.deepEqual([an[0],aus[0],an[2]===aus[2]],['true','false',true]);assert.notEqual(an[1],aus[1],'Man sieht, ob die Pfeile an sind'+at);await tippe(kr('pfeile'))
  for(const [stage,da] of [['see',true],['guide',true],['recall',false]]){await p.evaluate(stage=>olStart({rep:0,count:3,stage}),stage);assert.deepEqual([(await namen()).includes('pfeile'),(await namen()).includes('pgn')],[da,da],stage+at)}
  // Ziehen ⇄ Erklären: genau einer ist an, jeder Tipp darauf wechselt, auch der dazwischen. In der Lektion geht es in dieselbe Stufe zurück.
  const sch=()=>p.evaluate(()=>[olActive()?.stage||'frei',mode,...['selbst','erklaert'].map(k=>document.querySelector(`#spKreise [data-kr=${k}]`).ariaPressed)].join())
  for(const [stage,hin] of [['guide','guide'],['recall','recall'],['see','guide']]){await p.evaluate(stage=>olStart({rep:0,count:3,stage}),stage);const a='see,learn,false,true',b=hin+',drill,true,false',folge=stage==='see'?[a,b,a,b]:[b,a,b,a],ist=[await sch()]
   for(const wo of ['[data-kr=selbst]','.krPaar','[data-kr=erklaert]']){await p.locator('#spKreise '+wo).click();ist.push(await sch())}assert.deepEqual(ist,folge,stage+at)}
  await p.evaluate(()=>{OTRAIN=null;setMode('learn')});assert.equal(await sch(),'frei,learn,false,true');await kr('erklaert').click();assert.equal(await sch(),'frei,drill,true,false');await kr('erklaert').click();assert.equal(await sch(),'frei,learn,false,true')
  // Der Umschalter springt beim Umschalten nicht. Mit genug Platz steht er in der Mitte der Reihe, und nichts überdeckt ihn.
  const paar=()=>p.evaluate(()=>{const r=e=>e.getBoundingClientRect(),v=r(document.querySelector('.krPaar')),z=r(document.querySelector('#spKreise')),u=[...document.querySelectorAll('#spKreise button')].filter(b=>!b.closest('.krPaar')&&b.getClientRects().length).map(r);return{ort:[Math.round(v.left),Math.round(v.top),Math.round(v.width)],mitte:Math.abs(v.left+v.width/2-z.left-z.width/2),frei:u.every(b=>b.right<=v.left+.5||b.left>=v.right-.5),drin:u.every(b=>b.right<=z.right+.5)}})
  for(const wie of ['frei','guide','recall']){await p.evaluate(w=>{if(w==='frei'){OTRAIN=null;setMode('drill')}else olStart({rep:0,count:3,stage:w})},wie);await p.waitForTimeout(80);const x=await paar();await p.evaluate(()=>ksWechsel());await p.waitForTimeout(80);const y=await paar();await p.evaluate(()=>ksWechsel())
   assert.deepEqual(y.ort,x.ort,'Umschalter bleibt stehen: '+wie+at);for(const z of [x,y]){assert.deepEqual([z.frei,z.drin],[true,true],wie+at);if(width>=390&&de)assert.ok(z.mitte<=1.5,'mittig: '+wie+at+' '+z.mitte)}}
  await p.evaluate(()=>{OTRAIN=null;setMode('learn')})
  // Zwei Aufgaben, zwei Zeichen
  assert.equal(await p.evaluate(()=>new Set([...document.querySelectorAll('#spKreise [data-kr] .ic,#restart .ic,#undo .ic')].map(e=>e.innerHTML)).size===document.querySelectorAll('#spKreise [data-kr] .ic,#restart .ic,#undo .ic').length),true,'Kein Zeichen steht für zweierlei'+at)
  // Der goldene Knopf startet die Lektion. Darin gibt es ihn und die Farbe nicht
  await los(kr('weiter'));assert.equal(await p.evaluate(()=>!!olActive()),true);assert.ok(!(await namen()).some(k=>['weiter','farbe'].includes(k)));await leer('lektion')
  // Gegner vorbereiten
  await p.evaluate(()=>setView('gegner'));await p.waitForFunction(()=>PR.data);assert.deepEqual(await namen(),['profil','wahl','spiel','ueben']);await leer('gegner')
  assert.equal(await p.locator('#otext [data-cta]').count(),0);await (await kr('ueben').evaluate(b=>b.matches('.pri'))?los:tippe)(kr('ueben'));await feld('ueben').locator('[data-t="quiz:w"]').click();assert.deepEqual(await p.evaluate(()=>[PR.mode,PR.q.col,!BD.open]),['quiz','w',true]);assert.ok((await namen()).includes('erkunden'));await leer('gegnerUeben')
  await tippe(kr('erkunden'));assert.equal(await p.evaluate(()=>PR.mode),'explore');await p.evaluate(()=>prepPush('e2e4'));assert.equal((await namen()).at(-1),'abhier');await leer('gegnerZug');await los(kr('abhier'));await p.waitForFunction(()=>view==='spiel'&&mode==='play');await p.evaluate(()=>setView('gegner'));await p.waitForFunction(()=>PR.data)
  await tippe(kr('co'));await p.waitForFunction(()=>KS.L.some(x=>x.k==='frage'));await leer('gegnerOhneTrainer');await p.evaluate(()=>{CO.on=true;setView('gegner')});await p.waitForFunction(()=>PR.data)
  await tippe(kr('wahl'));await p.locator('#spsetup [data-spc]').first().waitFor();await p.keyboard.press('Escape');await p.locator('#spsetup').waitFor({state:'hidden'});await tippe(kr('wahl'));await p.locator('#spsetup [data-spc=lotte]').click();await p.waitForFunction(()=>view==='gegner'&&PR.data&&PR.c.id==='lotte'&&!SEITEN.stack.length);await tippe(kr('profil'));await p.locator('#cpw').waitFor()
  // Endspiele: Die Liste der Stellungen ist die Auswahl selbst
  await p.evaluate(()=>tvGo('end'));assert.deepEqual(await namen(),['weg','liste']);await leer('endspiel');await tippe(kr('liste'));await feld('liste').locator('[data-i="2"]').click();assert.deepEqual(await p.evaluate(()=>[EG.i,!BD.open]),[2,true],'Stellung gewählt'+at);await tippe(kr('weg'));assert.equal(await feld('weg').locator('li').count(),3);await p.evaluate(()=>tvGo('tac'));assert.deepEqual([await p.locator('#bdTool').isVisible(),await namen()],[false,[]],'Andere Seite, nichts bleibt zurück'+at)
  // Partie nachspielen
  await p.evaluate(async()=>{goTab('spielen');await gmPlay({san:['e4','e5','Nf3'],white:'Anna',black:'Ben',result:'1-0',date:'2024',event:'Test'},{side:'w',label:'Profil',back:()=>goTab('trainer')})});await p.waitForFunction(()=>GMR.state==='intro');assert.deepEqual(await namen(),['gmNext','gmAi']);await leer('nachspielen')
  assert.deepEqual(errors,[])
 }catch(e){throw Object.assign(e,{message:e.message+at+' '+errors.join('\n')})}finally{await p.close()}
}
