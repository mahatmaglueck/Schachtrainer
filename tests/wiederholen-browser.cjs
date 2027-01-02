/* „Wiederholen“ auf „Heute“ läuft Gruppe für Gruppe durch, ohne zwischendurch nach „Heute“ zurückzuspringen.
   Der goldene Knopf nennt die nächste Gruppe, erst der letzte führt zurück. */
const assert=require('node:assert/strict')
const {server,seed}=require('./browser-fixture.cjs')
module.exports=async function wiederholen(browser){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1},pro:true,from:'new',stgV:1,stg:99,elo:1134,eloN:30}})
 const p=await browser.newPage({viewport:{width:390,height:844},locale:'de-DE',reducedMotion:'reduce'}),errors=[]
 p.setDefaultTimeout(12000);p.on('pageerror',e=>errors.push(e.stack||e.message))
 try{
  await p.goto('http://127.0.0.1:'+server.address().port+'/frame');await p.waitForFunction(()=>MEHR.da&&HJ.synced)
  const vor=await p.evaluate(()=>{
   const s=lpLoad(),x=n=>({fen:'r4rk1/ppp2p1p/2n2q2/3p4/3P4/2P2N2/PP3PPP/R2Q1RK1 w - - 0 '+n,pre:'d1d3',best:'c6e7',mine:'g8h8',reply:'f3e5',opp:'Lotte'})
   // Die beiden unter „other“ sind keine Fehler: Sie fallen beim Nachrechnen weg, und es geht trotzdem weiter.
   MISTS.by={other:[14,15].map(n=>({...x(n),t:'other'})),hang:[{fen:'rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2',pre:'b8c6',mine:'f3g5',best:'f1b5',reply:'d8g5',opp:'Lotte',t:'hang'}]}
   ;(HJ.s.study||={}).intro='2026-01-01';s.lessons={'capture-0':{next:'2026-01-02'},'capture-1':{next:'2026-01-02'}};lpStore(s)
   window.weg=[];const alt=setView;setView=(...a)=>{weg.push(a[0]);return alt(...a)}
   ls.set('ot-heute','null');HJ.s.tl=null;goTab('heute');const k=tdListe().filter(x=>!x.done&&!x.task);window.weg.length=0;window.gruppen=k.length;k[0].go();return{gruppen:k.length}
  })
  assert.ok(vor.gruppen>1,'mehrere Gruppen fällig');await p.waitForTimeout(500)
  const worte=[],rest=[]
  for(let i=0;i<25;i++){
   // Der Vorzug des Gegners läuft noch: erst danach ist der Spieler dran
   await p.waitForFunction(()=>view==='heute'||mode!=='tactic'||!['intro','load','idle'].includes(TC.state))
   if(await p.evaluate(()=>view==='heute'))break
   await p.evaluate(async()=>{
    if(mode==='study'){if(!STUDY.done){STUDY.done=true;STUDY.i=STUDY.ids.length-1;studyDue=()=>[]}studyNext()}
    else if(mode==='tactic'){if(TC.state==='try')await tacDone(true,0);else tacB()}
    else if(mode==='endg'){EG.state='win';endFinish(true,'');draw();endB()}
   })
   await p.waitForTimeout(350);worte.push(await p.evaluate(()=>TC.done?tacWeiter():''));rest.push(await p.evaluate(()=>TC.done?document.querySelector('#trainingLabel')?.textContent.trim():''))
  }
  const nach=await p.evaluate(()=>({view,offen:trainingDueRest().length,weg}))
  assert.equal(nach.view,'heute','am Ende zurück auf „Heute“');assert.equal(nach.weg.indexOf('heute'),nach.weg.length-1,'vorher kein Rückweg: '+nach.weg);assert.equal(nach.offen,0,'nichts mehr fällig')
  assert.ok(new Set(worte.filter(Boolean)).size>1,'der Knopf nennt, was als Nächstes kommt: '+worte)
  assert.ok(rest.some(t=>/\d/.test(t)),'unterwegs steht da, wie viel noch offen ist: '+rest)
  assert.deepEqual(errors,[]);console.log('PASS: Wiederholen läuft über alle Gruppen durch')
 }finally{await p.close()}
}
