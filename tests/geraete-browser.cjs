/* Zwei Geräte gleichzeitig offen: Lernkarten und Punkte beider bleiben, die Sichtbarkeit aus den Einstellungen hält, Zurücksetzen gilt überall.
   Wie der Server zusammenführt, prüft tests/progress.php. Hier geht es darum, dass die App ihren Stand nennt und das Ergebnis übernimmt. */
const assert=require('node:assert/strict')
const {server}=require('./browser-fixture.cjs')
function cloud(hero){
 const S={hero,lp:{},merged:0,was:[]},same=(old,v,was,at)=>!old?.[at]||was===old[at]||v[at]===old[at]
 const put=(old,v,was,at,join)=>{
  if((old?.rst||0)>(v.rst||0))return[old,true]
  if((old?.rst||0)<(v.rst||0)||same(old,v,was,at))return[v,false]
  S.merged++;return[{...join(old,v),[at]:Math.max(old[at],v[at])+1},true]
 }
 S.heroPut=b=>{
  const{was,...v}=b;S.was.push(was);if(S.hero)Object.assign(v,{pub:S.hero.pub,prof:S.hero.prof})
  const[h,m]=put(S.hero,v,was,'last',(a,b)=>({...a,...b,xp:Math.max(a.xp,b.xp),done:{...a.done,...b.done}}));S.hero=h
  return{ok:true,last:h.last,...(m?{merged:h}:{})}
 }
 S.lpPut=b=>{
  const{srv,...v}=b,[l,m]=v.v!==1||S.lp.v!==1?[v,false]:put(S.lp,v,srv,'at',(a,b)=>({...a,...b,cards:{...a.cards,...b.cards}}));S.lp=l
  return{ok:true,at:l.at||0,...(m?{merged:l}:{})}
 }
 return S
}
module.exports=async function devices(browser){
 const base='http://127.0.0.1:'+server.address().port,errors=[]
 const open=async S=>{
  const c=await browser.newContext({locale:'de-DE',viewport:{width:390,height:844}}),p=await c.newPage();p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.stack||e.message))
  await p.route('**/api/hero',r=>r.fulfill({json:r.request().method()==='PUT'?S.heroPut(r.request().postDataJSON()):{me:{id:'t',name:'René'},hero:S.hero}}).catch(()=>{}))
  await p.route('**/api/state',r=>{const j=r.request().method()==='PUT'&&r.request().postDataJSON();return r.fulfill({json:!j?{lp:S.lp}:j.k==='lp'?S.lpPut(j.v):{ok:true}}).catch(()=>{})})
  await p.addInitScript(()=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:'de',view:'heute',fx:'aus',sound:'0'}))localStorage.getItem('ot-'+k)??localStorage.setItem('ot-'+k,v)})
  await load(p,()=>p.goto(base+'/frame'));return p
 }
 // Beim Start gleicht die App dreimal ab, zuletzt nach 1,8 Sekunden. Danach ist Ruhe.
 const load=async(p,go)=>{await go();await p.waitForFunction(()=>HJ.synced&&JC.ok);await p.waitForTimeout(2200)}
 const card=(p,k)=>p.evaluate(k=>{const s=lpLoad();s.cards[k]={...lpSchedule(null,3,hjToday()),id:7,first:hjToday()};lpStore(s)},k)
 const cards=p=>p.evaluate(()=>Object.keys(lpLoad().cards).filter(k=>/^karte/.test(k)).sort()),until=(p,f,a)=>p.waitForFunction(f,a,{timeout:8000})
 const wait=async(ok,what)=>{for(let i=0;i<80&&!ok();i++)await new Promise(f=>setTimeout(f,100));assert.ok(ok(),what)}
 const start=()=>({xp:900,done:{dorf1:1,dorf2:2},stars:[],pro:true,stgV:1,stg:99,elo:912,eloN:14,pub:true,prof:true,last:1000})
 // Jeder Abschnitt hat eigene Geräte und einen eigenen Server, deshalb laufen alle zugleich.
 await Promise.all([
 // 1 · Lernkarten und Punkte: B lernt zuerst, A danach, ohne dass eines neu lädt.
 async()=>{
  const S=cloud(start()),A=await open(S),B=await open(S)
  await card(B,'karteB');await wait(()=>S.lp.cards?.karteB,'Karte von B gespeichert')
  await card(A,'karteA');await wait(()=>S.lp.cards?.karteA,'Karte von A gespeichert')
  assert.ok(S.lp.cards.karteB,'A löscht die Karte von B nicht');await until(A,()=>!!lpLoad().cards.karteB);assert.deepEqual(await cards(A),['karteA','karteB'])
  // Gelöschtes bleibt gelöscht, solange niemand dazwischen gespeichert hat.
  await A.evaluate(()=>{const s=lpLoad();delete s.cards.karteA;lpStore(s)});await wait(()=>!S.lp.cards.karteA,'Entferntes bleibt entfernt')
  await card(A,'karteA');await wait(()=>S.lp.cards.karteA,'wieder da')
  await B.evaluate(()=>{HJ.s.xp+=100;HJ.s.done.dorf3=3;hjSave()});await wait(()=>S.hero.xp>=1000&&S.hero.done.dorf3,'Punkte von B')
  await A.evaluate(()=>{HJ.s.xp+=15;HJ.s.done.dorf4=4;HJ.s.stars.dorf4=2;hjSave()});await wait(()=>S.hero.done.dorf4,'Kapitel von A')
  assert.ok(S.hero.xp>=1000&&S.hero.done.dorf3,'A nimmt B nichts weg');await until(A,()=>HJ.s.xp>=1000&&HJ.s.done.dorf3&&HJ.s.done.dorf4)
  assert.equal(S.hero.stars.dorf4,2,'Aus [] vom Server wird wieder {}')
  await load(B,()=>B.reload());assert.deepEqual(await cards(B),['karteA','karteB']);assert.ok(await B.evaluate(()=>!!HJ.s.done.dorf3&&!!HJ.s.done.dorf4),'B kennt nach dem Laden beide Kapitel')
  // Ein Gerät allein passt immer: Es wird nichts zusammengeführt.
  await A.close();await B.evaluate(()=>{HJ.s.xp+=1;hjSave()});await B.waitForTimeout(1200);const n=S.merged
  for(let i=0;i<3;i++){await B.evaluate(()=>{HJ.s.xp+=5;hjSave()});await card(B,'karteC'+i);await B.waitForTimeout(1100)}
  assert.equal(S.merged,n,'allein kein Zusammenführen');await B.context().close()
 },
 // 2 · Ohne Netz gelernt, inzwischen lernt ein anderes Gerät: Nach dem Laden ist beides da.
 async()=>{
  const S=cloud(start()),A=await open(S);await card(A,'karte0');await wait(()=>S.lp.cards?.karte0,'erste Karte')
  await until(A,()=>lpLoad().srv===lpLoad().at);await A.route('**/api/state',r=>r.abort());await card(A,'karteOhneNetz');await A.waitForTimeout(1100);await A.unroute('**/api/state')
  await A.route('**/api/state',r=>{const j=r.request().method()==='PUT'&&r.request().postDataJSON();return r.fulfill({json:!j?{lp:S.lp}:j.k==='lp'?S.lpPut(j.v):{ok:true}}).catch(()=>{})})
  S.lp={...S.lp,at:Date.now()+5000,cards:{...S.lp.cards,karteAnderes:S.lp.cards.karte0}}
  await load(A,()=>A.reload());await until(A,()=>!!lpLoad().cards.karteAnderes);assert.deepEqual(await cards(A),['karte0','karteAnderes','karteOhneNetz']);assert.ok(S.lp.cards.karteOhneNetz);await A.context().close()
 },
 // 3 · Zurückgesetzt auf einem Gerät: Das andere bringt nichts zurück und beginnt auch neu.
 async()=>{
  const S=cloud(start()),A=await open(S),B=await open(S);await card(B,'karteB');await wait(()=>S.lp.cards?.karteB,'Karte')
  await A.evaluate(()=>{const ask=askBox;try{askBox=(t,o)=>{window.__reset=o.run};stgResetAsk()}finally{askBox=ask}});await Promise.all([A.waitForNavigation(),A.evaluate(()=>{window.__reset()})])
  await wait(()=>S.hero.rst&&S.lp.rst,'zurückgesetzt');const rst=S.hero.rst
  await card(B,'karteB2');await B.evaluate(()=>{HJ.s.xp+=5;hjSave()});await until(B,r=>HJ.s.rst===r&&!Object.keys(lpLoad().cards).length,rst)
  assert.equal(S.hero.rst,rst);assert.deepEqual(Object.keys(S.lp.cards),[]);assert.ok(S.hero.xp<100,'Punkte bleiben bei null: '+S.hero.xp);await A.context().close();await B.context().close()
 },
 // 4 · In den Einstellungen abgeschaltet, während ein Fenster offen ist: Nach dem Laden weiß es auch die App.
 async()=>{
  const S=cloud(start()),A=await open(S);
  S.hero.pub=S.hero.prof=false;await A.evaluate(()=>{HJ.s.xp+=15;hjSave()});await wait(()=>S.hero.xp===915,'weitergespielt');assert.deepEqual([S.hero.pub,S.hero.prof],[false,false]);await load(A,()=>A.reload());assert.deepEqual(await A.evaluate(()=>[HJ.s.pub,HJ.s.prof]),[false,false]);await A.context().close()
 },
 ].map(f=>f()))
 assert.deepEqual(errors,[])
 console.log('PASS: Zwei Geräte behalten Karten, Punkte und Kapitel beider, auch ohne Netz, Zurücksetzen gilt überall, Sichtbarkeit hält')
}
