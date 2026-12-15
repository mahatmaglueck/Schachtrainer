/* ================= Minispiele: Bauernkloppe, King of the Hill, Würfelschach =================
   Kleine Schachvarianten als Stationen der Reise und unter „Spielen → Minispiele“.
   Regeln und Gegner laufen komplett im Browser (chess.js + eigene Suche). Fortschritt: HJ.s.mg[id] = {w,st,best}. */
const MG_PV={p:100,n:300,b:310,r:500,q:900,k:0};
const MG_CENTER=['d4','e4','d5','e5'];
const MG_DICE=['p','n','b','r','q','k'];
/* Stationen: Kapitel, Mentor, Gegner aus der Geschichte, Grenzen für drei Sterne */
const MG={
 bauern:{ico:'pawn',ch:'dorf',m:'erna',opp:'lotte',fen:'8/pppppppp/8/8/8/8/PPPPPPPP/8 w - - 0 1',fast:12,
  t:['Bauernkloppe','Pawn war'],
  r:['Nur Bauern! Wer zuerst einen Bauern auf die letzte Reihe bringt, gewinnt. Wer keinen Zug mehr hat oder alle Bauern verliert, verliert.','Pawns only! The first to get a pawn to the last rank wins. Whoever has no move left or loses all pawns loses.'],
  say:['Heute nur Bauern, Kind. Wer zuerst durch ist, bekommt einen Keks.','Only pawns today, child. Whoever gets through first gets a biscuit.'],
  learn:['Bauern führen, Durchbrüche, Umwandlung','Pawn play, breakthroughs, promotion']},
 wuerfel:{ico:'sparkle',ch:'bruecke',m:'gustav',opp:'ben',fen:'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',fast:30,
  t:['Würfelschach','Dice chess'],
  r:['Vor jedem Zug wird gewürfelt: 1 Bauer, 2 Springer, 3 Läufer, 4 Turm, 5 Dame, 6 König. Du ziehst mit dieser Figur. Geht das nicht, setzt du aus. Im Schach darfst du jede Figur ziehen. Gewonnen wird durch Matt.','Roll before each move: 1 pawn, 2 knight, 3 bishop, 4 rook, 5 queen, 6 king. You move that piece. If you can’t, you skip your turn. In check you may move any piece. Checkmate wins.'],
  say:['Auf der Brücke entscheidet manchmal der Zufall. Aber wer seine Figuren kennt, hat mehr Glück.','On the bridge, luck sometimes decides. But whoever knows their pieces has more luck.'],
  learn:['Wie jede Figur zieht, Chancen nutzen','How each piece moves, seizing chances']},
 huegel:{ico:'crown',ch:'festung',m:'theo',opp:'mira',fen:'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',fast:25,
  t:['King of the Hill','King of the Hill'],
  r:['Normales Schach – aber du gewinnst auch, wenn dein König sicher eines der vier Zentrumsfelder d4, e4, d5 oder e5 erreicht.','Normal chess – but you also win when your king safely reaches one of the four centre squares d4, e4, d5 or e5.'],
  say:['Wer das Zentrum beherrscht, beherrscht das Spiel. Heute darf dein König selbst hinauf.','Whoever controls the centre controls the game. Today your king may climb up himself.'],
  learn:['Zentrum, Königsaktivität, Felder kontrollieren','The centre, king activity, controlling squares']}};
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
 if(g.in_draw()||g.in_stalemate())return'd';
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
/* Zug des Gegners. lvl: 1 leicht, 2 normal. Im Würfelschach nur mit der gewürfelten Figur. */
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
 const top=lvl<2?sc.filter(x=>x.v>=sc[0].v-60).slice(0,4):sc.filter(x=>x.v>=sc[0].v-5);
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
/* ---------- Spielfenster ---------- */
const MGS={};
function mgStart(id,lvl){
 const d=MG[id];if(!d)return;
 const g=new Chess(d.fen);
 Object.assign(MGS,{id,g,lvl:lvl||2,sel:null,last:null,die:null,res:null,mine:0,busy:false,msg:''});
 const o=CHARS.find(c=>c.id==d.opp)||{n:'',e:''};
 const av=id=>HJ_PORT.includes(id)?` style="background-image:url(${HJ_IMG}p-${id}.jpg)"`:'';
 const w=hjModal('mgw',`${icon(d.ico)} ${esc(mgT(d.t))}`,`<div class="mgmain">
  <div class="mgbrd"><div id="mgboard" class="board" aria-label="${esc(stT(['Schachbrett','Chessboard']))}"></div></div>
  <div class="mgside">
   <div class="mgvs"><span class="mgav sm"${av(d.opp)} aria-hidden="true"></span><b>${esc(o.n)}</b><div class="seg mglvl"><button data-l="1">${esc(stT(['Leicht','Easy']))}</button><button data-l="2">${esc(stT(['Normal','Normal']))}</button></div></div>
   <div class="mgdice${id=='wuerfel'?'':' hide'}" id="mgdice" aria-live="polite"></div>
   <p class="mgmsg" id="mgmsg" aria-live="polite"></p>
   <div class="mgbtns"><button class="btn pri hide" id="mgroll">${icon('sparkle')} <span>${esc(stT(['Würfeln','Roll']))}</span></button><button class="btn" id="mgnew">${esc(stT(['Neu starten','Restart']))}</button></div>
   <div class="mgsay"><span class="mgav"${av(d.m)} aria-hidden="true"></span><p>${esc(mgT(d.say))}</p></div>
   <details class="mgrules"${mgState(id).w?'':' open'}><summary>${esc(stT(['Regeln','Rules']))}</summary><p>${esc(mgT(d.r))}</p></details>
  </div></div>`);
 w.querySelector('.ced').classList.add('mgmod');
 w.querySelectorAll('.mglvl button').forEach(b=>{b.classList.toggle('on',+b.dataset.l==MGS.lvl);b.onclick=()=>mgStart(id,+b.dataset.l)});
 $('mgnew').onclick=()=>mgStart(id,MGS.lvl);
 $('mgroll').onclick=()=>mgRoll();
 if(id=='wuerfel')MGS.msg=stT(['Du bist Weiß. Würfle für deinen ersten Zug.','You are White. Roll for your first move.']);
 else MGS.msg=stT(['Du bist Weiß und beginnst.','You are White and move first.']);
 mgDraw()}
