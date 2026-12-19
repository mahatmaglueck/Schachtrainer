/* ================= Partieanalyse im Fokus-Modus ================= */
/* Startseite der Partie-Ansicht: Import → Farbe → Analyse → Fokus-Modus */
function gCur(){return GV.loaded?GV.fens[0]:'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'}
function gOverlayItems(){return[]}
function gameTap(){}
function gRender(){
 const has=GV.loaded;
 $('gready').classList.toggle('hide',!has);$('gempty').classList.toggle('hide',has);
 if(!has){zSync();return}
 const H=GV.headers,me=GV.myKnown?GV.my:null;
 $('gplayers').textContent=`${H.White||'Weiß'}${H.WhiteElo?' ('+H.WhiteElo+')':''} – ${H.Black||'Schwarz'}${H.BlackElo?' ('+H.BlackElo+')':''}`;
 $('gmeta').textContent=[H.Result,GV.op?`Eröffnung: ${GV.op.line.name} – ${GV.op.dev===null?'Hauptvariante bis zum Ende gespielt':'Theorie verlassen in Zug '+GV.fens[GV.op.dev].split(' ')[5]+(myMove(GV.op.dev)?' (von dir)':' (vom Gegner)')}`:H.Opening,`${Math.ceil(GV.san.length/2)} Züge`].filter(Boolean).join(' · ');
 $('gcolor').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.c==me));
 {const sh=!!me;$('gcolor').classList.add('hide');if($('gcolor').previousElementSibling)$('gcolor').previousElementSibling.classList.add('hide');document.querySelector('.gbig').classList.toggle('hide',!sh)}
 const ready=!!GV.cls.length;
 $('gpuzzle').classList.toggle('hide',ready&&!puzzleList().length)
 $('gstart').disabled=$('gpuzzle').disabled=!me||GV.busy;
 {loadPRes();const L=ready?puzzleList():[],solved=L.filter(k=>P.res[k]=='ok'||P.res[k]=='retry').length;$('gpuzzle').textContent=ready?`Fehler-Puzzle (${L.length})`:'Fehler-Puzzle';$('gpuzzle').title=ready?`${solved} von ${L.length} gelöst`:''}
 $('gstarthint').textContent=!me?'':ready?'':'Beim ersten Öffnen analysiert Stockfish die Partie (ca. 30–60 s).';
  if(ready){const c=countMine();$('gstats').innerHTML=['mmate','blun','mist','inacc'].map(k=>`<span><i data-ui="background" style="--ui-background:${CL[k][1]}"></i>${CL[k][0]}: <b>${c[k]||0}</b></span>`).join('')}
 else $('gstats').innerHTML='';
 zSync();
}
function countMine(){const c={};GV.cls.forEach((x,i)=>{if(x&&myMove(i))c[x.k]=(c[x.k]||0)+1});return c}

/* ---- Schlüsselmomente: deine Fehler + starke Züge ---- */
const BADGE={book:['T',ART.info],mmate:['#',ART.error],blun:['??',ART.error],mist:['?',ART.amber55],inacc:['?!',ART.gold],great:['!',ART.success],best:['★',ART.success],good:['✓',ART.leaf49]};
const LABEL={...Object.fromEntries(Object.entries(CL).map(([k,v])=>[k,v[0]])),great:'Stark',good:'Solide',book:'Theorie verlassen'};
const pov=(e,c)=>c=='w'?WC(e):-WC(e);
function kind(k){
 const c=GV.cls[k];if(!c)return null;
 if(GV.op&&GV.op.dev===k&&myMove(k)&&!['mmate','blun','mist'].includes(c.k))return'book';
 if(c.k=='best'&&k>0&&GV.an[k-1]&&myMove(k)){const me=GV.fens[k].split(' ')[1];if(pov(GV.an[k],me)-pov(GV.an[k-1],me)>=0.2)return'great'}
 return c.k;
}
function keyMoves(){return GV.cls.map((c,k)=>k).filter(k=>myMove(k)&&['book','mmate','blun','mist','inacc','great'].includes(kind(k)))}
const isBook=k=>kind(k)=='book';
const tgt=k=>isBook(k)?GV.op.line.uci[k]:GV.an[k].best;
const theoryLine=(k,n)=>sanNum(GV.fens[k],GV.op.line.san.slice(k,k+(n||4)));
const isErr=k=>k!==null&&k>=0&&myMove(k)&&['book','mmate','blun','mist','inacc'].includes(kind(k));

