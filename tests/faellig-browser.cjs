/* Was unter „Trainieren“ fällig ist, steht auch in „Heute“: im Tagesplan oder auf der Karte „Wiederholen“, nie doppelt.
   Heute schon Geübtes verschwindet, damit „Alles erledigt“ erreichbar bleibt. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
module.exports=async function faellig(browser,out){
 await Promise.all([[390,'de','light'],[1280,'de','light'],[1280,'de','dark'],[320,'pl','dark'],[320,'ru','light'],[390,'ja','light']].map(async([width,lang,theme])=>{
  seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1},pro:true,stgV:1,stg:99,elo:900,eloN:14}})
  const p=await browser.newPage({viewport:{width,height:844},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE'}),errors=[],at=lang+' '+width+' '+theme
  p.setDefaultTimeout(12000);p.on('pageerror',e=>errors.push(e.stack||e.message))
  const home=async()=>{await p.locator('#sw [data-v="heute"]').click();await p.locator('#tdgo,#tdLos,#tdAlles').first().waitFor()}
  try{
   await p.addInitScript(l=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus'}))localStorage.setItem('ot-'+k,v)},lang)
   await p.goto('http://127.0.0.1:'+server.address().port+'/frame');await p.locator('#tdLos').waitFor();await p.waitForFunction(()=>HJ.synced)
   const offen=()=>p.evaluate(()=>tdListe().filter(x=>!x.done&&!x.task&&!x.id.startsWith('dz-')).map(x=>x.id));await p.waitForFunction(()=>TDL.da&&MEHR.da);assert.deepEqual(await offen(),[],at+': ohne Fälliges keine Zeile')
   // Drei Eröffnungen, eine Bauernstruktur, ein Grundsatz, zwei Lernkarten, ein Endspiel mit Hilfe, eine Übung mit Hilfe
   const soll=await p.evaluate(()=>{
    const alt=Date.now()-3*864e5,tag=studyAddDay(hjToday(),-3),lm={}
    for(const i of [0,1,2]){const r=REP[i],c=ST_LEARNING.sections(r.line,r.side)[0];lm[r.line.name]={n:1,learning:{[ST_LEARNING.key(r.side,c)]:{seen:true,guided:true,days:[tag],due:alt,last:alt,attempts:[]}}}}
    ls.set('ot-lm',JSON.stringify(lm));ls.set('ot-endg',JSON.stringify({[ENDG[0].id]:{help:true,day:tag,n:1}}))
    HJ.s.lw={iso:studyAddDay(hjToday(),-60)};HJ.s.study={...HJ.s.study,review:{take:{id:Object.keys(STUDY_MIRROR).find(k=>STUDY_BANK[k][2]==='take'),day:tag}}}
    const s=lpLoad(),id=lessonTopics()[0],k=LP_DECK[id].filter(r=>lpActive(id,r)).slice(0,2).map(r=>r[0]);for(const x of k)s.cards[x]={id,s:1,d:5,day:tag,next:tag,first:tag}
    // Schlagen oder warten, das Turm-Beispiel und ein gelöstes Endspiel sind auch wieder dran. Strategie zählt mit, sobald Karten freigegeben sind (nur auf Deutsch).
    HJ.s.study.intro=tag;s.lessons={'capture-0':{next:tag}};ls.set('ot-endg',JSON.stringify({[ENDG[0].id]:{help:true,day:tag,n:1},[ENDG[1].id]:{help:false,day:studyAddDay(hjToday(),-90),n:1}}))
    if(LANG==='de'&&STRATEGY_CARDS.length){const c=ST_LEARNING.strategyNext(STRATEGY_CARDS,{},hjToday(),strategyElo(),[]);s.strategy={[c.card.archetype_id]:{stage:0,n:1,next:tag,seen:{},last:''}}}
    s.cards.weg={id,s:1,d:5,day:tag,next:tag,first:tag};s.rules={4:{s:1,d:5,day:tag,next:tag}};lpStore(s)
    ls.set('ot-today','null');ls.set('ot-heute','null');tdRender();return{runde:studyDue().length,strategie:strategyDue(),karten2:LANG==='de'&&STRATEGY_CARDS.length?1:0,alt:endDue().length,karten:lpFaellig().length,ids:trRepeats(true).map(x=>x.id),namen:[0,1,2].map(i=>trRaw(REP[i].line.name))}})
   assert.deepEqual([soll.ids.filter(x=>x.startsWith('line-')).length,soll.ids.includes('bs-iso'),soll.ids.some(x=>x.startsWith('end-')),soll.ids.includes('study-take')],[3,true,true,true],at)
   // Lernkarten, Grundsätze und Strategie teilen sich eine Zeile, alles andere hat seine eigene. Zusammen ist es alles
   const stand=()=>p.evaluate(()=>{const alle=tdFaelligAlle(tdPlan().tasks),Z=tdListe().filter(x=>!x.done&&!x.task),soll=[...new Set(alle.map(x=>tdZeileId(x.id)))].sort()+'';if(Z.map(x=>x.id).sort()+''!==soll)throw Error('Zeilen '+Z.map(x=>x.id)+' statt '+soll);return Z.length?{n:alle.reduce((s,x)=>s+(x.n||1),0),t:Z.map(x=>x.t),plan:tdPlan().tasks.filter(t=>!t.done).map(t=>t.lesson?trRaw(REP[t.lesson.rep].line.name):t.action)}:null})
   const a=await stand();assert.ok(a,at+': Liste fehlt')
   // Drei Eröffnungen, Struktur, Grundsatz, Lernkarten, Übung, Endspiel, dazu alle weiteren Bereiche. Was davon im Plan steht, zählt hier nicht noch einmal.
   assert.deepEqual([soll.runde>0,soll.strategie,soll.alt,soll.karten],[true,soll.karten2,1,2],at)
   const summe=(x,ohne=0)=>3+1+1+1+1+soll.karten+soll.runde+1+soll.strategie+soll.alt-x.plan.filter(t=>t==='end'||soll.namen.includes(t)).length-(x.plan.includes('study')?soll.runde:0)-ohne
   const imPlan=()=>p.evaluate(()=>{const k=tdPlan().tasks.filter(t=>t.action==='lp'&&!t.done).flatMap(t=>t.cards.map(c=>c.key));return lpFaellig().filter(c=>k.includes(c.key)).length})
   const zahl=async()=>{const x=await stand();assert.equal(x.n,summe(x,await imPlan()),at+' '+JSON.stringify(x))};await zahl()
   // Dasselbe mit einer Eröffnung im Plan
   await p.evaluate(()=>{const P=JSON.parse(ls.get('ot-today','null')),lesson=olSpec(undefined,tdMethod().id,true);globalThis.__plan=JSON.stringify(P);P.tasks=[{id:'opening',ic:'rep',action:'opening',lesson,t:olTitle(lesson),s:'',min:1}];ls.set('ot-today',JSON.stringify(P));tdRender()})
   const mit=await stand();assert.equal(mit.plan.length,1,at);assert.equal(mit.n,summe(mit),at+' '+JSON.stringify(mit));assert.ok(!mit.t.some(t=>mit.plan.includes(t)),at+': nichts doppelt')
   await p.evaluate(()=>{ls.set('ot-today',__plan);tdRender()})
   assert.ok(!a.t.some(t=>a.plan.includes(t)),at+': nichts doppelt');assert.equal(new Set(a.t).size,a.t.length)
   const ids=await offen();assert.ok(ids.length>5,at);assert.deepEqual((await p.locator('#tdListe>li').evaluateAll(L=>L.map(x=>x.dataset.row))).filter(i=>!i.startsWith('task-')),ids,at+': alles steht da')
   const eng=await p.evaluate(()=>{const bad=[];for(const e of document.querySelectorAll('#tdListe button,#tdListe :is(b,small)')){if(e.closest('.mb'))continue;const r=e.getBoundingClientRect(),l=e.closest('li').getBoundingClientRect();if(r.right>l.right+1||r.bottom>l.bottom+1||e.tagName==='BUTTON'&&r.height<44)bad.push(e.textContent)}return[bad,document.documentElement.scrollWidth<=innerWidth]});assert.deepEqual(eng,[[],true],at)
   if(out)await p.screenshot({path:path.join(out,`faellig-${lang}-${width}-${theme}.jpg`),quality:84,fullPage:true})
   // Eine Eröffnung von hier beginnen, der Rückweg führt nach „Heute“
   if(width!==390||lang!=='de')return assert.deepEqual(errors,[],at)
   await p.locator('[data-row^="line-"] button').first().click()
   await p.waitForFunction(()=>view==='auto');await p.locator('#trainingBack').click();await p.waitForFunction(()=>view==='heute')
   // Bauernstruktur: Die Frage öffnet sich über „Heute“, danach ist sie weg
   const vor=(await stand()).n;await p.evaluate(()=>trRepeats(true).find(x=>x.id==='bs-iso').go());await p.locator('#lqList [data-lq=iso]').click();await p.locator('#lqGo').click();assert.equal(await p.evaluate(()=>view),'heute');assert.equal((await stand()).n,vor-1)
   // Geschafft bleibt bis zum Abend stehen, an seinem Platz und mit Haken. Zahl und Balken zählen mit.
   const bild=()=>p.evaluate(()=>{tdListPaint();const e=document.querySelector('[data-row="bs-iso"]');return{da:!!e,haken:!!e?.querySelector('.tdOk .tdRing .ic'),schalter:!!e?.querySelector('button'),zahl:tdcount.textContent===T('today.of',{n:tdListe().filter(x=>x.done).length,m:tdListe().length}),balken:document.querySelectorAll('#tdBalken .an').length,titel:tdTodoH.textContent}})
   assert.deepEqual(await bild(),{da:true,haken:true,schalter:false,zahl:true,balken:1,titel:'Heute zu tun'});if(out)await p.screenshot({path:path.join(out,'faellig-haken.jpg'),quality:84,fullPage:true})
   // Auch nach dem Neuladen
   assert.deepEqual(await p.evaluate(()=>JSON.parse(ls.get('ot-hero','{}')).tl.l.map(x=>x.i)),['bs-iso'])
   // Die Liste wird tagsüber nicht länger. Was erst jetzt fällig wird, kommt morgen dazu, auch „Weiter“ führt heute nicht hin.
   assert.deepEqual(await p.evaluate(()=>{const n=()=>tdListe().map(x=>x.id),alt=n(),lm=lmGet(),r=REP[3],c=ST_LEARNING.sections(r.line,r.side)[0];lm[r.line.name]={n:1,learning:{[ST_LEARNING.key(r.side,c)]:{seen:true,guided:true,days:[studyAddDay(hjToday(),-3)],due:Date.now()-3*864e5,last:Date.now()-3*864e5,attempts:[]}}};ls.set('ot-lm',JSON.stringify(lm));tdListPaint();const da=tdFaelligAlle(tdPlan().tasks).some(x=>x.id==='line-3'),heute=n().includes('line-3'),gleich=n().length===alt.length,weiter=tdDran('line-3');ls.set('ot-heute','null');const morgen=n().includes('line-3');delete lm[r.line.name];ls.set('ot-lm',JSON.stringify(lm));HJ.s.tl=null;ls.set('ot-heute','null');tdListPaint();return[da,heute,gleich,weiter,morgen]}),[true,false,true,false,true])
   // Der Plan wird mitten am Tag neu aufgestellt, etwa beim Trainerwechsel: kein falscher Haken, nichts doppelt, nichts verschwindet.
   assert.deepEqual(await p.evaluate(()=>{const n=()=>tdListe().filter(x=>!x.task).map(x=>x.id).sort()+'',setz=L=>{const P=JSON.parse(ls.get('ot-today','null'));P.tasks=L;ls.set('ot-today',JSON.stringify(P))},alt=ls.get('ot-today','null'),vor=n(),lesson={...olSpec(0,tdMethod().id,true),rep:0};setz([]);const ohne=n();setz([{id:'opening',ic:'rep',action:'opening',lesson,t:olTitle(lesson),s:'',min:1}]);const mit=n(),haken=tdListe().filter(x=>x.done).length;ls.set('ot-today',alt);const r=[ohne.includes('line-0'),mit.includes('line-0'),haken,n()===vor];return r}),[true,false,0,true])
   // Auf einem anderen Gerät geschafft: Hier steht dasselbe mit Haken.
   assert.deepEqual(await p.evaluate(()=>{const x=tdListe().find(x=>!x.done&&!x.task),m=tdListe().length;HJ.s.tl={d:hjToday(),l:[{i:x.id,t:x.t,a:x.art,g:'handy'},{i:'weg-1',t:'Nur dort',a:{ic:'book'},g:'handy'}]};tdListPaint();const L=tdListe(),r=[L.find(y=>y.id===x.id).done,L[0].t,L.length-m,document.querySelectorAll('#tdListe .tdOk').length];HJ.s.tl={d:hjToday(-1),l:HJ.s.tl.l};tdListPaint();r.push(document.querySelectorAll('#tdListe .tdOk').length);HJ.s.tl=null;return r}),[true,'Nur dort',1,2,0])
   // „Weiter“ geht die Liste so durch, wie sie dasteht: von der begonnenen Zeile nach unten, dann oben weiter. Jede Zeile kommt einmal.
   const reihe=await p.evaluate(()=>{
    const merk=Object.fromEntries(['ot-today','ot-heute','ot-lm','ot-endg'].map(k=>[k,ls.get(k,'null')])),tl=HJ.s.tl,P0=JSON.parse(ls.get('ot-today','null')),lesson={...olSpec(0,tdMethod().id,true),rep:3},aus=[]
    for(const k of [0,2,4]){
     ls.set('ot-today',JSON.stringify({...P0,tasks:[{id:'opening',ic:'rep',action:'opening',lesson,t:olTitle(lesson),s:'',min:1}]}));ls.set('ot-heute','null');HJ.s.tl=null
     const offen=tdListe().filter(x=>!x.done&&(x.task||x.rest)),soll=offen.map(x=>x.id),ist=[];offen[k].go()
     for(let n=0;n<40;n++){
      if(ist.at(-1)!==TDL.zeile)ist.push(TDL.zeile)
      if(TDL.task){const P=JSON.parse(ls.get('ot-today','null'));for(const t of P.tasks)if(t.id===TDL.task)t.done=true;ls.set('ot-today',JSON.stringify(P))}
      const w=trainingOn();if(!w||w.home)break;w.go()}
     aus.push([ist+'',[...soll.slice(k),...soll.slice(0,k)]+'']);goTab('heute')}
    for(const [k,v] of Object.entries(merk))ls.set(k,v);HJ.s.tl=tl;tdRender();return aus})
   for(const [ist,soll] of reihe)assert.equal(ist,soll,'„Weiter“ folgt der Liste');assert.ok(reihe[0][1].split(',').length>6)
   // Eigene Fehler: höchstens drei am Tag, jede gelöste Stellung zählt herunter
   const eigene=()=>p.evaluate(()=>tdFaelligAlle(tdPlan().tasks).reduce((s,x)=>s+(x.n||1),0)),ohne=await eigene()
   await p.evaluate(()=>{MISTS.by={hang:[1,2,3,4,5].map(i=>({t:'hang',game:i,ply:4,fen:'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',pre:'abcde'[i-1]+'2'+'abcde'[i-1]+'4',best:'e7e5',mine:'a7a6',opp:'Test',at:1.7e9+i}))}})
   assert.equal(await p.evaluate(()=>tdMine()),5);assert.equal(await eigene(),ohne+3);await p.evaluate(()=>tdEvent('tac',{own:true}));assert.equal(await eigene(),ohne+2);await p.evaluate(()=>{tdEvent('tac',{own:true});tdEvent('tac',{own:true})});assert.equal(await eigene(),ohne);await p.evaluate(()=>{MISTS.by={}})
   // Heute schon daran gewesen, auch ohne Erfolg: Die Karte leert sich, dann steht „Alles erledigt“ da. Gegenprobe: vorher nicht.
   const ende=()=>p.evaluate(()=>{const P=JSON.parse(ls.get('ot-today','null'));P.tasks.forEach(t=>t.done=true);ls.set('ot-today',JSON.stringify(P));TDL.da=true;tdRender();return[!!document.querySelector('#tdListe button'),!!document.querySelector('#tdAlles'),document.querySelector('#tdLos')?.textContent]})
   const e1=await ende();assert.deepEqual(e1.slice(0,2),[true,false]);assert.ok(e1[2],'Der goldene Knopf führt zur Liste');assert.equal(await p.evaluate(()=>document.querySelector('#tdnext').textContent===document.querySelector('#tdgo .tdTx b').textContent),true,'zur ersten offenen Zeile')
   await p.evaluate(()=>{const h=hjToday(),lm=lmGet();for(const e of Object.values(lm))for(const s of Object.values(e.learning))s.due=Date.now()+9e8;ls.set('ot-lm',JSON.stringify(lm));ls.set('ot-endg',JSON.stringify({[ENDG[0].id]:{help:true,day:h,n:1}}));HJ.s.study.review.take.day=h;const s=lpLoad();const m=studyAddDay(h,1);HJ.s.study.intro=h;for(const o of [s.cards,s.rules,s.lessons,s.strategy||{}])for(const x of Object.values(o))x.next=m;lpStore(s)})
   assert.equal(await stand(),null,'Alles heute geübt: nichts mehr offen');const e2=await ende();assert.equal(e2[0],false)
   // Alles abgehakt: Die Liste bleibt stehen, und der goldene Knopf führt zur ersten Kachel in „Außerdem“.
   assert.deepEqual(await p.evaluate(()=>{const L=tdListe(),k=document.querySelector('#tdDazu .tdCard b')?.textContent;return[tdTodoH.textContent,L.length>5&&L.every(x=>x.done),document.querySelectorAll('#tdBalken i:not(.an)').length,document.querySelector('#tdnext').textContent===k]}),['Für heute geschafft',true,0,true]);if(out)await p.screenshot({path:path.join(out,'faellig-fertig.jpg'),quality:84,fullPage:true})
   assert.deepEqual(errors,[],at)
  }finally{await p.close()}
 }))
 console.log('PASS: Fälliges aus Trainieren steht in Heute, nichts doppelt, die Liste hakt ab und wird nicht länger')
}
