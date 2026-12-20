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
function endOpen(){extEnter('endg');if(timedEnd)return timedOpen();renderEnd();endStart()}
function renderEnd(){const R=egRes();
 $('endbody').innerHTML=`<div class="charlist">`+ENDG.map((e,i)=>{const r=R[e.id];return`<button class="chr eg${i==EG.i?' on':''}" data-i="${i}"><span class="ce">${r?`<span class="chkd" data-ui="background" style="--ui-background:${r.help?ART.gold:ART.success}">${icon('check')}</span>`:'♜'}</span><span><b>${esc(e.t)}</b><small>Ziel: ${e.goal=='mate'?`Matt in höchstens ${e.lim} Zügen`:e.goal=='promote'?'Bauer umwandeln':`Remis halten (${e.lim} Züge)`} · du spielst ${e.fen.split(' ')[1]=='w'?'Weiß':'Schwarz'}</small></span></button>`}).join('')+`</div>`;
 $('endbody').querySelectorAll('.eg').forEach(b=>b.onclick=()=>{EG.i=+b.dataset.i;ls.set('ot-egi',String(EG.i));renderEnd();endStart();window.scrollTo({top:0,behavior:'smooth'})})}
function endStart(){const e=ENDG[EG.i];EG.g=new Chess(e.fen);EG.decision=null;EG.my=EG.g.turn();EG.state='try';EG.hinted=false;EG.msg='';EG.arrow=null;EG.plies=0;flip=EG.my=='b';hintSq=null;sel=null;draw()}
function endArrows(){return EG.arrow?[['b',EG.arrow.slice(0,4)]]:[]}
function endCard(){if(timedEnd)return timedCard();const e=ENDG[EG.i],n=Math.ceil(EG.plies/2);
 $('otitle').textContent='♜ '+e.t;$('oprogtx').textContent=EG.state=='try'||EG.state=='think'?`Zug ${n}/${e.lim}`:'';$('otrack').innerHTML='';
 $('onum').textContent='';$('olabel').textContent=EG.state=='win'?'✓ Geschafft!':EG.state=='lost'?'Nicht geschafft':e.goal=='mate'?'Setz matt':e.goal=='promote'?'Wandle den Bauern um':'Halte Remis';
 $('oside').textContent=EG.my=='w'?'du Weiß':'du Schwarz';{let q='';if(EG.state=='try'&&!EG.msg)try{q=thinkHTML(EG.g,coOnL()?coach().id:'')+'<br>'}catch(x){stErr(x)}const t=(EG.msg?EG.msg+'<br>':q)+`<small>${esc(e.tx)}</small>`;$('otext').innerHTML=coOnL()?coBubHTML(t,EG.state=='win'?'praise':EG.state=='lost'?'crit':''):t}
 extRow(EG.state=='try'?'Tipp':'—','Neu starten');$('prepa').disabled=EG.state!='try'}
function endFinish(ok,t){if(ok)tdEvent('end',{id:ENDG[EG.i].id});try{if(!EG.hinted)thinkCount(ok,thinkKey(),EG.decision);hjSave()}catch(e){stErr(e)}EG.state=ok?'win':'lost';EG.msg=t;coFly(ok?'begeistert':'besorgt',lastTo(EG.g),{text:String(t||'').replace(/<[^>]+>/g,'').slice(0,40)});if(ok){try{hjCount('end',{id:ENDG[EG.i].id,help:!!EG.hinted})}catch(e){stErr(e)}try{const hs=hjTrainSay('end');if(hs)EG.msg+=' '+hs}catch(e){stErr(e)}const R=egRes(),e=ENDG[EG.i],prev=R[e.id];R[e.id]={help:EG.hinted&&(!prev||prev.help)};ls.set('ot-endg',JSON.stringify(R));try{stPush('endg')}catch(x){}renderEnd()}draw()}
function endCheck(){const e=ENDG[EG.i],g=EG.g;
 if(g.in_checkmate()){if(g.turn()!=EG.my){endFinish(true,e.goal=='draw'?'Matt – das ist mehr als Remis!':'Matt!');}else endFinish(false,'Du bist matt.');return true}
 if(g.in_draw()||g.in_stalemate()||g.insufficient_material()||g.in_threefold_repetition()){endFinish(e.goal=='draw',e.goal=='draw'?'Remis – gut verteidigt!':g.in_stalemate()?'Patt! Der König hatte kein Feld mehr.':'Remis – das reicht hier nicht.');return true}
 const h=g.history({verbose:true}),last=h[h.length-1];
 if(last&&last.flags.includes('p')){const mine=last.color==EG.my;if(e.goal=='promote'&&mine){endFinish(true,T('learn.promoted'));return true}if(e.goal=='draw'&&!mine){endFinish(false,'Der Bauer ist durch.');return true}}
 if(Math.ceil(EG.plies/2)>=e.lim&&g.turn()==EG.my){endFinish(e.goal=='draw',e.goal=='draw'?T('learn.held',{n:e.lim}):'Zu viele Züge gebraucht.');return true}
 return false}
