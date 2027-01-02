/* Partien besprechen, von beiden Seiten: zeigen, anmerken, lesen, zurücknehmen. Wer was darf, prüft der Server (tests/aufgaben.php). */
const assert=require('node:assert/strict'),path=require('node:path')
const {tippe,server,seed}=require('./browser-fixture.cjs')
const PGN='[White "Ich"]\n[Black "Otto"]\n[Date "2026.12.28"]\n[Result "0-1"]\n\n1. e4 e5 2. Nf3 Nc6 3. Bc4 Nd4 4. Nxe5 Qg5 5. Nxf7 Qxg2 6. Rf1 Qxe4+ 7. Be2 Nf3# 0-1'
// Ein Server für beide Seiten
const neuerServer=()=>{const L=[],posts=[];let id=0,kaputt=false;return{L,posts,bruch:x=>(kaputt=x),async route(p,uid){await p.route(/\/api\/(groups|tasks|talks|games\/7)/,async r=>{if(r.request().url().endsWith('/api/groups/sheets'))return r.fulfill({json:{sheets:[]}});const q=r.request(),u=new URL(q.url()).pathname,m=q.method(),b=q.postDataJSON()||{},ok=json=>r.fulfill({json}),nr=+u.split('/').find(s=>/^\d+$/.test(s)),t=L.find(t=>t.id===nr)
 if(m!=='GET')posts.push([uid,m,u,b]);if(kaputt&&m!=='GET')return r.fulfill({status:500,json:{detail:'x'}})
 const lies=t=>{const{by,...x}=t;return{...x,new:t.noted>t.seen}}
 if(u==='/api/games/7')return ok({id:7,pgn:PGN,my_color:'w',analysis:null});if(u==='/api/groups/weak')return ok({groups:[]})
 if(u==='/api/groups')return ok({groups:[{id:'ag',name:'Schach-AG',more:false,members:[{uid:'ada',name:'Ada Muster'},{uid:'ben',name:'Ben'}],tasks:[],talks:L.map(({from,...x})=>x).sort((a,b)=>!!a.notes.length-!!b.notes.length)}]})
 if(u.startsWith('/api/groups/talks/')){if(!t)return r.fulfill({status:404,json:{detail:'weg'}});t.notes=[...t.notes.filter(n=>n[0]!==b.ply),...(b.text?[[b.ply,b.text]]:[])].sort((a,b)=>a[0]-b[0]);if(b.text)t.noted=t.seen+1;return ok({notes:t.notes})}
 if(u==='/api/tasks')return ok({tasks:[],teachers:uid==='ada'?[{uid:'jana',name:'Jana Muster',group:'Schach-AG'}]:[],talks:uid==='ada'?L.map(lies).filter(x=>x.new):[]})
 if(u==='/api/talks'&&m==='POST'){L.unshift({...b.game,id:++id,game:b.id,notes:[],noted:0,seen:0,from:{uid:'jana',name:'Jana Muster'},by:{uid:'ada',name:'Ada Muster'}});return ok(lies(L[0]))}
 if(u==='/api/talks')return ok({talks:L.map(lies)});if(u.endsWith('/seen')){t.seen=t.noted;return ok({ok:true})}
 if(m==='DELETE'){L.splice(L.indexOf(t),1);return ok({ok:true})}
 return r.fulfill({status:404,json:{}})})}}}
