/* ================= Spielen: Auswahl ohne Brett, Schnellstart, gemeinsame Einrichtung =================
   „Spielen“ öffnet zuerst die Auswahl (body.spsel, kein Brett). Erst Start, Fortsetzen oder eine
   konkrete Freundespartie zeigen #board. Ein gespeicherter Botstand (ot-spsave) wird beim Anzeigen
   nur gelesen; ersetzt wird er erst nach Bestätigung („Partie ersetzen“) und erfolgreichem Start. */
const SPV={sel:true,d:null,grp:'reise',tab:'list',y:0,focus:0};
function spS(de,en,o){let s=stT([de,en]);if(o)for(const k in o)s=s.split('{'+k+'}').join(o[k]);return s}
function spRaw(){try{const R=JSON.parse(ls.get('ot-spsave','')||'null');if(!R||!R.m||!R.m.length||Date.now()-R.ts>14*864e5)return null;return R}catch(e){return null}}
function spOpp(id){return id?allOpp().find(c=>c.id==id):null}
function spOk(c){return!!c&&(!c.bot||c.status=='ready')&&!hjLocked(c.id)}
function spPlace(c){const ch=HCH.find(x=>x.boss==c.id);if(ch&&ch.id=='dorf')return stT(['Bauernhain','Pawnhollow']);return ch?HL(ch,'t'):(c.sub||'')}
function spElo(c){return c&&c.elo?Number(c.elo).toLocaleString(LANG||'de')+' Elo':''}
function spColTx(c){return c=='b'?stT(['Schwarz','Black']):c=='r'?stT(['Zufall','Random']):stT(['Weiß','White'])}
function spTcTx(tc){return!tc||tc=='off'?spS('ohne Uhr','no clock'):tc}
function spTcHint(tc){if(!tc||tc=='off')return spS('Ohne Uhr – du hast so viel Zeit, wie du brauchst.','No clock – take as much time as you need.');const[m,s]=tc.split('+');return spS('{m} Minuten plus {s} Sekunden je Zug','{m} minutes plus {s} seconds per move',{m,s})}
function spCand(){if(chosen())return curChar();const L=allOpp();return L.find(c=>c.id=='lotte'&&spOk(c))||L.find(spOk)||null}
function spAv(c,big){return`<span class="oav${big?' big':''}"${hjAv(c.id)}>${esc(c.e)}</span>`}
function spRvBonus(id){try{const r=rvState()[id];return 200*((r?r.lv:0)+1)}catch(e){return 200}}

