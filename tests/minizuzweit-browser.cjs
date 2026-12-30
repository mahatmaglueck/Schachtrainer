/* Minispiele zu zweit (73o-minizuzweit.js): Alle 16 Spiele gegen eine Figur gehen an einem Gerät bis zum Ende. Beide ziehen mit echten
   Klicks oder am elektronischen Brett, nichts zählt mit, der Trainer bleibt still, und zurück geht es in das Spiel gegen die Figur. */
const assert=require('node:assert/strict'),path=require('node:path')
const {seed}=require('./browser-fixture.cjs'),{fake}=require('./brettgeraet-browser.cjs'),{oeffne}=require('./menueband-browser.cjs'),{brett}=require('./brettuebung-browser.cjs')
// An zwei Geräten: minifern-browser.cjs
module.exports=async function minizuzweit(browser,out){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2,dorf3:3,dorf4:4,bru1:5,bru2:6},pro:true,stgV:1,stg:99,elo:1050,eloN:14}})
 await Promise.all([[390,'light','de',0],[1280,'dark','de',1],[320,'light','ru',2],[390,'light','ja',3]].map(r=>alle(browser,out,...r)))
 await Promise.all([hand(browser,out),amBrett(browser,out)])
 console.log('PASS: Alle Minispiele gegen eine Figur gehen auch zu zweit, an einem Gerät und am elektronischen Brett')
}
async function seite(browser,o,name,f){
 const {width=390,colorScheme='light',lang='de',out}=o,p=await browser.newPage({viewport:{width,height:844},colorScheme,reducedMotion:'reduce',locale:'de-DE'}),errors=[]
 p.setDefaultTimeout(8000);p.on('pageerror',e=>errors.push(e.stack||e.message))
 try{await p.addInitScript(fake);await oeffne(p,'minispiel',lang);await f(p,async n=>{if(out)await p.screenshot({path:path.join(out,`minizuzweit-${n}-${lang}-${width}.jpg`),quality:84})});assert.deepEqual(errors,[])}
 catch(e){if(out)await p.screenshot({path:path.join(out,`minizuzweit-fehler-${name}.jpg`)}).catch(()=>{});e.message=name+': '+e.message+' '+errors.join('\n');throw e}finally{await p.close()}
}
// Jedes Spiel zufällig bis zum Ende: Beide Farben sind dran, solange es Züge gibt, und Stand, Regel und Ergebnis nennen beide Namen.
const alle=(browser,out,width,colorScheme,lang,k)=>seite(browser,{width,colorScheme,lang,out},'alle-'+lang+width,async(p,bild)=>{
 const ids=await p.evaluate(()=>Object.keys(MG).filter(id=>!MG[id].na?.solo));assert.equal(ids.length,16)
 for(const [i,id] of ids.entries()){
  const a=await p.evaluate(id=>{mgStart(id);const z=ggZiel();mzStart(' Mila ');return{z,n:MGS.zwei.b,co:MGS.co,say:MGS.say,ich:hjName(),card:$('otext').innerText,ziel:ggZiel(),wide:document.documentElement.scrollWidth<=innerWidth}},id)
  assert.equal(a.z?.art,'mini',id);assert.equal(a.n,'Mila');assert.equal(a.say,'');assert.equal(a.ziel,null,'Zu zweit sitzt schon jemand da')
  assert.ok(!/[{}]|undefined|mz\./.test(a.co+a.card),id+': '+a.card);assert.ok(a.co.startsWith(await p.evaluate(n=>T('mz.an',{n}),a.ich)),a.co);assert.equal(a.wide,true,id+' ist zu breit');if(i%4===k)await bild(id)
  const e=await p.evaluate(()=>{const vor=JSON.stringify([HJ.s.mg||{},HJ.s.xp,HJ.s.ixe||[]]),dran={w:0,b:0};let n=0,texte='';const co=MGS.co
   while(!MGS.res&&n++<4000){
    if(!mgMyTurn())return{fehler:'niemand ist dran nach '+n}
    if(MGS.id==='wuerfel'&&!MGS.die){MGS.die=mgMoves(MGS.id,MGS.g,(window.__d=MG_DICE[n*7%6])).length?__d:'';if(!MGS.die){const c=MGS.g.turn();mzAus();if(MGS.g.turn()===c||MGS.busy)return{fehler:'Aussetzen'};continue}}
    const L=mgMoves(MGS.id,MGS.g,MGS.die);if(!L.length)return{fehler:'kein Zug, aber kein Ende'}
    dran[MGS.g.turn()]++;mgPlay(L.find(m=>m.promotion)||L[Math.floor(Math.random()*L.length)]);if(MO.f)return{fehler:'Der Trainer fragt dazwischen'}
    if(!MGS.res&&MGS.co!==co)return{fehler:'Der Trainer redet dazwischen: '+MGS.co};if(n%40===1)texte+=$('otext').innerText}
   return{res:MGS.res,dran,n,texte:texte+$('otext').innerText,co:MGS.co,name:MGS.res==='d'?T('mt.draw'):T('zz.sieg',{n:mzName(MGS.res)}),gleich:vor===JSON.stringify([HJ.s.mg||{},HJ.s.xp,HJ.s.ixe||[]]),sterne:/★/.test($('otext').innerText)}})
  assert.equal(e.fehler,undefined,id+': '+e.fehler);assert.ok(['w','b','d'].includes(e.res),id);assert.ok(e.dran.w&&e.dran.b,id);assert.ok(e.co.startsWith(e.name),e.co);assert.ok(!/[{}]|undefined|NaN/.test(e.texte),id+': '+e.texte)
  assert.equal(e.gleich,true,id+' zählt mit');assert.equal(e.sterne,false);if(i%4===k)await bild(id+'-ende')
  // Noch einmal tauscht die Seiten, mittendrin neu anfangen nicht
  const s=await p.evaluate(()=>{const z=()=>[MGS.zwei.w,MGS.zwei.b,!!MGS.res,MGS.mine];const a=z();$('prepa').click();const b=z();$('prepa').click();return[a,b,MGS.id==='wuerfel'?b:z()]})
  assert.deepEqual(s[1],[s[0][1],s[0][0],false,0],id);assert.deepEqual(s[2],s[1],id)
 }})
