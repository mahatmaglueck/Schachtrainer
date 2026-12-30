/* Als Team zählen (Ticket 250): Züge beider am Stück ohne Fehler und Tipp, der gemeinsame Rekord je Eröffnung. An einem Gerät, am elektronischen Brett
   und an zwei Geräten mit dem nachgebauten Server aus tests/zuzweitfern-browser.cjs. Den echten prüft tests/pairs.php. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs'),{antworte}=require('./modi-browser.cjs'),{fake}=require('./brettgeraet-browser.cjs'),{neuerServer,NAME}=require('./zuzweitfern-browser.cjs')
const LINIE='e4|Italienisch (Giuoco Piano)',NEBEN='e4|Vierspringerspiel'
module.exports=async function alsteam(browser,out){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2,dorf3:3},pro:1,stgV:1,stg:99}})
 await Promise.all([[390,844,'light','de'],[1280,900,'dark','de'],[320,640,'light','ru']].map(r=>one(browser,out,...r)))
 console.log('PASS: Als Team: gemeinsam zählen, Fehler und Tipps beginnen von vorn, Rekord je Eröffnung, an einem und an zwei Geräten, elektronisches Brett')
}
async function one(browser,out,width,height,theme,lang){
 const S=neuerServer(),P=[],errors=[],at=' bei '+lang+' '+width
 const auf=async uid=>{const c=await browser.newContext({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE'}),p=await c.newPage();P.push(p);p.setDefaultTimeout(9000);p.on('pageerror',e=>errors.push(uid+' '+(e.stack||e.message)));await S.route(p,uid)
  await p.route(/\/api\/hero$/,async r=>{const a=await r.fetch(),j=await a.json();return r.fulfill({response:a,json:{...j,me:{id:uid,name:NAME[uid]}}})})
  await p.addInitScript(fake);await p.addInitScript(([l,uid,name])=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus','coach-on':'1','duo-co':'erna'}))if(localStorage.getItem('ot-'+k)==null)localStorage.setItem('ot-'+k,v);let c;Object.defineProperty(window,'__NC',{get:()=>c,set:v=>{c={...v,uid,name}},configurable:true})},[lang,uid,NAME[uid]])
  await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(lang==='de'?'':'?lang='+lang));await p.waitForFunction(()=>HJ.synced&&MEHR.da&&TDL.da);return p}
 const T=(p,k,o)=>p.evaluate(([k,o])=>T(k,o),[k,o]),bild=async(p,n)=>{if(out)await p.screenshot({path:path.join(out,`alsteam-${n}-${lang}-${width}-${theme}.jpg`),quality:88})},
  ganz=async(p,was)=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&[...document.querySelectorAll('#oside,#olabel')].every(e=>e.scrollWidth<=e.clientWidth+1)),was+' passt in die Breite'+at),
  feld=async(p,f)=>{const r=await p.evaluate(f=>{const o=document.querySelector('#board cg-board').getBoundingClientRect(),x='abcdefgh'.indexOf(f[0]),y=+f[1]-1;return[o.left+(flip?7.5-x:x+.5)*o.width/8,o.top+(flip?y+.5:7.5-y)*o.height/8]},f);await p.mouse.click(...r)},
  zieh=async(p,u)=>{await antworte(p);await feld(p,u.slice(0,2));await feld(p,u.slice(2,4))},stand=p=>p.evaluate(()=>[ZZ.lern?.st,zzZahl(),!!ZZ.lern?.fertig]),
  sagt=p=>p.evaluate(()=>$('otext').querySelector('.cotx>p')?.innerHTML.replace(/<br>/g,' ').replace(/&nbsp;/g,' ').replace(/\s+/g,' ').trim()||''),
  neben=p=>p.locator('#oside').textContent(),zahl=async(p,n,r)=>[await T(p,'zw.team.n',{n}),r&&await T(p,'zw.team.r',{n:r})].filter(Boolean).join(' · '),
  zeigt=async(p,n,r,was)=>{const soll=await zahl(p,n,r);await p.waitForFunction(t=>$('oside').textContent===t,soll).catch(async()=>assert.equal(await neben(p),soll,was+at))},
  daneben=async(p,u)=>{const v=await p.evaluate(()=>ZZ.lern.versuch);await zieh(p,u);await p.waitForFunction(v=>ZZ.lern.versuch===v+1,v)},
  taste=async(p,k)=>{const b=p.locator(`#spKreise [data-kr="${k}"]`);if(await b.isVisible())return b.click();await p.locator('#spKreise [data-krmehr]').click();await p.locator('#krMenue [data-km]',{hasText:await b.getAttribute('aria-label')}).click()}
 try{
  const ada=await auf('ada')
  // 1 · An einem Gerät: Die Stufe steht auf der Startseite zwischen „Auswendig“ und „Geheimauftrag“
  await ada.evaluate(()=>zzSeite('','lernen'));await ada.locator('#zzset .zzForm').waitFor();assert.deepEqual(await ada.evaluate(()=>[...document.querySelectorAll('#zzset [data-st]')].map(b=>b.dataset.st)),['see','tell','guide','recall','team','secret'])
  assert.deepEqual(await ada.evaluate(()=>[...document.querySelectorAll('#zzset [data-st]')].filter(b=>b.scrollWidth>b.clientWidth+1||b.getBoundingClientRect().height<43.5).map(b=>b.textContent)),[],'Alle Stufen sind lesbar und groß genug'+at)
  await ada.selectOption('#zzL',LINIE);await ada.locator('#zzset [data-z="3"]').click();await ada.fill('#zzN','Mila');await ada.locator('#zzset [data-st=team]').click();await ada.locator('#zzset [data-w=ich]').click();await ganz(ada,'Startseite');await bild(ada,'start')
  await ada.locator('#zzset .btn.pri').click();await ada.waitForFunction(()=>mode==='duo'&&ZZ.lern);const U=await ada.evaluate(()=>ZZ.lern.l.uci.slice(0,6)),zug=async u=>{const n=await ada.evaluate(()=>zzZahl());await zieh(ada,u);await ada.waitForFunction(n=>zzZahl()===n+1,n)}
  const elo=()=>ada.evaluate(()=>JSON.stringify([HJ.s.elo,HJ.s.eloN,HJ.s.xp])),vorher=await elo()
  assert.deepEqual([await stand(ada),await sagt(ada),await neben(ada)],[['team',0,false],await T(ada,'zw.s.team'),await zahl(ada,0)],'Noch kein Rekord'+at);assert.equal(await ada.evaluate(()=>extArrows().length),0,'Nichts wird gezeigt')
  // Beide zählen zusammen. Ein Fehler beginnt von vorn, und der Zug danach zählt nicht
  await zug(U[0]);await zug(U[1]);assert.equal(await neben(ada),await zahl(ada,2));await bild(ada,'zaehlt');await ganz(ada,'Übung');await daneben(ada,'a2a3');assert.equal(await neben(ada),await zahl(ada,0));await zug(U[2]);assert.equal(await neben(ada),await zahl(ada,0))
  // Ein Tipp auch
  await zug(U[3]);assert.equal(await neben(ada),await zahl(ada,1));await taste(ada,'tipp');assert.equal(await neben(ada),await zahl(ada,0));await zug(U[4]);assert.equal(await ada.evaluate(()=>ls.get('ot-duo-team')||''),'','Mittendrin steht noch kein Rekord fest');await zug(U[5])
  assert.deepEqual([await stand(ada),await neben(ada)],[['team',6,true],await zahl(ada,2,2)]);assert.ok((await sagt(ada)).includes(await T(ada,'zw.e.teamneu',{n:2})),await sagt(ada));await ganz(ada,'Ende');await bild(ada,'rekord')
  // Noch einmal, alles richtig: Der Rekord wächst. Auch mit getauschten Farben bleibt es die Stufe, und der Rekord gilt weiter
  await taste(ada,'nochmal');assert.equal(await neben(ada),await zahl(ada,0,2));for(const u of U)await zug(u);assert.ok((await sagt(ada)).includes(await T(ada,'zw.e.teamalle',{r:6})),await sagt(ada));await bild(ada,'alle')
  await taste(ada,'tausch');assert.deepEqual([await stand(ada),await ada.evaluate(()=>ZZ.ich),await neben(ada)],[['team',0,false],'b',await zahl(ada,0,6)]);await daneben(ada,'a2a3');for(const u of U)await zug(u);assert.ok((await sagt(ada)).includes(await T(ada,'zw.e.team',{n:5,r:6})),await sagt(ada));assert.equal(await neben(ada),await zahl(ada,5,6))
  assert.equal(await ada.locator('#spKreise .krGolden').textContent().then(t=>t.trim()),await T(ada,'zw.secret'),'Danach kommt der Geheimauftrag')
  // Je Eröffnung und je Person ein eigener. Keine Wertung, aber der eigene Lernstand wie beim Aufsagen
  assert.deepEqual(await ada.evaluate(([a,b])=>{const L=[];for(const [n,k] of [['Mila',a],['Mila',b],['Tom',a]]){zlStart(n,'w',{k,z:3,st:'team'});L.push(tmStand(ZZ.lern)[2])}return L},[LINIE,NEBEN]),[6,0,0]);assert.equal(await elo(),vorher,'Keine Wertung');assert.deepEqual(await ada.evaluate(()=>{const e=lmGet()['Italienisch (Giuoco Piano)'].learning['w:3'].attempts.at(-1);return[e.stage,e.passed]}),['recall',true])
  if(width===390)await brett(ada,{T,at,U,zahl,neben,sagt,bild})
  // 2 · Über die Nextcloud: Die Einladung sagt vorher, was beide sehen
  await ada.evaluate(()=>{ls.del?.('ot-duo-h-ich');goTab('spielen')});const ben=await auf('ben');S.x={id:++S.id,owner:'ada',other:'ben',side:'w',line:LINIE,half:6,stage:'team',status:'ask',moves:[],notes:{},run:1,rev:1}
  await ben.evaluate(()=>goTab('spielen'));await ben.evaluate(()=>soLoad().then(cpMalen));await ben.locator('#so-list [data-td^="pair-"]').click();await ben.locator('#zfJa').waitFor();const f=await ben.locator('#zfw').innerText();assert.ok(f.includes(await T(ben,'zf.nurteam'))&&!f.includes(await T(ben,'zf.nur')),f);await ganz(ben,'Einladung');await bild(ben,'einladung');await ben.locator('#zfJa').click();await ben.waitForFunction(()=>mode==='duo'&&ZZ.fern)
  await ada.evaluate(()=>soLoad().then(()=>zfGo(SO.pairs[0])));await ada.waitForFunction(()=>mode==='duo'&&ZZ.fern)
  const bis=async(p,n)=>{await p.evaluate(()=>zfTakt(0));await p.waitForFunction(n=>zzZahl()===n&&!ZZ.fern.offen,n)},wer=()=>S.x.moves.length%2===(S.x.side==='w'?0:1)?[ada,ben]:[ben,ada],fern=async u=>{const [p,q]=wer(),n=S.x.moves.length;await zieh(p,u);await bis(p,n+1);await bis(q,n+1)},
   beide=async(n,r,was)=>{for(const p of [ada,ben])await zeigt(p,n,r,was)},neu=async(p,q)=>{for(const x of [p,q]){await x.evaluate(()=>zfTakt(0));await x.waitForFunction(()=>ZZ.lern?.st==='team'&&!zzZahl()&&!ZZ.lern.fertig)}}
  await beide(0,0,'Der Rekord mit Mila gilt hier nicht');await fern(U[0]);await fern(U[1]);await beide(2,0,'Beide zählen zusammen')
  // Ada verzieht sich: Sie sieht es gleich, Ben erst mit dem Zug, und nie, was es war
  await daneben(ada,'a2a3');await zeigt(ada,0,0,'Ada fängt von vorn an');await ben.evaluate(()=>zfTakt(0));await ben.waitForTimeout(300);assert.equal(await neben(ben),await zahl(ben,2),'Ben merkt vor dem Zug nichts');await fern(U[2]);await beide(0,0,'Jetzt beginnt es bei beiden neu');assert.deepEqual(await ben.evaluate(()=>[Object.keys(ZZ.lern.fehl),JSON.stringify(ZZ.fern.d).includes('a2a3')]),[[],false])
  for(const u of U.slice(3))await fern(u);await beide(3,3,'Der Rekord steht bei beiden');for(const p of [ada,ben])assert.ok((await sagt(p)).includes(await T(p,'zw.e.teamneu',{n:3})),await sagt(p)+at);await bild(ada,'fern-ada');await bild(ben,'fern-ben')
  // Wer hinausgeht und wiederkommt, liest denselben Rekord, nur nicht mehr als neuen
  await ben.evaluate(()=>goTab('spielen'));await ben.evaluate(()=>soLoad().then(()=>zfGo(SO.pairs[0])));await ben.waitForFunction(()=>ZZ.on&&ZZ.lern?.fertig);await zeigt(ben,3,3,'Nach der Pause');assert.ok((await sagt(ben)).includes(await T(ben,'zw.e.team',{n:3,r:3})),await sagt(ben))
  // Farben getauscht und alles richtig
  await taste(ada,'tausch');await neu(ada,ben);await beide(0,3,'Er gilt auch mit getauschten Farben');for(const u of U)await fern(u);await beide(6,6,'Neuer Rekord');for(const p of [ada,ben])assert.ok((await sagt(p)).includes(await T(p,'zw.e.teamalle',{r:6})),await sagt(p)+at)
  assert.deepEqual(errors,[])
 }catch(e){throw Object.assign(e,{message:e.message+at+' '+errors.join('\n')})}finally{for(const p of P)await p.context().close()}
}
/* Auf dem elektronischen Brett: Ein falscher Zug zählt, sobald die Figur steht, und danach beginnt es von vorn */
async function brett(p,{T,at,U,zahl,neben,sagt,bild}){
 await p.evaluate(k=>{
  const Z='.qkbpnRPrBNQK',nr=f=>(8-+f[1])*8+7-'abcdefgh'.indexOf(f[0])
  const B=window.B={setz:(f,x)=>FB.set(nr(f),Z.indexOf(x)),zieh:(u,x)=>{B.setz(u.slice(0,2),'.');B.setz(u.slice(2,4),x);FB.push()}}
  goTab('spielen');zlStart('Mila','w',{k,z:3,st:'team'})
  const b=document.createElement('button');b.id='los';b.textContent='los';b.onclick=()=>bgVerbinden();document.body.append(b);b.style.cssText='position:fixed;left:0;top:0;z-index:99999;width:44px;height:44px'},LINIE)
 await p.locator('#los').click();await p.waitForFunction(()=>BG.zustand==='an'&&BG.stellung);await p.evaluate(()=>$('los').remove())
 const zieh=async(u,n)=>{await p.evaluate(u=>{const x=ZZ.g.get(u.slice(0,2));B.zieh(u,x.color==='w'?x.type.toUpperCase():x.type)},u);if(n)await p.waitForFunction(n=>zzZahl()===n,n)}
 await zieh(U[0],1);await zieh('a7a6');await p.waitForFunction(()=>ZZ.lern.fehl[1]===1);assert.equal(await neben(p),await zahl(p,0,6),'Der Fehler am Brett zählt'+at);await bild(p,'brett');await p.evaluate(()=>B.zieh('a6a7','p'));await p.waitForFunction(()=>!EB.sperre).catch(()=>{})
 for(const [i,u] of U.slice(1).entries())await zieh(u,i+2)
 assert.equal(await neben(p),await zahl(p,4,6),'Vier Züge am Stück'+at);assert.ok((await sagt(p)).includes(await T(p,'zw.e.team',{n:4,r:6})),await sagt(p));await p.evaluate(()=>{FB.drop?.();goTab('heute')})
}