/* Belegte Einordnung des Gegners: eigene Bilanz, sonst Vergleich mit der eigenen Wertung, sonst nichts. */
function spRec(c){
 if(!c)return''
 const r=(SP.rec||{})[c.bot?c.n+'-Bot':c.n],n=r?r.w+r.d+r.l:0
 let t=''
 if(n)t=T('sp.rec',{n:c.n,w:r.w,d:r.d,l:r.l})
 else{let me=null;try{me=hjRating()}catch(e){stErr(e)}
  if(me&&c.elo){const d=c.elo-me,o={n:c.n,r:Number(me).toLocaleString(LANG||'de')};t=T(d>150?'sp.cmp.up':d<-150?'sp.cmp.down':'sp.cmp.even',o)}}
 return t?`<p class="hint sprec" id="sprec">${esc(t)}</p>`:''
}
/* Erste Karte: laufende Partie fortsetzen oder Schnellstart gegen den benannten Gegner */
function spInvitation(c){
 if(!c||c.bot||c.custom||!FX_ID.includes(c.id)||CUST[c.id]?.say?.start?.length)return ''
 return '<p class="spInvitation"><q>'+esc(T('invite.'+c.id))+'</q></p>'
}
// Nur in der freien Bot-Auswahl. Keine Hinweise während des Spiels.
function spLearningGoal(){
 const log=HJ.s?.study
 if(!log)return ''
 const day=k=>log.practised?.[k]||''
 return ['mate','take','hold'].filter(k=>day(k)&&day(k)>=hjToday(7)&&day(k)<=hjToday())
  .sort((a,b)=>day(b).localeCompare(day(a)))[0]||''
}
function spAim(){
 const goal=spLearningGoal()
 return goal?`<p class="hint spAim">${esc(T('bot.aim',{goal:T('skill.'+goal)}))}</p>`:''
}
function spLearningResult(g,my,goal){
 if(!goal)return ''
 const moves=g.history({verbose:true})
 if(goal==='mate'){
  const last=moves[moves.length-1]
  return last?.color===my&&g.in_checkmate()?T('open.good.mate',{m:studyMove(last.from+last.to)}):''
 }
 const copy=new Chess(g.header().FEN||START_FEN)
 let prev
 for(const m of moves){
  if(!copy.move(m))return ''
  if(m.color===my&&m.captured){
   if(goal==='hold'&&prev?.captured&&prev.to===m.to)return T('skill.hold')+' · '+studyMove(m.from+m.to)
   if(goal==='take'&&m.captured!=='p'&&!copy.moves({verbose:true}).some(r=>r.to===m.to))return T('bot.take',{sq:m.to})
  }
  prev=m
 }
 return ''
}
function spCard(){
 const R=spRaw(),rc=R&&spOpp(R.c);
 if(R&&spOk(rc)){
  const n=R.m.length,mine=(n%2==0?'w':'b')==R.side,mv=Math.floor(n/2)+1,left=R.tc&&R.tc!='off'&&R.ck&&R.ck[R.side]!=null?ckFmt(R.ck[R.side]):'';
  return`<div class="spch">${icon('undo')}<h3>${esc(spS('Laufende Partie','Game in progress'))}</h3></div>`+
   `<div class="ocur">${spAv(rc,1)}<div class="sptx"><b class="spn">${esc(rc.n)}</b><small>${esc(mine?stT(['Du bist am Zug','Your move']):spS('{n} ist am Zug','{n} to move',{n:rc.n}))} · ${esc(spS('{n}. Zug','move {n}',{n:mv}))}</small><small>${esc(spColTx(R.side))}${left?' · '+esc(spS('{t} verbleibend','{t} left',{t:left})):''}</small></div></div>`+
   `<div class="spbtns"><button class="btn pri" data-sp="resume">${esc(spS('Partie fortsetzen','Resume your game'))}</button><button class="btn" data-sp="setup">${esc(spS('Neue Partie einrichten','Set up a new game'))}</button></div>`}
 const c=spCand();
 if(!c)return`<div class="spch">${icon('swords')}<h3>${esc(stT(['Neue Partie','New game']))}</h3></div><p class="hint">${esc(spS('Gerade ist kein Gegner spielbereit. Auf der Reise triffst du die ersten.','No opponent is ready right now. You will meet the first ones on the journey.'))}</p><div class="spbtns"><button class="btn pri" data-sp="reise">${esc(spS('Zur Reise','To the journey'))}</button></div>`;
 const col=ls.get('ot-ngcol','w'),pl=spPlace(c);
 return`<div class="spch">${icon('swords')}<h3>${esc(stT(['Neue Partie','New game']))}</h3></div>`+
  `<div class="ocur">${spAv(c,1)}<div class="sptx"><b class="spn">${esc(c.n)}</b><small>${esc([spElo(c),pl].filter(Boolean).join(' · '))}</small><small>${esc(spColTx(col))} · ${esc(spTcTx(CK.tc))}</small></div></div>`+
  spInvitation(c)+spRec(c)+spAim()+
  `<div class="spbtns"><button class="btn pri" data-sp="quick" data-spc="${esc(c.id)}">${esc(spS('Gegen {n} spielen','Play {n}',{n:c.n}))}</button><button class="btn" data-sp="setup">${esc(spS('Gegner, Farbe und Zeit wählen','Choose opponent, colour and time'))}</button></div>`}
/* Kompakte Gegnerzeile neben dem Brett (Trainerwahl #corow hängt coPlace() an) */
function spMini(c){if(!c)return'';const res=(SP.res[c.bot?c.n+'-Bot':c.n]||[]).slice(0,10);
 // Name und Stärke stehen bereits in der Gegnerzeile über dem Brett und in der Sprechblase: hier nur die eigene Funktion (bisherige Ergebnisse).
 return res.length?`<div class="rres">${esc(stT(['Deine Partien:','Your games:']))} ${res.map(chkDot).join('')}</div>`:''}

