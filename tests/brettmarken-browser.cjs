/* Weitere Brettmarken und das Ende einer Partie auf dem Brett. Millennium und Square Off sind nachgebildet, an einem echten Brett
   lief noch keines. Die Beispielbytes von Millennium stammen aus den Prüfdaten von python-mchess und BoardKit (beide MIT). */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
const ART={millennium:{name:'MILLENNIUM CHESS',titel:'Millennium'},squareoff:{name:'Square Off Pro',titel:'Square Off'}}
module.exports=async function marken(browser,out){
 await Promise.all([['millennium',390,844,'light','de'],['squareoff',320,640,'dark','ru'],['squareoff',1280,900,'light','de']].map(r=>one(browser,out,...r)))
 console.log('PASS: Millennium und Square Off: Verbinden, Lichter, Schlagen, Rochade, Umwandlung, letzter Zug und Remis bei Zeitablauf')
}
// Läuft in der Seite: ein Brett, das nur seine eigene Sprache spricht. Meldungen kommen in Stücken von 20 Zeichen, wie über Bluetooth.
function fake({art,name}){
 const F=window.FB={sent:[],open:0,asked:null,brett:[...'rnbqkbnrpppppppp'+'.'.repeat(32)+'PPPPPPPPRNBQKBNR'],c:null}
 const nr=f=>'abcdefgh'.indexOf(f[0])+(8-+f[1])*8,text=b=>b.map(v=>String.fromCharCode(v&127)).join('')
 const sag=b=>{for(let i=0;i<b.length;i+=20){const s=b.slice(i,i+20),g=new Uint8Array(s.length+3);g.set(s,3);F.c.value=new DataView(g.buffer,3,s.length);F.c.dispatchEvent(new Event('characteristicvaluechanged'))}}
 // Eigene Prüfsumme, unabhängig vom Code der App: Prüfbit so, dass jedes Zeichen ungerade viele Einsen hat
 const ml=s=>{let x=0;for(const c of s)x^=c.charCodeAt(0);return[...s+('0'+x.toString(16)).slice(-2).toUpperCase()].map(c=>{const v=c.charCodeAt(0);return v.toString(2).replace(/0/g,'').length%2?v:v+128})}
 const roh=s=>[...s].map(c=>c.charCodeAt(0))
 F.stand=()=>{if(art==='millennium')return sag(ml('s'+F.brett.join('')));let b='';for(let x=0;x<8;x++)for(let y=1;y<9;y++)b+=F.brett[x+(8-y)*8]==='.'?0:1;sag(roh('30#'+b+'*'))}
 F.setz=(f,p)=>{F.brett[nr(f)]=p;if(art==='millennium')F.stand();else sag(roh('0#'+f+(p==='.'?'u':'d')+'*'))}
 F.stell=fen=>{F.brett=[...fen.split(' ')[0].replace(/\//g,'').replace(/\d/g,n=>'.'.repeat(n))];F.stand()}
 F.sag=sag;F.ml=ml;F.roh=roh
 F.licht=()=>{const l=F.sent.filter(s=>art==='millennium'?/^[LX]/.test(s):s.startsWith('25#')).at(-1);if(!l)return'';if(art==='squareoff')return(l.slice(3,-1).match(/../g)||[]).sort().join();return l[0]==='X'?'':l.slice(3,165).match(/../g).flatMap((x,i)=>x==='FF'?[i]:[]).join()}
 // Millennium hat Lämpchen auf den Ecken der Felder, 9 mal 9. Zwischen e2 und e4 sieht es deshalb aus, als leuchte auch e3.
 F.soll=l=>art==='squareoff'||!l?l:[...new Set(l.split(',').flatMap(f=>{const i=9*'abcdefgh'.indexOf(f[0])+8-f[1];return[i,i+1,i+9,i+10]}))].sort((a,b)=>a-b).join()
 const antwort=s=>{if(art==='millennium'){if(s[0]==='V')sag(ml('v0103'));if(s[0]==='S')F.stand();if(s[0]==='L')sag(ml('l'));if(s[0]==='X')sag(ml('x'))}else{if(s==='14#1*')sag(roh('14#GO*'));if(s==='30#R*')F.stand()}}
 const U=art==='millennium'?['49535343-fe7d-4ae5-8fa9-9fafd205e455','49535343-1e4d-4bd9-ba61-23c647249616','49535343-8841-43f4-a8d4-ecbe34729bb3']:[1,3,2].map(n=>`6e40000${n}-b5a3-f393-e0a9-e50e24dcca9e`)
 let busy=false,frei=0
 const bt={requestDevice:async o=>{F.asked=o;if(!(o.filters||[]).some(f=>f.namePrefix&&name.startsWith(f.namePrefix)))throw new DOMException('User cancelled','NotFoundError')
  const d=F.dev=new EventTarget();d.name=name;d.gatt={connected:false,connect:async()=>{frei=0;F.c=new EventTarget();F.c.startNotifications=async()=>F.c;d.gatt.connected=true;F.open++
   const aus={writeValueWithResponse:async v=>{if(busy)throw new DOMException('GATT operation already in progress.','NetworkError');if(performance.now()<frei)F.eilig=true;busy=true;await new Promise(r=>setTimeout(r,5));busy=false;frei=performance.now()+80;const s=text([...v]);F.sent.push(s);F.bytes=[...v];antwort(s)}}
   return{getPrimaryService:async s=>{if(!o.optionalServices.includes(s))throw new DOMException('Not allowed','SecurityError');if(s!==U[0])throw new DOMException('No Services','NotFoundError');return{getCharacteristic:async c=>c===U[1]?F.c:c===U[2]?aus:Promise.reject(new DOMException('No Characteristics','NotFoundError'))}}}},
   disconnect:()=>{if(d.gatt.connected){d.gatt.connected=false;F.open--;d.dispatchEvent(new Event('gattserverdisconnected'))}}};return d}}
 Object.defineProperty(navigator,'bluetooth',{configurable:true,get:()=>bt})
}
async function one(browser,out,art,width,height,theme,lang){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2,dorf3:3},pro:1,stgV:1,stg:99}})
 const p=await browser.newPage({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE'}),errors=[],at=` bei ${art} ${lang} ${width}`,blind=art==='squareoff'
 p.setDefaultTimeout(5000);p.on('pageerror',e=>errors.push(e.stack||e.message))
 const T=(k,o)=>p.evaluate(([k,o])=>window.eval('T')(k,o),[k,o]),shot=n=>out&&p.screenshot({path:path.join(out,`brettmarken-${n}-${art}-${lang}-${width}-${theme}.jpg`),quality:84})
 try{
  await p.addInitScript(fake,{art,...ART[art]});await p.addInitScript(l=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus','coach-on':'0'}))localStorage.setItem('ot-'+k,v)},lang)
  await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(lang==='de'?'':'?lang='+lang));await p.locator('#tdgo').waitFor();await p.waitForFunction(()=>HJ.synced)
  await p.evaluate(()=>{window.__a=[];charMove=()=>{const u=__a.shift();if(u)setTimeout(()=>{mvUci(game,u);thinking=false;if(!afterMove())draw()},60)};window.neu=(fen,col='w')=>{spStart(spOpp('lotte'),col,'off');if(fen){game.load(fen);thinking=false;draw()}}})
  const san=()=>p.evaluate(()=>game.history().join(' ')),zuege=async(w,was='')=>{await p.waitForFunction(w=>game.history().join(' ')===w,w).catch(async()=>assert.equal(await san(),w,'Züge '+was+at))},licht=async(l,was)=>{await p.waitForFunction(l=>FB.licht()===FB.soll(l),l).catch(async()=>assert.equal(await p.evaluate(()=>FB.licht()),await p.evaluate(l=>FB.soll(l),l),was+at))},setz=async(...L)=>{for(const [f,x] of L){await p.evaluate(([f,x])=>FB.setz(f,x),[f,x]);await p.waitForTimeout(90)}},auf=async(fen,a=[])=>{await p.evaluate(([f,a])=>{__a=a;neu(f);FB.stell(f)},[fen,a]);await p.waitForTimeout(120)},text=()=>p.evaluate(()=>$('bsSagt').classList.contains('hide')?'':$('bsSagt').innerText.trim())
  // 1 · Die Auswahl nennt offen, was geprüft ist. Nur das Chessnut Go lief schon an einem echten Brett
  await p.evaluate(()=>{goTab('spielen');bgPage()});await p.locator('#bgBody').waitFor();const gut=await T('bg.tested'),un=await T('bg.untested')
  assert.deepEqual(await p.locator('[data-bgt] small').allTextContents(),[gut,'Air, Air+, Pro · '+un,un,'ChessLink, eONE · '+un,'Pro, Kingdom Set · '+un]);assert.equal(await p.locator('#bgHeisst').textContent(),await T('bg.meaning'))
  assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('#bgw .sprow')].filter(b=>b.scrollWidth>b.clientWidth+1||b.getBoundingClientRect().height>90||b.getBoundingClientRect().right>innerWidth+1).map(b=>b.textContent)),[],'Reihen passen'+at);await shot('auswahl')
  await p.locator('#bg-'+art).click();await p.waitForFunction(()=>BG.zustand==='an'&&BG.stellung);assert.equal(await p.evaluate(()=>BG.treiber.id),art);assert.equal(await p.evaluate(()=>FB.asked.filters.some(f=>f.services?.[0]==='d804b643-6ce7-4e81-9f8a-ce0f699085eb')),true)
  assert.deepEqual(await p.evaluate(()=>FB.sent),blind?['14#1*','30#R*']:['V56','S53']);await p.locator('#bgw').waitFor({state:'hidden'});await p.evaluate(()=>bgPage());await p.locator('#bgLage').waitFor();assert.equal(await p.locator('#bgLage').textContent(),await T('bg.start'));assert.equal(await p.locator('#bgNeu').textContent(),await T('bg.newkind'));assert.equal(await p.locator('#bgBrett .mb b').count(),32);await shot('verbunden')
  await p.evaluate(()=>{FB.sent=[]});await p.locator('#bgLicht').click();await licht('e2,e4','Testlicht');await p.keyboard.press('Escape');await licht('','Testlicht aus')
  // 2 · Bytes, wie sie veröffentlicht sind, und Müll dazwischen
  if(!blind)assert.deepEqual(await p.evaluate(()=>{const hex=b=>b.map(x=>x.toString(16).padStart(2,'0')).join(' '),m={},L=mlLicht(['e2']);const start=FB.ml('s'+BG_START),r=[...mlLesen([0x73,0x41,0x73],m),...mlLesen(start.slice(0,30),m),...mlLesen(start.slice(30),m)];return[hex(mlBefehl('V')),hex(mlBefehl('S')),hex(mlBefehl('X')),L.length,hex(L.slice(0,3)),hex(L.slice(87,91)),hex(L.slice(91,93)),hex(L.slice(105,109)),hex(L.slice(-2)),hex(start.slice(0,9)),hex(start.slice(-2)),r.map(x=>x.stellung===BG_START)]}),['d6 b5 b6','d3 b5 b3','58 b5 38',167,'4c b0 46','46 46 46 46','b0 b0','46 46 46 46','b3 c1','73 f2 6e 62 f1 6b 62 6e f2','37 b3',[true]])
  else assert.deepEqual(await p.evaluate(()=>{const m={},f=s=>soLesen([...s].map(c=>c.charCodeAt(0)),m).map(x=>x.stellung||'');return[f('0#e2u*'),f('30#'+'1'.repeat(8)),f('0'.repeat(56)+'*0#a1u*0#h'),f('1d*'),f('30#111*7#x*'),String.fromCharCode(...BG.treiber.licht([]))]}),[[''],[],['?.......'.repeat(8),'?.......'.repeat(7)+'........'],['?.......'.repeat(7)+'.......?'],['',''],'25#*'])
  // 3 · Spielen: Die Figur in der Hand zählt nicht, der Zug des Bots leuchtet
  await p.evaluate(()=>{__a=['d7d5','g8f6'];neu();FB.stell('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR')});await setz(['e2','.']);await p.waitForTimeout(650);assert.equal(await san(),'');await setz(['e4','P']);await zuege('e4 d5');await licht('d5,d7','Zug des Bots');await shot('nachstellen');await setz(['d7','.'],['d5','p']);await licht('','Nachgestellt')
  // Schlagen: Abheben allein genügt nicht, auch wenn danach nur ein Schlagzug passt
  await setz(['e4','.']);await p.waitForTimeout(700);assert.equal(await san(),'e4 d5','Bauer in der Hand schlägt nicht'+at);await setz(['e4','P'],['d5','.'],['d5','p'],['e4','.']);await p.waitForTimeout(700);assert.equal(await san(),'e4 d5','Berührt und zurückgestellt schlägt nicht'+at);await setz(['e4','P'],['d5','.'],['e4','.'],['d5','P']);await zuege('e4 d5 exd5 Nf6')
  // Zwei Schlagzüge mit derselben Figur: Es zählt das Feld, das leer war
  await auf('4k3/8/8/3p1p2/4P3/8/8/4K3 w - - 0 1');await setz(['f5','.'],['e4','.'],['f5','P']);await zuege('exf5','zwei Ziele')
  // Der Gegner schlägt: Es leuchtet, bis deine Figur wirklich vom Feld war
  await auf('4k3/8/8/r7/8/8/P6P/4K3 w - - 0 1',['a5a2']);await setz(['h2','.'],['h3','P']);await zuege('h3 Rxa2');await licht('a2,a5','Der Bot schlägt');await setz(['a5','.']);await licht('a2,a5','Deine Figur steht noch da');await setz(['a2','.'],['a2','r']);await licht('','Geschlagen');await setz(['h3','.'],['h4','P']);await zuege('h3 Rxa2 h4')
  // Rochade, Schlagen im Vorübergehen, Umwandlung
  await auf('4k3/8/8/8/8/8/8/4K2R w K - 0 1');await setz(['e1','.'],['g1','K']);await licht('f1,h1','Turm der Rochade');await setz(['h1','.'],['f1','R']);await zuege('O-O')
  await auf('4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1');await setz(['e5','.'],['d6','P']);await licht('d5','Bauer im Vorübergehen');await setz(['d5','.']);await zuege('exd6')
  await auf('7k/P7/8/8/8/8/8/K7 w - - 0 1');await setz(['a7','.'],['a8',blind?'Q':'P']);await zuege('a8=Q+')
  // 4 · Der letzte Zug leuchtet auch dann, wenn er die Partie beendet. Danach räumst du ungestört auf
  await auf('1r4k1/8/8/8/8/8/P5PP/7K w - - 0 1',['b8b1']);await setz(['a2','.'],['a3','P']);await zuege('a3 Rb1#');assert.equal(await p.evaluate(()=>game.game_over()&&ebSpiel()===null),true);await licht('b1,b8','Matt leuchtet');await setz(['b8','.']);await licht('b1,b8','Turm in der Hand');await setz(['b1','r']);await licht('','Letzter Zug nachgestellt');await setz(['a3','.'],['h1','.'],['g2','.']);await p.waitForTimeout(150);await licht('','Aufräumen');assert.equal(await text(),'')
  // 5 · Nach einer Unterbrechung bleibt die Partie im Brett: kein „neue Partie“
  await auf('4k3/8/8/8/8/8/4P3/4K3 w - - 0 1');await p.evaluate(()=>{BG.pausen=[40,40];FB.sent=[];FB.dev.gatt.disconnect()});await p.waitForFunction(()=>BG.zustand==='an'&&BG.stellung);assert.deepEqual(await p.evaluate(()=>FB.sent.slice(0,2)),blind?['30#R*']:['V56','S53']);await setz(['e2','.'],['e4','P']);await zuege('e4','nach der Unterbrechung');assert.equal(await p.evaluate(()=>!!FB.eilig),false,'Zwischen zwei Befehlen liegt eine Pause')
  // 6 · Zeit abgelaufen: Gewinnen kann nur, wer noch mattsetzen könnte
  assert.deepEqual(await p.evaluate(()=>[['4k3/8/8/8/8/8/P7/4K3','b'],['4k3/8/8/8/8/8/P7/4K3','w'],['4k1n1/8/8/8/8/8/P7/4K3','b'],['4k1n1/8/8/8/8/8/Q7/4K3','b'],['4knn1/8/8/8/8/8/Q7/4K3','b'],['4kb2/8/8/8/8/8/Q7/4K3','b'],['4kb2/8/8/8/8/8/P7/4K3','b'],['4kb2/8/8/8/8/8/8/2B1K3','b'],['4kb2/8/8/8/8/8/8/4KB2','b'],['4kbb1/8/8/8/8/8/Q7/4K3','b'],['4k3/8/8/8/8/8/8/R3K3','w']].map(([f,c])=>ckKannMatt(new Chess(f+' w - - 0 1'),c))),[false,true,true,false,true,false,true,false,true,true,true])
  for(const [fen,res,zeile] of [['4k3/8/8/8/8/8/P7/4K3 w - - 0 1','1/2-1/2','Zeit abgelaufen – remis'],['r3k3/8/8/8/8/8/P7/4K3 w - - 0 1','0-1','Zeit abgelaufen – ']]){await p.evaluate(f=>{spStart(spOpp('lotte'),'w','300+0');game.load(f);thinking=false;CK.t={w:-1,b:9e5};CK.run='w';CK.last=performance.now();ckTick();window.__msg=$('msg').textContent},fen);assert.deepEqual(await p.evaluate(()=>[PG.over?.res,PG.over?.why,hjEloRes()]),[res,'time',res],fen);const m=await p.evaluate(()=>__msg);assert.ok(m.startsWith(zeile),zeile+' statt '+m+at)}
  assert.deepEqual(errors,[])
 }catch(e){throw Object.assign(e,{message:e.message+at+' '+errors.join('\n')})}finally{await p.close()}
}
