/* ================= Minispiele: Bauernkloppe, King of the Hill, Würfelschach =================
   Kleine Schachvarianten als Stationen der Reise auf dem Hauptbrett.
   Gespielt wird auf dem normalen Spielbrett (Modus 'mini'): Eine Figur der Geschichte ist der Gegner,
   dein aktueller Trainer erklärt Regeln und gibt Tipps. Fortschritt: HJ.s.mg[id] = {w,st,best,seen}.
   Minispiele sind Nebenabenteuer (43b-nebenabenteuer.js): Beim ersten Start erzählen place/story/task die Geschichte,
   danach geht es direkt ans Brett; tip steht dort immer. */
const MG_PV={p:100,n:300,b:310,r:500,q:900,k:0};
const MG_CENTER=['d4','e4','d5','e5'];
const MG_DICE=['p','n','b','r','q','k'];
/* Stationen: Kapitel, Gegner aus der Geschichte, Grenze für den schnellen Sieg */
const MG={
 bauern:{ico:'pawn',ch:'dorf',opp:'lotte',fen:'8/pppppppp/8/8/8/8/PPPPPPPP/8 w - - 0 1',fast:12,
  t:['Bauernkloppe','Pawn war'],
  line:['Diesmal komme ich mit meinen Bauern durch!','This time my pawns are getting through!'],
  place:['Bauernhain','Bauernhain'],
  story:[['Im Schwarzen Springer klappert es unter dem Tisch. Lotte fischt den letzten Springer aus dem Brotkorb. „Da bleibst du jetzt.“ Auf dem Brett stehen nur noch die Bauern.','Something rattles under the table at the Black Knight. Lotte fishes the last knight out of the bread basket. “You’re staying in there now.” Only the pawns are left on the board.'],
   ['„Na, {n}? Wer ist zuerst drüben?“ Lotte tippt auf die letzte Reihe. „Ich zähle schon mal meine Schritte.“','“Well, {n}? Who gets across first?” Lotte taps the last rank. “I’m already counting my steps.”']],
  task:['Sei vor Lotte am Ziel. Bring einen Bauern auf die letzte Reihe.','Get there before Lotte. Bring a pawn to the last rank.'],
  tip:['Zähle die Schritte bis zum Ziel. Welcher Bauer hat freie Bahn?','Count the steps to the goal. Which pawn has a clear path?'],
  r:['Nur Bauern! Wer zuerst einen Bauern auf die letzte Reihe bringt, gewinnt. Wer keinen Zug mehr hat oder alle Bauern verliert, verliert.','Pawns only! The first to get a pawn to the last rank wins. Whoever has no move left or loses all pawns loses.'],
  tips:[['Bauern schlagen schräg nach vorn. Ein Bauer, den kein gegnerischer Bauer mehr aufhalten kann, heißt Freibauer.','Pawns capture diagonally forward. A pawn no enemy pawn can stop any more is called a passed pawn.'],
   ['Zähle die Züge bis zur letzten Reihe: Wer im Rennen weniger braucht, gewinnt.','Count the moves to the last rank: whoever needs fewer wins the race.'],
   ['Ein Durchbruch hilft oft: Opfere einen Bauern, damit ein anderer frei wird.','A breakthrough often helps: give up one pawn so another one gets free.'],
   ['Halte deine Bauern zusammen – nebeneinander decken sie sich gegenseitig.','Keep your pawns together – side by side they protect each other.']],
  learn:['Bauern führen, Durchbrüche, Umwandlung','Pawn play, breakthroughs, promotion']},
 wuerfel:{ico:'sparkle',ch:'bruecke',opp:'ben',fen:'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',fast:30,
  t:['Würfelschach','Dice chess'],
  line:['Würfel her! Ein Ritter nimmt jeden Wurf mit Würde.','Hand me the die! A knight takes every roll with dignity.'],
  place:['Gambit-Brücke','Gambit Bridge'],
  story:[['Ein Holzwürfel hüpft über die Planken. Ben fängt ihn mit dem Helm auf. „Gerettet! Ein Ritter lässt doch keinen Würfel in die Schlucht fallen.“','A wooden die bounces across the planks. Ben catches it with his helmet. “Saved! A knight never lets a die fall into the gorge.”'],
   ['Er hebt den Helm. „Eine Drei! Mein Läufer ist dran. Und ausgerechnet dem steht ein Bauer im Weg.“','He lifts the helmet. “A three! My bishop’s turn. And of all things, a pawn is in its way.”']],
  task:['Zieh die gewürfelte Figur und setz Ben matt. Kann sie nicht ziehen, setzt du aus. Im Schach darfst du dich mit jedem legalen Zug retten.','Move the piece you rolled and checkmate Ben. If it can’t move, you skip your turn. In check you may escape with any legal move.'],
  tip:['Mach früh Platz für Läufer und Dame. Dann kannst du mehr Würfe nutzen.','Make room for bishops and queen early. Then you can use more of your rolls.'],
  r:['Vor jedem Zug wird gewürfelt: 1 Bauer, 2 Springer, 3 Läufer, 4 Turm, 5 Dame, 6 König. Du ziehst mit dieser Figur. Geht das nicht, setzt du aus. Im Schach darfst du jede Figur ziehen. Gewonnen wird durch Matt.','Roll before each move: 1 pawn, 2 knight, 3 bishop, 4 rook, 5 queen, 6 king. You move that piece. If you can’t, you skip your turn. In check you may move any piece. Checkmate wins.'],
  tips:[['Öffne früh Linien für Läufer und Dame – sonst verfallen viele Würfe.','Open lines for bishops and queen early – otherwise many rolls are wasted.'],
   ['Lass keine Figur ungedeckt stehen: Vielleicht würfelt der Gegner genau die Figur, die schlagen kann.','Don’t leave pieces unprotected: your opponent may roll exactly the piece that can capture.'],
   ['Schach geben lohnt sich doppelt: Der Gegner muss sich verteidigen, egal was er würfelt.','Giving check pays twice: your opponent has to defend, whatever they roll.']],
  learn:['Wie jede Figur zieht, Chancen nutzen','How each piece moves, seizing chances']},
 huegel:{ico:'crown',ch:'festung',opp:'mira',fen:'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',fast:25,
  t:['King of the Hill','King of the Hill'],
  line:['Die Mitte gehört dem, der warten kann.','The centre belongs to whoever can wait.'],
  place:['Die geduldige Festung','The patient fortress'],
  story:[['Im Nebel siehst du vier helle Steine im Burghof. Mira wischt mit dem Ärmel den Tau von einem davon. „Hier hat die Sonne zuerst geschienen.“','In the fog you see four pale stones in the castle yard. Mira wipes the dew off one of them with her sleeve. “This is where the sun shone first.”'],
   ['Sie nimmt ihren König in die Hand. „Meiner mag die Wärme auch.“','She picks up her king. “Mine likes the warmth too.”']],
  task:['Bring deinen König sicher nach d4, e4, d5 oder e5. Auch Matt gewinnt.','Bring your king safely to d4, e4, d5 or e5. Checkmate wins too.'],
  tip:['Prüfe zuerst, welche Felder Mira angreift. Lass deine Figuren den Weg sichern.','First check which squares Mira attacks. Let your pieces secure the way.'],
  r:['Normales Schach – aber du gewinnst auch, wenn dein König sicher eines der vier Zentrumsfelder d4, e4, d5 oder e5 erreicht.','Normal chess – but you also win when your king safely reaches one of the four centre squares d4, e4, d5 or e5.'],
  tips:[['Besetze das Zentrum mit Bauern und Springern – dann kommt der gegnerische König nicht hin.','Occupy the centre with pawns and knights – then the enemy king can’t get there.'],
   ['Dein König braucht Begleitung: erst Figuren entwickeln, dann marschieren.','Your king needs an escort: develop your pieces first, then march.'],
   ['Behalte den gegnerischen König im Auge – er darf auch auf den Hügel.','Keep an eye on the enemy king – it may climb the hill too.']],
  learn:['Zentrum, Königsaktivität, Felder kontrollieren','The centre, king activity, controlling squares']},
 vorteil:{ico:'target',ch:'weg',opp:'vera',fen:'rnbqkb1r/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',fast:40,
  t:['Vorteil verwerten','Convert the advantage'],
  line:['Ein kleiner Vorteil reicht. Man muss ihn nur behalten.','A small advantage is enough. You just have to keep it.'],
  place:['Der lange Weg','The long road'],
  story:[['Unter einer Pappel schüttelt Vera ein Blatt aus ihrer Tasche. Ein kleiner Holzspringer fällt mit ins Gras. „Da bist du ja. Du bist den ganzen Weg mitgefahren.“','Under a poplar Vera shakes a leaf out of her bag. A small wooden knight falls into the grass with it. “There you are. You’ve come along the whole way.”'],
   ['Sie stellt ihn auf deine Seite. „Jetzt würde ich gern sehen, was er auf eigenen Beinen kann.“','She puts it on your side. “Now I’d like to see what it can do on its own legs.”']],
  task:['Du hast einen Springer mehr. Setz Vera matt. Ein Remis reicht hier nicht.','You are a knight up. Checkmate Vera. A draw is not enough here.'],
  tip:['Tausche gleichwertige Figuren, wenn dein Vorteil dabei erhalten bleibt. Achte am Ende auf Patt.','Trade equal pieces as long as your advantage stays. Watch out for stalemate at the end.'],
  r:['Du hast einen Springer mehr. Gewinn die Partie – nur Matt zählt. Remis ist hier eine Niederlage.','You are a knight up. Win the game – only checkmate counts. A draw counts as a loss here.'],
  tips:[['Tausche Figuren, nicht Bauern: Je weniger Material auf dem Brett, desto mehr zählt deine Mehrfigur.','Trade pieces, not pawns: the less material on the board, the more your extra piece counts.'],
   ['Erst sichern, dann angreifen: Lass nichts hängen – mit einer Figur mehr musst du nichts riskieren.','Secure first, then attack: leave nothing hanging – with an extra piece you don’t need to take risks.'],
   ['Bring alle Figuren ins Spiel. Ein Vorteil, der auf der Grundreihe steht, gewinnt nichts.','Bring every piece into play. An advantage sitting on the back rank wins nothing.']],
  learn:['Mehr Material sicher zum Sieg führen','Turn extra material into a win']},
 ueberleben:{ico:'shield',ch:'hoehle',opp:'schatten',fen:'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/R1BQKBNR w KQkq - 0 1',fast:15,
  t:['Überleben','Survive'],
  line:['Dein Schatten sagt nichts. Er stellt nur die Figuren auf.','Your shadow says nothing. It just sets up the pieces.'],
  place:['Höhle am Fuß der Nebelberge','Cave at the foot of the Mist Mountains'],
  story:[['In der Höhle tropft Wasser in eine Schale. Neben dem Brett liegt ein Springer. Du greifst nach ihm. Dein Schatten greift auch danach. Nur auf seiner Seite steht der Springer schon.','In the cave, water drips into a bowl. A knight lies next to the board. You reach for it. Your shadow reaches for it too. Only on its side is the knight already standing.'],
   ['Du zählst die Tropfen. Beim fünfzehnten klingt die Schale plötzlich wie eine kleine Glocke.','You count the drops. At the fifteenth, the bowl suddenly rings like a little bell.']],
  task:['Dir fehlt ein Springer. Halte 15 eigene Züge durch, ohne mattgesetzt zu werden.','You are a knight down. Hold out for 15 moves of your own without being checkmated.'],
  tip:['Schau vor jedem Zug, wo dein Schatten als Nächstes Schach geben könnte.','Before each move, look where your shadow could give check next.'],
  r:['Dir fehlt ein Springer. Halte 15 eigene Züge durch, ohne mattgesetzt zu werden – dann hast du bestanden.','You are a knight down. Hold out for 15 moves of your own without being checkmated – then you pass.'],
  tips:[['Verteidigen heißt: König in Sicherheit, Figuren gedeckt, keine Löcher.','Defending means: king safe, pieces protected, no holes.'],
   ['Tausche, wo es geht – jede getauschte Figur nimmt dem Angriff Kraft.','Trade where you can – every traded piece takes power out of the attack.'],
   ['Frag dich bei jedem gegnerischen Zug: Was droht jetzt?','After every enemy move ask: what is the threat now?']],
  learn:['Verteidigen, Drohungen erkennen','Defending, spotting threats']}};
