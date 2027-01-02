/* Stellt der Trainer eine Aufgabe, kommt zuerst, was in den eigenen Partien gerade schwerfällt (#300, dritter Teil): bei der Karte zur
   Ursache auf „Heute“ und in der Reihe des Trainers auf der Reise. Nichts steht doppelt, und ohne passende Stellung bleibt es bei Lernkarten. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
module.exports=async function bedarf(browser,out){
 seed({state:{lm:{},endg:{}},hero:{xp:0,done:{dorf1:1},pro:true,stgV:1,stg:99,elo:1000,eloN:9,exam:{__init:1,erna:'ok',theo:'ok',fridolin:'ok',irina:'ok'}}})
 await Promise.all([[390,'light','de','theo'],[390,'dark','ru','gustav'],[1280,'light','de','irina']].map(r=>one(browser,out,...r)))
 console.log('PASS: Der Trainer nimmt zuerst offene Stellungen aus den eigenen Partien, die zum Bedarf passen, dann Lernkarten')
}
async function one(browser,out,width,colorScheme,lang,wer){
 const p=await browser.newPage({viewport:{width,height:844},colorScheme,reducedMotion:'reduce',locale:'de-DE'}),errors=[],at=lang+' '+width
 p.setDefaultTimeout(10000);p.on('pageerror',e=>errors.push(e.stack||e.message))
 const T=k=>p.evaluate(k=>T(k),k),karte=p.locator('[data-row="ursache"]'),bild=n=>out&&p.screenshot({path:path.join(out,`bedarf-${n}-${lang}-${width}.jpg`),type:'jpeg',quality:84})
 const los=()=>karte.locator('button').click()
 const loesen=()=>p.evaluate(async()=>{const ende=Date.now()+6000;while(TC.state==='try'||TC.busy){if(Date.now()>ende)throw Error('hängt: '+TC.state+' '+TC.g.fen());if(!TC.busy){const u=TC.sol[TC.step];tacTap(u.slice(0,2));tacTap(u.slice(2,4))}await new Promise(r=>setTimeout(r,30))}})
 const ids=()=>p.locator('#jrLehre [data-td]').evaluateAll(b=>b.map(x=>x.dataset.td))
 try{
  await p.addInitScript(([l,w])=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus',coach:w,'coach-on':'1'}))if(localStorage.getItem('ot-'+k)==null)localStorage.setItem('ot-'+k,v)},[lang,wer])
  await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(lang==='de'?'':'?lang='+lang));await p.locator('#tdLos').waitFor();await p.waitForFunction(()=>HJ.synced&&MEHR.da)
  await p.evaluate(()=>{const s=lpLoad();s.minutes=0;s.probe={finished:hjToday(),level:1000};lpStore(s)
   // Ein eigener Fehler: der Zug des Gegners, dann die beste Antwort. Ein Bauer macht jede Stellung einmalig (n von 1 bis 4).
   window.eigen=(t,c,z,n,x={})=>({t,ply:20+n,game:900+n,opp:'Ben',fen:`5k2/5ppp/8/8/${['P7','1P6','2P5','4P3'][n-1]}/8/5PPP/3R2K1 b - - 0 1`,pre:'f8g8',best:'d1d8',mine:'g1f1',loss:12,ok:1,line:['d1d8'],why:{c,...(z?{z}:{})},...x})
   window.lage=(c,eigene,plan=0)=>{TV.data={...TV.data,games:Array.from({length:5},(_,i)=>({id:900+i,my_color:'w',played_at:1790000000-i*9000,summary:{why:{v:1,e:i<3&&c?[{p:8,k:'blun',c,z:3}]:[]}}}))}
    MISTS.by={other:eigene};HJ.s.mist={};HJ.s.ixe=[];delete HJ.s.ut;utStand=null;ls.set('ot-heute','null');HJ.s.tl=null
    // Wie viele eigene Fehler der Tagesplan schon nimmt
    window.planAlt||=tdPlan;tdPlan=()=>{const r=planAlt();return {...r,P:{...r.P,tasks:[...r.P.tasks.filter(t=>t.id!=='own'),...(plan?[{id:'own',action:'own',target:plan,solved:0}]:[])]}}}
    goTab('train');goTab('heute')}})
  const wahl=()=>p.evaluate(()=>({own:utStand?.own.map(x=>x.ply-20)||null,karten:utStand?.cards.length}))
  // 1 · Passende eigene Stellungen zuerst, andere Ursachen nicht. Erna gibt eine Aufgabe, die anderen drei.
  await p.evaluate(()=>lage('miss',[eigen('other','plan',0,1),eigen('other','miss',0,2),eigen('other','miss',0,3)]));await karte.waitFor();assert.deepEqual((await wahl()).own,[2,3],at);assert.ok(await karte.locator('.tdArt').first().evaluate(e=>{const n=e.querySelectorAll('i').length;return n>0&&n<64}),'Ausschnitt wie bei den Lernkarten '+at);await bild('heute')
  await p.evaluate(()=>{window.mAlt=tdMethod;tdMethod=()=>({...mAlt(),id:'erna'});lage('miss',[eigen('other','miss',0,2),eigen('other','miss',0,3)])});assert.equal((await wahl()).own.length,1,'Erna: eine nach der anderen');await p.evaluate(()=>{tdMethod=mAlt})
  // Selbst zugeordnet geht vor, Gelöstes und heute Versuchtes fällt weg. Beide haben eigene Stellungen: Der Server merkt sich die Häkchen und schickt sie später zurück.
  await p.evaluate(()=>{const a=eigen('other','plan',0,1,{why:{c:'plan',s:'miss'}}),b=eigen('other','miss',0,2,{fen:'5k2/5ppp/8/P7/8/8/5PPP/3R2K1 b - - 0 1'}),c=eigen('other','miss',0,3,{fen:'5k2/5ppp/8/1P6/8/8/5PPP/3R2K1 b - - 0 1'});lage('miss',[a,b,c]);mistState().ok[mistKey(b)]=hjToday(1);mistState().at[mistKey(c)]=hjToday();utStand=null;goTab('train');goTab('heute')});assert.deepEqual((await wahl()).own,[1],at)
  // Verrechnet: zuerst, was etwa so tief ist wie die letzten Fehler
  await p.evaluate(()=>lage('calc',[eigen('other','calc',1,1),eigen('other','calc',0,2),eigen('other','calc',3,3)]));assert.deepEqual((await wahl()).own,[3,1,2],'Zugtiefe '+at)
  // 2 · Was der Tagesplan schon nimmt, steht hier nicht noch einmal
  await p.evaluate(()=>lage('miss',[1,2,3,4].map(n=>eigen('other','miss',0,n)),3));assert.deepEqual((await wahl()).own,[4],'Nichts doppelt '+at)
  await p.evaluate(()=>lage('miss',[1,2,3].map(n=>eigen('other','miss',0,n)),3));assert.deepEqual((await wahl()).own,[]);await karte.waitFor()
  await los();await p.waitForFunction(()=>TC.p?.lp&&TC.state==='try');assert.equal(await p.evaluate(()=>TC.p.lp.key===utStand.cards[0].key),true,'Ohne eigene Stellung kommen Lernkarten '+at);await p.evaluate(()=>goTab('heute'))
  // 3 · Eine Runde am Brett. Unterbrochen kommt nur der Rest, danach ruht die Karte.
  await p.evaluate(()=>lage('miss',[2,3].map(n=>eigen('other','miss',0,n))));await los();await p.waitForFunction(()=>TC.p?.own?.ply===22&&TC.state==='try'&&!TC.busy);await bild('brett');await loesen();assert.equal(await p.evaluate(()=>!!mistState().ok[mistKey(TC.p.own)]),true)
  await p.evaluate(()=>{goTab('heute')});await karte.waitFor();await los();await p.waitForFunction(()=>TC.p?.own?.ply===23&&TC.state==='try'&&!TC.busy);await loesen();assert.equal(await p.evaluate(()=>HJ.s.ut??null),null,'Erst am Ende geschafft');await p.evaluate(()=>tacNext());await p.waitForFunction(()=>TC.state==='ownDone');assert.equal(await p.evaluate(()=>HJ.s.ut?.c),'miss')
  await p.evaluate(()=>goTab('heute'));assert.deepEqual([await karte.locator('button').count(),await karte.locator('.tdOk').count()],[0,1],'Danach ruht die Zeile, mit Haken '+at)
  // Vor der letzten Seite gegangen: Alles ist versucht, die Karte ruht trotzdem
  await p.evaluate(()=>{lage('miss',[eigen('other','miss',0,2)]);mistState().at[mistKey(utStand.own[0])]=hjToday();goTab('train');goTab('heute')});assert.deepEqual([await karte.locator('button').count(),await karte.locator('.tdOk').count()],[0,1]);assert.equal(await p.evaluate(()=>HJ.s.ut?.c),'miss')
  // Zeitnot bleibt eine Partie mit mehr Bedenkzeit
  await p.evaluate(()=>lage('zeit',[eigen('other','zeit',0,1)]));await karte.waitFor();assert.equal(await p.evaluate(()=>utStand),null)
  // 4 · Auf der Reise steht vorn, was fehlt. Jeder Trainer bleibt bei seinem Schwerpunkt.
  const reise=async(id,c,eigene=[])=>{await p.evaluate(([id,c,E])=>{lage(c,E.map(x=>eigen(...x)));CO.on=true;CO.id=id;goTab('held');hjRender()},[id,c,eigene]);await p.locator('#jrLehre').waitFor();return ids()}
  assert.deepEqual(await reise('theo',''),['thema-16','thema-18','thema-17','thema-26'],'Ohne Bedarf wie bisher')
  assert.deepEqual(await reise('theo','calc'),['thema-16','thema-17','thema-18','thema-26'],'Verrechnet: Gabeln vor Fesselungen '+at)
  assert.deepEqual(await reise('erna','wert'),['thema-14','thema-8','thema-13','thema-21'],'Falsch eingeschätzt: tauschen zuerst '+at);await bild('reise')
  // Sitzt es schon, geht in Partien aber noch schief, kommt es trotzdem nach vorn. Heute geübt wartet es.
  assert.deepEqual(await p.evaluate(()=>{const alt=lpReady,r=[];lpReady=()=>true;r.push(ltKacheln('erna')[0].id);lpReady=alt;const s=lpLoad(),k=lpFreeRows(14,true)[0][0];s.cards[k]={...(s.cards[k]||{}),id:14,day:hjToday()};lpStore(s);r.push(ltKacheln('erna')[0].id);delete s.cards[k];lpStore(s);return r}),['thema-14','thema-8'],at)
  // Eigene Stellungen vor den fertigen: die Figur, die hing, bei „Figuren retten“, ein verpasstes Matt nur dort, wo es gleich weit ist
  await reise('erna','',[['hang','rush',0,1]]);await p.locator('#jrLehre [data-td="thema-13"]').click();await p.waitForFunction(()=>TC.p?.own?.ply===21&&TC.state==='try'&&!TC.busy);await loesen();await p.evaluate(()=>tacNext());await p.waitForFunction(()=>TC.state==='ownDone');await p.evaluate(()=>tacB());await p.waitForFunction(()=>view==='held');assert.equal(await p.evaluate(()=>JR.lehre),false,'Zurück zur Reise '+at)
  await reise('gustav','',[['mate','miss',0,1]]);assert.deepEqual(await p.evaluate(()=>[ltEigene([9]).length,ltEigene([19]).length,ltEigene([20]).length]),[1,0,0]);await p.locator('#jrLehre [data-td="thema-9"]').click();await p.waitForFunction(()=>TC.p?.own?.t==='mate'&&TC.state==='try');await p.locator('#trainingBack').click();await p.waitForFunction(()=>view==='held')
  // Mit der Zugtiefe geht auch der Vorrat für unterwegs um
  assert.deepEqual(await p.evaluate(()=>{lage('calc',[eigen('other','calc',3,1)]);mistKeep();const {c,z}=mistState().q[0].why;return [c,z]}),['calc',3])
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);assert.deepEqual(errors,[],at)
 }catch(e){throw Object.assign(e,{message:e.message+' ('+at+') '+errors.join('\n')})}finally{await p.close()}
}
