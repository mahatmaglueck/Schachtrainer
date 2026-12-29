/* Persönliche Nextcloud-Einstellungen: Brett, Figuren, Töne und Stimmen stehen nur dort, wirken in der App und nirgends doppelt. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs'),fixture=require('./personal-fixture.cjs')
module.exports=async function personal(browser,out){
 const runs=[[320,'light','de'],[390,'dark','ru'],[1280,'light','de']].filter(r=>!process.env.NUR||r[0]===+process.env.NUR)
 await Promise.all(runs.map(r=>page(browser,out,...r)))
 await Promise.all(runs.map(r=>admin(browser,out,r[0],r[1])))
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1},pro:true,stgV:1,stg:99,elo:900,eloN:14}})
 const app=async(ui,local)=>{
  const p=await browser.newPage({viewport:{width:390,height:844},locale:'de-DE'});p.setDefaultTimeout(9000)
  await p.addInitScript(l=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:'de',view:'heute',fx:'aus',...l}))localStorage.setItem('ot-'+k,v)},local||{})
  await p.goto('http://127.0.0.1:'+server.address().port+'/frame?ui='+encodeURIComponent(JSON.stringify(ui)));await p.locator('#tdLos').waitFor();await p.waitForFunction(()=>HJ.synced);return p}
 // Die Wahl gilt in der App, auch wenn das Gerät noch etwas anderes gespeichert hat
 for(const [ui,want,local] of [[{},['geschnitzt',true,true]],[{pieces:'klar',voices:'0'},['klar',true,false],{pieces:'bauernhain'}],[{sound:'0'},['geschnitzt',false,false]],[{sound:'0',voices:'1'},['geschnitzt',false,true]]]){
  const p=await app(ui,local);try{assert.deepEqual(await p.evaluate(()=>[document.documentElement.dataset.pieces,tonOn(),vlCoachOn()]),want,JSON.stringify(ui))}finally{await p.close()}}
 // Kein zweiter Schalter in der App: weder im Profil noch bei den Trainern
 {const p=await app({});try{
  await p.evaluate(()=>goTab('trainer'));await p.waitForTimeout(150);const title=await p.evaluate(()=>[T('look.title'),T('sound.board'),T('voice.coach')])
  const seen=async()=>{const t=await p.evaluate(()=>document.body.innerText);return title.filter(x=>t.includes(x))};assert.deepEqual(await seen(),[],'Profil')
  await p.evaluate(()=>{spStart(spOpp('lotte'),'w','off');openCoaches()});await p.locator('#colist').waitFor();assert.deepEqual(await seen(),[],'Trainerwahl');assert.equal(await p.locator('#cobody input[type=checkbox]').count(),0)
 }finally{await p.close()}}
 // Jeder Stand der Aufnahmen sagt, was los ist. Laden kann sie nur die Verwaltung, deshalb steht hier nie ein Knopf.
 for(const [state,text] of [['ready',/^✓ Geladen\.$/],['old',/kommen in den nächsten Minuten/],['loading',/im Hintergrund/],['missing',/Noch nicht geladen.*Administration/],['failed',/nicht geklappt.*Administration/],['offline',/nicht ins Internet/],['none',/keine Aufnahmen/]]){
  const {p,errors}=await shell(browser,390,'light','de',{state,mb:19});try{await p.waitForFunction(()=>document.getElementById('stp-stories-state').textContent);assert.match(await p.locator('#stp-stories-state').innerText(),text,state);assert.equal(await p.locator('#stp-stories button').count(),0,state);assert.deepEqual(await p.evaluate(()=>window.__asks),['GET']);assert.deepEqual(errors,[])}finally{await p.close()}}
 // Neue Geschichten in der Verwaltung: nichts da, offline, GitHub nicht erreichbar, Laden misslungen
 for(const [x,text,buttons] of [[{stories:[]},/keine neuen Geschichten/,0],[{offline:true},/nicht ins Internet/,0],[{failed:true},/gerade nicht abrufen/,2],[{error:true},/nicht geklappt/,2]]){
  const {p,errors}=await shell(browser,390,'light','de',{state:'ready',mb:19},PACKS(x),true);try{await p.waitForFunction(()=>document.getElementById('stp-packs-state').textContent);assert.match(await p.locator('#stp-packs-state').innerText(),text);assert.equal(await p.locator('#stp-packs-list button:enabled').count(),buttons);assert.deepEqual(errors,[])}finally{await p.close()}}
 // In der Geschichte: Fehlen die Aufnahmen, führt der Knopf Administratoren in die Verwaltung. Alle anderen sehen keinen. Danach ist es wieder „Vorlesen“.
 {const p=await app({});try{
  const scene=(st,manage='/settings/admin/schachtrainer')=>p.evaluate(([st,manage])=>{window.__NC.settings='/settings/user/schachtrainer';window.__NC.manage=manage;window.__NC.stories=st;window.__all||={...VL_FILES};for(const k in VL_FILES)delete VL_FILES[k];for(const k in __all)if(st==='ready'||/-(k[0-9a-f]{8}|(pr|cr|end)\d+)$/.test(k))VL_FILES[k]=__all[k];HJ.open='dorf';HJ.read=null;goTab('held');hjRender()},[st,manage]),cur=p.locator('.hjsc.cur')
  await scene('missing');const a=cur.locator('a.vlBtn');assert.deepEqual([await a.innerText(),await a.getAttribute('href'),await a.getAttribute('target')].map(x=>x.trim()),['Aufnahmen zum Vorlesen laden','/settings/admin/schachtrainer','_top']);assert.ok((await a.boundingBox()).height>=44);assert.equal(await cur.locator('[data-vlplay]').count(),0);assert.equal(await p.evaluate(()=>vlCoachOn()),true,'Am Brett sprechen sie trotzdem')
  for(const st of ['missing','failed']){await scene(st,'');assert.equal(await cur.locator('.vlBtn').count(),0,'Ohne Adminrechte kein Knopf');assert.equal(await cur.locator('a[href*=settings]').count(),0)}
  await scene('loading');assert.equal(await cur.locator('.vlBtn').count(),0);assert.match(await cur.innerText(),/gerade geladen/)
  await scene('ready');assert.equal(await cur.locator('[data-vlplay]').count(),1);assert.equal(await cur.locator('a.vlBtn').count(),0)
 }finally{await p.close()}}
 console.log('PASS: Brett, Figuren, Töne und Stimmen nur in den persönlichen Einstellungen, drei Breiten und Wirkung in der App')
}
const PACKS=x=>({offline:false,failed:false,stories:[{id:'muster',title:'Der Mustertag mit einem ziemlich langen Namen',date:'04-23',mb:1.8,state:'missing'},{id:'alt',title:'Altweibersommer',date:'09-01',mb:2,state:'old'},{id:'da',title:'Schon da',date:'12-06',mb:2,state:'ready'},{id:'neu',title:'Für morgen',date:'01-05',mb:0,state:'app'}],...x})
async function shell(browser,width,theme,lang,story,packs,admin){
 const p=await browser.newPage({viewport:{width,height:900},colorScheme:theme,locale:'de-DE'}),errors=[],at=lang+' '+width;p.on('pageerror',e=>errors.push(e.message))
  const dark=theme==='dark',nc=`:root{--color-border:${dark?'#444':'#ddd'};--color-primary-element:#7a4f1d;--color-text-maxcontrast:${dark?'#bbb':'#555'}}body{margin:0;padding:16px;font:15px/1.5 sans-serif;background:${dark?'#171717':'#fff'};color:${dark?'#eee':'#222'}}`
  await p.route('**/leer',r=>r.fulfill({contentType:'text/html',body:''}));await p.goto('http://127.0.0.1:'+server.address().port+'/leer');await p.setContent(fixture[admin?'verwaltung':'html'].replace('<option value="de">',`<option value="${lang}">`).replace('<body>',`<head><style>${nc}${fixture.css}</style></head><body>`))
  await p.evaluate(([story,packs])=>{window.__puts=[];window.OC={generateUrl:u=>u,requestToken:'t',currentUser:'x'};window.__st=story;window.__asks=[];window.__asks2=[];window.__packs=packs;window.fetch=async(u,o)=>{if(/\/api\/(admin\/)?stories/.test(u)){window.__asks2.push((o.method||'GET')+u.slice(u.indexOf('/api')));if(o.method==='POST'&&!window.__packs.error)window.__packs.stories.find(s=>u.endsWith('/'+s.id)).state='ready';return{ok:true,json:async()=>structuredClone(window.__packs)}}if(/\/api\/voices\/stories\?lang=[a-z]{2}$/.test(u)){window.__asks.push(o.method||'GET');return{ok:true,json:async()=>window.__st}}window.__puts.push(JSON.parse(o.body));return{ok:true,json:async()=>({ok:true})}}},[story,packs||PACKS()])
  for(const s of fixture.scripts)await p.addScriptTag({content:s})
 return{p,errors,at}
}
async function page(browser,out,width,theme,lang){
 const {p,errors,at}=await shell(browser,width,theme,lang,{state:'missing',mb:19})
 try{
  const puts=()=>p.evaluate(()=>window.__puts.splice(0)),T=k=>p.evaluate(([k,l])=>ST_L10N.t[k][l],[k,lang])
  // Drei Vorschauen, jede mit eigenen Figuren und Feldern, alles passt und ist übersetzt
  const look=await p.locator('.stp-look').evaluateAll(L=>L.map(l=>{const r=l.getBoundingClientRect();return[r.right<=innerWidth&&r.height>=80,l.querySelectorAll('b').length-1,getComputedStyle(l.querySelector('.pk.w')).backgroundImage.length,getComputedStyle(l.querySelector('i.d')).backgroundColor]}))
  assert.equal(look.length,3);assert.ok(look.every(x=>x[0]&&x[1]===12&&x[2]>200),at+JSON.stringify(look));assert.equal(new Set(look.map(x=>x[2])).size,3,'Drei verschiedene Figurensätze');assert.equal(new Set(look.map(x=>x[3])).size,3,'Drei verschiedene Bretter')
  assert.equal((await p.locator('.stp-name').nth(1).innerText()).replace(/\s+/g,' '),(await T('look.klar'))+' '+(await T('look.klar.about')));assert.equal(await p.locator('label[for=stp-voices]').innerText(),await T('voice.coach'))
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,at);if(out)await p.screenshot({path:path.join(out,`persoenlich-${lang}-${width}-${theme}.jpg`),quality:84,fullPage:true})
  // Hilfe in zwei Stufen: erst nachlesen, dann fragen, in der Sprache des Nutzers und in einem neuen Tab
  const hilfe=await p.locator('#stp-help a').evaluateAll(L=>L.map(a=>[a.textContent,decodeURI(a.href).split('/Schachtrainer/')[1],a.target,a.rel,a.getBoundingClientRect().right<=innerWidth]))
  assert.deepEqual(hilfe,[[await T('help.faq'),'wiki/'+(lang==='de'?'Häufige-Fragen':'Frequently-asked-questions'),'_blank','noopener',true],[await T('help.ask'),'discussions/categories/q-a','_blank','noopener',true]],at)
  assert.deepEqual(await p.locator('#stp-help h3,#stp-help .settings-hint').allInnerTexts(),[await T('help.title'),await T('help.faq.about'),await T('help.ask.about')],at)
  // Zughilfe: drei Möglichkeiten in der Sprache des Nutzers, sofort gespeichert
  const zug=p.locator('#stp-zughilfe');assert.deepEqual(await zug.locator('option').allTextContents(),[await T('zh.auto'),await T('zh.an'),await T('zh.aus')],at);assert.equal(await p.locator('label[for=stp-zughilfe]').innerText(),await T('zh.set'))
  await zug.selectOption('aus');assert.deepEqual(await puts(),[{zughilfe:'aus'}]);await zug.selectOption('auto');assert.deepEqual(await puts(),[{zughilfe:'auto'}])
  const tiefe=p.locator('#stp-zugtiefe');assert.deepEqual(await tiefe.locator('option').allTextContents(),[await T('zt.an'),await T('zt.zu')],at);await tiefe.selectOption('zu');assert.deepEqual(await puts(),[{zugtiefe:'zu'}]);await tiefe.selectOption('an');assert.deepEqual(await puts(),[{zugtiefe:'an'}])
  // Antippen des Bilds speichert sofort. Ohne eigene Wahl folgen die Stimmen den Tönen, danach nicht mehr.
  await p.locator('.stp-look').nth(2).locator('.mb').click();assert.deepEqual(await puts(),[{pieces:'bauernhain'}]);assert.equal(await p.locator('[name=stp-look]:checked').inputValue(),'bauernhain')
  const sound=p.locator('#stp-sound'),voices=p.locator('#stp-voices');assert.deepEqual([await sound.isChecked(),await voices.isChecked()],[true,true])
  await sound.click();assert.equal(await voices.isChecked(),false);await sound.click();assert.equal(await voices.isChecked(),true);assert.deepEqual(await puts(),[{sound:'0'},{sound:'1'}])
  await voices.click();assert.deepEqual(await puts(),[{voices:'0'}]);await sound.click();await sound.click();assert.equal(await voices.isChecked(),false,'Eigene Wahl bleibt')
  // Was für alle gilt, lädt nur die Verwaltung: Stand ohne Knopf, eine einzige Abfrage
  const names=async l=>(await l.allInnerTexts()).map(x=>x.replace(/\s+/g,' ')),packs=p.locator('#stp-packs-list li')
  assert.deepEqual(await names(packs),['Der Mustertag mit einem ziemlich langen Namen ab 23. April Nicht geladen','Altweibersommer ab 1. September ✓ Geladen','Schon da ab 6. Dezember ✓ Geladen','Für morgen ab 5. Januar Braucht ein Update der App'])
  assert.equal(await p.locator('#stp-packs button,#stp-stories button').count(),0,at);assert.deepEqual(await p.evaluate(()=>[window.__asks2,window.__asks]),[['GET/api/stories'],['GET']],at)
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,at);assert.deepEqual(errors,[],at)
 }finally{await p.close()}
}
// Verwaltung: nur Fehlendes und Berichtigtes hat einen Knopf, geladen wird einzeln und erst beim Antippen
async function admin(browser,out,width,theme){
 const {p,errors,at}=await shell(browser,width,theme,'de',{state:'ready',mb:19},PACKS(),true)
 try{
  const packs=p.locator('#stp-packs-list li');await packs.first().waitFor();assert.deepEqual((await packs.allInnerTexts()).map(x=>x.replace(/\s+/g,' ')),['Der Mustertag mit einem ziemlich langen Namen ab 23. April Laden (1,8 MB)','Altweibersommer ab 1. September Aktualisieren (2 MB)','Schon da ab 6. Dezember ✓ Geladen','Für morgen ab 5. Januar Braucht ein Update der App'])
  assert.deepEqual(await p.evaluate(()=>window.__asks2),['GET/api/stories']);const go=packs.first().locator('button');assert.ok((await go.boundingBox()).height>=40);assert.equal(await go.getAttribute('aria-label'),'Der Mustertag mit einem ziemlich langen Namen: Laden (1,8 MB)')
  if(out)await p.locator('#stp-packs').screenshot({path:path.join(out,`verwaltung-geschichten-${width}-${theme}.jpg`),quality:84})
  await go.click();await p.waitForFunction(()=>/ist da/.test(document.getElementById('stp-packs-state').textContent));assert.match(await p.locator('#stp-packs-state').innerText(),/ab dem 23\. April in Gustavs Narrenkalender/);assert.match(await packs.first().innerText(),/✓ Geladen/);assert.equal(await packs.locator('button').count(),1);assert.deepEqual(await p.evaluate(()=>window.__asks2),['GET/api/stories','POST/api/admin/stories/muster'])
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,at);assert.deepEqual(errors,[],at)
 }finally{await p.close()}
}
