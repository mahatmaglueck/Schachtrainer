/* Reise: Unter der Karte stehen die Aufgaben des gewählten Trainers, nur aus seinem Schwerpunkt. Nach jeder geht es zurück zur Reise (#297). */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
// Zuordnung von René, 30.12.2026
const SOLL={
 gustav:['thema-9','thema-19','thema-20'],
 erna:['thema-8','thema-13','thema-14','thema-21'],
 theo:['thema-16','thema-18','thema-17','thema-26'],
 fridolin:['line-0','bs-iso','line-1','bs-hole','line-2','bs-block','line-3','bs-hang'],
 irina:['end-kqk','end-krk','thema-23','end-kpk','thema-31','end-kpkd','thema-32','end-lucena','end-philidor']}
module.exports=async function trainerreihe(browser,out){
 seed({state:{lm:{},endg:{}},hero:{xp:0,done:{dorf1:1},pro:true,stgV:1,stg:99,elo:1000,eloN:9,exam:{__init:1,erna:'ok',theo:'ok',fridolin:'ok',irina:'ok'}}})
 await Promise.all([[390,844,'light','de'],[320,568,'dark','ru'],[1280,850,'light','de']].map(r=>one(browser,out,...r)))
 console.log('PASS: Fünf Trainer, jeder mit seinem Schwerpunkt unter der Reisekarte, und immer zurück zur Reise')
}
async function one(browser,out,width,height,colorScheme,lang){
 const p=await browser.newPage({viewport:{width,height},colorScheme,reducedMotion:'reduce',locale:'de-DE'}),errors=[],at=lang+' '+width
 p.setDefaultTimeout(9000);p.on('pageerror',e=>errors.push(e.stack||e.message))
 const T=(k,o)=>p.evaluate(([k,o])=>T(k,o),[k,o]),reihe=p.locator('#jrLehre'),kachel=id=>p.locator(`#jrLehre [data-td="${id}"]`)
 const ids=()=>p.locator('#jrLehre [data-td]').evaluateAll(b=>b.map(x=>x.dataset.td)),angabe=id=>kachel(id).locator('small').textContent()
 const wahl=async id=>{await p.evaluate(id=>{CO.on=true;CO.id=id;ls.set('ot-coach',id);ls.set('ot-coach-on','1');goTab('held');hjRender()},id);await reihe.waitFor()}
 const heim=async(id,was)=>{await p.waitForFunction(()=>view==='held'&&!HJ.open&&!JR.lehre);await reihe.waitFor();assert.equal(await p.evaluate(()=>document.activeElement?.dataset.td),id,'Zurück an derselben Kachel: '+was+' '+at)}
 const pfeil=()=>p.locator('#trainingBack').click()
 try{
  await p.addInitScript(l=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus',coach:'gustav','coach-on':'1'}))if(localStorage.getItem('ot-'+k)==null)localStorage.setItem('ot-'+k,v)},lang)
  await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(lang==='de'?'':'?lang='+lang));await p.locator('#tdLos').waitFor();await p.waitForFunction(()=>HJ.synced&&MEHR.da)
  await p.evaluate(()=>{const s=lpLoad();s.minutes=0;s.probe={finished:hjToday(),level:1000};lpStore(s)})
  for(const [id,soll] of Object.entries(SOLL)){
   await wahl(id);assert.deepEqual(await ids(),soll,id+' '+at)
   // Direkt unter der Karte, mit Namen und Schwerpunkt, alle Kacheln so groß wie die der Hauptgeschichte und mit höchstens zwei Zeilen
   assert.deepEqual(await p.evaluate(()=>[$('hjAtlas').compareDocumentPosition($('jrLehre'))&4,document.querySelector('#hview .tdGroup').id,$('jrLehreH').textContent,document.querySelector('#jrLehre .tdGroupH small').textContent]),[4,'jrLehre',await p.evaluate(()=>document.querySelector(`[data-td=co-${coach().id}] b`).textContent),await T('lt.f.'+id)],at)
   assert.deepEqual(await p.evaluate(()=>{const o=[],m=e=>{const r=e.getBoundingClientRect();return Math.round(r.width)+'x'+Math.round(r.height)},groß=new Set([...document.querySelectorAll('#jrLehre .tdCard,#jrChapters .tdCard')].map(m));if(groß.size!==1)o.push([...groß].join());if(document.documentElement.scrollWidth>innerWidth+1)o.push('zu breit');const h=document.querySelector('#jrLehre .tdGroupH').getBoundingClientRect();if(h.right>innerWidth+1)o.push('Kopf zu breit')
    for(const c of document.querySelectorAll('#jrLehre .tdCard')){const t=c.querySelector('.tdtx').getBoundingClientRect(),b=c.querySelector('.tdtx b'),k=c.querySelector('.tdtx small'),q=k?.getBoundingClientRect();if(!b.textContent.trim()||!c.querySelector('.tdArt'))o.push('leer '+c.dataset.td);/* Namen von Eröffnungen sind Eigennamen und enden notfalls mit … wie auf „Trainieren“ */if(!/^line-/.test(c.dataset.td)&&b.scrollHeight>b.clientHeight+1)o.push('Titel zu lang '+b.textContent);if(q&&q.top<t.bottom-1&&(q.bottom>t.bottom+1||k.scrollWidth>k.clientWidth+1))o.push('Angabe gekürzt '+k.textContent)}return o}),[],id+' '+at)
   if(out){await p.evaluate(()=>scrollTo(0,0));await p.screenshot({path:path.join(out,`trainerreihe-${id}-${lang}-${width}.png`),fullPage:width<851})}
   // Jede Kachel öffnet genau ihre Aufgabe, der Pfeil führt zurück
   for(const td of soll){
    await kachel(td).click();const [art,x]=[td.slice(0,td.indexOf('-')),td.slice(td.indexOf('-')+1)]
    if(art==='thema'){await p.waitForFunction(()=>view==='taktik'&&TC.p?.lp&&TC.state==='try');const k=await p.evaluate(()=>({id:TC.p.lp.id??lpFreeRound.cards[0].id,L:lpFreeRound.cards.map(c=>[c.id,LP_DECK[c.id].find(r=>r[0]===c.key)[2].split(' ').length])}));assert.equal(k.L[0][0],+x,td+' '+at);assert.ok(k.L.every(([i,n])=>(i===+x||x==='18'&&i===25)&&(id!=='gustav'||n<=4)),td+' '+JSON.stringify(k.L));await pfeil()}
    else if(art==='line'){await p.waitForFunction(()=>view==='auto'&&!!OTRAIN);assert.equal(await p.evaluate(()=>OTRAIN.rep),+x);await pfeil()}
    else if(art==='end'){await p.waitForFunction(()=>view==='endspiel');assert.equal(await p.evaluate(()=>ENDG[EG.i].id),x);await pfeil()}
    else{await p.locator('#bsOne #bsGo').waitFor();await p.locator('#bsOne .pgBack').click();await p.locator('#bsOne').waitFor({state:'hidden'})}
    await heim(td,td)
   }
  }
  // Von der Bauernstruktur ans Brett und zurück zur Reise. Gelesen wartet sie bis morgen und steht hinter dem Neuen
  await wahl('fridolin');assert.equal((await ids()).slice(0,4).join(),'line-0,line-1,line-2,line-3','Gelesenes steht hinten '+at);await kachel('bs-iso').click();await p.locator('#bsGo').click();await p.waitForFunction(()=>view==='taktik'&&TC.p?.lp&&TC.state==='try');await pfeil();await heim('bs-iso','Bauernstruktur')
  // Eine Runde zu Ende: Der goldene Knopf nennt die Reise und führt hin, die Kachel zeigt den Stand und rückt nach hinten
  await wahl('erna');await kachel('thema-8').click();await p.waitForFunction(()=>TC.p?.lp&&TC.state==='try'&&!TC.busy)
  // Alle Aufgaben der Runde wirklich lösen
  for(let n=await p.evaluate(()=>lpFreeRound.target);n;n--){await p.waitForFunction(()=>TC.p?.lp&&TC.state==='try'&&!TC.busy);
   await p.evaluate(async()=>{while(TC.state==='try'){if(!TC.busy){const u=TC.sol[TC.step];tacTap(u.slice(0,2));tacTap(u.slice(2,4));document.querySelector('#lessonPromotion [data-promote=q]')?.click()}await new Promise(r=>setTimeout(r,30))}})
   await p.waitForFunction(()=>TC.done&&!TC.busy);if(n>1)await p.evaluate(()=>tacB())}
  await p.waitForFunction(t=>$('prepb').textContent===t,await T('lt.back'));await p.locator('#prepb').click();if(await p.evaluate(()=>view)!=='held')await p.locator('#prepb').click();await heim('thema-8','Runde');assert.deepEqual(await ids(),['thema-13','thema-14','thema-21','thema-8']);assert.equal(await angabe('thema-8'),await T('tm.solved',{n:await p.evaluate(()=>Object.values(lpLoad().cards).filter(c=>c.id===8).length)}))
  // Ein gelöstes Endspiel trägt den Haken und steht ganz hinten
  await p.evaluate(()=>ls.set('ot-endg',JSON.stringify({kqk:{help:false},krk:{help:true}})));await wahl('irina');assert.equal((await ids()).at(-1),'end-kqk');assert.equal(await kachel('end-kqk').locator('.tdDone').count(),1);assert.equal(await angabe('end-krk').catch(()=>''),await T('tr.helped'))
  // Zwischendurch gegen einen Menschen gespielt: Der Weg zur Reise bleibt gemerkt
  await wahl('theo');await kachel('thema-16').click();await p.waitForFunction(()=>TC.p?.lp&&TC.state==='try');await p.evaluate(()=>ggHier(ggZiel(),'Mila'));await p.waitForFunction(()=>mode==='duo');await p.locator('#spback').click();await p.waitForFunction(()=>mode==='tactic');await pfeil();await heim('thema-16','gegen einen Gegner')
  // Woanders begonnen, führt derselbe Weg nicht zur Reise. Ohne Trainer gibt es keine Reihe
  await kachel('thema-16').click();await p.waitForFunction(()=>TC.p?.lp);await p.evaluate(()=>{goTab('train');lpFree(16,true)});assert.equal(await p.evaluate(()=>trainingHome().t),await T('train.back'))
  await p.evaluate(()=>{CO.on=false;goTab('held');hjRender()});await p.locator('#jrChapters').waitFor();assert.equal(await reihe.count(),0,'Ohne Trainer '+at)
  assert.deepEqual(errors,[],at)
 }catch(e){e.message+=' '+at+' '+errors.join('\n');if(out)await p.screenshot({path:path.join(out,`trainerreihe-FEHLER-${width}.png`)}).catch(()=>{});throw e}finally{await p.close()}
}