async function endTap(n){if(timedEnd)return timedTap(n);if(EG.state!='try')return;const r=extSel(n);if(!r)return;
 EG.decision=EG.g.fen();mvUci(EG.g,r.u);EG.plies++;EG.arrow=null;hintSq=null;EG.msg='';if(endCheck())return;
 EG.state='think';draw();const e0=EG.g;const a=await evalPos(EG.g.fen(),500);if(EG.g!==e0||mode!='endg')return;
 if(a&&a.best){mvUci(EG.g,a.best);EG.plies++}EG.state='try';if(!endCheck())draw()}
async function endA(){if(EG.state!='try')return;EG.hinted=true;thinkOn();EG.msg='Stockfish schlägt vor …';draw();const a=await evalPos(EG.g.fen(),600);if(a&&a.best){EG.arrow=a.best;EG.msg=`Tipp: ${de(uciSan(EG.g,a.best))}`}else EG.msg='Kein Tipp verfügbar.';draw()}
function endB(){if(timedEnd)return timedStop();endStart()}

async function liveInfo(){if(!window.__SERVER||typeof api!='function'){$('liveacc').textContent='';return}
 try{const j=await api('/api/me');const a=[];if(j.user.lichess)a.push('Lichess: '+j.user.lichess);if(j.user.chesscom)a.push('Chess.com: '+j.user.chesscom);
  $('liveacc').innerHTML=(a.length?`${esc(stT(['Deine Konten:','Your accounts:']))} ${esc(a.join(' · '))}. ${esc(stT(['Nach dem Spielen holst du deine Partien unter „Meine Partien“.','After playing, fetch your games under “My games”.']))}`:esc(stT(['Trag deinen Namen bei Lichess oder Chess.com unter „Meine Partien“ ein. Dann holt der Trainer deine Live-Partien.','Enter your Lichess or Chess.com name under “My games”. Then the trainer fetches your live games.'])))+` <button type="button" class="btn sm" data-pvgo="">${esc(stT(['Meine Partien','My games']))}</button>`}catch(e){stErr(e)}}