function mgDraw(){
 const S=MGS,el=$('mgboard');if(!el||!S.g)return;
 const myTurn=!S.res&&!S.busy&&S.g.turn()=='w'&&(S.id!='wuerfel'||S.die);
 const ms=myTurn?mgMoves(S.id,S.g,S.die):[];
 const dests=new Map();ms.forEach(m=>{if(!dests.has(m.from))dests.set(m.from,[]);dests.get(m.from).push(m.to)});
 const marks={};if(S.id=='huegel')MG_CENTER.forEach(k=>marks[k]='mghill');
 cgRender(el,{fen:S.g.fen(),last:S.last,sel:S.sel,marks,dests,onTap:myTurn?mgTap:null});
 const roll=$('mgroll');if(roll)roll.classList.toggle('hide',!(S.id=='wuerfel'&&!S.res&&!S.busy&&S.g.turn()=='w'&&!S.die));
 const dc=$('mgdice');if(dc&&S.id=='wuerfel')dc.innerHTML=S.die?mgDie(S.die,S.g.turn()):'';
 const mm=$('mgmsg');if(mm)mm.textContent=S.msg||''}
function mgDie(p,c){const n=MG_DICE.indexOf(p)+1,PIPS={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]}[n];
 const pc={p:'pawn',n:'knight',b:'bishop',r:'rook',q:'queen',k:'king'}[p];
 const nm=stT({p:['Bauer','Pawn'],n:['Springer','Knight'],b:['Läufer','Bishop'],r:['Turm','Rook'],q:['Dame','Queen'],k:['König','King']}[p]);
 return`<span class="mgdie" aria-hidden="true">${[0,1,2,3,4,5,6,7,8].map(i=>`<i${PIPS.includes(i)?' class="on"':''}></i>`).join('')}</span><span class="mgdp">${icon(pc)}<b>${esc(nm)}</b><small>${c=='w'?esc(stT(['dein Zug','your move'])):''}</small></span>`}