/* Gemeinsame Einrichtung: Gegner, Farbe, Bedenkzeit */
function spLists(){const all=gegnerList();
 const R=G_REISE.map(id=>all.find(c=>c.id==id)||CHARS.find(c=>c.id==id)).filter(c=>c&&(!c.hid||!hjLocked(c.id))&&!(c.id=='frost'&&typeof HJ_SEASON=='function'&&!HJ_SEASON()));
 return{reise:R.filter(c=>!hjLocked(c.id)).concat(R.filter(c=>hjLocked(c.id))),spezial:all.filter(c=>!G_REISE.includes(c.id)&&!c.hid)}}
function spRow(c,cur){
 if(hjLocked(c.id))return`<div class="trow sprow lockd" aria-disabled="true"><span class="oav">${icon('lock')}</span><span class="tgh"><b>${esc(c.n)}</b><small>${esc(spS('Gesperrt','Locked'))} · ${esc(String(hjLockTx(c.id)).replace(/^🔒\s*/,''))}</small></span></div>`;
 const busy=c.bot&&c.status!='ready',on=c.id==cur;
 return`<button type="button" class="trow sprow${on?' on':''}" data-spc="${esc(c.id)}" aria-pressed="${on}"${busy?' disabled':''}>${spAv(c)}<span class="tgh"><b>${esc(c.n)}</b><small>${busy?esc(c.status=='error'?(c.msg||spS('Fehler beim Bauen','Build failed')):(c.msg||spS('Wird noch gebaut …','Still being built …'))):esc([spPlace(c),spElo(c)].filter(Boolean).join(' · '))}</small></span>${on?icon('check','spok'):''}</button>`}
function spCanBuild(){return stgCur()>=STG_EL['#free-gegner']}
function spBuildRows(){
 const locked=!spCanBuild()
 return [['import','link'],['create','plus']].map(([key,symbol])=>
  `<button type="button" class="trow sprow" data-spbuild="${key}" aria-haspopup="dialog"${locked?' disabled':''}><span class="oav">${icon(symbol)}</span><span class="tgh"><b>${esc(T('sp.'+key))}</b><small>${locked?icon('lock')+' '+esc(T('sp.buildLocked')):esc(key==='import'?'Lichess · Chess.com':T('sp.createHint'))}</small></span></button>`).join('')
}
function spBuildOpen(button){
 if(!spCanBuild()||SPV.grp!=='spezial'||!SPV.d)return
 const action=button.dataset.spbuild
 const back=()=>{if(!button.isConnected)$('spsetup').querySelector('[data-spbuild="'+action+'"]')?.focus()}
 if(action==='create'){
  openEditor(null)
  hjBindDialog($('ced'),button,()=>{SP.edit=null;back()},$('cedx'))
  $('cedn').focus()
  return
 }
 // Dasselbe Formular wie in der Vorbereitung, einschließlich Baufortschritt.
 const form=$('botmake').parentElement,home=form.parentElement
 const dialog=hjModal('spImport',esc(T('sp.import')),'',()=>{home.prepend(form);back()})
 dialog.querySelector('.ced-b').appendChild(form)
 $('botmake').classList.toggle('hide',!window.__SERVER)
 $('botmakeoff').classList.toggle('hide',!!window.__SERVER)
 renderBuild()
 if(window.__SERVER)$('bname').focus()
}
function spSetupHTML(){const d=SPV.d,c=spOpp(d.c),L=spLists(),list=L[SPV.grp];
 const cfg=c?`<div class="gcard spcfg"><div class="ocur">${spAv(c,1)}<div class="sptx"><h3 class="spn" id="spcfgh" tabindex="-1">${esc(c.n)}</h3><small>${esc([spElo(c),spPlace(c)].filter(Boolean).join(' · '))}</small></div></div>`+
  (d.rv?'':spInvitation(c))+spRec(c)+
  (d.rv?`<p class="hint sprv">${icon('swords')} ${esc(spS('Rivalenbonus: +{e} Elo, gilt ab dem Start','Rival bonus: +{e} Elo, applies once you start',{e:spRvBonus(c.id)}))}</p>`:'')+
  `<p class="ngl">${esc(stT(['Deine Farbe','Your colour']))}</p><div class="seg ngseg" role="group" aria-label="${esc(stT(['Deine Farbe','Your colour']))}">${['w','r','b'].map(k=>`<button type="button" data-spcol="${k}" aria-pressed="${d.col==k}"${d.col==k?' class="on"':''}>${esc(spColTx(k))}</button>`).join('')}</div>`+
  `<p class="ngl">${esc(stT(['Bedenkzeit','Time control']))}</p><div class="seg ngseg" role="group" aria-label="${esc(stT(['Bedenkzeit','Time control']))}">${['off','5+3','10+5','15+10'].map(k=>`<button type="button" data-sptc="${k}" aria-pressed="${d.tc==k}"${d.tc==k?' class="on"':''}>${esc(k=='off'?stT(['Ohne','None']):k)}</button>`).join('')}</div>`+
  `<p class="hint">${esc(spTcHint(d.tc))}</p><button type="button" class="btn pri" data-sp="go"${spOk(c)?'':' disabled'}>${esc(spS('Gegen {n} spielen','Play {n}',{n:c.n}))}</button></div>`
  :`<div class="gcard spcfg"><h3 class="spn" id="spcfgh" tabindex="-1">${esc(stT(['Gegner wählen','Choose opponent']))}</h3></div>`;
 const rows=`<div class="tbox">${SPV.grp==='spezial'?spBuildRows():''}${list.map(x=>spRow(x,d.c)).join('')}</div>`;
 return`<div class="spset">${cfg}<div class="splist"><h3 class="sph3">${esc(stT(['Gegner wählen','Choose opponent']))}</h3><div class="seg tabs" role="group">${['reise','spezial'].map(k=>`<button type="button" data-spg="${k}" aria-pressed="${SPV.grp==k}"${SPV.grp==k?' class="on"':''}>${esc(k=='reise'?stT(['Reise','Journey']):stT(['Spezial','Special']))}</button>`).join('')}</div>${rows}</div></div>`}