const MG_IDS=Object.keys(MG);
const mgT=a=>stT(a);
/* ---------- Regeln ---------- */
function mgMoves(id,g,die){
 let ms=g.moves({verbose:true}).filter(m=>!m.promotion||m.promotion=='q');
 if(id=='wuerfel'&&die&&!g.in_check())ms=ms.filter(m=>m.piece==die);
 return ms}
function mgKingSq(g,c){const b=g.board();for(let r=0;r<8;r++)for(let f=0;f<8;f++){const p=b[r][f];if(p&&p.type=='k'&&p.color==c)return'abcdefgh'[f]+(8-r)}return null}
function mgCount(g,c){let n=0;g.board().forEach(r=>r.forEach(p=>{if(p&&p.color==c)n++}));return n}
/* Ergebnis nach dem letzten Zug: 'w' | 'b' | 'd' | null. last = der gerade gespielte Zug */
function mgResult(id,g,last,die){
 const me=g.turn(),op=me=='w'?'b':'w';
 if(id=='bauern'){
  if(last&&last.promotion)return last.color;
  if(!mgCount(g,me))return op;
  if(!mgMoves(id,g).length)return op;
  return null}
 if(id=='huegel'){
  if(last&&last.piece=='k'&&MG_CENTER.includes(last.to))return last.color;
  if(g.in_checkmate())return op;
  if(g.in_draw()||g.in_stalemate()||g.in_threefold_repetition())return'd';
  return null}
 if(g.in_checkmate())return op;
 if(g.in_draw()||g.in_stalemate()||g.in_threefold_repetition())return id=='vorteil'?'b':id=='ueberleben'?'w':'d';
 return null}
