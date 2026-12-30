/* Der Trainer prüft auch beim Ausspielen einer Stellung zu zweit (73n-ausspielen.js) und beim Ansehen einer Eröffnung allein (moAnsehen):
   Am eigenen Gerät steht die Rückmeldung gleich da, am gemeinsamen erst nach der Antwort. Ohne Trainer und in Partien bleibt er still. */
const assert=require('node:assert/strict'),path=require('node:path')
const {seed}=require('./browser-fixture.cjs'),{oeffne}=require('./menueband-browser.cjs')
const FEN='4k3/pp3ppp/8/3q4/8/2N5/PP3PPP/R3K3 w - - 0 1' // Springer schlägt die Dame, alles andere ist schwach
module.exports=async function ausspielen(browser,out){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2,dorf3:3,dorf4:4},pro:true,stgV:1,stg:99,elo:1050,eloN:14}})
 await Promise.all([hier(browser,out),fern(browser,out),ansehen(browser,out,390,'de'),ansehen(browser,out,1280,'ru')])
 console.log('PASS: Beim Ausspielen zu zweit und beim Ansehen prüft der Trainer, am gemeinsamen Gerät erst nach der Antwort')
}
async function seite(browser,out,name,breit,view,lang,f){
 const p=await browser.newPage({viewport:{width:breit,height:844},reducedMotion:'reduce',locale:'de-DE'}),errors=[]
 p.setDefaultTimeout(9000);p.on('pageerror',e=>errors.push(e.stack||e.message))
 try{await oeffne(p,view,lang);await f(p,async n=>{if(out)await p.screenshot({path:path.join(out,`ausspielen-${name}-${n}.jpg`),quality:84})});assert.deepEqual(errors,[])}
 catch(e){if(out)await p.screenshot({path:path.join(out,`ausspielen-fehler-${name}.jpg`)}).catch(()=>{});e.message=name+': '+e.message;throw e}finally{await p.close()}
}
// Die Bewertung kommt hier aus dem Material, damit der Test auf jedem Rechner gleich läuft.
const rechner=p=>p.evaluate(()=>{const W={p:1,n:3,b:3,r:5,q:9,k:0},mat=g=>g.board().flat().reduce((s,x)=>s+(x?(x.color==='w'?1:-1)*W[x.type]:0),0)
 window.__ev=0;evalPos=async fen=>{__ev++;const g=new Chess(fen),c=g.turn()==='w'?1:-1;let best=null,v=-99;for(const m of g.moves({verbose:true})){g.move(m);let r=c*mat(g);const zurueck=Math.max(0,...g.moves({verbose:true}).filter(x=>x.captured).map(x=>W[x.captured]-(x.to===m.to&&W[x.piece]>W[x.captured]?0:0)));r-=zurueck;g.undo();if(r>v){v=r;best=m.from+m.to+(m.promotion||'')}}
  return{cp:best?c*v*100:0,mate:null,best,pv:[best],depth:16,src:'Stockfish'}}})
