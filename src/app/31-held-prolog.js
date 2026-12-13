/* ================= Prolog „Der Brief“: kurzes Onboarding vor Kapitel 1 =================
   Fünf kurze Szenen mit Gustav: Brief → erster Zug → Rundgang durch die Reiter → Werkzeuge → eigene Konten (freiwillig).
   Erscheint beim ersten Öffnen der Reise (nur wenn noch nichts geschafft ist), jederzeit überspringbar,
   nochmal ansehen über den Link unten in der Reise. */
const HJP={i:0,el:null,g:null,sel:null};
function hjProT(de,en){return HJ_DE()?de:trRaw(en)}
function hjProScenes(){const n=esc(hjName());return[
 {img:'prolog',t:hjProT('Der Brief','The letter'),p:[hjProT(`Es ist ein ganz gewöhnlicher Abend im „Schwarzen Springer“. Doch auf deinem Platz liegt ein Brief, versiegelt mit rotem Wachs. Darauf: ein Turm. Und dein Name – <b>${n}</b>.`,`An ordinary evening at the “Black Knight”. But on your seat lies a letter, sealed with red wax. On it: a tower. And your name – <b>${n}</b>.`),
   hjProT('„Lies ihn ruhig später“, brummt der blinde Gustav. „Erst will ich sehen, wie du ziehst.“','“Read it later,” grumbles blind Gustav. “First I want to see how you move.”')],btn:hjProT('Zum Brett ›','To the board ›')},
 {board:true,t:hjProT('Der erste Zug','The first move'),p:[hjProT('Zieh deinen Königsbauern zwei Felder nach vorn – von <b>e2</b> nach <b>e4</b>. Tippe erst die Figur, dann das Zielfeld. Oder schieb sie mit dem Finger.','Move your king’s pawn two squares – from <b>e2</b> to <b>e4</b>. Tap the piece, then the target square. Or slide it with your finger.')],btn:hjProT('Weiter ›','Next ›')},
 {spot:'#sw',t:hjProT('Der Weg durchs Dorf','The way through the village'),tour:[['held',hjProT('<strong>Reise</strong> – hier bist du. Kapitel für Kapitel, Gegner für Gegner.','<strong>Journey</strong> – you are here. Chapter by chapter, opponent by opponent.')+' '+esc(T('journey.hint'))],
   ['heute',hjProT('<strong>Heute</strong> – dein Trainer sagt dir jeden Tag, was sich lohnt. Ein paar Minuten genügen.','<strong>Today</strong> – your coach tells you every day what is worth doing. A few minutes are enough.')],
   ['train',hjProT('<strong>Trainieren</strong> – Eröffnungen, Taktik und Endspiele. Später auch deine eigenen Partien und deine Fehler daraus.','<strong>Train</strong> – openings, tactics and endgames. Later also your own games and the mistakes in them.')],
   ['spielen',hjProT('<strong>Spielen</strong> – richtige Partien gegen Gegner mit Charakter. Ein Trainer schaut dir über die Schulter.','<strong>Play</strong> – real games against opponents with character. A coach watches over your shoulder.')]]},
 {spot:'#zentop',t:hjProT('Deine Werkzeuge','Your tools'),p:[hjProT('Mit diesem Knopf wird es still: Nur noch das Brett bleibt. Und wenn dein Trainer mitten im Spiel zu dir ans Feld kommt – hör ihm zu, er meint es gut.','This button makes it quiet: only the board stays. And when your coach comes to the square mid-game – listen, he means well.')]},
 {acc:true,t:hjProT('Deine Spuren','Your tracks'),p:[hjProT('„Hast du schon irgendwo gespielt?“ Gustav legt den Kopf schief. „Dann verrat mir deine Namen – ich lerne deine Partien kennen, und dein Schatten auch.“','“Have you played anywhere before?” Gustav tilts his head. “Tell me your names – I’ll get to know your games, and so will your shadow.”')],btn:hjProT('Weiter ›','Next ›'),later:hjProT('Später','Later')},
 {img:'dorf1',t:hjProT('Die Tür geht auf','The door opens'),p:[hjProT('Gustav lächelt. „Du hast eine gute Hand. Und jetzt – Lotte wartet schon am Fenstertisch.“','Gustav smiles. “You have a good hand. And now – Lotte is already waiting at the window table.”'),hjProT('Den Brief steckst du ein. Er wird dich noch weit führen.','You pocket the letter. It will take you far.')],btn:hjProT('Kapitel 1 beginnen ›','Begin chapter 1 ›'),fin:true}]}