/* Aussetzen (Würfelschach): Zugrecht wechselt, en passant verfällt */
function mgPass(g){const f=g.fen().split(' ');f[1]=f[1]=='w'?'b':'w';f[3]='-';g.load(f.join(' '))}
/* ---------- Gegner: kleine Suche mit Bewertung je Spiel ---------- */
function mgEval(id,g,c){
 const b=g.board();let s=0;
 for(let r=0;r<8;r++)for(let f=0;f<8;f++){const p=b[r][f];if(!p)continue;const sg=p.color==c?1:-1;let v=MG_PV[p.type];
  if(id=='bauern'&&p.type=='p'){const adv=p.color=='w'?6-r:r-1;v+=adv*adv*12;
   let free=true;const dir=p.color=='w'?-1:1;for(let rr=r+dir;rr>=0&&rr<8;rr+=dir)for(const ff of[f-1,f,f+1])if(ff>=0&&ff<8){const q=b[rr][ff];if(q&&q.type=='p'&&q.color!=p.color)free=false}
   if(free)v+=40+adv*25}
  if(id=='huegel'&&p.type=='k'){const d=Math.max(Math.abs(3.5-f),Math.abs(3.5-r))-.5;v-=d*(25+ (32-mgCount(g,'w')-mgCount(g,'b'))*3)}
  s+=sg*v}
 return s}
