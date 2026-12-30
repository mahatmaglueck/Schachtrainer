/* Üben auf dem elektronischen Brett (71f-brettuebung.js): In jeder Übung allein zählt der Zug vom Brett wie einer vom Bildschirm.
   Das Brett ist nachgebildet (brettgeraet-browser.cjs). Die Ansichten kommen aus menueband-browser.cjs. */
const assert=require('node:assert/strict'),path=require('node:path')
const {seed}=require('./browser-fixture.cjs'),{fake}=require('./brettgeraet-browser.cjs'),{oeffne}=require('./menueband-browser.cjs')
// gut: der Zug, den die Übung hören will. da: woran man sieht, dass er angekommen ist
const UEBUNG={
 erklaert:{gut:'line.uci[ply]',da:'ply'},
 selbst:{gut:'line.uci[ply]',da:'ply'},
 lektion:{gut:'line.uci[ply]',da:'ply'},
 taktik:{gut:'TC.sol[TC.step]',da:'TC.step+TC.state'},
 eigeneFehler:{gut:'TC.sol[TC.step]',da:'TC.step+TC.state',vor:()=>{const x={fen:'6k1/5ppp/8/8/8/8/r4PPP/3RR1K1 b - - 0 1',pre:'g7g6',best:'d1d8'};TC.own={t:'other',list:[x],i:0};TC.p={own:x,id:'own',fen:x.fen,moves:x.pre+' '+x.best,themes:'',themes_de:[]};TC.g=new Chess(x.fen);mvUci(TC.g,x.pre);TC.sol=[x.pre,x.best];TC.step=1;TC.me='w';flip=false;TC.state='try';TC.done=TC.busy=TC.help=TC.hinted=false;TC.startFen=TC.g.fen();TC.vh=null;TC.msg='';sel=null;draw()}},
 karte:{gut:'TC.sol[TC.step]',da:'TC.step+TC.state'},
 uebung:{gut:'STUDY.move',da:'STUDY.g.history().length+String(STUDY.done)'},
 offen:{da:'STUDY.g.history().length+String(STUDY.done)+STUDY.note'},
 pruefung:{gut:'STUDY.move',da:'JSON.stringify([STUDY.g.fen(),STUDY.done,epRun])'},
 endspiel:{da:'EG.g.history().length'},
 gegner:{da:'PR.g.history().length'},
 gegnerLernen:{da:'JSON.stringify([PR.q,PR.g?.fen()])'},
 gegnerUeben:{da:'JSON.stringify(PR.q)'},
 partie:{da:'ZV?.g.history().length||0'},
 fehlerPuzzle:{gut:'P.pv[P.step]',da:'P.step+P.state'}}
