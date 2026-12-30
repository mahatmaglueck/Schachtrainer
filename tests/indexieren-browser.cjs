/* Partien indexieren: Die erste Kachel unter „Partien“ im Profil zeigt den Stand in Prozent. Dahinter liegt „Alle Partien“ mit dem Knopf
   „Weiter indexieren“. Er nimmt sich alle übrigen vor, erst die bewerteten, dann der Server, zuletzt rechnet das Gerät selbst. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
const PGN='[White "tester"]\n[Black "Mila"]\n[Result "0-1"]\n\n1. e4 e5 2. Bc4 Nf6 3. Nc3 Bc5 4. Qh5 Nxh5 5. a3 Nf4 6. h3 Nxg2+ 0-1'
const AN={an:Array.from({length:13},(_,i)=>({cp:i>7?-900:20,mate:null,best:'e2e4',pv:['e2e4'],depth:14,src:'Stockfish'})),eng:'x'},SUM={blun:1,mist:0,inacc:0,mmate:0,acc:70,src:'app'}
module.exports=async function indexieren(browser,out){
 seed({state:{lm:{},endg:{}},hero:{done:{dorf1:1},pro:true,stgV:1,stg:99,elo:834}})
 await Promise.all([[390,844,'light','de'],[320,640,'dark','ru'],[1280,800,'light','de']].map(a=>one(browser,out,...a)))
 console.log('PASS: Kachel mit Prozent, Weiter indexieren bis alles drin ist, Anhalten, Unlesbares wird genannt')
}
async function one(browser,out,width,height,colorScheme,lang){
 const p=await browser.newPage({viewport:{width,height},colorScheme,reducedMotion:'reduce',locale:'de-DE'}),errors=[],at=' bei '+lang+' '+width;p.setDefaultTimeout(12000);p.on('pageerror',e=>errors.push(e.stack||e.message))
 const T=(k,o)=>p.evaluate(([k,o])=>T(k,o),[k,o]),bild=async n=>{if(out)await p.screenshot({path:path.join(out,`indexieren-${n}-${lang}-${width}.jpg`),quality:86})}
 const G=new Map([41,42,43,44,45].map((id,i)=>[id,{id,source:'lichess',white:'tester',black:'Gegner '+id,result:'0-1',my_color:'w',played_at:1790000000-i*86400,time_control:'600+0',pgn:PGN,analysis:AN,summary:{...SUM}}])),W={sf:false,schritte:0,stand:0}
 G.get(41).summary.why={v:1,ix:2,e:[]};Object.assign(G.get(44),{analysis:null,summary:null});Object.assign(G.get(45),{analysis:null,summary:null})
 const im=g=>g.summary?.why?.ix===2,offen=()=>[...G.values()].filter(g=>!im(g)).map(g=>({id:g.id,an:!!g.analysis})).sort((a,b)=>b.an-a.an),stand=()=>({n:[...G.values()].filter(im).length,m:G.size}),zeile=({pgn,analysis,...g})=>({...g,ready:!!analysis})
 try{
  await p.route('**/api/analyse/waiting',r=>r.fulfill({json:{alive:true,games:[],why:[]}}));await p.route('**/api/analyse/index',r=>{W.stand++;r.fulfill({json:{...stand(),open:offen()}})})
  await p.route('**/api/analyse/step',r=>{W.schritte++;const g=[...G.values()].find(g=>!g.analysis&&g.pgn===PGN);if(g)Object.assign(g,{analysis:AN,summary:{...SUM}});r.fulfill({json:{done:g?1:0,error:null}})})
  await p.route('**/api/games?**',r=>r.fulfill({json:{total:G.size,games:[...G.values()].map(zeile)}}));await p.route('**/api/games/pending?**',r=>r.fulfill({json:[]}))
  await p.route('**/api/insights',r=>r.fulfill({json:{games:[...G.values()].map(zeile),tac:{n:0,themes:{}},ix:stand(),srv:{backend:W.sf?'engine':'none',sf:W.sf,alive:false,open:2,cron:'cron'}}}))
  await p.route(/\/api\/games\/\d+$/,r=>{const g=G.get(+r.request().url().split('/').pop());if(r.request().method()!=='PUT')return r.fulfill({json:g});const b=r.request().postDataJSON();for(const k of ['analysis','summary'])if(b[k])g[k]=b[k];r.fulfill({json:{ok:true}})})
  await p.addInitScript(l=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus'}))localStorage.setItem('ot-'+k,v)},lang)
  await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(lang==='de'?'':'?lang='+lang));await p.locator('#tdLos').waitFor();await p.waitForFunction(()=>HJ.synced)
  // 1 · Die Kachel steht vorn und zeigt den Stand. „Alle Partien“ gibt es nur einmal, eine letzte Kachel braucht es nicht mehr.
  await p.locator('#sw [data-v="trainer"]').click();const K=p.locator('#prMine [data-prtab=games]');await K.waitFor();await p.waitForFunction(()=>TV.data?.ix);await p.evaluate(()=>prMine())
  assert.equal(await K.count(),1);assert.equal(await p.evaluate(()=>{const k=document.querySelector('#prMine [data-prtab=games]'),r=k.closest('.tdGroup');return r.querySelector('.tdCard')===k&&r.querySelectorAll('.tdCard').length}),6,'Vorn, danach die fünf Partien'+at)
  assert.match(await K.innerText(),/20 %/);assert.ok((await K.innerText()).includes(await T('ix.kurz')));await K.scrollIntoViewIfNeeded();assert.deepEqual(await K.evaluate(k=>[...k.querySelectorAll('h3,h4,b,p,small,span')].filter(e=>e.scrollWidth>e.clientWidth+1&&e.clientWidth&&!e.closest('.vh')).map(e=>e.textContent)),[],'Kachel passt'+at);await bild('kachel')
  // 2 · Dahinter der Knopf. Es ist der eine goldene auf der Seite, die Konten und die Liste stehen darunter.
  await K.click();const go=p.locator('#ixlGo'),text=()=>p.locator('#pvix').innerText();assert.equal(await go.innerText(),await T('ix.weiter'));assert.equal(await p.locator('#pview .btn.pri:visible').count(),1);assert.ok(await p.locator('#pvacc').isVisible()&&await p.locator('#pvlist').isVisible())
  assert.deepEqual(await p.evaluate(()=>[document.documentElement.scrollWidth<=innerWidth+1,$('ixlGo').getBoundingClientRect().height>=43.5,$('ixlGo').scrollWidth<=$('ixlGo').clientWidth+1]),[true,true,true],'passt'+at);assert.ok((await text()).includes(await T('ix.kachel',{n:1,m:5})));await bild('offen')
  // 3 · Bewertete Partien kommen sofort hinein. Beim Rechnen lässt sich anhalten, und das Gerät hört auf.
  await p.evaluate(()=>{window.langsam=true;const alt=evalPos;evalPos=async f=>{while(window.langsam)await new Promise(r=>setTimeout(r,20));return {cp:20,mate:null,best:'e2e4',pv:['e2e4'],depth:14,src:'Stockfish'}};sfInit=async()=>true})
  await go.click();await p.waitForFunction(()=>TV.data.ix.n===3&&PRF.jetzt);assert.equal(await go.innerText(),await T('ix.halt'));assert.match(await text(),/60 %/);assert.ok((await text()).includes(await T('ix.laeuft')));assert.equal(await p.evaluate(()=>document.activeElement.id),'ixlGo','Der Knopf behält den Fokus');await bild('laeuft')
  await go.click();assert.equal(await go.innerText(),await T('ix.weiter'));await p.evaluate(()=>{window.langsam=false});await p.waitForFunction(()=>!PRF.jetzt);assert.equal(offen().length,2,'Angehalten heißt angehalten'+at)
  // 4 · Weiter: Das Gerät rechnet den Rest. Unlesbares hält nichts auf und wird genannt.
  G.get(45).pgn='kaputt';await go.click();await p.waitForFunction(()=>!IXL.an);assert.deepEqual([stand().n,W.schritte],[4,0]);assert.ok((await text()).includes(await T('ix.rest',{n:1})),await text());assert.match(await text(),/80 %/)
  // 5 · Rechnet der Server, übernimmt er. Danach ist alles drin, der Knopf ist weg, und auf der Kachel stehen 100 %.
  G.get(45).pgn=PGN;for(const id of [44,45])Object.assign(G.get(id),{analysis:null,summary:null});W.sf=true;await p.evaluate(()=>tvReload());await go.click();await p.waitForFunction(()=>!IXL.an);assert.deepEqual([stand().n,W.schritte],[5,2])
  assert.equal(await go.count(),0);assert.ok((await text()).includes(await T('ix.fertig')));assert.equal(await p.locator('#pview .btn.pri:visible').count(),1);await bild('fertig');await p.locator('#prTabs button').click();assert.match(await K.innerText(),/100 %/,'auch auf der Kachel'+at);assert.equal(await p.evaluate(()=>document.activeElement.dataset.td),'all')
  // Ohne Partien führt die Kachel trotzdem hin, dort liegen Konten und PGN.
  G.clear();await p.evaluate(async()=>{await tvReload();prMine()});assert.ok((await K.innerText()).includes(await T('pr.none.yet')));await K.click();assert.deepEqual([await p.locator('#pvix').isVisible(),await p.locator('#pvgo').isVisible()],[false,true])
  assert.deepEqual(errors,[])
 }catch(e){if(out)await p.screenshot({path:path.join(out,`indexieren-rot-${lang}-${width}.png`)}).catch(()=>{});throw Object.assign(e,{message:e.message+at+' '+errors.join('\n')})}finally{await p.close()}
}