/* Zug des Gegners. lvl 1–3 aus der Stärke der Figur (Elo). Im Würfelschach nur mit der gewürfelten Figur. */
function mgBotMove(id,g,lvl,die){
 const c=g.turn(),ms=mgMoves(id,g,die);if(!ms.length)return null;
 const depth=id=='wuerfel'?1:(lvl>=2?2:1);
 const sc=ms.map(m=>{g.move(m);const r=mgResult(id,g,m,die);let v;
  if(r)v=r=='d'?0:(r==c?1e6:-1e6);
  else{v=mgEval(id,g,c);
   if(depth>1){let worst=Infinity;const rs=mgMoves(id,g);for(const q of rs){g.move(q);const r2=mgResult(id,g,q);const e=r2?(r2=='d'?0:(r2==c?1e6:-1e6)):mgEval(id,g,c);g.undo();if(e<worst)worst=e;if(worst<=-1e6)break}if(rs.length)v=worst}
   else if(id=='wuerfel'||lvl<2){/* hängende Figur vermeiden: billigster Gegenschlag auf das Zielfeld */
    const caps=g.moves({verbose:true}).filter(q=>q.to==m.to);if(caps.length)v-=MG_PV[m.piece]*(lvl<2?.5:.9)}}
  g.undo();return{m,v}});
 sc.sort((a,b)=>b.v-a.v);
 const top=lvl<2?sc.filter(x=>x.v>=sc[0].v-60).slice(0,4):lvl<3?sc.filter(x=>x.v>=sc[0].v-25).slice(0,3):sc.filter(x=>x.v>=sc[0].v-5);
 return top[Math.floor(Math.random()*top.length)].m}
/* ---------- Fortschritt ---------- */
function mgState(id){HJ.s.mg=HJ.s.mg||{};return HJ.s.mg[id]=HJ.s.mg[id]||{w:0,st:0,best:0}}
function mgChIdx(id){return HCH.findIndex(c=>c.id==MG[id].ch)}
function mgOpen(id){
 try{if(ls.get('ot-stgall','')=='1')return true}catch(e){}
 const a=(()=>{try{return hjActive()}catch(e){return null}})();
 const cur=a?HCH.findIndex(c=>c.id==a.ch):HCH.length;
 return mgChIdx(id)<=cur}