/* ---------- Eröffnungen im Listen-Stil (wie Taktik/Endspiele) ---------- */
/* Short opening lessons share their progress across mentors. */
const olT=(de,en)=>HJ_DE()?de:trRaw(de);
function olActive(){return OTRAIN&&OTRAIN.name===line.name&&OTRAIN.side===side&&['learn','drill'].includes(mode)?OTRAIN:null}
function olLimit(){const o=olActive();return o?ST_LEARNING.limit(line,side,o.count):line.san.length}
function olSpec(only,mentor=coach().id,daily=false){const x=daily?ST_LEARNING.dailyOpening(REP,lmGet(),mentor,Date.now()):ST_LEARNING.next(REP,lmGet(),mentor,Date.now(),only);return x?Object.assign({},x,{mentor,name:REP[x.rep].line.name,side:REP[x.rep].side}):null}
function olStage(o){return o.review?olT('Wiederholen','Review'):o.stage==='see'?olT('Kennenlernen','Discover'):o.stage==='guide'?olT('Mit Hilfe üben','Guided practice'):olT('Selbstständig spielen','Recall')}
function olTitle(o){return olStage(o)+': '+trRaw(o.name)}
function olDetail(o){return trRaw(o.side==='b'?'Schwarz':'Weiß')+' · '+olT('Die ersten {n} eigenen Züge','Your first {n} moves').replace('{n}',o.count)+' · '+(o.stage==='see'?olT('Zug für Zug mit Erklärung','Step by step with explanations'):o.stage==='guide'?olT('Hinweise erlaubt','Hints welcome'):olT('ohne Fehler und ohne Hinweise','without mistakes or hints'))}
function olStart(spec,story){
 $('repChoice').open=false
 guard(()=>{
  const r=REP[spec.rep];if(!r)return;
  if(!story){HJ.train=null;hjBackHide()}
  if(view!=='auto')setView('auto');
  W=r.w;line=r.line;side=r.side;$('rep').value=String(spec.rep);ls.set('ot-rep',String(spec.rep));
  OTRAIN=Object.assign({},spec,{name:line.name,side,count:Math.min(spec.count,ST_LEARNING.ownCount(line,side)),visited:new Set(),solved:new Set(),hinted:new Set(),mistakes:{},done:false});
  flip=side==='b';info();setMode(spec.stage==='see'?'learn':'drill',true);window.scrollTo({top:0,behavior:'smooth'});
 });
}
function olStatus(){
 const o=olActive();
 $('grid').classList.toggle('ol-active',!!o);
 const testing=!!o&&o.stage==='recall'&&!o.done;
 $('grid').classList.toggle('ol-test',testing);
 for(const id of ['show','copy','study'])$(id).disabled=testing;
 if(testing)$('pgn').classList.add('hide');
 let el=$('openingLesson');if(!o){if(el)el.classList.add('hide');return}
 if(!el){el=document.createElement('section');el.id='openingLesson';el.className='gcard';el.setAttribute('aria-live','polite');const box=$('board').closest('.bbox')||$('board');box.parentNode.insertBefore(el,box)}
 el.classList.remove('hide');el.innerHTML='';const b=document.createElement('b');b.textContent=olStage(o);el.appendChild(b);
 const p=document.createElement('p');p.className='hint';p.textContent=o.feedback||olDetail(o);el.appendChild(p);
 if(o.stage==='guide'&&!o.done&&myDrill()){const u=line.uci[ply];if(!hintSq)hintSq=u.slice(0,2);o.hinted.add(ply);b.textContent+=' · '+u.slice(0,2)+' → '+u.slice(2,4)}
 const button=(label,fn)=>{const bt=document.createElement('button');bt.type='button';bt.className='btn pri';bt.textContent=label;bt.onclick=fn;el.appendChild(bt)};
 if(!o.done&&o.stage==='see'&&ply===olLimit()){
  const gap=Array.from({length:ply},(_,i)=>i).find(i=>!o.visited.has(i));
  if(gap!=null)button(olT('Fehlende Züge ansehen','View skipped moves'),()=>{ply=gap;draw()});
 }
 if(o.done){
  const mission=hjMis('line')
  const next=mission?.task.count&&o.stage==='see'?{...o,stage:'recall'}:olSpec(o.rep,o.mentor);
  if(!o.passed)button(olT('Abschnitt wiederholen','Retry section'),()=>olStart(o,!!HJ.train));
  else if(next)button(olT('Nächster Lernschritt','Next learning step')+' · '+olStage(next),()=>olStart(next,!!mission));
  else{
   const s=ST_LEARNING.segment(lmGet()[o.name],o.side,o.count);
   if(s&&s.due)p.textContent+=' '+olT('Wiederholen','Review')+' · '+new Date(s.due).toLocaleDateString(LANG,{day:'numeric',month:'short'});
   button(T('train.back'),()=>goTab('train'));
  }
 }
}
function olLearnEnd(){const o=olActive();if(!o||o.stage!=='see'||o.done)return;o.visited.add(ply);const n=olLimit();if(ply!==n||Array.from({length:n+1},(_,i)=>i).some(i=>!o.visited.has(i)))return;olFinish()}
// Nur abgeschlossene Versuche derselben Variante, Farbe und Abschnittslänge vergleichen.
function olReview(o,previous){
 if(o.stage!=='recall')return ''
 if(o.passed)return previous?.passed===false?T('lesson.improved'):''
 const candidates=Object.keys(o.mistakes).map(Number).filter(i=>Number.isInteger(i)&&i>=0&&i<olLimit()&&i%2===(o.side==='b'?1:0)&&o.mistakes[i]>0)
 const repeated=i=>o.mistakes[i]>1||previous?.mistakes?.[i]>0
 const i=candidates.find(repeated)??candidates[0]
 if(i===undefined)return o.hinted.size?T('lesson.hint'):''
 return T(repeated(i)?'lesson.repeat':'lesson.retry',{n:Math.floor(i/2)+1,move:de(line.san[i])})
}
function olFinish(){
 const o=olActive();if(!o||o.done)return;
 if(o.stage!=='see'&&o.solved.size<o.count)return;
 const m=lmGet(),result={errors:errs,hints:o.hinted.size,mistakes:o.mistakes};
 const previous=ST_LEARNING.segment(m[line.name],side,o.count)?.attempts?.filter(a=>a.stage==='recall').at(-1)
 const rec=ST_LEARNING.record(m[line.name],line,side,o.count,o.stage,result,Date.now());m[line.name]=rec.entry;
 o.done=true;o.passed=rec.passed;o.feedback=olReview(o,previous)||(rec.passed?(o.stage==='see'?olT('Angesehen. Als Nächstes probierst du es selbst.','Viewed. Next, try it yourself.'):o.stage==='guide'?olT('Mit Unterstützung geschafft. Das zählt als Fortschritt.','Completed with support. That counts as progress.'):olT('Selbstständig geschafft. Wir wiederholen mit Abstand.','Completed independently. We will review after a break.')):olT('Geschafft mit Unterstützung. Für den selbstständigen Nachweis versuche diesen Abschnitt erneut — dein Fortschritt bleibt erhalten.','Completed with support. Try this section again for independent recall — your progress is kept.'));
 ls.set('ot-lm',JSON.stringify(m));stPush('lm');TV.sk=null;
 tdEvent('opening',{name:o.name,side:o.side,count:o.count,stage:o.stage,passed:rec.passed});
 if(rec.passed)hjCount('line');
 renderRepList();olStatus();msg('');
}
function olLegacyResult(clean){
 const m=lmGet(),old=m[line.name]||{},now=Date.now();let e=old;
 // Keep full attempt histories only for scheduled repertoire lines (200 kB state limit).
 if(!REP.some(r=>r.line===line&&r.side===side)){
  e={...old,updated:now,clean:!!old.clean||clean,learning:old.learning||{}};
 }else ST_LEARNING.sections(line,side).forEach(count=>{const r=ST_LEARNING.record(e,line,side,count,'recall',{errors:errs,hints:openingHints},now);e=r.entry;tdEvent('opening',{name:line.name,side,count,stage:'recall',passed:r.passed})});
 e.n=(old.n||0)+1;m[line.name]=e;ls.set('ot-lm',JSON.stringify(m));TV.sk=null;stPush('lm');
}
function olProgress(e,r){
 const ss=ST_LEARNING.sections(r.line,r.side),a=ss.map(n=>ST_LEARNING.state(e,r.line,r.side,n)),seen=a.filter(s=>s.seen).length,guided=a.filter(s=>s.guided).length,master=a.filter(s=>(s.days||[]).length>=2).length;
 return olT('Abschnitte: {s} angesehen · {g} geübt · {m}/{n} gefestigt','Sections: {s} viewed · {g} practised · {m}/{n} retained').replace('{s}',seen).replace('{g}',guided).replace('{m}',master).replace('{n}',ss.length);
}
function olDueEntry(e){return!!(e&&((e.learning&&Object.values(e.learning).some(s=>s.days&&s.days.length&&s.due&&s.due<=Date.now()))))}

