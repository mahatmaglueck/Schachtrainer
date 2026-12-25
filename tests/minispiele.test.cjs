// Regeln und Gegner der Minispiele (src/app/43-minispiele.js) ohne Browser prüfen.
// Aufruf: node --test tests/minispiele.test.cjs
const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),vm=require('vm'),path=require('path');
const R=path.join(__dirname,'..');
const ctx={console,Math,JSON,performance,setTimeout,EXTM:[],extG(){},extTap(){},extCard(){},$:()=>({onclick:null}),hjOverview(){},hjRenderCh(){},oTab(){},stT:a=>a[0],HJ:{s:{}},HCH:[{id:'dorf'},{id:'bruecke'},{id:'festung'}],CHARS:[]};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(R+'/src/vendor/chess.js','utf8').replace(/^export\s+/m,'')+'\nthis.Chess=Chess;',ctx);
// Titel, Regeln und Einleitungen kommen aus inhalte/geschichten/minispiele, src/build.py legt sie ins Programm
vm.runInContext(/^const GESCHICHTEN=.*$/m.exec(fs.readFileSync(R+'/js/st-app.js','utf8'))[0],ctx);
vm.runInContext(fs.readFileSync(R+'/src/app/42c-naschen.js','utf8')+'\n'+fs.readFileSync(R+'/src/app/42d-rennen.js','utf8')+'\n'+fs.readFileSync(R+'/src/app/42e-knobeln.js','utf8')+'\n'+fs.readFileSync(R+'/src/app/43-minispiele.js','utf8')+'\nObject.assign(this,{KN,KN_STEPS,knSet,knGame,knTour,reIn,RE,RE_STEPS,RE_LAUF,reGame,reSet,rePar,reTable,NA,NA_SOLO,naGame,naSet,naPar,naBot,naKey,naSq,naStars,MG,mgMoves,mgResult,mgPass,mgBotMove,mgLadder});',ctx);
const {Chess,MG,mgMoves,mgResult,mgPass,mgBotMove}=ctx;
test('Bauernlauf: Start hat 16 Züge, Umwandlung gewinnt',()=>{
 const g=new Chess(MG.bauern.fen);assert.strictEqual(mgMoves('bauern',g).length,16);
 const h=new Chess('8/P7/8/8/8/8/7p/8 w - - 0 1');const m=h.move({from:'a7',to:'a8',promotion:'q'});assert.strictEqual(mgResult('bauern',h,m),'w')});
test('Bauernlauf: wer keine Bauern oder keinen Zug hat, verliert',()=>{
 assert.strictEqual(mgResult('bauern',new Chess('8/8/8/8/8/8/P7/8 b - - 0 1'),null),'w');
 assert.strictEqual(mgResult('bauern',new Chess('8/8/8/8/p7/P7/8/8 w - - 0 1'),null),'b')});
test('King of the Hill: König im Zentrum gewinnt',()=>{
 const g=new Chess('4k3/8/8/8/8/3K4/8/8 w - - 0 1');const m=g.move('Kd4');assert.strictEqual(mgResult('huegel',g,m),'w')});
test('Würfelschach: nur die gewürfelte Figur, im Schach alle Züge, Aussetzen wechselt die Seite',()=>{
 const g=new Chess(MG.wuerfel.fen);assert.strictEqual(mgMoves('wuerfel',g,'n').length,4);assert.strictEqual(mgMoves('wuerfel',g,'b').length,0);
 const c=new Chess('4k3/8/8/8/8/8/3PPP2/R3K2r w - - 0 1');assert.ok(c.in_check());assert.strictEqual(mgMoves('wuerfel',c,'p').length,mgMoves('wuerfel',c,null).length);
 mgPass(g);assert.strictEqual(g.turn(),'b')});
test('Gegner findet den Gewinnzug',()=>{
 const g=new Chess('8/8/8/8/8/8/p6P/8 b - - 0 1');
 for(let i=0;i<10;i++){const m=mgBotMove('bauern',g,2);assert.strictEqual(m.to,'a1')}
 const h=new Chess('8/8/4k3/8/8/8/8/K7 b - - 0 1');for(let i=0;i<10;i++)assert.ok(['d5','e5'].includes(mgBotMove('huegel',h,2).to))});
test('Vorteil verwerten: Remis zählt als Niederlage; Überleben: Remis besteht',()=>{
 const g=new Chess('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1');assert.ok(g.in_stalemate());
 assert.strictEqual(mgResult('vorteil',g,null),'b');assert.strictEqual(mgResult('ueberleben',g,null),'w');
 assert.strictEqual(mgMoves('vorteil',new Chess(MG.vorteil.fen)).length,20)});