function hjProClose(done){try{const e=$('hjpro');if(e)e.remove();const sp=$('hjpspot');if(sp)sp.remove()}catch(e){}if(done){HJ.s.pro=Date.now();if(done=='fin')HJ.s.xp=(HJ.s.xp||0)+25;hjSave()}}
function hjProlog(i){HJP.i=i||0;hjProClose();hjProShow()}
function hjProShow(){
 const S=hjProScenes(),sc=S[HJP.i];if(!sc){hjProClose('fin');return}
 const sp=$('hjpspot');if(sp)sp.remove();let ov=$('hjpro');
 if(!ov){ov=document.createElement('div');ov.id='hjpro';ov.className='hjpro';document.body.appendChild(ov)}
 if(sc.spot){ov.classList.add('hide');hjProSpot(sc);return}
 ov.classList.remove('hide');
 const dots=S.map((_,k)=>`<i class="${k==HJP.i?'on':k<HJP.i?'ok':''}"></i>`).join('');
 let h=`<div class="hjpcard"><button class="hjpskip" id="hjpskip">${hjProT('Überspringen','Skip')} ✕</button>`;
 if(sc.img)h+=`<div class="hjpimg" style="background-image:url(${HJ_IMG}${sc.img}.jpg)"></div>`;
 h+=`<div class="hjpbody"><small class="hjpact">${hjProT('Prolog','Prologue')} · ${HJP.i+1}/${S.length}</small><h2>${esc(sc.t)}</h2>${(sc.p||[]).map(x=>`<p>${x}</p>`).join('')}`;
 if(sc.board)h+=`<div class="hjpbw"><div class="hjpboard board" id="hjpboard"></div></div><div class="cobub mini hjpsay hide" id="hjpsay"><span class="coav"${hjAv('gustav')}>🕶️</span><div class="cotx"><b>Gustav</b><p id="hjpsayt"></p></div></div>`;
 if(sc.acc)h+=`<div class="hjpacc"><label>Lichess<input id="hjpli" maxlength="30" autocomplete="off" placeholder="${hjProT('Benutzername','username')}"></label><label>Chess.com<input id="hjpcc" maxlength="30" autocomplete="off" placeholder="${hjProT('Benutzername','username')}"></label></div>`;
 h+=`<div class="hjpbtns">${sc.later?`<button class="btn" id="hjplater">${esc(sc.later)}</button>`:''}${sc.btn?`<button class="btn pri" id="hjpnext"${sc.board?' disabled':''}>${esc(sc.btn)}</button>`:''}</div><div class="hjpdots">${dots}</div></div></div>`;
 ov.innerHTML=h;
 $('hjpskip').onclick=()=>{hjProClose(true);hjRender()};
 const nx=$('hjpnext');if(nx)nx.onclick=()=>{if(sc.acc)hjProAcc();if(sc.fin){hjProClose('fin');HJ.open=HCH[0].id;HJ.read=null;hjRender();window.scrollTo({top:0});return}HJP.i++;hjProShow()};
 const lt=$('hjplater');if(lt)lt.onclick=()=>{HJP.i++;hjProShow()};
 if(sc.board)hjProBoard();
 if(sc.acc){try{$('hjpli').value=$('gli').value||'';$('hjpcc').value=$('gcc').value||''}catch(e){}}
}
function hjProAcc(){const li=$('hjpli').value.trim(),cc=$('hjpcc').value.trim();if(!li&&!cc)return;
 try{$('gli').value=li;$('gcc').value=cc;if(window.__SERVER&&typeof api=='function')api('api/settings',{method:'PUT',body:JSON.stringify({lichess:li,chesscom:cc})}).catch(e=>stErr(e,'Prolog-Konten'))}catch(e){stErr(e)}}