module.exports=Object.assign(brettuebung,{brett})
async function brettuebung(browser,out){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2,dorf3:3,dorf4:4,bru1:5,bru2:6},pro:true,stgV:1,stg:99,elo:1050,eloN:14}})
 gruppe.out=out;const N=Object.keys(UEBUNG),fehler=[]
 await Promise.all([0,1,2,3].map(async k=>{for(let i=k;i<N.length;i+=4)await one(browser,out,N[i],i%2?1280:390).catch(e=>fehler.push(N[i]+': '+String(e.message).split('\n')[0]))}))
 await Promise.all([meister,falsch,wenig,gruppe,live].map(f=>f(browser).catch(e=>fehler.push(f.name+': '+String(e.message).split('\n')[0]))))
 assert.deepEqual(fehler,[])
 console.log('PASS: Üben auf dem elektronischen Brett in '+N.length+' Übungen, dazu Nachspielen, Gemeinsam lösen, Live auf Lichess, falsche Züge und die Wahl der nächsten Aufgabe')
}
// Ein leeres Brett verbinden. B.stell(fen) stellt alles auf, B.zug(fen,zug) zieht, B.lichter() liest, was leuchtet
async function brett(p){
  await p.evaluate(()=>{
   const Z='.qkbpnRPrBNQK',nr=f=>(8-+f[1])*8+7-'abcdefgh'.indexOf(f[0])
   const B=window.B={setz:(f,x)=>FB.set(nr(f),Z.indexOf(x)),stell:fen=>{[...ebStellung(fen)].forEach((x,i)=>B.setz(bgFeld(i),x));FB.push()},
    zug:(fen,u)=>{const g=new Chess();g.load(fen);g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||'q'});B.setz(u.slice(0,2),'.');FB.push();setTimeout(()=>B.stell(g.fen()),200)},
    lichter:()=>{const b=(FB.sent.filter(x=>x.startsWith('0a 08')).at(-1)||'0a 08 00 00 00 00 00 00 00 00').split(' ').slice(2).map(x=>parseInt(x,16)),L=[];for(let i=0;i<64;i++)if(b[i>>3]&1<<(i%8))L.push('hgfedcba'[i%8]+(8-(i>>3)));return L.sort().join()},
    text:()=>$('bsSagt').classList.contains('hide')?'':$('bsSagt').innerText.trim()}
   const b=document.createElement('button');b.id='los';b.textContent='los';b.onclick=()=>bgVerbinden();document.body.append(b);b.style.cssText='position:fixed;left:0;top:0;z-index:99999;width:44px;height:44px'})
  await p.evaluate(()=>{for(let i=0;i<64;i++)FB.set(i,0)})
  await p.locator('#los').click();await p.waitForFunction(()=>BG.zustand==='an'&&BG.stellung);await p.evaluate(()=>$('los').remove())
}
async function one(browser,out,name,width){
 const U=UEBUNG[name],p=await browser.newPage({viewport:{width,height:width<700?844:900},reducedMotion:'reduce',locale:'de-DE'}),errors=[]
 p.setDefaultTimeout(6000);p.on('pageerror',e=>errors.push(e.stack||e.message))
 try{
  await p.addInitScript(fake);await oeffne(p,name,'de')
  await brett(p);if(U.vor)await p.evaluate(U.vor)
  const S=()=>p.evaluate(()=>{const s=ebSpiel();return s&&{fen:s.g.fen(),dran:s.dran,id:s.id}})
  await p.waitForFunction(()=>ebSpiel()?.dran).catch(()=>{});const s=await S();assert.ok(s?.dran,'keine Übung am Brett')
  assert.equal(await p.evaluate(()=>B.text()),await p.evaluate(()=>EB.stand?'':T('bs.auf')),'bittet um den Aufbau')
  assert.ok(await p.evaluate(()=>{const r=$('bsSagt').getBoundingClientRect();return r.width>0&&r.left>=0&&r.right<=innerWidth+1}),'Hinweis ist zu sehen')
  if(out)await p.screenshot({path:path.join(out,'brettuebung-'+name+'-aufbau.jpg'),quality:84})
  await p.evaluate(f=>B.stell(f),s.fen);await p.waitForFunction(()=>EB.stand&&EB.da).catch(()=>{throw Error('Aufbau wird nicht erkannt')})
  const vor=await p.evaluate(U.da),u=await p.evaluate(x=>x?(0,eval)(x):(m=>m.from+m.to+(m.promotion||''))(ebSpiel().g.moves({verbose:true})[0]),U.gut)
  await p.evaluate(([f,u])=>B.zug(f,u),[s.fen,u])
  await p.waitForFunction(([d,v])=>(0,eval)(d)!==v,[U.da,vor]).catch(()=>{throw Error('Zug '+u+' kommt nicht an')})
  if(out)await p.screenshot({path:path.join(out,'brettuebung-'+name+'.jpg'),quality:84})
  assert.deepEqual(errors,[])
 }finally{await p.close()}
}