test('Sechs Stufen: jede höhere gewinnt öfter gegen die niedrigere',()=>{
 // Bauernlauf rechnet am schnellsten. Seiten wechseln, damit der Anzug nicht entscheidet.
 const duel=(hi,lo,n)=>{let w=0;for(let k=0;k<n;k++){const g=new Chess(MG.bauern.fen),a=k%2?'w':'b';let r=null
  while(!r){const m=mgBotMove('bauern',g,g.turn()===a?hi:lo);if(!m){r=g.turn()==='w'?'b':'w';break}g.move(m);r=mgResult('bauern',g,m)}if(r===a)w++}return w/n}
 for(const [hi,lo] of [[3,1],[5,2],[2.5,1]])assert.ok(duel(hi,lo,30)>.6,hi+' gegen '+lo)});
test('Leiter: aufsteigend, keine zwei gleich, in der Höhle zuerst der Schatten',()=>{
 const C=[['vera',1900],['lotte',600],['schatten',1300],['geheim',100,1],['ben',900]].map(([id,elo,hid])=>({id,elo,hid}));ctx.CHARS.splice(0,99,...C)
 const L=ctx.mgLadder('bauern');assert.deepStrictEqual([...L.map(x=>x.c.id)],['lotte','ben','vera']);assert.deepStrictEqual([...L.map(x=>x.lvl)],[1,3.5,6])
 assert.strictEqual(ctx.mgLadder('ueberleben')[0].c.id,'schatten')});
// ---------- Naschspiele (42c-naschen.js) ----------
const {NA,NA_SOLO,naGame,naSet,naPar,naBot,naKey,naSq,naStars}=ctx,DUEL=Object.keys(NA).filter(id=>!NA[id].solo)
const men=o=>Object.entries(o).map(([k,v])=>({q:naSq(k),c:v[0],t:v[1]})),food=(...L)=>L.map(k=>[naSq(k.slice(0,2)),k[2]||'f']),to=g=>Array.from(g.moves(),m=>m.to).sort().join()
test('Naschen: Züge wie im Schach, ein Stück beendet den Zug',()=>{
 assert.equal(to(naGame({men:men({b1:'wn',g8:'bn'}),food:food('c3')})),'a3,c3,d2')
 const g=naGame({men:men({a1:'wr',h8:'br'}),food:food('a3','c1')});assert.equal(to(g),'a2,a3,b1,c1');assert.equal(g.moves().find(m=>m.to==='a3').flags,'c')
 assert.equal(g.fen(),'7r/8/8/8/8/8/8/R7 w - - 0 1')})
test('Naschen: Könige berühren sich nie, eigene Figuren versperren, fremde Bärchen auch',()=>{
 assert.equal(to(naGame({men:men({e4:'wk',e6:'bk'}),food:[]})),'d3,d4,e3,f3,f4')
 assert.equal(to(naGame({own:true,men:men({a1:'wk',h8:'bk'}),food:food('a2w','b1b')})),'a2,b2')
 assert.ok(!to(naGame({men:men({a1:'wr',b1:'wr',d8:'bq'}),food:food('h5')})).split(',').includes('b1'))})
test('Naschen: gewinnen durch Fangen, Mehrheit oder eigene Sorte, sonst wird gezählt',()=>{
 let g=naGame({men:men({a1:'wr',a8:'br'}),food:food('c3','d4')});g.move({from:'a1',to:'a8'});assert.equal(g.result(),'w')
 g=naGame({men:men({a1:'wr',h8:'br'}),food:food('a2','a3','d4')});assert.equal(g.result(),null);g.move({from:'a1',to:'a2'});assert.equal(g.result(),null);g.move({from:'h8',to:'h7'});g.move({from:'a2',to:'a3'});assert.equal(g.result(),'w')
 g=naGame({own:true,men:men({a1:'wk',h8:'bk'}),food:food('a2w','h2b')});g.move({from:'a1',to:'a2'});assert.equal(g.result(),'w')
 g=naGame({men:men({a1:'wr',h8:'br'}),food:food('d4','e5')});for(let i=0;i<5;i++){g.move({from:'a1',to:'a2'});g.move({from:'h8',to:'h7'});g.move({from:'a2',to:'a1'});g.move({from:'h7',to:'h8'})}assert.equal(g.result(),'d')})