/* ---- Kommentare: sofort automatisch aus Stockfish-Daten, dann (optional) von Claude ---- */
GV.cm={};
function autoComment(k){
 if(isBook(k)){const L=GV.op.line,ex=L.ch?L.ch.m[k]:null;return{label:'Theorie',kurz:`Hier verlässt du die Hauptvariante ${L.name}.`,besser:theoryLine(k,3),warum:ex?`Der Theoriezug: ${ex}`:`Die Theorie spielt hier ${sanNum(GV.fens[k],[L.san[k]])}. Lern die Fortsetzung im Repertoire oder Katalog.`}}
 const kd=kind(k),a=GV.an[k],b=GV.an[k+1],fen=GV.fens[k],me=fen.split(' ')[1],played=sanNum(fen,[GV.san[k]]);
 const best=a&&a.best?sanNum(fen,pvSan(fen,[a.best],1)):null,line=a?.pv?.length?sanNum(fen,pvSan(fen,a.pv||[a.best],5)):best||'';
 const reply=b&&b.best?sanNum(GV.fens[k+1],pvSan(GV.fens[k+1],b.pv||[b.best],1)):null;
 const ev=x=>{const v=pov(x,me);return v>0.6?'klar besser':v>0.2?'etwas besser':v>-0.2?'ausgeglichen':v>-0.6?'etwas schlechter':'klar schlechter'};
 if(kd=='mmate')return{kurz:'Hier hattest du ein Matt.',besser:line,warum:`Mit ${played} lässt du das forcierte Matt aus.`};
 if(kd=='great')return{kurz:`Stark! ${played} bestraft den Fehler deines Gegners.`,besser:'',warum:`Deine Stellung ist jetzt ${ev(b)}.`};
 if(['blun','mist','inacc'].includes(kd)){
  const w=kd=='blun'?'ein grober Fehler':kd=='mist'?'ein Fehler':'ungenau';
  return{kurz:`${played} ist ${w}.`,besser:best||'',warum:`Vorher stand es für dich ${ev(a)}, danach ${ev(b)}.`+(reply?` Der Gegner kann jetzt ${reply} spielen.`:'')};
 }
 return{kurz:kd=='best'?`${played} ist der beste Zug.`:`${played} ist solide.`,besser:'',warum:''};
}
/* Kürzt auf ganze Sätze innerhalb einer Zeichengrenze (feste Regel außerhalb des Modells) */
function clip(s,max){s=String(s||'').replace(/\s+/g,' ').trim();if(s.length<=max)return s;const parts=s.match(/[^.!?]+[.!?]+/g)||[s];let out='';for(const p of parts){if((out+p).length>max)break;out+=p}return(out||s.slice(0,max-1)+'…').trim()}
function parseComment(txt){
 let o=null;const m=String(txt).match(/\{[\s\S]*\}/);if(m){try{o=JSON.parse(m[0])}catch(e){stErr(e)}}
 if(!o){const L=k=>{const x=String(txt).match(new RegExp(k+'\\s*:\\s*(.+)','i'));return x?x[1]:''};o={kurz:L('kurz'),besser:L('besser'),warum:L('warum')}}
 if(!o.kurz)return null;
 return{kurz:clip(o.kurz,110),besser:clip(o.besser,140),warum:clip(o.warum,240)};
}
async function claudeComment(k){
 if(!SAMPLE||GV.cm[k]&&GV.cm[k].src!='auto'||GV.cmPending)return;
 GV.cmPending=k;renderZen();
 const fen=GV.fens[k],a=GV.an[k],b=GV.an[k+1],kd=kind(k);
 const bookInfo=isBook(k)?`\nWICHTIG: Mit diesem Zug verlässt der Nutzer die Eröffnungs-Hauptvariante „${GV.op.line.name}“. Theoriezug wäre ${sanNum(fen,[GV.op.line.san[k]])}, Theorie-Fortsetzung ${theoryLine(k,4)}. Erkläre die Idee des Theoriezugs; nenne ihn unter „besser“.`:'';
 const data=`Zug des Nutzers: ${sanNum(fen,[GV.san[k]])} – Analyse: ${LABEL[kd]}.\nStellung vor dem Zug (FEN): ${fen}\n${asciiBoard(fen)}\nStockfish vor dem Zug: ${fmtEval(a)} (Sicht Weiß), beste Fortsetzung ${sanNum(fen,pvSan(fen,a.pv||[a.best],5))}\nStockfish nach dem Zug: ${fmtEval(b)}, beste Antwort des Gegners ${b&&b.pv?sanNum(GV.fens[k+1],pvSan(GV.fens[k+1],b.pv,3)):'–'}\nLetzte Züge: ${sanNum(GV.fens[Math.max(0,k-6)],GV.san.slice(Math.max(0,k-6),k))}${bookInfo}`;
 const prompt=`${SYS}\n\nKommentiere diesen Zug für eine Partieanalyse auf dem Handy. Antworte NUR mit JSON in genau dieser Form:\n{"kurz":"…","besser":"…","warum":"…"}\n- kurz: EIN Satz, höchstens 12 Wörter, die Kernaussage (z. B. was der Zug übersieht).\n- besser: der bessere Zug mit höchstens 2 Folgezügen und einem Halbsatz zur Idee, höchstens 15 Wörter. Leer bei starken Zügen.\n- warum: höchstens 2 kurze Sätze, du-Form, die Idee dahinter.\nNenne nur Züge aus den Stockfish-Daten. Erwähne keine Rechentiefe und keine Zahlenbewertung.\n\n${data}`;
 const t0=performance.now();
 try{
  const ac=new AbortController(),to=setTimeout(()=>ac.abort(),30000);
  const r=await SAMPLE(prompt,{signal:ac.signal,modelTier:'default'});clearTimeout(to);
  const pc=parseComment(r.text),dt=((performance.now()-t0)/1000).toFixed(1).replace('.',',');
  const v=pc?verifyMoves([pc.kurz,pc.besser,pc.warum].join(' '),k+1):{bad:['Format'],ok:[]};
  if(!pc){log('Claude',`Kommentar zu Zug ${k+1} verworfen – falsches Format`)}
  else if(v.bad.length){log('Claude',`Kommentar zu Zug ${k+1} verworfen – unbestätigte Züge: ${v.bad.join(', ')}`)}
  else{GV.cm[k]={...pc,src:'claude',meta:`${dt} s · ${v.ok.length} Züge geprüft`};ls.set('ot-cm2-'+GV.id,JSON.stringify(GV.cm));if(window.__SERVER)srvSave({comments:GV.cm});log('Claude',`Kommentar zu Zug ${k+1} · ${dt} s · ${prompt.length} Zeichen Kontext`)}
 }catch(e){log('Claude',`Kommentar nicht verfügbar (${e&&e.code||e&&e.name||'Fehler'}) – automatischer Kommentar bleibt`);if(e&&e.code=='not_granted')SAMPLE=null}
 GV.cmPending=null;renderZen();
}