module.exports=async function besprechen(browser,out){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2},pro:true,stgV:1,stg:99,elo:1000,eloN:12}})
 await Promise.all([[390,'light','de'],[320,'dark','ru'],[1280,'light','de']].map(async([width,theme,lang])=>{
  const S=neuerServer(),x=await browser.newContext({viewport:{width,height:844},colorScheme:theme,reducedMotion:'reduce'}),errors=[],at=` ${lang} ${width}`
  const auf=async uid=>{const p=await x.newPage();p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(uid+' '+(e.stack||e.message)));await S.route(p,uid)
   // Der Testserver kennt nur René. Sonst steht sein Name da, sobald die App den Spielstand nachlädt.
   await p.route(/\/api\/hero$/,async r=>{const a=await r.fetch(),j=await a.json();return r.fulfill({response:a,json:{...j,me:{id:uid,name:uid==='ada'?'Ada Muster':'Jana Muster'}}})})
   await p.addInitScript(([l,uid])=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus',sound:'0'}))localStorage.setItem('ot-'+k,v);let c;Object.defineProperty(window,'__NC',{get:()=>c,set:v=>{c={...v,teach:uid==='jana',uid,name:uid==='ada'?'Ada Muster':'Jana Muster'}},configurable:true})},[lang,uid])
   await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(lang==='de'?'':'?lang='+lang));await p.waitForFunction(()=>MEHR.da&&HJ.synced&&TDL.da);await p.evaluate(()=>{askTrainer=async()=>{}});return p}
  const T=(p,k,o)=>p.evaluate(([k,o])=>T(k,o),[k,o]),shot=(p,n)=>out&&p.waitForTimeout(150).then(()=>p.screenshot({path:path.join(out,`besprechen-${n}-${lang}-${width}.png`),fullPage:true}))
  const gut=async p=>{assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,'Querrollen'+at);for(const b of await p.locator('#pbw button:visible:not(:disabled)').all())assert.ok((await b.boundingBox()).height>=43.5,'Knopf hoch genug: '+await b.innerText()+at)},zu=p=>p.locator('#pbw .pgBack').click()
  try{
   // 1 · Ada zeigt eine Partie. Vorher steht da, was Jana dann sieht.
   const ada=await auf('ada');await ada.evaluate(()=>pvAnalyse(7));await ada.waitForFunction(()=>GV.srvId===7&&Array.isArray(GV.talks));await ada.evaluate(()=>openZen(true))
   const teilen=async()=>{await ada.evaluate(()=>soShareOpen());await ada.locator('#tlPb [data-pbt]').waitFor()};await teilen();assert.equal((await ada.locator('#tlPb [data-pbt]').innerText()).trim(),await T(ada,'pb.show',{n:'Jana'}));await shot(ada,'teilen');await ada.locator('#tlPb [data-pbt]').click()
   assert.equal(await ada.locator('#pbw-t').innerText(),'Ada Muster – Otto','der eigene Name statt „Ich“');assert.equal(await ada.locator('#pbTun .hint:not(#pbMsg)').innerText(),await T(ada,'pb.show.x',{n:'Jana'}));assert.deepEqual(S.posts,[],'Ansehen zeigt noch nichts');await gut(ada);await shot(ada,'zeigen')
   S.bruch(true);await ada.locator('#pbZeig').click();await ada.waitForFunction(()=>!$('pbZeig').disabled&&$('pbMsg').textContent===T('rn.fail'));assert.equal(S.L.length,0);S.bruch(false)
   await ada.locator('#pbZeig').click();await ada.locator('#pbWeg').waitFor();assert.deepEqual(S.posts.at(-1),['ada','POST','/api/talks',{id:7,to:'jana',game:{white:'Ada Muster',black:'Otto',event:'',date:'2026.12.28',result:'0-1',side:'w',moves:'e2e4 e7e5 g1f3 b8c6 f1c4 c6d4 f3e5 d8g5 e5f7 g5g2 h1f1 g2e4 c4e2 d4f3'}}])
   assert.equal(await ada.locator('#pbTun .hint:not(#pbMsg)').innerText(),await T(ada,'pb.wait',{n:'Jana'}));await zu(ada);assert.equal((await ada.locator('#tlPb [data-pbt]').innerText()).trim(),await T(ada,'pb.sees',{n:'Jana'}))
   // 2 · Jana findet sie in ihrer Gruppe und schreibt zu zwei Zügen und zur ganzen Partie etwas.
   const jana=await auf('jana');await jana.evaluate(()=>goTab('trainer'));await jana.locator('#prDozent').click();const karte=jana.locator('[data-pbd]');await karte.waitFor();assert.deepEqual([await karte.locator('.tdtx b').innerText(),await karte.locator('.tdtx small').innerText()],['Ada – Otto',await T(jana,'pb.new',{n:'Ada'})]);assert.ok(await karte.evaluate(b=>{const s=b.querySelector('small').getBoundingClientRect(),k=b.getBoundingClientRect();return s.height>0&&s.bottom<=k.bottom}),'„neu von Ada“ ist zu sehen');await gut(jana);await karte.click()
   assert.equal(await jana.locator('#pbZu').innerText(),await T(jana,'pb.whole'));assert.equal(await jana.locator('#pbSave').isDisabled(),true);assert.equal(await jana.locator('#pbDel').isVisible(),false)
   const zug=i=>jana.locator(`#dzfZ [data-dzfat="${i}"]`).click(),sag=async t=>{await jana.locator('#pbT').fill(t);await jana.locator('#pbSave').click();await jana.waitForFunction(()=>$('pbSave').disabled&&$('pbMsg').textContent===T('rn.saved'))}
   await zug(9);await jana.locator('#pbT').fill('Die Gabel sieht stark aus.');assert.equal(await jana.locator('#pbMsg').innerText(),await T(jana,'rn.draft'))
   // Blättern und Schließen verlieren nichts. Hinaus geht es erst mit dem Knopf.
   await jana.locator('#dzfV').click();assert.equal(await jana.locator('#pbT').inputValue(),'');await zu(jana);await jana.locator('[data-pbd]').click();await zug(9);assert.equal(await jana.locator('#pbT').inputValue(),'Die Gabel sieht stark aus.');assert.equal(S.L[0].notes.length,0)
   S.bruch(true);await jana.locator('#pbSave').click();await jana.waitForFunction(()=>$('pbMsg').textContent===T('rn.fail'));assert.equal(await jana.locator('#pbT').inputValue(),'Die Gabel sieht stark aus.');S.bruch(false)
   await sag('Was droht die Dame auf g5? <b>');await zug(7);await sag('Hier geht auch c3.');await zug(0);await sag('Mutig gespielt!');await zug(9);assert.deepEqual(await jana.locator('#dzfZ .pbDa').evaluateAll(L=>L.map(b=>+b.dataset.dzfat)),[0,7,9]);await gut(jana);await shot(jana,'schreiben')
   assert.deepEqual(S.L[0].notes,[[0,'Mutig gespielt!'],[7,'Hier geht auch c3.'],[9,'Was droht die Dame auf g5? <b>']]);await zu(jana);await jana.waitForFunction(()=>document.querySelector('[data-pbd] .tdtx small')?.textContent===T('pb.done'));assert.equal(await jana.locator('[data-pbd].done').count(),1);await shot(jana,'dozent')
   // 3 · Ada: oben auf „Heute“, dann Anmerkung für Anmerkung, danach ist die Karte weg.
   await ada.evaluate(()=>{goTab('heute');return dzLoad().then(tdListPaint)});const heute=ada.locator('[data-row^="pb-"]').first();await heute.waitFor();assert.ok((await heute.innerText()).includes(await T(ada,'pb.wrote',{n:'Jana'})));await shot(ada,'heute')
   await ada.evaluate(()=>TDL.acts.get('pb-'+SO.talks[0].id)());await ada.locator('#pbSagt .dzfSagt').waitFor();assert.equal(await ada.locator('#pbSagt p').innerText(),'Hier geht auch c3.');await gut(ada)
   await ada.locator('#pbWeiter').click();assert.equal(await ada.locator('#pbSagt p').innerText(),'Was droht die Dame auf g5? <b>');await shot(ada,'lesen');await ada.locator('#pbWeiter').click();assert.equal(await ada.locator('#pbSagt p').innerText(),'Mutig gespielt!');await ada.locator('#dzfN').click();assert.equal(await ada.locator('#pbSagt').innerHTML(),'')
   assert.equal(S.L[0].seen,S.L[0].noted,'gelesen');await zu(ada);await ada.waitForFunction(()=>document.querySelector('[data-row^="pb-"] .tdOk')&&!document.querySelector('[data-row^="pb-"] button'))
   // 4 · In der eigenen Partieanalyse steht sie am selben Zug.
   await ada.evaluate(()=>pvAnalyse(7));await ada.waitForFunction(()=>GV.talks?.length===1);await ada.evaluate(()=>{const f=g=>({cp:0,mate:null,best:g,pv:[g],depth:16,src:'x'});GV.an=[...GV.uci,'e1d1'].map(f);classify();openZen(true)})
   await ada.locator('#zpb [data-pbx]').waitFor();await ada.evaluate(()=>goMove(8));await ada.waitForFunction(()=>Z.i===9&&$('zpb').textContent);assert.equal(await ada.locator('#zpb .dzfSagt p').innerText(),'Was droht die Dame auf g5? <b>');await shot(ada,'analyse');await ada.evaluate(()=>goMove(9));await ada.waitForFunction(()=>!$('zpb').textContent)
   // 5 · „Was sieht mein Dozent?“ nennt sie. Zurücknehmen fragt nach und warnt, dass die Anmerkungen verschwinden.
   await ada.evaluate(()=>goTab('trainer'));await ada.locator('#prSieht').click();await ada.locator('[data-pbm]').waitFor();await shot(ada,'sieht');await ada.locator('[data-pbm]').click();await ada.locator('#pbWeg').click();await ada.locator('#askw').waitFor();assert.ok((await ada.locator('#askw').innerText()).includes(await T(ada,'pb.hide.notes',{n:'Jana'})))
   await ada.locator('#askw .btn').filter({hasText:await T(ada,'pb.hide')}).click();await ada.waitForFunction(()=>!document.querySelector('#pbw:not(.hide)')&&!document.querySelector('[data-pbm]'));assert.equal(S.L.length,0)
   // Hat Jana die Seite noch offen, erfährt sie es beim Speichern.
   await jana.locator('[data-pbd]').click();await zug(3);await jana.locator('#pbT').fill('Zu spät');await jana.locator('#pbSave').click();await jana.waitForFunction(()=>$('pbMsg').textContent===T('pb.gone'));await zu(jana)
   // 6 · Partie aus Sicht von Schwarz und aus einer eigenen Stellung heraus
   assert.deepEqual(await ada.evaluate(()=>{const x={id:0,game:1,white:'A',black:'B',date:'',result:'',side:'b',moves:'g8f6 e2e4 f6e4',fen:'rnbqkbnr/pppp1ppp/4p3/8/8/8/PPPPPPPP/RNBQKBNR b KQkq - 0 5',notes:[],from:{uid:'jana',name:'Jana'}};pbLesen(x);return[...document.querySelectorAll('#dzfZ button')].map(b=>b.textContent.replace(/[NSК♞]/g,'')).slice(1).map(t=>/^\d/.test(t))}),[true,true,false]);await zu(ada)
   assert.deepEqual(errors,[],at)
  }catch(e){e.message+=at;if(out)for(const p of x.pages())await p.screenshot({path:path.join(out,`besprechen-rot-${x.pages().indexOf(p)}-${lang}-${width}.png`)}).catch(()=>{});throw e}finally{await x.close()}
 }))
 console.log('PASS: Partien zeigen, anmerken, lesen und zurücknehmen, drei Breiten')
}