test('Naschen: Zurücknehmen stellt alles wieder her',()=>{
 for(const id of DUEL){const g=naGame(naSet(id,1)),was=[],show=()=>JSON.stringify([g.fen(),[...g.na.food].sort(),g.na.score,g.na.quiet]);for(let i=0;i<30&&!g.result();i++){was.push(show());const L=g.moves();g.move(L[i*7%L.length])}while(was.length){g.undo();assert.equal(show(),was.pop(),id)}}})
test('Kuchen: der kürzeste Weg stimmt, jede Stufe ist lösbar',()=>{
 assert.equal(naPar('r',naSq('a1'),['a5','e5'].map(naSq)),2);assert.equal(naPar('r',naSq('a1'),[naSq('c3')]),2);assert.equal(naPar('b',naSq('a1'),[naSq('a2')]),null);assert.equal(naPar('n',naSq('a1'),[naSq('b2')]),4);assert.equal(naPar('k',naSq('a1'),[naSq('h8')]),7)
 NA_SOLO.forEach(([t,n],i)=>{for(let k=0;k<6;k++){const s=naSet('kuchen',i+1);assert.equal(s.men[0].t,t);assert.equal(s.food.length,n);assert.ok(s.par>=n&&s.par<=n*3,t+n+': '+s.par)
  // Gegenprobe: ein anderer Weg zum selben Ergebnis, erschöpfende Suche mit begrenzter Tiefe
  if(n<=4){const g=naGame(s),go=d=>g.result()?true:d?g.moves().some(m=>{g.move(m);const r=go(d-1);g.undo();return r}):false;if(s.par<=4){assert.equal(go(s.par),true);assert.equal(go(s.par-1),false)}}}})
 assert.deepEqual([3,4,5,6].map(mine=>naStars({mine,set:{par:3},g:{na:{solo:true}}})),[3,2,2,1])})
test('Naschen gegeneinander: gleiche Wege für beide, kein Bissen und kein Schlag im ersten Zug',()=>{
 for(const id of DUEL)for(let k=0;k<20;k++){const s=naSet(id,1),at=new Map(s.food);assert.equal(at.size,NA[id].pairs*2);for(const [q,c] of at){const r=at.get(id==='zwei'?q^7:63-q);assert.equal(r,c==='w'?'b':c==='b'?'w':'f',id)}assert.ok(naGame(s).moves().every(m=>m.flags==='n'),id)}})
test('Naschgegner: höhere Stufen gewinnen, und jede Partie endet',()=>{
 for(const id of DUEL){let good=0,bad=0
  for(let k=0;k<12;k++){const g=naGame(naSet(id,1)),strong=k%2?'w':'b';let r=null,n=0;while(!(r=g.result())&&n++<200)g.move(naBot(g,g.turn()===strong?4:1));assert.ok(r,id+' endet');if(r===strong)good++;else if(r!=='d')bad++}
  assert.ok(good>bad,`${id}: ${good} zu ${bad}`)}})
// ---------- Rennen und Jagen (42d-rennen.js) ----------
const {RE,RE_STEPS,RE_LAUF,reGame,reSet,rePar,reTable}=ctx,re=(kind,o,x={})=>reGame({kind,men:men(o),...x}),go=(g,...L)=>L.forEach(m=>assert.ok(g.move({from:m.slice(0,2),to:m.slice(2)}),m))
test('Rennen: Ziele der fünf Spiele, Gewinnen und Verlieren',()=>{
 let g=re('lauf',{a7:'wk',h5:'bk'});assert.equal(g.result(),null);go(g,'a7a8');assert.equal(g.result(),'w')
 g=re('lauf',{a5:'wk',h2:'bk'});go(g,'a5a6','h2h1');assert.equal(g.result(),'b');assert.ok(!to(re('lauf',{e4:'wk',e6:'bk'})).includes('5'),'Könige stehen nie nebeneinander')
 g=re('kaefig',{c1:'wq',a8:'bk'});go(g,'c1c7');assert.equal(g.result(),'w','Kein Feld mehr');g=re('kaefig',{b1:'wq',a3:'bk'});go(g,'b1b3');go(g,'a3b3');assert.equal(g.result(),'b','Dame geschlagen');g=re('kaefig',{h8:'wq',a2:'bk'});go(g,'h8h7','a2a1');assert.equal(g.result(),'b')
 assert.equal(to((g=>(go(g,'d1d4'),g))(re('kaefig',{d1:'wq',e6:'bk'}))),'e7,f5,f7','Der König meidet angegriffene Felder')
 g=re('herde',{a7:'wp',h1:'br'});go(g,'a7a8');assert.equal(g.result(),'w');g=re('herde',{a2:'wp',h3:'br'});assert.equal(to(g),'a3,a4');go(g,'a2a3','h3a3');assert.equal(g.result(),'b')
 g=re('jagd',{a1:'wr',a2:'bp'});go(g,'a1a2');assert.equal(g.result(),'w');g=re('jagd',{h8:'wr',a2:'bp'});go(g,'h8h7','a2a1');assert.equal(g.result(),'b')
 g=re('schafe',{b2:'ws',d2:'ws',f2:'ws',h2:'ws',e7:'bf'});assert.equal(to(g),'a3,c3,c3,e3,e3,g3,g3');go(g,'b2a3');assert.equal(to(g),'d6,d8,f6,f8');g=re('schafe',{b6:'ws',a7:'bf'});assert.equal(g.result(),null);g=re('schafe',{h2:'ws',b7:'ws',a8:'bf'});go(g,'h2g3');assert.equal(g.result(),'w');g=re('schafe',{c5:'ws',d4:'bf'});assert.equal(g.result(),'b','Vorbei')})
