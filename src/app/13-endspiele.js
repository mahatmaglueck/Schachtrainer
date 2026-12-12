/* ================= Lernen → Endspiele ================= */
const ENDG=[
 {id:'kqk',t:'Dame gegen König',fen:'8/8/8/4k3/8/8/8/4K2Q w - - 0 1',goal:'mate',lim:20,tx:'Drück den König mit der Dame an den Rand – halte dabei Springerabstand. Dann holt dein König auf, und die Dame setzt matt. Vorsicht: Lass dem König immer ein Feld, sonst ist es Patt.'},
 {id:'krk',t:'Turm gegen König',fen:'8/8/8/4k3/8/8/8/R3K3 w - - 0 1',goal:'mate',lim:30,tx:'Schneide den König mit dem Turm ab und verkleinere seinen Kasten Reihe für Reihe. Bring deinen König in Opposition – dann gibt der Turm Schach am Rand.'},
 {id:'krrk',t:'Zwei Türme: Treppenmatt',fen:'8/8/3k4/8/8/8/8/R3K2R w - - 0 1',goal:'mate',lim:12,tx:'Die Türme schieben den König abwechselnd Reihe um Reihe zum Rand, wie auf einer Treppe. Kommt er einem Turm zu nahe, zieh den Turm weit weg auf die andere Seite.'},
 {id:'kpk',t:'Bauer durchbringen',fen:'4k3/8/4K3/4P3/8/8/8/8 w - - 0 1',goal:'promote',lim:20,tx:'Dein König steht vor dem Bauern – das ist der Schlüssel. Nutze die Opposition: Zieh so, dass der gegnerische König ausweichen muss, und begleite den Bauern zur Grundreihe.'},
 {id:'kpkd',t:'Remis halten (König gegen Bauer)',fen:'4k3/8/8/4K3/4P3/8/8/8 b - - 0 1',goal:'draw',lim:30,tx:'Du verteidigst mit Schwarz. Bleib vor dem Bauern und halte die Opposition: Wenn der weiße König vorrückt, stell dich ihm gegenüber. Steht dein König vor dem Bauern, ist es Remis.'},
 {id:'lucena',t:'Lucena-Stellung',fen:'1K1k4/1P6/8/8/8/8/r7/2R5 w - - 0 1',goal:'promote',lim:20,tx:'Die wichtigste Gewinnstellung im Turmendspiel: Schneide den König ab, bring den Turm auf die 4. Reihe und „bau eine Brücke“, damit dein König vor Turmschachs geschützt ist.'},
 {id:'philidor',t:'Philidor-Stellung',fen:'4k3/8/r7/4PK2/8/8/8/7R b - - 0 1',goal:'draw',lim:30,tx:'Die wichtigste Remis-Technik: Halte deinen Turm auf der 6. Reihe, bis der weiße Bauer vorrückt. Dann geh mit dem Turm nach hinten und gib Schach von hinten.'}];
const EG={i:+ls.get('ot-egi','0')||0,g:new Chess(),state:'idle',hinted:false,msg:'',arrow:null,my:'w',plies:0};
function egRes(){try{return JSON.parse(ls.get('ot-endg','{}'))||{}}catch(e){return{}}}
function endOpen(){extEnter('endg');renderEnd();endStart()}
function renderEnd(){const R=egRes();
 $('endbody').innerHTML=`<div class="charlist">`+ENDG.map((e,i)=>{const r=R[e.id];return`<button class="chr eg${i==EG.i?' on':''}" data-i="${i}"><span class="ce">${r?`<span class="chkd" style="background:${r.help?'#d4a017':'#2f7d4f'}">✓</span>`:'♜'}</span><span><b>${esc(e.t)}</b><small>Ziel: ${e.goal=='mate'?`Matt in höchstens ${e.lim} Zügen`:e.goal=='promote'?'Bauer umwandeln':`Remis halten (${e.lim} Züge)`} · du spielst ${e.fen.split(' ')[1]=='w'?'Weiß':'Schwarz'}</small></span></button>`}).join('')+`</div>`;
 $('endbody').querySelectorAll('.eg').forEach(b=>b.onclick=()=>{EG.i=+b.dataset.i;ls.set('ot-egi',String(EG.i));renderEnd();endStart();window.scrollTo({top:0,behavior:'smooth'})})}
