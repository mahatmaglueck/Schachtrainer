/* Alle Minispiele auf dem elektronischen Brett (71j-brettuebung.js): Der Zug vom Brett zählt, der Zug der anderen Figur leuchtet,
   und was es auf einem echten Brett nicht gibt, leuchtet auch: Naschereien, Fahnen, Ziele. */
const assert=require('node:assert/strict'),path=require('node:path')
const {seed}=require('./browser-fixture.cjs'),{fake}=require('./brettgeraet-browser.cjs'),{oeffne}=require('./menueband-browser.cjs'),{brett}=require('./brettuebung-browser.cjs')
// Diese vier zeigen beim Start etwas mit Lichtern, was sonst nur auf dem Bildschirm steht
const LEUCHTET=['kuchen','mauer','platz','reise','wache','huegel']
module.exports=async function brettminispiel(browser,out){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2,dorf3:3,dorf4:4,bru1:5,bru2:6},pro:true,stgV:1,stg:99,elo:1050,eloN:14}})
 const fehler=[],alle=new Set()
 await Promise.all([0,1,2].map(async k=>{
  const p=await browser.newPage({viewport:{width:[390,1280,768][k],height:900},reducedMotion:'reduce',locale:'de-DE'}),errors=[]
  p.setDefaultTimeout(5000);p.on('pageerror',e=>errors.push(e.stack||e.message))
  try{
   await p.addInitScript(fake);await oeffne(p,'minispiel','de');await brett(p)
   const ids=await p.evaluate(()=>Object.keys(MG))
   for(let i=k;i<ids.length;i+=3){alle.add(ids[i]);await spiel(p,ids[i],out).catch(e=>fehler.push(ids[i]+': '+String(e.message).split('\n')[0]))}
   if(errors.length)fehler.push(errors[0])
  }finally{await p.close()}}))
 assert.deepEqual(fehler,[]);assert.ok(alle.size>=24,'alle Minispiele')
 console.log('PASS: '+alle.size+' Minispiele auf dem elektronischen Brett')
}
async function spiel(p,id,out){
 const w=(f,a,was)=>p.waitForFunction(f,a).catch(()=>{throw Error(was)})
 await p.evaluate(id=>{for(let i=0;i<64;i++)FB.set(i,0);FB.push();mgStart(id);if(id==='wuerfel'){MGS.die='p';draw()}},id)
 await w(()=>ebSpiel()?.uebung,null,'keine Übung am Brett')
 await p.evaluate(()=>B.stell(MGS.g.fen()));await w(()=>EB.stand&&EB.da,null,'Aufbau wird nicht erkannt')
 if(LEUCHTET.includes(id))await w(()=>B.lichter(),null,'nichts leuchtet')
 if(out)await p.screenshot({path:path.join(out,'brettminispiel-'+id+'.jpg'),quality:84})
 // Aufstellen: irgendeine Figur auf ein freies Feld. Ziehen: der erste erlaubte Zug
 const stellt=await p.evaluate(id=>!!KN[id]?.tap,id)
 if(stellt){
  const f=await p.evaluate(()=>{const f=naKey(MGS.g.free[0]);B.setz(f,'P');FB.push();return f})
  await w(()=>MGS.g.na.men.length+MGS.g.na.asked.size===1,null,'Hinstellen zählt nicht')
  if(id!=='suche'){await p.evaluate(f=>{B.setz(f,'.');FB.push()},f);await w(()=>!MGS.g.na.men.length,null,'Wegnehmen zählt nicht')}
  return
 }
 await p.evaluate(()=>{const S=ebSpiel(),z=S.zuege()[0];window.__v=MGS.mine;B.setz(z.m.from,'.');FB.push();setTimeout(()=>B.stell(z.fen),150)})
 await w(()=>MGS.mine===__v+1,null,'Zug kommt nicht an')
 // Die andere Figur antwortet, ihr Zug leuchtet, bis er nachgestellt ist
 const solo=await p.evaluate(()=>!!MGS.g.na?.solo)
 if(solo)return
 await w(()=>MGS.res||(MGS.g.turn()==='w'&&!MGS.busy),null,'keine Antwort')
 if(await p.evaluate(()=>!!MGS.res))return
 // Beim Würfelschach kann die andere Seite aussetzen, dann gibt es nichts nachzustellen
 if(await p.evaluate(()=>MGS.g.history({verbose:true}).at(-1)?.color!=='b')){assert.equal(id,'wuerfel','Nur dort wird ausgesetzt');await w(()=>EB.da&&!B.text(),null,'Aussetzen');return}
 await w(()=>{const m=MGS.g.history({verbose:true}).at(-1),L=B.lichter();return L.includes(m.from)&&L.includes(m.to)},null,'Antwort leuchtet nicht')
 await p.evaluate(()=>B.stell(MGS.g.fen()));await w(()=>EB.da&&!B.text(),null,'Antwort nachgestellt')
}