function mgStars(id){return(HJ.s.mg&&HJ.s.mg[id]&&HJ.s.mg[id].st)||0}
/* Gegner: Figuren der Geschichte, die schon freigeschaltet sind. Stärke aus ihrer Elo. */
function mgOpps(){return CHARS.filter(c=>!c.hid&&!(typeof hjLocked=='function'&&hjLocked(c.id)))}
const mgLvl=c=>!c||c.elo<800?1:c.elo<1300?2:3;
function mgChar(){return CHARS.find(c=>c.id==MGS.opp)||CHARS[0]}
/* ---------- Spiel auf dem normalen Spielbrett (Modus 'mini') ---------- */
const MGS={rid:0};
EXTM.push('mini');
{const g0=extG;extG=function(){return mode=='mini'?MGS.g:g0()}}
{const t0=extTap;extTap=function(n){return mode=='mini'?mgTap(n):t0(n)}}
{const c0=extCard;extCard=function(){return mode=='mini'?mgCardMain():c0()}}
{const a=$('prepa').onclick,b=$('prepb').onclick;$('prepa').onclick=e=>mode=='mini'?mgBtnA():a(e);$('prepb').onclick=e=>mode=='mini'?mgQuit():b(e)}
const mgMyTurn=()=>mode=='mini'&&MGS.g&&!MGS.res&&!MGS.busy&&MGS.g.turn()=='w';
function mgDests(){const S=MGS,d=new Map();if(!mgMyTurn()||S.id=='wuerfel'&&!S.die)return d;
 mgMoves(S.id,S.g,S.die).forEach(m=>{if(!d.has(m.from))d.set(m.from,[]);d.get(m.from).push(m.to)});return d}
function mgMarks(){const m={};if(MGS.id=='huegel')MG_CENTER.forEach(k=>m[k]='mghill');return m}
const mgCo=(t,kind)=>{MGS.co=t;MGS.kind=kind||''};
const mgSay=(k,ev)=>{const c=mgChar();MGS.say=fillSay(pickOne(sayList(c,k)),c,ev||null);SP.lastSay=MGS.say};
function mgStart(id,oppId){
 const d=MG[id];if(!d)return;
 if(!mgOpen(id)){try{hjToast(stT(['Diese Station liegt weiter vorn auf deiner Reise.','This station lies further along your journey.']))}catch(e){}return}
 const ok=mgOpps().map(c=>c.id);let opp=oppId||ls.get('ot-mgopp-'+id,'')||d.opp;if(!ok.includes(opp))opp=ok.includes(d.opp)?d.opp:(ok[0]||CHARS[0].id);ls.set('ot-mgopp-'+id,opp);
 if(view!=='mini'){setView('mini');window.scrollTo(0,0)}
 extEnter('mini');flip=false;prevKey=null;
 Object.assign(MGS,{id,g:new Chess(d.fen),opp,die:null,res:null,mine:0,busy:false,tip:0,rid:MGS.rid+1});
 MGS.lvl=mgLvl(mgChar());mgSay('start');
 // Figurenzeile aus der Story-Bibel, nur beim Standardgegner der Geschichte.
 if(d.line&&opp===d.opp)MGS.say=mgT(d.line);
 mgCo(mgT(d.r)+' '+(id=='wuerfel'?stT(['Du bist Weiß – würfle für deinen ersten Zug.','You are White – roll for your first move.']):stT(['Du bist Weiß und beginnst.','You are White and move first.']))+(d.tip?' '+stT(['Tipp:','Tip:'])+' '+mgT(d.tip):''));
 mgOpponent();draw()}
