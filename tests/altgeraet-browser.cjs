/* Wie auf einem alten Handy (Safari ab iOS 15.4) und auf einem Server ohne HTTPS: Alles, was dort fehlt, wird vor dem Start entfernt.
   Heute, Partie, Taktik und Profil müssen trotzdem laufen, Leiste und Auswahl bleiben sichtbar. */
const assert=require('node:assert/strict')
const {server,seed}=require('./browser-fixture.cjs')
module.exports=async function alt(browser){
 seed({state:{lm:{},endg:{}},hero:{xp:100,done:{dorf1:1,dorf2:2,dorf3:3,dorf4:4},stars:{},pro:true,stgV:1,stg:6}})
 const errors=[],c=await browser.newContext({locale:'de-DE',viewport:{width:375,height:667}}),p=await c.newPage();p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.stack||e.message))
 await p.route('**/api/play/move',r=>r.fulfill({json:{uci:'e7e5',src:'maia',ms:1}}).catch(()=>{}))
 // color-mix gibt es dort nicht: Der Browser verwirft die Regel, der Ersatz in reise.css greift.
 await p.route('**/frame*',async r=>{const a=await r.fetch();await r.fulfill({response:a,body:(await a.text()).replaceAll('color-mix(','color-gibtsnicht(').replaceAll('text-wrap:','x-wrap:').replaceAll('field-sizing:','x-sizing:').replaceAll('cqw','xqw')})})
 await p.route('**/st-frame.css*',async r=>{const a=await r.fetch();await r.fulfill({response:a,body:(await a.text()).replaceAll('color-mix(','color-gibtsnicht(').replaceAll('text-wrap:','x-wrap:').replaceAll('field-sizing:','x-sizing:').replaceAll('cqw','xqw')})})
 await p.addInitScript(()=>{
  for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:'de',view:'heute',fx:'aus',sound:'0'}))localStorage.setItem('ot-'+k,v)
  // Fehlt in Safari 15.4
  for(const [o,n] of [[Element.prototype,'checkVisibility'],[AbortSignal,'timeout'],[AbortSignal,'any'],[Array.prototype,'toSorted'],[Array.prototype,'toReversed'],[Array.prototype,'with'],[Object,'groupBy'],[Document.prototype,'startViewTransition'],[window,'requestIdleCallback'],[window,'scheduler'],[HTMLElement.prototype,'showPopover']])delete o[n]
  // Fehlt ohne HTTPS
  for(const n of ['clipboard','wakeLock','bluetooth','serviceWorker','share','locks','mediaDevices'])Object.defineProperty(Navigator.prototype,n,{get:()=>undefined,configurable:true})
  Object.defineProperty(Crypto.prototype,'subtle',{get:()=>undefined});delete Crypto.prototype.randomUUID;Object.defineProperty(window,'isSecureContext',{value:false})
  const R=RegExp;window.RegExp=new Proxy(R,{construct(t,a){if(/\(\?<[=!]/.test(String(a[0])))throw SyntaxError('Invalid regular expression: invalid group specifier name');return Reflect.construct(t,a)}})
 })
 await p.goto('http://127.0.0.1:'+server.address().port+'/frame');await p.waitForFunction(()=>HJ.synced&&$('tdLos'));await p.waitForTimeout(1200)
 assert.equal(await p.evaluate(()=>CSS.supports('color','color-gibtsnicht(in srgb,red,red)')),false)
 // Die Leiste ist nicht durchsichtig
 const leiste=await p.evaluate(()=>getComputedStyle(document.querySelector('#sw')).backgroundColor);assert(!/rgba\(.*, 0\)|transparent/.test(leiste),'Leiste '+leiste)
 // Partie gegen einen Bot
 await p.evaluate(()=>{setView('spiel');spStart(spOpp('lotte'),'w','off')});await p.focus('#board');await p.evaluate(()=>{$('board').__kbSq='e2'});for(const k of ['Enter','ArrowUp','ArrowUp','Enter'])await p.keyboard.press(k)
 await p.waitForFunction(()=>game.history().length===2);await p.waitForFunction(()=>/schwarz/.test($('ansage').textContent))
 // Kopieren ohne Zwischenablage: die alte Art
 await p.evaluate(()=>{window.__kopie='';document.execCommand=c=>{window.__kopie=document.activeElement.value;return true};return pgnKopie('1. e4 e5','Kopiert')});assert.equal(await p.evaluate(()=>window.__kopie),'1. e4 e5')
 // Vorlesen: Sätze trennen
 assert.deepEqual(await p.evaluate(()=>vlSaetze('Gut! Jetzt 1. e4 spielen. Weiter')),['Gut!','Jetzt 1. e4 spielen.','Weiter'])
 for(const v of ['taktik','training','held','coach','heute']){await p.evaluate(v=>v==='taktik'?tvGo('tac'):setView(v),v);await p.waitForTimeout(500);assert(await p.evaluate(()=>document.querySelector('main').innerText.length>40),v)}
 // Reisekarte ohne die Einheit cqw
 await p.evaluate(()=>setView('held'));await p.locator('#hjAtlas .stop').first().waitFor({state:'attached'});const st=await p.evaluate(()=>[...document.querySelectorAll('#hjAtlas .stop')].map(e=>getComputedStyle(e).width));assert(st.every(w=>parseFloat(w)>=36&&parseFloat(w)<=46),'Stationen '+st)
 // Anmelden bei Lichess braucht HTTPS und sagt das
 await p.evaluate(()=>liStart());assert(await p.evaluate(()=>LI.msg===T('li.secure')&&!LI.busy),'Hinweis auf https')
 assert.deepEqual(errors,[]);await c.close()
 console.log('PASS: Altes Handy und Server ohne HTTPS: Start, Partie, Kopieren, Vorlesen, alle Bereiche')
}
