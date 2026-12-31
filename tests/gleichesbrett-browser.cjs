/* Zwei Handys, ein elektronisches Brett (Ticket 302): Adas Gerät ist verbunden und meldet beide Farben, Ben ist wie auf dem iPhone ohne Bluetooth dabei.
   Beide müssen zusagen, und jeder erfährt nur das Eigene. Was der echte Server dabei erlaubt, prüft tests/pairs.php. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs'),{fake}=require('./brettgeraet-browser.cjs'),{neuerServer,NAME}=require('./zuzweitfern-browser.cjs')
const LINIE='e4|Italienisch (Giuoco Piano)'
module.exports=async function gleichesbrett(browser,out){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2,dorf3:3},pro:1,stgV:1,stg:99}})
 await Promise.all([[390,844,'light','de'],[320,640,'light','ru'],[1280,800,'dark','de']].map(r=>one(browser,out,...r)))
 console.log('PASS: Zwei Handys an einem Brett: Zusage, Züge beider Farben, Fehler nur am eigenen Gerät, Geheimauftrag, Falle stellen, ohne Netz, wieder getrennt')
}
async function one(browser,out,width,height,theme,lang){
 const S=neuerServer(),P=[],errors=[],at=' bei '+lang+' '+width
 const auf=async uid=>{const c=await browser.newContext({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE'}),p=await c.newPage();P.push(p);p.setDefaultTimeout(9000);p.on('pageerror',e=>errors.push(uid+' '+(e.stack||e.message)));await S.route(p,uid)
  await p.route(/\/api\/hero$/,async r=>{const a=await r.fetch(),j=await a.json();return r.fulfill({response:a,json:{...j,me:{id:uid,name:NAME[uid]}}})})
  if(uid==='ada')await p.addInitScript(fake);else await p.addInitScript(()=>Object.defineProperty(Navigator.prototype,'bluetooth',{get:()=>undefined,configurable:true}))
  await p.addInitScript(([l,uid,name])=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus','coach-on':'1'}))if(localStorage.getItem('ot-'+k)==null)localStorage.setItem('ot-'+k,v);let c;Object.defineProperty(window,'__NC',{get:()=>c,set:v=>{c={...v,uid,name}},configurable:true})},[lang,uid,NAME[uid]])
  await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(lang==='de'?'':'?lang='+lang));await p.waitForFunction(()=>HJ.synced&&MEHR.da&&TDL.da);return p}
 const T=(p,k,o)=>p.evaluate(([k,o])=>T(k,o),[k,o]),bild=async(p,n)=>{if(out)await p.screenshot({path:path.join(out,`gleichesbrett-${n}-${lang}-${width}-${theme}.jpg`),quality:88})},
  ganz=async(p,was)=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),was+' passt in die Breite'+at),
  text=p=>p.evaluate(()=>$('otext').textContent.replace(/\s+/g,' ')),sagt=p=>p.evaluate(()=>$('otext').querySelector('.cotx>p')?.innerHTML.replace(/<br>/g,' ').replace(/&nbsp;/g,' ').replace(/\s+/g,' ').trim()||''),
  tasten=p=>p.evaluate(()=>KS.L.map(x=>x.k)),bis=async(p,n)=>{await p.evaluate(()=>zfTakt(0));await p.waitForFunction(n=>zzZahl()===n&&!ZZ.fern.offen,n)},
  taste=async(p,k)=>{const b=p.locator(`#spKreise [data-kr="${k}"]`);if(await b.isVisible())return b.click();await p.locator('#spKreise [data-krmehr]').click();await p.locator('#krMenue [data-km]',{hasText:await b.getAttribute('aria-label')}).click()},
  lm=p=>p.evaluate(()=>lmGet()['Italienisch (Giuoco Piano)']?.learning||{}),tisch=async(p,L)=>{await p.evaluate(()=>zfTakt(0));await p.waitForFunction(L=>String(gbStand())===L,String(L))}
 try{
  const [ada,ben]=await Promise.all(['ada','ben'].map(auf))
  S.x={id:7,owner:'ada',other:'ben',side:'w',line:LINIE,half:6,stage:'guide',status:'on',moves:[],notes:{ada:{h:'wenig'},ben:{h:'wenig'}},run:1,rev:1}
  for(const p of [ada,ben]){await p.evaluate(()=>goTab('spielen'));await p.evaluate(()=>soLoad().then(cpMalen));await p.locator('#so-list [data-td^="pair-"]').click();await p.waitForFunction(()=>mode==='duo'&&ZZ.fern)}
  const U=await ada.evaluate(()=>ZZ.lern.l.uci.slice(0,6))
  // 1 · Ohne verbundenes Brett fragt niemand von selbst, beide können aber darum bitten. Mit Brett fragt Ada, bei Ben steht die Frage mit einem goldenen Ja.
  for(const [p,n] of [[ada,'ben'],[ben,'ada']])assert.deepEqual(await p.evaluate(()=>KS.L.filter(x=>x.k.startsWith('brett')).map(x=>[x.k,x.t])),[['brett',await T(p,'zf.b.ueber',{n:NAME[n]})]]);await verbinde(ada);await ada.waitForFunction(()=>KS.L.some(x=>x.k==='brettja'));assert.ok((await text(ada)).includes(await T(ada,'zf.b.selbst',{n:NAME.ben})),'Die Frage kommt mit dem Brett von selbst');assert.equal((await tasten(ben)).includes('brettja'),false);await ganz(ada,'Frage von selbst');await bild(ada,'selbst')
  // Ein Nein gilt: Die Frage kommt nicht wieder, auch nicht, wenn das Brett kurz weg war. Der Weg von Hand bleibt.
  await taste(ada,'brettnein');await ada.evaluate(()=>draw());assert.deepEqual((await tasten(ada)).filter(k=>k.startsWith('brett')),['brett']);assert.equal((await text(ada)).includes(await T(ada,'zf.b.selbst',{n:NAME.ben})),false);assert.equal(S.posts.some(x=>x[2].endsWith('/table')),false,'Ein Nein geht niemanden etwas an');await ada.evaluate(()=>bgSagen('zustand','an'));assert.equal(await ada.evaluate(()=>gbSelbst()),false)
  await taste(ada,'brett');await tisch(ada,[2,0]);await tisch(ben,[0,2]);assert.ok((await text(ben)).includes(await T(ben,'zf.b.frage',{n:NAME.ada})),await text(ben));assert.equal((await ben.locator('#spKreise .krGolden').textContent()).trim(),await T(ben,'zf.b.ja'));assert.equal(await ben.locator('#spKreise [data-kr=brettnein]').isVisible(),true,'Das Nein steht daneben');assert.ok((await ben.locator('#spKreise .krGolden').boundingBox()).width>90,'Das Ja behält seinen Text'+at);await ganz(ben,'Frage');await bild(ben,'frage')
  // Solange Ben nicht zugesagt hat, zählt vom Brett nur Adas Farbe.
  assert.equal(await ada.evaluate(()=>!!ebSpiel().beide),false);await taste(ben,'brettja');await tisch(ben,[1,2]);await tisch(ada,[2,1]);assert.ok((await text(ben)).includes(await T(ben,'zf.b.da',{n:NAME.ada})));assert.ok((await text(ada)).includes(await T(ada,'zf.b.ich')));assert.equal(await ada.evaluate(()=>ebSpiel().beide),true);await ganz(ben,'Zusage');await bild(ben,'dabei')
  // 2 · Beide ziehen nur am Brett. Adas Gerät meldet beide Züge, bei Ben kommen sie an.
  const zieh=(u,x)=>ada.evaluate(([u,x])=>B.zieh(u,x),[u,x]),posts=()=>S.posts.filter(x=>x[2].endsWith('/move'))
  await zieh(U[0],'P');await bis(ada,1);await zieh(U[1],'p');await bis(ada,2);await bis(ben,2);assert.deepEqual(posts().map(x=>[x[0],x[3].move]),[['ada',U[0]],['ada',U[1]]]);assert.equal((await text(ben)).includes(await T(ben,'zf.b.da',{n:NAME.ada})),false,'Der Satz geht mit dem ersten Zug')
  await zieh(U[2],'N');await bis(ada,3);await bis(ben,3)
  // 3 · Ben greift am Brett daneben. Sein Gerät hilft ihm, bei Ada steht nichts davon, und sie bekommt auch später nichts geschickt.
  const vorher=await sagt(ada);await zieh('b8a6','n');await ada.waitForFunction(()=>ZZ.fern.gast.f[3]===1&&!ZZ.fern.notiz&&!ZZ.fern.laeuft);assert.deepEqual([S.x.notes.ben.f,S.x.notes.ben.m],[{3:1},'b8a6']);await ben.evaluate(()=>zfTakt(0));await ben.waitForFunction(()=>ZZ.lern.fehl[3]===1);assert.equal(await ben.evaluate(()=>ZZ.lern.versuch),1);assert.notEqual(await sagt(ben),'');await bild(ben,'daneben');await bild(ada,'daneben-ada')
  assert.equal(await sagt(ada),vorher,'Bei Ada sagt niemand etwas dazu');assert.deepEqual(await ada.evaluate(()=>[ZZ.lern.fehl,ZZ.lern.versuch,hintSq,ZZ.lern.pfeil]),[{},0,null,'']);assert.equal(JSON.stringify(S.sicht('ada')).includes('b8a6'),false)
  // Zurück und richtig. Der Fehlversuch zählt einmal, auch wenn Bens Gerät noch öfter nachfragt.
  await ada.evaluate(()=>{B.setz('a6','.');B.setz('b8','n');FB.push()});await ada.waitForFunction(()=>EB.da);await zieh(U[3],'n');await bis(ada,4);await bis(ben,4);await bis(ben,4);assert.deepEqual(await ben.evaluate(()=>ZZ.lern.fehl),{3:1})
  // Ein eigener Tipp von Ada leuchtet nicht am gemeinsamen Brett, Ben sähe ihn sonst mit.
  await taste(ada,'tipp');await ada.waitForFunction(()=>hintSq);await ada.waitForTimeout(200);assert.equal(await ada.evaluate(()=>B.lichter()),'');assert.equal(JSON.stringify(S.sicht('ben')).includes('"t":[4]'),false)
  // 4 · Ohne Netz geht es am Brett weiter. Danach kommen beide Züge in der richtigen Reihenfolge an.
  S.aus=true;await zieh(U[4],'B');await ada.waitForFunction(()=>zzZahl()===5);await zieh(U[5],'b');await ada.waitForFunction(()=>zzZahl()===6&&ZZ.fern.schlange.length===1);S.aus=false;await bis(ada,6);await bis(ben,6);assert.deepEqual(S.x.moves,U)
  const l=[(await lm(ada))['w:3'].attempts,(await lm(ben))['b:3'].attempts];assert.deepEqual(l.map(x=>[x.length,x[0].errors]),[[1,0],[1,1]],'Jeder Stand zählt nur das Eigene')
  // 5 · Geheimauftrag bei Ben: Adas Gerät weiß nichts davon und nimmt die Abweichung vom Brett trotzdem an.
  S.los=['ben',1];S.x.stage='team';S.x.rev++;for(const p of [ada,ben])await p.evaluate(()=>zfTakt(0));await ben.waitForFunction(()=>ZZ.lern.st==='team'&&ZZ.lern.fertig);await taste(ben,'stufe');for(const p of [ada,ben]){await p.evaluate(()=>zfTakt(0));await p.waitForFunction(()=>ZZ.lern?.st==='secret'&&!zzZahl())}
  assert.deepEqual([await ada.evaluate(()=>ZZ.lern.ga||null),await ada.evaluate(()=>gbMeldet())],[null,true],'Das gemeinsame Brett gilt weiter');const G=await ben.evaluate(()=>ZZ.lern.ga);await ada.evaluate(()=>{B.stellung(new Chess().fen());FB.push()});await ada.waitForFunction(()=>EB.da)
  for(let i=0;i<G.i;i++){await setz(ada,U[i]);await bis(ada,i+1)}await setz(ada,G.u);await bis(ada,G.i+1);await bis(ben,G.i+1);assert.equal(await ada.evaluate(()=>ZZ.lern.ga?.u),G.u);await setz(ada,G.ok[0]);await bis(ada,G.i+2);await bis(ben,G.i+2);for(const p of [ada,ben])assert.equal(await p.evaluate(()=>ZZ.lern.fertig),true)
  // Beim Ansehen leuchtet der nächste Zug beider Farben, auch gleich nach dem eigenen.
  {Object.assign(S.x,{stage:'see',moves:[],run:S.x.run+1,rev:S.x.rev+1});for(const p of [ada,ben]){await p.evaluate(()=>zfTakt(0));await p.waitForFunction(()=>ZZ.lern?.st==='see'&&!zzZahl())}await ada.evaluate(()=>{B.stellung(new Chess().fen());FB.push()});await ada.waitForFunction(()=>EB.da)
   for(let i=0;i<3;i++){await ada.waitForFunction(L=>B.lichter()===L,U[i].match(/../g).sort().join());await setz(ada,U[i]);await bis(ada,i+1)}}
  // Falle stellen (#248): Am gemeinsamen Brett leuchtet, was ohnehin beide als Pfeil sehen. Köder, Entscheidung und Adas eigener Tipp bleiben dunkel.
  {Object.assign(S.x,{line:'falle|schaefer',half:7,stage:'trap',side:'w',moves:[],run:S.x.run+1,rev:S.x.rev+1});for(const p of [ada,ben]){await p.evaluate(()=>zfTakt(0));await p.waitForFunction(()=>ZZ.lern?.st==='trap'&&!zzZahl())}
   await ada.locator('#faZ').click();await ada.waitForFunction(()=>!document.getElementById('faw').checkVisibility());assert.equal(await ben.locator('#faw').count(),0);await ada.evaluate(()=>{B.stellung(new Chess().fen());FB.push()});await ada.waitForFunction(()=>EB.da)
   const F=await ada.evaluate(()=>({...ZZ.lern.l.falle,u:ZZ.lern.l.uci})),licht=L=>ada.waitForFunction(L=>B.lichter()===L,L)
   for(let i=0;i<F.b;i++){await licht(F.u[i].match(/../g).sort().join());await setz(ada,F.u[i]);await bis(ada,i+1)}
   await licht('');await taste(ada,'tipp');await ada.waitForFunction(()=>hintSq);await ada.waitForTimeout(200);assert.equal(await ada.evaluate(()=>B.lichter()),'','Der Köder leuchtet nicht');await setz(ada,F.u[F.b]);await bis(ada,F.b+1);await bis(ben,F.b+1);await ada.waitForTimeout(200);assert.equal(await ada.evaluate(()=>B.lichter()),'','Ben entscheidet ohne Hilfe')
   await setz(ada,F.ok[1]);await bis(ada,F.b+2);await bis(ben,F.b+2);for(const p of [ada,ben])assert.equal(await p.evaluate(()=>ZZ.lern.fertig&&faErkannt(gaZuege(),ZZ.lern.l)),true)}
  // 6 · Ben sagt, dass sie nicht mehr zusammensitzen: Vom Brett zählt wieder nur Adas Farbe, und der Server nimmt Bens Züge nur von Ben.
  await taste(ben,'brett');await tisch(ben,[0,0]);await tisch(ada,[0,0]);assert.equal(await ada.evaluate(()=>gbMeldet()),false)
  // 7 · Ben möchte wieder über Adas Brett spielen. Es ist verbunden, also geht es gleich los, und Ada wird nicht noch einmal gefragt.
  await ada.evaluate(()=>{window.__gefragt=0;const d0=draw;draw=function(){d0();if(KS.L.some(x=>x.k==='brettja'))__gefragt++}});await taste(ben,'brett');await tisch(ada,[2,1]);await tisch(ben,[1,2]);assert.deepEqual(await ada.evaluate(()=>[__gefragt,gbMeldet(),ebSpiel().beide]),[0,true,true]);assert.ok((await text(ada)).includes(await T(ada,'zf.b.ich')));assert.ok((await text(ben)).includes(await T(ben,'zf.b.da',{n:NAME.ada})));await bild(ada,'ohne-rueckfrage')
  // Auch Ada kann es jederzeit beenden
  await taste(ada,'brett');await tisch(ada,[0,0]);await tisch(ben,[0,0]);await ada.evaluate(()=>draw());assert.deepEqual(await ada.evaluate(()=>gbStand()),[0,0])
  assert.deepEqual(errors,[])
 }catch(e){if(out)for(const [i,p] of P.entries())await p.screenshot({path:path.join(out,`gleichesbrett-rot${i}-${lang}-${width}.png`)}).catch(()=>{});throw Object.assign(e,{message:e.message+at+' '+errors.join('\n')})}finally{await Promise.all(P.map(p=>p.context().close()))}
}
// Das nachgestellte Brett: ein Zug, eine ganze Stellung und was gerade leuchtet
async function verbinde(p){
 await p.evaluate(()=>{const Z='.qkbpnRPrBNQK',nr=f=>(8-+f[1])*8+7-'abcdefgh'.indexOf(f[0]),B=window.B={setz:(f,x)=>FB.set(nr(f),Z.indexOf(x)),zieh:(u,x)=>{B.setz(u.slice(0,2),'.');B.setz(u.slice(2,4),x);FB.push()},
   stellung:fen=>{const s=ebStellung(fen);for(let i=0;i<64;i++)B.setz(bgFeld(i),s[i])},
   lichter:()=>{const b=(FB.sent.filter(x=>x.startsWith('0a 08')).at(-1)||'0a 08 00 00 00 00 00 00 00 00').split(' ').slice(2).map(x=>parseInt(x,16)),L=[];for(let i=0;i<64;i++)if(b[i>>3]&1<<(i%8))L.push('hgfedcba'[i%8]+(8-(i>>3)));return L.sort().join()}}
  const b=document.createElement('button');b.id='los';b.textContent='los';b.onclick=()=>bgVerbinden();document.body.append(b);b.style.cssText='position:fixed;left:0;top:0;z-index:99999;width:44px;height:44px'})
 await p.locator('#los').click();await p.waitForFunction(()=>BG.zustand==='an'&&BG.stellung);await p.evaluate(()=>$('los').remove())
}
// Einen Zug aus der laufenden Stellung auf dem Brett ausführen, auch Rochade und Schlagen
const setz=(p,u)=>p.evaluate(u=>{const g=new Chess(ZZ.g.fen());mvUci(g,u);B.stellung(g.fen());FB.push()},u)
Object.assign(module.exports,{verbinde,setz})