function hjProBoard(){
 HJP.g=new Chess();HJP.sel=null;const el=$('hjpboard');
 const R=()=>{const h=HJP.g.history({verbose:true}),l=h[h.length-1];cgRender(el,{fen:HJP.g.fen(),flip:false,last:l?[l.from,l.to]:null,sel:HJP.sel,onTap:tap})};
 const say=(t,mood)=>{$('hjpsay').classList.remove('hide');$('hjpsayt').textContent=t;const av=$('hjpsay').querySelector('.coav');if(av&&mood){const im=new Image();im.onload=()=>{av.style.backgroundImage=`url(${HJ_IMG}p-gustav-${mood}.jpg)`};im.src=`${HJ_IMG}p-gustav-${mood}.jpg`}};
 const tap=n=>{if(HJP.g.history().length)return;const p=HJP.g.get(n);
  if(p&&p.color=='w'){HJP.sel=n;R();return}
  if(!HJP.sel)return;const m=HJP.g.move({from:HJP.sel,to:n,promotion:'q'});HJP.sel=null;
  if(!m){R();return}R();
  if(m.from=='e2'&&m.to=='e4')say(hjProT('„Ha! Genau so. Mitte besetzen – das hätte mein Lehrer auch gesagt.“','“Ha! Exactly. Take the centre – my teacher would have said the same.”'),'begeistert');
  else say(hjProT(`„${de(m.san)}? Auch ein Zug. Aber merk dir: Wer früh die Mitte nimmt, hat es später leichter.“`,`“${m.san}? A move too. But remember: whoever takes the centre early has it easier later.”`),'nachdenklich');
  $('hjpnext').disabled=false};
 R();
}
function hjProSpot(sc){
 const steps=sc.tour||[[null,sc.p[0]]];let k=0;
 const show=()=>{const old=$('hjpspot');if(old)old.remove();const [tab,txt]=steps[k];
  let tg=document.querySelector(sc.spot);if(tab){const b=document.querySelector(`#sw [data-v="${tab}"]`);if(b)tg=b}
  if(!tg||!tg.offsetParent){HJP.i++;hjProShow();return}
  tg.scrollIntoView({block:'nearest'});const r=tg.getBoundingClientRect(),pad=6;
  const d=document.createElement('div');d.id='hjpspot';d.className='hjpspot';
  const last=k==steps.length-1,S=hjProScenes();
  d.innerHTML=`<div class="hjphole" style="left:${r.left-pad}px;top:${r.top-pad}px;width:${r.width+2*pad}px;height:${r.height+2*pad}px"></div>
   <div class="hjptip" style="top:${r.bottom+14}px"><div class="hjptb"><span class="hjptav"${hjAv('gustav')}></span><div class="hjpttx"><small>${esc(sc.t)}</small><p>${txt}</p>
   <div class="hjptbt"><button class="btn" id="hjpsk2">${hjProT('Überspringen','Skip')}</button><button class="btn pri" id="hjpn2">${last?hjProT('Weiter ›','Next ›'):hjProT('Und weiter ›','Go on ›')}</button></div>
   <div class="hjpdots">${S.map((_,q)=>`<i class="${q==HJP.i?'on':q<HJP.i?'ok':''}"></i>`).join('')}</div></div></div></div>`;
  document.body.appendChild(d);
  $('hjpsk2').onclick=()=>{hjProClose(true);hjRender()};
  $('hjpn2').onclick=()=>{if(++k<steps.length)show();else{d.remove();HJP.i++;hjProShow()}}};
 show();
}