function spSetup(id,o){const c=spOpp(id)||spCand();SPV.d={c:c?c.id:null,col:ls.get('ot-ngcol','w'),tc:CK.tc,rv:!!(o&&o.rv)};SPV.grp=c&&!G_REISE.includes(c.id)?'spezial':'reise';SPV.focus=1;spRender();window.scrollTo(0,0)}
function spSetupClose(){SPV.d=null;SPV.focus=0;spRender();try{$('sph').focus()}catch(e){stErr(e)}}

/* Auswahl darstellen */
function spRender(){if(view!='spiel')return;renderChars()}
function spPaint(){const el=$('scur'),st=$('spsetup');if(!el||!st)return;try{spSide()}catch(e){stErr(e)}
 if(!SPV.sel){el.innerHTML=spMini(chosen()?curChar():null);st.classList.add('hide');st.innerHTML='';el.classList.remove('hide');$('spsetx').classList.add('hide');return}
 const setup=!!SPV.d;el.classList.toggle('hide',setup);st.classList.toggle('hide',!setup);$('spsetx').classList.toggle('hide',!setup);$('so-list').classList.toggle('spsetting',setup);
 if(setup){st.innerHTML=spSetupHTML();spBindSetup(st)}else{st.innerHTML='';el.innerHTML=spCard();spBindCard(el)}}
function spBindCard(el){el.querySelectorAll('[data-sp]').forEach(b=>b.onclick=()=>{const k=b.dataset.sp;
 if(k=='resume')spResume();else if(k=='setup')spSetup(null);else if(k=='reise')goTab('held');
 else if(k=='quick'){const c=spOpp(b.dataset.spc);if(spOk(c))spGuard(()=>spStart(c,ls.get('ot-ngcol','w'),CK.tc,false))}})}
function spBindSetup(st){const d=SPV.d,keep=a=>{spRender();const x=$('spsetup').querySelector(a);if(x)x.focus()};
 st.querySelectorAll('[data-spcol]').forEach(b=>b.onclick=()=>{d.col=b.dataset.spcol;keep(`[data-spcol="${d.col}"]`)});
 st.querySelectorAll('[data-sptc]').forEach(b=>b.onclick=()=>{d.tc=b.dataset.sptc;keep(`[data-sptc="${d.tc}"]`)});
 st.querySelectorAll('[data-spbuild]').forEach(b=>b.onclick=()=>spBuildOpen(b));
 st.querySelectorAll('[data-spg]').forEach(b=>b.onclick=()=>{SPV.grp=b.dataset.spg;keep(`[data-spg="${SPV.grp}"]`)});
 st.querySelectorAll('[data-spc]').forEach(b=>b.onclick=()=>{if(b.disabled)return;const id=b.dataset.spc;if(id!=d.c){d.c=id;d.rv=false}spRender();
  const h=$('spcfgh');if(h&&window.matchMedia&&window.matchMedia('(max-width:780px)').matches){h.focus({preventScroll:true});h.scrollIntoView({block:'center'})}else{const x=$('spsetup').querySelector(`[data-spc="${id}"]`);if(x)x.focus()}});
 const go=st.querySelector('[data-sp="go"]');if(go)go.onclick=()=>{const c=spOpp(d.c);if(!spOk(c)||go.disabled)return;spGuard(()=>spStart(c,d.col,d.tc,d.rv))};
 if(SPV.focus){SPV.focus=0;const h=$('spcfgh');if(h)h.focus({preventScroll:true})}}

