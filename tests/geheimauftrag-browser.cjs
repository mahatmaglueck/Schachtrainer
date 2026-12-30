/* Geheimauftrag (Ticket 245): Eine Person weicht heimlich ab, die andere sucht die Antwort, der Trainer erklärt es beiden.
   An einem Gerät mit Weiterreichen, an zwei Geräten mit einem nachgebauten Server. Dass der echte das Los niemandem sonst verrät, prüft tests/pairs.php,
   ob die Aufträge zu den Eröffnungen passen, tests/auftraege.test.cjs. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs'),{neuerServer,NAME}=require('./zuzweitfern-browser.cjs')
const LINIE='e4|Italienisch (Giuoco Piano)'
module.exports=async function geheimauftrag(browser,out){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2,dorf3:3},pro:1,stgV:1,stg:99}})
 await Promise.all([[390,844,'light','de'],[1280,900,'dark','de'],[320,640,'light','ru']].map(r=>one(browser,out,...r)))
 console.log('PASS: Geheimauftrag: verdeckt weiterreichen, abweichen, richtige Antwort, Erklärung, an zwei Geräten nur bei einer Person')
}
async function one(browser,out,width,height,theme,lang){
 const S=neuerServer(),P=[],errors=[],at=' bei '+lang+' '+width
 const auf=async uid=>{const c=await browser.newContext({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE'}),p=await c.newPage();P.push(p);p.setDefaultTimeout(9000);p.on('pageerror',e=>errors.push(uid+' '+(e.stack||e.message)));await S.route(p,uid)
  await p.route(/\/api\/hero$/,async r=>{const a=await r.fetch(),j=await a.json();return r.fulfill({response:a,json:{...j,me:{id:uid,name:NAME[uid]}}})})
  await p.addInitScript(([l,uid,name])=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus','coach-on':'1'}))if(localStorage.getItem('ot-'+k)==null)localStorage.setItem('ot-'+k,v);let c;Object.defineProperty(window,'__NC',{get:()=>c,set:v=>{c={...v,uid,name}},configurable:true})},[lang,uid,NAME[uid]])
  await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(lang==='de'?'':'?lang='+lang));await p.waitForFunction(()=>HJ.synced&&MEHR.da&&TDL.da);return p}
 const T=(p,k,o)=>p.evaluate(([k,o])=>T(k,o),[k,o]),bild=async(p,n)=>{if(out)await p.screenshot({path:path.join(out,`geheimauftrag-${n}-${lang}-${width}-${theme}.jpg`),quality:88})},
  ganz=async(p,was)=>{assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),was+' passt in die Breite'+at);assert.doesNotMatch(await p.locator('main').innerText(),/\b(ga|zw|zf|zug|weg)\.[a-z]|\{\w\}|undefined/,was+at)},
  feld=async(p,f)=>{const r=await p.evaluate(f=>{const o=document.querySelector('#board cg-board').getBoundingClientRect(),x='abcdefgh'.indexOf(f[0]),y=+f[1]-1;return[o.left+(flip?7.5-x:x+.5)*o.width/8,o.top+(flip?y+.5:7.5-y)*o.height/8]},f);await p.mouse.click(...r)},
  zieh=async(p,u)=>{await feld(p,u.slice(0,2));await feld(p,u.slice(2,4))},zug=async(p,u)=>{const n=await p.evaluate(()=>zzZahl());await zieh(p,u);await p.waitForFunction(n=>zzZahl()===n+1,n)},
  sagt=p=>p.evaluate(()=>[...$('otext').querySelectorAll('.cotx>p')].map(x=>x.innerText).join(' ').replace(/\s+/g,' ').trim()),stand=p=>p.evaluate(()=>[ZZ.lern?.st,zzZahl(),!!ZZ.lern?.fertig]),
  daneben=async(p,u)=>{const v=await p.evaluate(()=>ZZ.lern.versuch);await zieh(p,u);await p.waitForFunction(v=>ZZ.lern.versuch===v+1,v)},tasten=p=>p.evaluate(()=>KS.L.map(x=>x.k)),
  taste=async(p,k)=>{const b=p.locator(`#spKreise [data-kr="${k}"]`);if(await b.isVisible())return b.click();await p.locator('#spKreise [data-krmehr]').click();await p.locator('#krMenue [data-km]',{hasText:await b.getAttribute('aria-label')}).click()},
  auftrag=p=>p.evaluate(()=>{const G=ZZ.lern.ga;return G?{...G,text:gaText(),soll:ZZ.lern.l.uci[G.i]}:null}),
  // Ein Zug, der hier nicht richtig ist und auf dem Brett zwei Tipps braucht
  falsch=p=>p.evaluate(()=>{const ok=zlSoll();return ZZ.g.moves({verbose:true}).map(uciOf).find(u=>!ok.some(x=>x.slice(0,4)===u.slice(0,4))&&u.length===4)})
 // Nach einer Seite rückt das Brett erst wieder an seinen Platz
 const ruhig=p=>p.evaluate(async()=>{for(let a='',n=0;n<6;){await new Promise(requestAnimationFrame);const r=document.querySelector('#board cg-board')?.getBoundingClientRect(),b=r&&[r.x,r.y,r.width].join();n=b&&a===b?n+1:0;a=b}})
 try{
  const ada=await auf('ada')
  /* 1 · An einem Gerät. Der Weg dorthin: die letzte Stufe beim gemeinsamen Lernen */
  await ada.evaluate(()=>zzSeite('Mila','lernen'));await ada.locator('#zzset .zzForm').waitFor();await ada.locator('#zzset [data-wo=hier]').click();await ada.selectOption('#zzL',LINIE);await ada.locator('#zzset [data-z="5"]').click();await ada.locator('#zzset [data-w=ich]').click();await ada.locator('#zzset [data-st=secret]').click()
  assert.deepEqual(await ada.evaluate(()=>[...document.querySelectorAll('#zzset [data-st]')].filter(b=>b.scrollWidth>b.clientWidth+1||b.getBoundingClientRect().height<43.5).map(b=>b.textContent)),[],'Alle Stufen sind ganz zu lesen'+at);await ganz(ada,'Startseite');await bild(ada,'start')
  await ada.evaluate(()=>{window.__los=0;gaLos=n=>window.__los++%n});await ada.locator('#zzset .btn.pri').click();await ada.locator('#gaZ').waitFor()
  // Vor dem Aufdecken steht nirgends etwas vom Auftrag
  let G=await auftrag(ada);const wer=G.wer==='w'?NAME.ada:'Mila';let seite=await ada.locator('#gaw').innerText();assert.ok(seite.includes(await T(ada,'ga.gib',{n:wer})),seite);assert.ok(!(await ada.locator('body').innerText()).includes(G.text)&&await ada.locator('#gaw .mini,#gaw svg.bd').count()===0,'Noch verdeckt'+at);await ganz(ada,'Weiterreichen');await bild(ada,'weiterreichen')
  await ada.locator('#gaZ').click();seite=await ada.locator('#gaw').innerText();assert.ok(seite.includes(G.text)&&seite.includes(await T(ada,'ga.psst',{n:wer==='Mila'?NAME.ada:'Mila'})),seite);await ganz(ada,'Auftrag');await bild(ada,'auftrag')
  await ada.locator('#gaZ').click();await ada.waitForFunction(()=>!document.getElementById('gaw')?.checkVisibility()&&mode==='duo');assert.equal(await sagt(ada),await T(ada,'ga.s'));assert.deepEqual(await stand(ada),['secret',0,false]);assert.equal(await ada.locator('.lgBar button').count(),0,'Am Brett keine Knöpfe')
  // Nachsehen geht, und wieder erst nach dem Tipp
  await taste(ada,'auftrag');await ada.locator('#gaZ').waitFor();assert.ok(!(await ada.locator('#gaw').innerText()).includes(G.text),'Wieder verdeckt'+at);await ada.locator('#gaw [data-x]').click();await ada.waitForFunction(()=>!document.getElementById('gaw')?.checkVisibility());await ruhig(ada)
  const U=await ada.evaluate(()=>ZZ.lern.l.uci)
  // Eine angetippte Figur hält die Seite fest. Sonst träfe der zweite Tipp ein anderes Feld.
  {const oben=()=>ada.evaluate(()=>[scrollY,Math.round($('board').getBoundingClientRect().top)]),vor=await oben();await feld(ada,U[0].slice(0,2));await ada.waitForFunction(()=>$('board').__cgCfg.selected);for(let i=0;i<4;i++){await ada.waitForTimeout(60);await ada.evaluate(()=>{MO.hin='';draw()});assert.deepEqual(await oben(),vor,'Beim Ziehen rollt nichts'+at)}await feld(ada,U[0].slice(0,2));await ada.waitForFunction(()=>!$('board').__cgCfg.selected);await ruhig(ada)}
  for(let i=0;i<G.i;i++)await zug(ada,U[i])
  // Statt des Auftrags der gelernte Zug: Der Trainer erinnert, mehr nicht
  await daneben(ada,G.soll);assert.equal(await sagt(ada),await T(ada,'ga.jetzt'));await zug(ada,G.u);assert.ok(!(await tasten(ada)).includes('auftrag'),'Nach dem Zug gibt es nichts mehr nachzusehen');assert.equal(await sagt(ada),'','Der Trainer verrät die Abweichung nicht')
  // Falsche Antwort, dann die richtige
  const f=await falsch(ada);await daneben(ada,f);assert.ok((await sagt(ada)).includes((await T(ada,'ga.nein',{m:'§',d:'§'})).split('§')[1].trim()),await sagt(ada));await bild(ada,'daneben')
  await zug(ada,G.ok[0]);assert.deepEqual(await stand(ada),['secret',G.i+2,true])
  const wort=await sagt(ada),san=await ada.evaluate(()=>gaZug(ZZ.lern.ga));for(const s of [await T(ada,G.art?'ga.schwach':'ga.anders',{m:san.m,l:san.l}),await T(ada,'ga.lern',{l:san.l}),await ada.evaluate(i=>lehrSie(zugText(ZZ.lern.l,i)),G.i)])assert.ok(wort.includes(s),'Erklärung nennt „'+s+'“: '+wort+at)
  assert.deepEqual(await ada.evaluate(()=>lmGet()),{},'Zählt nicht zum Lernstand');await ganz(ada,'Erklärung');await bild(ada,'erklaert')
  // Nochmal: ein anderer Auftrag. Farben tauschen: wieder ein Geheimauftrag
  await taste(ada,'nochmal');await ada.locator('#gaZ').waitFor();const H=await auftrag(ada);assert.notDeepEqual([H.i,H.u],[G.i,G.u],'Nicht gleich derselbe');await ada.locator('#gaZ').click();await ada.locator('#gaZ').click();await ada.waitForFunction(()=>!document.getElementById('gaw')?.checkVisibility());await ruhig(ada)
  // Auch eine andere gute Antwort zählt, und danach lässt sich weiterspielen
  await ada.evaluate(()=>{const L=ZZ.lern,x=gaListe(L).find(x=>x[3].includes(' '));L.ga=gaAus(x);for(const u of [...L.l.uci.slice(0,x[0]),x[1]])mvUci(ZZ.g,u);draw()});const K=await auftrag(ada);await zug(ada,K.ok[1]);assert.ok((await sagt(ada)).includes(await ada.evaluate(()=>{const G=ZZ.lern.ga,g=gaZug(G).g,n=u=>de(mvUci(new Chess(g.fen()),u).san);return T('ga.auch',{m:n(G.ok[1]),a:n(G.ok[0])})})),await sagt(ada))
  await taste(ada,'tausch');await ada.locator('#gaZ').waitFor();assert.deepEqual(await ada.evaluate(()=>[ZZ.ich,ZZ.lern.st]),['b','secret']);await ada.locator('#gaw [data-x]').click()
  await ada.evaluate(()=>spSelEnter())
  /* 2 · An zwei Geräten. Ben hat das Los, Ada erfährt nichts davon */
  const ben=await auf('ben'),holen=async()=>{for(const p of [ada,ben]){await p.evaluate(()=>zfTakt(0))}},beide=async n=>{await holen();for(const p of [ada,ben])await p.waitForFunction(n=>zzZahl()===n&&!ZZ.fern.offen,n)}
  for(const [los,nr] of [['ben',1],['ada',2]]){
   S.los=[los,nr];S.x={id:7,owner:'ada',other:'ben',side:'w',line:LINIE,half:10,stage:'secret',status:'on',moves:[],notes:{[los]:{s:nr}},run:1,rev:1}
   const hat=los==='ben'?ben:ada,sucht=los==='ben'?ada:ben;for(const [p,u] of [[ada,'ada'],[ben,'ben']]){await p.evaluate(d=>zfAuf(d),S.sicht(u));await p.waitForFunction(()=>mode==='duo'&&ZZ.fern&&ZZ.lern?.st==='secret')}
   const A=await auftrag(hat);assert.equal(A.wer,los==='ben'?'b':'w');assert.equal(await sagt(hat),A.text+' '+await T(hat,'ga.psst',{n:los==='ben'?NAME.ada:NAME.ben}));await bild(hat,'eigener-'+los)
   assert.equal(await auftrag(sucht),null);assert.equal(await sagt(sucht),await T(sucht,'ga.s'));assert.ok(!(await tasten(sucht)).includes('auftrag')&&!JSON.stringify(S.sicht(los==='ben'?'ada':'ben')).includes('"s"'),'Die andere Person weiß nichts'+at)
   for(const p of [ada,ben])await ruhig(p);const am=n=>(n%2?ben:ada);for(let i=0;i<A.i;i++){await zieh(am(i),U[i]);await beide(i+1)}
   assert.ok(!(await sagt(sucht)).includes(A.text));await zieh(hat,A.u);await beide(A.i+1);assert.equal(await sagt(sucht),'','Auch nach dem Zug bleibt der Trainer still'+at)
   // Nur wer sucht, sieht den eigenen Fehlversuch
   const g=await falsch(sucht);await daneben(sucht,g);await sucht.waitForFunction(()=>!ZZ.fern.notiz&&!ZZ.fern.laeuft);await holen();assert.equal(await hat.evaluate(()=>ZZ.lern.versuch),0)
   await zieh(sucht,A.ok[0]);await beide(A.i+2);const w=await sagt(ada);assert.equal(w,await sagt(ben),'Beide lesen dasselbe'+at);assert.ok(w.includes((await T(ada,'ga.gut',{m:'§'})).replace('§','').trim()),w)
   for(const p of [ada,ben])assert.deepEqual([await stand(p),await p.evaluate(()=>[zfFertig(ZZ.fern.d),zfZug(ZZ.fern.d),zfStatus(ZZ.fern.d),lmGet()])],[['secret',A.i+2,true],[true,false,await T(p,'zw.secret'),{}]],'Fertig, und niemand ist mehr am Zug'+at)
   await ganz(sucht,'Erklärung an zwei Geräten');await bild(sucht,'fern-'+los)
  }
  // Nochmal lost der Server neu, weiterspielen geht ab der Abweichung
  S.los=['ben',5];await ada.waitForFunction(()=>!ZZ.fern.laeuft);await taste(ada,'nochmal');await holen();for(const p of [ada,ben])await p.waitForFunction(()=>ZZ.lern?.st==='secret'&&zzZahl()===0);assert.ok(await auftrag(ben)&&!await auftrag(ada))
  assert.deepEqual(errors,[])
 }catch(e){e.message+=at;throw e}finally{for(const p of P)await p.context().close()}
}
