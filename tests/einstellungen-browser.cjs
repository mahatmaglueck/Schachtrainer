/* Protokoll und Einstellungen als Seite mit Rückweg, Meldung zu einer Erklärung als Feld unter dem Brett. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
module.exports=async function settings(browser,out){
 const runs=[[320,568,'light','de'],[390,844,'dark','de'],[768,1024,'light','de'],[1280,800,'light','de'],[320,568,'dark','ru']].filter(r=>!process.env.NUR||r[0]===+process.env.NUR)
 await Promise.all(runs.map(r=>one(browser,out,...r)))
 console.log('PASS: Protokoll, Meldung und Einstellungen ohne Fenster in fünf Größen')
}
async function one(browser,out,width,height,theme,lang){
 seed({state:{lm:{},endg:{}},hero:{xp:1,done:{dorf1:1},pro:true,stgV:1,stg:99}})
 const ctx=await browser.newContext({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE',permissions:['clipboard-read','clipboard-write']}),p=await ctx.newPage(),errors=[],at=lang+' '+width
 p.setDefaultTimeout(10000);p.on('pageerror',e=>errors.push(e.stack||e.message))
 const shot=n=>out&&p.screenshot({path:path.join(out,`einstellungen-${n}-${lang}-${width}-${theme}.jpg`),quality:84})
 const common=(id,extra)=>p.evaluate(([id,extra])=>{
  const out=[],w=document.getElementById(id),nav=$('sw').getBoundingClientRect();if(!w?.getClientRects().length)return['nicht sichtbar']
  if(document.body.classList.contains('modal-on')||document.querySelector('[inert]')||document.querySelector('.cedw:not(.hide)'))out.push('Fenster')
  if(!nav.width)out.push('Navigation fehlt');if(document.documentElement.scrollWidth>innerWidth+1)out.push('Seite zu breit')
  if(/\b(lp|tour|journey|menu)\.[a-z]+\b/.test(w.innerText))out.push('Schlüssel statt Text')
  for(const e of w.querySelectorAll('button,select,textarea,label')){const r=e.getBoundingClientRect();if(r.width&&(r.height<43.5||r.right>innerWidth+1||e.scrollWidth>e.clientWidth+1&&e.tagName==='BUTTON'))out.push('zu klein oder zu breit: '+(e.textContent||e.ariaLabel).slice(0,40)+' '+Math.round(r.height))}
  if(extra==='feld'){const r=w.getBoundingClientRect(),b=$('zboard').getBoundingClientRect();if(!w.closest('#bdTool'))out.push('kein Feld');if(r.top<b.bottom-1&&r.bottom>b.top+1&&r.left<b.right-1&&r.right>b.left+1)out.push('liegt auf dem Brett');if(getComputedStyle(w).position==='fixed')out.push('schwebt')}
  if(extra==='seite'&&!w.classList.contains('pg'))out.push('keine Seite')
  return out},[id,extra])
 try{
  await p.addInitScript(l=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus'}))localStorage.setItem('ot-'+k,v)},lang)
  const url='http://127.0.0.1:'+server.address().port+'/frame'+(lang==='de'?'':'?lang='+lang)
  // Protokoll: Der Link aus Nextcloud führt auf eine Seite, Zurück in die Analyse
  await p.goto(url+'#go=log');await p.locator('#zlogsheet').waitFor();assert.deepEqual(await common('zlogsheet','seite'),[],'Protokoll bei '+at)
  await p.evaluate(()=>log('Test','Zeile während die Seite offen ist'));assert.match(await p.locator('#glog .lg').first().innerText(),/Zeile während/);await shot('protokoll')
  await p.locator('#glogcopy').click();await p.waitForFunction(()=>navigator.clipboard.readText().then(t=>/Zeile während/.test(t)))
  await p.locator('#zlogx').click();assert.equal(await p.locator('#zlogsheet').isVisible(),false);assert.equal(await p.evaluate(()=>view),'game')
  // Escape schließt nur das Protokoll, die Stellung in der Analyse bleibt
  await p.evaluate(require('./review-fixture.cjs'));await p.evaluate(()=>{goPos(2);logOpen()});await p.keyboard.press('ArrowRight');await p.keyboard.press('Escape')
  assert.deepEqual(await p.evaluate(()=>[$('zlogsheet').classList.contains('hide'),Z.i,Z.summary]),[true,2,false],'Analyse unverändert bei '+at)
  await p.evaluate(()=>logOpen());await p.locator('#sw [data-v="train"]').click();assert.equal(await p.locator('#zlogsheet').isVisible(),false,'Bereichswechsel schließt')

  // Meldung zu einer Erklärung: unter dem Brett, Blättern lässt den Text stehen
  await p.evaluate(()=>{window.sent=[];const a=api;api=async(u,o)=>{if(!u.startsWith('/api/content'))return a(u,o);if(o?.method==='POST'){sent.push(JSON.parse(o.body));return{ok:true}}return{groups:['@'],items:[],manage:false}};setView('game');goMove(3)})
  const flag=p.locator('#ztext [data-lp-report]');await flag.click();await p.locator('#lpInbox select').waitFor();assert.deepEqual(await common('lpInbox','feld'),[],'Meldung bei '+at);await shot('meldung')
  // Der gemeldete Text ist lesbar: Wörter getrennt, keine Knopfbeschriftung
  const told=await p.locator('#lpInbox p').first().innerText();assert.doesNotMatch(told,/[.!?#][A-ZÄÖÜА-Я]|Weniger|Меньше/,told);if(lang==='de')assert.match(told,/^Ach Kind, da lag ein Matt, und du bist vorbeigelaufen: 2… Sc6\. Besser 2… Dh4#$/)
  assert.equal(await p.locator('#lpInbox .pri').count(),1)
  await flag.click();assert.equal(await p.locator('#lpInbox').count(),0,'Zweiter Druck schließt')
  await flag.click();await p.locator('#lpInbox textarea').fill('Der Satz stimmt nicht.');const about=await p.locator('#lpInbox p').nth(1).innerText()
  await p.evaluate(()=>goMove(1));assert.equal(await p.locator('#lpInbox textarea').inputValue(),'Der Satz stimmt nicht.');assert.equal(await p.locator('#lpInbox p').nth(1).innerText(),about)
  await p.evaluate(()=>goMove(3));await p.locator('#lpInbox textarea').focus();await p.keyboard.press('Escape');assert.deepEqual(await p.evaluate(()=>[!!BD.open,'lpReport' in document.activeElement.dataset,Z.k]),[false,true,3],'Fokus zurück zum Knopf bei '+at)
  await flag.click();await p.locator('#lpInbox textarea').fill('Bitte prüfen');await p.locator('#lpInbox .ced-b .btn').first().click();await p.waitForFunction(()=>sent.length===1)
  assert.deepEqual(await p.evaluate(()=>[sent[0].scope,sent[0].move,/Bitte prüfen$/.test(sent[0].text),sent[0].fen===GV.fens[3]]),['@','b8c6',true,true])
  await p.waitForFunction(()=>!document.querySelector('#lpInbox textarea'));assert.ok((await p.locator('#lpInbox .ced-b').innerText()).length>5)

  // Einstellungen der eigenständigen Version: Seite, sofort gespeichert, Zurück zur selben Stelle
  await p.evaluate(()=>{goTab('train');const nc=window.__NC;window.__NC=null;try{hjSettings()}finally{window.__NC=nc}})
  await p.locator('#jrPrefs').waitFor();assert.deepEqual(await common('jrPrefs','seite'),[],'Einstellungen bei '+at);await shot('einstellungen')
  assert.equal(await p.locator('#jrMotion').isChecked(),true);await p.locator('#jrMotion').uncheck();assert.equal(await p.evaluate(()=>ls.get('ot-journey-motion','1')),'0')
  await p.keyboard.press('Escape');assert.equal(await p.locator('#jrPrefs').isVisible(),false);assert.ok(await p.locator('#trPick').isVisible())
  assert.deepEqual(errors,[],at)
 }catch(e){e.message=at+': '+e.message;await shot('fehler');throw e}finally{await ctx.close()}
}
