/* Auswahl und Tipp am Brett: Ändert sich die Stellung, verschwinden beide. Wer nur eine Figur abwählt, behält den Tipp. */
const assert=require('node:assert/strict')
const {server,seed}=require('./browser-fixture.cjs')
module.exports=async function marks(browser){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2,dorf3:3},pro:1,stgV:1,stg:99,elo:800,eloN:14}})
 const p=await browser.newPage({viewport:{width:1280,height:900},reducedMotion:'reduce',locale:'de-DE'}),errors=[]
 try{
  p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.stack||e.message))
  await p.addInitScript(()=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:'de',view:'heute',fx:'aus',sound:'0','coach-on':'1',coach:'erna'}))localStorage.setItem('ot-'+k,v)})
  await p.goto('http://127.0.0.1:'+server.address().port+'/frame');await p.locator('#tdLos').waitFor();await p.waitForFunction(()=>HJ.synced)
  // Was wirklich auf dem Brett zu sehen ist: Tippfeld und gewählte Figur
  const seen=(hint,sel,w)=>p.waitForFunction(([h,s])=>document.querySelectorAll('#board square.hint').length===h&&document.querySelectorAll('#board square.selected').length===s,[hint,sel],{timeout:4000}).catch(async()=>assert.fail(w+': '+await p.evaluate(()=>`Tipp ${hintSq}, Auswahl ${sel}, Züge ${game?.history().join(' ')}`)))
  const start=side=>p.evaluate(side=>{pgClear();ls.set('ot-spsave','');goTab('spielen');spStart(spOpp('lotte'),side,'off');draw()},side)
  const mine=n=>p.waitForFunction(n=>game&&game.turn()===side&&!thinking&&!CO.busy&&!CO.wait&&game.history().length===n,n)
  // Der Trainer fragt erst nach und nennt beim nächsten Tippen das Feld.
  const hint=async()=>{await p.evaluate(()=>{CO.used=0;evalPos=async f=>({best:(m=>m.from+m.to)(new Chess(f).moves({verbose:true}).find(m=>m.piece==='n')),cp:0,mate:null,pv:[],src:'test'})});for(let i=0;i<2&&!await p.evaluate(()=>hintSq);i++){await p.evaluate(()=>$('cohint').onclick())}await seen(1,0,'Tipp')}
  await start('w');await mine(0);await hint()
  await p.evaluate(()=>tap('d2',parse(curFen())));await seen(1,1,'Figur gewählt');await p.evaluate(()=>tap('d2',parse(curFen())));await seen(1,0,'Abgewählt, der Tipp gilt weiter')
  await p.evaluate(()=>{tap('d2',parse(curFen()));tap('d4',parse(curFen()))});await seen(0,0,'Nach dem eigenen Zug');await mine(2);await seen(0,0,'Nach der Antwort')
  await hint();await p.evaluate(()=>$('undo').onclick());await seen(0,0,'Zurückgenommen');await mine(0)
  // Mit Schwarz ist nach dem Zurücknehmen das Brett leer, und der Gegner beginnt neu.
  await start('b');await mine(1);await hint();await p.evaluate(()=>$('undo').onclick());await seen(0,0,'Zurückgenommen mit Schwarz')
  assert.deepEqual(errors,[]);console.log('PASS: Tipp und Auswahl verschwinden mit der Stellung, Abwählen behält den Tipp')
 }finally{await p.close()}
}