/* ---- Fokus-Modus ---- */
const Z={open:false,i:0,st:'view',k:null,sel:null,tries:0,fen:null,flip:false,prev:null,msg:''};
function zSetMode(m){
 Z.summary=false;Z.busy=false;Z.check=null;ZV=null
 $('zshow').classList.remove('hide','pri')
 $('zgo').classList.add('pri')
 $('zgo').disabled=false
 sheet(null)
 $('zen').classList.remove('reviewSummary')
 for(const [id,mode] of [['gstart','analysis'],['gpuzzle','puzzle']]){
  $(id).setAttribute('aria-pressed',String(m===mode))
  $(id).classList.toggle('pri',m===mode||m==='plain'&&mode==='analysis')
 }
 $('zeval').style.visibility='visible'
 $('zen').classList.toggle('zPuzzle',m==='puzzle');Z.mode=m;if(typeof renderList=='function'&&window.__SERVER)setTimeout(renderList,0);$('zen').classList.toggle('plain',m=='plain');$('zx').style.visibility=m=='puzzle'?'visible':'hidden';$('ztitletx').textContent=m=='puzzle'?'Fehler-Puzzle':m=='analysis'?'Partieanalyse':'Partie';$('gstart').classList.toggle('on',m=='analysis');$('gpuzzle').classList.toggle('on',m=='puzzle')}
function openZen(passive){
 if(!GV.cls.length){zPlain();return}
 zSetMode('analysis');$('zeval').style.visibility='visible';Z.open=view=='game';Z.flip=GV.my=='b';Z.prev=null;
 const keys=keyMoves();if(passive||!keys.length){Z.open=true;goPos(0);Z.open=view=='game';return}goMove(keys[0]);
 log('Fokus','Fehleranalyse geöffnet');
}
function closeZen(){
 if(chatAbort)chatAbort.abort();
 P.busy=false;sheet(null);if(GV.cls.length&&GV.myKnown)openZen(true);else zPlain();gRender();
}
function goMove(k){ZV=null;Z.summary=false;Z.check=null;Z.busy=false;Z.hinted=false;Z.why=true;Z.hint=null;Z.st='view';Z.k=k;Z.i=k+1;Z.sel=null;Z.tries=0;Z.msg='';Z.fen=null;renderZen();if(isErr(k)||kind(k)=='great')claudeComment(k)}
function zNavLbl(){if(ZV){$('zprev').disabled=false;$('zfirst').disabled=false;$('znext').disabled=true;$('zlast').disabled=false;$('zvlbl').textContent=T('var.lbl',{n:ZV.g.history().length});return}$('zfirst').disabled=$('zprev').disabled;$('zlast').disabled=$('znext').disabled;
 let t='';if(Z.mode=='puzzle'){const N=(P.list||[]).length;t=N?`Puzzle ${P.n+1} / ${N}`:''}else{const i=Z.i||0;t=i?`${Math.floor((i-1)/2)+1}${(i-1)%2?'…':'.'} ${de(GV.san[i-1]||'')}`:'Start'}
 $('zvlbl').textContent=t}