function hjRender(){JourneyAtlas.unmount();try{hjBackHide()}catch(e){}
 if(view=='held'&&!HJ.open&&!HJ.s.pro&&!Object.keys(HJ.s.done||{}).length&&!$('hjpro')&&!$('hjpspot')){setTimeout(()=>{if(view=='held'&&!HJ.s.pro&&!$('hjpro'))hjProlog(0)},300)}
 const el=$('hview');if(!el)return;
 if(HJ.open){hjRenderCh(el,HCH.find(c=>c.id==HJ.open)||(typeof HSIDE!='undefined'?HSIDE.find(c=>c.id==HJ.open):null));return}
 hjEloInit();const a=hjActive(),EL=HJ.s.elo,lastE=(HJ.s.eloH||[]).slice(-1)[0],eh=(HJ.s.eloH||[]).slice(-20),ini=hjName().trim().slice(0,1).toUpperCase();
 const D=HJ.s.day,dn=D.d==hjToday()?D.n:0,sn=hjStreak();
 const chN=HCH.length,chD=HCH.filter(hjChDone).length,chC=Math.min(chN,(a?Math.max(0,HCH.findIndex(c=>c.id==a.ch)):chN-1)+1),prog=chN?chD/chN:0,best=HJ.s.eloBest||EL,de0=HJ_DE();
 const ring=`<svg class="hhring" viewBox="0 0 72 72" aria-hidden="true"><circle cx="36" cy="36" r="33" class="hhrb"/><circle cx="36" cy="36" r="33" class="hhrf" stroke-dasharray="${(prog*207.3).toFixed(1)} 207.3" transform="rotate(-90 36 36)"/></svg>`;
 let h=`<div class="hhcard"><div class="hhtop"><span class="hhav">${ring}<span class="hjav"${hjAv('held')}>${esc(ini)}</span></span><div class="hhname"><b>${esc(hjName())}</b><small>${esc(HJ.s.title||HJT('appr'))}${HJ.s.ngp?' · '+HJT('ngptag',{n:HJ.s.ngp+1}):''}</small></div>${sn?`<span class="hhstreak" title="${de0?'Tagesziel-Serie':'Daily goal streak'}">${icon('flame')} ${sn}<small>${de0?(sn==1?'Tag':'Tage'):(sn==1?'day':'days')}</small></span>`:''}</div>
 <div class="hhmid"><div class="hhelo"><b>${EL}</b> <span>${HJT('elo')}</span><small class="${lastE&&lastE.d<0?'neg':lastE?'pos':''}">${lastE?(lastE.d<0?'↘ ':'↗ ')+hjEloD(lastE.d)+' '+(de0?'letzte Partie':'last game'):HJT('elostart')}</small></div>${eh.length>=3?hjSpark2(eh,best):`<div class="hhnochart">${de0?'Die Kurve erscheint nach 3 Partien.':'The trend appears after 3 games.'}</div>`}</div>
 <div class="hhfoot"><div><span>${de0?'Kapitel':'Chapter'} ${chC} ${de0?'von':'of'} ${chN}</span><i class="hhbar"><i style="width:${Math.round(prog*100)}%"></i></i></div><div><span>${HJT('goal')} ${Math.min(dn,HJ_GOAL)}/${HJ_GOAL}${dn>=HJ_GOAL?' ✓':''}</span><span class="hhdots">${[...Array(HJ_GOAL)].map((x,k)=>`<i class="${k<dn?'on':''}"></i>`).join('')}</span></div></div></div>`;
 const rv=hjRevs()[0],de=HJ_DE();
 if(a){const m=hjMentor(a.m);h+=`<div class="cobub mini hjsay"><span class="coav"${hjAv(m.id)}>${m.e}</span><div class="cotx"><b>${esc(m.n)}</b><p>${hjNm(esc(HL(a.task,'say')))}</p><div class="cobtns"><button class="btn pri" data-hjch="${a.ch}">${esc(HJT('next',{t:HL(a,'t')}))}</button></div></div></div>`}
 else h+=`<div class="cobub mini hjsay"><span class="coav"${hjAv('gustav')}>🕶️</span><div class="cotx"><b>${esc(hjMentor('gustav').n)}</b><p>${esc(HJT('fin'))}</p><div id="hjngp"><div class="cobtns"><button class="btn pri" id="hjngpb">${esc(HJT('ngp',{n:(HJ.s.ngp||0)+2}))}</button></div></div></div></div>`;
 const classic=ls.get('ot-journey-view','map')==='classic';
 let L='<div id="hjJournal" class="hjmap">';
 HCH.forEach((c,i)=>{if(!hjChOpen(c))return;const done=hjChDone(c),open=hjChOpen(c),cur=a&&a.ch==c.id,st=c.steps.reduce((x,s)=>x+(HJ.s.stars[s.k]||0),0),duels=c.steps.filter(s=>s.task.type=='duel'&&(s.task.need!='play'||s.k=='dorf4')).length;
  L+=`<button class="hjch${done?' done':''}${cur?' cur':''}${open?'':' lock'}" data-hjch="${c.id}"${open?'':' disabled'}>${hjImg(open?c.steps[0].k:null,open?c.ico:icon('lock'),open?c.g:['#9a948a','#4a4640'],'sm')}<span class="hjcht"><small>${esc(HL(c,'act'))} · ${HJT('chapter')} ${i+1}</small><b>${esc(HL(c,'t'))}</b><small>${done?(HJ.s.skip[c.steps[0].k]?HJT('skipped'):HJT('done')+' '+(duels?hjStars(st,3*duels):'✓')):cur?HJT('here'):open?HJT('open'):HJT('locked')}</small></span></button>`});
 L=classic?L+'</div>':'<section id="hjAtlas" class="hjAtlas"></section>';
 const sk=HCH.find(hjCanSkip);if(sk)L+=`<p class="hint">${esc(HJT('canskip',{t:HL(sk,'t')}))} <button class="btn" data-hjskip="${sk.id}">${esc(HJT('skip'))}</button></p>`;
 let R='';
 if(typeof HSIDE!='undefined')hjSideOpen().forEach(c=>{const done=hjChDone(c);R+=`<button class="hjch hjside${done?' done':''}" data-hjch="${c.id}">${hjImg(c.steps[0].k,c.ico,c.g,'sm')}<span class="hjcht"><small>${esc(HL(c,'act'))} · ${esc(hjSideLbl(c))}</small><b>${esc(HL(c,'t'))}</b><small>${c.nar?(done?'✓ '+esc(stT(['gesammelt','collected'])):'<span>'+esc(stT(['offen bis','open until']))+'</span> '+esc(narFmt(new Date((narStart(c)||new Date()).getTime()+(NAR_DAYS-1)*HJ_DAY)))):done?(de?'geschafft – Wappen erhalten ❄️':'done – crest earned ❄️'):(de?'nur bis Ende Februar':'until the end of February')}</small></span></button>`});
 if(rv){const b=CHARS.find(x=>x.id==rv.task.bot)||{n:rv.task.bot};R+=`<button class="hjch hjspec" data-hjrev="${rv.k}"><span class="hjimg sm hjav2"${hjAv(b.id)}><span class="hjico">${b.e||'⚔️'}</span></span><span class="hjcht"><small>${esc(HJT('rev'))}</small><b>${esc(b.n)}</b><small>${esc(de?'fordert dich heraus →':'challenges you →')}</small></span></button>`}
 if(HJ.s.ngp)R+=`<div class="hjch hjspec hjinfo"><span class="hjimg sm" style="background:linear-gradient(160deg,#c9a25a,#5b4220)"><span class="hjico">♾️</span></span><span class="hjcht"><small>${de?'Neues Spiel +':'New Game +'}</small><b>${HJT('ngptag',{n:HJ.s.ngp+1})}</b><small>${de?'Gegner sind stärker':'opponents are stronger'}</small></span></div>`;
 R+=`<button class="hjch hjspec" id="hjfigb"><span class="hjimg sm" style="background:linear-gradient(160deg,#9c8fc4,#3e3366)"><img alt="" data-src="${HJ_IMG}figuren.jpg"><span class="hjico">👥</span></span><span class="hjcht"><small>${de?'Galerie':'Gallery'}</small><b>${esc(HJT('figs'))}</b><small>${de?'ansehen →':'view →'}</small></span></button>`;
 if(!(typeof HSIDE!='undefined'&&hjSideOpen().length)&&!rv)R+=`<p class="hint">${de?'Hier erscheinen Saison-Kapitel (Winter: Dezember bis Februar) und Revanchen deiner Gegner.':'Seasonal chapters and rematches appear here.'}</p>`;
 h+=`<div class="hjcols${classic?'':' withAtlas'}"><div class="hjcol"><div class="hjStoryHead"><p class="gl-h">${icon('book')} Story</p>
 <button type="button" class="btn sm" id="hjLayout">${icon(classic?'map':'book')} <span>${esc(T(classic?'journey.map':'journey.classic'))}</span></button></div>${L}</div><div class="hjcol"><p class="gl-h">${icon('sparkle')} ${de?'Spezial':'Special'}</p><div class="hjmap hjmap2">${R}</div></div></div>`;
 h+=`<h3 class="hjh3">${esc(HJT('board'))}</h3><div id="hjboard">${hjBoardHTML()}</div>`;
 if(window.__SERVER)h+=`<label class="hjpub"><input type="checkbox" id="hjpub"${HJ.s.pub!==false?' checked':''}> ${esc(HJT('pub'))}</label><label class="hjpub"><input type="checkbox" id="hjprof"${HJ.s.prof?' checked':''}> ${de?'Meine Charakterseite für andere zeigen':'Show my character page to others'}</label>`;
 h+=`<p class="hjprol"><button class="btn sm" id="hjprolb">${icon('book')} ${hjProT('Prolog nochmal ansehen','Watch the prologue again')}</button></p>`;
 el.innerHTML=h;
 if(!classic)JourneyAtlas.mount();
 $('hjLayout').onclick=()=>{
  ls.set('ot-journey-view',classic?'map':'classic');
  hjRender();
  $('hjLayout').focus({preventScroll:true});
 };
 hjImgs(el);hjBind(el);{const b=$('hjprolb');if(b)b.onclick=()=>hjProlog(0)}
 el.querySelectorAll('[data-hjskip]').forEach(b=>b.onclick=()=>hjSkip(HCH.find(c=>c.id==b.dataset.hjskip)));
 el.querySelectorAll('[data-hjrev]').forEach(b=>b.onclick=()=>hjDuel(hjStep(b.dataset.hjrev),true));
 const nb=$('hjngpb');if(nb)nb.onclick=hjNgp;const fg=$('hjfigb');if(fg)fg.onclick=()=>{const w=hjModal('figw',esc(HJT('figs')),`<div class="hjscn"><img alt="" data-src="${HJ_IMG}figuren.jpg"></div>`);hjImgs(w)};
 const p=$('hjpub');if(p)p.onchange=()=>{HJ.s.pub=p.checked;hjSave();setTimeout(hjBoard,900)};const pf=$('hjprof');if(pf)pf.onchange=()=>{HJ.s.prof=pf.checked;hjSave();setTimeout(hjBoard,900)};
}
function hjBind(el){
 el.querySelectorAll('[data-hjch]').forEach(b=>b.onclick=()=>{HJ.open=b.dataset.hjch;HJ.read=null;hjRender();window.scrollTo({top:0,behavior:'smooth'})});
 el.querySelectorAll('[data-hjrow]').forEach(b=>b.onclick=()=>{const i=+b.dataset.hjrow;HJ.det=HJ.det===i?null:i;const x=$('hjboard');if(x){x.innerHTML=hjBoardHTML();hjBind(x)}});
}
function hjRenderCh(el,c){
 if(!c){HJ.open=null;hjRender();return}
 const a=c.side?hjSideActive(c):hjActive();let h=`<button class="btn hjback" id="hjback">${esc(HJT('back'))}</button>${hjImg(c.steps[0].k,c.ico,c.g,'big')}<p class="hjact">${esc(HL(c,'act'))} · ${c.side?esc(hjSideLbl(c)):HJT('chapter')+' '+(HCH.indexOf(c)+1)}</p><h2 class="hjtitle">${esc(HL(c,'t'))}</h2>`;
 c.steps.forEach(s=>{const done=HJ.s.done[s.k],cur=a&&a.k==s.k,show=cur||HJ.read==s.k,m=hjMentor(s.m);
  if(!done&&!cur){h+=`<div class="hjsc lock"><b>${icon('lock')} ${esc(HL(s,'t'))}</b></div>`;return}
  h+=`<div class="hjsc${cur?' cur':''}"><button class="hjsct" data-hjread="${s.k}"><b>${done?'✓ ':''}${esc(HL(s,'t'))}</b>${s.task.type=='duel'&&done?hjStars(HJ.s.stars[s.k]):''}<span>${show?'▴':'▾'}</span></button>`;
  if(show){if(s!==c.steps[0])h+=`<div class="hjscn"><img alt="" data-src="${HJ_IMG}${s.k}.jpg"></div>`;h+=HL(s,'story').map(p=>`<p class="hjp">${hjNm(esc(p))}</p>`).join('');
   if(done){const o=s.outOther&&['loss','draw'].includes(HJ.s.res[s.k])?HL(s,'outOther'):s.task.need=='face'&&HJ.s.res[s.k]=='loss'?HL(s,'outLose'):HL(s,'out');if(o)h+=`<p class="hjp hjout">${hjNm(esc(o))}</p>`;
    if(s.task.type=='duel'&&s.task.need!='face'&&!HJ.s.skip[s.k]&&(HJ.s.stars[s.k]||0)<3){const de=HJ_DE();h+=`<div class="hjagain"><button class="btn" data-hjagain="${s.k}">↻ ${de?'Nochmal':'Again'}</button><small>${de?'3 Sterne: gewinnen · ohne den Trainer zu fragen · ohne Patzer (Trainer an). Dein Bestwert zählt.':'3 stars: win · without asking the coach · no blunders (coach on). Your best counts.'}</small></div>`}}
   if(cur){const t=s.task,pr=hjProg(s);let btn='',rq='';
    if(t.type=='duel'){const b=allOpp().find(x=>x.id==t.bot)||{};const R=hjReq(s);
     if(R){rq=R.miss.length?`<p class="hint hjreq">${esc(HJT('req',{m:m.n,l:R.miss.join(', ')}))}</p>`:R.unk==R.all?`<p class="hint">${esc(HJT('requnk'))}</p>`:`<p class="hint">✓ ${esc(HJT('reqok'))}</p>`}
     btn=`<button class="btn pri" data-hjduel="${s.k}">${esc(HJT('duel',{n:b.n||t.bot}))}</button>`}
    else if(t.type=='count')btn=`<div class="hjpr"><i style="width:${Math.round(pr/t.n*100)}%"></i></div><small>${pr} / ${t.n}</small><button class="btn pri" data-hjgo="${t.go}">${esc(HL(t,'goT'))}</button>`;
    else btn=`<button class="btn pri" data-hjrd="${s.k}">${esc(HL(t,'btn'))}</button>`;
    h+=`<div class="cobub mini"><span class="coav"${hjAv(m.id)}>${m.e}</span><div class="cotx"><b>${esc(m.n)}</b><p>${hjNm(esc(HL(t,'say')))}</p>${t.hint?`<p class="hint">${esc(HL(t,'hint'))}</p>`:''}${rq}<div class="cobtns hjbtns">${btn}</div></div></div>`}}
  h+='</div>'});
 if(hjChDone(c)&&!c.side){const i=HCH.indexOf(c),n=HCH[i+1];h+=n?`<button class="btn pri hjnext" data-hjch="${n.id}">${esc(HJT('nextch',{t:HL(n,'t')}))}</button>`:`<p class="hint">${esc(HJT('fin'))}</p>`}
 if(c.id==='bruecke'&&hjChDone(c)&&HJ_SEASON()){
  const winter=HSIDE.find(x=>x.id==='winter')
  if(winter&&!hjChDone(winter))h+=`<button class="btn hjnext" data-hjch="winter">${esc(HL(winter,'t'))}</button>`
 }
 el.innerHTML=h;hjImgs(el);hjBind(el);
 $('hjback').onclick=()=>{HJ.open=null;hjRender()};
 el.querySelectorAll('[data-hjread]').forEach(b=>b.onclick=()=>{const k=b.dataset.hjread;HJ.read=HJ.read==k?null:k;hjRender()});
 el.querySelectorAll('[data-hjduel]').forEach(b=>b.onclick=()=>hjDuel(hjStep(b.dataset.hjduel)));
 el.querySelectorAll('[data-hjagain]').forEach(b=>b.onclick=e=>{e.stopPropagation();hjDuel(hjStep(b.dataset.hjagain),false,true)});
 el.querySelectorAll('[data-hjrd]').forEach(b=>b.onclick=()=>{const s=hjStep(b.dataset.hjrd);hjDone(s,10);if(s.task.go=='friends'){goTab('spielen');setTimeout(()=>{try{oTab('spiel','friends')}catch(e){stErr(e)}},200)}else hjRender()});
 el.querySelectorAll('[data-hjgo]').forEach(b=>b.onclick=()=>{const a=c.side?hjSideActive(c):hjActive();hjUseMentor(a);HJ.train=a&&a.k;hjGo(b.dataset.hjgo)});
}
/* Story-Training: kurze Aufgaben passend zum nächsten Gegner, Hinweis des Mentors, danach zurück in die Geschichte */
const HJ_TH={defensiveMove:['Erst fragen: Was droht er? Dann verteidigen.','First ask: what is he threatening? Then defend.'],
 hangingPiece:['Was steht ungedeckt – bei ihm und bei dir?','What is undefended – his pieces and yours?'],
 fork:['Welcher Zug greift zwei Dinge auf einmal an?','Which move attacks two things at once?'],
 pin:['Steht etwas Wertvolles hinter einer Figur auf derselben Linie?','Is something valuable behind a piece on the same line?'],
 mateIn1:['Schachs zuerst – so findet man das Matt.','Checks first – that is how you find the mate.']};