function lmGet(){try{return JSON.parse(ls.get('ot-lm','{}'))||{}}catch(e){return{}}}
let lastDone='';
/* Wiederholung nach Vergessenskurve (Leitner): Kästchen 0–5, Abstände in Tagen */
const SRS_D=[0,1,3,7,14,30],DAY=86400000;
function srsDue(e){return olDueEntry(e)}
function srsLbl(e){if(!e)return T('srs.new');if(!e.learning)return olT('Frühere Übung gespeichert','Previous practice saved');if(srsDue(e))return T('srs.due');const times=Object.values(e.learning).filter(s=>s.days&&s.days.length&&s.due).map(s=>s.due);if(!times.length)return olT('Gelerntes weiterüben','Continue learning');const d=Math.ceil((Math.min(...times)-Date.now())/DAY);return d<=1?T('srs.tom'):T('srs.in',{n:d})}
function srsCount(){return new Set(ST_LEARNING.reviews(REP,lmGet(),Date.now()).map(x=>x.rep)).size}
function lineDone(clean){const key=reqId+'|'+line.name;if(lastDone==key)return;lastDone=key;olLegacyResult(clean);try{hjCount('line',{help:!clean})}catch(e){stErr(e)}renderRepList()}

function renderRepList(){
 if(!$('replist'))return;const m=lmGet(),mark=(e,f)=>{if(!e)return f;const seg=Object.values(e.learning||{}),recall=seg.some(x=>(x.days||[]).length),guided=seg.some(x=>x.guided),label=recall?olT('Abschnitt selbstständig geschafft','Section completed independently'):guided?olT('Mit Unterstützung geübt','Practised with support'):e.learning?olT('Mit Erklärung angesehen','Viewed with explanations'):olT('Frühere Übung gespeichert','Previous practice saved');return `<span class="chkd" data-ui="background" style="--ui-background:${recall?ART.success:guided?ART.gold:ART.info}" title="${esc(label)}">${icon('check')}</span>`};
 const curRep=view=='auto'?REP.findIndex(r=>r.line===line):-1;
 $('replist').innerHTML=REP.map((r,i)=>{const e=m[r.line.name];return`<button class="chr eg${i==curRep?' on':''}" data-r="${i}"><span class="ce">${mark(e,r.side=='w'?'♔':'♚')}</span><span><b>${esc(trRaw(r.line.name))}</b><small>${esc(T(r.side=='w'?'tv.l.white':'tv.l.black'))} · ${srsDue(e)?`<span class="srsd">${esc(srsLbl(e))}</span>`:esc(srsLbl(e))}${e?' · '+esc(olProgress(e,r)):''}</small></span></button>`}).join('')+
  `<button class="chr eg${view=='man'?' on':''}" data-r="custom"><span class="ce">${view=='man'?mark(m[line.name],icon('edit')):icon('edit')}</span><span><b>${view=='man'?esc(line.name):'Individuell'}</b><small>${view=='man'?'aus dem Katalog · tippen zum Ändern':`Eine der ${DATA.reduce((a,d)=>a+d.lines.length,0)} Varianten aus dem Katalog wählen`}</small></span></button>`;
 $('replist').querySelectorAll('.chr').forEach(b=>b.onclick=()=>{$('repChoice').open=false;const v=b.dataset.r;if(v=='custom'&&view=='man'){pickOpen(true);$('manbox').scrollIntoView({behavior:'smooth',block:'start'});return}$('rep').value=v;$('rep').onchange();if(v=='custom')setTimeout(()=>$('manbox').scrollIntoView({behavior:'smooth',block:'start'}),100);else window.scrollTo({top:0,behavior:'smooth'})});
 const learned=REP.filter(r=>m[r.line.name]&&m[r.line.name].n>0).length;
 const next=olSpec(),bt=$('olNext');bt.classList.toggle('hide',!next);
 if(next){bt.textContent=olStage(next)+' · '+trRaw(next.name);bt.onclick=()=>olStart(next)}
 const due=srsCount();$('ostat').innerHTML=`<b>${esc(olT('Repertoire: {n} Varianten kennengelernt','Repertoire: {n} openings explored').replace('{n}',learned))}</b> · ${due?`<span class="srsd">${esc(T('srs.today',{n:due}))}</span>`:esc(T('srs.none'))}`;
}
