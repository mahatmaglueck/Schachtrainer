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
   assert.equal(await p.locator('[data-row=faellig]').count(),0,at+': ohne Fälliges keine Karte')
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
    ls.set('ot-today','null');tdRender();return{runde:studyDue().length,strategie:strategyDue(),karten2:LANG==='de'&&STRATEGY_CARDS.length?1:0,alt:endDue().length,karten:lpFaellig().length,ids:trRepeats(true).map(x=>x.id),namen:[0,1,2].map(i=>trRaw(REP[i].line.name))}})
   assert.deepEqual([soll.ids.filter(x=>x.startsWith('line-')).length,soll.ids.includes('bs-iso'),soll.ids.some(x=>x.startsWith('end-')),soll.ids.includes('study-take')],[3,true,true,true],at)
   // Lernkarten, Grundsätze und Strategie stehen auf ihrer eigenen Karte, alles andere auf „Wiederholen“. Zusammen ist es alles
   const stand=()=>p.evaluate(()=>{const alle=tdFaelligAlle(tdPlan().tasks),x=tdFaellig(alle),k=tdKarten(alle);if(x?.acts.some(a=>[T('class.cards'),T('class.rule'),T('lp.deck')].includes(a.t)))throw Error('doppelt');return(x||k)&&{n:(x?+(/\d+/.exec(x.r)||[0])[0]:0)+(k?+(/\d+/.exec(k.t)||[1])[0]:0),t:[...(x?x.acts.map(a=>a.t):[]),...(k?[k.line]:[])],plan:tdPlan().tasks.filter(t=>!t.done).map(t=>t.lesson?trRaw(REP[t.lesson.rep].line.name):t.action)}})
   const a=await stand();assert.ok(a,at+': Karte fehlt')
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
   const row=p.locator('[data-row=faellig]');await row.waitFor();assert.equal(await row.count(),1)
   const eng=await p.evaluate(()=>{const u=document.querySelector('[data-row=faellig]'),bad=[];for(const e of u.querySelectorAll('.tdFix button,.tdFix b')){const r=e.getBoundingClientRect(),l=e.closest('li').getBoundingClientRect();if(r.right>l.right+1||r.bottom>l.bottom+1||e.tagName==='BUTTON'&&r.height<44)bad.push(e.textContent)}return[bad,document.documentElement.scrollWidth<=innerWidth]});assert.deepEqual(eng,[[],true],at)
   if(out){await row.evaluate(e=>e.scrollIntoView({block:'center'}));await p.screenshot({path:path.join(out,`faellig-${lang}-${width}-${theme}.jpg`),quality:84});if(width<=850){await row.locator('.tdMore').click();await p.waitForTimeout(100);await p.screenshot({path:path.join(out,`faellig-offen-${lang}-${width}-${theme}.jpg`),quality:84})}}
   // Eine Eröffnung von hier beginnen, der Rückweg führt nach „Heute“
   if(width!==390||lang!=='de')return assert.deepEqual(errors,[],at)
   await p.evaluate(()=>{const x=tdFaellig(tdFaelligAlle(tdPlan().tasks));x.acts[x.acts.findIndex(a=>REP.some(r=>trRaw(r.line.name)===a.t))].go()})
   await p.waitForFunction(()=>view==='auto');await p.locator('#trainingBack').click();await p.waitForFunction(()=>view==='heute')
   // Bauernstruktur: Die Frage öffnet sich über „Heute“, danach ist sie weg
   const vor=(await stand()).n;await p.evaluate(()=>trRepeats(true).find(x=>x.id==='bs-iso').go());await p.locator('#lqList [data-lq=iso]').click();await p.locator('#lqGo').click();assert.equal(await p.evaluate(()=>view),'heute');assert.equal((await stand()).n,vor-1)
   // Eigene Fehler: höchstens drei am Tag, jede gelöste Stellung zählt herunter
   const eigene=()=>p.evaluate(()=>{const alle=tdFaellig(tdFaelligAlle(tdPlan().tasks));return +(/\d+/.exec(alle.r)||[0])[0]}),ohne=await eigene()
   await p.evaluate(()=>{MISTS.by={hang:[1,2,3,4,5].map(i=>({t:'hang',game:i,ply:4,fen:'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',pre:'abcde'[i-1]+'2'+'abcde'[i-1]+'4',best:'e7e5',mine:'a7a6',opp:'Test',at:1.7e9+i}))}})
   assert.equal(await p.evaluate(()=>tdMine()),5);assert.equal(await eigene(),ohne+3);await p.evaluate(()=>tdEvent('tac',{own:true}));assert.equal(await eigene(),ohne+2);await p.evaluate(()=>{tdEvent('tac',{own:true});tdEvent('tac',{own:true})});assert.equal(await eigene(),ohne);await p.evaluate(()=>{MISTS.by={}})
   // Heute schon daran gewesen, auch ohne Erfolg: Die Karte leert sich, dann steht „Alles erledigt“ da. Gegenprobe: vorher nicht.
   const ende=()=>p.evaluate(()=>{const P=JSON.parse(ls.get('ot-today','null'));P.tasks.forEach(t=>t.done=true);ls.set('ot-today',JSON.stringify(P));TDL.da=true;tdRender();return[!!document.querySelector('[data-row=faellig]'),!!document.querySelector('#tdAlles'),document.querySelector('#tdLos')?.textContent]})
   const e1=await ende();assert.deepEqual(e1.slice(0,2),[true,false]);assert.ok(e1[2],'Der goldene Knopf führt zur Karte')
   await p.evaluate(()=>{const h=hjToday(),lm=lmGet();for(const e of Object.values(lm))for(const s of Object.values(e.learning))s.due=Date.now()+9e8;ls.set('ot-lm',JSON.stringify(lm));ls.set('ot-endg',JSON.stringify({[ENDG[0].id]:{help:true,day:h,n:1}}));HJ.s.study.review.take.day=h;const s=lpLoad();const m=studyAddDay(h,1);HJ.s.study.intro=h;for(const o of [s.cards,s.rules,s.lessons,s.strategy||{}])for(const x of Object.values(o))x.next=m;lpStore(s)})
   assert.equal(await stand(),null,'Alles heute geübt: Karte weg');assert.equal((await ende())[0],false)
   assert.deepEqual(errors,[],at)
  }finally{await p.close()}
 }))
 console.log('PASS: Fälliges aus Trainieren steht in Heute, nichts doppelt, Karte leert sich')
}