const HJ_MN={gustav:'Gustav',erna:'Erna',theo:'Theo',fridolin:'Fridolin',irina:'Irina'};
function hjMis(m){try{const k=HJ.train;if(!k||HJ.s.done[k])return null;const s=hjStep(k);return s&&s.task.type=='count'&&s.task.m==m?s:null}catch(e){return null}}
function hjMisTheme(){const s=hjMis('tac');if(!s||!s.task.th)return null;const th=s.task.th;return th[(hjProg(s)||0)%th.length]}
function hjMisHint(th){const h=HJ_TH[th];return h?hjI(h):''}
function hjMisWho(){const s=hjMis('tac');return s?(HJ_MN[s.m]||''):''}
function hjMisChip(m){const s=hjMis(m);return s?`${HJ_MN[s.m]||'📖'} ${hjProg(s)||0}/${s.task.n}`:''}
function hjBackShow(s){try{zenOff()}catch(e){}if(view=='held')return;let b=$('hjcont');
 if(!b){b=document.createElement('button');b.id='hjcont';b.type='button';b.className='hjcont';document.body.appendChild(b)}
 b.textContent=HJ_DE()?'📖 Weiter in der Reise ›':'📖 Continue the journey ›';b.classList.remove('hide');
 b.onclick=()=>{b.classList.add('hide');HJ.train=null;HJ.open=s.ch;goTab('held');setTimeout(()=>{try{hjRender()}catch(e){stErr(e)}},50)}}