test('Rennen: Zurücknehmen stellt alles wieder her, jede Partie endet',()=>{
 for(const id of Object.keys(RE).filter(id=>!RE[id].solo)){const g=reGame(reSet(id,1)),show=()=>JSON.stringify([g.fen(),g.na.quiet,g.na.men]),was=[];let i=0;while(!g.result()&&i<400){was.push(show());const L=g.moves();g.move(L[i++*7%L.length])}assert.ok(g.result(),id);while(was.length){g.undo();assert.equal(show(),was.pop(),id)}}})
test('Königslauf: Weiß kann immer gewinnen, aber nicht nur geradeaus. Starke Gegner nutzen jeden Fehler',()=>{
 const T=reTable();for(const [w,b] of RE_LAUF)assert.equal(T.v(naSq(w),naSq(b),0),1,w+b)
 const run=(a,b)=>{let w=0;for(let k=0;k<60;k++){const g=reGame(reSet('lauf',1));let r;while(!(r=g.result()))g.move(naBot(g,g.turn()==='w'?a:b));if(r==='w')w++}return w/60}
 assert.equal(run(6,6),1);assert.ok(run(1,6)<.3);assert.ok(run(1,1)>.9,'Lotte ist zu schlagen')})
test('Allein: jede Aufgabe ist lösbar, der kürzeste Weg stimmt',()=>{
 for(const id of ['mauer','platz','tausch'])RE_STEPS[id].forEach((d,i)=>{for(let k=0;k<(id==='tausch'?1:3);k++){const s=reSet(id,i+1),g=reGame(s);assert.ok(s.par>=2&&s.par<=16,id+(i+1)+': '+s.par);if(d.par)assert.ok(s.par>=d.par[0]-1&&s.par<=d.par[1]+1,id+(i+1)+': '+s.par);assert.equal(g.result(),null)
  // Gegenprobe über die Spielregeln selbst: in par Zügen lösbar, in einem weniger nicht
  if(s.par<=4){const deep=n=>g.result()?true:n?g.moves().some(m=>{g.move(m);const r=deep(n-1);g.undo();return r}):false;assert.equal(deep(s.par),true,id);assert.equal(deep(s.par-1),false,id)}}})
 assert.equal(rePar({men:men({a1:'wn',c1:'wn',a3:'bn',c3:'bn'}),wall:[...Array(64).keys()].filter(q=>(q&7)>2||q<40),home:[{q:naSq('a3'),c:'w',t:'n'},{q:naSq('c3'),c:'w',t:'n'},{q:naSq('a1'),c:'b',t:'n'},{q:naSq('c1'),c:'b',t:'n'}]}),16,'Der bekannte Springertausch braucht 16 Züge')
 // Mauern: Nur der Springer kommt darüber, alle anderen halten davor.
 assert.equal(to(reGame({kind:'mauer',solo:true,men:men({a1:'wr'}),food:[[naSq('h8'),'f']],wall:[naSq('a3'),naSq('b1')]})),'a2');assert.ok(to(reGame({kind:'mauer',solo:true,men:men({a1:'wn'}),food:[[naSq('h8'),'f']],wall:['a2','b1','b2'].map(naSq)})).includes('b3'))})