async function seite(browser,name,tu){
 const p=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce',locale:'de-DE'}),errors=[]
 p.setDefaultTimeout(6000);p.on('pageerror',e=>errors.push(e.stack||e.message))
 try{await p.addInitScript(fake);await oeffne(p,name,'de');await brett(p);await tu(p,(f,a,was)=>p.waitForFunction(f,a).catch(()=>{throw Error(was)}));assert.deepEqual(errors,[])}finally{await p.close()}
}
// Eine Meisterpartie: Jeder Zug leuchtet, und sie läuft erst weiter, wenn er nachgestellt ist. An der Schlüsselstelle zählt der eigene Zug
async function meister(browser){await seite(browser,'nachspielen',async(p,w)=>{
 await p.evaluate(()=>B.stell(new Chess().fen()));await w(()=>EB.stand&&EB.da,null,'Grundstellung')
 await p.evaluate(()=>{window.__u=null;window.gmExplain=async()=>{await new Promise(r=>window.__weiter=r);return{out:[],why:'quiet',marks:[],uci:'g1f3'}};GMR.keys=[{i:2}];GMR.k=-1;gmRun()})
 for(const [i,l] of [[1,'e2,e4'],[2,'e5,e7']]){await w(([i,l])=>GMR.i===i&&B.lichter()===l,[i,l],'Zug '+i+' leuchtet');await p.waitForTimeout(700);assert.equal(await p.evaluate(()=>GMR.i),i,'wartet auf das Nachstellen');await p.evaluate(()=>B.stell(GMR.g.fen()))}
 await w(()=>GMR.state==='ask'&&ebSpiel().dran,null,'Schlüsselstelle');await p.evaluate(()=>B.zug(GMR.g.fen(),'g1f3'));await w(()=>GMR.state==='think',null,'eigener Zug kommt an')
 // Solange der Trainer nachdenkt, verlangt das Brett nichts zurück
 await p.waitForTimeout(1300);assert.equal(await p.evaluate(()=>B.text()),'','Brett bleibt beim Prüfen still');await p.evaluate(()=>__weiter());await w(()=>GMR.state==='told'&&GMR.hits===1&&!B.text()&&EB.da,null,'richtig gewertet')
})}
// Ein falscher Zug: Er zählt einmal, die Figur muss zurück, danach geht es weiter
async function falsch(browser){await seite(browser,'selbst',async(p,w)=>{
 // Beim Aufbauen steht eine Figur daneben: Das ist noch kein Zug
 await p.evaluate(()=>{const g=new Chess(ebSpiel().g.fen());g.move('a3');B.stell(g.fen())});await p.waitForTimeout(1200);assert.equal(await p.evaluate(()=>errs),0,'Aufbauen ist kein Fehler')
 await p.evaluate(()=>B.stell(ebSpiel().g.fen()));await w(()=>EB.stand&&EB.da,null,'Aufbau');const fen=await p.evaluate(()=>ebSpiel().g.fen())
 await p.evaluate(f=>B.zug(f,'a2a3'),fen);await w(()=>errs===1,null,'falscher Zug zählt');await w(()=>B.lichter()==='a2,a3'&&B.text(),null,'zeigt den Weg zurück');await p.waitForTimeout(1500);assert.equal(await p.evaluate(()=>errs),1,'zählt nur einmal')
 await p.evaluate(f=>B.stell(f),fen);await w(()=>!B.text()&&EB.da,null,'zurückgestellt');const v=await p.evaluate(()=>[ply,line.uci[ply]]);await p.evaluate(([f,u])=>B.zug(f,u),[fen,v[1]]);await w(v=>ply>v,v[0],'danach zählt der richtige')
})}
// Die nächste Aufgabe: auf dem leeren Brett die mit den wenigsten Figuren, sonst die mit dem kleinsten Umbau. Ohne Brett fragt die App nur einmal
async function wenig(browser){await seite(browser,'selbst',async p=>{
 assert.deepEqual(await p.evaluate(async()=>{
  const A=['r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w - - 0 1','8/8/4k3/8/8/4K3/4P3/8 w - - 0 1','r3k2r/pppppppp/8/8/8/P7/1PPPPPPP/R3K2R w - - 0 1','8/8/4k3/8/8/4K3/4PP2/8 w - - 0 1'],a0=window.api;let n=0;window.api=async()=>({fen:A[n++%4]})
  const hol=async()=>{n=0;return[A.indexOf((await ubHol('x')).fen),n]},L=[...A];ubNaechste(L,0,x=>x);const leer=[await hol(),A.indexOf(L[0])]
  B.stell(A[2]);await new Promise(r=>setTimeout(r,100));const voll=await hol();BG.trennen();await new Promise(r=>setTimeout(r,200));const ohne=await hol();window.api=a0;return[...leer,voll,ohne]}),[[1,4],1,[2,4],[0,1]])
})}
// Gemeinsam lösen: Der Zug vom Brett geht an die Gruppe und bleibt danach stehen. Der Hinweis steht unter dem Brett der Gruppe
async function gruppe(browser){await seite(browser,'selbst',async(p,w)=>{
 await p.evaluate(()=>{const a0=window.api;window.__post=[];window.api=async(u,o)=>u.startsWith('/api/live')?(o?.method==='POST'?(__post.push(JSON.parse(o.body).move),{}):{live:[r],rounds:[]}):a0(u,o);const r={id:7,fen:'6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1',line:'d1d8',from:{name:'Jana'},mine:'',shown:false};SO.live=[r];glZug(r)})
 await w(()=>ebSpiel()?.dran&&$('glZb').parentElement.nextElementSibling===$('bsSagt')&&B.text(),null,'Hinweis unter dem Brett der Gruppe')
 if(gruppe.out)await p.screenshot({path:path.join(gruppe.out,'brettuebung-gruppe.jpg'),quality:84})
 const f=await p.evaluate(()=>ebSpiel().g.fen());await p.evaluate(f=>B.stell(f),f);await w(()=>EB.stand&&EB.da,null,'Aufbau');await p.evaluate(f=>B.zug(f,'d1d8'),f);await w(()=>__post.join()==='d1d8',null,'Zug geht an die Gruppe');await p.waitForTimeout(1300);assert.equal(await p.evaluate(()=>B.text()),'','Zug bleibt stehen')
 await p.locator('#glzw .pgBack').click();await w(()=>!$('glzw').contains($('bsSagt')),null,'Hinweis kommt zurück');await w(()=>ebSpiel()?.id.startsWith('ub-')&&B.text(),null,'das Brett darunter zählt wieder')
})}
// Live auf Lichess: Der Zug vom Brett geht hinaus, der des Gegners leuchtet zum Nachstellen
async function live(browser){await seite(browser,'selbst',async(p,w)=>{
 await p.evaluate(()=>{window.__post=[];window.lgPost=async x=>{__post.push(x);return true};Object.assign(LG,{id:'x1',on:true,busy:false,lost:false,me:'w',st:{status:'started'},g:new Chess(),moves:[],t:{w:6e5,b:6e5},at:performance.now()});extEnter('lichess');draw()})
 await w(()=>ebSpiel()?.id==='lichess-x1'&&ebSpiel().dran,null,'Partie am Brett');await p.evaluate(()=>B.stell(LG.g.fen()));await w(()=>EB.da,null,'Aufbau')
 await p.evaluate(()=>B.zug(LG.g.fen(),'e2e4'));await w(()=>__post.join()==='move/e2e4',null,'Zug geht hinaus')
 await p.evaluate(()=>{LG.g.move('e5');LG.moves.push('e7e5');LG.busy=false;draw()});await w(()=>B.lichter()==='e5,e7',null,'Zug des Gegners leuchtet');await p.evaluate(()=>B.stell(LG.g.fen()));await w(()=>!B.lichter()&&!B.text(),null,'nachgestellt')
})}