// Der ganze Weg von Hand: Menü, Name, Züge beider Farben mit der Maus, Zurück ins angefangene Spiel
const hand=(browser,out)=>seite(browser,{out},'hand',async(p,bild)=>{
 const T=(k,o)=>p.evaluate(([k,o])=>window.eval('T')(k,o),[k,o]),KL='#krMenue '
 const tipp=async f=>{const [x,y]=await p.evaluate(f=>{const o=document.querySelector('#board cg-board').getBoundingClientRect();return[o.left+('abcdefgh'.indexOf(f[0])+.5)*o.width/8,o.top+(8.5-f[1])*o.height/8]},f);await p.mouse.click(x,y);await p.waitForTimeout(40)}
 const zug=async(a,b)=>{const n=await p.evaluate(()=>MGS.g.history().length);await tipp(a);await tipp(b);await p.waitForFunction(n=>MGS.g.history().length===n+1,n)}
 await zug('e2','e4');await p.waitForFunction(()=>mgMyTurn()&&MGS.g.history().length===2);const vor=await p.evaluate(()=>[MGS.g.fen(),MGS.opp,MGS.mine])
 await p.locator('#spKreise [data-krmehr]').click();await p.locator(KL+'[data-km]',{hasText:await T('gg.t')}).click();await p.locator(KL+'[data-gg=name]').click();await p.evaluate(()=>{window.__netz=0;const a=api;api=(...x)=>(__netz+=/players/.test(x[0]),a(...x))})
 await p.fill('#ggN','Mila');await p.waitForTimeout(400);assert.equal(await p.evaluate(()=>__netz),1,'An zwei Geräten geht es auch: Nach dem Namen wird gesucht');await bild('name');await p.locator(KL+'[data-gg=hier]').click()
 await p.waitForFunction(()=>MGS.zwei);await p.waitForTimeout(150);assert.equal(await p.locator('#otext .obub').count(),0,'Keine Figur redet mit');await bild('start')
 const ort=()=>p.evaluate(()=>{const r=$('board').getBoundingClientRect();return[Math.round(r.top+scrollY),Math.round(r.width)]}),o=await ort()
 await zug('e2','e4');assert.ok((await p.locator('#otext').innerText()).includes(await T('mt.theirturn',{n:'Mila'})));await zug('d7','d5');await zug('e4','d5');assert.deepEqual(await ort(),o,'Das Brett bleibt stehen')
 assert.deepEqual(await p.evaluate(()=>MGS.g.history()),['e4','d5','exd5']);await p.waitForTimeout(700);assert.equal(await p.evaluate(()=>MGS.g.history().length),3,'Keine Figur zieht mit')
 await p.locator('#trainingBack').click();await p.waitForFunction(()=>!MGS.zwei);assert.equal(await p.evaluate(()=>mode),'mini');assert.deepEqual(await p.evaluate(()=>[MGS.g.fen(),MGS.opp,MGS.mine]),vor,'Zurück im Spiel gegen die Figur')
 await zug('d2','d4');await p.waitForFunction(()=>mgMyTurn()&&MGS.g.history().length===4)
 // Wer ein Spiel neu öffnet, spielt wieder allein. Würfeln und Aussetzen gehen für beide.
 await p.evaluate(()=>{mzStart('Mila');mgStart('wuerfel')});assert.equal(await p.evaluate(()=>MGS.zwei),null)
 await p.evaluate(()=>{mzStart('Mila');window.__r=Math.random;Math.random=()=>4.5/6});const T0=await T('mt.theirturn',{n:await p.evaluate(()=>hjName())});await p.locator('#prepa').click();assert.equal(await p.evaluate(()=>MGS.die),'q');await p.waitForFunction(()=>MGS.g.turn()==='b'&&!MGS.busy&&!MGS.die);const aus=await p.evaluate(()=>[document.querySelector('#otext .obst').textContent,hjName()]);assert.ok(aus[0].startsWith(aus[1])&&aus[0]!==T0,'Wer aussetzt, steht mit Namen da: '+aus[0])
 await p.evaluate(()=>{Math.random=()=>.5/6});await p.locator('#prepa').click();assert.equal(await p.evaluate(()=>MGS.die),'p');await zug('e7','e5').catch(async()=>{throw Error('Schwarz kann nicht ziehen')});assert.equal(await p.evaluate(()=>MGS.g.turn()),'w');assert.equal(await p.locator('#otext .obst').textContent(),T0,'Veraltetes geht mit dem Zug');assert.equal(await p.locator('#otext .cobub').count(),1,'Der Trainer sagt nur die Regel');await p.evaluate(()=>{Math.random=()=>4.5/6;mzNeu({...MGS.zwei});mgRoll()});await p.waitForFunction(()=>MGS.g.turn()==='b');await bild('wuerfel')
})
// Am elektronischen Brett ziehen beide, niemand muss einen Zug nachstellen
const amBrett=(browser,out)=>seite(browser,{out},'brett',async(p,bild)=>{
 await brett(p);for(const id of ['bauern','meins','schafe']){
  await p.evaluate(id=>{for(let i=0;i<64;i++)FB.set(i,0);FB.push();mgStart(id);mzStart('Mila')},id);await p.waitForFunction(()=>ebSpiel()?.uebung);await p.evaluate(()=>B.stell(MGS.g.fen()));await p.waitForFunction(()=>EB.stand&&EB.da)
  for(let i=0;i<4;i++){if(await p.evaluate(()=>!!MGS.res))break;await p.evaluate(()=>{const z=ebSpiel().zuege()[0];window.__n=MGS.g.history().length;B.setz(z.m.from,'.');FB.push();setTimeout(()=>B.stell(z.fen),150)});await p.waitForFunction(()=>MGS.g.history().length===__n+1).catch(()=>{throw Error(id+': Zug '+(i+1)+' kommt nicht an')});await p.waitForFunction(()=>MGS.res||(EB.da&&!B.text()))}
 }await bild('brett')})
