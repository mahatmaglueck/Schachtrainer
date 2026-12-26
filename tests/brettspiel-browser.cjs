/* Spielen auf dem elektronischen Brett: Dein Zug kommt vom Brett, der Zug des Gegners leuchtet dort, bis er nachgestellt ist.
   Das Brett ist nachgebildet (brettgeraet-browser.cjs). Ablauf und Bytes entsprechen dem Mitschnitt an einem echten Chessnut GO vom 26.12.2026:
   Ein Zug kommt als Abheben und, etwa eine halbe Sekunde später, als Absetzen. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs'),{fake}=require('./brettgeraet-browser.cjs')
module.exports=async function spielen(browser,out){
 await Promise.all([[390,844,'light','de'],[1280,900,'dark','de'],[320,640,'light','ru']].map(r=>one(browser,out,...r)))
 console.log('PASS: Spielen auf dem Brett: Züge, Lichter, Rochade, Umwandlung, Zurücknehmen, gedrehtes Brett und Partie gegen Freunde')
}
async function one(browser,out,width,height,theme,lang){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2,dorf3:3},pro:1,stgV:1,stg:99}})
 const p=await browser.newPage({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE'}),errors=[],at=' bei '+lang+' '+width
 p.setDefaultTimeout(8000);p.on('pageerror',e=>{errors.push(e.stack||e.message);if(process.env.LAUT)console.log('SEITE',e.stack)})
 try{
  await p.addInitScript(fake);await p.addInitScript(()=>{window.__wach=[];Object.defineProperty(navigator,'wakeLock',{configurable:true,value:{request:async()=>{const w=new EventTarget();w.weg=()=>w.dispatchEvent(new Event('release'));w.release=async()=>w.weg();__wach.push(w);return w}}})});await p.addInitScript(l=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus','coach-on':'0'}))localStorage.setItem('ot-'+k,v)},lang)
  await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(lang==='de'?'':'?lang='+lang));await p.locator('#tdgo').waitFor();await p.waitForFunction(()=>HJ.synced)
  // Hilfen im Browser: B.stell(fen) stellt alles auf, B.nimm und B.setz bewegen einzelne Figuren, B.lichter liest, was leuchtet
  await p.evaluate(()=>{
   const Z='.qkbpnRPrBNQK',nr=f=>(8-+f[1])*8+7-'abcdefgh'.indexOf(f[0]);let dreh=false
   const B=window.B={setz:(f,x)=>{const n=nr(f);FB.set(dreh?63-n:n,Z.indexOf(x))},push:()=>FB.push(),nimm:f=>{B.setz(f,'.');FB.push()},stellen:(f,x)=>{B.setz(f,x);FB.push()},drehen:x=>{dreh=x},
    stell:fen=>{[...ebStellung(fen)].forEach((x,i)=>B.setz(bgFeld(i),x));FB.push()},
    lichter:()=>{const b=(FB.sent.filter(x=>x.startsWith('0a 08')).at(-1)||'0a 08 00 00 00 00 00 00 00 00').split(' ').slice(2).map(x=>parseInt(x,16)),L=[];for(let i=0;i<64;i++)if(b[i>>3]&1<<(i%8))L.push('hgfedcba'[i%8]+(8-(i>>3)));return L.sort().join()},
    text:()=>$('bsSagt').classList.contains('hide')?'':$('bsSagt').innerText.trim()}
   window.__antwort=[];charMove=()=>{const u=__antwort.shift();if(!u){return}setTimeout(()=>{mvUci(game,u);thinking=false;if(!afterMove())draw()},60)}
   window.neu=(fen,col='w')=>{spStart(spOpp('lotte'),col,'off');if(fen){game.load(fen);thinking=false;draw()}}})
  const T=(k,o)=>p.evaluate(([k,o])=>window.eval('T')(k,o),[k,o]),warte=(f,a)=>p.waitForFunction(f,a),san=()=>p.evaluate(()=>game.history().join(' ')),licht=async(l,was)=>{await p.waitForFunction(l=>B.lichter()===l,l).catch(async()=>assert.equal(await p.evaluate(()=>B.lichter()),l,was+at))},text=async(t,was)=>{await p.waitForFunction(t=>B.text()===t,t).catch(async()=>assert.equal(await p.evaluate(()=>B.text()),t,was+at))},zieh=async(von,nach,x)=>{await p.evaluate(f=>B.nimm(f),von);await p.waitForTimeout(120);await p.evaluate(([f,x])=>B.stellen(f,x),[nach,x])},zuege=async w=>{await p.waitForFunction(w=>game.history().join(' ')===w,w).catch(async()=>assert.equal(await san(),w,'Züge'+at))}
  await p.evaluate(()=>{goTab('spielen');neu();__antwort=['e7e5','b8c6']});await p.evaluate(()=>{const b=document.createElement('button');b.id='los';b.textContent='los';b.onclick=()=>bgVerbinden();document.body.append(b);b.style.cssText='position:fixed;left:0;top:0;z-index:99999;width:44px;height:44px'})
  await p.locator('#los').click();await warte(()=>BG.zustand==='an'&&BG.stellung);await p.evaluate(()=>$('los').style.display='none');await text('','Grundstellung passt, also steht nichts da')
  // 1 · Abheben löst nichts aus, Absetzen zieht. Der Zug des Bots leuchtet, bis er nachgestellt ist
  await p.evaluate(()=>B.nimm('e2'));await p.waitForTimeout(700);assert.equal(await san(),'','Figur in der Hand ist kein Zug');await p.evaluate(()=>B.stellen('e4','P'));await zuege('e4 e5')
  await licht('e5,e7','Zug des Bots leuchtet');await text(await T('bs.nach',{m:'e5 (e7 → e5)'}),'Zug des Bots steht da');if(out)await p.screenshot({path:path.join(out,`brettspiel-nachstellen-${lang}-${width}-${theme}.jpg`),quality:84})
  assert.ok(await p.evaluate(()=>{const r=$('bsSagt').getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1&&$('bsSagt').scrollWidth<=$('bsSagt').clientWidth+1}),'Hinweis passt'+at)
  await p.evaluate(()=>B.nimm('e7'));await licht('e5,e7','Leuchtet, solange die Figur in der Hand ist');await p.evaluate(()=>B.stellen('e5','p'));await licht('','Nachgestellt, Licht aus');await text('','Nachgestellt')
  // Mitschnitt vom echten Chessnut GO (René, 26.12.2026): c2 steht erst schief, e2 wird abgehoben, zurückgestellt, wieder abgehoben und auf e4 gestellt
  await p.evaluate(()=>{window.__alt=[game,FB.board];__antwort=['d7d5'];neu();B.roh=x=>{FB.board=new Uint8Array(('01 24 58 23 31 85 44 44 44 44 00 00 00 00 00 00 00 00 00 '+x+' 00 00 00 00 00 00 '+(x==='70'?'77 07 77 77':B.reihe)+' a6 c9 9b 6a 0a 00 00 00').split(' ').map(x=>parseInt(x,16)));FB.push()};B.reihe='77 77 07 77';B.roh('00')});await text(await T('bs.falsch',{f:'c2'}),'Beim Aufbauen fehlt c2');await licht('c2','c2 leuchtet')
  for(const r of ['77 77 77 77','77 07 77 77','77 77 77 77','77 07 77 77']){await p.evaluate(r=>{B.reihe=r;B.roh('00')},r);await p.waitForTimeout(250)}assert.equal(await san(),'');await p.evaluate(()=>B.roh('70'));await zuege('e4 d5');await licht('d5,d7','Antwort auf den echten Zug')
  await p.evaluate(()=>{game=__alt[0];thinking=false;FB.board=__alt[1];__antwort=['b8c6'];draw();FB.push()});await licht('','Zurück in der ersten Partie')
  // 2 · Schieben über Zwischenfelder zählt erst, wo die Figur stehen bleibt
  await p.evaluate(()=>B.nimm('f1'));for(const [f,g] of [['e2','d3'],['d3','c4']]){await p.evaluate(([f])=>{B.stellen(f,'B')},[f]);await p.waitForTimeout(150);await p.evaluate(([f,g])=>{B.setz(f,'.');B.stellen(g,'B')},[f,g]);await p.waitForTimeout(150)}
  await zuege('e4 e5 Bc4 Nc6');await licht('b8,c6','Zweiter Zug des Bots');await p.evaluate(()=>{B.setz('b8','.');B.stellen('c6','n')});await licht('','Wieder gleich')
  // 3 · Etwas stimmt nicht: Nach einer Weile leuchtet genau das Feld, gezogen wird nichts
  await p.evaluate(()=>{B.setz('a7','.');B.stellen('a5','p')});await text(await T('bs.falsch',{f:'a5, a7'}),'Verrutschte Figur');await licht('a5,a7','Verrutschte Figur leuchtet');assert.equal(await p.evaluate(()=>game.history().length),4);await p.evaluate(()=>{B.setz('a5','.');B.stellen('a7','p')});await licht('','Zurückgestellt');await text('','Zurückgestellt')
  // 4 · Schlagen: erst die fremde Figur weg, dann die eigene hin. Im Vorübergehen fehlt sonst noch der Bauer
  const auf=async(fen,antwort=[],col='w')=>{await p.evaluate(([f,a,c])=>{__antwort=a;neu(f,c);B.stell(f)},[fen,antwort,col]);await p.waitForTimeout(80);assert.equal(await p.evaluate(()=>B.text()),'','Aufgebaut'+at)}
  await auf('4k3/8/8/3p4/4P3/8/8/4K3 w - - 0 1');await p.evaluate(()=>B.nimm('d5'));await p.waitForTimeout(100);await p.evaluate(()=>B.nimm('e4'));await p.waitForTimeout(700);assert.equal(await san(),'');await p.evaluate(()=>B.stellen('d5','P'));await zuege('exd5')
  await auf('4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1');await zieh('e5','d6','P');await text(await T('bs.noch',{f:'d5'}),'Bauer im Vorübergehen');await licht('d5','Der geschlagene Bauer leuchtet');assert.equal(await san(),'');await p.evaluate(()=>B.nimm('d5'));await zuege('exd6')
  // 5 · Rochade: König zuerst, dann leuchtet der Weg des Turms. Turm zuerst wartet auf den König
  await auf('4k3/8/8/8/8/8/8/R3K2R w KQ - 0 1');await zieh('e1','g1','K');await text(await T('bs.noch',{f:'f1, h1'}),'Rochade');await licht('f1,h1','Turm der Rochade');if(out)await p.screenshot({path:path.join(out,`brettspiel-rochade-${lang}-${width}-${theme}.jpg`),quality:84});await zieh('h1','f1','R');await zuege('O-O')
  await auf('4k3/8/8/8/8/8/8/R3K2R w KQ - 0 1');await zieh('a1','d1','R');await p.waitForTimeout(900);assert.equal(await san(),'','Turm zuerst kann noch Rochade werden');await zieh('e1','c1','K');await zuege('O-O-O')
  // 6 · Umwandlung: Die hingestellte Figur zählt. Bleibt der Bauer stehen, wird es eine Dame, und er gilt weiter als Dame
  await auf('7k/P7/8/8/8/8/8/K7 w - - 0 1');await zieh('a7','a8','N');await zuege('a8=N')
  await auf('7k/P7/8/8/8/8/8/K7 w - - 0 1',['h8g7']);await zieh('a7','a8','P');await zuege('a8=Q+ Kg7');await licht('g7,h8','König des Bots');await p.evaluate(()=>{B.setz('h8','.');B.stellen('g7','k')});await licht('','Der Bauer steht für die Dame');await zieh('a8','a7','P');await zuege('a8=Q+ Kg7 Qa7+')
  // Aus einer echten Partie (René, 26.12.2026): Der Bauer steht erst eine Weile auf h8, dann kommt die Dame dazu. Danach zieht die Dame
  await auf('3k4/7P/8/1pp5/7P/3NK3/p7/8 w - - 0 1',['d8c7','c5c4']);await zieh('h7','h8','P');await zuege('h8=Q+ Kc7');await p.evaluate(()=>B.nimm('h8'));await p.waitForTimeout(150);await p.evaluate(()=>B.stellen('h8','Q'));await licht('c7,d8','Mit der echten Dame leuchtet nur noch der König')
  await p.evaluate(()=>{B.setz('d8','.');B.stellen('c7','k')});await licht('','Die Dame auf h8 stimmt');await text('','Die Dame auf h8 stimmt');await zieh('h8','a1','Q');await zuege('h8=Q+ Kc7 Qa1 c4');await licht('c4,c5','Die Dame wird auch danach erkannt');await p.evaluate(()=>{B.setz('c5','.');B.stellen('c4','p')});await zieh('a1','a2','Q');await zuege('h8=Q+ Kc7 Qa1 c4 Qxa2')
  // Dunkler Bildschirm: schwarz, mit dem Nötigsten. Gespielt wird weiter, ein Tipp macht es hell
  await p.evaluate(()=>{ls.set('ot-kreise','1');krAuf(true,true)});await auf('4k3/8/8/8/8/8/4P3/4K3 w - - 0 1',['e8d7']);const mond=p.locator('#spKreise [data-kr=dunkel]'),nacht=p.locator('#ebDunkel');assert.equal(await mond.getAttribute('title'),await T('ed.an'));await mond.click();await nacht.waitFor()
  assert.deepEqual(await nacht.evaluate(e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return[s.backgroundColor,r.left,r.top,r.width>=innerWidth,r.height>=innerHeight,e.scrollWidth<=e.clientWidth+1,document.elementFromPoint(innerWidth/2,20)===e]}),['rgb(0, 0, 0)',0,0,true,true,true,true]);assert.equal(await nacht.locator('b').textContent(),await p.evaluate(()=>stT(['Du bist am Zug','Your move'])));await zieh('e2','e4','P');await zuege('e4 Kd7')
  await p.waitForFunction(t=>document.querySelector('#ebDunkel b').textContent===t,await p.evaluate(()=>T('bs.nach',{m:de('Kd7')+' (e8 → d7)'})));assert.ok(await p.evaluate(()=>!!EB.wach),'Das Display bleibt an');if(out)await p.screenshot({path:path.join(out,`brettspiel-dunkel-${lang}-${width}-${theme}.jpg`),quality:84})
  await nacht.click();await nacht.waitFor({state:'detached'});assert.equal(await p.evaluate(()=>document.activeElement.dataset.kr),'dunkel');await mond.click();await p.keyboard.press('Escape');await nacht.waitFor({state:'detached'})
  await mond.click();await nacht.waitFor();await p.evaluate(()=>goTab('heute'));await nacht.waitFor({state:'detached'});await p.evaluate(()=>{goTab('spielen')})
  // 7 · Zurücknehmen in der App: Auf dem Brett leuchtet, was zurückgestellt werden muss
  await auf('4k3/8/8/8/8/8/4P3/4K3 w - - 0 1');await zieh('e2','e4','P');await zuege('e4');await p.evaluate(()=>{thinking=false;game.undo();draw()});await licht('e2,e4','Zurückgenommen').catch(e=>{throw e})
  // Warnt der Trainer, nimmt das Zurückstellen auf dem Brett den Zug zurück
  await auf('4k3/8/8/8/8/8/4P3/4K3 w - - 0 1');await zieh('e2','e4','P');await zuege('e4');await p.evaluate(()=>{thinking=false;CO.on=true;CO.busy=false;CO.wait=true;CO.way=[{t:'Zurücknehmen',f:()=>{CO.wait=false;game.undo();draw()}}];draw()});const rat=await p.evaluate(()=>T('bs.warnt',{m:'e4 → e2'}));await text(rat,'Rat des Trainers');await licht('e2,e4','Der Zug zum Zurücknehmen leuchtet');if(out)await p.screenshot({path:path.join(out,`brettspiel-warnung-${lang}-${width}-${theme}.jpg`),quality:84})
  await p.evaluate(()=>B.nimm('e4'));await p.waitForTimeout(150);await licht('e2,e4','Leuchtet mit der Figur in der Hand weiter');await p.evaluate(()=>B.stellen('e2','P'));await zuege('');await licht('','Zurückgenommen, Licht aus');await text('','Zurückgenommen')
  // Ein Tipp leuchtet auch auf dem Brett: erst das Feld, dann der ganze Zug
  await p.evaluate(()=>{hintSq='e1';draw()});await licht('e1','Tipp: die Figur');await p.evaluate(()=>{hintSq=null;CO.arrows=[['b','e1d2']];draw()});await licht('d2,e1','Tipp: der Zug');await p.evaluate(()=>{CO.arrows=[];draw()});await licht('','Tipp vorbei');await p.evaluate(()=>{CO.on=false})
  // 8 · Du spielst Schwarz und das Brett liegt andersherum
  await p.evaluate(()=>{B.drehen(true);__antwort=['e2e4','g1f3'];neu(null,'b')});await zuege('e4');await p.evaluate(()=>B.stell('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'));await licht('d5,d7','Gedreht leuchtet e2–e4 an der richtigen Stelle');await text(await T('bs.nach',{m:'e4 (e2 → e4)'}),'Gedrehtes Brett')
  await p.evaluate(()=>{B.setz('e2','.');B.stellen('e4','P')});await licht('','Gedreht nachgestellt');await zieh('e7','e5','p');await zuege('e4 e5 Nf3');await p.evaluate(()=>B.drehen(false))
  // 9 · Leeres Brett: aufbauen helfen. Außerhalb einer Partie zieht das Brett nichts, und die Lichter gehen aus
  await p.evaluate(()=>{neu();B.stell('8/8/8/8/8/8/8/8 w - - 0 1')});await text(await T('bs.auf'),'Aufbauen');await p.evaluate(()=>goTab('heute'));await licht('','Außerhalb der Partie dunkel');await p.evaluate(()=>B.stell('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'));await p.evaluate(()=>{B.setz('e2','.');B.stellen('e4','P')});await p.waitForTimeout(700);assert.equal(await san(),'','Auf „Heute“ zieht niemand')
  // 10 · Partie gegen einen Freund: länger warten, dann geht genau dieser Zug an den Server
  await p.evaluate(()=>{window.__SERVER=true;window.__NC=Object.assign({},window.__NC,{uid:'rene',webroot:''});window.__post=[];const d={id:41,my:'w',opp:'anna',oppName:'Anna',white:'René',black:'Anna',uci:['e2e4','e7e5'],status:'active',myTurn:true,link:'x'};api=async(u,o)=>{if(o?.method==='POST'){__post.push([u,JSON.parse(o.body).uci]);return{...d,uci:[...d.uci,'g1f3'],myTurn:false}}return u==='/api/matches'?[d]:u.startsWith('/api/matches/')?d:{}};B.stell('rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2');setView('spiel');mtOpen(41,d)});await p.waitForFunction(()=>mode==='match'&&EB.da)
  await zieh('g1','f3','N');await p.waitForTimeout(900);assert.deepEqual(await p.evaluate(()=>__post),[],'Gegen Menschen wartet das Brett länger');await p.waitForFunction(()=>__post.length===1);assert.deepEqual(await p.evaluate(()=>__post),[['/api/matches/41/move','g1f3']]);await p.waitForTimeout(400);assert.equal(await p.evaluate(()=>B.text()),'')
  // 11 · Das Brett geht aus: Die Partie läuft auf dem Bildschirm weiter
  // Das Display geht aus und wieder an: Es bleibt erst wach, dann verbindet sich das Brett von selbst und die Partie geht weiter
  assert.deepEqual(await p.evaluate(()=>[__wach.length,!!EB.wach]),[await p.evaluate(()=>__wach.length),true],'In der Partie bleibt das Display an');const wach=await p.evaluate(()=>__wach.length)
  await p.evaluate(()=>{window.__zu=true;Object.defineProperty(document,'hidden',{configurable:true,get:()=>__zu});EB.wach.weg();document.dispatchEvent(new Event('visibilitychange'));BG.pausen=[60,60,60];FB.off()});await text(await T('bg.again'),'Unterbrochen');await p.waitForTimeout(500);assert.equal(await p.evaluate(()=>BG.zustand),'weg','Im Dunkeln wartet die Seite')
  await p.evaluate(()=>{__zu=false;document.dispatchEvent(new Event('visibilitychange'))});await p.waitForFunction(()=>BG.zustand==='an'&&EB.wach);await text('','Weiter geht es');assert.ok(await p.evaluate(()=>__wach.length)>wach,'Display wieder wach')
  await p.evaluate(()=>goTab('heute'));await p.waitForFunction(()=>!EB.wach);await p.evaluate(()=>setView('spiel'))
  // Bleibt das Brett aus, läuft die Partie auf dem Bildschirm weiter
  await p.evaluate(()=>{mtOpen(41)});await p.waitForFunction(()=>mode==='match'&&MT.d);await p.evaluate(()=>{FB.mode='fail';FB.off()});await text(await T('bg.gone'),'Verbindung weg');await p.waitForFunction(()=>!EB.wach);assert.deepEqual(errors,[])
 }catch(e){throw Object.assign(e,{message:e.message+at+' '+errors.join('\n')})}finally{await p.close()}
}
