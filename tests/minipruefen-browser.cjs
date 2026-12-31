/* Der Trainer prüft in den Minispielen (43f-minipruefen.js): Nach einem schwachen Zug sagt er, was besser war, beim nächsten Mal
   fragt er vorher. In allen 24 Spielen gibt es mindestens eine Frage, sie hat genau eine richtige Antwort, und alles zählt im Index. */
const assert=require('node:assert/strict'),path=require('node:path')
const {seed}=require('./browser-fixture.cjs'),{oeffne}=require('./menueband-browser.cjs')
module.exports=async function minipruefen(browser,out){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2,dorf3:3,dorf4:4,bru1:5,bru2:6},pro:true,stgV:1,stg:99,elo:1050,eloN:14}})
 const fehler=[],alle=new Set()
 await Promise.all([0,1,2].map(async k=>{
  const p=await browser.newPage({viewport:{width:[390,1280,768][k],height:900},reducedMotion:'reduce',locale:'de-DE'}),errors=[]
  p.setDefaultTimeout(8000);p.on('pageerror',e=>errors.push(e.stack||e.message))
  try{
   await oeffne(p,'minispiel','de')
   // Im echten Spiel wartet er eine halbe Sekunde, ob weitergetippt wird. Für den Test geht es schneller.
   assert.equal(await p.evaluate(()=>{const r=MP.ruhe;MP.ruhe=60;return r}),500)
   const ids=await p.evaluate(()=>Object.keys(MG))
   for(let i=k;i<ids.length;i+=3){alle.add(ids[i]);await frage(p,ids[i],out).catch(e=>fehler.push(ids[i]+': '+String(e.message).split('\n')[0]))}
   if(k===0)await schwach(p,out).catch(e=>fehler.push('schwacher Zug: '+String(e.message).split('\n')[0]))
   if(k===1)await still(p).catch(e=>fehler.push('Ruhe: '+String(e.message).split('\n')[0]))
   if(errors.length)fehler.push(errors[0])
  }finally{await p.close()}}))
 assert.deepEqual(fehler,[]);assert.ok(alle.size>=24,'alle Minispiele')
 console.log('PASS: In '+alle.size+' Minispielen prüft der Trainer und geht auf die Antwort ein')
}
/* Spielt mit zufälligen Zügen, bis die erste Frage kommt. Manche Aufstellung gibt keine her, dann beginnt das Spiel neu. */
async function frage(p,id,out){
 const r=await p.evaluate(async id=>{
  const warte=ms=>new Promise(r=>setTimeout(r,ms))
  delete mgState(id).mp
  // „Schaf und Wolf“ gibt nur in etwa jedem vierten Zufallsspiel eine Frage her. Zwölf Versuche gingen etwa einmal in 27 Läufen leer aus.
  for(let v=0;v<40;v++){
   mgStart(id)
   for(let n=0;n<14&&!MGS.res;n++){
    for(let t=0;t<60&&!mgMyTurn()&&!MGS.res;t++)await warte(50)
    if(id==='wuerfel'&&!MGS.die&&mgMyTurn()){mgRoll();if(!MGS.die)continue}
    await warte(MP.ruhe+50)
    if(MO.f)return{v,n,mine:MGS.mine,t:MO.f.t,wahl:MO.f.wahl,gut:MO.f.gut,blase:document.querySelector('#moG .cobub')?.getClientRects().length||0,knoepfe:document.querySelectorAll('#moG [data-mof]').length}
    if(!mgMyTurn())continue
    if(KN[id]?.tap){const L=MGS.g.free.filter(q=>!MGS.g.na.asked.has(q)&&!MGS.g.na.men.some(m=>m.q===q));const zu=id==='reise'?mgMoves(id,MGS.g).map(m=>naSq(m.to)):L;if(!zu.length)break;knTap(naKey(zu[Math.floor(Math.random()*zu.length)]))}
    else{const L=mgMoves(id,MGS.g,MGS.die);if(!L.length)break;mgPlay(L[Math.floor(Math.random()*L.length)])}
   }
  }
  return null
 },id)
 assert.ok(r,'keine Frage')
 assert.ok(r.blase&&r.knoepfe===r.wahl.length,'Frage ist nicht zu sehen')
 assert.ok(r.wahl.length>=2&&new Set(r.wahl).size===r.wahl.length,'doppelte Antworten: '+r.wahl.join())
 assert.ok(!/[{}]|undefined|null/.test(r.t+r.wahl.join()),'Lücke im Text: '+r.t)
 if(out)await p.screenshot({path:path.join(out,'minipruefen-'+id+'.jpg'),quality:84})
 // Falsch geantwortet: Er sagt, was stimmt, und merkt sich die Art
 const falsch=(r.gut+1)%r.wahl.length
 await p.click(`#moG [data-mof="${falsch}"]`)
 const a=await p.evaluate(id=>({s:MO.f?.sagt,mp:mgState(id).mp,art:MO.f?.art,f:MP.fragen,r:MP.richtig,zug:mgMyTurn(),kn:document.querySelectorAll('#moG [data-mof]').length}),id)
 assert.ok(a.s&&!/[{}]|undefined|null/.test(a.s),'keine Antwort: '+a.s);assert.equal(a.mp,a.art);assert.equal(a.f,1);assert.equal(a.r,0);assert.equal(a.kn,0)
 assert.ok(a.zug,'Das Brett bleibt frei')
}
/* Bauernduell: Ein klar schwächerer Zug bekommt einen Satz und bleibt gemerkt. Danach fragt er vor dem ersten Zug. Richtig: vergessen. */
async function schwach(p,out){
 const zug=await p.evaluate(()=>{
  HJ.s.ixe=[];delete mgState('turm').mp
  for(let v=0;v<200;v++){
   mgStart('turm');const L=mpVor(MGS).L;if(!L)continue
   const x=L.find(x=>L[0].v-x.v>=mpAb()&&mpSchlag(MGS.g,x.m));if(!x||mpSchlag(MGS.g,L[0].m))continue
   mgPlay(x.m);return{co:MGS.co,hit:x.m.to,mp:mgState('turm').mp,s:MP.schwach,best:mpWeg(L[0].m)}
  }
  return null
 })
 assert.ok(zug,'keine passende Aufstellung');assert.equal(zug.mp,'haengt');assert.equal(zug.s,1)
 assert.ok(zug.co.includes(zug.hit)&&zug.co.includes(zug.best),'Er sagt, was besser war: '+zug.co)
 if(out)await p.screenshot({path:path.join(out,'minipruefen-schwach.jpg'),quality:84})
 const e=await p.evaluate(()=>{mgStart('turm');return HJ.s.ixe.at(-1)})
 assert.equal(e.q,'mini');assert.equal(e.id,'turm');assert.equal(e.ms,1);assert.equal(e.c,'miss');assert.equal(e.ok,0)
 const f=await p.evaluate(async()=>{
  for(let v=0;v<80;v++){mgState('turm').mp='haengt';mgStart('turm');await new Promise(r=>setTimeout(r,MP.ruhe+50));if(MO.f?.art==='haengt')return{mine:MGS.mine,gut:MO.f.gut}}
  return null})
 assert.ok(f,'fragt nicht vorher');assert.equal(f.mine,0)
 await p.click(`#moG [data-mof="${f.gut}"]`)
 assert.deepEqual(await p.evaluate(()=>[mgState('turm').mp,MP.richtig]),[undefined,1])
}
/* Höchstens zwei Fragen je Spiel, und wer schon eine Figur gewählt hat, wird nicht unterbrochen. Verlassen räumt die Frage weg. */
async function still(p){
 const r=await p.evaluate(async()=>{
  const warte=ms=>new Promise(r=>setTimeout(r,ms))
  for(let v=0;v<40;v++){mgState('kuchen').mp='umweg';mgStart('kuchen');await warte(MP.ruhe+50);if(MO.f)break}
  const da=!!MO.f;MP.fragen=2;MO.f=null;MP.aus='';MP.letzt=-9;moMalen();await warte(MP.ruhe+50);const zwei=!!MO.f
  MP.fragen=0;MP.aus='';moMalen();await warte(MP.ruhe+50);const wieder=!!MO.f
  mgQuit();await warte(200);return{da,zwei,wieder,weg:!document.querySelector('#moG [data-mof]')?.getClientRects().length}
 })
 assert.deepEqual(r,{da:true,zwei:false,wieder:true,weg:true})
}