function mgQuit(){
 if(mode!=='mini')return
 const id=MGS.id
 MGS.rid++
 setView('held')
 const tile=document.querySelector('#hview [data-mg="'+id+'"]')
 if(tile){tile.focus({preventScroll:true});tile.scrollIntoView?.({block:'center'});return}
 const head=document.querySelector('#hview #nbHead')||document.querySelector('#hview .jrTabs [aria-pressed="true"]')||document.querySelector('#hview #hjback')
 head?.focus({preventScroll:true})
}
function mgBtnA(){const S=MGS;if(S.id=='wuerfel'&&mgMyTurn()&&!S.die)mgRoll();else mgStart(S.id,S.opp)}
function mgTap(n){const S=MGS;if(!mgMyTurn())return;
 if(S.id=='wuerfel'&&!S.die){mgCo(stT(['Erst würfeln – unten auf „Würfeln“ tippen.','Roll first – tap “Roll” below.']));draw();return}
 const ms=mgMoves(S.id,S.g,S.die);
 if(sel){const m=ms.find(x=>x.from==sel&&x.to==n);if(m){sel=null;mgPlay(m);return}}
 sel=ms.some(x=>x.from==n)&&sel!=n?n:null;draw()}
function mgPlay(m){
 const S=MGS,mv=S.g.move({from:m.from,to:m.to,promotion:m.promotion?'q':undefined});if(!mv)return;
 if(mv.color=='w')S.mine++;S.die=null;sel=null;
 const r=mgResult(S.id,S.g,mv);if(r){mgEnd(r,mv);return}
 if(S.id=='ueberleben'&&mv.color=='w'&&S.mine>=15){mgEnd('w',mv);return}
 if(mv.color=='w'){mgTip(mv);S.busy=true;draw();const id=S.rid;setTimeout(()=>{if(mode=='mini'&&MGS.rid==id)mgBot()},REDUCED?150:550)}
 else{if(S.g.in_check())mgSay('check',{san:mv.san});mgTip(null);draw()}}
/* Tipp des Trainers nach einem Zug: erst die Lage, sonst einer der allgemeinen Tipps */
function mgTip(mv){
 const S=MGS,g=S.g,d=MG[S.id],c=mgChar();let t='';
 if(S.id=='bauern'){const b=g.board();let mine=null,his=null;
  for(let r=0;r<8;r++)for(let f=0;f<8;f++){const p=b[r][f];if(!p)continue;const dir=p.color=='w'?-1:1;let free=true;
   for(let rr=r+dir;rr>=0&&rr<8;rr+=dir)for(const ff of[f-1,f,f+1])if(ff>=0&&ff<8){const q=b[rr][ff];if(q&&q.color!=p.color)free=false}
   const sq='abcdefgh'[f]+(8-r),adv=p.color=='w'?6-r:r-1;if(free){if(p.color=='w'){if(!mine||adv>mine[1])mine=[sq,adv]}else if(!his||adv>his[1])his=[sq,adv]}}
  if(his&&(!mine||his[1]>=mine[1]))t=stT(['Achtung: {n} hat auf {s} einen freien Bauern. Halte ihn auf – oder sei schneller!','Watch out: {n} has a passed pawn on {s}. Stop it – or be faster!']).replace('{n}',c.n).replace('{s}',his[0]);
  else if(mine)t=stT(['Dein Bauer auf {s} ist frei – kein Bauer kann ihn mehr aufhalten. Schieb ihn!','Your pawn on {s} is passed – no pawn can stop it any more. Push it!']).replace('{s}',mine[0])}
 else if(S.id=='huegel'){const dist=sq=>{if(!sq)return 9;const f='abcdefgh'.indexOf(sq[0]),r=+sq[1]-1;return Math.min(...MG_CENTER.map(x=>Math.max(Math.abs('abcdefgh'.indexOf(x[0])-f),Math.abs(+x[1]-1-r))))};
  const hk=dist(mgKingSq(g,'b')),mk=dist(mgKingSq(g,'w'));
  if(hk<=1)t=stT(['Vorsicht: {n}s König steht direkt am Hügel. Versperre ihm die Zentrumsfelder!','Careful: {n}’s king is right next to the hill. Block the centre squares!']).replace('{n}',c.n);
  else if(mk<=1)t=stT(['Dein König ist nur noch einen Schritt vom Zentrum entfernt – prüfe, ob das Feld sicher ist.','Your king is only one step from the centre – check whether the square is safe.'])}
 else if(S.id=='wuerfel'&&g.in_check()&&g.turn()=='w')t=stT(['Du stehst im Schach: Diesmal darfst du jede Figur ziehen.','You are in check: this time you may move any piece.']);
 if(!t&&mv&&S.mine%3==1){t=mgT(d.tips[S.tip%d.tips.length]);S.tip++}
 if(t)mgCo(t)}
