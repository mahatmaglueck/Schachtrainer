/* Rennen und Jagen: acht Spiele mit eigenem Ziel. Start, Zeichen auf dem Brett, Ende mit passendem Satz, nächste Stufe, Rückweg und Empfehlung. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
const DUEL=['lauf','kaefig','herde','schafe','jagd'],SOLO=['mauer','platz','tausch']
module.exports=async function race(browser,out){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2,dorf3:3},pro:1,stgV:1,stg:99,elo:800,eloN:14}})
 const runs=[[320,568,'dark','ru'],[390,844,'light','de'],[1280,800,'dark','en']].filter(r=>!process.env.NUR||r[0]===+process.env.NUR)
 await Promise.all((await Promise.all(runs.map(r=>one(browser,out,...r)))).map(f=>f()))
 console.log('PASS: Rennen und Jagen, fünf Gegnerspiele und drei allein, Zeichen, Ende, Rückweg und Empfehlung, drei Breiten und drei Sprachen')
}
async function one(browser,out,width,height,theme,lang){
 const de=lang==='de',at=lang+' '+width,p=await browser.newPage({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE'}),errors=[]
 p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.stack||e.message));await p.route('**/api/gm/**',r=>r.fulfill({status:502,json:{}}))
 await p.addInitScript(l=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus',sound:'0','coach-on':'1',coach:'erna'}))localStorage.setItem('ot-'+k,v)},lang)
 await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(de?'':'?lang='+lang));await p.locator('#tdLos').waitFor();await p.waitForFunction(()=>HJ.synced)
 const shot=x=>out&&p.screenshot({path:path.join(out,`rennen-${x}-${lang}-${width}-${theme}.jpg`),quality:84,fullPage:true}),T=(k,o)=>p.evaluate(([k,o])=>window.eval('T')(k,o),[k,o])
 const fits=async w=>{assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,w+' passt bei '+at);assert.doesNotMatch(await p.locator('main').innerText(),/\b(re|na|mg|mini|gr)\.[a-z]|\{\w\}|undefined|NaN/,w+' '+at)}
 const marks=(sel,n)=>p.waitForFunction(([s,n])=>document.querySelectorAll('#board square.'+s).length===n,[sel,n]),say=()=>p.locator('#otext .cobub').innerText(),score=()=>p.locator('.naScore').innerText()
 const back=async()=>{await p.evaluate(()=>stgToastOff());await p.locator('#trainingBack').click()}
 // Eine feste Aufstellung. Der Gegner spielt nur, was der Test vorgibt.
 const set=(id,men,x={})=>p.evaluate(([id,men,x])=>{mgStart(id);MGS.set={kind:id,solo:RE[id].solo,par:2,men:Object.entries(men).map(([k,v])=>({q:naSq(k),c:v[0],t:v[1]})),...x,...(x.wall?{wall:x.wall.map(naSq)}:{}),...(x.food?{food:x.food.map(k=>[naSq(k),'f'])}:{}),...(x.home?{home:Object.entries(x.home).map(([k,v])=>({q:naSq(k),c:v[0],t:v[1]}))}:{})};MGS.g=reGame(MGS.set);MGS.mine=0;draw()},[id,men,x])
 const tap=(a,b)=>p.evaluate(([a,b])=>{mgTap(a);mgTap(b)},[a,b]),end=(id,won)=>T(won?'re.won.'+id:'re.lost.'+id,{n:'Lotte'})
 return async()=>{try{
  // 1 · Zugang in der Reise, beim ersten Mal mit Geschichte und Aufgabe
  await p.evaluate(()=>goTab('held'));await p.locator('[data-td=mini-lauf]').waitFor();await p.locator('[data-td=mini-lauf]').click();await p.locator('#mgIntro').waitFor();const intro=await p.locator('#mgIntro').innerText();assert.ok(intro.includes(await T('re.lauf.r'))&&intro.includes(await T('re.lauf.line')));await fits('Geschichte');await p.locator('#mgGo').click();await p.waitForFunction(()=>mode==='mini'&&MGS.id==='lauf')
  // 2 · Jedes Gegnerspiel startet, passt aufs Handy und zeigt sein Ziel: golden das eigene, rot das des Gegners.
  for(const id of DUEL){await p.evaluate(id=>mgStart(id),id);await marks('re-ziel',id==='schafe'?0:8);await marks('re-fremd',['jagd','kaefig'].includes(id)?8:0);assert.ok((await score()).length>5);await fits(id);if(id==='schafe'||id==='jagd')await shot(id)
   assert.ok(await p.evaluate(()=>{const g=reGame(MGS.set);let n=0;while(!g.result()&&n++<400){const L=g.moves();g.move(L[n*5%L.length])}return!!g.result()}),id+' endet')}
  // 3 · Gewonnen: passender Satz, zwei Sterne gegen Lotte, der nächste Gegner ist stärker.
  const wins={lauf:[{a7:'wk',h5:'bk'},'a7','a8'],kaefig:[{c1:'wq',a8:'bk'},'c1','c7'],herde:[{a7:'wp',h1:'br'},'a7','a8'],jagd:[{a1:'wr',a2:'bp'},'a1','a2'],schafe:[{h2:'ws',b7:'ws',a8:'bf'},'h2','g3']}
  for(const id of DUEL){await p.evaluate(id=>{HJ.s.mg||={};HJ.s.mg[id]={}},id);await set(id,wins[id][0]);await tap(wins[id][1],wins[id][2]);assert.deepEqual(await p.evaluate(()=>[MGS.res,MGS.stars,HJ.s.mg[MGS.id].lv]),['w',2,1],id);assert.ok((await say()).includes(await end(id,true)),id)}
  await fits('Gewonnen');await shot('gewonnen')
  // Verloren: Der Satz sagt, worauf es ankommt. Beim nächsten Versuch wartet derselbe Gegner.
  const loses={lauf:[{a4:'wk',h2:'bk'},'a4','a5','h2h1'],kaefig:[{h8:'wq',a2:'bk'},'h8','h7','a2a1'],herde:[{a2:'wp',h3:'br'},'a2','a3','h3a3'],jagd:[{h8:'wr',a2:'bp'},'h8','h7','a2a1'],schafe:[{b2:'ws',h6:'ws',d3:'bf'},'h6','g7','d3c2']}
  for(const id of DUEL){await p.evaluate(([id,u])=>{HJ.s.mg[id]={};window.keep||=naBot;naBot=g=>g.moves().find(m=>m.from+m.to===u)},[id,loses[id][3]]);await set(id,loses[id][0]);await tap(loses[id][1],loses[id][2]);await p.waitForFunction(()=>MGS.res);assert.equal(await p.evaluate(()=>MGS.res+(HJ.s.mg[MGS.id].lv||0)),'b0',id);assert.ok((await say()).includes(await end(id,false)),id)}
  await p.evaluate(()=>{naBot=keep});await fits('Verloren')
  // 4 · Der Trainer warnt, wenn der Turm im nächsten Zug verloren geht, aber nicht um jeden Bauern.
  await p.evaluate(()=>{window.go=null;mgBot=()=>{window.go=1}});await set('jagd',{b8:'wr',h1:'wr',a7:'bp',c7:'bp'});await tap('h1','h6');await p.waitForFunction(()=>window.go);assert.ok(!(await say()).includes('h6'));await set('jagd',{a1:'wr',h1:'wr',b7:'bp'});await p.evaluate(()=>{window.go=null});await tap('a1','a6');await p.waitForFunction(()=>window.go);{const s=await say();assert.ok(s.includes((await T('mp.s.haengt',{s:'a6',n:'Lotte',m:'#'})).split('#')[0]),'warnt vor a6: '+s);assert.match(s,/[a-h][1-8] → [a-h][1-8]/,'und nennt den besseren Zug')};await set('herde',{a2:'wp',h2:'wp',h8:'br'});await p.evaluate(()=>{window.go=null});await tap('a2','a3');await p.waitForFunction(()=>window.go);assert.ok(!(await say()).includes(await T('na.warn',{s:'h2',n:'Lotte'}))&&!(await say()).includes((await T('mp.s.haengt',{s:'h2',n:'Lotte',m:'#'})).split('#')[0]),'Ein bedrohter Bauer ist hier normal')
  // 5 · Allein: Fahnen, Mauern und das eigene Feld jeder Figur sind zu sehen. Kürzester Weg: drei Sterne und die nächste Aufgabe.
  await set('mauer',{a1:'wr'},{food:['a4','d4'],wall:['b1','d1']});await marks('re-fahne',2);await marks('re-mauer',2);assert.equal(await score(),await T('na.left',{n:2,m:0}));await tap('a1','a4');await tap('a4','d4');assert.deepEqual(await p.evaluate(()=>[MGS.res,MGS.stars]),['w',3]);assert.equal(await p.locator('#prepa').innerText(),await T('re.go'));await fits('Mauer');await p.locator('#prepa').click();assert.equal(await p.evaluate(()=>MGS.step.i),1)
  await set('platz',{a1:'wr',b1:'wn'},{home:{a4:'wr',c3:'wn'}});await marks('re-heim',2);assert.equal(await score(),await T('re.left',{n:2,m:0}));await tap('a1','a4');await marks('re-da',1);await tap('b1','c3');assert.equal(await p.evaluate(()=>MGS.stars),3)
  // Seitenwechsel: Beide Farben gehören dir, geschlagen wird nicht. Ein Umweg kostet Sterne, die Aufgabe bleibt.
  await set('tausch',{a1:'wr',a3:'br'},{home:{a3:'wr',a1:'br'},par:4});assert.deepEqual(await p.evaluate(()=>[mgDests().has('a3'),mgDests().get('a1').includes('a3')]),[true,false]);for(const m of ['a1b1','b1c1','c1c3','c3b3','a3a2','a2a1','b3a3'])await tap(m.slice(0,2),m.slice(2));assert.deepEqual(await p.evaluate(()=>[MGS.res,MGS.stars,HJ.s.mg.tausch.lv||0]),['w',1,0]);await fits('Seitenwechsel')
  for(const id of SOLO)for(const lv of [0,9]){await p.evaluate(([id,lv])=>{HJ.s.mg[id]={lv};mgStart(id)},[id,lv]);assert.equal(await p.locator('#olabel').innerText(),await T('re.step',{a:lv+1,b:10}));assert.ok(await p.evaluate(()=>MGS.set.par>1&&!MGS.g.result()));if(lv)await shot(id)}
  // 6 · Zurück führt zur selben Karte. Zu drei Grundsätzen empfiehlt der Trainer eins dieser Spiele.
  await back();assert.equal(await p.evaluate(()=>view),'held');assert.deepEqual(await p.evaluate(()=>[10,20,21].map(naFor)),['kaefig','herde','lauf'])
  assert.deepEqual(errors,[])
 }finally{await p.close()}}
}
