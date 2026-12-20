const $=id=>document.getElementById(id);
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const lang=(new URLSearchParams(location.search).get('lang')||navigator.language).slice(0,2).toLowerCase();
const t=(k,v={})=>(words[k]?.[lang]||words[k]?.en||k).replace(/\{(\w+)\}/g,(_,x)=>v[x]??'');
// Ohne eigene Angabe gilt die Standard-Elo des Turniers.
const eloOf=p=>p.elo??T?.start??1200;
const scores={'1':'1 – 0','h':'½ – ½','0':'0 – 1'};
// Spielstärke schätzen, wenn keine Elo bekannt ist (wie im eigenständigen Schachturnier).
const LEVELS=[600,800,1000,1200,1450,1700,2000];
const btn=(op,text,key='',cls='',extra='')=>`<button type="button" class="${cls}" data-op="${op}" data-key="${esc(key)}"${extra}>${text}</button>`;
const params=new URLSearchParams(location.hash.slice(1));
let room=params.get('room'), pass=params.get('join'), token=params.get('tv'), role, pid, T, busy=false, showElo=true;
let zen=false, tab='game', seenRounds=-1, gongOn=false, audio=null;
const storageKey='schachtrainer.tour.'+room;
const tvSession=!!token;
if(cfg.guest && !tvSession){
  try{token=localStorage.getItem(storageKey)}catch{}
}
try{tab=sessionStorage.getItem(storageKey+'.tab')||'game'}catch{}
document.title=t('title')+' · Schachtrainer';
document.documentElement.lang=lang;
document.documentElement.style.setProperty('--scene','url("'+cfg.img+'")');
const message=k=>{$('status').textContent=k?t(k):''};
const local=['127.0.0.1','localhost','[::1]','0.0.0.0'].includes(location.hostname);
const title=()=>T.title||t('defaultTitle');
function link(type){
  const u=new URL(cfg.join,location.origin);
  u.hash=new URLSearchParams({room,[type]:T[type]});
  return u.href;
}
async function request(op,body={}){
  const headers={'Content-Type':'application/json','X-Tournament':'1'};
  if(!cfg.guest)headers.requesttoken=cfg.rt;
  const r=await fetch(cfg.api,{method:'POST',headers,credentials:cfg.guest?'omit':'same-origin',
    body:JSON.stringify({op,v:T?.v,room,token:op==='join'?pass:token,...body}),cache:'no-store',signal:AbortSignal.timeout(9000)});
  const data=await r.json();
  if(!r.ok)throw Object.assign(new Error(data.error||'offline'),{status:r.status});
  return data;
}
async function act(op,body={}){
  if(busy){
    if(op!=='sync')message('changed');
    return;
  }
  busy=true;
  try{
    const data=await request(op,body);
    room=data.room;pid=data.pid;role=data.role;
    if(data.ticket){
      token=data.ticket;
      try{localStorage.setItem(storageKey,token);history.replaceState(null,'','#room='+room)}catch{}
    }
    const changed=!T||T.v!==data.state.v||!!T.join!==!!data.state.join;
    T=data.state;
    if(op!=='sync'||$('status').textContent===t('offline'))message('');
    if(changed||op!=='sync')render();
    if(op==='invite'||op==='tv')showCode(op==='tv'?'tv':'join');
  }catch(e){
    if(e.status===403&&cfg.guest){
      token=null;T=null;stopClock();$('modal').close();
      if(!tvSession)try{localStorage.removeItem(storageKey)}catch{}
      if(pass&&op!=='join'){registration();return}
      $('page').innerHTML='';$('nav').innerHTML='';
    }
    message(e.message in words?e.message:'offline');
    if(e.status===409&&op!=='sync'&&T)setTimeout(()=>act('sync'),50);
  }finally{busy=false}
}
function qr(url){
  const code=qrcode(0,'M');
  code.addData(url);code.make();
  return code.createSvgTag({cellSize:4,margin:16,scalable:true});
}
function showCode(type){
  if(local||!T[type])return;
  const url=link(type), modal=$('modal');
  modal.dataset.type=type;
  modal.innerHTML=`<h2>${t(type==='tv'?'tv':'qr')}</h2><div class="big">${qr(url)}</div>
    <input readonly value="${esc(url)}" aria-label="${t('copy')}"><div class="row">${btn('copy',t('copy'),type,'primary')}${btn('back',t('back'))}</div>
    <div class="row">${btn(type==='tv'?'tv':'invite',t('renew'))}${type==='join'?btn('stop',t('stop')):''}</div>`;
  if(!modal.open)modal.showModal();
}
function levels(sel=''){
  return `<option value="">${t('lv0')}</option>`+LEVELS.map(v=>`<option value="${v}" ${String(sel)===String(v)?'selected':''}>${t('lv'+v)} (~${v})</option>`).join('');
}
function fields(){
  return `<form id="signup"><label>${t('name')}<input name="name" maxlength="30" autocomplete="nickname" required></label>
    <label>${t('eloKnown')}<input name="elo" type="number" inputmode="numeric" min="100" max="3000"></label>
    <label>${t('level')}<select name="lvl">${levels()}</select></label>
    <button class="primary">${t(cfg.guest?'play':'add')}</button><small class="hint">${t('eloHint')}</small></form>`;
}
function registration(){
  $('nav').innerHTML='';
  $('page').innerHTML=`<article class="welcome"><header><h1>${t('title')}</h1>${t('guest')}</header>${fields()}</article>`;
}
function bar(g,ri,S,snaps){
  const c=chance(g,ri,snaps,S);
  return `<div class="odds"><span class="chance" style="--ui-width:${c.pc}%" role="img" aria-label="${t('chance',{n:c.pc})}"><span></span></span>
    <small>${t('chance',{n:c.pc})} · <b class="tag ${c.tag}">${t(c.tag)}</b></small></div>`;
}
function game(g,i,S,admin,current,ri,snaps){
  const name=id=>esc(S[id].name);
  if(g.r==='watch')return '';
  if(!g.b)return `<p class="game">${name(g.w)} · ${t(g.r)}</p>`;
  const player=id=>`<span><i class="${id===g.w?'white':'black'}"></i>${name(id)} ${showElo?`<small>${Math.round(S[id].elo)}</small>`:''}</span>`;
  let actions='';
  if(current&&!g.r&&role!=='tv'&&!T.finished)actions=btn('clock',t('clock'),g.gid);
  if(admin){
    for(const v of ['1','h','0'])actions+=btn('result',scores[v],g.gid+':'+(g.r===v?'':v),g.r===v?'primary':'');
  }else if(g.r)actions=`<b>${scores[g.r]}</b>`;
  else if(role==='player'){
    const vals=pid===g.w?['1','h','0']:['0','h','1'];
    actions+=vals.map((v,n)=>btn('report',t(['win','mt.draw','loss'][n]),g.gid+':'+(g.p[pid]===v?'':v),g.p[pid]===v?'primary':'')).join('');
  }
  const reports=Object.entries(g.p||{});
  if(reports.length&&!g.r&&role!=='tv'){
    actions+=`<small>${t('report')} · ${reports.map(([id,v])=>name(id)+' '+scores[v]).join(' · ')}</small>`;
    if(admin&&reports.every(([,v])=>v===reports[0][1]))actions+=btn('result',t('confirm'),g.gid+':'+reports[0][1],'primary');
  }
  return `<div class="game"><small>${t('board')} ${i+1}</small><div class="duo">${player(g.w)}${player(g.b)}</div>
    ${current&&!g.r?bar(g,ri,S,snaps):''}<div class="row">${actions}</div></div>`;
}
function watchers(round,S){
  const names=round.filter(g=>g.r==='watch'&&S[g.w]).map(g=>esc(S[g.w].name));
  return names.length?`<p class="watchers">${t('watching',{names:names.join(', ')})}</p>`:'';
}
function round(r,S,admin,ri,snaps){
  return r.map((g,i)=>game(g,i,S,admin,true,ri,snaps)).join('')+watchers(r,S);
}
function pending(r){
  const open=r.filter(g=>g.b&&!g.r&&Object.keys(g.p||{}).length);
  const agreed=open.filter(g=>{const v=Object.values(g.p);return v.length===2&&v[0]===v[1]});
  if(!open.length)return '';
  return `<div class="pend" role="status"><span>${t('pending',{n:open.length})}</span>${agreed.length>1?btn('confirmAll',t('confirmAll',{n:agreed.length}),'','primary'):''}</div>`;
}
function controls(){
  const admin=role==='admin';
  if(local&&admin)return `<article>${t('local')}</article>`;
  if(!T.join)return admin?`<article>${btn('invite',t('invite'),'','primary')}</article>`:'';
  return `<article class="invite"><div class="code">${qr(link('join'))}</div><div><b>${t('play')}</b>
   <small>${t('guest')}</small><small>${t('until')} ${new Date(T.expires-1000).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}</small>
   ${admin?btn('code',t('qr'),'join'):''}</div></article>`;
}
function legend(){
  const row=T.scoring==='classic'?['1','½','0']:['2','1','0'];
  return `<details class="legend"><summary>${t('legend')}</summary><div class="row3">${row.map((v,n)=>`<span><b>${v}</b>${t(['win','mt.draw','loss'][n])}</span>`).join('')}</div>
    ${T.scoring==='classic'?'':`<p>${t('bonusText')}</p>`}</details>
    <details class="legend"><summary>${t('eloTitle')}</summary><p>${t('eloText',{k:T.k||32})}</p></details>`;
}
function settings(){
  const mode=T.rounds.length?'':`<form id="setup">
   <select name="mode" aria-label="${t('settings')}">${['fair','swiss','rr'].map(k=>`<option value="${k}" ${T.mode===k?'selected':''}>${t(k)}</option>`).join('')}</select>
   <label>${t('boards')}<input type="number" name="boards" value="${T.boards}" min="0" max="32"></label>
   <label>${t('round')}<input type="number" name="total" value="${T.total}" min="1" max="64"></label>
   <button>${t('save')}</button></form>`;
  const rows=T.players.map(p=>`<div class="prow${p.away?' absent':''}" data-id="${p.id}">
    <input data-f="name" value="${esc(p.name)}" maxlength="30" aria-label="${t('name')}">
    <input data-f="elo" type="number" inputmode="numeric" min="100" max="3000" value="${p.elo??''}" placeholder="${T.start||1200}" aria-label="Elo">
    ${btn('remove',t('remove'),p.id,'danger',` aria-label="${esc(p.name)} · ${t('remove')}"`)}</div>`).join('');
  return `<details id="settings"><summary>${t('settings')}</summary><div class="plist">${rows}</div>${fields()}
    ${mode}<form id="scoring">
     <label>${t('scoring')}<select name="scoring">${['bonus','classic'].map(k=>`<option value="${k}" ${(T.scoring||'bonus')===k?'selected':''}>${t(k)}</option>`).join('')}</select></label>
     <label>${t('kf')}<input type="number" name="k" value="${T.k||32}" min="10" max="60"></label>
     <label>${t('startElo')}<input type="number" name="start" value="${T.start||1200}" min="100" max="3000" step="50"></label>
     <label>${t('tname')}<input name="title" value="${esc(T.title||'')}" maxlength="60" placeholder="${esc(t('defaultTitle'))}"></label>
     <button>${t('save')}</button></form>
    <div class="row">${T.rounds.length&&!T.finished?btn('undo',t('undo')):''}${btn('end',t('end'),'','danger')}</div></details>`;
}
function table(list,compact=false){
  const fair=T.mode==='fair',elo=showElo&&!compact;
  const head=`<th>#</th><th>${t('player')}</th>`+(fair?`${elo?'<th>Elo</th><th>±</th>':''}<th>${t('points')}</th>`:
    `<th>${t('points')}</th><th title="${t('bhzLong')}">${t('bhz')}</th>${elo?'<th>Elo</th><th>±</th>':''}`)+
    (compact?'':`<th title="${t('win')} / ${t('mt.draw')} / ${t('loss')}">1 / ½ / 0</th>${fair?`<th>${t('games')}</th>`:''}`);
  const admin=role==='admin'&&!compact&&!zen;
  const rows=list.map((p,i)=>{
    const d=Math.round(p.delta);
    const label=t(p.away?'return':'markAway');
    const toggle=admin?`<button class="attendance" data-op="away" data-key="${p.id}" aria-label="${esc(p.name)} · ${label}">${label}</button>`:'';
    const eloCells=elo?`<td>${Math.round(p.elo)}</td><td class="${d<0?'negative':'positive'}">${d>0?'+':''}${d}</td>`:'';
    return `<tr class="${p.away?'absent':''}${p.id===pid?' me':''}"><td>${i+1}</td><td>${esc(p.name)}${p.away?`<small class="awayNote">${t('absent')}</small>`:''}${toggle}</td>`+
      (fair?`${eloCells}<td>${half(p.tp)}</td>`:`<td>${half(p.pts)}</td><td>${half(p.bhz)}</td>${eloCells}`)+
      (compact?'':`<td>${p.w}/${p.d}/${p.l}</td>${fair?`<td>${p.games}</td>`:''}`)+`</tr>`;
  }).join('');
  return `<div class="scroll"><table><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table></div>`;
}
function leader(list){
  const top=Math.max(0,...list.map(s=>s.w));
  if(!top)return t('noWin');
  return t('leader',{names:list.filter(s=>s.w===top).map(s=>esc(s.name)).join(' & '),n:top});
}
function potn(S,mine){
  const all=tally(S);
  const rows=all.slice(0,3).map(x=>`<li><span>${t('round')} ${x.ri+1}: ${esc(x.a.name)} – ${esc(x.b.name)} <small>${scores[x.g.r]||''}</small></span><b>${x.n}</b>
    <span class="chance votebar" style="--ui-width:${Math.round(100*x.n/Math.max(1,all[0].n))}%"><span></span></span></li>`).join('');
  return `<section class="potn"><h3>${icon('star')} ${t('potn')}</h3><small>${t('votes',{n:T.voters||0})}${mine?'':' · '+t('voteNow')}</small><ol>${rows}</ol></section>`;
}
function podium(list){
  return `<div class="podium">${[1,0,2].map(i=>list[i]?`<div class="p${i+1}"><b>${i+1}.</b><span>${esc(list[i].name)}</span><small>${half(shown(list[i]))} ${t('points')}</small></div>`:'').join('')}</div>`;
}
// Großanzeige für Fernseher und Zen-Modus der Leitung: Runde, Führung, Partien, Stand.
function renderZen(S,list,r,n,snaps){
  const done=r.length&&!r.some(g=>g.b&&!g.r),fin=T.finished;
  const head=fin?t('ceremony'):n?(done?t('roundDone',{n}):`${t('round')} ${n}`):t('watch');
  const fresh=n>seenRounds&&seenRounds>=0;
  if(n>seenRounds){if(fresh)gong();seenRounds=n}
  const games=r.filter(g=>g.b).map((g,i)=>{
    const c=chance(g,n-1,snaps,S);
    return `<div class="zg${fresh?' fresh':''}"><b class="bn">${i+1}</b><span><i class="white"></i>${esc(S[g.w].name)}</span><span><i class="black"></i>${esc(S[g.b].name)}</span>
      <small>${g.r?scores[g.r]:t(c.tag)}</small></div>`}).join('');
  const byes=r.filter(g=>!g.b&&g.r==='bye'&&S[g.w]).map(g=>`<p class="watchers">${esc(S[g.w].name)} · ${t('bye')}</p>`).join('');
  $('page').innerHTML=`<div class="zen"><div class="zt"><h1>${head}</h1><div class="row">
      ${btn('gong',icon('bolt')+(gongOn?t('gongOn'):t('gong')),'',gongOn?'primary':'',` aria-pressed="${gongOn}"`)}${btn('full',t('full'))}${role==='admin'?btn('zen',t('zenOff')):''}</div></div>
    <p class="lead">${fin?esc(title())+' · '+t('congrats'):leader(list)}</p>
    <div class="zl"><div>${fin?podium(list)+potn(S,true):`<div class="zb">${games}</div>${byes}${done?'':watchers(r,S)}${controls()}`}</div>
    <aside class="zs"><h2>${icon('trophy')} ${t('standings')}</h2>${table(list,true)}${legend()}</aside></div></div>`;
}
function myGames(me){
  if(!me.hist.length)return `<p>${t('noGames')}</p>`;
  return `<table class="mine"><tbody>${me.hist.map(h=>`<tr><td>${h.ri+1}</td><td><i class="${h.c==='w'?'white':'black'}"></i>${esc(h.o)}</td>
    <td class="${h.s===1?'positive':h.s===0?'negative':''}">${h.s===1?'1':h.s===0?'0':'½'}</td><td>+${half(h.p)}</td></tr>`).join('')}</tbody></table>`;
}
function renderPlayer(S,list,r,n,snaps){
  const me=S[pid];
  if(!me){$('page').innerHTML=`<article class="welcome"><h1>${t('expired')}</h1>${btn('leave',t('leave'),'','primary')}</article>`;return}
  const place=list.indexOf(me)+1,i=r.findIndex(g=>g.b&&(g.w===pid||g.b===pid));
  const tabs=[['game',T.finished?t('ceremony'):t('tabGame')],['stand',t('standings')],['games',t('tabGames')]];
  let body='';
  if(tab==='stand')body=table(list,true)+legend();
  else if(tab==='games')body=myGames(me);
  else if(T.finished){
    const played=[];T.rounds.forEach((rd,ri)=>rd.forEach((g,gi)=>{if(g.b&&g.r)played.push({g,ri,gi})}));
    body=`<p class="myplace">${t('yourPlace',{n:place})}</p>${potn(S,true)}<h3>${t('potnAsk')}</h3><div class="votes">${played.map(x=>{
      const k=x.ri+'-'+x.gi,own=x.g.w===pid||x.g.b===pid,on=T.myVote===k;
      return btn('vote',`<small>${t('round')} ${x.ri+1}${own?' · '+t('ownGame'):''}</small>${esc(S[x.g.w].name)} – ${esc(S[x.g.b].name)} <b>${scores[x.g.r]}</b>`,on?'':k,on?'primary':'',`${own?' disabled':''} aria-pressed="${on}"`)}).join('')}</div>
      ${T.myVote?`<p class="positive">${t('thanks')}</p>`:''}`;
  }else if(i<0)body=`<h2>${t('watch')}</h2>${watchers(r,S)}`;
  else{
    const g=r[i],opp=S[g.w===pid?g.b:g.w];
    body=`<p class="vsline"><i class="${g.w===pid?'white':'black'}"></i>${t('youPlay',{c:t(g.w===pid?'own.white':'own.black')})} · ${t('vs',{n:esc(opp.name)})} · ${t('board')} ${i+1}</p>${game(g,i,S,false,true,n-1,snaps)}`;
  }
  $('page').innerHTML=`<article class="welcome"><header>${t('round')} ${n}<h1>${esc(me.name)}</h1>${half(shown(me))} ${t('points')} · ${t('place',{n:place,m:list.length})} · ${me.games} ${t('games')}${showElo?' · '+Math.round(me.elo)+' Elo':''}</header>
    ${me.away?`<p class="awayNote">${t('absent')} · ${t('nextDraw')}</p>`:''}
    <div class="tabs" role="tablist">${tabs.map(([k,l])=>`<button type="button" role="tab" data-op="tab" data-key="${k}" aria-selected="${tab===k}" class="${tab===k?'primary':''}">${l}</button>`).join('')}</div>
    <div class="tabbody">${body}</div></article>`;
}
function render(){
  const admin=role==='admin',tv=role==='tv',r=T.rounds.at(-1)||[],n=T.rounds.length;
  const {S,list,snaps}=calc(),players=T.players.filter(p=>!p.away);
  const old=$('settings')?.open, archive=$('archive')?.open;
  const form=$('signup');
  const draft=form&&new FormData(form);
  if(active&&!r.some(g=>g.gid===active.gid&&!g.r))stopClock();
  const dialog=$('modal');
  if(dialog.open){
    if(!T[dialog.dataset.type])dialog.close();
    else showCode(dialog.dataset.type);
  }
  document.body.className=role+(tv||zen?' zenmode':'');
  $('nav').innerHTML=admin?(zen?'':`<a href="${esc(cfg.home)}">‹ Schachtrainer</a><span class="row">${btn('zen',t('zen'))}${local?'':btn(T.tv?'code':'tv',t('tv'),'tv')}</span>`):
    (tv?'':btn('leave',t('leave')));
  if(role==='player')return renderPlayer(S,list,r,n,snaps);
  if(tv||zen)return renderZen(S,list,r,n,snaps);
  const open=T.rounds.some(rd=>rd.some(g=>!g.r));
  const ready=players.length>=2&&!open&&!T.finished&&n<(T.mode==='fair'?64:T.total);
  const head=T.finished?`${icon('trophy')} ${t('ceremony')}`:`${icon('swords')} ${t('round')} ${n||1}`;
  const finishBtn=T.finished?btn('finish',t('unfinish'))+btn('certs',icon('medal')+t('certs'),'','primary'):(n&&!open?btn('finish',icon('trophy')+t('ceremony')):'');
  $('page').innerHTML=`<div class="top"><header><div>${icon('trophy')} ${t(T.mode)}</div><h1>${esc(title())}</h1>
   ${players.length} ${t('player')} · ${t('round')} ${n} · ${r.filter(g=>g.b&&g.r).length} / ${r.filter(g=>g.b).length}</header>${controls()}</div>
   <div class="grid"><article><div class="row"><h2>${head}</h2>${admin?btn('add','+ '+t('player')):''}</div>
   ${T.finished?podium(list)+potn(S,true):''}
   ${admin?pending(r):''}
   ${round(r,S,admin,n-1,snaps)||t('watch')}
   ${admin?`<div class="row">${T.finished?'':`<button data-op="draw" class="primary wide" ${ready?'':'disabled'}>${t('draw')}</button>`}${finishBtn}</div>`:''}</article>
   <article><div class="row"><h2>${icon('trophy')} ${t('standings')}</h2>${admin?btn('elo','Elo',``,'',` aria-pressed="${showElo}"`):''}</div>
   <small class="rankhint">${t(T.mode==='fair'?'hintFair':'hintSwiss')}${admin&&list.length?' · '+t('nextDraw'):''}</small>
   ${table(list)}
   ${admin?btn('export',icon('download')+t('export')):''}${legend()}</article></div>
   ${admin?`<details id="archive"><summary>${t('archive')}</summary>${T.rounds.slice(0,-1).map((rd,j)=>`<h3>${t('round')} ${j+1}</h3>${rd.map((g,i)=>game(g,i,S,true,false,j,snaps)).join('')}`).join('')}</details>${settings()}`:''}`;
  if(admin){
    $('settings').open=!!old;$('archive').open=!!archive;
    if(draft)for(const [k,v] of draft)$('signup').elements[k].value=v;
  }
}
// Urkunden für alle Spieler, gedruckt über den Browser (auch als PDF).
function certificates(){
  const {S,list}=calc(),w=potnWinner(S),date=new Date().toLocaleDateString(lang,{day:'numeric',month:'long',year:'numeric'});
  $('certs').innerHTML=`<div class="row noprint">${btn('print',t('print'),'','primary')}${btn('certsClose',t('back'))}</div>`+list.map((s,i)=>{
    const d=Math.round(s.delta),star=w&&(w.g.w===s.id||w.g.b===s.id)?`<p class="best">${icon('star')} ${t('potnWith',{n:esc(w.g.w===s.id?w.b.name:w.a.name)})}</p>`:'';
    return `<article class="cert">${i<3?`<div class="seal p${i+1}">${icon(i?'medal':'trophy')}<b>${i+1}.</b></div>`:''}<h1>${t('cert')}</h1><p class="tt">${esc(title())}</p>
      <p>${t('awarded')}</p><p class="nm">${esc(s.name)}</p><p class="pl">${t('placeN',{n:i+1,m:list.length})}</p>
      <p>${half(shown(s))} ${t('points')} · 1 / ½ / 0: ${s.w} / ${s.d} / ${s.l}</p>
      <p>Elo ${Math.round(eloOf(T.players.find(p=>p.id===s.id)||s))} → ${Math.round(s.elo)} (${d>0?'+':''}${d})</p>
      ${s.best?`<p class="best">${t('bestWin',{n:esc(s.best.o)})}</p>`:''}${star}
      <div class="sig"><span>${date}</span><span>${t('signature')}</span></div></article>`}).join('');
  $('certs').hidden=false;document.body.classList.add('printing');
}
function gong(){
  if(!gongOn||!audio)return;
  try{
    const now=audio.currentTime;
    [196,392,588].forEach((f,i)=>{const o=audio.createOscillator(),v=audio.createGain();o.frequency.value=f;o.type='sine';
      v.gain.setValueAtTime(.0001,now);v.gain.exponentialRampToValueAtTime(.3/(i+1),now+.02);v.gain.exponentialRampToValueAtTime(.0001,now+2.4);
      o.connect(v).connect(audio.destination);o.start(now);o.stop(now+2.5)});
  }catch{}
}
function download(){
  const {S,list}=calc();
  const safe=s=>s.replace(/^[=+\-@]/,"'$&").replaceAll(';',',');
  const fair=T.mode==='fair';
  const lines=[safe(title()),['#',t('player'),t('points'),...(fair?[]:[t('bhz')]),t('win'),t('mt.draw'),t('loss'),'Elo','±'].join(';'),
    ...list.map((p,i)=>[i+1,safe(p.name),shown(p),...(fair?[]:[p.bhz]),p.w,p.d,p.l,Math.round(p.elo),Math.round(p.delta)].join(';'))];
  T.rounds.forEach((rd,j)=>{
    lines.push(t('round')+' '+(j+1));
    rd.forEach(g=>lines.push([safe(S[g.w].name),g.b?safe(S[g.b].name):'',scores[g.r]||(g.r?t(g.r):'')].join(';')));
  });
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'}));
  a.download='Schachturnier.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
const num=v=>v===''||v==null?null:+v;
document.addEventListener('submit',async e=>{
  e.preventDefault();
  const data=Object.fromEntries(new FormData(e.target));
  if(e.target.id==='setup')return act('settings',{...data,boards:+data.boards,total:+data.total});
  if(e.target.id==='scoring')return act('settings',{scoring:data.scoring,k:+data.k,start:+data.start,title:data.title});
  const v=T?.v;
  await act(cfg.guest?'join':'add',{name:data.name,elo:num(data.elo)??num(data.lvl)});
  if(T&&T.v!==v&&$('signup'))$('signup').reset();
});
// Namen und Elo direkt in der Spielerliste ändern.
document.addEventListener('change',e=>{
  const f=e.target.dataset?.f,row=e.target.closest('.prow');
  if(!f||!row||role!=='admin')return;
  const v=e.target.value.trim();
  if(f==='name'&&v)act('edit',{id:+row.dataset.id,name:v});
  if(f==='elo'&&(v===''||(+v>=100&&+v<=3000)))act('edit',{id:+row.dataset.id,elo:num(v)});
});
document.addEventListener('click',async e=>{
  const b=e.target.closest('[data-op]');if(!b||b.disabled)return;
  const {op,key}=b.dataset;
  if(op==='back')return $('modal').close();
  if(op==='copy'){
    try{await navigator.clipboard.writeText(link(key));b.textContent='✓ '+t('copy')}
    catch{$('modal').querySelector('input').select()}
    return;
  }
  if(op==='full')return document.documentElement.requestFullscreen?.();
  if(op==='code')return showCode(key);
  if(op==='clock')return openClock(key);
  if(op==='tab'){tab=key;try{sessionStorage.setItem(storageKey+'.tab',tab)}catch{}return render()}
  if(op==='zen'){zen=!zen;seenRounds=T.rounds.length;return render()}
  if(op==='gong'){
    try{audio=audio||new (window.AudioContext||window.webkitAudioContext)();audio.resume?.()}catch{}
    gongOn=!gongOn;if(gongOn)gong();return render();
  }
  if(op==='certs')return certificates();
  if(op==='print')return window.print();
  if(op==='certsClose'){$('certs').hidden=true;$('certs').innerHTML='';document.body.classList.remove('printing');return}
  if(op==='leave'){
    if(!tvSession)try{localStorage.removeItem(storageKey)}catch{}
    return location.replace(location.pathname);
  }
  if(op==='add'){$('settings').open=true;$('signup').elements.name.focus();return}
  if(op==='elo'){showElo=!showElo;return render()}
  if(op==='export')return download();
  if(op==='draw'){
    const {S}=calc();
    const pairs=T.mode==='fair'?pairFair(S):T.mode==='rr'?pairRR():pairSwiss(S);
    return act(op,{pairs});
  }
  if(op==='away'&&role==='admin'){
    const p=T.players.find(p=>p.id===+key);
    if(p)await act(op,{id:p.id,away:!p.away});
    document.querySelector(`[data-op="away"][data-key="${+key}"]`)?.focus({preventScroll:true});
    return;
  }
  if(op==='result'||op==='report'){
    const [gid,r]=key.split(':');return act(op,{gid,r:r||null});
  }
  if(op==='vote')return act(op,{key:key||null});
  if(op==='remove'){
    const p=T.players.find(p=>p.id===+key);
    if(p&&confirm(t('remove')+': '+p.name+'?'))return act(op,{id:p.id});
    return;
  }
  if(op==='finish')return act(op,{on:!T.finished});
  if(['end','undo','stop'].includes(op)&&!confirm(t(op)+'?'))return;
  if((op==='tv'&&T.tv||op==='invite'&&T.join)&&!confirm(t('renew')+'?'))return;
  if(op==='end'&&T.players.length)download();
  await act(op);
});
