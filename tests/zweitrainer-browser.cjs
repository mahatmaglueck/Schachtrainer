/* Zwei Trainer (Ticket 249): Jede Person hat ihren eigenen. Es ist immer klar, wer spricht und wen er meint, und ab und zu necken sich beide.
   An einem Gerät, im Gespräch neben dem elektronischen Brett und über Nextcloud mit zwei Konten. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs'),{antworte}=require('./modi-browser.cjs'),{neuerServer,NAME}=require('./zuzweitfern-browser.cjs')
const LINIE='e4|Italienisch (Giuoco Piano)',DONE={dorf1:1,dorf2:2,dorf3:3}
module.exports=async function zweitrainer(browser,out){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:DONE,pro:1,stgV:1,stg:99}})
 await Promise.all([[390,844,'light','de'],[1280,900,'dark','de'],[320,640,'light','ru']].map(r=>hier(browser,out,...r)))
 await fern(browser,out)
 console.log('PASS: Zwei Trainer: Wahl aus den freigeschalteten, jeder spricht mit seinem Schützling, Tabelle der Neckereien, Nextcloud')
}
const start={stgall:'1',hjlock:'0',view:'heute',fx:'aus','coach-on':'1',coach:'theo'}
async function hier(browser,out,width,height,theme,lang){
 const p=await browser.newPage({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE'}),errors=[],at=' bei '+lang+' '+width
 p.setDefaultTimeout(8000);p.on('pageerror',e=>errors.push(e.stack||e.message))
 const bild=async n=>{if(out)await p.screenshot({path:path.join(out,`zweitrainer-${n}-${lang}-${width}-${theme}.jpg`),quality:88})}
 try{
  await p.addInitScript(o=>{for(const [k,v] of Object.entries(o))localStorage.setItem('ot-'+k,v)},{...start,lang})
  await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(lang==='de'?'':'?lang='+lang));await p.waitForFunction(()=>HJ.synced&&MEHR.da)
  const T=(k,o)=>p.evaluate(([k,o])=>window.eval('T')(k,o),[k,o]),me=await p.evaluate(()=>hjName()),name=id=>p.evaluate(id=>exCo(id).n,id),
   ganz=async was=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),was+' passt in die Breite'+at),
   // Wer spricht zu wem: aus der Blase, wie sie dasteht
   blase=()=>p.evaluate(()=>{const e=$('otext').querySelector('.cobub');return e?[e.dataset.voice,e.querySelector('.zcWen')?.textContent||'',e.querySelector('b').textContent]:null}),
   neck=()=>p.evaluate(()=>{const e=$('otext').querySelector('.zcNeck');return e?[e.querySelector('b').textContent.trim(),e.querySelector('p').textContent]:null}),
   spiel=u=>p.evaluate(u=>zzZug(u),u),fuer=n=>T('zc.fuer',{n}),alle=await T('zc.alle')
  // 1 · Wahl auf der Startseite: nur Freigeschaltete, ohne eigene Wahl ein anderer als der eigene
  await p.evaluate(()=>{goTab('spielen');zzSeite('Mila','lernen')});await p.locator('#zcWahl').waitFor();assert.equal(await p.locator('#zcWahl [data-co2]').count(),5)
  assert.equal(await p.locator('#zcH').textContent(),await T('zc.wahl',{n:'Mila',t:await T('kz.co.gustav')}));await p.locator('[data-co2=erna]').click();assert.equal(await p.locator('#zcH').textContent(),await T('zc.wahl',{n:'Mila',t:await T('kz.co.erna')}));assert.equal(await p.locator('#zcWahl [aria-pressed=true]').getAttribute('data-co2'),'erna')
  assert.deepEqual(await p.locator('#zcWahl [data-co2]').evaluateAll(b=>b.filter(x=>x.getBoundingClientRect().height<43.5||x.getBoundingClientRect().width<43.5).length),0,'groß genug zum Tippen'+at);await p.locator('#zcWahl').scrollIntoViewIfNeeded();await ganz('Wahl');await bild('wahl')
  await p.locator('#zzset [data-art=partie]').click();assert.equal(await p.locator('#zcWahl').isVisible(),false,'In einer Partie gibt es keinen Trainer');await p.evaluate(()=>SEITEN.stack.at(-1)?.__close?.(true))
  // Gesperrte stehen nicht da und gelten auch nicht, wenn sie noch gemerkt sind
  assert.deepEqual(await p.evaluate(()=>{const a=hjLocked;hjLocked=id=>['erna','irina'].includes(id);const r=[zcFrei().map(c=>c.id),zcGast().id];hjLocked=id=>id!=='gustav';const s=[zcFelder(),zcGast().id];hjLocked=a;return[r,s]}),[[['gustav','theo','fridolin'],'gustav'],['','gustav']])
  // 2 · Am Brett: Theo spricht mit Weiß, Erna mit Schwarz. Anfang und Ende gelten beiden
  const los=(st,s,k=LINIE,z=7)=>p.evaluate(([st,s,k,z])=>{zlStart('Mila','w',{k,z,st});ZZ.lern.los=s;draw()},[st,s,k,z])
  await los('see',0);const U=await p.evaluate(()=>ZZ.lern.l.uci.slice(0,14));assert.deepEqual((await blase()).slice(0,2),['theo',alle]);assert.ok((await blase())[2].startsWith(await name('theo')));await ganz('Anfang');await bild('anfang')
  await spiel('d2d4');assert.deepEqual((await blase()).slice(0,2),['theo',await fuer(me)],'Ein Hinweis gilt der Person am Zug'+at);await spiel(U[0]);assert.deepEqual((await blase()).slice(0,2),['theo',await fuer(me)],'Die Erklärung gilt der, die gezogen hat'+at)
  await spiel('a7a6');assert.deepEqual((await blase()).slice(0,2),['erna',await fuer('Mila')]);await spiel(U[1]);assert.deepEqual((await blase()).slice(0,2),['erna',await fuer('Mila')])
  // 3 · Neckerei nach dem dritten Zug, die Antwort nach dem vierten, dann ist wieder Ruhe
  const e=await p.evaluate(()=>tdKurz(trRaw(ZZ.lern.l.name))),kurz=id=>T('kz.co.'+id);assert.equal(await neck(),null);await spiel(U[2]);assert.deepEqual(await neck(),[await name('theo'),await T('zc.eroeffnung.theo',{n:await kurz('erna'),e})]);await ganz('Neckerei');
  // Erst die Frage des Trainers, dann die Neckerei
  assert.deepEqual(await p.evaluate(()=>[!!MO.f,$('otext').querySelector('.zcNeck').checkVisibility()]),[true,false]);await antworte(p);await p.evaluate(()=>{if(MO.f)moAntwort(MO.f.gut)});await p.locator('.zcNeck').waitFor();await p.locator('.zcNeck').scrollIntoViewIfNeeded();await bild('neckt')
  await spiel(U[3]);assert.equal((await neck())[1],await T('zc.antwort.erna.1',{n:await kurz('theo')}));await spiel(U[4]);assert.equal(await neck(),null)
  // Später das Paar. Erna beginnt, also nach einem Zug von Schwarz, Theo antwortet
  await spiel(U[5]);await spiel(U[6]);assert.equal(await neck(),null);await spiel(U[7]);assert.equal((await neck())[1],await T('zc.paar.erna.theo',{n:await kurz('theo')}));await spiel(U[8]);assert.equal((await neck())[1],await T('zc.paar.erna.theo.a',{n:await kurz('erna')}))
  for(const u of U.slice(9))await spiel(u);assert.deepEqual([(await blase())[1],await p.evaluate(()=>ZZ.lern.fertig)],[alle,true]);assert.equal((await neck())[1],await T('zc.ende.theo',{n:await kurz('erna')}));await ganz('Ende');await bild('ende')
  // Wer nachliest, sieht die Erklärung für die richtige Person und keine Neckerei
  await p.evaluate(()=>vwSet(2));assert.deepEqual([(await blase()).slice(0,2),await neck()],[['erna',await fuer('Mila')],null])
  // 4 · Die Tabelle: Was auf dem Brett passiert, bestimmt den Satz
  const satz=await p.evaluate(()=>{const R={},Z=(k,s,n)=>{zlStart('Mila','w',{k:zlName(...k),z:9,st:'see'});ZZ.lern.los=s;for(const u of ZZ.lern.l.uci.slice(0,n))zzZug(u);return zcAnlass(n)}
   for(const d of DATA)for(const l of d.lines)for(const n of [3,4,5])if(l.uci.length>n)(R[Z([d,l],n,n)]??=[]).push(l.name);return Object.keys(R).sort()});for(const k of ['eroeffnung','feld','schlag'])assert.ok(satz.includes(k),k+' kommt vor: '+satz)
  assert.deepEqual(await p.evaluate(()=>{const L=[];for(const a of ZC_ALLE){for(const [k] of [...ZC_ANLASS,['eroeffnung'],['ende']])if(T('zc.'+k+'.'+a)==='zc.'+k+'.'+a)L.push(k+a);for(const n of [1,2])if(/^zc\./.test(T('zc.antwort.'+a+'.'+n)))L.push('antwort'+a);for(const b of ZC_ALLE)if(a<b&&[a+'.'+b,b+'.'+a].filter(x=>ZC_PAARE.includes(x)&&!/^zc\./.test(T('zc.paar.'+x))&&!/^zc\./.test(T('zc.paar.'+x+'.a'))).length!==1)L.push(a+b)}return L}),[],'Jede Zeile der Tabelle hat ihren Satz'+at)
  // 5 · In seinem Ton: Lob und Tadel aus seinem eigenen Mund, keine Neckerei neben einem Fehler
  await los('guide',0);await spiel(U[0]);const sagt=()=>p.evaluate(()=>$('otext').querySelector('.cotx>p').textContent);assert.ok((await sagt()).startsWith(await p.evaluate(()=>trRaw(COACHES.find(c=>c.id==='theo').pr[0]))),await sagt());await spiel('a7a6');assert.ok((await sagt()).startsWith(await p.evaluate(()=>trRaw(COACHES.find(c=>c.id==='erna').cr[2]))),await sagt())
  // 6 · Derselbe Trainer für beide oder gar keiner: alles wie bisher, ohne „für …“ und ohne Neckerei
  await p.evaluate(()=>ls.set('ot-duo-co','theo'));await los('see',0);for(const u of U.slice(0,3))await spiel(u);assert.deepEqual([(await blase()).slice(0,2),await neck()],[['theo',''],null]);await p.evaluate(()=>{ls.set('ot-duo-co','erna');CO.on=false;draw()});assert.deepEqual([await blase(),await neck()],[null,null]);await p.evaluate(()=>{CO.on=true;draw()})
  // 7 · Im Gespräch neben dem elektronischen Brett steht derselbe Trainer groß da
  await p.evaluate(()=>{moArt=()=>'g';draw()});await p.locator('#moG .moI').waitFor();const g=await p.locator('#moG .moI').innerText();assert.ok(g.includes(await name('theo'))&&g.includes(await fuer(me))&&g.includes(await T('zc.eroeffnung.theo',{n:await kurz('erna'),e})),g);await ganz('Gespräch');await bild('gespraech')
  assert.deepEqual(errors,[])
 }catch(e){await bild('rot').catch(()=>{});throw Object.assign(e,{message:e.message+at+' '+errors.join('\n')})}finally{await p.close()}
}
// Über Nextcloud: Jeder sieht und hört den Trainer aus dem eigenen Konto. Die Neckerei steht bei beiden.
async function fern(browser,out){
 const S=neuerServer(),P=[],errors=[],W={ada:'erna',ben:'fridolin'}
 let zu=false
 const auf=async uid=>{const c=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce',locale:'de-DE'}),p=await c.newPage();P.push(p);p.setDefaultTimeout(9000);p.on('pageerror',e=>errors.push(uid+' '+(e.stack||e.message)));await S.route(p,uid)
  await p.route(/\/api\/hero$/,async r=>{try{const a=await r.fetch(),j=await a.json();return await r.fulfill({response:a,json:{...j,me:{id:uid,name:NAME[uid]}}})}catch(e){if(!zu)throw e}}) // Beim Schließen kann noch eine Anfrage laufen
  await p.addInitScript(([o,uid,name])=>{for(const [k,v] of Object.entries(o))localStorage.setItem('ot-'+k,v);let c;Object.defineProperty(window,'__NC',{get:()=>c,set:v=>{c={...v,uid,name}},configurable:true})},[{...start,lang:'de',coach:W[uid]},uid,NAME[uid]])
  await p.goto('http://127.0.0.1:'+server.address().port+'/frame');await p.waitForFunction(()=>HJ.synced&&MEHR.da&&TDL.da);await p.evaluate(()=>goTab('spielen'));return p}
 try{
  // Kennung 2 und Durchgang 1: Die Neckerei kommt nach dem dritten Zug
  S.x={id:2,owner:'ada',other:'ben',side:'w',line:LINIE,half:14,stage:'see',status:'on',moves:[],notes:{},run:1,rev:1}
  const [ada,ben]=await Promise.all(['ada','ben'].map(auf));
  for(const [p,u] of [[ada,'ada'],[ben,'ben']]){await p.evaluate(d=>zfAuf(d),S.sicht(u));await p.waitForFunction(()=>!ZZ.fern.notiz&&!ZZ.fern.laeuft)}
  assert.deepEqual([S.x.notes.ada.c,S.x.notes.ben.c],['erna','fridolin']);for(const p of [ada,ben]){await p.evaluate(()=>zfTakt(0));await p.waitForFunction(()=>zcZwei())}
  const U=await ada.evaluate(()=>ZZ.lern.l.uci),bis=async n=>{for(const p of [ada,ben]){await p.evaluate(()=>zfTakt(0));await p.waitForFunction(n=>zzZahl()===n&&!ZZ.fern.offen,n)}},wer=p=>p.evaluate(()=>{const e=$('otext').querySelector('.cobub');return[e.dataset.voice,e.querySelector('.zcWen').textContent]}),neck=p=>p.evaluate(()=>$('otext').querySelector('.zcNeck')?.textContent.trim()||''),erste=await ada.evaluate(()=>3+(ZZ.fern.id*7+ZZ.fern.run)%3)
  for(let i=0;i<erste;i++){const p=i%2?ben:ada;await antworte(p);await p.evaluate(u=>zzZug(u),U[i]);await bis(i+1)}
  assert.deepEqual([await wer(ada),await wer(ben)],[['erna','für '+NAME.ada],['fridolin','für '+NAME.ben]],'Jeder hört nur den eigenen');const a=await neck(ada),b=await neck(ben);assert.ok(a.length>20&&a===b,'Die Neckerei sehen beide: '+a+' / '+b)
  if(out)for(const [p,n] of [[ada,'ada'],[ben,'ben']])await p.screenshot({path:path.join(out,`zweitrainer-fern-${n}.jpg`),quality:88})
  // Schaltet Ben seinen Trainer aus, neckt niemand mehr. Ada behält ihren.
  await ben.evaluate(()=>{CO.on=false;zlNotiz()});await ben.waitForFunction(()=>!ZZ.fern.notiz&&!ZZ.fern.laeuft);await ada.evaluate(()=>zfTakt(0));await ada.waitForFunction(()=>!zcZwei()&&!$('otext').querySelector('.zcNeck'));assert.equal(await ada.evaluate(()=>$('otext').querySelector('.cobub').dataset.voice),'erna')
  assert.deepEqual(errors,[])
 }catch(e){if(out)for(const [i,p] of P.entries())await p.screenshot({path:path.join(out,`zweitrainer-rot${i}.png`)}).catch(()=>{});throw Object.assign(e,{message:e.message+' über Nextcloud '+errors.join('\n')})}finally{zu=true;await Promise.all(P.map(p=>p.context().close()))}
}