/* Schutz laufender Partien: erst nach „Partie ersetzen“ starten */
function spGuard(fn){const R=spRaw();if(!R){fn();return}
 const c=spOpp(R.c),w=hjModal('spmod',esc(spS('Laufende Partie ersetzen?','Replace the game in progress?')),
  `<p>${esc(spS('Du spielst noch gegen {n}. Wenn du neu startest, geht diese Partie verloren.','You are still playing {n}. If you start again, that game will be lost.',{n:c?c.n:stT(['deinen Gegner','your opponent'])}))}</p><div class="spbtns"><button type="button" class="btn" data-spno="1">${esc(stT(['Zurück','Back']))}</button><button type="button" class="btn pri" data-spyes="1">${esc(spS('Partie ersetzen','Replace game'))}</button></div>`);
 const close=()=>w.__close();
 w.querySelector('[data-spno]').onclick=close;
 w.querySelector('[data-spyes]').onclick=e=>{const b=e.currentTarget;if(b.disabled)return;b.disabled=true;close();fn()};
 setTimeout(()=>{const b=w.querySelector('[data-spno]');if(b)b.focus()},0)}

/* Start, Fortsetzen, Rückweg */
function spStart(c,col,tc,rv){
 ls.set('ot-ngcol',col);CK.tc=tc;ls.set('ot-tc',tc);SP.c=c.id;ls.set('ot-char',c.id);side=col=='r'?(Math.random()<.5?'w':'b'):col;SP.resume=null;SP.startMoves=null;SPV.d=null;
 try{if(rv){RV.active=c.id;RV.t=Date.now()}else RV.active=null}catch(e){stErr(e)}
 SPV.y=window.scrollY||0;setMode('play',true);window.scrollTo(0,0)}
function spResume(){const R=spRaw(),c=R&&spOpp(R.c);if(!spOk(c))return;
 SP.c=R.c;ls.set('ot-char',R.c);side=R.side;if(R.tc)CK.tc=R.tc;SP.resume=R;SP.startMoves=null;
 try{if(R.rv){RV.active=R.c;RV.t=Date.now()}else RV.active=null}catch(e){stErr(e)}
 SPV.y=window.scrollY||0;SPV.res=true;try{setMode('play',true)}finally{SPV.res=false}window.scrollTo(0,0)}
function spSelEnter(tab){
 if(view=='spiel'&&!SPV.sel&&mode=='play'&&game&&game.history().length){try{if(CK.run){CK.t[CK.run]=ckLeft(CK.run);CK.run=null}spSave()}catch(e){stErr(e)}}
 if(mode=='match')try{mtStop()}catch(e){stErr(e)}
 reqId++;thinking=false;busy=false;if(CK.iv){clearInterval(CK.iv);CK.iv=null}CK.run=null;
 SPV.sel=true;if(tab)SPV.tab=tab;oTab('spiel',SPV.tab);spSync();renderChars()}
function spBack(){const tab=mode=='match'?'friends':SPV.tab,y=SPV.y;spSelEnter(tab);try{$('sph').focus({preventScroll:true})}catch(e){stErr(e)}window.scrollTo(0,y)}
function spSync(){const sp=view=='spiel',sel=sp&&SPV.sel;document.body.classList.toggle('spsel',sel);
 $('spcrumb').classList.toggle('hide',!sp||SPV.sel);
 if(sp){$('sphead').classList.toggle('hide',!sel);$('sotabs').classList.toggle('hide',!sel);
  if(!sel){$('so-list').classList.toggle('hide',mode=='match');$('so-friends').classList.toggle('hide',mode!='match');$('so-live').classList.add('hide');$('so-add').classList.add('hide')}}
 try{syncTopAction()}catch(e){stErr(e)}}
