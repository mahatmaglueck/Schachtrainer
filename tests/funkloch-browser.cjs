/* Verlässlich ohne Netz: Was nicht ankam, geht später von selbst raus. Das Brett hängt nie. Zwei Geräte und ein Update mittendrin gehören auch dazu. */
const assert=require('node:assert/strict')
const {server}=require('./browser-fixture.cjs')
module.exports=async function offline(browser){
 const base='http://127.0.0.1:'+server.address().port,errors=[]
 const open=async(routes,q='')=>{
  const c=await browser.newContext({locale:'de-DE',viewport:{width:390,height:844}}),p=await c.newPage();p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.stack||e.message))
  for(const [u,f] of Object.entries(routes))await p.route(u,r=>Promise.resolve(f(r)).catch(()=>{}))
  await p.addInitScript(()=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:'de',view:'heute',fx:'aus',sound:'0'}))localStorage.getItem('ot-'+k)??localStorage.setItem('ot-'+k,v)})
  await p.goto(base+'/frame?konto=anna'+q);await start(p);return p
 }
 const start=async p=>{await p.waitForFunction(()=>typeof HJ!=='undefined'&&HJ.synced);await p.waitForTimeout(2200)}
 const online=p=>p.evaluate(()=>dispatchEvent(new Event('online')))
 const wait=async(ok,what)=>{for(let i=0;i<100&&!ok();i++)await new Promise(f=>setTimeout(f,100));assert.ok(ok(),what)}
 const put=r=>r.request().method()==='PUT'&&r.request().postDataJSON(),post=r=>r.request().method()==='POST'&&r.request().postDataJSON()
 // Zug gegen einen Freund. kamAn: Der Zug erreicht den Server, nur die Antwort geht verloren.
 const zug=async kamAn=>{
  const M={id:41,my:'w',opp:'ben',oppName:'Ben',white:'Anna',black:'Ben',uci:['e2e4','e7e5'],status:'active',myTurn:true,rev:2,link:'x'};let netz=true
  const p=await open({'**/api/matches':r=>netz?r.fulfill({json:[M]}):r.abort(),'**/api/matches/41':r=>netz?r.fulfill({json:M}):r.abort(),
   '**/api/matches/41/move':r=>{const j=post(r);if(netz||kamAn){assert.deepEqual(j,{uci:'g1f3',n:2});M.uci.push(j.uci);M.myTurn=false;M.rev++}return netz?r.fulfill({json:M}):r.abort()}})
  const zuege=()=>p.evaluate(()=>MT.g.history().join(' '))
  await p.evaluate(()=>{setView('spiel');mtOpen(41)});await p.waitForFunction(()=>mode==='match'&&MT.g?.history().length===2)
  netz=false;await p.evaluate(()=>mtZug('g1f3'));assert.equal(await zuege(),'e4 e5','Der Zug geht zurück');assert.equal(await p.evaluate(()=>MT.d.myTurn&&!MT.busy&&MT.msg===T('sp.offline')),true)
  netz=true
  if(kamAn){await p.waitForFunction(()=>MT.g.history().length===3&&!MT.d.myTurn&&!MT.msg);assert.equal(await zuege(),'e4 e5 Nf3')}
  else{await p.waitForFunction(()=>!MT.msg);await p.evaluate(()=>mtZug('g1f3'));assert.equal(await zuege(),'e4 e5 Nf3');assert.equal(M.uci.length,3)}
  await p.context().close()
 }
 // Spielstand: nach dem Funkloch und auch, wenn die Seite dazwischen neu lädt. Gleiche Punktzahl, trotzdem etwas dazugelernt.
 const stand=async()=>{
  let netz=true,h=null,n=0;const p=await open({'**/api/hero':r=>{if(!netz)return r.abort();const j=put(r);if(j){n++;delete j.was;h=j}return r.fulfill({json:j?{ok:true,last:h.last}:{me:{id:'anna',name:'Anna'},hero:h}})}})
  await p.evaluate(()=>{HJ.s.xp=100;hjSave()});await wait(()=>h?.xp===100,'gespeichert')
  netz=false;await p.evaluate(()=>{HJ.s.xp=150;hjSave()});await p.waitForTimeout(1000);netz=true;await online(p);await wait(()=>h.xp===150,'nach dem Funkloch nachgereicht')
  netz=false;await p.evaluate(()=>{HJ.s.cnt.probe=7;hjSave()});await p.waitForTimeout(1000);netz=true;await p.reload();await start(p);await wait(()=>h.cnt?.probe===7,'nach dem Neuladen nachgereicht')
  const ruhe=n;await p.waitForTimeout(2500);assert.equal(n,ruhe,'Danach ist Ruhe')
  // Auf einem anderen Gerät zurückgesetzt: Eröffnungen und Endspiele sind auch hier weg.
  await p.evaluate(()=>{ls.set('ot-lm','{"alt":{"ok":1,"n":1,"due":9,"last":9}}')});h={xp:0,done:{},stars:{},pro:true,rst:Date.now(),last:Date.now()};await p.evaluate(()=>hjSync());assert.equal(await p.evaluate(()=>ls.get('ot-lm')+HJ.s.xp),'{}0')
  await p.context().close()
 }
 const raetsel=async()=>{
  let netz=true;const got=[],tag='2026-12-27',f=k=>r=>{if(!netz)return r.abort();const j=post(r);if(j)got.push([k,j]);return r.fulfill({json:j?{ok:true,streak:1}:{date:tag,board:[],streak:0,p:null}})}
  const p=await open({'**/api/daily':f('tag'),'**/api/inbox/*/result':f('freund'),'**/api/inbox':r=>r.fulfill({json:{in:[],sent:[]}})})
  netz=false;await p.evaluate(async tag=>{TC.t0=Date.now()-5000;TC.p={id:'a',daily:tag,themes:''};await soDone(true);TC.p={id:'b',share:'0123456789',themes:''};await soDone(false)},tag);assert.equal(got.length,0)
  // Erst neu laden, dann Netz: Sonst schickt unter Last noch die alte Seite, und die neue sicherheitshalber noch einmal.
  await p.reload();netz=true;await online(p);await wait(()=>got.length===2,'beide Ergebnisse nachgereicht');assert.deepEqual([got[0][0],got[0][1].ok,got[0][1].date,got[1]],['tag',true,tag,['freund',{ok:false}]])
  await p.waitForTimeout(600);await online(p);await p.waitForTimeout(800);assert.equal(got.length,2,'nur einmal');await p.context().close()
 }
 const partie=async()=>{
  let lage='aus';const got=[];const p=await open({'**/api/games':r=>{const j=post(r);if(!j)return r.fulfill({json:{games:[],total:0}});if(lage==='aus')return r.abort();if(lage==='nein')return r.fulfill({status:400,json:{detail:'geht nicht'}});got.push(j);return r.fulfill({json:{id:7}})}})
  const fertig=n=>p.evaluate(n=>srvStoreGame({pgn:`[White "A${n}"]\n[Black "B"]\n[Result "1-0"]\n\n1. e4 e5 2. Qh5 Nc6 3. Bc4 Nf6 4. Qxf7# 1-0`,source:'trainer',my_color:'w'}),n)
  await fertig(1);assert.equal(await p.evaluate(()=>gameWrites.size),1);lage='an';await online(p);await wait(()=>got.length===1,'Partie nachgereicht');await p.waitForFunction(()=>!gameWrites.size&&$('glpending').classList.contains('hide'))
  // Was der Server ablehnt, schickt die App nicht von selbst immer wieder.
  lage='nein';await fertig(2);lage='an';await online(p);await p.waitForTimeout(1000);assert.equal(got.length,1);assert.equal(await p.evaluate(()=>gameWrites.size),1);await p.context().close()
 }
 const geraete=async()=>{
  const S={lm:{},endg:{}},f=r=>{const j=put(r);if(j)S[j.k]=j.v;return r.fulfill({json:j?{ok:true}:S})},[a,b]=await Promise.all([open({'**/api/state':f}),open({'**/api/state':f})])
  const lern=(p,k)=>p.evaluate(k=>{const m=lmGet();m[k]={ok:1,n:1,due:9,last:9};ls.set('ot-lm',JSON.stringify(m));stPush('lm')},k)
  await lern(b,'vonB');await wait(()=>S.lm.vonB,'B gespeichert');await lern(a,'vonA');await wait(()=>S.lm.vonA,'A gespeichert');assert.ok(S.lm.vonB,'A löscht nicht, was B geübt hat');await Promise.all([a.context().close(),b.context().close()])
 }
 // Update zwischen erstem und zweitem Teil: einmal neu laden. Passt es danach immer noch nicht, läuft die App trotzdem.
 const update=async()=>{
  const c=await browser.newContext({locale:'de-DE',viewport:{width:390,height:844}}),p=await c.newPage();let geladen=0;p.on('framenavigated',()=>geladen++)
  await p.route('**/js/st-mehr.js*',async r=>{const x=await r.fetch();return r.fulfill({response:x,body:(await x.text()).replace(/mehrPasst\("\w+"\)/,'mehrPasst("neuerbau1")')}).catch(()=>{})})
  await p.goto(base+'/frame?mehr=spaet&konto=anna');await p.waitForFunction(()=>typeof MEHR!=='undefined'&&MEHR.da,null,{timeout:20000});assert.equal(geladen,2,'genau einmal neu geladen');await c.close()
 }
 await Promise.all([zug(false),zug(true),stand(),raetsel(),partie(),geraete(),update()])
 assert.deepEqual(errors,[])
}