test('Jagd: Gegen schwache Gegner gewinnt man, gegen den stärksten bleibt eine Chance',()=>{
 // Bei acht Partien ging der Zufall bei Schafe zwei von hundert Mal schief, bei Herde (95 % Siege) etwa einmal in 2000 Läufen, obwohl alles stimmt.
 // Deshalb spielen beide öfter. Jagd braucht lange und gewann 342 von 342 Partien.
 for(const [id,hi,runs] of [['schafe',5,60],['jagd',4,8],['herde',4,24]]){let w=0;const t=Date.now();let k=0;for(;k<runs&&Date.now()-t<9000;k++){const g=reGame(reSet(id,1));let r,n=0;while(!(r=g.result())&&n++<220)g.move(naBot(g,g.turn()==='w'?hi:1));if(r==='w')w++}assert.ok(w>k/2,`${id}: ${w} von ${k}`)}})
// ---------- Knobeln (42e-knobeln.js) ----------
const {KN,KN_STEPS,knSet,knGame,knTour,reIn}=ctx
test('Knobeln: Aufstellen ist lösbar, „Alles im Blick“ mit einer Figur weniger nicht',()=>{
 // Vollständige Suche bis 6×6. Größere Bretter: bekannte Lösung einsetzen.
 const solve=(kind,d,n)=>{const F=reIn(d.box),G=L=>knGame({kind,box:d.box,t:d.t,n,men:L.map(q=>({q,c:'w',t:d.t}))}),go=(i,L)=>{if(L.length===n)return G(L).result()==='w';for(let k=i;k<F.length;k++){const N=[...L,F[k]];if(kind==='frieden'&&G(N).clash().length)continue;if(go(k+1,N))return true}return false};return go(0,[])}
 for(const d of KN_STEPS.frieden)assert.ok(solve('frieden',d,d.n),d.t+d.n)
 for(const d of KN_STEPS.wache)if(d.box[2]<6||d.n<4&&d.box[2]<7){assert.ok(solve('wache',d,d.n),d.t+d.n);assert.ok(!solve('wache',d,d.n-1),d.t+d.n+' geht mit weniger')}
 assert.equal(knGame({...knSet('wache',10),men:men({f2:'wq',b7:'wq',d4:'wq',a3:'wq',g6:'wq'})}).result(),'w','Fünf Damen bewachen das ganze Brett')})
test('Knobeln: Antippen stellt hin und nimmt weg, Streit und unbewachte Felder stimmen',()=>{
 const g=knGame({kind:'frieden',box:[0,0,8,8],t:'r',n:2,men:[]});assert.deepEqual([g.tap('a1'),g.tap('a5'),g.tap('b2')].map(x=>Object.keys(x)[0]),['on','on','full']);assert.equal(g.clash().length,2);assert.equal(g.result(),null);g.tap('a5');g.tap('b2');assert.equal(g.result(),'w')
 const w=knGame({kind:'wache',box:[2,2,3,3],t:'k',n:1,men:[]});w.tap('c6');assert.equal(w.left(),5);assert.equal(w.tap('a1'),null,'Außerhalb des Felds');w.tap('c6');w.tap('d5');assert.equal(w.result(),'w')})
test('Wer steckt wo: Die Zahl zählt Angreifer, Figuren verstellen einander den Weg',()=>{
 const g=knGame({kind:'suche',box:[0,0,8,8],men:[],hid:men({a1:'br',a4:'bn'})});assert.equal(g.tap('a8').n,0,'Der Springer steht im Weg');assert.equal(g.tap('a3').n,1);assert.equal(g.tap('b2').n,1);assert.equal(g.tap('c3').n,1);assert.equal(g.tap('c3'),null,'Zweimal fragen kostet nichts');assert.ok(g.tap('a4').hit);assert.equal(g.tap('a7').n,0);assert.equal(g.result(),null);g.tap('a1');assert.equal(g.result(),'w')
 KN_STEPS.suche.forEach((d,i)=>{const s=knSet('suche',i+1);assert.equal(s.hid.length,d.p.length);assert.equal(new Set(s.hid.map(m=>m.q)).size,d.p.length)})})
test('Springerreise: von jedem Start gibt es einen Weg, besuchte Felder sind gesperrt',()=>{
 KN_STEPS.reise.forEach((d,i)=>{for(let k=0;k<3;k++){const s=knSet('reise',i+1),g=knGame(s),way=knTour(s.men[0].q,g.free);assert.ok(way,'Stufe '+(i+1));for(const q of way.slice(1))assert.ok(g.move({from:naKey(g.na.men[0].q),to:naKey(q)}));assert.equal(g.result(),'w');assert.equal(g.history().length,s.par)}})
 const g=knGame({kind:'reise',box:[0,5,3,3],hole:[],men:men({a1:'wn'})});go(g,'a1b3','b3c1');assert.ok(!to(g).includes('b3'));assert.equal(g.left(),6)})