function mgBot(){
 const S=MGS;if(mode!='mini'||!S.g||S.res)return;const id=S.rid;
 let die=null;
 if(S.id=='wuerfel'){die=MG_DICE[Math.floor(Math.random()*6)];S.die=die;draw();
  if(!mgMoves(S.id,S.g,die).length){const c=mgChar();
   setTimeout(()=>{if(mode!='mini'||MGS.rid!=id)return;mgPass(S.g);S.die=null;S.busy=false;
    mgCo(stT(['{n} kann mit dieser Figur nicht ziehen und setzt aus. Würfle!','{n} can’t move that piece and skips a turn. Roll!']).replace('{n}',c.n));draw()},REDUCED?200:900);return}}
 setTimeout(()=>{if(mode!='mini'||MGS.rid!=id)return;const m=mgBotMove(S.id,S.g,S.lvl,die);S.busy=false;if(!m){mgEnd('w');return}mgPlay(m)},S.id=='wuerfel'&&!REDUCED?800:0)}
function mgRoll(){
 const S=MGS;if(!mgMyTurn()||S.id!='wuerfel'||S.die)return;
 const die=MG_DICE[Math.floor(Math.random()*6)];S.die=die;
 if(!mgMoves(S.id,S.g,die).length){
  mgCo(stT(['Mit dieser Figur geht kein Zug – du setzt aus.','No move with that piece – you skip your turn.']));S.busy=true;draw();const id=S.rid;
  setTimeout(()=>{if(mode!='mini'||MGS.rid!=id)return;S.die=null;mgPass(S.g);mgBot()},REDUCED?300:1300);return}
 if(S.g.in_check())mgCo(stT(['Du stehst im Schach: Diesmal darfst du jede Figur ziehen.','You are in check: this time you may move any piece.']));
 draw()}
function mgEnd(r,mv){
 const S=MGS,d=MG[S.id],st=mgState(S.id),c=mgChar();S.res=r;S.busy=false;S.die=null;sel=null;
 if(r=='w'){
  const fast=S.mine<=d.fast,stars=fast?(c.elo>=900?3:2):1,old=st.st||0;
  st.w=(st.w||0)+1;if(stars>old)st.st=stars;if(!st.best||S.mine<st.best)st.best=S.mine;
  const xp=15+(stars>old?10*(stars-old):0);HJ.s.xp=(HJ.s.xp||0)+xp;hjSave();
  mgSay('lose');S.stars=stars;
  let t=S.id=='ueberleben'?stT(['Überlebt! {n} Züge lang hast du gehalten.','Survived! You held out for {n} moves.']).replace('{n}',S.mine):stT(['Stark gespielt! Gewonnen in {n} eigenen Zügen.','Well played! You won in {n} moves of your own.']).replace('{n}',S.mine);
  if(!fast)t+=' '+stT(['Den zweiten Stern gibt es für einen Sieg in höchstens {n} Zügen.','The second star is for a win in at most {n} moves.']).replace('{n}',d.fast);
  else if(stars<3)t+=' '+stT(['Den dritten Stern gibt es für einen schnellen Sieg gegen einen stärkeren Gegner (ab 900).','The third star is for a quick win against a stronger opponent (900+).']);
  mgCo(t,'praise');
  try{hjToast(stT(['Minispiel gewonnen','Mini game won'])+': '+mgT(d.t),xp)}catch(e){}
  try{const sq=mv&&mv.to;if(sq)boardOk($('board'),sq)}catch(e){}}
 else if(r=='d'){mgSay('draw');mgCo(stT(['Remis – keiner kam durch. Noch eine Runde?','Draw – nobody got through. One more round?']))}
 else{S.say=S.id=='wuerfel'||S.g.in_checkmate()?fillSay(pickOne(sayList(c,'win')),c,null):stT(['Ha! Diesmal war ich schneller.','Ha! I was faster this time.']);
  mgCo({bauern:stT(['{n} war im Rennen schneller. Achte auf freie Bauern und zähle die Züge bis zur letzten Reihe.','{n} was faster in the race. Watch for passed pawns and count the moves to the last rank.']),
   huegel:stT(['{n} war zuerst am Ziel. Halte die Zentrumsfelder mit Bauern und Figuren besetzt.','{n} got there first. Keep the centre squares covered with pawns and pieces.']),
   wuerfel:stT(['Diesmal hatte {n} das bessere Glück. Decke deine Figuren – dann kostet ein schlechter Wurf weniger.','This time {n} had better luck. Protect your pieces – then a bad roll costs less.']),
   vorteil:stT(['{n} hat sich gerettet. Tausche mehr Figuren und lass nichts hängen – dann bleibt der Vorteil.','{n} escaped. Trade more pieces and leave nothing hanging – then the advantage stays.']),
   ueberleben:stT(['{n} hat dich erwischt. Schau vor jedem Zug, was droht, und tausche Angreifer ab.','{n} got you. Check the threats before every move and trade off attackers.'])}[S.id].replace('{n}',c.n))}
 draw()}