$('spback').onclick=spBack;$('spsetx').onclick=spSetupClose;

/* Einhängen: Brett nur nach Start; Uhr ruht in der Auswahl; Rivalen öffnen die Einrichtung */
{const s0=setMode;setMode=function(m){if(view=='spiel'&&m=='play')SPV.sel=false;const r=s0.apply(this,arguments);try{if(view=='spiel'){spSync();spPaint();coPlace()}}catch(e){stErr(e)}return r}}
{const e0=extEnter;extEnter=function(m){if(view=='spiel')SPV.sel=false;const r=e0.apply(this,arguments);try{if(view=='spiel')spSync()}catch(e){stErr(e)}return r}}
{const k0=ckOn;ckOn=function(){return!(view=='spiel'&&SPV.sel)&&k0()}}
{const o0=oTab;oTab=function(ctx,t){const r=o0.apply(this,arguments);try{if(ctx=='spiel'&&view=='spiel'){if(SPV.sel)SPV.tab=t;spSync()}}catch(e){stErr(e)}return r}}
{const r0=renderChars;renderChars=function(){const r=r0.apply(this,arguments);try{if(view=='spiel'){spPaint();if(SPV.sel&&!SPV.d&&!spRaw())vgCard();coPlace()}}catch(e){stErr(e)}return r}}
rvChallenge=function(id){if(!allOpp().some(x=>x.id==id))return;if(view!='spiel')goTab('spielen');spSetup(id,{rv:1})};
{const v0=setView0;setView0=function(v){const r=v0.apply(this,arguments);try{if(view!='spiel')spSync()}catch(e){stErr(e)}return r}}
/* Rechte Spalte der Spielauswahl: fällige Rivalen und „Zuletzt gespielt“ (aus SP.recent, kein eigener Speicher) */
function spRecent(skip){const L=allOpp();return(SP.recent||[]).map(k=>L.find(c=>(c.bot?c.n+'-Bot':c.n)==k)).filter((c,i,a)=>c&&spOk(c)&&!skip.includes(c.id)&&a.indexOf(c)==i).slice(0,2)}
function spSide(){const host=$('so-list');if(!host)return;const old=$('spside');if(old)old.remove();
 if(view!='spiel'||!SPV.sel||SPV.d)return;
 const L=allOpp(),R=rvState(),due=rvDue().filter(id=>spOk(L.find(x=>x.id==id)));
 const r=spRaw(),cur=r&&spOk(spOpp(r.c))?r.c:(spCand()||{}).id,rec=spRecent([cur].concat(due));
 if(!due.length&&!rec.length)return;
 const n=x=>Number(x).toLocaleString(LANG||'de');
 let h='';
 if(due.length)h+=`<section class="spsec"><h3 class="sph3">${icon('swords')} ${esc(stT(['Rivalen sind zurück','Rivals are back']))}</h3><div class="tbox">`+due.map(id=>{const c=L.find(x=>x.id==id),b=200*((R[id].lv||0)+1);
  return`<button type="button" class="trow sprow" data-sprv="${esc(id)}">${spAv(c)}<span class="tgh"><b>${esc(spS('Revanche mit {n}','Rematch with {n}',{n:c.n}))}</b><small>${esc(spS('{c} Elo · {b} stärker als sonst','{c} Elo · {b} stronger than usual',{c:n(c.elo+b),b:n(b)}))}</small></span></button>`}).join('')+`</div></section>`;
 if(rec.length)h+=`<section class="spsec"><h3 class="sph3">${esc(spS('Zuletzt gespielt','Recently played'))}</h3><div class="tbox">`+rec.map(c=>`<button type="button" class="trow sprow" data-sprec="${esc(c.id)}">${spAv(c)}<span class="tgh"><b>${esc(c.n)}</b><small>${esc([spPlace(c),spElo(c)].filter(Boolean).join(' · '))}</small></span></button>`).join('')+`</div></section>`;
 $('scur').insertAdjacentHTML('afterend',`<div class="spside" id="spside">${h}</div>`);
 const el=$('spside');el.querySelectorAll('[data-sprv]').forEach(b=>b.onclick=()=>rvChallenge(b.dataset.sprv));el.querySelectorAll('[data-sprec]').forEach(b=>b.onclick=()=>spSetup(b.dataset.sprec));
}
