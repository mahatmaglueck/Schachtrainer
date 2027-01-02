/* Zweiter Teil des Programms: „Heute“ steht, bevor er da ist, und braucht nichts daraus. Wer schon tippt, wartet einen Augenblick. Fehlt das Netz, versucht es die App wieder. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs'),deck=require('../data/learning-deck.json')
const kapitel=n=>Object.fromEntries('dorf1 dorf2 dorf3 dorf4 bru1 bru2 bru3 bru4 fes1 fes2 fes3 fes4'.split(' ').slice(0,n).map((k,i)=>[k,i+1]))
const pgn='[Event "x"]\n[White "René"]\n[Black "Ben"]\n[Result "0-1"]\n\n1. e4 e5 2. Nf3 Nc6 3. Bc4 Nf6 4. Ng5 d5 0-1'
// Stände, in denen „Heute“ von selbst mehr tut als nur zu zeichnen
const STAND={
 neu:[{},{}],unterwegs:[{xp:900,done:kapitel(3),pro:true,stgV:1,stg:99,elo:900,eloN:14},{}],
 erfahren:[{xp:9000,done:kapitel(12),pro:true,stgV:1,stg:99,elo:1500,eloN:60,study:{intro:'2026-01-01',sched:{take:{next:'2026-01-02'},hold:{next:'2026-01-02'}}},riv:{ben:{lv:0,next:1}}},{'ot-spsave':JSON.stringify({c:'lotte',side:'w',m:['e2e4','e7e5'],tc:'off',ts:Date.now(),ck:{w:0,b:0}})}],
 // Hier rechnet der Tagesplan mit fälligen Lernkarten
 lernplan:[{xp:900,done:kapitel(6),pro:true,stgV:1,stg:99,elo:1000,eloN:20},{'ot-lp':JSON.stringify({v:1,minutes:20,cards:Object.fromEntries(deck[16].slice(0,3).map(k=>[k[0],{id:16,day:'2026-01-01',first:'2026-01-01',next:'2026-01-02'}])),skills:{},notes:{},strategy:{},lessons:{},rules:{},familiar:{},probe:{finished:'2026-01-01',top:1000,level:1000}})}],
 // Eine früher geöffnete Partie liegt im Browser. Daran blieb der Start in 1.95.0 für immer hängen
 geoeffnet:[{xp:900,done:kapitel(4),pro:true,stgV:1,stg:99,elo:1000,eloN:20},{'ot-lastpgn':pgn,'ot-myname':'René'}],
 eigenerGegner:[{xp:900,done:kapitel(4),pro:true,stgV:1,stg:99,elo:1000,eloN:20},{bots:true}],
 letztePartie:[{xp:900,done:kapitel(4),pro:true,stgV:1,stg:99,elo:1000,eloN:20},{'ot-lastsrv':'7',partie:true}]}
module.exports=async function nachladen(browser,out){
 await staende(browser,out);await gespeichert(browser);await rettung(browser);await bedienen(browser);await ausfall(browser);await links(browser)
 const kb=f=>fs.statSync(path.join(__dirname,'..',f)).size/1024,a=kb('js/st-app.js'),b=kb('js/st-mehr.js');assert.ok(b>400,'Der zweite Teil nimmt dem ersten etwas ab: '+Math.round(b)+' KB');assert.ok(a<1550,'Der erste Teil wächst: '+Math.round(a)+' KB. Was davon braucht „Heute“?')
 console.log('PASS: „Heute“ steht vor dem zweiten Teil, frühe Tipps warten, ohne Netz wird es noch einmal versucht, Links warten')
}
async function seite(browser,{hero={},ls={},spaet='halten',hash='',lang='de'}={}){
 seed({state:{lm:{},endg:{}},hero});const p=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce',locale:'de-DE'}),errors=[];p.setDefaultTimeout(9000);p.on('pageerror',e=>errors.push(e.stack||e.message))
 let los,n=0;const halt=new Promise(r=>los=r)
 await p.route('**/js/st-mehr.js*',async r=>{n++;if(spaet==='halten')await halt;if(typeof spaet==='number'&&n<=spaet)return r.abort();return r.continue()})
 if(ls.bots)await p.route('**/api/bots',r=>r.fulfill({json:{bots:[{id:3,name:'Probe',site:'lichess',status:'ready',elo:1400,color:'w',profile:{fav_w:[['Italienisch',5]],fav_b:[],traits:[{key:'castle_ply',value:14,mean:12,z:1}],analysis:{analysed:30,moves:900,rates:{inacc:.1,mist:.05,blun:.02},phases:{}}}}],engines:{}}}))
 if(ls.partie){await p.route('**/api/games/7',r=>r.fulfill({json:{id:7,pgn,my_color:'w'}}))}
 await p.addInitScript(([ls,l])=>{for(const [k,v] of Object.entries({'ot-hjlock':'0','ot-lang':l,'ot-fx':'aus',...ls}))if(k.startsWith('ot-')&&localStorage.getItem(k)==null)localStorage.setItem(k,v)},[ls,lang])
 await p.goto('http://127.0.0.1:'+server.address().port+'/frame?mehr=spaet'+(lang==='de'?'':'&lang='+lang)+hash,{waitUntil:'commit'});return{p,errors,los:()=>los(),n:()=>n}
}
const heute=p=>p.waitForFunction(()=>typeof HJ!=='undefined'&&view==='heute'&&!document.querySelector('#ladeBild')&&document.querySelector('#today').innerText.trim().length>20)
// Still verschluckte Fehler zählen mit
const fehler=p=>p.evaluate(()=>STERR.map(x=>x.m).filter(m=>/not defined|before initialization|is not a function|undefined/.test(m)))
async function staende(browser,out){
 for(const [n,[hero,ls]] of Object.entries(STAND))for(const lang of n==='unterwegs'?['de','ru']:['de']){
  const {p,errors,los}=await seite(browser,{hero,ls,lang}),at=` (${n} ${lang})`
  try{
   await heute(p);await p.waitForTimeout(1900);assert.equal(await p.evaluate(()=>MEHR.da),false);assert.equal(await p.evaluate(()=>typeof tacNext),'undefined','Der zweite Teil fehlt noch')
   // Von selbst läuft auch das: Neuzeichnen, Drehen, Verlassen und Wiederkommen
   await p.evaluate(()=>{tdRender();dispatchEvent(new Event('resize'));document.dispatchEvent(new Event('visibilitychange'));dispatchEvent(new Event('pagehide'));dispatchEvent(new Event('focus'))});await p.setViewportSize({width:1000,height:700});await p.waitForTimeout(150);await p.setViewportSize({width:390,height:844});await p.waitForTimeout(150)
   assert.deepEqual([errors,await fehler(p)],[[],[]],'„Heute“ kommt allein zurecht'+at);if(out)await p.screenshot({path:path.join(out,`nachladen-${n}-${lang}.png`)})
   los();await p.waitForFunction(()=>MEHR.da);await p.waitForTimeout(500);assert.equal(await p.evaluate(()=>typeof tacNext),'function')
   // Die Karten sind jetzt vollständig und dieselben wie im Vorrat
   assert.equal(await p.evaluate(d=>JSON.stringify(Object.entries(d).map(([k,v])=>v.findIndex((r,i)=>JSON.stringify(r)!==JSON.stringify(LP_DECK[k][i])))),deck),JSON.stringify(Object.keys(deck).map(()=>-1)),'Lernkarten vollständig'+at)
   if(ls.partie)await p.waitForFunction(()=>GV.srvId===7);assert.deepEqual([errors,await fehler(p)],[[],[]],'Danach auch'+at)
  }catch(e){throw Object.assign(e,{message:e.message+at+' '+errors.join('\n').slice(0,600)})}finally{await p.close()}
 }
}
// Was sonst noch im Browser liegen kann, wenn jemand die App lange benutzt: jeder Schlüssel, den das Programm liest, muss hier vorkommen
const ALT={'ot-heute':'{"d":"2026-12-24","l":[{"i":"karten","t":"2 Lernkarten für dich","a":{"ic":"book"}}],"u":1}','ot-geraet':'ab12cd','ot-konto':'tester','ot-botlive':'41','ot-duo':'{"n":"Mila","ich":"b","tc":"5+3","m":["e2e4"],"t":{"w":1000,"b":2000},"uhr":[]}','ot-duo-n':'Mila','ot-duo-art':'lernen','ot-duo-ms':'[{"n":"Mila","ich":"w","m":1,"raten":{},"x":{"white":"A","black":"B","event":"","date":"","result":"","from":"","moves":["e2e4","e7e5"],"keys":[]}}]','ot-falle':'schaefer,caro','ot-brettfrage':'m41,p9','ot-duo-l':'e4|Philidor','ot-duo-z':'5','ot-duo-wo':'fern','ot-duo-w':'los','ot-duo-h-ich':'viel','ot-duo-co':'theo','ot-duo-team':'{"Mila|e4|Italienisch (Giuoco Piano)":4}','ot-duo-h-gast':'keine','ot-duo-tc':'5+3','ot-zughilfe':'aus','ot-zugtiefe':'zu','ot-hero-offen':'1','ot-view':'spiel','ot-lotte':'pn','ot-char':'ben','ot-gegner':'ben','ot-usub':'gegner','ot-lsub':'taktik','ot-rep':'custom','ot-pick':'e4|Spanisch (Ruy Lopez)','ot-chars':JSON.stringify([{id:'c1',n:'Max',e:'🙂',elo:1200,ow:[],ob:[]}]),'ot-coach':'theo','ot-coach-on':'0','ot-tth':'fork','ot-egi':'3','ot-endg':'{"kqk":{"help":1}}','ot-tc':'5+3','ot-ngcol':'b','ot-brett':'chessnut-move','ot-kreise':'0','ot-zen':'0','ot-arrows':'1','ot-pieces':'1','ot-sound':'1','ot-talk-open':'1','ot-tvf':'alle','ot-tdh':'1','ot-today':'null','ot-openmode':'drill','ot-of-spiel':'alle','ot-of-gegner':'alle','ot-my':'w','ot-imp':'{"li":{"auto":1,"try":0}}','ot-implock':'1','ot-hjname':'René','ot-l10o':'{"de":{}}','ot-gmlist':'[]','ot-game-offer':'{"d":"2026-12-01","n":1}','ot-training-events':'{"seq":1,"items":[{"seq":1,"kind":"tac","t":1,"themes":[],"result":"clean","puzzle":"a"}]}','ot-lm':'{"Italienisch (Giuoco Piano)":{"n":2}}','ot-lp-cause':'rush','ot-tvr':'null','ot-gt-ben':'{"quiz:w":{"ok":1,"n":2}}','ot-gta':'{}','ot-journey-motion':'0','ot-nartest':'','ot-hero':'null'}
async function gespeichert(browser){
 const quelle=fs.readdirSync(path.join(__dirname,'../src/app')).map(f=>fs.readFileSync(path.join(__dirname,'../src/app',f),'utf8')).join('\n')+fs.readFileSync(path.join(__dirname,'../src/server_list.js'),'utf8'),liest=[...new Set([...quelle.matchAll(/ls\.get\(\s*'(ot-[a-z0-9-]+)'/g)].map(m=>m[1]))],kennt=new Set([...Object.keys(ALT),...Object.values(STAND).flatMap(([,l])=>Object.keys(l)),'ot-lang','ot-fx','ot-hjlock','ot-stgall','ot-cm2-','ot-an-','ot-pz-','ot-gt-','ot-gtg-','ot-spsave'])
 assert.deepEqual(liest.filter(k=>!kennt.has(k)),[],'Neuer gespeicherter Wert: hier eintragen, damit der Start auch damit geprüft ist')
 const {p,errors,los}=await seite(browser,{hero:STAND.unterwegs[0],ls:{...ALT,'ot-lastpgn':pgn}});try{
  await heute(p);await p.waitForTimeout(900);assert.deepEqual([errors,await fehler(p)],[[],[]],'Mit allem, was gespeichert sein kann');los();await p.waitForFunction(()=>MEHR.da);await p.waitForFunction(()=>GV.loaded);assert.equal(await p.evaluate(()=>GV.san.length),8,'Die letzte Partie ist wieder da');assert.deepEqual([errors,await fehler(p)],[[],[]])
 }finally{await p.close()}
}
// Bricht der Start trotzdem einmal ab, bleibt das Startbild nicht stumm
async function rettung(browser){
 for(const art of ['kaputt','fehlt']){seed({state:{lm:{},endg:{}},hero:STAND.unterwegs[0]});const p=await browser.newPage({viewport:{width:390,height:844},locale:'de-DE'});try{
  await p.route('**/js/st-app.js*',async r=>{if(art==='fehlt')return r.fulfill({status:404,body:''});const a=await r.fetch();return r.fulfill({response:a,body:(await a.text()).replace('\ngInit();\n','\ngibtEsNicht();\n')})})
  await p.goto('http://127.0.0.1:'+server.address().port+'/frame?mehr=spaet',{waitUntil:'commit'});const k=p.locator('#ladeBild button');await k.waitFor({timeout:4000});assert.equal(await k.innerText(),'Neu laden');assert.equal(await p.locator('#ladeBild [role=alert]').innerText(),'Der Start hat nicht geklappt.');assert.equal((await k.boundingBox()).height>=43.5,true)
  await p.unroute('**/js/st-app.js*');await k.click();await heute(p)
 }finally{await p.close()}}
}
async function bedienen(browser){
 const {p,errors,los}=await seite(browser,{hero:STAND.unterwegs[0]});try{
  await heute(p);await p.locator('#sw [data-v=spielen]').click();await p.waitForTimeout(200);assert.deepEqual(await p.evaluate(()=>[view,document.body.classList.contains('wartet')]),['heute',true],'Der Tipp wartet')
  los();await p.waitForFunction(()=>view==='spiel');assert.equal(await p.evaluate(()=>document.body.classList.contains('wartet')),false);await p.locator('#so-list').waitFor();assert.deepEqual([errors,await fehler(p)],[[],[]])
 }finally{await p.close()}
 // Eine Kachel, die inzwischen neu gezeichnet wurde
 const b=await seite(browser,{hero:STAND.unterwegs[0]});try{
  await heute(b.p);const k=b.p.locator('#today [data-td]').first(),id=await k.getAttribute('data-td');await k.click();await b.p.evaluate(()=>tdRender());assert.equal(await b.p.evaluate(()=>view),'heute');b.los();await b.p.waitForFunction(()=>MEHR.da);await b.p.waitForFunction(()=>view!=='heute'||SEITEN.stack.length||document.querySelector('#today').innerText,null);await b.p.waitForTimeout(400);assert.ok(id);assert.deepEqual([b.errors,await fehler(b.p)],[[],[]])
 }finally{await b.p.close()}
}
async function ausfall(browser){
 const {p,errors,n}=await seite(browser,{hero:STAND.unterwegs[0],spaet:2});try{
  await heute(p);await p.waitForFunction(()=>MEHR.n>0);await p.locator('#sw [data-v=train]').click();await p.waitForFunction(()=>MEHR.da,null,{timeout:12000});await p.waitForFunction(()=>view==='training');assert.equal(n(),3,'Beim dritten Mal da');assert.deepEqual(errors,[])
 }finally{await p.close()}
}
async function links(browser){
 const {p,errors,los}=await seite(browser,{hero:STAND.unterwegs[0],hash:'#go=imp'});try{
  await p.waitForFunction(()=>typeof MEHR!=='undefined');await p.waitForTimeout(500);assert.equal(await p.locator('#ladeBild').count(),1,'Ein Link wartet hinter dem Startbild');los();await p.waitForFunction(()=>PV.on);assert.equal(await p.locator('#ladeBild').count(),0);assert.deepEqual([errors,await fehler(p)],[[],[]])
 }finally{await p.close()}
}
