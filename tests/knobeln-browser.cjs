/* Knobeln: suchen, reisen, friedlich aufstellen, alles bewachen. Antippen auf dem echten Brett, Zahlen und Zeichen, Sterne, Sackgasse, Rückweg. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
module.exports=async function puzzle(browser,out){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2,dorf3:3},pro:1,stgV:1,stg:99,elo:800,eloN:14}})
 const runs=[[320,568,'dark','ru'],[390,844,'light','de'],[1280,800,'dark','en']].filter(r=>!process.env.NUR||r[0]===+process.env.NUR)
 await Promise.all((await Promise.all(runs.map(r=>one(browser,out,...r)))).map(f=>f()))
 console.log('PASS: Vier Knobelspiele, Antippen, Zahlen und Zeichen, Sterne und Sackgasse, drei Breiten und drei Sprachen')
}
async function one(browser,out,width,height,theme,lang){
 const de=lang==='de',at=lang+' '+width,p=await browser.newPage({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE'}),errors=[]
 p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.stack||e.message))
 await p.addInitScript(l=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus',sound:'0','coach-on':'1',coach:'erna'}))localStorage.setItem('ot-'+k,v)},lang)
 await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(de?'':'?lang='+lang));await p.locator('#tdLos').waitFor();await p.waitForFunction(()=>HJ.synced)
 const shot=x=>out&&p.screenshot({path:path.join(out,`knobeln-${x}-${lang}-${width}-${theme}.jpg`),quality:84,fullPage:true}),T=(k,o)=>p.evaluate(([k,o])=>window.eval('T')(k,o),[k,o])
 const fits=async w=>{assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,w+' passt bei '+at);assert.doesNotMatch(await p.locator('main').innerText(),/\b(kn|re|na|mg|mini)\.[a-z]|\{\w\}|undefined|NaN/,w+' '+at)}
 // Wie mit dem Finger: auf das Feld tippen, nicht die Funktion rufen
 const tap=async(...L)=>{for(const s of L){await p.evaluate(()=>stgToastOff());const r=await(await p.waitForFunction(()=>{const r=document.querySelector('#board cg-board')?.getBoundingClientRect();return r?.width?{x:r.x,y:r.y,width:r.width,height:r.height}:null})).jsonValue();await p.mouse.click(r.x+(s.charCodeAt(0)-96.5)*r.width/8,r.y+(8.5-s[1])*r.height/8);await p.waitForTimeout(40)}}
 const marks=(sel,n)=>p.waitForFunction(([s,n])=>document.querySelectorAll('#board square.'+s).length===n,[sel,n]),score=()=>p.locator('.naScore').innerText(),state=()=>p.evaluate(()=>[MGS.res,MGS.stars,HJ.s.mg[MGS.id].lv||0]),say=()=>p.locator('#otext .cobub').innerText()
 const set=(id,lv,x)=>p.evaluate(([id,lv,x])=>{HJ.s.mg||={};HJ.s.mg[id]={lv};mgStart(id);if(x){Object.assign(MGS.set,{...x,...(x.hid?{hid:Object.entries(x.hid).map(([k,v])=>({q:naSq(k),c:v[0],t:v[1]}))}:{})});MGS.g=knGame(MGS.set);MGS.mine=0;draw()}scrollTo(0,0)},[id,lv,x])
 return async()=>{try{
  // 1 · Zugang und Geschichte. Danach verschwindet der Rest des Bretts, der Auftrag nennt Anzahl und Figuren.
  await p.evaluate(()=>goTab('held'));await p.locator('[data-td=mini-suche]').waitFor();await p.locator('[data-td=mini-suche]').click();await p.locator('#mgIntro').waitFor();assert.ok((await p.locator('#mgIntro').innerText()).includes(await T('mini.suche')));await fits('Geschichte');await p.locator('#mgGo').click();await p.waitForFunction(()=>MGS.id==='suche');await marks('re-aus',48);assert.ok((await say()).includes(await T('kn.p.r')))
  // 2 · Suchen: Zahlen bleiben stehen, eine gefundene Figur erscheint. Wenige Fragen, drei Sterne.
  await set('suche',5,{hid:{c3:'br',e5:'bb'},par:8});await tap('c7','d4','g7');assert.deepEqual(await p.evaluate(()=>[...MGS.g.na.asked.values()]),[2,1,1]);await marks('kn-n1',2);await marks('kn-n2',1);assert.equal(await score(),await T('kn.suche.s',{n:2,m:3}));await tap('d4');assert.equal(await p.evaluate(()=>MGS.mine),3,'Noch einmal fragen kostet nichts');await fits('Suchen');await shot('suche');await tap('c3');await p.locator('#board piece.black.rook').waitFor();assert.equal(await p.locator('#board piece.black.rook').count(),1);await tap('e5');assert.deepEqual(await state(),['w',3,6]);assert.ok((await say()).includes(await T('kn.won.suche',{m:5})));assert.equal(await p.locator('#prepa').innerText(),await T('re.go'))
  // 3 · Friedlich aufstellen: Streit ist rot, Antippen nimmt weg, mehr als erlaubt geht nicht.
  await set('frieden',1);await tap('c6','c5');await marks('kn-streit',2);assert.equal(await score(),await T('kn.frieden.s',{n:2,m:2}));await tap('c5');await marks('kn-streit',0);assert.equal(await p.evaluate(()=>MGS.g.na.men.length),1);await tap('d4','e6','f3','f5');assert.ok((await say()).includes(await T('kn.full')));await fits('Aufstellen');await shot('frieden')
  await set('frieden',1);await tap('c5','d3','e6','f4');assert.deepEqual(await state(),['w',3,2]);assert.ok((await say()).includes(await T('kn.won.frieden')))
  // 4 · Alles bewachen: Unbewachte Felder tragen einen Ring. Zu viele Versuche kosten Sterne, dann bleibt die Aufgabe.
  await set('wache',0);await tap('c6');await marks('kn-offen',5);assert.equal(await score(),await T('kn.wache.s',{n:0,m:5}));await shot('wache');await tap('c6','d5');assert.deepEqual(await state(),['w',2,1]);await set('wache',0);for(const s of ['c6','c5','c4','d4','e4'])await tap(s,s);await tap('d5');assert.deepEqual(await state(),['w',1,0]);await fits('Bewachen')
  // 5 · Springerreise: Ziel antippen genügt. Wer steckenbleibt, versucht dieselbe Reise noch einmal, mit weniger Sternen.
  const tour=()=>p.evaluate(()=>knTour(MGS.g.na.men[0].q,MGS.g.free).slice(1).map(naKey));await set('reise',0);const way=await tour();await tap(way[0]);await marks('kn-spur',1);assert.equal(await score(),await T('kn.reise.s',{n:6}));await tap(...way.slice(1));assert.deepEqual(await state(),['w',3,1]);await fits('Reise');await shot('reise')
  await set('reise',1);const from=await p.evaluate(()=>MGS.g.na.men[0].q);const dead=await p.evaluate(()=>{const F=new Set(MGS.g.free),go=(q,left,way)=>{const L=naReach('n',q,()=>undefined).filter(t=>left.has(t));if(!L.length)return left.size?way:null;for(const t of L){const r=new Set(left);r.delete(t);const w=go(t,r,[...way,naKey(t)]);if(w)return w}return null},q=MGS.g.na.men[0].q;F.delete(q);return go(q,F,[])});await tap(...dead);if(await p.evaluate(()=>MGS.res==='b')){assert.ok((await say()).includes(await p.evaluate(()=>T('kn.lost.reise',{n:MGS.g.left()}))));await p.locator('#prepa').click();assert.equal(await p.evaluate(()=>MGS.g.na.men[0].q),from);await tap(...await tour());assert.deepEqual(await state(),['w',2,2])}else assert.fail('Sackgasse nicht erkannt: '+dead)
  // 6 · Jede Stufe startet, passt und ist noch nicht gelöst. Zurück führt in die Reise.
  for(const id of ['suche','reise','frieden','wache'])for(const lv of [3,9]){await set(id,lv);assert.ok(await p.evaluate(()=>!MGS.g.result()));await fits(id+lv)}
  await p.evaluate(()=>stgToastOff());await p.locator('#trainingBack').click();assert.equal(await p.evaluate(()=>view),'held')
  assert.deepEqual(errors,[])
 }finally{await p.close()}}
}
