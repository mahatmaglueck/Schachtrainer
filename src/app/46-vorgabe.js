/* ================= Vorgabe-Treppe und Lernpartie gegen starke Gegner =================
   Ist ein Gegner deutlich stärker (≥ 150 über deiner Elo), bietet seine Karte unter „Spielen“ eine Treppe an:
   er spielt ohne Springer → ohne zwei Bauern → ohne f-Bauern → voll. Jede gewonnene Stufe wird gemerkt (HJ.s.odds).
   Vorgabe-Partien zählen nicht für die Elo. Lernpartie: Der Trainer bietet nach Fehlern das Zurücknehmen an;
   je öfter du sie gegen diesen Gegner spielst, desto seltener (nur noch größere Fehler). */
const ODDS=[
 {k:'n',sq:['b1','b8'],t:['ohne Springer','without a knight']},
 {k:'pp',sq:['c2','f2','c7','f7'],t:['ohne zwei Bauern','without two pawns']},
 {k:'p',sq:['f2','f7'],t:['ohne f-Bauern','without the f-pawn']}];
const oddsOf=k=>ODDS.find(o=>o.k==k);
function oddsFen(k,bot){const o=oddsOf(k),g=new Chess();o.sq.forEach(q=>{const p=g.get(q);if(p&&p.color==bot)g.remove(q)});
 const f=g.fen().split(' ');if(k=='n'){/* Rochade bleibt erlaubt */}return f.join(' ')}
const oddsDone=id=>((HJ.s&&HJ.s.odds)||{})[id]||0;   /* Anzahl geschaffter Stufen von oben (0…3) */
const oddsShow=c=>!!c&&!c.bot&&!String(c.id).startsWith('ex_')&&(c.elo||0)>=((HJ.s&&HJ.s.elo)||800)+150;
const VG={odds:null,learn:false,lp:null};
/* Karte unter „Spielen“ um die Treppe ergänzen */
{const r0=renderChars;renderChars=function(){const r=r0.apply(this,arguments);try{vgCard()}catch(e){stErr(e)}return r}}
function vgCard(){
 const el=$('scur');if(!el||!chosen())return;const c=curChar();if(!oddsShow(c))return;const done=oddsDone(c.id);
 const chip=(k,t,i)=>`<button type="button" class="chip${i<done?' done':''}" data-vg="${k}">${i<done?icon('check')+' ':''}${esc(t)}</button>`;
 const h=`<div class="vgbox"><div class="gplayers">${esc(stT(['Schritt für Schritt gegen {n}','Step by step against {n}']).replace('{n}',c.n))}</div>
  <p class="hint">${esc(stT(['{n} gibt dir eine Vorgabe. Gewinn eine Stufe, dann nimm die nächste. Diese Partien zählen nicht für die Elo.','{n} gives you odds. Win a step, then take the next one. These games don’t count for Elo.']).replace('{n}',c.n))}</p>
  <div class="mgchips">${ODDS.map((o,i)=>chip(o.k,stT(o.t),i)).join('')}<button type="button" class="chip" data-vg="learn">${icon('book')} ${esc(stT(['Lernpartie','Learning game']))}</button></div></div>`;
 el.insertAdjacentHTML('beforeend',h);
 el.querySelectorAll('[data-vg]').forEach(b=>b.onclick=()=>{const k=b.dataset.vg;if(k=='learn'){VG.learn=true;VG.odds=null}else{VG.odds=k;VG.learn=false}VG.t=Date.now();newBotGame(c)})}
/* Partie mit Vorgabe/Lernpartie starten */
{const s0=setMode;setMode=function(m){vgRestore();const r=s0.apply(this,arguments);try{vgApply(m)}catch(e){stErr(e)}return r}}
function vgApply(m){
 if(m!='play'||view!='spiel'||!game||Date.now()-(VG.t||0)>120000){VG.odds=null;VG.learn=false;return}const c=curChar();
 if(VG.odds){const k=VG.odds;VG.odds=null;const f=oddsFen(k,side=='w'?'b':'w');game.load(f);game.__start=f;game.__odds=k;game.__elo=1;game.__archive=null;prevKey=null;
  SP.say=stT(['Heute spiele ich {o}. Zeig mir, dass du den Vorteil nutzen kannst.','Today I’m playing {o}. Show me you can use the advantage.']).replace('{o}',stT(oddsOf(k).t));draw()}
 if(VG.learn){VG.learn=false;const S=HJ.s;S.lp=S.lp||{};const n=S.lp[c.id]||0,co=coach();
  VG.lp={id:co.id,take:co.take,crit:co.crit,on:CO.on};co.take=true;co.crit=[.12,.2,.3][Math.min(n,2)];CO.on=true;game.__learn=1;
  coSay(stT(['Lernpartie: Wenn dir ein Fehler passiert, halte ich an und du darfst zurücknehmen.','Learning game: if you make a mistake, I’ll stop and you may take it back.']),'',[],{force:true});draw()}}
function vgRestore(){const L=VG.lp;if(!L)return;const co=COACHES.find(x=>x.id==L.id);if(co){co.take=L.take;co.crit=L.crit}CO.on=L.on;VG.lp=null}
/* Ergebnis merken */
{const ce=coEnd;coEnd=function(){const g=game,r=ce.apply(this,arguments);try{vgAfter(g)}catch(e){stErr(e)}return r}}
function vgAfter(g){
 if(!g||view!='spiel')return;const c=curChar(),res=hjEloRes();if(!res)return;const won=res==(side=='w'?'1-0':'0-1');
 if(g.__learn){HJ.s.lp=HJ.s.lp||{};HJ.s.lp[c.id]=(HJ.s.lp[c.id]||0)+1;vgRestore();hjSave()}
 if(g.__odds&&won){const i=ODDS.findIndex(o=>o.k==g.__odds),S=HJ.s;S.odds=S.odds||{};if(i+1>(S.odds[c.id]||0)){S.odds[c.id]=i+1;S.xp=(S.xp||0)+15;hjSave();
   const nx=ODDS[i+1];try{hjToast(nx?stT(['Stufe geschafft! Nächste: {n} {o}.','Step done! Next: {n} {o}.']).replace('{n}',c.n).replace('{o}',stT(nx.t)):stT(['Treppe geschafft! Jetzt {n} ohne Vorgabe.','Staircase done! Now {n} without odds.']).replace('{n}',c.n),15)}catch(e){stErr(e)}
   try{renderChars()}catch(e){stErr(e)}}}}