function goPos(i,summary=false){ZV=null;Z.summary=summary;Z.check=null;Z.busy=false;Z.why=true;Z.hinted=false;Z.hint=null;i=Math.max(0,Math.min(GV.san.length,i));Z.st='view';Z.i=i;Z.k=i>0?i-1:null;Z.sel=null;Z.msg='';Z.fen=null;renderZen()}
const START_FEN='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
function zPlain(){if(chatAbort)chatAbort.abort();sheet(null);zSetMode('plain');Z.st='view';Z.k=null;Z.fen=null;Z.sel=null;Z.flip=GV.my=='b';Z.i=Math.max(0,Math.min(GV.loaded?GV.san.length:0,Z.i||0));Z.open=view=='game';renderPlain()}
function zSync(){
 if(view!='game')return;Z.open=true;
 const ready=GV.loaded&&GV.cls.length&&GV.myKnown&&!GV.busy;
 if(Z.gid!==(GV.loaded?GV.id:'')){Z.gid=GV.loaded?GV.id:'';Z.i=0;if(ready)openZen(true);else zPlain();return}
 if(Z.mode=='plain'){if(ready)openZen(true);else renderPlain();return}
 if(!ready){zPlain();return}
 renderZen();
}
function renderPlain(){
 if(!Z.open)return;
 const has=GV.loaded,n=has?GV.san.length:0,fen=has?GV.fens[Z.i]:START_FEN,B=parse(fen.split(' ')[0]),last=has&&Z.i>0?GV.uci[Z.i-1]:null;
 renderAnalysisBoard({fen,flip:Z.flip,last,onTap:n=>{if(has&&GV.myKnown&&!GV.busy)zVarTap(n)}});
 $('zov').innerHTML='';$('zevaltx').textContent=has?`${Z.i}/${n}`:'';$('zevalfill').style.width='0';
 const ic=$('zicon'),num=$('znum'),lb=$('zlabel'),tx=$('ztext'),src=$('zsrc');ic.textContent='';ic.style.background='transparent';$('zev').textContent='';src.textContent='';tx.className='ztext';
 num.textContent=has&&Z.i>0?GV.fens[Z.i-1].split(' ')[5]+(GV.fens[Z.i-1].split(' ')[1]=='w'?'.':'…'):'';
 if(!has){lb.textContent=stT(['Noch keine Partie geöffnet','No game open yet']);tx.innerHTML=`${esc(stT(['Wähle eine Partie für die Analyse.','Choose a game to analyse.']))} <button type="button" class="btn sm" data-pvgo="">${esc(stT(['Meine Partien','My games']))}</button>`}
 else if(!GV.myKnown){lb.textContent=Z.i>0?de(GV.san[Z.i-1]):'Welche Farbe hattest du?';tx.innerHTML=`${Z.i>0?'Welche Farbe hattest du? ':''}Dann analysiert Stockfish deine Züge.<div class="zplainbtns"><button class="btn" data-zc="w">♔ Weiß</button><button class="btn" data-zc="b">♚ Schwarz</button></div>`;
  tx.querySelectorAll('[data-zc]').forEach(b=>b.onclick=()=>{const t=$('gcolor').querySelector(`[data-c=${b.dataset.zc}]`);if(t)t.click()})}
 else if(GV.busy){lb.textContent='Stockfish analysiert …';tx.textContent='Das dauert beim ersten Mal ca. 30–60 Sekunden. Den Fortschritt siehst du unten.'}
 else{lb.textContent=Z.i>0?de(GV.san[Z.i-1]):'Startstellung';tx.innerHTML=`Mit ‹ › gehst du durch die Partie.`}
 $('ztrack').innerHTML=`<i class="zline"></i>`+(has?`<span class="zcur" data-ui="left" style="--ui-left:${n?Z.i/n*100:0}%"></span>`:'');
 $('zprev').disabled=!has||Z.i==0;$('znext').disabled=!has||Z.i==n;zNavLbl();
}
function zFen(){return Z.fen||GV.fens[Z.i]}
function zLast(){if(Z.st=='try')return null;if(Z.st=='show'||Z.st=='solved')return Z.u;return Z.i>0?GV.uci[Z.i-1]:null}
// Am Anfang und nach dem letzten Moment bleibt die Lösung verdeckt.
function zOverview(){
 return Z.mode==='analysis'&&(Z.k===null||Z.summary)
}
function zReviewCard(keys){
 const list=puzzleList()
 loadPRes()
 const next=list.find(k=>P.res[k]!=='ok')
 const message=!list.length?'clear':next===undefined?'clean':isBook(next)?'book':kind(next)==='mmate'?'mate':'focus'
 $('zicon').innerHTML=icon('chart')
 $('zicon').style.background='transparent'
 $('znum').textContent=''
 $('zlabel').textContent=T('review.title')
 $('zev').textContent=''
 $('ztext').className='ztext'
 $('ztext').textContent=T('review.'+message,{n:next===undefined?'':GV.fens[next].split(' ')[5]})
 $('zsrc').textContent=T('review.count',{n:keys.length,m:list.length})
 $('zshow').classList.toggle('hide',!list.length)
 $('zshow').classList.toggle('pri',!!list.length)
 $('zshow').disabled=!list.length
 $('zshow').textContent=T('review.practice')
 $('zgo').classList.toggle('pri',!list.length)
 $('zgo').textContent=T(keys.length?'review.moments':'review.replay')
}
function zAdvance(){
 if(zOverview()){
  const first=keyMoves()[0]
  if(first!==undefined)goMove(first)
  else goPos(1)
  return
 }
 const next=nextKey()
 if(next===null)goPos(GV.san.length,true)
 else goMove(next)
}
function renderZen(){
 if(ZV&&Z.open&&Z.mode!='puzzle'){renderVar();return}
 if(Z.open&&!chatAbort&&!$('zsheet').classList.contains('hide')&&Z.mode!='puzzle'){const i=ctxIdx();if(i!=null&&i!==GV.i){GV.i=i;setTimeout(()=>renderChat(),0)}}
 if(!Z.open)return;
 if(Z.mode=='plain'){renderPlain();return}
 if(!$('zsheet').classList.contains('hide')){GV.i=Z.mode=='puzzle'?P.k:(Z.st=='view'?Z.i:Z.k);renderChat()}
 if(Z.mode=='puzzle'){renderPuzzle();return}
 const fen=zFen(),B=parse(fen.split(' ')[0]),last=zLast();
 // Brett
 const badgeSq=(!zOverview()&&Z.st=='view'&&Z.k!==null)?GV.uci[Z.k].slice(2,4):null,bk=Z.k!==null?kind(Z.k):null;const bdg={};if(badgeSq&&bk&&BADGE[bk]&&bk!='good')bdg[badgeSq]=`<span class="badge" data-ui="background" style="--ui-background:${BADGE[bk][1]}">${BADGE[bk][0]}</span>`;
 const mk={};if(Z.hint)mk[Z.hint]='hint';
 renderAnalysisBoard({fen,flip:Z.flip,last,sel:Z.sel,marks:mk,badges:bdg,onTap:zTap});const zb=$('zboard');
 zAnimate();
 // Pfeile
 let arrows=[];
 if(Z.st=='show'&&Z.k!==null)arrows=[['x',GV.uci[Z.k].slice(0,4)],['b',tgt(Z.k).slice(0,4)]];
 const sv=$('zov');
 sv.innerHTML=arrows.length?'<defs>'+['x','b'].map(k=>`<marker id="z${k}" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3" markerHeight="3" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${COL[k]}"/></marker>`).join('')+'</defs>'+arrows.map(([k,v])=>{const p=s=>{const f=s.charCodeAt(0)-97,r=+s[1]-1;return[(Z.flip?7-f:f)+.5,(Z.flip?r:7-r)+.5]};const[x1,y1]=p(v.slice(0,2)),[x2,y2]=p(v.slice(2,4)),dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy);return`<line x1="${x1}" y1="${y1}" x2="${x2-dx/L*.3}" y2="${y2-dy/L*.3}" stroke="${COL[k]}" stroke-width=".14" stroke-linecap="round" opacity=".85" marker-end="url(#z${k})"/>`}).join(''):'';
 // Bewertung (aus deiner Sicht)
 $('zeval').style.visibility=Z.st==='try'?'hidden':'visible'
 const e=Z.st=='try'?GV.an[Z.k]:GV.an[Z.i];
 if(e){const v=pov(e,GV.my);$('zevalfill').style.width=((v+1)/2*100)+'%';const mine={cp:e.cp===null||e.cp===undefined?null:(GV.my=='w'?e.cp:-e.cp),mate:e.mate===null||e.mate===undefined?null:(GV.my=='w'?e.mate:-e.mate)};$('zevaltx').textContent=fmtEval(mine)}
 // Karte
 $('zen').classList.toggle('reviewSummary',zOverview())
 if(!zOverview())zCard();
 // Zeitleiste
 const n=GV.san.length,keys=keyMoves();
 $('ztrack').innerHTML=`<i class="zline"></i>`+keys.map(k=>`<button class="zdot" data-k="${k}" data-ui="left background" style="--ui-left:${(k+1)/n*100}%;--ui-background:${BADGE[kind(k)][1]}" aria-label="Zug ${GV.fens[k].split(' ')[5]}: ${LABEL[kind(k)]}"></button>`).join('')+`<span class="zcur" data-ui="left" style="--ui-left:${Z.i/n*100}%"></span>`;
 $('ztrack').querySelectorAll('.zdot').forEach(b=>b.onclick=()=>goMove(+b.dataset.k));
 // Knöpfe
 $('zbetter').classList.add('hide')
 $('zsolvet').textContent=trRaw('Fehler-Puzzle')
 if(zOverview())zReviewCard(keys)
 else{
  const canTry=isErr(Z.k)&&!!tgt(Z.k)&&Z.st!=='solved'
  $('zshow').classList.toggle('hide',!canTry)
  $('zshow').classList.remove('pri')
  $('zshow').disabled=!canTry||!!Z.busy
  $('zshow').textContent=Z.st==='show'?'Zurück':Z.st==='try'?(Z.hint?'Lösung':Z.hinted?T('lesson.piece'):'Tipp'):trRaw('Lösen')
  $('zgo').classList.toggle('pri',Z.st!=='try')
  $('zgo').textContent=trRaw('Weiter')
  const index=keys.indexOf(Z.k)
  if(index>=0)$('znum').textContent=T('review.index',{n:index+1,m:keys.length})+' · '+$('znum').textContent
 }
 zTools(zOverview()?'puzzle':Z.st==='try'?'bulb':'target',Z.st==='try'?'skip':'forward')
 $('zprev').disabled=Z.st!='view'||Z.i==0;$('znext').disabled=Z.st!='view'||Z.i==n;zNavLbl();
}
function zTools(first,last,done=false){
 boardTools($('ztools'),'review')
 const tools=[['zshow',first],['zshare','link'],['zchatb','message'],['zbetter','undo'],['zgo',last]]
 for(const [id,symbol] of tools){
  const b=$(id)
  if(id==='zshare'||id==='zchatb')b.classList.toggle('hide',done||(id==='zshare'&&!window.__SERVER))
  if(b.classList.contains('hide'))continue
  const label=id==='zshare'?trRaw('Teilen'):id==='zchatb'?T('mx.chat'):trRaw(b.textContent)
  const detail=id==='zchatb'?trRaw('Trainer fragen'):id==='zgo'&&last==='skip'?label+' · '+trRaw('Überspringen'):label
  toolCaption(id,symbol,label,detail)
 }
}
function zCard(){
 const k=Z.k,ic=$('zicon'),lb=$('zlabel'),tx=$('ztext'),src=$('zsrc'),num=$('znum'),ev=$('zev');
 if(k===null||Z.summary)return
 const kd=kind(k)||'good',fen=GV.fens[k],mine=myMove(k);
 num.textContent=fen.split(' ')[5]+(fen.split(' ')[1]=='w'?'.':'…');
 ic.textContent=BADGE[kd][0];ic.style.background=BADGE[kd][1];
 lb.textContent=mine?LABEL[kd]:'Zug des Gegners';
 ev.textContent=Z.st=='view'&&GV.an[k+1]?fmtEval({cp:GV.an[k+1].cp===null?null:(GV.my=='w'?GV.an[k+1].cp:-GV.an[k+1].cp),mate:GV.an[k+1].mate===null?null:(GV.my=='w'?GV.an[k+1].mate:-GV.an[k+1].mate)}):'';
 if(Z.st=='try'){lb.textContent=isBook(k)?T('review.try'):'Finde den besseren Zug';tx.textContent=(Z.msg||(isBook(k)?T('review.book',{n:fen.split(' ')[5]}):`In der Partie hast du ${de(GV.san[k])} gespielt. Welcher Zug ist besser?`));src.textContent=Z.tries?`${Z.tries} Versuch${Z.tries>1?'e':''}`:'';tx.className='ztext'+(Z.msgBad?' bad':'');return}
 tx.className='ztext';
 if(Z.st=='solved'||Z.st=='show'){const a=GV.an[k];if(Z.st=='solved'){lb.textContent='Gelöst';ic.textContent='✓';ic.style.background='var(--art-success)'}renderComment(tx,{label:isBook(k)?'Theorie':'',kurz:Z.msg||(isBook(k)?'So geht die Theorie:':'So geht es besser:'),besser:isBook(k)?theoryLine(k,4):sanNum(fen,pvSan(fen,a.pv||[a.best],4)),warum:''});src.textContent='Stockfish';return}
 if(!mine){tx.textContent=`${sanNum(fen,[GV.san[k]])}${GV.op&&GV.op.dev===k?' – dein Gegner verlässt hier die Hauptvariante '+GV.op.line.name+'.':''}${GV.cls[k]&&['blun','mist','mmate'].includes(GV.cls[k].k)?' – ein Fehler deines Gegners. Achte darauf, ihn zu bestrafen.':''}`;src.textContent='';return}
 const c=GV.cm[k],cc=c&&c.src=='claude'?{...c,label:isBook(k)?'Theorie':''}:autoComment(k);renderComment(tx,cc);
 if(c&&c.src=='claude'){src.textContent='Kommentar: Claude · geprüft mit Stockfish'}
 else{src.textContent=GV.cmPending===k?'Claude schreibt einen Kommentar …':(GV.cls[k]&&GV.cls[k].unsure?'Automatischer Kommentar · Bewertung unsicher':'Automatischer Kommentar aus Stockfish-Daten')}
}
function renderComment(el,c){
 el.innerHTML='';
 const p=document.createElement('p');p.className='zk';p.textContent=c.kurz;el.appendChild(p);
 if(c.besser){const b=document.createElement('p');b.className='zbt';const l=document.createElement('span');l.className='zl';l.textContent=c.label||'Besser';b.appendChild(l);b.appendChild(document.createTextNode(c.besser.replace(/^besser( war)?:?\s*/i,'')));el.appendChild(b)}
 if(c.warum){const open=Z.why;const w=document.createElement('p');w.className='zw'+(open?'':' hide');w.textContent=c.warum;
  const t=document.createElement('button');t.className='zwhy';t.setAttribute('aria-expanded',String(!!open));t.textContent=open?'Weniger':'Warum?';t.onclick=()=>{Z.why=!Z.why;renderComment(el,c);el.querySelector('.zwhy')?.focus({preventScroll:true})};if(open){el.appendChild(w);el.appendChild(t)}else{el.appendChild(t);el.appendChild(w)}}
}
function nextKey(){const keys=keyMoves();const cur=Z.k===null?-1:Z.k;const nx=keys.find(k=>k>cur);return nx===undefined?null:nx}
/* Animation für den Fokus-Modus */
function zAnimate(){
 const key=Z.st+'|'+Z.k,now={key,i:Z.i,u:zLast()},pv=Z.prev;Z.prev=now;
 if(REDUCED||!pv||!now.u)return;
 let from,to;
 if(Z.st=='view'&&pv.key.startsWith('view')&&now.i==pv.i+1){from=now.u.slice(0,2);to=now.u.slice(2,4)}
 else if((Z.st=='show'||Z.st=='solved')&&pv.key!=key){from=now.u.slice(0,2);to=now.u.slice(2,4)}
 else return;
 const size=$('zboard').clientWidth/8,col=s=>{const f=s.charCodeAt(0)-97;return Z.flip?7-f:f},row=s=>{const r=+s[1]-1;return Z.flip?r:7-r};
 const sq=$('zboard').querySelector(`.sq[data-s="${to}"]`),p=sq&&sq.querySelector('.pc');if(!p)return;
 sq.style.overflow='visible';sq.style.zIndex=5;p.style.transition='none';p.style.transform=`translate(${(col(from)-col(to))*size}px,${(row(from)-row(to))*size}px)`;void p.offsetWidth;
 p.style.transition='transform .28s cubic-bezier(.25,.8,.25,1)';p.style.transform='translate(0,0)';p.addEventListener('transitionend',()=>{sq.style.overflow='';sq.style.zIndex=''},{once:true});
}
/* Zeigen / Besser */
function zShow(){
 if(!isErr(Z.k))return;
 if(Z.st=='show'){goMove(Z.k);return}
 const b0=tgt(Z.k),g=new Chess(GV.fens[Z.k]);g.move({from:b0.slice(0,2),to:b0.slice(2,4),promotion:b0[4]});
 if(Z.st=='try')zRecord(Z.k,'fail');Z.st='show';Z.u=b0;Z.fen=g.fen();Z.i=Z.k;Z.msg='';renderZen();
}
function zBetter(){
 if(zOverview()){if(puzzleList().length){ZV=null;openPuzzle(true)}return}
 if(!isErr(Z.k)||!tgt(Z.k))return;
 if(Z.st==='try'){
  if(Z.hint){zShow();return}
  Z.msgBad=false
  if(!Z.hinted){Z.hinted=true;Z.msg=thinkText(new Chess(GV.fens[Z.k]),coach().id)||T('think.q4')}
  else{Z.hint=tgt(Z.k).slice(0,2);Z.msg=T('lesson.square',{sq:Z.hint})}
  renderZen();return
 }
 if(Z.st==='show'){goMove(Z.k);return}
 Z.hinted=false;
 Z.st='try';Z.fen=GV.fens[Z.k];Z.i=Z.k;Z.sel=null;Z.tries=0;Z.hint=null;Z.msg='';Z.msgBad=false;renderZen();
}
async function zTap(n){
 if(Z.st=='view'&&!Z.busy){zVarTap(n);return}
 if(Z.st!='try'||Z.busy)return;
 const g=new Chess(Z.fen),p=g.get(n);
 if(p&&p.color==g.turn()){Z.sel=Z.sel==n?null:n;renderZen();return}
 if(!Z.sel)return;
 const legal=g.moves({square:Z.sel,verbose:true}).filter(m=>m.to==n);if(!legal.length){Z.sel=null;renderZen();return}
 const m=g.move({from:Z.sel,to:n,promotion:legal.some(x=>x.promotion)?'q':undefined}),u=m.from+m.to+(m.promotion||''),k=Z.k,a=GV.an[k],me=GV.fens[k].split(' ')[1];
 Z.sel=null;Z.tries++;
 if(u==tgt(k)){zSolved(u,isBook(k)?'Richtig – das ist der Theoriezug!':'Richtig – das ist der beste Zug!');return}
 if(isBook(k)&&u!=GV.uci[k]){Z.msg=`${de(m.san)} ist nicht der Theoriezug. Versuch es nochmal${Z.tries>=2?' oder nimm einen Tipp':''}.`;Z.msgBad=true;renderZen();return}
 if(u==GV.uci[k]){Z.msg='Das ist der Zug aus deiner Partie – such einen besseren.';Z.msgBad=true;renderZen();return}
 Z.busy=true;Z.msg='Prüfe deinen Zug …';Z.msgBad=false;renderZen();
 const check=Z.check={}
 let e
 try{e=await evalPos(g.fen(),500)}catch(err){stErr(err)}
 if(Z.check!==check||!Z.open||Z.mode!=='analysis'||Z.st!=='try'||Z.k!==k)return
 Z.busy=false;Z.check=null;
 if(!e||e.src=='keine'||(e.depth<8&&e.src!='Regel')){Z.msg='Dein Zug konnte nicht sicher geprüft werden – bitte nochmal.';Z.msgBad=true;log('Üben','Prüfung unsicher → nicht gewertet');renderZen();return}
 const drop=pov(a,me)-pov(e,me),ok=isMateFor(a,me)?(isMateFor(e,me)||e.mate===0):drop<0.08;
 if(ok){zSolved(u,'Auch gut – fast so stark wie der beste Zug.');return}
 Z.msg=`${de(m.san)} ist nicht besser (${fmtEval(e)}). Versuch es nochmal${Z.tries>=2?' oder nimm einen Tipp':''}.`;Z.msgBad=true;renderZen();
}
function zRecord(k,r){if(!puzzleList().includes(k))return;loadPRes();P.res[k]=r;savePRes()}
function zSolved(u,text){setTimeout(()=>boardOk($('zboard'),u.slice(2,4)),30);zRecord(Z.k,Z.hinted||Z.tries>1?'retry':'ok');Z.hint=null;const g=new Chess(GV.fens[Z.k]);g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});Z.st='solved';Z.u=u;Z.fen=g.fen();Z.msg=text+(Z.tries>1?` (${Z.tries} Versuche)`:'');log('Üben',`Zug ${Z.k+1}: gelöst nach ${Z.tries} Versuch(en)`);renderZen()}
/* Bodenblätter: Chat, Protokoll */
function sheet(id){$('zlogsheet').classList.toggle('hide',id!='zlogsheet');$('zsheet').classList.toggle('hide',id!='zsheet');$('zen').classList.toggle('chat-on',id=='zsheet');$('zmenu').classList.add('hide');if(id=='zlogsheet'){renderLog();if(window.__SERVER)srvUsage()}if(id=='zsheet')renderChat();}

