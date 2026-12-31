/* Falle stellen (Ticket 248): Eine Person stellt eine Eröffnungsfalle, die andere soll sie erkennen, danach tauschen beide.
   An einem Gerät mit Weiterreichen, an zwei Geräten mit einem nachgebauten Server. Was der echte erlaubt, prüft tests/pairs.php,
   ob die Fallen stimmen, tests/fallen.test.cjs und tools/fallen.cjs. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs'),{neuerServer,NAME}=require('./zuzweitfern-browser.cjs')
module.exports=async function falle(browser,out){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2,dorf3:3},pro:1,stgV:1,stg:99}})
 await Promise.all([[390,844,'light','de'],[1280,900,'dark','de'],[320,640,'light','ru']].map(r=>one(browser,out,...r)))
 console.log('PASS: Falle stellen: verdeckt weiterreichen, erkannt, hineingetappt, Name erst am Ende, Rollen tauschen, nächste Falle, an einem und an zwei Geräten')
}
async function one(browser,out,width,height,theme,lang){
 const S=neuerServer(),P=[],errors=[],at=' bei '+lang+' '+width
 const auf=async uid=>{const c=await browser.newContext({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE'}),p=await c.newPage();P.push(p);p.setDefaultTimeout(9000);p.on('pageerror',e=>errors.push(uid+' '+(e.stack||e.message)));await S.route(p,uid)
  await p.route(/\/api\/hero$/,async r=>{const a=await r.fetch(),j=await a.json();return r.fulfill({response:a,json:{...j,me:{id:uid,name:NAME[uid]}}})})
  await p.addInitScript(([l,uid,name])=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus','coach-on':'1'}))if(localStorage.getItem('ot-'+k)==null)localStorage.setItem('ot-'+k,v);let c;Object.defineProperty(window,'__NC',{get:()=>c,set:v=>{c={...v,uid,name}},configurable:true})},[lang,uid,NAME[uid]])
  await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(lang==='de'?'':'?lang='+lang));await p.waitForFunction(()=>HJ.synced&&MEHR.da&&TDL.da);return p}
 const T=(p,k,o)=>p.evaluate(([k,o])=>T(k,o),[k,o]),bild=async(p,n)=>{if(out)await p.screenshot({path:path.join(out,`falle-${n}-${lang}-${width}-${theme}.jpg`),quality:88})},
  ganz=async(p,was)=>{assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),was+' passt in die Breite'+at);assert.doesNotMatch(await p.locator('main').innerText(),/\b(ga|zw|zf|zug|weg|fa)\.[a-z]|\{\w\}|undefined/,was+at)},
  feld=async(p,f)=>{const r=await p.evaluate(f=>{const o=document.querySelector('#board cg-board').getBoundingClientRect(),x='abcdefgh'.indexOf(f[0]),y=+f[1]-1;return[o.left+(flip?7.5-x:x+.5)*o.width/8,o.top+(flip?y+.5:7.5-y)*o.height/8]},f);await p.mouse.click(...r)},
  zieh=async(p,u)=>{await feld(p,u.slice(0,2));await feld(p,u.slice(2,4))},zug=async(p,u)=>{const n=await p.evaluate(()=>zzZahl());await zieh(p,u);await p.waitForFunction(n=>zzZahl()===n+1,n)},
  sagt=p=>p.evaluate(()=>[...$('otext').querySelectorAll('.cotx>p')].map(x=>x.innerText).join(' ').replace(/\s+/g,' ').trim()),stand=p=>p.evaluate(()=>[ZZ.lern?.st,zzZahl(),!!ZZ.lern?.fertig]),
  daneben=async(p,u)=>{const v=await p.evaluate(()=>ZZ.lern.versuch);await zieh(p,u);await p.waitForFunction(v=>ZZ.lern.versuch===v+1,v)},tasten=p=>p.evaluate(()=>KS.L.map(x=>x.k)),
  taste=async(p,k)=>{const b=p.locator(`#spKreise [data-kr="${k}"]`);if(await b.isVisible())return b.click();await p.locator('#spKreise [data-krmehr]').click();await p.locator('#krMenue [data-km]',{hasText:await b.getAttribute('aria-label')}).click()},
  pfeil=p=>p.evaluate(()=>ZZ.lern.pfeil),falle=p=>p.evaluate(()=>({...ZZ.lern.l.falle,u:ZZ.lern.l.uci,name:faName(ZZ.lern),was:T('fa.w.'+ZZ.lern.l.falle.id),k:ZZ.lern.k})),
  // Ein Zug, der hier nicht richtig ist und auf dem Brett zwei Tipps braucht
  falsch=p=>p.evaluate(()=>{const ok=zlSoll();return ZZ.g.moves({verbose:true}).map(uciOf).find(u=>!ok.some(x=>x.slice(0,4)===u.slice(0,4))&&u.length===4)})
 // Nach einer Seite rückt das Brett erst wieder an seinen Platz
 const ruhig=p=>p.evaluate(async()=>{for(let a='',n=0;n<6;){await new Promise(requestAnimationFrame);const r=document.querySelector('#board cg-board')?.getBoundingClientRect(),b=r&&[r.x,r.y,r.width].join();n=b&&a===b?n+1:0;a=b}})
 // Nirgends auf der Seite steht der Name oder die Erklärung
 const still=async(p,F,was)=>{const t=await p.evaluate(()=>document.body.innerText+' '+[...document.querySelectorAll('[aria-label],[title]')].filter(e=>e.checkVisibility()).map(e=>e.ariaLabel+' '+e.title).join(' '));assert.ok(!t.includes(F.name)&&!t.includes(F.was),was+': noch nichts verraten'+at)},zu=p=>p.waitForFunction(()=>!document.getElementById('faw')?.checkVisibility()&&mode==='duo')
 try{
  const ada=await auf('ada')
  /* 1 · An einem Gerät. Mila stellt die Falle, Ada sucht */
  await ada.evaluate(()=>zzSeite('Mila','falle'));await ada.locator('#zzset .zzForm').waitFor();await ada.locator('#zzset [data-wo=hier]').click()
  assert.deepEqual(await ada.evaluate(()=>[...document.querySelectorAll('#zzset .seg button,#zzset .chip')].filter(b=>b.checkVisibility()&&(b.scrollWidth>b.clientWidth+1||b.getBoundingClientRect().height<43.5)).map(b=>b.textContent)),[],'Alles ist ganz zu lesen'+at)
  assert.equal(await ada.locator('#zzset [data-st]').first().isVisible(),false,'Keine Eröffnung, keine Stufen');assert.ok((await ada.locator('#zzset').innerText()).includes(await T(ada,'fa.wer')));await ganz(ada,'Startseite');await bild(ada,'start')
  await ada.locator('#zzset [data-w=gast]').click();await ada.locator('#zzset .btn.pri').click();await ada.locator('#faZ').waitFor()
  let F=await falle(ada);assert.equal(F.id,'schaefer');assert.deepEqual(await ada.evaluate(()=>ZZ.ich),'b','Mila stellt mit Weiß');assert.ok((await ada.locator('#faw').innerText()).includes(await T(ada,'fa.gib',{n:'Mila'})));await still(ada,F,'Weiterreichen');await ganz(ada,'Weiterreichen');await bild(ada,'weiterreichen')
  await ada.locator('#faZ').click();const seite=await ada.locator('#faw').innerText();for(const x of [F.name,F.was,await T(ada,'ga.psst',{n:NAME.ada})])assert.ok(seite.includes(x),seite);assert.equal(await ada.locator('#faw .cupMein').count(),2);await ganz(ada,'Falle');await bild(ada,'zeigen')
  await ada.locator('#faZ').click();await zu(ada);await ruhig(ada);assert.equal(await sagt(ada),await T(ada,'zw.s.trap'));assert.deepEqual(await stand(ada),['trap',0,false]);assert.equal(await pfeil(ada),F.u[0]);assert.equal(await ada.locator('.lgBar button').count(),0)
  for(let i=0;i<F.b;i++){assert.equal(await pfeil(ada),F.u[i],'Bis zum Köder zeigen Pfeile den Weg');await zug(ada,F.u[i])}
  assert.equal(await pfeil(ada),'','Den Köder muss man sich merken');await still(ada,F,'Vor dem Köder');assert.ok((await tasten(ada)).includes('auftrag'));await daneben(ada,await falsch(ada));assert.equal(await sagt(ada),await T(ada,'fa.jetzt'))
  await zug(ada,F.u[F.b]);assert.equal(await pfeil(ada),'');assert.ok(!(await tasten(ada)).includes('auftrag'),'Jetzt gibt es nichts mehr nachzusehen');assert.equal(await sagt(ada),await ada.evaluate(()=>T('fa.selbst',{m:de(ZZ.g.history().at(-1))})));await still(ada,F,'Nach dem Köder');await ganz(ada,'Köder');await bild(ada,'koeder')
  // Ein Zug, der weder hineintappt noch hilft
  const g=await falsch(ada),wort=await ada.evaluate(u=>T('fa.nein',{m:zlSan(u)}),g);await daneben(ada,g);assert.equal(await sagt(ada),wort);await zug(ada,F.ok[1])
  assert.deepEqual(await stand(ada),['trap',F.b+2,true],'Erkannt, die Runde ist zu Ende');let w=await sagt(ada);for(const x of [await T(ada,'fa.e.gut',{n:NAME.ada}),F.name,F.was])assert.ok(w.includes(x),w+at);assert.equal(await ada.locator('#otitle').textContent(),F.name);assert.deepEqual(await ada.evaluate(()=>lmGet()),{},'Zählt nicht zum Lernstand');await ganz(ada,'Erkannt');await bild(ada,'erkannt')
  assert.deepEqual(await ada.evaluate(()=>[KS.L.filter(x=>x.gold).map(x=>x.k).join(),ls.get('ot-falle')]),['tausch','schaefer'])
  // Rollen tauschen: dieselbe Falle, jetzt stellt Ada, und Mila tappt hinein
  await taste(ada,'tausch');await ada.locator('#faZ').waitFor();assert.ok((await ada.locator('#faw').innerText()).includes(await T(ada,'fa.gib',{n:NAME.ada})));assert.deepEqual(await ada.evaluate(()=>[ZZ.ich,ZZ.lern.k]),['w',F.k]);await ada.locator('#faw [data-x]').click();await zu(ada);await ruhig(ada)
  // Die Ansage für Vorlesehilfen hält noch die Auflösung der vorigen Runde. Geprüft wird, was in dieser dazukommt.
  await ada.evaluate(()=>$('ansage').replaceChildren())
  for(let i=0;i<=F.b+1;i++)await zug(ada,F.u[i]);assert.equal(await sagt(ada),await T(ada,'fa.rein',{n:NAME.ada}));assert.equal(await pfeil(ada),'','Den Strafzug findet Ada selbst');await still(ada,F,'Hineingetappt');await bild(ada,'hinein')
  await zug(ada,F.u[F.b+2]);w=await sagt(ada);assert.ok(w.includes(await T(ada,'fa.e.rein'))&&w.includes(F.name),w);assert.ok(!(await tasten(ada)).includes('frei'),'Nach dem Matt spielt niemand weiter')
  // Danach kommt eine andere Falle, und wer eben gesucht hat, stellt sie
  assert.equal(await ada.evaluate(()=>KS.L.find(x=>x.gold).k),'falle');await taste(ada,'falle');await ada.locator('#faZ').waitFor();const N=await falle(ada);assert.notEqual(N.id,F.id);assert.ok((await ada.locator('#faw').innerText()).includes(await T(ada,'fa.gib',{n:'Mila'})));await ada.locator('#faw [data-x]').click();await zu(ada)
  // Jede Falle geht bis zum Ende, erkannt wie hineingetappt, und nach dem Köder zieht immer nur eine Seite ohne Pfeil
  const alle=await ada.evaluate(()=>FALLEN.map(f=>{const R=[];for(const rein of [true,false]){zlStart('Mila','w',{k:'falle|'+f.id,z:20,st:'trap'});document.querySelector('#faw [data-x]')?.click();const L=ZZ.lern,P=[];for(let i=0;!L.fertig;i++){P.push(L.pfeil?'p':'-');zlZug(!rein&&i===f.b+1?f.ok.split(' ')[0]:L.l.uci[i])}R.push([zzZahl()===(rein?L.l.uci.length:f.b+2),L.wort.includes(T(rein?'fa.e.rein':'fa.e.gut',{n:zzName(f.b%2?'w':'b')})),P.join('')])}return[f.id,...R]}))
  for(const [id,[a,b,p],[c,d]] of alle){assert.ok(a&&b&&c&&d,id+at);const k=p.indexOf('-');assert.match(p.slice(k),/^--(-p)*-$/,id+' '+p)}
  // Wer eine Runde abbricht, bekommt beim nächsten Mal trotzdem eine andere (Fehlermeldung vom 31.12.2026: immer nur das Schäfermatt)
  assert.deepEqual(await ada.evaluate(()=>{localStorage.removeItem('ot-falle');const R=[];for(let i=0;i<FALLEN.length;i++){zlStart('Mila','w',{k:faNaechste(),z:20,st:'trap'});document.querySelector('#faw [data-x]')?.click();zlZug(ZZ.lern.l.uci[0]);R.push(ZZ.lern.l.falle.id)}return R}),await ada.evaluate(()=>FALLEN.map(f=>f.id)),'Jede Falle kommt einmal, bevor sich eine wiederholt'+at)
  await ada.evaluate(()=>{ls.del?.('ot-falle');localStorage.removeItem('ot-falle');spSelEnter()})
  /* 2 · An zwei Geräten. Ada stellt, Ben weiß nur, dass eine Falle kommt */
  const ben=await auf('ben'),holen=async()=>{for(const p of [ada,ben])await p.evaluate(()=>{if(ZZ.fern)zfTakt(0)})},beide=async n=>{await holen();for(const p of [ada,ben])await p.waitForFunction(n=>zzZahl()===n&&!ZZ.fern.offen,n)},auftakt=async st=>{await holen();for(const p of [ada,ben])await p.waitForFunction(k=>ZZ.fern&&ZZ.lern?.k===k&&zzZahl()===0&&!ZZ.lern.fertig,st)}
  await ada.evaluate(()=>zzSeite('','falle'));await ada.locator('#zzset .zzForm').waitFor();await ada.locator('#zzset [data-wo=fern]').click();await ada.locator('#zzset [data-w=ich]').click();await ada.locator('#zfQ').fill('beis');await ada.locator('#zfF button').click();await ada.locator('#zfL [aria-pressed=true]').waitFor();await ganz(ada,'Einladen');await ada.locator('#zzset .btn.pri').click();await ada.locator('#zfWeg').waitFor()
  assert.deepEqual(S.posts.at(-1),['ada','POST','/pairs',{to:'ben',line:F.k,half:F.u.length,stage:'trap',side:'w'}])
  await ben.evaluate(()=>{goTab('spielen')});await ben.evaluate(()=>soLoad().then(cpMalen));await ben.locator('#so-list [data-td^="pair-"]').click();await ben.locator('#zfJa').waitFor();const frage=await ben.locator('#zfw').innerText();assert.ok(frage.includes(await T(ben,'fa.sagt'))&&frage.includes(await T(ben,'zw.trap')),frage);await still(ben,F,'Einladung');await ganz(ben,'Einladung');await bild(ben,'einladung');await ben.locator('#zfJa').click()
  await auftakt(F.k);await ada.locator('#faZ').waitFor();assert.ok((await ada.locator('#faw').innerText()).includes(F.was),'Ada liest es am eigenen Gerät gleich');assert.equal(await ben.locator('#faw:not(.hide)').count(),0);assert.equal(await sagt(ben),await T(ben,'fa.s.du',{n:NAME.ada}));await still(ben,F,'Ben');await ada.locator('#faZ').click();await zu(ada);for(const p of [ada,ben])await ruhig(p);await bild(ben,'fern-start')
  const am=n=>n%2?ben:ada;for(let i=0;i<F.b;i++){await am(i).waitForFunction(u=>ZZ.lern.pfeil===u,F.u[i]);await zug(am(i),F.u[i]);await beide(i+1)}
  assert.ok((await tasten(ada)).includes('auftrag')&&!(await tasten(ben)).includes('auftrag'),'Nachsehen kann nur Ada');await zug(ada,F.u[F.b]);await beide(F.b+1);assert.equal(await sagt(ada),'');assert.equal(await sagt(ben),await ben.evaluate(()=>T('fa.selbst',{m:de(ZZ.g.history().at(-1))})));await still(ben,F,'Ben am Zug')
  await zug(ben,F.ok[0]);await beide(F.b+2);for(const p of [ada,ben]){assert.deepEqual(await stand(p),['trap',F.b+2,true]);w=await sagt(p);assert.ok(w.includes(F.name)&&w.includes(await T(p,'fa.e.gut',{n:NAME.ben})),w);assert.deepEqual(await p.evaluate(()=>[zfFertig(ZZ.fern.d),zfZug(ZZ.fern.d),lmGet()]),[true,false,{}])}await ganz(ben,'Fern erkannt');await bild(ben,'fern-erkannt')
  // Tauschen und danach die nächste Falle, für beide zugleich
  await ben.waitForFunction(()=>!ZZ.fern.laeuft);await taste(ben,'tausch');await auftakt(F.k);assert.deepEqual([S.x.side,S.x.line],['b',F.k]);await ben.locator('#faZ').click();await zu(ben);assert.equal(await ada.locator('#faw:not(.hide)').count(),0);for(const p of [ada,ben])await ruhig(p)
  const um=n=>n%2?ada:ben;for(let i=0;i<F.u.length;i++){await zug(um(i),F.u[i]);await beide(i+1)}for(const p of [ada,ben]){assert.ok((await sagt(p)).includes(await T(p,'fa.e.rein')));assert.equal(await p.evaluate(()=>KS.L.find(x=>x.gold)?.k),'falle')}
  await ada.waitForFunction(()=>!ZZ.fern.laeuft);await taste(ada,'falle');await ada.waitForFunction(k=>ZZ.lern?.k!==k&&zzZahl()===0,F.k);const M=await falle(ada);await auftakt(M.k);assert.equal(S.x.line,M.k);assert.equal(S.x.half,M.u.length);assert.equal(await ada.evaluate(()=>faHat(ZZ.lern)),true,'Wer eben gesucht hat, stellt die nächste');assert.equal(await ben.evaluate(()=>faHat(ZZ.lern)),false);await still(ben,M,'Neue Falle')
  assert.deepEqual(errors,[],'Keine Fehler'+at)
 }catch(e){e.message+=' ['+at+' '+errors.join()+']';throw e}
 finally{await Promise.all(P.map(p=>p.context().close()))}
}
