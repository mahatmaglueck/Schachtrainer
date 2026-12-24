/* Persönliche Nextcloud-Einstellungen: Brett, Figuren, Töne und Stimmen stehen nur dort, wirken in der App und nirgends doppelt. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs'),fixture=require('./personal-fixture.cjs')
module.exports=async function personal(browser,out){
 const runs=[[320,'light','de'],[390,'dark','ru'],[1280,'light','de']].filter(r=>!process.env.NUR||r[0]===+process.env.NUR)
 await Promise.all(runs.map(r=>page(browser,out,...r)))
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1},pro:true,stgV:1,stg:99,elo:900,eloN:14}})
 const app=async(ui,local)=>{
  const p=await browser.newPage({viewport:{width:390,height:844},locale:'de-DE'});p.setDefaultTimeout(9000)
  await p.addInitScript(l=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:'de',view:'heute',fx:'aus',...l}))localStorage.setItem('ot-'+k,v)},local||{})
  await p.goto('http://127.0.0.1:'+server.address().port+'/frame?ui='+encodeURIComponent(JSON.stringify(ui)));await p.locator('#tdgo').waitFor();await p.waitForFunction(()=>HJ.synced);return p}
 // Die Wahl gilt in der App, auch wenn das Gerät noch etwas anderes gespeichert hat
 for(const [ui,want,local] of [[{},['geschnitzt',true,true]],[{pieces:'klar',voices:'0'},['klar',true,false],{pieces:'bauernhain'}],[{sound:'0'},['geschnitzt',false,false]],[{sound:'0',voices:'1'},['geschnitzt',false,true]]]){
  const p=await app(ui,local);try{assert.deepEqual(await p.evaluate(()=>[document.documentElement.dataset.pieces,tonOn(),vlCoachOn()]),want,JSON.stringify(ui))}finally{await p.close()}}
 // Kein zweiter Schalter in der App: weder im Profil noch bei den Trainern
 {const p=await app({});try{
  await p.evaluate(()=>goTab('trainer'));await p.waitForTimeout(150);const title=await p.evaluate(()=>[T('look.title'),T('sound.board'),T('voice.coach')])
  const seen=async()=>{const t=await p.evaluate(()=>document.body.innerText);return title.filter(x=>t.includes(x))};assert.deepEqual(await seen(),[],'Profil')
  await p.evaluate(()=>{spStart(spOpp('lotte'),'w','off');openCoaches()});await p.locator('#colist').waitFor();assert.deepEqual(await seen(),[],'Trainerwahl');assert.equal(await p.locator('#cobody input[type=checkbox]').count(),0)
 }finally{await p.close()}}
 console.log('PASS: Brett, Figuren, Töne und Stimmen nur in den persönlichen Einstellungen, drei Breiten und Wirkung in der App')
}
async function page(browser,out,width,theme,lang){
 const p=await browser.newPage({viewport:{width,height:900},colorScheme:theme,locale:'de-DE'}),errors=[],at=lang+' '+width;p.on('pageerror',e=>errors.push(e.message))
 try{
  const dark=theme==='dark',nc=`:root{--color-border:${dark?'#444':'#ddd'};--color-primary-element:#7a4f1d;--color-text-maxcontrast:${dark?'#bbb':'#555'}}body{margin:0;padding:16px;font:15px/1.5 sans-serif;background:${dark?'#171717':'#fff'};color:${dark?'#eee':'#222'}}`
  await p.route('**/leer',r=>r.fulfill({contentType:'text/html',body:''}));await p.goto('http://127.0.0.1:'+server.address().port+'/leer');await p.setContent(fixture.html.replace('<option value="de">',`<option value="${lang}">`).replace('<body>',`<head><style>${nc}${fixture.css}</style></head><body>`))
  await p.evaluate(()=>{window.__puts=[];window.OC={generateUrl:u=>u,requestToken:'t',currentUser:'x'};window.fetch=async(u,o)=>{window.__puts.push(JSON.parse(o.body));return{ok:true,json:async()=>({ok:true})}}})
  for(const s of fixture.scripts)await p.addScriptTag({content:s})
  const puts=()=>p.evaluate(()=>window.__puts.splice(0)),T=k=>p.evaluate(([k,l])=>ST_L10N.t[k][l],[k,lang])
  // Drei Vorschauen, jede mit eigenen Figuren und Feldern, alles passt und ist übersetzt
  const look=await p.locator('.stp-look').evaluateAll(L=>L.map(l=>{const r=l.getBoundingClientRect();return[r.right<=innerWidth&&r.height>=80,l.querySelectorAll('b').length-1,getComputedStyle(l.querySelector('.pk.w')).backgroundImage.length,getComputedStyle(l.querySelector('i.d')).backgroundColor]}))
  assert.equal(look.length,3);assert.ok(look.every(x=>x[0]&&x[1]===12&&x[2]>200),at+JSON.stringify(look));assert.equal(new Set(look.map(x=>x[2])).size,3,'Drei verschiedene Figurensätze');assert.equal(new Set(look.map(x=>x[3])).size,3,'Drei verschiedene Bretter')
  assert.equal((await p.locator('.stp-name').nth(1).innerText()).replace(/\s+/g,' '),(await T('look.klar'))+' '+(await T('look.klar.about')));assert.equal(await p.locator('label[for=stp-voices]').innerText(),await T('voice.coach'))
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,at);if(out)await p.screenshot({path:path.join(out,`persoenlich-${lang}-${width}-${theme}.jpg`),quality:84,fullPage:true})
  // Antippen des Bilds speichert sofort. Ohne eigene Wahl folgen die Stimmen den Tönen, danach nicht mehr.
  await p.locator('.stp-look').nth(2).locator('.mb').click();assert.deepEqual(await puts(),[{pieces:'bauernhain'}]);assert.equal(await p.locator('[name=stp-look]:checked').inputValue(),'bauernhain')
  const sound=p.locator('#stp-sound'),voices=p.locator('#stp-voices');assert.deepEqual([await sound.isChecked(),await voices.isChecked()],[true,true])
  await sound.click();assert.equal(await voices.isChecked(),false);await sound.click();assert.equal(await voices.isChecked(),true);assert.deepEqual(await puts(),[{sound:'0'},{sound:'1'}])
  await voices.click();assert.deepEqual(await puts(),[{voices:'0'}]);await sound.click();await sound.click();assert.equal(await voices.isChecked(),false,'Eigene Wahl bleibt');assert.deepEqual(errors,[],at)
 }finally{await p.close()}
}
