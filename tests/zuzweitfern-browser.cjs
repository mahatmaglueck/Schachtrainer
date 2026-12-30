/* Gemeinsam üben, jeder am eigenen Gerät (Ticket 251): einladen, zusagen, abwechselnd ziehen, Pause, nächste Stufe, elektronisches Brett, beenden.
   Zwei Konten mit einem nachgebauten Server. Was der echte erlaubt und dass er Fehler und Tipps der anderen Person nie verrät, prüfen tests/pairs.php und tests/echte-nextcloud.cjs. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs'),{antworte}=require('./modi-browser.cjs'),{fake}=require('./brettgeraet-browser.cjs')
const NAME={ada:'Ada Muster',ben:'Ben Beispiel',cem:'Cem'},LINIE='e4|Italienisch (Giuoco Piano)'
// los: wer den Geheimauftrag bekommt und mit welcher Nummer. Die Nummer bleibt, was auch immer das Gerät schickt.
const neuerServer=()=>{const Z={x:null,posts:[],aus:false,id:0,los:['ada',1]},merk=(x,u,b)=>{const {s,b:t,f}=x.notes[u]||{};x.notes[u]={...b.note,...(t?{b:t,f:hoch(f,b.note.f)}:{}),...(s?{s}:{})}
  // Am gemeinsamen Brett (#302) meldet das verbundene Gerät auch, was bei der anderen Person danebenging.
  if(b.beside&&tisch(x,u)){const w=x.owner===u?x.other:x.owner,n=x.notes[w];x.notes[w]={t:[],...n,f:hoch(n.f,b.beside.f),m:b.beside.m}}},
 hoch=(a={},b={})=>Object.fromEntries([...new Set([...Object.keys(a),...Object.keys(b)])].map(k=>[k,Math.max(a[k]||0,b[k]||0)])),tisch=(x,u)=>x.notes[u]?.b===2&&!!x.notes[x.owner===u?x.other:x.owner]?.b
 const sicht=u=>{const x=Z.x,own=x.owner===u,my=own===(x.side==='w')?'w':'b',n=x.moves.length;return{id:x.id,status:x.status,own,with:{uid:own?x.other:x.owner,name:NAME[own?x.other:x.owner]},my,line:x.line,half:x.half,stage:x.stage,moves:[...x.moves],turn:x.status==='on'&&(n%2?'b':'w')===my&&(x.stage==='free'||n<x.half),note:(({h,b,...n})=>n)(x.notes[u]||{}),table:[u,own?x.other:x.owner].map(k=>x.notes[k]?.b||0),help:[x.notes[u]?.h||'',x.notes[own?x.other:x.owner]?.h||''],run:x.run,rev:x.rev,since:1,updated:x.rev}}
 return Object.assign(Z,{sicht,async route(p,u){await p.route(/\/api\/(pairs|tasks|players|matches$)/,async r=>{const q=r.request(),url=new URL(q.url()),w=url.pathname,m=q.method(),b=q.postDataJSON()||{},x=Z.x,ok=json=>r.fulfill({json}),nein=s=>r.fulfill({status:s,json:{detail:'x'}}),da=x&&[x.owner,x.other].includes(u)
  if(Z.aus)return r.abort();if(m!=='GET')Z.posts.push([u,m,w.replace(/^.*\/api/,''),b])
  if(w.endsWith('/players'))return ok(Object.entries(NAME).filter(([k,n])=>k!==u&&n.toLowerCase().includes(url.searchParams.get('q').toLowerCase())).map(([id,name])=>({id,name})))
  if(w.endsWith('/matches'))return ok([{id:9,opp:'cem',oppName:'Cem',status:'done',my:'w',uci:[],updated:1}])
  if(w.endsWith('/tasks'))return ok({tasks:[],talks:[],teachers:[],live:[],cups:[],pairs:da&&(['ask','on'].includes(x.status)||x.status==='no'&&x.owner===u)?[sicht(u)]:[]})
  if(w.endsWith('/pairs')&&m==='POST'){Z.x={id:++Z.id,owner:u,other:b.to,side:b.side,line:b.line,half:b.half,stage:b.stage,status:'ask',moves:[],notes:{},run:1,rev:1};return ok(sicht(u))}
  if(!da||!w.includes('/pairs/'+x.id))return nein(404);if(m==='GET')return ok(sicht(u))
  if(m==='DELETE'){if(x.status==='on')x.status='end';else if(x.owner===u)Z.x=null;x.rev++;return ok({ok:true})}
  if(w.endsWith('/me')){x.status=b.join?'on':'no';x.rev++;return ok(sicht(u))}
  if(w.endsWith('/note')){if(b.run!==x.run)return nein(404);merk(x,u,b);return ok({ok:true})}
  if(w.endsWith('/table')){for(const k of b.how?[u]:[x.owner,x.other])x.notes[k]={...x.notes[k],b:b.how};x.rev++;return ok(sicht(u))}
  if(w.endsWith('/move')){if(!(sicht(u).turn||tisch(x,u)&&x.status==='on'&&(x.stage==='free'||x.moves.length<x.half))||b.run!==x.run||b.n!==x.moves.length)return nein(409);x.moves.push(b.move);if(x.stage!=='free')merk(x,u,b);x.rev++;return ok(sicht(u))}
  if(w.endsWith('/next')){if(b.rev!==x.rev||x.stage!=='free'&&x.moves.length<(x.stage==='secret'?2:x.half))return nein(409);x.rev++;x.stage=b.stage;if(b.stage!=='free'){x.moves=[];for(const k in x.notes)x.notes[k]={h:x.notes[k].h,...(x.notes[k].b?{b:x.notes[k].b}:{})};if(b.stage==='secret')x.notes[Z.los[0]]={...x.notes[Z.los[0]],s:Z.los[1]};x.run++;if(b.swap)x.side=x.side==='w'?'b':'w'}return ok(sicht(u))}
  return nein(404)})}})}
module.exports=async function zuzweitfern(browser,out){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2,dorf3:3},pro:1,stgV:1,stg:99}})
 await Promise.all([[390,844,'light','de'],[1280,900,'dark','de'],[320,640,'light','ru']].map(r=>one(browser,out,...r)))
 console.log('PASS: Gemeinsam üben an zwei Geräten: Einladung, Züge, Pause, Fehler nur bei einem selbst, Stufen, elektronisches Brett, Ende')
}
Object.assign(module.exports,{neuerServer,NAME})
async function one(browser,out,width,height,theme,lang){
 const S=neuerServer(),P=[],errors=[],at=' bei '+lang+' '+width
 // Jedes Konto mit eigenem Browserspeicher
 const auf=async uid=>{const c=await browser.newContext({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE'}),p=await c.newPage();P.push(p);p.setDefaultTimeout(9000);p.on('pageerror',e=>errors.push(uid+' '+(e.stack||e.message)));await S.route(p,uid)
  await p.route(/\/api\/hero$/,async r=>{const a=await r.fetch(),j=await a.json();return r.fulfill({response:a,json:{...j,me:{id:uid,name:NAME[uid]}}})})
  await p.addInitScript(fake);await p.addInitScript(([l,uid,name])=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus','coach-on':'1'}))if(localStorage.getItem('ot-'+k)==null)localStorage.setItem('ot-'+k,v);let c;Object.defineProperty(window,'__NC',{get:()=>c,set:v=>{c={...v,uid,name}},configurable:true})},[lang,uid,NAME[uid]])
  await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(lang==='de'?'':'?lang='+lang));await p.waitForFunction(()=>HJ.synced&&MEHR.da&&TDL.da);return p}
 const T=(p,k,o)=>p.evaluate(([k,o])=>T(k,o),[k,o]),bild=async(p,n)=>{if(out)await p.screenshot({path:path.join(out,`zuzweitfern-${n}-${lang}-${width}-${theme}.jpg`),quality:88})},
  ganz=async(p,was)=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),was+' passt in die Breite'+at),
  gross=async(p,sel)=>assert.deepEqual(await p.evaluate(s=>[...document.querySelectorAll(s+' :is(button,input,select)')].filter(b=>b.checkVisibility()&&b.getBoundingClientRect().height<43.5).map(b=>b.outerHTML.slice(0,120)),sel),[],'Alles ist groß genug zum Tippen'+at),
  feld=async(p,f)=>{const r=await p.evaluate(f=>{const o=document.querySelector('#board cg-board').getBoundingClientRect(),x='abcdefgh'.indexOf(f[0]),y=+f[1]-1;return[o.left+(flip?7.5-x:x+.5)*o.width/8,o.top+(flip?y+.5:7.5-y)*o.height/8]},f);await p.mouse.click(...r)},
  zieh=async(p,u)=>{await antworte(p);await feld(p,u.slice(0,2));await feld(p,u.slice(2,4))},stand=p=>p.evaluate(()=>[ZZ.lern?.st||'free',zzZahl(),!!ZZ.lern?.fertig]),sagt=p=>p.evaluate(()=>$('otext').querySelector('.cotx>p')?.innerHTML.replace(/<br>/g,' ').replace(/&nbsp;/g,' ').replace(/\s+/g,' ').trim()||''),
  bis=async(p,n)=>{await p.evaluate(()=>zfTakt(0));await p.waitForFunction(n=>zzZahl()===n&&!ZZ.fern.offen,n)},zug=async(p,u,q)=>{const n=await p.evaluate(()=>zzZahl());await zieh(p,u);await bis(p,n+1);await bis(q,n+1)},
  taste=async(p,k)=>{const b=p.locator(`#spKreise [data-kr="${k}"]`);if(await b.isVisible())return b.click();await p.locator('#spKreise [data-krmehr]').click();await p.locator('#krMenue [data-km]',{hasText:await b.getAttribute('aria-label')}).click()},
  tasten=p=>p.evaluate(()=>KS.L.map(x=>x.k)),pfeil=p=>p.evaluate(()=>extArrows().map(a=>a[1]).join()),lm=p=>p.evaluate(()=>lmGet()['Italienisch (Giuoco Piano)']?.learning||{}),
  stufe=async(p,q,st,n=0)=>{for(const x of [p,q]){await x.evaluate(()=>zfTakt(0));await x.waitForFunction(([st,n])=>(ZZ.lern?.st||'free')===st&&zzZahl()===n&&!ZZ.lern?.fertig,[st,n])}}
 try{
  const [ada,ben]=await Promise.all(['ada','ben'].map(auf)),kachel=p=>p.locator('#so-list [data-td^="pair-"]'),liste=async p=>{await p.evaluate(()=>goTab('spielen'));await p.evaluate(()=>soLoad().then(cpMalen))}
  // 1 · Ada lädt ein. An zwei Geräten sucht sie die andere Person in der Nextcloud, bei der Partie an einem Brett gibt es die Wahl nicht.
  await ada.evaluate(()=>zzSeite('','partie'));await ada.locator('#zzset .zzForm').waitFor();assert.equal(await ada.locator('#zzset [data-wo]').first().isVisible(),false);await ada.locator('#zzset [data-art=lernen]').click();assert.equal(await ada.locator('#zfQ').isVisible(),false);assert.equal(await ada.locator('#zzN').isVisible(),true)
  await ada.locator('#zzset [data-wo=fern]').click();assert.deepEqual([await ada.locator('#zfQ').isVisible(),await ada.locator('#zzN').isVisible(),await ada.locator('#zzset .btn.pri').isDisabled(),await ada.locator('#zfL button>span:last-child').innerText()],[true,false,true,'Cem'],'Bekannte stehen da, gewählt ist niemand')
  await ada.selectOption('#zzL',LINIE);await ada.locator('#zzset [data-z="3"]').click();await ada.locator('#zzset [data-st=guide]').click();await ada.locator('#zzset [data-w=ich]').click();await ada.locator('#zfQ').fill('beis');await ada.locator('#zfF button').click();assert.equal(await ada.locator('#zfL [aria-pressed=true]>span:last-child').innerText(),NAME.ben);assert.equal(await ada.locator('#zzset .btn.pri').innerText(),await T(ada,'cup.invite1',{n:NAME.ben}));await gross(ada,'#zzset');await ganz(ada,'Einladen');await bild(ada,'einladen')
  await ada.locator('#zzset .btn.pri').click();await ada.locator('#zfWeg').waitFor();assert.deepEqual(S.posts.at(-1),['ada','POST','/pairs',{to:'ben',line:LINIE,half:6,stage:'guide',side:'w'}]);assert.ok((await ada.locator('#zfw').innerText()).includes(await T(ada,'zf.wartet',{n:NAME.ben})));await gross(ada,'#zfw');await ganz(ada,'Warten');await bild(ada,'warten')
  // 2 · Ben sieht es auf „Heute“ und unter „Spielen“ und sagt zu. Bei Ada, die noch wartet, geht es von selbst los.
  await ben.evaluate(()=>soLoad().then(()=>tdListPaint()));await ben.locator('[data-row^="pair-"],[data-td^="pair-"]').first().waitFor();assert.deepEqual(await ben.evaluate(()=>{const x=zfCards()[0];return[x.line,x.t,x.p,x.rang]}),[NAME.ada,await T(ben,'zf.mit',{n:'Ada'}),await T(ben,'cup.card.ask',{n:'Ada'}),.6]);await bild(ben,'heute')
  await liste(ben);await kachel(ben).click();await ben.locator('#zfJa').waitFor();const frage=await ben.locator('#zfw').innerText();for(const k of ['zf.sagt','zf.nur','mt.youb'])assert.ok(frage.includes(await T(ben,k)),k+at);await gross(ben,'#zfw');await ganz(ben,'Einladung');await bild(ben,'einladung');await ben.locator('#zfJa').click();await ben.waitForFunction(()=>mode==='duo'&&ZZ.fern)
  await ada.waitForFunction(()=>mode==='duo'&&ZZ.fern);assert.deepEqual([await ada.evaluate(()=>[ZZ.ich,flip,ZZ.n]),await ben.evaluate(()=>[ZZ.ich,flip,ZZ.n])],[['w',false,NAME.ben],['b',true,NAME.ada]]);const U=await ada.evaluate(()=>ZZ.lern.l.uci.slice(0,6))
  // 3 · Jeder zieht nur seine Farbe. Tipp gibt es nur, wenn man dran ist.
  assert.equal(await ada.locator('#olabel').textContent(),await T(ada,'mt.yourturn'));assert.equal(await ben.locator('#olabel').textContent(),await T(ben,'mt.theirturn',{n:NAME.ada}));assert.deepEqual([await tasten(ada),await tasten(ben)],[['tipp','hilfe-ich','ende'],['hilfe-ich','ende']]);await zieh(ben,'e7e5');await zieh(ben,'e2e4');await ben.waitForTimeout(150);assert.deepEqual(await stand(ben),['guide',0,false]);assert.equal(S.posts.some(x=>x[2].endsWith('/move')),false)
  // Ada verzieht sich und lässt sich helfen. Bei Ben ist davon nichts zu sehen, und es kommt auch nichts an.
  await zieh(ada,'d2d4');await ada.waitForFunction(()=>ZZ.lern.versuch===1);await taste(ada,'tipp');await ada.waitForFunction(()=>ZZ.lern.pfeil);await bild(ada,'hilfe');await ada.waitForFunction(()=>!ZZ.fern.notiz&&!ZZ.fern.laeuft);assert.deepEqual(S.x.notes.ada,{f:{0:1},t:[0],h:'wenig'})
  await ben.evaluate(()=>zfTakt(0));await ben.waitForTimeout(200);assert.deepEqual([await stand(ben),await pfeil(ben),await sagt(ben),await ben.evaluate(()=>[hintSq,ZZ.lern.fehl,ZZ.lern.tipps.size])],[['guide',0,false],'',await T(ben,'zw.s.guide'),[null,{},0]])
  // Hilfe je Person (#247): Ben stellt seine am eigenen Gerät um. Ada sieht, was er gewählt hat, kann es aber nicht ändern
  await taste(ben,'hilfe-ich');await ben.waitForFunction(()=>!ZZ.fern.notiz&&!ZZ.fern.laeuft);assert.equal(S.x.notes.ben.h,'keine');assert.equal(await ada.locator('.lgBar button').count(),0,'Am Brett nur Text');await ada.evaluate(()=>zfTakt(0));await ada.waitForFunction(()=>$('lgTop').querySelector('.zlHilfe').textContent===T('zw.h.keine'));assert.equal(await ada.locator('#lgBot .zlHilfe').innerText(),await T(ada,'zw.h.wenig'));await ganz(ada,'Hilfe');await bild(ada,'hilfen')
  await taste(ben,'hilfe-ich');await taste(ben,'hilfe-ich');await ben.waitForFunction(()=>!ZZ.fern.notiz&&!ZZ.fern.laeuft&&ZZ.lern.hilfe.ich==='wenig');await ada.evaluate(()=>zfTakt(0));await ada.waitForFunction(()=>$('lgTop').querySelector('.zlHilfe').textContent===T('zw.h.wenig'))
  await zug(ada,U[0],ben);const erklaert=(p,i)=>p.evaluate(i=>lehrSie(zugText(ZZ.lern.l,i)).replace(/\s+/g,' ').trim().slice(0,25),i);for(const p of [ada,ben])assert.ok((await sagt(p)).includes(await erklaert(p,0)),'Beide lesen, wozu der Zug gut ist'+at);assert.deepEqual([await tasten(ada),await tasten(ben)],[['hilfe-ich','ende'],['tipp','hilfe-ich','ende']]);await ganz(ada,'Lektion');await bild(ben,'dran')
  await zug(ben,U[1],ada)
  // 4 · Pause: Ada geht hinaus und kommt später wieder, Ben auf einem frisch geladenen Gerät. Alles ist noch da, auch was Ada gebraucht hat.
  await ada.evaluate(()=>goTab('heute'));assert.equal(await ada.evaluate(()=>ZZ.on),false);await ben.reload();await ben.waitForFunction(()=>HJ.synced&&MEHR.da&&TDL.da);await liste(ada);await liste(ben);for(const [p,n,k,o] of [[ada,'Ben','mt.yourturn'],[ben,'Ada','mt.theirturn',{n:'Ada'}]]){const t=await kachel(p).innerText(),u=await T(p,'zf.kurz');assert.ok(t.includes(n)&&t.includes(u),t+at);assert.equal(await p.evaluate(()=>zfKacheln()[0].r),u+' · '+await T(p,k,o))}await ganz(ada,'Spielen');await bild(ada,'kachel')
  assert.deepEqual([await ada.evaluate(()=>zfCards().map(x=>x.rang)),await ben.evaluate(()=>zfCards().length)],[[1],0],'Auf „Heute“ steht es nur, wenn man dran ist');await kachel(ada).click();await kachel(ben).click();for(const p of [ada,ben])await p.waitForFunction(()=>ZZ.fern&&zzZahl()===2);assert.deepEqual(await ada.evaluate(()=>[ZZ.lern.fehl,[...ZZ.lern.tipps]]),[{0:1},[0]])
  // Ohne Netz bleibt der Zug stehen und geht hinaus, sobald es wieder da ist.
  S.aus=true;await zieh(ada,U[2]);await ada.getByText(await T(ada,'zf.netz')).waitFor();assert.deepEqual(await stand(ada),['guide',3,false]);S.aus=false;await bis(ada,3);await ada.getByText(await T(ada,'zf.netz')).waitFor({state:'detached'});await bis(ben,3)
  await zug(ben,U[3],ada);await zug(ada,U[4],ben);assert.deepEqual((await lm(ada))['w:3']?.attempts.at(-1),{...(await lm(ada))['w:3'].attempts.at(-1),stage:'guide',errors:1,hints:1},'gezählt, sobald der eigene letzte Zug da ist');assert.equal((await lm(ben))['b:3'],undefined)
  await zug(ben,U[5],ada);for(const p of [ada,ben]){assert.deepEqual(await stand(p),['guide',6,true]);assert.ok((await sagt(p)).includes(await T(p,'zw.e.guide')))}const eb=(await lm(ben))['b:3'].attempts;assert.deepEqual([eb.length,eb[0].errors,eb[0].hints],[1,0,0],'Bei Ben zählt nur Bens eigener Stand');assert.equal((await lm(ada))['w:3'].attempts.length,1);await bild(ada,'geschafft')
  // 5 · Auswendig: Ben drückt weiter, bei Ada geht es mit. Am Ende steht bei jedem nur das Eigene.
  await taste(ben,'stufe');await stufe(ben,ada,'recall');await zug(ada,U[0],ben);await zieh(ben,'a7a6');await ben.waitForFunction(()=>ZZ.lern.versuch===1);for(const [i,u] of U.slice(1).entries())await zug(i%2?ada:ben,u,i%2?ben:ada);assert.ok((await sagt(ben)).includes(await T(ben,'zf.fehl',{n:1})),await sagt(ben));assert.ok((await sagt(ada)).includes(await T(ada,'zw.e.recall')),'Von Bens Fehler erfährt Ada nichts');assert.equal((await lm(ada))['w:3'].days.length,1)
  // 6 · Weiterspielen: ohne Trainer, bis zum Ende, und nichts davon kommt zu den Partien.
  let gespeichert=0;for(const p of [ada,ben])p.on('request',q=>{if(q.method()==='POST'&&/\/api\/games/.test(q.url()))gespeichert++});await taste(ada,'frei');await stufe(ada,ben,'free',6);assert.equal(await ada.locator('#otitle').textContent(),await T(ada,'zf.t'));assert.deepEqual(await tasten(ada),['nochmal','tausch','ende']);assert.equal(await ada.locator('#prepb').isVisible(),false);await zug(ada,'e1g1',ben);assert.equal(await sagt(ben),'');await bild(ben,'frei')
  S.x.moves='f2f3 e7e5 g2g4'.split(' ');S.x.rev++;for(const p of [ada,ben])await bis(p,3);await zug(ben,'d8h4',ada);for(const p of [ada,ben])assert.ok((await p.locator('#olabel').textContent()).includes(await T(p,'zz.sieg',{n:NAME.ben})));assert.equal(await ada.evaluate(()=>zzOffen()),null);await ada.waitForTimeout(150);assert.equal(gespeichert,0,'keine Partie')
  await taste(ben,'tausch');await stufe(ben,ada,'see');assert.deepEqual([await ada.evaluate(()=>[ZZ.ich,flip]),await pfeil(ben),await pfeil(ada)],[['b',true],U[0],''],'Den Pfeil sieht, wer dran ist')
  if(width===390)await brett(ada,ben,{zug,bis,U,at})
  // 7 · Ben beendet, bei Ada steht es da. Danach ist die Kachel überall weg.
  await taste(ben,'ende');await ben.locator('#askw .btn',{hasText:await T(ben,'zz.ende')}).last().click();await ben.waitForFunction(()=>!ZZ.on&&!SO.pairs.length);await ada.evaluate(()=>zfTakt(0));await ada.getByText(await T(ada,'zf.aus',{n:NAME.ben})).waitFor();assert.deepEqual(await tasten(ada),['raus']);await bild(ada,'beendet');await taste(ada,'raus');await ada.waitForFunction(()=>!ZZ.on);assert.equal(await kachel(ada).count(),0)
  // 8 · Absagen: Ada liest es einmal, dann ist es weg.
  S.x={id:50,owner:'ada',other:'ben',side:'w',line:LINIE,half:6,stage:'see',status:'ask',moves:[],notes:{},run:1,rev:1};await liste(ben);await kachel(ben).click();await ben.locator('#zfNein').click();await ben.waitForFunction(()=>!SO.pairs.length);await liste(ada);await kachel(ada).click();await ada.getByText(await T(ada,'zf.nein',{n:NAME.ben})).waitFor();await ada.waitForFunction(()=>!SO.pairs.length);assert.equal(S.x,null)
  // 9 · In einer Partie gegen einen Menschen bleibt der Trainer still: kein Tipp, kein Pfeil, keine Erklärung.
  await ada.evaluate(()=>{MT.id=9;MT.d={id:9,status:'active',my:'w',myTurn:true,opp:'ben',oppName:'Ben',uci:[],rev:1};MT.g=new Chess();extEnter('match');draw()});assert.deepEqual(await ada.evaluate(()=>[mode,ZZ.fern,ZZ.lern,extArrows().length,KS.L.some(x=>x.k==='tipp')]),['match',null,null,0,false])
  assert.deepEqual(errors,[])
 }catch(e){if(out)for(const [i,p] of P.entries())await p.screenshot({path:path.join(out,`zuzweitfern-rot${i}-${lang}-${width}.png`)}).catch(()=>{});throw Object.assign(e,{message:e.message+at+' '+errors.join('\n')})}finally{await Promise.all(P.map(p=>p.context().close()))}
}
/* Ada hat ein elektronisches Brett: Bens Züge leuchten, bis sie dort stehen, die eigenen kommen von dort. */
async function brett(p,ben,{zug,bis,U,at}){
 await p.evaluate(()=>{
  const Z='.qkbpnRPrBNQK',nr=f=>(8-+f[1])*8+7-'abcdefgh'.indexOf(f[0])
  const B=window.B={setz:(f,x)=>FB.set(nr(f),Z.indexOf(x)),zieh:(u,x)=>{B.setz(u.slice(0,2),'.');B.setz(u.slice(2,4),x);FB.push()},
   lichter:()=>{const b=(FB.sent.filter(x=>x.startsWith('0a 08')).at(-1)||'0a 08 00 00 00 00 00 00 00 00').split(' ').slice(2).map(x=>parseInt(x,16)),L=[];for(let i=0;i<64;i++)if(b[i>>3]&1<<(i%8))L.push('hgfedcba'[i%8]+(8-(i>>3)));return L.sort().join()}}
  const b=document.createElement('button');b.id='los';b.textContent='los';b.onclick=()=>bgVerbinden();document.body.append(b);b.style.cssText='position:fixed;left:0;top:0;z-index:99999;width:44px;height:44px'})
 await p.locator('#los').click();await p.waitForFunction(()=>BG.zustand==='an'&&BG.stellung);await p.evaluate(()=>$('los').remove())
 const licht=async(L,was)=>{const t=[...L].sort().join();await p.waitForFunction(t=>B.lichter()===t,t).catch(async()=>assert.equal(await p.evaluate(()=>B.lichter()),t,was+at))}
 await licht([],'Vor dem Zug der anderen Person leuchtet nichts');await zug(ben,U[0],p);await licht(['e2','e4'],'Der Zug von Ben leuchtet');await p.evaluate(()=>B.zieh('e2e4','P'));await licht(['e7','e5'],'Danach der gezeigte eigene');await p.evaluate(()=>B.zieh('e7e5','p'));await bis(p,2);await bis(ben,2);await licht([],'Ben ist dran')
}