function endStart(){const e=ENDG[EG.i];EG.g=new Chess(e.fen);EG.my=EG.g.turn();EG.state='try';EG.hinted=false;EG.msg='';EG.arrow=null;EG.plies=0;flip=EG.my=='b';hintSq=null;sel=null;draw()}
function endArrows(){return EG.arrow?[['b',EG.arrow.slice(0,4)]]:[]}
function endCard(){const e=ENDG[EG.i],n=Math.ceil(EG.plies/2);
 $('otitle').textContent='♜ '+e.t;$('oprogtx').textContent=EG.state=='try'||EG.state=='think'?`Zug ${n}/${e.lim}`:'';$('otrack').innerHTML='';
 $('onum').textContent='';$('olabel').textContent=EG.state=='win'?'✓ Geschafft!':EG.state=='lost'?'Nicht geschafft':e.goal=='mate'?'Setz matt':e.goal=='promote'?'Wandle den Bauern um':'Halte Remis';
 $('oside').textContent=EG.my=='w'?'du Weiß':'du Schwarz';{const t=(EG.msg?EG.msg+'<br>':'')+`<small>${esc(e.tx)}</small>`;$('otext').innerHTML=coOnL()?coBubHTML(t,EG.state=='win'?'praise':EG.state=='lost'?'crit':''):t}
 extRow(EG.state=='try'?'Tipp':'—','Neu starten');$('prepa').disabled=EG.state!='try'}
function endFinish(ok,t){EG.state=ok?'win':'lost';EG.msg=t;coFly(ok?'begeistert':'besorgt',lastTo(EG.g),{text:String(t||'').replace(/<[^>]+>/g,'').slice(0,40)});if(ok){try{hjCount('end')}catch(e){stErr(e)}try{const hs=hjTrainSay('end');if(hs)EG.msg+=' '+hs}catch(e){stErr(e)}const R=egRes(),e=ENDG[EG.i],prev=R[e.id];R[e.id]={help:EG.hinted&&(!prev||prev.help)};ls.set('ot-endg',JSON.stringify(R));try{stPush('endg')}catch(x){}renderEnd()}draw()}
function endCheck(){const e=ENDG[EG.i],g=EG.g;
 if(g.in_checkmate()){if(g.turn()!=EG.my){endFinish(e.goal=='mate'||e.goal=='promote',e.goal=='draw'?'Matt – das ist mehr als Remis!':'Matt!');}else endFinish(false,'Du bist matt.');return true}
 if(g.in_draw()||g.in_stalemate()||g.insufficient_material()||g.in_threefold_repetition()){endFinish(e.goal=='draw',e.goal=='draw'?'Remis – gut verteidigt!':g.in_stalemate()?'Patt! Der König hatte kein Feld mehr.':'Remis – das reicht hier nicht.');return true}
 const h=g.history({verbose:true}),last=h[h.length-1];
 if(last&&last.flags.includes('p')){const mine=last.color==EG.my;if(e.goal=='promote'&&mine){endFinish(true,'Umgewandelt – gewonnen!');return true}if(e.goal=='draw'&&!mine){endFinish(false,'Der Bauer ist durch.');return true}}
 if(Math.ceil(EG.plies/2)>=e.lim&&g.turn()==EG.my){endFinish(e.goal=='draw',e.goal=='draw'?`${e.lim} Züge gehalten – Remis!`:'Zu viele Züge gebraucht.');return true}
 return false}
async function endTap(n){if(EG.state!='try')return;const r=extSel(n);if(!r)return;
 mvUci(EG.g,r.u);EG.plies++;EG.arrow=null;hintSq=null;EG.msg='';if(endCheck())return;
 EG.state='think';draw();const e0=EG.g;const a=await evalPos(EG.g.fen(),500);if(EG.g!==e0||mode!='endg')return;
 if(a&&a.best){mvUci(EG.g,a.best);EG.plies++}EG.state='try';if(!endCheck())draw()}
async function endA(){if(EG.state!='try')return;EG.hinted=true;EG.msg='Stockfish schlägt vor …';draw();const a=await evalPos(EG.g.fen(),600);if(a&&a.best){EG.arrow=a.best;EG.msg=`Tipp: ${de(uciSan(EG.g,a.best))}`}else EG.msg='Kein Tipp verfügbar.';draw()}
function endB(){endStart()}