function hjBackHide(){const b=$('hjcont');if(b)b.classList.add('hide')}
function hjGo(g){
 const st=HJ.train&&hjStep(HJ.train),tk=(st&&st.task)||{};
 if(g=='open'&&tk.rep===0&&tk.mode==='learn'){olStart({rep:0,count:3,stage:'see'},true);return}
 if(g=='open'&&tk.rep!=null){
  const r=REP[tk.rep];olStart({rep:tk.rep,count:ST_LEARNING.ownCount(r.line,r.side),stage:'recall'},true);return
 }
 if(g=='endspiel'&&tk.eg){const i=ENDG.findIndex(e=>e.id==tk.eg);if(i>=0){EG.i=i;ls.set('ot-egi',String(i))}}
 if(g=='open'){ls.set('ot-lsub','open');goTab('lernen');return}
 if(g=='mist'){tvGo('mist:hang');return}
 tvGo(g=='taktik'?'tac':g=='endspiel'?'end':g);
}
async function hjBoard(){if(!window.__SERVER||typeof api!='function')return;try{HJ.board=await api('/api/hero/board')}catch(e){HJ.board=null}const b=$('hjboard');if(b&&view=='held'&&!HJ.open){b.innerHTML=hjBoardHTML();hjBind(b)}}
function hjBoardHTML(){
 const L=(HJ.board&&HJ.board.list)||null;
 if(!window.__SERVER)return`<p class="hint">${esc(HJT('rlonly'))}</p>`;
 if(!L)return`<p class="hint">${esc(HJT('load'))}</p>`;
 if(L.length<2)return`<p class="hint">${esc(HJT('alone'))}</p>`;
 return'<ol class="hjrank">'+L.map((r,i)=>{const cs=r.cur&&hjStep(r.cur),cc=cs&&HCH.find(c=>c.id==cs.ch),st=r.streak||0,c=r.cnt||{};
  const where=cs?`${HL(cc,'t')} – ${HL(cs,'t')}`:(r.ch>=HCH.length?HJT('finished'):'–');
  return`<li class="${r.me?'me':''}${HJ.det===i?' open':''}" data-hjrow="${i}"><div class="hjrl"><span class="hjrk">${i<3?['🥇','🥈','🥉'][i]:i+1}</span>${cpNcAv(r,i)}<span class="hjrn"><b>${esc(r.name)}</b><small>${esc(r.title||HJT('appr2'))} ${r.ngp?' · ✦'+(r.ngp+1):''}${st?' · 🔥'+st:''}</small></span><span class="hjrx">${r.elo||'–'} ${HJT('elo')}${r.stars?`<small>★ ${r.stars}</small>`:''}</span></div>`+
   (HJ.det===i?`<div class="hjdet"><p><b>${esc(HJT('now'))}:</b> ${esc(where)}</p><p>${esc(HJT('stats',{t:c.tac||0,o:c.own||0,e:c.end||0,l:c.line||0}))}</p><p><b>${esc(HJT('last'))}:</b> ${esc(hjAgo(r.last))}${r.dayn!=null?` · ${esc(HJT('goalx',{n:Math.min(r.dayn,HJ_GOAL),g:HJ_GOAL}))}`:''}</p></div>`:'')+'</li>'}).join('')+'</ol>';
}
