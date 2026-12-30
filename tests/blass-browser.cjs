/* In einer Variante werden Brett und Figuren blass (#260): „Deine Fehler“, Taktik und Partieanalyse, hell und dunkel, alle drei Figurensätze.
   In der Partie ist alles kräftig. Das Brett bleibt auf den Pixel stehen, Pfeil und letzter Zug bleiben kräftig, und die Figuren sind klar zu erkennen. */
const assert=require('node:assert/strict'),path=require('node:path')
const {tippe,server,seed}=require('./browser-fixture.cjs')
const FEHLER={fen:'rn2k1r1/pp2ppb1/2p1bn1p/4B1p1/3N1P2/2QP2P1/qPP4P/2K1RB1R b - - 0 15',pre:'f6g4',best:'e5g7',mine:'h2h3',reply:'g4e5',line:'e5g7 g8g7 d4e6 f7e6 c3g7 b8d7 g7g6 e8d8',t:'other',loss:30,opp:'Lotte',at:1.79e9,game:7,ply:30,ok:1}
module.exports=async function blass(browser,out){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2},pro:1,stgV:1,stg:99,elo:1000,eloN:14}})
 await Promise.all([[390,844,'light','reduce'],[1280,900,'dark','no-preference'],[320,640,'dark','reduce']].map(a=>einer(browser,out,...a)))
 console.log('PASS: Blasses Brett in einer Variante, kräftig in der Partie, nichts verschiebt sich, hell und dunkel, drei Figurensätze')
}
async function einer(browser,out,width,height,farbe,ruhe){
 const at=` bei ${width} ${farbe}`,p=await browser.newPage({viewport:{width,height},reducedMotion:ruhe,colorScheme:farbe,locale:'de-DE'}),errors=[]
 p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.stack||e.message))
 await p.route('**/api/mistakes**',r=>{const u=new URL(r.request().url());return r.fulfill({json:u.pathname.endsWith('/check')?{ok:true}:u.searchParams.get('type')==='other'?[FEHLER]:[]})})
 await p.addInitScript(()=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:'de',view:'heute',fx:'aus',sound:'0',coach:'gustav','coach-on':'1'}))localStorage.setItem('ot-'+k,v)})
 const bild=n=>out&&p.screenshot({path:path.join(out,`blass-${n}-${width}-${farbe}.jpg`),type:'jpeg',quality:86})
 // Was am Brett zu sehen ist: Schleier über den Feldern, Deckkraft der Figuren und der Markierung, Lage auf den Pixel
 const sieht=b=>p.evaluate(b=>{scrollTo(0,0);const e=document.querySelector(b+' cg-board'),r=e.getBoundingClientRect(),d=x=>x&&+getComputedStyle(x).opacity;return{schleier:+getComputedStyle(e,'::before').opacity,figur:d(e.querySelector('piece')),zug:d(e.querySelector('square.last-move')),lage:[r.x+scrollX,r.y+scrollY,r.width,r.height]}},b)
 let lage
 const ist=async(b,soll,was)=>{await p.waitForFunction(([b,s])=>{const e=document.querySelector(b+' cg-board'),x=+getComputedStyle(e,'::before').opacity,f=+getComputedStyle(e.querySelector('piece')).opacity;return document.querySelector(b).classList.contains('blass')===s&&(s?x>.3&&f<.9&&!e.getAnimations({subtree:true}).length:x===0&&f===1)},[b,soll],{timeout:4000}).catch(()=>{})
  const x=await sieht(b);assert.equal(x.schleier>.3&&x.figur<.9,soll,was+at+' '+JSON.stringify(x));if(!soll)assert.deepEqual([x.schleier,x.figur],[0,1],was+at);if(x.zug!==null&&x.zug!==undefined)assert.equal(x.zug,1,'Der letzte Zug bleibt kräftig, '+was+at);lage??=x.lage;assert.deepEqual(x.lage,lage,'Das Brett bleibt stehen, '+was+at)}
 // Jede Figur hebt sich vom eigenen Feld ab, gemessen am Bild
 const klar=async(b,was)=>{const r=await p.locator(b+' cg-board').boundingBox(),png=(await p.screenshot({clip:r})).toString('base64')
  const k=await p.evaluate(async([png,b])=>{const im=new Image;im.src='data:image/png;base64,'+png;await im.decode();const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d');x.drawImage(im,0,0);const n=im.width/8,e=document.querySelector(b+' cg-board'),R=e.getBoundingClientRect(),hell=(r,g,b)=>{[r,g,b]=[r,g,b].map(v=>(v/=255)<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*r+.7152*g+.0722*b}
   return[...e.querySelectorAll('piece')].filter(f=>!f.classList.contains('ghost')).map(f=>{const q=f.getBoundingClientRect(),sx=Math.round((q.x-R.x)/R.width*8),sy=Math.round((q.y-R.y)/R.height*8),d=x.getImageData(sx*n+2,sy*n+2,n-4,n-4).data,g=hell(d[0],d[1],d[2]);let max=0;const L=[];for(let i=0;i<d.length;i+=16){const h=hell(d[i],d[i+1],d[i+2]);L.push((Math.max(h,g)+.05)/(Math.min(h,g)+.05))}L.sort((a,b)=>b-a);return[f.className,L[Math.floor(L.length*.05)]]}).sort((a,b)=>a[1]-b[1])[0]},[png,b])
  assert.ok(k[1]>=2,`${was}: ${k[0]} ist zu schwach, ${k[1].toFixed(2)}`+at)}
 const zu=(wo,ln,i)=>tippe(p.locator(`${wo} [data-ln="${ln}"][data-sk="${i}"]`))
 try{
  await p.goto('http://127.0.0.1:'+server.address().port+'/frame');await p.waitForFunction(()=>MEHR.da&&HJ.synced)
  // 1 · „Deine Fehler“: Beim Lösen und mit der richtigen Antwort bleibt alles kräftig.
  await p.evaluate(()=>{MISTS.by=null;goTab('train');tvGo('mist:other')});await p.waitForFunction(()=>TC.own&&TC.state==='try'&&!TC.busy);await ist('#board',false,'Aufgabe');await p.evaluate(()=>{const u=TC.sol[1];tacTap(u.slice(0,2));tacTap(u.slice(2,4))});await p.waitForFunction(()=>TC.state==='solved'&&!TC.busy);await ist('#board',false,'gerade gelöst')
  // Blättern: Die Partie ist kräftig, der bessere Zug blass, der gemeinsame Anfang gehört zur Partie.
  for(const [ln,i,b] of [['weg',3,true],['spiel',2,false],['weg',2,true],['spiel',1,false],['spiel',3,false],['weg',5,true]]){await zu('#otext',ln,i);await ist('#board',b,ln+' '+i)}await bild('fehler')
  const satz=['geschnitzt','klar','bauernhain'];for(const s of satz){await p.evaluate(s=>{document.documentElement.dataset.pieces=s;draw()},s);await p.waitForTimeout(60);await klar('#board','Figuren '+s)}await p.evaluate(()=>{document.documentElement.dataset.pieces=lookId()})
  // Ein eigener Versuch und die nächste Aufgabe
  await p.evaluate(()=>{window.echt=evalPos;evalPos=async()=>({src:'Stockfish',cp:300,mate:null,best:'d4e6',pv:[]});probeAuf();tacTap('h6');tacTap('h5')});await p.waitForFunction(()=>TC.probe?.us.length===3&&!TC.probe.busy);await ist('#board',true,'eigener Versuch');await p.evaluate(()=>{probeZu();evalPos=echt});await zu('#otext','spiel',1);await ist('#board',false,'zurück in der Partie')
  await p.evaluate(()=>{MISTS.by=null;tvGo('mist:other')});await p.waitForFunction(()=>TC.own&&TC.state==='try'&&!TC.busy);await ist('#board',false,'neue Aufgabe')
  // 2 · Partieanalyse
  lage=undefined;await p.evaluate(()=>{evalPos=async()=>({src:'keine',cp:0,mate:null,best:null,pv:[]});setView('game');loadGame('[White "Ich"]\n[Black "Lotte"]\n\n1. e4 e5 2. Nf3 Nf6 3. h3 Nxe4 4. a3 Nc5 5. Nc3 Nc6 *');Object.assign(GV,{my:'w',myKnown:true,op:null})
   const e=(cp,best,pv)=>({src:'Stockfish',depth:18,cp,mate:null,best,pv:[best,...(pv||[])]});GV.an=[e(20,'e2e4'),e(20,'e7e5'),e(20,'g1f3'),e(20,'b8c6'),e(60,'f3e5',['d7d6','e5f3']),e(-300,'f6e4'),e(250,'d2d3',['e4c5','f3e5']),e(-300,'d7d5'),e(-300,'f3e5'),e(-300,'b8c6'),e(-300,'d2d4')];classify();gRender();openZen()})
  const z='#ztext';await p.evaluate(()=>goMove(6));await ist('#zboard',false,'Partie')
  for(const [ln,i,b] of [['weg',2,true],['spiel',2,false],['folge',3,true],['spiel',5,false],['weg',4,true]]){await zu(z,ln,i);await ist('#zboard',b,'Analyse '+ln+' '+i)}await bild('analyse')
  // Eigene Züge am Analysebrett: blass, sobald sie von der Partie abweichen, und „Zurück zur Partie“ ist wieder kräftig
  await zu(z,'spiel',1);await p.evaluate(()=>{for(const s of ['a2','a3'])zVarTap(s)});await p.waitForFunction(()=>ZV&&!ZV.busy);await ist('#zboard',false,'derselbe Zug wie in der Partie');await p.evaluate(()=>{for(const s of ['e4','g3'])zVarTap(s)});await p.waitForFunction(()=>ZV&&!ZV.busy);await ist('#zboard',true,'eigene Variante');await klar('#zboard','eigene Variante');await p.locator('[data-zv=x]').click();await ist('#zboard',false,'zurück zur Partie')
  // Übung zum Fehler: kräftig, auch mit der gezeigten Lösung, blass erst beim Blättern
  await p.evaluate(()=>openPuzzle(false));await p.evaluate(()=>{const n=P.list.indexOf(6);if(n!==P.n)startP(n)});await ist('#zboard',false,'Übung');await p.evaluate(()=>pSolution());await p.waitForFunction(()=>P.state!=='try'&&!P.busy&&document.querySelector('#ztext .tsl'));await ist('#zboard',false,'Lösung steht da');await zu(z,'weg',4);await ist('#zboard',true,'Übung, besserer Zug');await zu(z,'spiel',2);await ist('#zboard',false,'Übung, Partie')
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),at);assert.deepEqual(errors,[])
 }catch(e){if(out)await p.screenshot({path:path.join(out,`blass-rot-${width}.png`)}).catch(()=>{});throw e}finally{await p.close()}
}
