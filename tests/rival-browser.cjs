/* Rückkehrende Rivalen im echten Browser: Frage in der Einrichtung, Annehmen, Absagen, Breiten und Farbschemata. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
module.exports=async function rivals(browser,out){
 for(const [width,height] of [[320,568],[390,844],[430,932],[1280,800]])for(const theme of ['light','dark']){
  seed({state:{lm:{},endg:{}},hero:{done:{dorf1:1},pro:true,stgV:1,stg:99}})
  const p=await browser.newPage({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE'}),errors=[]
  p.setDefaultTimeout(8000);p.on('pageerror',e=>errors.push(e.stack||e.message))
  try{
   await p.addInitScript(()=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:'de',view:'heute',fx:'aus'}))localStorage.setItem('ot-'+k,v)})
   await p.goto('http://127.0.0.1:'+server.address().port+'/frame');await p.locator('#tdLos').waitFor()
   const elo=await p.evaluate(()=>{HJ.s.riv={};['kai','ben','mira'].forEach((id,i)=>HJ.s.riv[id]={lv:0,next:i+1});goTab('spielen');return spOpp('ben').elo})
   assert.deepEqual(await p.locator('#spBots [data-td]:has(.hot)').evaluateAll(b=>b.map(x=>x.dataset.td)),['next','bot-kai','bot-ben','bot-mira'],'Nach dem Duell der Geschichte stehen alle Rückkehrer vorn')
   if(out)await p.screenshot({path:path.join(out,'rival-auswahl-'+width+'-'+theme+'.jpg'),quality:84})
   await p.locator('#spside [data-td=more]').click()
   const ben=p.locator('#spsetup [data-spc=ben]')
   assert.equal(await p.locator('#spsetup .rvTag').count(),3)
   await ben.click();await p.locator('#cpw [data-rvyes]').waitFor();const lage=async()=>(await p.waitForFunction(()=>{
    // Nach dem Antippen wird die Seite einmal neu gezeichnet. Gemessen wird erst, was wirklich dasteht.
    const n=document.querySelector('#cpw .prActs'),k=n?.querySelector('.prKreise'),r=n?.firstElementChild?.getBoundingClientRect()
    return k&&r.width>0&&{links:Math.round(r.left),gold:n.firstElementChild.matches('.btn.pri'),reihe:k.getBoundingClientRect().top>=r.bottom}})).jsonValue(),frage=await lage()
   assert.equal(await p.locator('.cedw:visible').count(),0,'Kein Fenster')
   assert.deepEqual(await p.locator('#cpw .btn.pri:visible').evaluateAll(b=>b.map(x=>x.hasAttribute('data-rvyes'))),[true],'Annehmen ist die einzige Hauptaktion')
   assert.equal(await p.locator('#cpw [data-pract=play],#cpw [data-rvno]').count(),0,'Kein zweiter Start, kein eigenes Nein')
   assert.deepEqual(await p.locator('#cpw .ced-b').evaluate(el=>[...el.querySelectorAll('.cpq,.rvElo,.prActs button')].filter(b=>{const r=b.getBoundingClientRect();return r.left<0||r.right>innerWidth+1||b.tagName==='BUTTON'&&r.height<44||b.scrollWidth>b.clientWidth+1}).map(b=>b.className||b.textContent)),[],'Alles passt bei '+width)
   if(out)await p.screenshot({path:path.join(out,'rival-frage-'+width+'-'+theme+'.jpg'),quality:84})
   await p.locator('#cpw .pgBack').first().click();await ben.click();await p.locator('#cpw [data-pract=play]').waitFor()
   assert.deepEqual(await lage(),frage,'„Annehmen“ steht genau dort, wo sonst „Spielen“ steht')
   assert.equal(await p.evaluate(()=>spOpp('ben').elo),elo,'„Zurück“ ändert nichts')
   await p.locator('[data-rvgo=ben]').click();await p.locator('#cpw [data-rvyes]').click()
   assert.equal(await p.evaluate(()=>spOpp('ben').elo),elo,'Die Zusage allein macht niemanden stärker')
   assert.ok(await p.locator('#cpw [data-pract=play]').evaluate(b=>new Promise(r=>setTimeout(()=>r(b===document.activeElement),50))),'Nach dem Annehmen liegt der Fokus auf dem Start')
   await p.evaluate(()=>{HJ.s.riv.ben.e=43;prPaint('ben');spSeitePaint()});await p.locator('#cpw .pgBack').first().click();assert.ok((await ben.innerText()).includes((elo+43).toLocaleString('de')),'Die Liste nennt die neue Stärke')
   if(out)await p.screenshot({path:path.join(out,'rival-liste-'+width+'-'+theme+'.jpg'),quality:84})
   if(width===390&&theme==='light')await mitgehen(p)
   assert.deepEqual(errors,[])
  }finally{await p.close()}
 }
 console.log('PASS: Rückkehrer fragen auf ihrer Karte, vier Breiten')
}
// Die Elo der Reise-Bots geht mit der eigenen mit (#351): gleich viele Punkte, dieselbe Richtung, zwischen Start-Elo und Obergrenze
async function mitgehen(p){
 await p.evaluate(()=>{HJ.s.riv={};HJ.s.opp={};HJ.s.duel=null;
  window.__spiel=(id,res,geschichte)=>{ls.set('ot-spsave','');spStart(spOpp(id),'w','off');HJ.s.duel=geschichte?{k:'x',bot:id,rv:false}:null;if(geschichte)RV.b=0;PG.over={res};side='w';const vor=rvBonus(id),r=hjEloGame();PG.over=null;HJ.s.duel=null;spBack();return[r.d,rvBonus(id)-vor]}})
 const spiel=(id,res,g)=>p.evaluate(a=>__spiel(...a),[id,res,g]),setz=(id,e,elo)=>p.evaluate(([id,e,elo])=>{HJ.s.opp[id]={w:1,last:1};HJ.s.riv[id]={lv:0,next:Date.now()+9e8,e};if(elo)HJ.s.elo=elo},[id,e,elo])
 let r=await spiel('lotte','1-0');assert.ok(r[0]>0);assert.equal(r[1],0,'Der erste Sieg macht sie noch nicht stärker')
 for(const id of ['lotte','ben','mira','kai','vera','schatten']){
  await setz(id,100);const start=await p.evaluate(id=>CHARS.find(c=>c.id===id).elo,id);assert.equal(await p.evaluate(id=>rvBonus(id),id),100)
  await p.evaluate(e=>{HJ.s.elo=e},start)
  r=await spiel(id,'1-0');assert.ok(r[0]>5&&r[1]===r[0],id+' übt nach deinem Sieg: '+r);r=await spiel(id,'0-1');assert.ok(r[0]<-3&&r[1]===r[0],id+' wird nach deiner Niederlage leichter: '+r)
  r=await spiel(id,'1/2-1/2');assert.equal(r[1],r[0],id+' beim Remis')
  // Eine Partie gegen jemand anderen und eine der Geschichte ändern nichts
  r=await spiel(id,'1-0',true);assert.equal(r[1],0,id+' in der Geschichte')
  await setz(id,2);await p.evaluate(e=>{HJ.s.elo=e},start);await spiel(id,'0-1');assert.equal(await p.evaluate(id=>rvBonus(id),id),0,id+' fällt nicht unter die Start-Elo')
  const hoch=Math.min(600,2400-start);await setz(id,hoch-1);await p.evaluate(e=>{HJ.s.elo=e},start+hoch);await spiel(id,'1-0');assert.equal(await p.evaluate(id=>rvBonus(id),id),hoch,id+' hat eine Obergrenze')}
 await setz('lotte',50);const kai=await p.evaluate(()=>{HJ.s.riv.kai={lv:0,next:Date.now()+9e8,e:50};return rvBonus('kai')});await spiel('lotte','0-1');assert.equal(await p.evaluate(()=>rvBonus('kai')),kai,'Jede Figur hat ihren eigenen Stand')
 // Wer vor 1.95.60 eine Revanche angenommen hat, behält die Stärke als Ausgangspunkt
 await p.evaluate(()=>{HJ.s.opp.ben={w:1,last:1};HJ.s.riv.ben={lv:1,on:1,next:Date.now()+9e8};HJ.s.elo=1100});assert.equal(await p.evaluate(()=>rvBonus('ben')),200);r=await spiel('ben','0-1');assert.equal(await p.evaluate(()=>rvBonus('ben')),200+r[0])
}
