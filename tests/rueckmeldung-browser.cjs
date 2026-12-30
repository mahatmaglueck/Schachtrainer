/* Rückmeldung nach Fehlern: Antwort des Gegners am Brett, Warnung unter dem Brett, Prolog-Brett und Sprechblase.
   Jede Messung läuft zusätzlich gegen einen absichtlich kaputten Zustand. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
// Schwarz: Dame auf d8. Df6 verliert sie an den Bauern auf e5.
const LOSS='r1bqkb1r/pppp1ppp/2n1p3/4P3/3Pn3/2N2N2/PPP2PPP/R1BQKB1R b KQkq - 0 6'
module.exports=async function feedback(browser,out){
 for(const width of [320,390,430,1280])for(const theme of ['light','dark']){
  seed({state:{lm:{},endg:{}},hero:{done:{dorf1:1},pro:true,stgV:1,stg:99}})
  const p=await browser.newPage({viewport:{width,height:844},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE'}),errors=[]
  p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.stack||e.message))
  const shot=name=>out&&p.screenshot({path:path.join(out,'rueckmeldung-'+name+'-'+width+'-'+theme+'.jpg'),type:'jpeg',quality:80})
  try{
   await p.addInitScript(()=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:'de',view:'heute',coach:'gustav','coach-on':'1'}))localStorage.setItem('ot-'+k,v)})
   await p.goto('http://127.0.0.1:'+server.address().port+'/frame');await p.locator('#tdLos').waitFor()

   // 1 · Falscher Taktikzug: Antwort nennen und zeigen, nichts verdeckt den Pfeil
   const miss=u=>p.evaluate(([fen,u])=>{
    goTab('spielen');extEnter('tactic');cofCancel()
    Object.assign(TC,{state:'try',busy:false,own:null,mt:null,done:false,help:false,hinted:false,hintStage:0,reply:null,arrow:null,mark:null,vh:null,vg:null,p:{id:'t',fen,themes:'fork',rating:900},g:new Chess(fen),sol:['e4c3'],step:0,msg:''})
    const g=new Chess(fen),mv=g.move({from:u.slice(0,2),to:u.slice(2,4)});tacAttempt({u,mv})
    return {text:document.querySelector('#otext').innerText,marks:tacArrows().map(x=>x.join(':')),lines:document.querySelectorAll('#ov line').length,over:document.querySelectorAll('.cofly').length,fen:TC.g.fen()===fen,help:TC.help}
   },[LOSS,u])
   const hit=await miss('d8f6')
   assert.match(hit.text,/Nach Df6 folgt exf6\. Die Dame auf f6 geht verloren\./)
   assert.doesNotMatch(hit.text,/Welche gegnerischen Züge/,'Keine allgemeine Frage neben der konkreten Antwort')
   assert.deepEqual([hit.marks,hit.lines,hit.over,hit.fen,hit.help],[['l:d8f6','x:e5f6'],2,0,true,true])
   await shot('taktik')
   await p.evaluate(()=>tacA());assert.deepEqual(await p.evaluate(()=>tacArrows()),[],'Der Tipp ersetzt die alte Antwort')
   // Gegenprobe: d5 deckt den Springer. Ein Abtausch darf nicht als Verlust gelten
   const calm=await miss('d7d5')
   assert.doesNotMatch(calm.text,/geht verloren|matt/);assert.deepEqual([calm.marks,calm.over],[[],1])

   // 2 · Sprechblase am Feld: auf jedem Zielfeld ganz im Bild
   const clipped=broken=>p.evaluate(broken=>{
    const bad=[]
    for(const f of 'abcdefgh')for(const r of '12345678'){
     coFly('nachdenklich',f+r,{text:'Dxd4+ ist es nicht – nochmal?'})
     const b=document.querySelector('.cofbub');b.style.transition='none';b.style.transform='none'
     if(broken){b.style.whiteSpace='nowrap';b.style.maxWidth='none'}
     const q=b.getBoundingClientRect();if(q.left<0||q.right>document.documentElement.clientWidth+.5||b.scrollWidth>b.clientWidth+1)bad.push(f+r)
    }
    cofCancel();return bad
   },broken)
   assert.deepEqual(await clipped(false),[],'Sprechblase abgeschnitten bei '+width)
   if(width<=390)assert.ok((await clipped(true)).length>5,'Die Messung erkennt abgeschnittene Blasen')

   // 3 · Warnung in der Partie: Brett frei, Zurücknehmen vorn, alles erreichbar
   await p.reload();await p.locator('#tdLos').waitFor();await p.locator('#sw [data-v="spielen"]').click()
   await p.evaluate(()=>cpOpen(spCand().id));await p.locator('#cpw [data-pract=play]').click();await p.waitForFunction(()=>!!game&&mode==='play'&&view==='spiel')
   await p.evaluate(async()=>{
    coReset();CO.on=true;trainingCoach=COACHES.find(c=>c.id==='erna')
    game=new Chess();game.move('e4');game.move('e5');side='w';thinking=false
    const before=game.fen(),r=game.move('Qg4');window.evalPos=async f=>f===before?{cp:30,best:'g1f3',src:'Stockfish',pv:[]}:{cp:-700,best:'d7d5',src:'Stockfish',pv:[]}
    draw();window.paused=await coReview(before,r)
   })
   assert.deepEqual(await p.evaluate(()=>[paused,CO.wait]),[true,true])
   const warn=()=>p.evaluate(()=>{
    const bd=document.querySelector('#board').getBoundingClientRect(),nav=document.querySelector('#sw').getBoundingClientRect(),buttons=[...document.querySelectorAll('#moG .moB button')]
    const over=(a,b)=>a.left<b.right-1&&a.right>b.left+1&&a.top<b.bottom-1&&a.bottom>b.top+1
    const at=document.elementFromPoint(bd.left+bd.width/2,Math.max(5,bd.top)+Math.min(bd.height,200)/2)
    return {zu:!!at?.closest('#moG')&&document.querySelector('#board').inert,free:getComputedStyle(document.querySelector('#moG .moI')).visibility==='hidden'&&getComputedStyle(document.querySelector('#moG')).backgroundColor==='rgba(0, 0, 0, 0)'&&!document.querySelector('.cofask')&&!over(document.querySelector('#cobub').getBoundingClientRect(),bd),
     labels:buttons.map(b=>b.textContent),main:buttons.filter(b=>b.classList.contains('pri')).map(b=>b.textContent),
     boxes:buttons.map(b=>{const r=b.getBoundingClientRect(),e=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return [Math.round(r.top),Math.round(r.height),e?.id||e?.className]}).concat([['nav',Math.round(nav.top),innerHeight,scrollY,document.documentElement.scrollHeight]]),
     reach:buttons.every(b=>{const r=b.getBoundingClientRect(),e=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return r.height>=(innerWidth<600?44:24)&&!over(r,nav)&&b.contains(e)}),
     other:[...document.querySelectorAll('#ocard .obub')].filter(e=>e.offsetParent).length}
   })
   const w=await warn()
   assert.deepEqual([w.zu,w.main,w.labels.at(-1),w.reach,w.other],[true,['Zurücknehmen'],'Weiterspielen',true,0],JSON.stringify([width,w]))
   await shot('warnung')
   // Grundregel von René (30.12.2026): Übernimmt der Trainer, liegt sein Text über dem Brett. Mit dem Auge sieht man die ganze Stellung, gezogen wird trotzdem nicht.
   assert.equal(w.free,false);await p.locator('#moG .moAuge').click();const a=await warn();assert.deepEqual([a.free,a.zu],[true,true],JSON.stringify([width,a]));await shot('warnung-auge')
   // Gegenprobe: ein Fenster über dem Brett muss auffallen
   await p.evaluate(()=>coAsk('besorgt','g4','Schau nochmal genau hin.',[{t:'Weiter',f(){}}]));assert.equal((await warn()).free,false);await p.evaluate(()=>cofCancel());await p.locator('#moG .moAuge').click()
   // Tipp aufs Brett zieht nicht, sondern lenkt zur Frage
   assert.equal(await p.evaluate(()=>{playTap('d2');return game.history().length+'|'+document.querySelector('#cobub').classList.contains('nudge')}),'3|true')
   await p.locator('#moG .moB button',{hasText:'Zurücknehmen'}).click()
   assert.deepEqual(await p.evaluate(()=>[game.history().join(' '),CO.wait,document.querySelectorAll('#cobtns button').length]),['e4 e5',false,0])

   // 4 · Prolog-Brett: Buchstaben und Zahlen mittig an ihren Feldern
   await p.evaluate(()=>{goTab('held');hjProlog(0)});await p.locator('#hjpro #hjpnext').click();await p.locator('#hjpboard cg-board').waitFor()
   const offset=()=>p.evaluate(()=>{
    const el=document.querySelector('#hjpboard'),b=el.querySelector('cg-board').getBoundingClientRect(),u=b.width/8,d=[]
    for(const c of el.querySelectorAll('coords.files coord')){const r=c.getBoundingClientRect();d.push(Math.abs(r.left+r.width/2-b.left-u*(c.textContent.toLowerCase().charCodeAt(0)-96.5)),r.top<b.bottom-1?99:0)}
    for(const c of el.querySelectorAll('coords.ranks coord')){const r=c.getBoundingClientRect();d.push(Math.abs(r.top+r.height/2-b.top-u*(8.5-c.textContent)),r.right>b.left+1?99:0)}
    return d.length===32?Math.max(...d)/u:99
   })
   assert.ok(await offset()<.1,'Koordinaten neben den Feldern bei '+width+': '+await offset())
   await shot('prolog')
   await p.addStyleTag({content:'#hjpboard.cgb coords{transform:translate(12px,12px)}'});assert.ok(await offset()>.1,'Die Messung erkennt verschobene Koordinaten')
   assert.deepEqual(errors,[])
  }finally{await p.close()}
 }
 console.log('PASS: Rückmeldung nach Fehlern in vier Breiten und zwei Farbschemata')
}
if(require.main===module)(async()=>{
 const {chromium}=require('playwright')
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||chromium.executablePath(),args:['--no-sandbox']})
 try{await module.exports(browser,process.argv[2])}finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)})