async function liveInfo(){if(!window.__SERVER||typeof api!='function'){$('liveacc').textContent='';return}
 try{const j=await api('/api/me');const a=[];if(j.user.lichess)a.push('Lichess: '+j.user.lichess);if(j.user.chesscom)a.push('Chess.com: '+j.user.chesscom);
  $('liveacc').innerHTML=a.length?`Deine Konten: ${esc(a.join(' · '))}. Nach dem Spielen unter Üben → Deine Partien → Import „Partien holen“ tippen.`:'Trag deine Benutzernamen unter Üben → Deine Partien → Import → Konten ein, dann holt der Trainer deine Live-Partien mit einem Tipp.'}catch(e){stErr(e)}}


/* ---------- Eröffnungen im Listen-Stil (wie Taktik/Endspiele) ---------- */
function lmGet(){try{return JSON.parse(ls.get('ot-lm','{}'))||{}}catch(e){return{}}}
let lastDone='';
/* Wiederholung nach Vergessenskurve (Leitner): Kästchen 0–5, Abstände in Tagen */
const SRS_D=[0,1,3,7,14,30],DAY=86400000;
function srsDue(e){return !e||!e.due||e.due<=Date.now()}
function srsLbl(e){if(!e)return T('srs.new');if(srsDue(e))return T('srs.due');const d=Math.ceil((e.due-Date.now())/DAY);return d<=1?T('srs.tom'):T('srs.in',{n:d})}
function srsCount(){const m=lmGet();return REP.filter(r=>srsDue(m[r.line.name])).length}
function lineDone(clean){const key=reqId+'|'+line.name;if(lastDone==key)return;lastDone=key;try{hjCount('line')}catch(e){stErr(e)}const m=lmGet(),k=line.name,e=m[k]||{n:0,clean:false};e.n++;if(clean)e.clean=true;
 const was=srsDue(e);if(!clean){e.box=1}else if(was){e.box=Math.min(5,(e.box||0)+1)}if(!clean||was)e.due=Date.now()+SRS_D[e.box||1]*DAY-3600000;
 m[k]=e;ls.set('ot-lm',JSON.stringify(m));try{stPush('lm')}catch(x){}renderRepList()}
function renderRepList(){
 if(!$('replist'))return;const m=lmGet(),mark=(e,f)=>e?`<span class="chkd" style="background:${e.clean?'#2f7d4f':'#d4a017'}" title="${e.clean?'ohne Fehler geschafft':'geschafft, mit Fehlern'}">✓</span>`:f;
 const curRep=view=='auto'?REP.findIndex(r=>r.line===line):-1;
 $('replist').innerHTML=REP.map((r,i)=>{const e=m[r.line.name];return`<button class="chr eg${i==curRep?' on':''}" data-r="${i}"><span class="ce">${mark(e,r.side=='w'?'♔':'♚')}</span><span><b>${esc(r.line.name)}</b><small>${r.side=='w'?'du Weiß':'du Schwarz'} · ${srsDue(e)?`<span class="srsd">${esc(srsLbl(e))}</span>`:esc(srsLbl(e))}${e?` · ${e.n}×`:''}</small></span></button>`}).join('')+
  `<button class="chr eg${view=='man'?' on':''}" data-r="custom"><span class="ce">${view=='man'?mark(m[line.name],'✎'):'✎'}</span><span><b>${view=='man'?esc(line.name):'Individuell'}</b><small>${view=='man'?'aus dem Katalog · tippen zum Ändern':`Eine der ${DATA.reduce((a,d)=>a+d.lines.length,0)} Varianten aus dem Katalog wählen`}</small></span></button>`;
 $('replist').querySelectorAll('.chr').forEach(b=>b.onclick=()=>{const v=b.dataset.r;if(v=='custom'&&view=='man'){pickOpen(true);$('manbox').scrollIntoView({behavior:'smooth',block:'start'});return}$('rep').value=v;$('rep').onchange();if(v=='custom')setTimeout(()=>$('manbox').scrollIntoView({behavior:'smooth',block:'start'}),100);else window.scrollTo({top:0,behavior:'smooth'})});
 const clean=REP.filter(r=>m[r.line.name]&&m[r.line.name].clean).length;
 const due=srsCount();$('ostat').innerHTML=`<b>Repertoire: ${REP.length} Varianten</b> · ${due?`<span class="srsd">${esc(T('srs.today',{n:due}))}</span>`:esc(T('srs.none'))} · ${clean} ohne Fehler geschafft`;
}