const zuege=(p,L)=>p.evaluate(L=>L.forEach(u=>zzZug(u)),L),frage=p=>p.evaluate(()=>MO.f&&{c:MO.f.c,t:MO.f.t||'',sagt:MO.f.sagt||'',wahl:MO.f.wahl,gut:MO.f.gut,wen:MO.f.wen,art:MO.f.art})
const ruhe=async p=>{await p.waitForFunction(()=>!AP.an);await p.waitForTimeout(120);await p.waitForFunction(()=>!AP.an)}
const hier=(browser,out)=>seite(browser,out,'hier',390,'zuzweitLernen','de',async(p,bild)=>{
 await rechner(p);await p.evaluate(f=>{HJ.s.ixe=[];CO.on=true;zzStellung('Mila','w',f)},FEN);await ruhe(p)
 // Schwacher Zug: Am gemeinsamen Gerät bleibt es still, bis die Antwort da ist
 await zuege(p,['a2a3']);await ruhe(p);assert.equal(await frage(p),null,'verrät nichts')
 await zuege(p,['d5g2']);await p.waitForFunction(()=>MO.f);let f=await frage(p);assert.equal(f.c,'w');assert.ok(f.sagt.includes('Sxd5'),f.sagt)
 assert.ok(f.wen.includes(await p.evaluate(()=>hjName())),f.wen);assert.equal(await p.locator('#moG .cobub').isVisible(),true);await bild('satz')
 assert.equal(await p.evaluate(()=>$('board').inert),false,'Das Brett bleibt frei')
 await p.locator('#moG [data-moweiter]').click();await ruhe(p);assert.notEqual((await frage(p))?.sagt,f.sagt)
 // Mit dem nächsten Zug ist alles weg
 await p.evaluate(()=>{const m=ZZ.g.moves()[0];const x=new Chess(ZZ.g.fen()).move(m);zzZug(x.from+x.to)});assert.equal(await p.evaluate(()=>MO.f?.c==='w'),false)
 // Vorher fragen: gleiche Art Fehler, eigener Zug, eine richtige und eine nachweislich schwächere Antwort
 await p.evaluate(f=>{zzStellung('Mila','w',f)},FEN);await ruhe(p);await p.evaluate(()=>{AP.P.w.merk='beute';AP.P.w.letzt=-9})
 const F=await p.evaluate(f=>apWahl(f,'w','beute'),FEN);assert.equal(F.wahl.length,2);assert.equal(F.wahl[F.gut],'Sxd5');assert.ok(!/[{}]|undefined/.test(F.t+F.nein))
 // Am Ende steht der Durchgang im Index, nur die eigenen Züge
 await p.evaluate(()=>{HJ.s.ixe=[]});await zuege(p,['a2a3','d5g2']);await ruhe(p);await p.evaluate(()=>zzEnde('','')); await p.waitForFunction(()=>HJ.s.ixe.length)
 const e=await p.evaluate(()=>HJ.s.ixe);assert.equal(e.length,1);assert.deepEqual([e[0].q,e[0].ok,e[0].ms,e[0].mg],['zweit',0,1,undefined])
 await p.evaluate(()=>zzWeg());await p.waitForTimeout(150);assert.equal(await p.evaluate(()=>HJ.s.ixe.length),1,'zählt einmal')
 // Ohne Trainer und in einer richtigen Partie rechnet und spricht niemand
 for(const los of ["CO.on=false;zzStellung('Mila','w','"+FEN+"')","CO.on=true;zzStart('Mila','w','off')"]){
  // Die Übung davor wird beim Verlassen noch zu Ende gezählt. Erst danach beginnt das Neue.
  await p.evaluate(()=>zzWeg());await p.waitForTimeout(200);
  await p.evaluate(l=>{eval(l);__ev=0;const z=[0,1,2,3];for(const i of z){const m=ZZ.g.moves({verbose:true})[0];zzZug(m.from+m.to)}},los);await ruhe(p)
  assert.deepEqual(await p.evaluate(()=>[__ev,!!MO.f,moArt()]),[0,false,''],los)}
})
// Am eigenen Gerät: gleich nach dem Zug, und nur zu den eigenen
const fern=(browser,out)=>seite(browser,out,'fern',1280,'zuzweitLernen','de',async(p,bild)=>{
 await rechner(p);await p.evaluate(f=>{CO.on=true;zfTakt=()=>{};zfSenden=()=>{};HJ.s.ixe=[]
  zzAuf({fen:f,n:'Bea',ich:'w',tc:'off',g:(()=>{const g=new Chess();g.load(f);return g})(),t:{w:0,b:0},uhr:[],fern:{id:7,run:1,rev:1,d:{id:7,with:{name:'Bea'},line:'fen|',moves:[]},schlange:[]}})},FEN)
 await ruhe(p);await zuege(p,['a2a3']);await p.waitForFunction(()=>MO.f);const f=await frage(p);assert.equal(f.c,'w');assert.equal(f.wen,'');assert.ok(f.sagt.includes('Sxd5'),f.sagt);await bild('satz')
 // Der Zug der anderen Person ist schwach: Davon steht hier nichts
 await p.evaluate(()=>{MO.f=null;mvUci(ZZ.g,'d5d2');draw()});await ruhe(p);assert.notEqual((await frage(p))?.c,'b')
 // Derselbe Durchgang neu geladen: kein zweiter Eintrag
 await p.evaluate(()=>zzAuf({fen:ZZ.fen,n:'Bea',ich:'w',tc:'off',g:ZZ.g,t:{w:0,b:0},uhr:[],fern:{...ZZ.fern}}));await p.waitForTimeout(150);assert.equal(await p.evaluate(()=>HJ.s.ixe.length),0)
 await p.evaluate(()=>zfZu());await p.waitForFunction(()=>HJ.s.ixe.length===1);assert.equal(await p.evaluate(()=>HJ.s.ixe[0].ms),1)
})
const ansehen=(browser,out,breit,lang)=>seite(browser,out,'ansehen-'+lang,breit,'erklaert',lang,async(p,bild)=>{
 await p.evaluate(()=>{CO.on=true;HJ.s.ixe=[];ply=0;draw()});assert.equal(await p.evaluate(()=>mode),'learn')
 const r=await p.evaluate(()=>{const o=[];for(let i=0;i<olLimit()-1;i++){navGo(1);if(MO.f)o.push(ply)}return{o,n:olLimit()}})
 assert.ok(r.o.length>=1,'fragt nie: '+JSON.stringify(r));assert.ok(r.o.every((x,i)=>x>=3&&(!i||x-r.o[i-1]>=3)),JSON.stringify(r.o))
 await p.evaluate(n=>{MO.id=null;MO.f=null;ply=0;draw();for(let i=0;i<n;i++)navGo(1)},r.o[0]);assert.equal(await p.evaluate(()=>moArt()),'u');assert.equal(await p.evaluate(()=>getComputedStyle($('ov')).visibility),'hidden','Pfeile verraten nichts');assert.equal(await p.locator('#moG .cobub').isVisible(),true)
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);await bild('frage')
 const gut=await p.evaluate(()=>MO.f.gut);await p.locator(`#moG [data-mof="${gut}"]`).click();assert.deepEqual(await p.evaluate(()=>HJ.s.ixe.map(e=>[e.q,e.ok])),[['frage',1]]);await bild('antwort')
 assert.equal(await p.evaluate(()=>getComputedStyle($('ov')).visibility),'visible');assert.equal(await p.locator('#moG button').count(),0,'Weiter gibt es schon am Brett')
 await p.evaluate(()=>navGo(1));assert.equal(await p.evaluate(()=>moArt()),'')
 // Springen und „ohne Trainer“: keine Frage
 assert.deepEqual(await p.evaluate(()=>{navGo('f');MO.letzt=0;navGo('l');const a=!!MO.f;CO.on=false;MO.id=null;navGo('f');let b=false;for(let i=0;i<olLimit();i++){navGo(1);b||=!!MO.f}CO.on=true;return[a,b]}),[false,false])
})