function mgTap(k){
 const S=MGS;if(S.res||S.busy)return;
 const ms=mgMoves(S.id,S.g,S.die);
 if(S.sel){const m=ms.find(x=>x.from==S.sel&&x.to==k);if(m){S.sel=null;mgPlay(m);return}}
 S.sel=ms.some(x=>x.from==k)?k:null;mgDraw()}
function mgPlay(m){
 const S=MGS,mv=S.g.move({from:m.from,to:m.to,promotion:m.promotion?'q':undefined});if(!mv)return;
 S.last=[mv.from,mv.to];if(mv.color=='w')S.mine++;S.die=null;
 const r=mgResult(S.id,S.g,mv);
 if(r){mgEnd(r);return}
 if(S.g.turn()=='b'){S.busy=true;S.msg=stT(['Der Gegner überlegt …','Your opponent is thinking …']);mgDraw();setTimeout(mgBot,REDUCED?150:550)}
 else{S.msg=S.id=='wuerfel'?stT(['Würfle für deinen nächsten Zug.','Roll for your next move.']):stT(['Dein Zug.','Your move.']);mgDraw()}}
function mgBot(){
 const S=MGS;if(!S.g||S.res)return;
 let die=null;
 if(S.id=='wuerfel'){die=MG_DICE[Math.floor(Math.random()*6)];S.die=die;mgDraw();
  if(!mgMoves(S.id,S.g,die).length){S.msg=stT(['Der Gegner kann mit dieser Figur nicht ziehen und setzt aus.','Your opponent can’t move that piece and skips a turn.']);mgPass(S.g);S.die=null;S.busy=false;S.last=null;
   setTimeout(()=>{S.msg+=' '+stT(['Würfle!','Roll!']);mgDraw()},REDUCED?0:500);mgDraw();return}}
 setTimeout(()=>{const m=mgBotMove(S.id,S.g,S.lvl,die);S.busy=false;if(!m){mgEnd('w');return}mgPlay(m)},S.id=='wuerfel'&&!REDUCED?700:0)}
function mgRoll(){
 const S=MGS;if(S.res||S.g.turn()!='w'||S.die)return;
 const die=MG_DICE[Math.floor(Math.random()*6)];S.die=die;
 if(!mgMoves(S.id,S.g,die).length){
  S.msg=stT(['Mit dieser Figur geht kein Zug – du setzt aus.','No move with that piece – you skip your turn.']);mgDraw();
  S.busy=true;setTimeout(()=>{S.die=null;mgPass(S.g);S.last=null;mgBot()},REDUCED?300:1200);return}
 S.msg=S.g.in_check()?stT(['Schach! Du darfst jede Figur ziehen.','Check! You may move any piece.']):stT(['Zieh jetzt mit dieser Figur.','Now move that piece.']);mgDraw()}
function mgEnd(r){
 const S=MGS,d=MG[S.id],st=mgState(S.id);S.res=r;S.busy=false;
 if(r=='w'){
  const stars=S.lvl<2?1:(S.mine<=d.fast?3:2),old=st.st||0;
  st.w=(st.w||0)+1;if(stars>old)st.st=stars;if(!st.best||S.mine<st.best)st.best=S.mine;
  const xp=15+(stars>old?10*(stars-old):0);HJ.s.xp=(HJ.s.xp||0)+xp;hjSave();
  S.msg=`${stT(['Gewonnen!','You won!'])} ${'★'.repeat(stars)}${'☆'.repeat(3-stars)} · ${stT(['{n} eigene Züge','{n} moves of your own']).replace('{n}',S.mine)}`;
  if(stars<3)S.msg+=' – '+(S.lvl<2?stT(['Auf „Normal“ gibt es mehr Sterne.','“Normal” earns more stars.']):stT(['Schneller gewinnen gibt den dritten Stern (höchstens {n} Züge).','Win faster for the third star (at most {n} moves).']).replace('{n}',d.fast));
  try{hjToast(stT(['Minispiel gewonnen','Mini game won'])+': '+mgT(d.t),xp)}catch(e){}
  try{const sq=S.last&&S.last[1];if(sq)boardOk($('mgboard'),sq)}catch(e){}}
 else S.msg=r=='d'?stT(['Remis – noch eine Runde?','Draw – one more round?']):stT(['Verloren – probier es gleich noch einmal!','Lost – try again right away!']);
 mgDraw();try{mgRefresh()}catch(e){}}
