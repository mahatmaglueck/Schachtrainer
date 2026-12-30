/* Eine Eröffnung zu zweit lernen (Ticket 244): ansehen, abwechselnd, auswendig, weiterspielen, Farben tauschen.
   Beide haben hier denselben Trainer, zwei verschiedene prüft tests/zweitrainer-browser.cjs. Am Bildschirm in drei Größen und auf dem elektronischen Brett. Der Trainer erklärt die Züge beider Farben, gezählt werden nur die eigenen. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs'),{antworte}=require('./modi-browser.cjs'),{fake}=require('./brettgeraet-browser.cjs')
module.exports=async function zuzweitlernen(browser,out){
 await Promise.all([[390,844,'light','de'],[1280,900,'dark','de'],[320,640,'light','ru']].map(r=>one(browser,out,...r)))
 console.log('PASS: Eröffnung zu zweit lernen: ansehen, abwechselnd, auswendig, Tipps, Lernstand, weiterspielen, Farben tauschen, elektronisches Brett')
}
async function one(browser,out,width,height,theme,lang){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2,dorf3:3},pro:1,stgV:1,stg:99}})
 const p=await browser.newPage({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE'}),errors=[],at=' bei '+lang+' '+width
 p.setDefaultTimeout(8000);p.on('pageerror',e=>errors.push(e.stack||e.message))
 const bild=async n=>{if(out)await p.screenshot({path:path.join(out,`zuzweitlernen-${n}-${lang}-${width}-${theme}.jpg`),quality:88})}
 try{
  await p.addInitScript(fake)
  await p.addInitScript(l=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus','coach-on':'1','duo-co':'erna'}))localStorage.setItem('ot-'+k,v)},lang)
  await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(lang==='de'?'':'?lang='+lang));await p.locator('#tdLos').waitFor();await p.waitForFunction(()=>HJ.synced&&MEHR.da)
  const T=(k,o)=>p.evaluate(([k,o])=>window.eval('T')(k,o),[k,o]),name=await p.evaluate(()=>hjName()),
   feld=async f=>{const r=await p.evaluate(f=>{const o=document.querySelector('#board cg-board').getBoundingClientRect(),x='abcdefgh'.indexOf(f[0]),y=+f[1]-1;return[o.left+(flip?7.5-x:x+.5)*o.width/8,o.top+(flip?y+.5:7.5-y)*o.height/8]},f);await p.mouse.click(...r)},
   zieh=async u=>{await antworte(p);await feld(u.slice(0,2));await feld(u.slice(2,4))},stand=()=>p.evaluate(()=>[ZZ.lern?.st,zzZahl(),!!ZZ.lern?.fertig]),
   zug=async u=>{const n=await p.evaluate(()=>zzZahl());await zieh(u);await p.waitForFunction(n=>zzZahl()===n+1,n)},sagt=()=>p.evaluate(()=>$('otext').querySelector('.cotx>p')?.innerHTML.replace(/<br>/g,' ').replace(/&nbsp;/g,' ').replace(/\s+/g,' ').trim()||''),
   daneben=async u=>{const v=await p.evaluate(()=>ZZ.lern.versuch);await zieh(u);await p.waitForFunction(v=>ZZ.lern.versuch===v+1,v)},
   pfeile=()=>p.evaluate(()=>extArrows().map(a=>a[1]).join()),taste=async k=>{const b=p.locator(`#spKreise [data-kr="${k}"]`);if(await b.isVisible())return b.click();await p.locator('#spKreise [data-krmehr]').click();await p.locator('#krMenue [data-km]',{hasText:await b.getAttribute('aria-label')}).click()},
   lm=()=>p.evaluate(()=>lmGet()),ganz=async was=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),was+' passt in die Breite'+at)
  // 1 · Der Weg dorthin: „Eröffnungen“, dort „Zu zweit lernen“. Die aufgeklappte Eröffnung ist schon gewählt
  await p.evaluate(()=>{goTab('train');lwPage(1)});await p.locator('#lwDuo').click();await p.locator('#zzset .zzForm').waitFor();assert.equal(await p.locator('#zzL').inputValue(),'e4|Sizilianisch (Najdorf)');assert.ok(await p.evaluate(()=>!$('zzTH').checkVisibility()),'Beim Lernen keine Uhr')
  await p.locator('#zzset [data-art=partie]').click();assert.ok(await p.evaluate(()=>$('zzTH').checkVisibility()&&!$('zzL').checkVisibility()));await p.locator('#zzset [data-art=lernen]').click()
  assert.deepEqual(await p.evaluate(()=>[...$('zzL').options].length),await p.evaluate(()=>DATA.reduce((n,d)=>n+d.lines.length,0)));await p.selectOption('#zzL','e4|Italienisch (Giuoco Piano)');assert.deepEqual(await p.locator('#zzZ button').evaluateAll(b=>b.map(x=>+x.dataset.z)),[3,5,7,9]);await p.fill('#zzN','Mila');await p.locator('#zzset [data-w=ich]').click()
  assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('#zzset button,#zzset input,#zzset select')].filter(b=>b.checkVisibility()&&b.getBoundingClientRect().height<43.5).map(b=>b.outerHTML)),[],'Alles ist groß genug zum Tippen'+at);await ganz('Startseite');await bild('start')
  await p.locator('#zzset .btn.pri').click();await p.waitForFunction(()=>mode==='duo'&&ZZ.lern)
  const U=await p.evaluate(()=>ZZ.lern.l.uci.slice(0,6)),erklaert=i=>p.evaluate(i=>lehrSie(zugText(ZZ.lern.l,i)),i)
  // 2 · Ansehen: Ein Pfeil zeigt den Zug, danach erklärt der Trainer ihn. Für Weiß und für Schwarz
  assert.deepEqual([await stand(),await pfeile(),await sagt()],[['see',0,false],U[0],await T('zw.s.see')]);assert.equal(await p.locator('#olabel').textContent(),await T('mt.theirturn',{n:name}));await daneben('d2d4');assert.deepEqual([await stand(),await sagt()],[['see',0,false],await T('zw.zeig',{m:'e4'})],'Ein anderer Zug gilt nicht'+at)
  for(const [i,u] of U.entries()){assert.equal(await pfeile(),u);await zug(u);const s=await sagt(),e=(await erklaert(i)).replace(/\s+/g,' ').trim();assert.ok(e.length>5&&s.includes(e.slice(0,25)),`Erklärung zu Zug ${i}: ${s}`+at);if(i===2){await ganz('Lektion');await bild('ansehen')}}
  assert.deepEqual(await stand(),['see',6,true]);assert.ok((await sagt()).includes(await T('zw.e.see')));assert.equal(await pfeile(),'');await zieh('f3e5');await p.waitForTimeout(200);assert.deepEqual([(await stand())[1],await p.evaluate(()=>$('board').__cg.getFen())],[6,await p.evaluate(()=>ZZ.g.fen().split(' ')[0])],'Danach ruht das Brett');assert.equal((await lm())['Italienisch (Giuoco Piano)'].learning['w:3'].seen,true);await ganz('Ende');await bild('geschafft')
  // Früheres noch einmal nachlesen
  await p.locator('.zzZuege [data-sk="1"]').click();assert.ok((await sagt()).includes((await erklaert(0)).slice(0,25)));await p.evaluate(()=>vwSet(6))
  // 3 · Abwechselnd: kein Pfeil. Ein falscher Zug bekommt einen Grund und die Figur, der zweite den ganzen Zug
  assert.equal(await p.locator('#spKreise .krGolden').textContent().then(t=>t.trim()),await T('zw.tell'));await taste('stufe');assert.equal((await stand())[0],'tell');await p.evaluate(()=>zlNochmal('guide'));assert.deepEqual([await stand(),await pfeile(),await sagt()],[['guide',0,false],'',await T('zw.s.guide')])
  await zug(U[0]);await daneben('d7d5');assert.deepEqual([await stand(),await p.evaluate(()=>hintSq),await sagt()],[['guide',1,false],'e7',await T('ol.also',{m:'e5'})]);await daneben('a7a6');assert.deepEqual([await pfeile(),await sagt()],[U[1],await T('zw.zeig',{m:'e5'})]);await bild('hinweis');await zug(U[1]);assert.equal(await p.evaluate(()=>hintSq),null)
  // Tipp: erst die Figur, dann der Zug
  await taste('tipp');assert.deepEqual([await p.evaluate(()=>hintSq),await pfeile()],['g1','']);await taste('tipp');assert.equal(await pfeile(),U[2]);for(const u of U.slice(2))await zug(u);assert.deepEqual(await stand(),['guide',6,true])
  let e=(await lm())['Italienisch (Giuoco Piano)'].learning['w:3'];assert.deepEqual([e.guided,e.attempts.at(-1).stage,e.attempts.at(-1).errors,e.attempts.at(-1).hints],[true,'guide',0,1],'Fehler und Tipps der anderen Person zählen nicht'+at)
  // 4 · Auswendig: Die Fehler der anderen Person stehen am Ende da, der eigene Lernstand bleibt fehlerfrei
  await taste('stufe');if((await stand())[0]==='guide')await taste('stufe');assert.deepEqual([await stand(),await sagt()],[['recall',0,false],await T('zw.s.recall')]);await zug(U[0]);assert.equal(await sagt(),'','Beim Aufsagen bleibt der Trainer still');await daneben('a7a6');assert.equal(await p.evaluate(()=>hintSq),null,'Auswendig wird nichts verraten');const f=await sagt();assert.ok(f.startsWith('a6')&&(lang==='de'||!/Theoriezug/.test(f)),f);for(const u of U.slice(1))await zug(u)
  assert.deepEqual(await stand(),['recall',6,true]);assert.ok((await sagt()).includes(await T('zw.e.fehl',{a:name,x:0,b:'Mila',y:1})),await sagt());e=(await lm())['Italienisch (Giuoco Piano)'].learning['w:3'];assert.deepEqual([e.days.length,e.attempts.at(-1).passed],[1,true])
  // Danach kommt der Geheimauftrag (tests/geheimauftrag-browser.cjs). Weiterspielen steht daneben
  assert.equal(await p.locator('#spKreise .krGolden').textContent().then(t=>t.trim()),await T('zw.secret'));assert.ok((await p.evaluate(()=>KS.L.map(x=>x.k))).includes('frei'));await bild('auswendig')
  // 5 · Farben tauschen: Es geht von vorn los, jetzt mit Schwarz unten. Was Schwarz lernt, ändert den Stand mit Weiß nicht
  await taste('tausch');assert.deepEqual([await stand(),await p.evaluate(()=>[ZZ.ich,flip])],[['see',0,false],['b',true]]);for(const u of U)await zug(u);const l2=(await lm())['Italienisch (Giuoco Piano)'].learning;assert.deepEqual([l2['w:3'],l2['b:3'].seen],[e,true])
  // 6 · Weiterspielen: eine freie Partie ab dieser Stellung, gespeichert wie jede andere zu zweit
  await taste('frei');assert.deepEqual(await p.evaluate(()=>[ZZ.lern,zzZahl(),!!zzOffen()]),[null,6,true]);await zug('d2d3');assert.equal(await p.evaluate(()=>zzZahl()),7);assert.equal(await p.locator('#otitle').textContent(),await T('zz.t'));assert.ok(await p.locator('#prepb').isVisible(),'Zurücknehmen ist wieder da')
  // Eine neue Lektion lässt die laufende Partie in Ruhe, erst Weiterspielen fragt
  await p.evaluate(()=>zlStart('Mila','w',{k:'e4|Vierspringerspiel',z:3,st:'recall'}));assert.equal(await p.evaluate(()=>zzOffen().m.length),7);for(const u of await p.evaluate(()=>ZZ.lern.l.uci.slice(0,6)))await zug(u);assert.ok((await sagt()).includes(await T('zw.e.recall')));assert.deepEqual(await p.evaluate(()=>[lmGet()['Vierspringerspiel'].n,lmGet()['Vierspringerspiel'].clean]),[1,false],'Ein Abschnitt ist noch nicht die ganze Variante')
  await taste('frei');if(!await p.getByText(await T('today.togame')).last().isVisible())await taste('frei');await p.getByText(await T('today.togame')).last().click();await p.waitForFunction(()=>!ZZ.lern&&zzZahl()===7);await p.evaluate(()=>goTab('heute'));assert.equal(await p.evaluate(()=>ZZ.on),false)
  // Faire Hilfe (#247): Jeder hat seine eigene. Sie steht neben dem Namen, geändert wird sie unter „Mehr“, und sie bleibt bei der Person
  await p.evaluate(()=>{for(const w of ['ich','gast'])ls.set('ot-duo-h-'+w,'wenig');goTab('spielen');zlStart('Mila','w',{k:'e4|Italienisch (Giuoco Piano)',z:3,st:'guide'})})
  const hilfe=()=>Promise.all(['#lgBot','#lgTop'].map(x=>p.locator(x+' .zlHilfe').innerText())),wahl=w=>taste('hilfe-'+w),W={};for(const h of ['viel','wenig','keine'])W[h]=await T('zw.h.'+h)
  const masse=()=>p.evaluate(()=>{const r=$('board').getBoundingClientRect();return[r.left,r.top+scrollY,r.width].map(Math.round)}),vor=await masse();assert.deepEqual(await hilfe(),[W.wenig,W.wenig]);assert.equal(await p.evaluate(()=>hintSq),null)
  assert.equal(await p.locator('.lgBar button').count(),0,'Am Brett nur Text'+at);await wahl('gast');await wahl('gast');await wahl('ich');assert.deepEqual(await hilfe(),[W.keine,W.viel]);assert.deepEqual(await masse(),vor,'Das Brett bleibt stehen'+at);await ganz('Hilfe je Spieler')
  // Weiß ohne Hilfe: kein Tipp, ein falscher Zug verrät nichts, erst nach dem dritten kommt der Zug
  assert.equal(await p.evaluate(()=>KS.L.some(x=>x.k==='tipp')),false);for(const u of ['d2d4','c2c4']){await daneben(u);assert.deepEqual(await p.evaluate(()=>[hintSq,extArrows().length]),[null,0])}await daneben('a2a3');assert.equal(await pfeile(),U[0]);await zug(U[0])
  // Schwarz mit viel Hilfe: Die Figur leuchtet sofort, ein Fehler zeigt den ganzen Zug
  assert.deepEqual([await p.evaluate(()=>hintSq),await pfeile(),await p.evaluate(()=>KS.L.some(x=>x.k==='tipp'))],['e7','',true]);await bild('hilfe');await daneben('a7a6');assert.equal(await pfeile(),U[1]);await zug(U[1]);assert.equal(await p.evaluate(()=>hintSq),null)
  // Farben tauschen: Die Hilfe bleibt bei der Person, auch beim nächsten Mal
  await p.evaluate(()=>zlNochmal('guide',true));assert.deepEqual([await hilfe(),await p.evaluate(()=>[ZZ.ich,hintSq])],[[W.keine,W.viel],['b','e2']]);await p.evaluate(()=>zlStart('Mila','w',{k:'e4|Italienisch (Giuoco Piano)',z:3,st:'recall'}));assert.deepEqual(await hilfe(),[W.keine,W.viel]);await p.evaluate(()=>{for(const w of ['ich','gast'])ls.set('ot-duo-h-'+w,'wenig')})
  // 7 · Jede Variante lässt sich in jeder Länge ganz durchspielen, mit einer Erklärung zu jedem Zug
  if(width===1280)assert.deepEqual(await p.evaluate(()=>{const L=[];goTab('spielen');for(const d of DATA)for(const l of d.lines){for(const st of ['see','recall']){const z=ST_LEARNING.sections(l,'w').at(-1);zlStart('Mila','b',{k:zlName(d,l),z,st});if(ZZ.lern.l!==l)L.push(l.name+' nicht gefunden');for(const u of l.uci)zzZug(u);if(!ZZ.lern.fertig||zzZahl()!==l.uci.length)L.push(l.name+' '+st)}l.uci.forEach((_,i)=>{if(!zugText(l,i))L.push(l.name+' ohne Erklärung '+i)})}zzWeg();goTab('heute');return L}),[])
  if(width===390)await brett(p,{T,at,bild,U,sagt})
  assert.deepEqual(errors,[])
 }catch(e){throw Object.assign(e,{message:e.message+at+' '+errors.join('\n')})}finally{await p.close()}
}
/* Dieselbe Lektion auf dem elektronischen Brett: Der gezeigte Zug leuchtet, ein falscher wird zurückgestellt, dann leuchtet die Figur */
async function brett(p,{T,at,bild,U,sagt}){
 await p.evaluate(()=>{
  const Z='.qkbpnRPrBNQK',nr=f=>(8-+f[1])*8+7-'abcdefgh'.indexOf(f[0])
  const B=window.B={setz:(f,x)=>FB.set(nr(f),Z.indexOf(x)),zieh:(u,x)=>{B.setz(u.slice(0,2),'.');B.setz(u.slice(2,4),x);FB.push()},stell:fen=>{[...ebStellung(fen)].forEach((x,i)=>B.setz(bgFeld(i),x));FB.push()},
   lichter:()=>{const b=(FB.sent.filter(x=>x.startsWith('0a 08')).at(-1)||'0a 08 00 00 00 00 00 00 00 00').split(' ').slice(2).map(x=>parseInt(x,16)),L=[];for(let i=0;i<64;i++)if(b[i>>3]&1<<(i%8))L.push('hgfedcba'[i%8]+(8-(i>>3)));return L.sort().join()}}
  goTab('spielen');zlStart('Mila','w',{k:'e4|Italienisch (Giuoco Piano)',z:3,st:'see'})
  const b=document.createElement('button');b.id='los';b.textContent='los';b.onclick=()=>bgVerbinden();document.body.append(b);b.style.cssText='position:fixed;left:0;top:0;z-index:99999;width:44px;height:44px'})
 await p.locator('#los').click();await p.waitForFunction(()=>BG.zustand==='an'&&BG.stellung);await p.evaluate(()=>$('los').remove())
 const licht=async(L,was)=>{const t=[...L].sort().join();await p.waitForFunction(t=>B.lichter()===t,t).catch(async()=>assert.equal(await p.evaluate(()=>B.lichter()),t,was+at))},figur=u=>p.evaluate(u=>{const x=ZZ.g.get(u.slice(0,2));return x.color==='w'?x.type.toUpperCase():x.type},u),
  zieh=async u=>p.evaluate(([u,x])=>B.zieh(u,x),[u,await figur(u)]),zahl=n=>p.waitForFunction(n=>zzZahl()===n,n)
 for(const [i,u] of U.entries()){await licht([u.slice(0,2),u.slice(2,4)],'Der gezeigte Zug leuchtet '+u);await zieh(u);await zahl(i+1)}
 await licht([],'Am Ende ist alles dunkel');assert.equal(await p.evaluate(()=>ZZ.lern.fertig),true)
 // Nächste Stufe: aufbauen, dann ein falscher Zug von Schwarz
 await p.evaluate(()=>zlNochmal('guide'));assert.equal(await p.evaluate(()=>zzZahl()),0);await p.evaluate(()=>B.stell(new Chess().fen()));await licht([],'Nichts verraten');await zieh(U[0]);await zahl(1)
 await zieh('a7a6');await p.waitForFunction(()=>ZZ.lern.fehl[1]===1);assert.equal(await sagt(),await T('ol.other',{m:'a6'}));await licht(['a7','a6'],'Die falsche Figur leuchtet');await p.waitForTimeout(900);assert.deepEqual(await p.evaluate(()=>[ZZ.lern.fehl[1],zzZahl()]),[1,1],'Ein Fehler zählt einmal'+at);await bild('brett')
 await p.evaluate(()=>B.zieh('a6a7','p'));await licht(['e7'],'Jetzt leuchtet die richtige Figur');await zieh(U[1]);await zahl(2);await licht([],'Danach ist es dunkel');for(const [i,u] of U.slice(2).entries()){await zieh(u);await zahl(i+3)}
 // Weiterspielen auf dem Brett, ohne etwas umzustellen
 assert.equal(await p.evaluate(()=>ZZ.lern.fertig),true);await p.evaluate(()=>{ls.set('ot-duo','null');zlFrei()});await zieh('d2d3');await zahl(7);assert.equal(await p.evaluate(()=>ZZ.lern),null)
}
