/* Weltmeisterschaften: Karte unter „Trainieren“, Liste nach Zeiten, Partien, Nachspielen und zurück an dieselbe Stelle. Die Partien hier sind erfunden. */
const assert=require('node:assert/strict'),path=require('node:path')
const {alleUebungen,server,seed}=require('./browser-fixture.cjs')
const E=[{id:'worldchamp2024',y:'2024',g:2,p:2,two:[['Sieger, Anna',7.5],['Zweiter, Bodo',6.5]]},{id:'fidechamp1998',y:'1997–1998',g:95,p:98},{id:'worldchamp1972',y:'1972',g:1,p:2,two:[['Alt, A',0.5],['Neu, B',0]]},{id:'worldchamp1886',y:'1886',g:1,p:2,two:[['Früh, C',10],['Spät, D',10]]}]
const G=(n,r='1-0')=>({w:'Sieger, Anna',b:'Zweiter, Bodo',r,d:'2024.??.??',n:String(n),e:'C50',s:'e4 e5 Nf3 Nc6 Bc4 Bc5 O-O Nf6'})
module.exports=async function weltmeister(browser,out){
 await Promise.all([[320,568,'ru'],[390,844,'de'],[1280,800,'en']].map(r=>one(browser,out,...r)));await leer(browser)
 console.log('PASS: Weltmeisterschaften nach Zeiten, Partien nachspielen, zurück an dieselbe Stelle, Laden nur für die Verwaltung')
}
async function seite(browser,width,height,lang,nc){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2,dorf3:3},pro:1,stgV:1,stg:99,elo:1200,eloN:14}})
 const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce',locale:'de-DE'}),errors=[];p.setDefaultTimeout(12000);p.on('pageerror',e=>errors.push(e.stack||e.message))
 await p.addInitScript(l=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus',sound:'0'}))localStorage.setItem('ot-'+k,v)},lang)
 await p.route('**/frame*',async r=>{const a=await r.fetch();await r.fulfill({response:a,body:(await a.text()).replace('"rt":"test"','"rt":"test",'+JSON.stringify(nc).slice(1,-1))})})
 await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(lang==='de'?'':'?lang='+lang));await p.locator('#tdLos').waitFor();await p.waitForFunction(()=>HJ.synced);return{p,errors}
}
const karte=async p=>{await p.locator('#sw [data-v=train]').click();await alleUebungen(p);await p.locator('#trPhases [data-td=lernpfad]').waitFor();return p.locator('#trPhases [data-td=wm]')}
async function one(browser,out,width,height,lang){
 const at=' bei '+lang+' '+width,{p,errors}=await seite(browser,width,height,lang,{wm:59});let kaputt=true
 const T=(k,o)=>p.evaluate(([k,o])=>window.eval('T')(k,o),[k,o]),shot=x=>out&&p.screenshot({path:path.join(out,`weltmeister-${x}-${lang}-${width}.png`),fullPage:true})
 const fits=async w=>{assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,w+' passt'+at);assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('.pg:not(.hide) .btn')].filter(b=>b.getClientRects().length&&(b.getBoundingClientRect().height<43.5||b.scrollWidth>b.clientWidth+1)).map(b=>b.textContent)),[],w+at);assert.doesNotMatch(await p.locator('main').innerText(),/\bwm\.[a-z]|\{\w\}|undefined|NaN/,w+at)}
 await p.route('**/api/wm',r=>kaputt?r.fulfill({status:502,json:{}}):r.fulfill({json:{total:59,have:59,events:E}}));let fragen=0
 await p.route('**/api/wm/*',r=>{fragen++;return r.fulfill({json:{games:r.request().url().endsWith('fidechamp1998')?Array.from({length:95},(_,i)=>G(i+1)):[G(1),G(2,'0-1')]}})})
 try{
  // Nicht erreichbar: ein Satz, kein leerer Platz. Danach die Liste in vier Abschnitten, neueste zuerst.
  await (await karte(p)).click();await p.waitForFunction(t=>document.querySelector('#wmList')?.textContent===t,await T('find.err'));await p.locator('#wmW .pgBack').click();kaputt=false
  await (await karte(p)).click();await p.locator('[data-wm]').first().waitFor();assert.deepEqual(await p.locator('#wmList .bsLv').allInnerTexts(),['2024','1997–1998','1972','1886'])
  assert.deepEqual(await p.locator('[data-wm]').evaluateAll(L=>L.map(b=>b.innerText.replace(/\s*\n\s*/g,'|'))),[`Sieger – Zweiter|2024 · 7½ : 6½ · ${await T('gm.count',{n:2})}`,`${await T('wm.tour',{n:98})}|1997–1998 · ${await T('gm.count',{n:95})}`,`Alt – Neu|1972 · ½ : 0 · ${await T('gm.count1')}`,`Früh – Spät|1886 · 10 : 10 · ${await T('gm.count1')}`])
  assert.equal(await p.locator('#wmList a').count(),0,'Alles da, nichts zu laden');await fits('Liste');await shot('liste')
  // Großes Turnier: erst vierzig Partien, dann mehr, der Fokus steht auf der ersten neuen
  await p.locator('[data-wm=fidechamp1998]').click();await p.locator('[data-wmg]').first().waitFor();assert.equal(await p.locator('[data-wmg]').count(),40);assert.ok((await p.locator('[data-wmg="0"]').innerText()).includes(await T('wm.round',{n:1})))
  await p.locator('#wmMore').click();assert.deepEqual([await p.locator('[data-wmg]').count(),await p.evaluate(()=>document.activeElement.dataset.wmg)],[80,'40']);await p.locator('#wmMore').click();assert.deepEqual([await p.locator('[data-wmg]').count(),await p.locator('#wmMore').isVisible()],[95,false])
  await p.locator('#wmOne .pgBack').click()
  // Ein Match: Partie antippen, aus Sicht des Siegers nachspielen, zurück zur selben Partie
  await p.locator('[data-wm=worldchamp2024]').click();await p.locator('[data-wmg="1"]').waitFor();assert.ok((await p.locator('[data-wmg="1"]').innerText()).includes(await T('wm.game',{n:2})+' · 0-1 · C50'));await fits('Partien');await shot('partien')
  await p.locator('[data-wmg="1"]').click();await p.waitForFunction(()=>mode==='gm'&&GMR?.state==='intro');assert.deepEqual(await p.evaluate(()=>[GMR.side,GMR.san.length,GMR.d.plain]),['b',8,'PGN Mentor']);assert.ok((await p.locator('#gmPanel').innerText()).includes('PGN Mentor'),'Die Quelle steht da');assert.ok((await p.locator('#gmPanel h4').innerText()).includes('2024'));await shot('partie')
  const vorher=fragen;await p.locator('#spback').click();await p.waitForFunction(()=>document.activeElement?.dataset.wmg==='1');assert.equal(fragen,vorher,'Nichts doppelt geladen');assert.equal(await p.evaluate(()=>view),'training')
  await p.locator('#wmOne .pgBack').click();await p.locator('[data-wm=worldchamp2024]').waitFor();await p.locator('#wmW .pgBack').click();assert.equal(await p.locator('#wmW').isVisible(),false,'Zurück auf Trainieren');assert.deepEqual(errors,[])
 }catch(e){throw Object.assign(e,{message:e.message+at+' '+errors.join('\n')})}finally{await p.close()}
}
// Noch nichts geladen: Nur die Verwaltung sieht die Karte und kommt zum Laden. Ein halber Stand ist für alle nutzbar.
async function leer(browser){
 for(const [nc,have,da,weg] of [[{wm:0},0,false,0],[{wm:null,manage:'/settings/admin/schachtrainer'},0,false,0],[{wm:0,manage:'/settings/admin/schachtrainer'},0,true,1],[{wm:2},2,true,0]]){
  const {p,errors}=await seite(browser,390,844,'de',nc);try{
   const k=await karte(p);assert.equal(await k.count(),da?1:0,JSON.stringify(nc));if(!da)continue
   await p.route('**/api/wm',r=>r.fulfill({json:{total:59,have,events:E.slice(0,have)}}));await k.click();await p.waitForFunction(()=>!document.querySelector('#wmList [role=status]'));assert.deepEqual([await p.locator('#wmList a').count(),await p.locator('[data-wm]').count()],[weg,have])
   if(weg)assert.equal(await p.locator('#wmList a').getAttribute('href'),'/settings/admin/schachtrainer#st-wm');assert.deepEqual(errors,[])
  }finally{await p.close()}
 }
}