/* ---------- Listen: Spielen → Minispiele und Station auf der Reise ---------- */
function mgCard(id,station){
 const d=MG[id],ok=mgOpen(id),st=mgStars(id),ch=HCH[mgChIdx(id)];
 const stars=`<span class="mgst" aria-label="${st} / 3">${'★'.repeat(st)}${'☆'.repeat(3-st)}</span>`;
 return`<button type="button" class="mgcard${ok?'':' lock'}" data-mg="${id}"${ok?'':' aria-disabled="true"'}>
  <span class="mgic">${icon(ok?d.ico:'lock')}</span>
  <span class="mgtx"><b>${station?esc(stT(['Station: {t}','Station: {t}']).replace('{t}',mgT(d.t))):esc(mgT(d.t))}</b>
  <small>${ok?esc(mgT(d.learn)):esc(stT(['Kommt in Kapitel {n} – {t}','Comes in chapter {n} – {t}']).replace('{n}',mgChIdx(id)+1).replace('{t}',HL(ch,'t')))}</small></span>
  ${ok?stars:''}</button>`}
function mgBind(el){el.querySelectorAll('[data-mg]').forEach(b=>b.onclick=()=>{const id=b.dataset.mg;if(!mgOpen(id)){try{hjToast(stT(['Diese Station liegt weiter vorn auf deiner Reise.','This station lies further along your journey.']))}catch(e){}return}mgStart(id,2)})}
function mgList(){const el=$('so-mini');if(!el)return;
 el.innerHTML=`<div class="gcard mglist"><p class="hint">${esc(stT(['Kleine Schachvarianten aus deiner Reise – für zwischendurch, gegen die Figuren der Geschichte.','Small chess variants from your journey – for a quick game against the story characters.']))}</p>${MG_IDS.map(id=>mgCard(id)).join('')}</div>`;mgBind(el)}
function mgRefresh(){if($('so-mini')&&!$('so-mini').classList.contains('hide'))mgList();const r=document.querySelector('#hview .mgreise');if(r){const n=document.createElement('div');n.innerHTML=mgReiseHTML();r.replaceWith(n.firstElementChild||n);mgBind(document.querySelector('#hview .mgreise')||document)}}
function mgReiseHTML(chId){const ids=MG_IDS.filter(id=>chId?MG[id].ch==chId:mgOpen(id));if(!ids.length)return'';
 return`<section class="mgreise gcard"><h3 class="gl-h">${icon('sparkle')} <span>${esc(stT(['Minispiel-Stationen','Mini game stations']))}</span></h3>${ids.map(id=>mgCard(id,true)).join('')}</section>`}
function mgReiseCard(el,chId){if(!el)return;const old=el.querySelector('.mgreise');if(old)old.remove();const h=mgReiseHTML(chId);if(!h)return;const d=document.createElement('div');d.innerHTML=h;const s=d.firstElementChild;el.appendChild(s);mgBind(s)}
/* In die Reise und den Reiter „Spielen“ einhängen */
{const ov=hjOverview;hjOverview=function(el){const r=ov.apply(this,arguments);try{mgReiseCard(el)}catch(e){stErr(e)}return r}}
{const rc=hjRenderCh;hjRenderCh=function(el,c){const r=rc.apply(this,arguments);try{if(c&&MG_IDS.some(id=>MG[id].ch==c.id))mgReiseCard(el,c.id)}catch(e){stErr(e)}return r}}
{const ot=oTab;oTab=function(ctx,t){const r=ot.apply(this,arguments);try{if(ctx=='spiel'){const m=$('so-mini');if(m){m.classList.toggle('hide',t!='mini');if(t=='mini')mgList()}}}catch(e){stErr(e)}return r}}
