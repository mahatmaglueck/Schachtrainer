/* Dozenten-Bereich, Aufgaben: Jana verteilt, zwei Lernende sehen die Aufgabe auf „Heute“ und lösen sie. Der Server ist nachgebaut,
   seine Rechte prüft tests/aufgaben.php. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
const HERO={xp:900,done:{dorf1:1,dorf2:2},pro:true,stgV:1,stg:99,elo:1000,eloN:12},FEN='6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1'
const tag=n=>{const d=new Date(Date.now()+n*864e5);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
// Ein Server für alle Seiten eines Durchgangs: Aufgaben, an wen, wie weit
const neuerServer=()=>{const L=[],posts=[],M=['ada','ben','jana','zoe'].map(u=>({uid:u,name:{ada:'Ada',ben:'Ben',jana:'Jana Muster',zoe:'Zoë Langername-Beispiel'}[u]}));let id=0
 const nur=t=>({id:t.id,kind:t.kind,item:t.item,fen:t.fen||'',moves:t.moves||'',goal:t.goal,due:t.due})
 const chefs={};return{L,posts,chefs,async route(p,uid){await p.route(/\/api\/(groups|tasks)/,async r=>{if(r.request().url().endsWith('/api/groups/sheets'))return r.fulfill({json:{sheets:[]}});const q=r.request(),u=new URL(q.url()).pathname,b=q.postDataJSON?.()||{};posts.push([uid,q.method(),u,b])
  if(u==='/api/groups/weak')return r.fulfill({json:{groups:[]}})
  if(u==='/api/groups')return uid==='jana'?r.fulfill({json:{groups:[{id:'ag',name:'Schach-AG Mittwoch',more:false,members:M,tasks:L.map(t=>({...nur(t),to:t.to,done:t.to.filter(u=>(t.n[u]||0)>=t.goal),begun:t.to.filter(u=>t.n[u]&&t.n[u]<t.goal)}))}]}}):r.fulfill({status:403,json:{}})
  if(u==='/api/groups/tasks'){L.push({...b,id:++id,n:{}});return r.fulfill({json:{id}})}
  if(q.method()==='DELETE'){L.splice(L.findIndex(t=>t.id===+u.split('/').at(-1)),1);return r.fulfill({json:{ok:true}})}
  if(u==='/api/tasks')return r.fulfill({json:{teachers:chefs[uid]||[],tasks:L.filter(t=>t.to.includes(uid)&&(t.n[uid]||0)<t.goal).map(t=>({...nur(t),n:t.n[uid]||0,created:1,from:{uid:'jana',name:'Jana Muster',group:'Schach-AG Mittwoch'}}))}})
  const t=L.find(t=>t.id===+u.split('/').at(-1));t.n[uid]=Math.max(t.n[uid]||0,b.n);return r.fulfill({json:{ok:true}})})}}}
module.exports=async function aufgaben(browser,out){
 seed({state:{lm:{},endg:{}},hero:HERO})
 await Promise.all([[390,'light','de'],[320,'dark','ru'],[1280,'light','de']].map(async([width,theme,lang])=>{
  const S=neuerServer(),errors=[],at=` ${lang} ${width}`,c=[]
  const auf=async(uid,teach)=>{const x=await browser.newContext({viewport:{width,height:844},colorScheme:theme,reducedMotion:'reduce'}),p=await x.newPage();c.push(x);p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(uid+': '+(e.stack||e.message)));await S.route(p,uid)
   await p.addInitScript(([l,teach,uid])=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',coach:'erna','coach-on':'1',fx:'aus',sound:'0'}))localStorage.setItem('ot-'+k,v);let c;Object.defineProperty(window,'__NC',{get:()=>c,set:v=>{c={...v,teach,uid}},configurable:true})},[lang,teach,uid])
   await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(lang==='de'?'':'?lang='+lang));await p.waitForFunction(()=>MEHR.da&&HJ.synced&&TDL.da);return p}
  const shot=(p,n)=>out&&p.waitForTimeout(150).then(()=>p.screenshot({path:path.join(out,`aufgaben-${n}-${lang}-${width}.png`),fullPage:true})),breit=p=>p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)
  try{
   const J=await auf('jana',true),T=(k,o)=>J.evaluate(([k,o])=>T(k,o),[k,o]),an=sel=>J.locator(sel+'[aria-pressed=true]')
   assert.equal(await J.locator('[data-row^="dz-"]').count(),0,'Ohne Aufgabe keine Karte'+at)
   // Jana verteilt „Gabel“ an alle außer Zoë. Sie selbst ist nicht vorgewählt.
   await J.evaluate(()=>goTab('trainer'));await J.locator('#prDozent').click();await J.locator('[data-dzneu]').click();await J.locator('#dzGeben').waitFor()
   assert.deepEqual(await an('#dznw [data-dzto]').evaluateAll(L=>L.map(b=>b.dataset.dzto)),['ada','ben','zoe'],'alle gewählt, nur man selbst nicht'+at)
   assert.equal(await an('#dznw [data-dzkind]').getAttribute('data-dzkind'),'tac');assert.equal(await an('#dznw [data-dzitem]').getAttribute('data-dzitem'),'fork');assert.equal(await an('#dznw [data-dzgoal]').getAttribute('data-dzgoal'),'5');assert.equal(await an('#dznw [data-dzdue]').getAttribute('data-dzdue'),tag(7))
   assert.equal(await J.locator('#dzGeben').innerText(),await T('dz.give',{n:3}));await J.locator('[data-dzto=zoe]').click();assert.equal(await J.locator('#dzGeben').innerText(),await T('dz.give',{n:2}))
   for(const sel of ['[data-dzitem]','[data-dzgoal]','[data-dzdue]','[data-dzto]','#dzGeben'])assert.ok(await J.locator('#dznw '+sel).evaluateAll(L=>L.every(b=>b.getBoundingClientRect().height>=44)),'hoch genug: '+sel+at)
   assert.equal(await breit(J),true,'kein Querrollen'+at);await shot(J,'neu')
   // Ohne jemanden geht nichts hinaus, an eine Person steht ihr Name da.
   await J.locator('[data-dzto=ada]').click();assert.equal(await J.locator('#dzGeben').innerText(),await T('dz.give1',{n:'Ben'}));await J.locator('[data-dzto=ben]').click();assert.ok(await J.locator('#dzGeben').isDisabled(),'an niemanden'+at);await J.locator('[data-dzto=ada]').click();await J.locator('[data-dzto=ben]').click()
   await J.locator('[data-dzitem="+"]').click();assert.ok(await J.locator('[data-dzitem]').count()>10&&await J.locator('[data-dzitem="+"]').count()===0,'Mehr Themen'+at)
   await J.locator('[data-dzgoal="3"]').click();await J.locator('#dzGeben').click();await J.locator('[data-dztask="1"]').waitFor()
   assert.deepEqual([S.L[0].group,S.L[0].to,S.L[0].kind,S.L[0].item,S.L[0].goal,S.L[0].due],['ag',['ada','ben'],'tac','fork',3,tag(7)]);assert.ok(await J.evaluate(()=>document.activeElement?.dataset.dztask==='1'),'Fokus auf der neuen Aufgabe'+at);assert.ok((await J.locator('[data-dztask="1"]').innerText()).includes(await T('theme.fork')));await shot(J,'dozent')
   // Die übrigen Arten. Eine eigene Stellung bekommt einen Zug davor und einen Vorschlag für die Lösung.
   const neu=async(kind,f)=>{await J.locator('[data-dzneu]').click();await J.locator(`[data-dzkind=${kind}]`).click();await f?.();await J.locator('#dzGeben').click();await J.locator('#dznw').waitFor({state:'hidden'});await J.locator(`[data-dztask="${S.L.at(-1).id}"]`).waitFor()}
   await neu('opening',()=>J.locator('[data-dzitem="1"]').click());await neu('end');await neu('card',async()=>{await J.locator('[data-dzdue="+"]').click();await J.locator('#dzDatum').fill(tag(30))})
   await neu('pos',async()=>{assert.ok(await J.locator('#dzGeben').isDisabled());await J.locator('#dzFen').fill('unsinn');assert.equal(await J.locator('#dzPosMsg').innerText(),await T('dz.fen.bad'));await J.locator('#dzFen').fill(FEN);await J.waitForFunction(()=>$('dzSol').value,null,{timeout:30000});assert.equal(await J.locator('#dzSol').inputValue(),await J.evaluate(()=>de('Rd8#')),'Vorschlag'+at)
    await J.locator('#dzSol').fill('Xx9');assert.ok(await J.locator('#dzGeben').isDisabled(),'falsche Züge'+at);assert.equal(await J.locator('#dzPosMsg').innerText(),await T('dz.sol.bad'));await J.locator('#dzSol').fill(await J.evaluate(()=>'1. '+de('Rd8#')));assert.equal(await breit(J),true);await shot(J,'stellung')})
   assert.deepEqual(S.L.map(t=>[t.kind,t.item,t.goal,t.due]),[['tac','fork',3,tag(7)],['opening','1',1,tag(7)],['end','kqk',1,tag(7)],['card',S.L[3].item,5,tag(30)],['pos','',1,tag(7)]])
   const pos=S.L[4];assert.ok(pos.moves.endsWith(' d1d8')&&await J.evaluate(([f,m,z])=>{const g=new Chess(f);return!!mvUci(g,m.split(' ')[0])&&g.fen().split(' ').slice(0,3).join()===z.split(' ').slice(0,3).join()},[pos.fen,pos.moves,FEN]),'der Zug davor führt zur Stellung: '+JSON.stringify(pos))
   // Was noch nicht gewählt ist, bekommt auch niemand: Zoë hat nur die späteren. Zurücknehmen fragt nach.
   await J.locator('[data-dztask="2"]').click();assert.ok((await J.locator('#dzaw').innerText()).includes('Zoë'));await shot(J,'eine');await J.locator('#dzWeg').click();await J.locator('#askw [data-yes]').click();await J.locator('[data-dztask="2"]').waitFor({state:'detached'});assert.equal(S.L.length,4)
   // Ada und Ben sehen sie ganz oben, mit Janas Namen, dem Stand und dem Termin.
   S.L.splice(1)
   // Wer ist wie weit? In der Reihenfolge der Gruppe, ohne Zahl. Die Übersicht dahinter ist noch die alte, die Seite holt den Stand neu.
   const stand=async(id,soll,frisch)=>{if(frisch){await J.locator('#dozw .pgBack').click();await J.locator('#prDozent').click()}await J.locator(`[data-dztask="${id}"]`).click();const worte=await Promise.all(soll.map(x=>T('dz.is.'+x)));await J.waitForFunction(w=>JSON.stringify([...document.querySelectorAll('#dzStand .dzIst')].map(e=>e.textContent))===JSON.stringify(w),worte)
    assert.equal(await J.locator('#dzStand .tdGroupH small').innerText(),await T('dz.ready',{n:soll.filter(x=>x==='done').length,m:soll.length}));assert.equal(await breit(J),true);await shot(J,'stand-'+soll.join('-'));await J.locator('#dzaw .pgBack').click();await J.locator('#dozw').waitFor()}
   await stand(1,['open','open'])
   for(const uid of ['ada','ben']){const p=await auf(uid,false),row=p.locator('[data-row="dz-1"]'),t=await row.innerText();await row.waitFor()
    for(const x of ['Jana Muster',await T('theme.fork'),await T('today.of',{n:0,m:3})])assert.ok(t.includes(x),x+' fehlt: '+t+at)
    assert.equal(await p.evaluate(()=>document.querySelector('#today [data-row]').dataset.row),'dz-1','ganz oben'+at);assert.equal(await breit(p),true);await shot(p,'heute-'+uid)
    // Lösen: Der Knopf führt zu Gabeln. Eine gezeigte Lösung zählt nicht, drei gelöste sind fertig.
    await p.evaluate(()=>TDL.acts.get('dz-1')());await p.waitForFunction(()=>mode==='tactic'&&TC.state==='try'&&TC.theme==='fork')
    await p.evaluate(()=>{tdEvent('tacShown',{puzzle:'x',themes:['fork'],own:false});tdEvent('tac',{puzzle:'y',themes:['pin'],own:false})});for(let i=0;i<3;i++){await p.evaluate(i=>tdEvent('tac',{puzzle:'p'+i,themes:['fork'],own:false,result:'clean'}),i);await p.waitForFunction(n=>SO.tasks[0].n===n,i+1)
     if(i===0){await p.evaluate(()=>goTab('heute'));await p.waitForFunction(t=>document.querySelector('[data-row="dz-1"]')?.innerText.includes(t),await T('today.of',{n:1,m:3}));if(uid==='ada')await stand(1,['begun','open'])}}
    await p.waitForFunction(()=>document.querySelector('[data-row="dz-1"] .tdOk')&&!document.querySelector('[data-row="dz-1"] button'));assert.equal(S.L[0].n[uid],3,'am Server fertig'+at);await stand(1,['done',uid==='ada'?'open':'done'],true);assert.equal(await J.locator('[data-dztask="1"] .tdDone').count(),uid==='ada'?0:1,'Haken, wenn alle fertig sind'+at);assert.equal(await p.locator('#hjtoast').innerText(),await T('dz.done',{n:'Jana Muster'}))
    // Neu geladen ist sie weg, denn der Server weiß es.
    await p.reload();await p.waitForFunction(()=>MEHR.da&&TDL.da);assert.equal(await p.locator('[data-row="dz-1"] button').count(),0)
    if(uid==='ben'){
     // Ohne Netz gelöst: bleibt gelöst und wird nachgereicht.
     S.L.push({...pos,to:['ben'],n:{}});await p.evaluate(()=>soLoad());await p.locator('[data-row="dz-5"]').waitFor();let netz=false;await p.route('**/api/tasks/5',r=>netz?r.fallback():r.abort());await p.evaluate(()=>TDL.acts.get('dz-5')());await p.waitForFunction(()=>mode==='tactic'&&TC.state==='try')
     assert.equal(await p.evaluate(()=>TC.g.fen().split(' ')[0]),FEN.split(' ')[0]);await p.evaluate(()=>{tacTap('d1');tacTap('d8')});await p.waitForFunction(()=>nrList().some(x=>x.path==='/api/tasks/5'));await p.evaluate(()=>soLoad());assert.equal(await p.evaluate(()=>SO.tasks.find(t=>t.id===5).n),1,'bleibt gelöst'+at);await stand(5,['open'],true)
     netz=true;await p.evaluate(()=>nrLos());await p.waitForFunction(()=>!nrList().length);assert.equal(S.L.find(t=>t.id===5).n.ben,1,'nachgereicht'+at);await stand(5,['done'])
     // Die anderen Arten führen an ihr Brett, und der Erfolg dort zählt.
     for(const [kind,item,da,ev] of [['opening','1',()=>OTRAIN?.name==='Sizilianisch (Najdorf)',['opening',{name:'Sizilianisch (Najdorf)',side:'w',stage:'recall',passed:true}]],['end','krk',()=>mode==='endg'&&ENDG[EG.i].id==='krk',['end',{id:'krk'}]],['card','16',()=>mode==='tactic'&&TC.p?.lp?.id===16,null]]){
      const id=10+S.L.length;S.L.push({id,kind,item,goal:1,due:tag(3),to:['ben'],n:{}});await p.evaluate(()=>{goTab('heute');return soLoad()});await p.locator('[data-row="dz-'+id+'"]').waitFor();await p.evaluate(id=>TDL.acts.get('dz-'+id+'')(),id);await p.waitForFunction(da)
      await p.evaluate(ev=>ev?tdEvent(...ev):lpRecord(TC.p,3,'clean'),ev);await p.waitForFunction(id=>SO.tasks.find(t=>t.id===id).n===1,id);for(let i=0;i<50&&!S.L.at(-1).n.ben;i++)await p.waitForTimeout(100);assert.equal(S.L.at(-1).n.ben,1,kind+at)}
    }else{
     // „Was sieht mein Dozent?“ nennt beides: was Jana sieht und was nicht.
     S.L.push({id:7,kind:'tac',item:'pin',goal:3,due:tag(2),to:['ada'],n:{}});await p.evaluate(()=>{goTab('heute');return soLoad()});await p.locator('[data-row="dz-7"]').waitFor();await p.evaluate(()=>dzSieht([SO.tasks.find(t=>t.id===7).from]));await p.locator('#dzsw').waitFor()
     assert.deepEqual(await p.locator('#dzsw li').allInnerTexts(),await Promise.all(['yes.name','yes.task','yes.state','yes.answer','yes.games','yes.live','yes.round','yes.cup','yes.weak','no.elo','no.games','no.human','no.rest'].map(k=>T('dz.'+k,{n:'Jana'}))));assert.ok((await p.locator('#dzsw').innerText()).includes('Jana Muster · Schach-AG Mittwoch'));assert.equal(await breit(p),true);await shot(p,'sieht')
     await p.locator('#dzsw .pgBack').click();await p.locator('[data-row="dz-7"]').waitFor()
     // Ohne offene Aufgabe steht die Seite unten im Profil. Ohne Dozenten ist dort nichts.
     S.L.length=1;await p.evaluate(()=>{goTab('trainer');return soLoad()});assert.equal(await p.locator('#prSieht').count(),0,'ohne Dozenten'+at)
     const jana={uid:'jana',name:'Jana Muster',group:'Schach-AG Mittwoch'},knopf=p.locator('#prSieht');S.chefs.ada=[jana];await p.evaluate(()=>soLoad());await knopf.waitFor();assert.equal((await knopf.innerText()).trim(),await T('dz.sees.t'));assert.ok((await knopf.boundingBox()).height>=44);await knopf.scrollIntoViewIfNeeded();assert.equal(await breit(p),true);await shot(p,'profil')
     await knopf.click();await p.locator('#dzsw li').first().waitFor();assert.equal(await p.locator('#dzsw [data-dzsee]').count(),0,'ein Dozent, keine Wahl'+at);await p.locator('#dzsw .pgBack').click();await knopf.waitFor()
     // Zwei Dozenten: oben die Gesichter, darunter immer der gewählte
     S.chefs.ada=[jana,{uid:'otto',name:'Otto Probe',group:'Verein'}];await p.evaluate(()=>soLoad());await knopf.click();const zwei=p.locator('#dzsw [data-dzsee]');await zwei.nth(1).click();assert.equal(await p.evaluate(()=>document.activeElement.dataset.dzsee),'1');assert.deepEqual(await zwei.evaluateAll(L=>L.map(b=>b.getAttribute('aria-pressed'))),['false','true'])
     const text=await p.locator('#dzsw').innerText();assert.ok(text.includes('Otto Probe · Verein')&&text.includes(await T('dz.yes',{n:'Otto'}))&&!text.includes(await T('dz.yes',{n:'Jana'})),text);assert.equal(await breit(p),true);await shot(p,'sieht-zwei')}
   }
   assert.deepEqual(errors,[],at)
  }finally{await Promise.all(c.map(x=>x.close()))}
 }))
 console.log('PASS: Aufgabe verteilt, zwei Lernende sehen und lösen sie, auch ohne Netz')
}