function mgDie(p){const n=MG_DICE.indexOf(p)+1,PIPS={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]}[n];
 const pc={p:'pawn',n:'knight',b:'bishop',r:'rook',q:'queen',k:'king'}[p];
 const nm=stT({p:['Bauer','Pawn'],n:['Springer','Knight'],b:['Läufer','Bishop'],r:['Turm','Rook'],q:['Dame','Queen'],k:['König','King']}[p]);
 return`<div class="mgdice"><span class="mgdie" aria-hidden="true">${[0,1,2,3,4,5,6,7,8].map(i=>`<i${PIPS.includes(i)?' class="on"':''}></i>`).join('')}</span><span class="mgdp">${icon(pc)}<b>${esc(nm)}</b></span></div>`}
/* Karte unter dem Brett: Gegner spricht, Trainer erklärt – wie bei den normalen Partien */
function mgCardMain(){
 const S=MGS,d=MG[S.id],c=mgChar();if(!d)return;
 $('otitle').textContent=mgT(d.t);
 $('oprogtx').textContent='';try{$('otrack').innerHTML=''}catch(e){}
 const my=mgMyTurn();
 const stl=S.res?`<span class="obst${S.res=='w'?' me':''}">${esc(S.res=='w'?stT(['Gewonnen','Won'])+' '+'★'.repeat(S.stars||1)+'☆'.repeat(3-(S.stars||1)):S.res=='d'?stT(['Remis','Draw']):stT(['Verloren','Lost']))}</span>`
  :S.busy||S.g.turn()=='b'?`<span class="obst">${esc(stT(['{n} überlegt …','{n} is thinking …']).replace('{n}',c.n))}</span>`:'<span class="obst me">'+esc(stT(['Du bist am Zug','Your move']))+'</span>';
 $('onum').textContent='';$('olabel').textContent=stT(['Du spielst Weiß','You play White']);
 $('oside').textContent=S.mine?stT(['Zug {n}','Move {n}']).replace('{n}',S.mine):'';
 const ob=`<div class="obub"><span class="obav"${hjAv(c.id)}>${c.e}</span><div class="obtx"><b>${esc(c.n)} <span class="elo">≈ ${c.elo}</span></b>${S.say?`<p class="clamp">${esc(S.say)}</p>`:''}${stl}</div></div>`;
 $('otext').innerHTML=ob+(S.id=='wuerfel'&&S.die?mgDie(S.die):'')+(S.co?coBubHTML(esc(S.co),S.kind):'');
 extRow(S.id=='wuerfel'&&my&&!S.die?stT(['Würfeln','Roll']):stT(['Neu starten','Restart']),stT(['Beenden','Quit']),S.id=='wuerfel'&&my&&!S.die?'a':null);
 $('prepa').disabled=false;$('prepb').disabled=false}
/* Gegnerwahl nur am aktiven Brett. Die Stationsliste gehört zur Reise. */
function mgOpponent(){
 const el=$('mgOpponent'),d=MG[MGS.id]
 el.innerHTML=`<div class="gcard mgopp"><div class="gplayers">${esc(stT(['Gegner für {t}','Opponent for {t}']).replace('{t}',mgT(d.t)))}</div><div class="mgchips">${mgOpps().map(c=>`<button type="button" class="chip${c.id==MGS.opp?' on':''}" data-mgo="${c.id}" aria-pressed="${c.id==MGS.opp}"><span class="mgav"${hjAv(c.id)}>${c.e}</span>${esc(c.n)} <small>≈ ${c.elo}</small></button>`).join('')}</div><p class="hint">${esc(stT(['Stärkere Gegner spielen genauer – ab 900 gibt es den dritten Stern.','Stronger opponents play more precisely – from 900 you can earn the third star.']))}</p></div>`
 el.querySelectorAll('[data-mgo]').forEach(b=>b.onclick=()=>mgStart(MGS.id,b.dataset.mgo))
}
/* Station-Kacheln und Liste: siehe 43b-nebenabenteuer.js (nbTile, nbList) */
