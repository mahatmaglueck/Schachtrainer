const $=id=>document.getElementById(id);
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const lang=(new URLSearchParams(location.search).get('lang')||navigator.language).slice(0,2).toLowerCase();
const t=k=>words[k]?.[lang]||words[k]?.en||k;
const eloOf=p=>p.elo||1200;
const scores={'1':'1 – 0','h':'½ – ½','0':'0 – 1'};
const btn=(op,text,key='',cls='')=>`<button type="button" class="${cls}" data-op="${op}" data-key="${esc(key)}">${text}</button>`;
const params=new URLSearchParams(location.hash.slice(1));
let room=params.get('room'), pass=params.get('join'), token=params.get('tv'), role, pid, T, busy=false, showElo=true;
const storageKey='schachtrainer.tour.'+room;
const tvSession=!!token;
if(cfg.guest && !tvSession){
  try{token=localStorage.getItem(storageKey)}catch{}
}
document.title=t('title')+' · Schachtrainer';
document.documentElement.lang=lang;
document.documentElement.style.setProperty('--scene','url("'+cfg.img+'")');
const message=k=>{$('status').textContent=k?t(k):''};
const local=['127.0.0.1','localhost','[::1]','0.0.0.0'].includes(location.hostname);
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
function fields(){
  return `<form id="signup"><label>${t('name')}<input name="name" maxlength="30" autocomplete="nickname" required></label>
    <label>Elo<input name="elo" type="number" inputmode="numeric" min="100" max="3000" placeholder="1200"></label>
    <button class="primary">${t(cfg.guest?'play':'add')}</button></form>`;
}
function registration(){
  $('nav').innerHTML='';
  $('page').innerHTML=`<article class="welcome"><header><h1>${t('title')}</h1>${t('guest')}</header>${fields()}</article>`;
}
function game(g,i,S,admin,current){
  const name=id=>esc(S[id].name);
  if(!g.b)return `<p>${name(g.w)} · ${t(g.r)}</p>`;
  const player=id=>`<span><i class="${id===g.w?'white':'black'}"></i>${name(id)} ${showElo?`<small>${Math.round(S[id].elo)}</small>`:''}</span>`;
  let actions='';
  if(current&&!g.r&&role!=='tv')actions=btn('clock',t('clock'),g.gid);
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
    <div class="row">${actions}</div></div>`;
}
function controls(){
  const admin=role==='admin';
  if(local&&admin)return `<article>${t('local')}</article>`;
  if(!T.join)return admin?`<article>${btn('invite',t('invite'),'','primary')}</article>`:'';
  return `<article class="invite"><div class="code">${qr(link('join'))}</div><div><b>${t('play')}</b>
   <small>${t('guest')}</small><small>${t('until')} ${new Date(T.expires-1000).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}</small>
   ${admin?btn('code',t('qr'),'join'):''}</div></article>`;
}
function settings(){
  const mode=T.rounds.length?'':`<form id="setup">
   <select name="mode" aria-label="${t('settings')}">${['fair','swiss','rr'].map(k=>`<option value="${k}" ${T.mode===k?'selected':''}>${t(k)}</option>`).join('')}</select>
   <label>${t('boards')}<input type="number" name="boards" value="${T.boards}" min="0" max="32"></label>
   <label>${t('round')}<input type="number" name="total" value="${T.total}" min="1" max="64"></label>
   <button>${t('save')}</button></form>`;
  return `<details id="settings"><summary>${t('settings')}</summary>${fields()}
    ${mode}<div class="row">${T.rounds.length?btn('undo',t('undo')):''}${btn('end',t('end'),'','danger')}</div></details>`;
}
function render(){
  const admin=role==='admin',tv=role==='tv',r=T.rounds.at(-1)||[],n=T.rounds.length;
  const {S,list}=calc(),players=T.players.filter(p=>!p.away);
  const old=$('settings')?.open, archive=$('archive')?.open;
  const form=$('signup')||$('setup');
  const draft=form&&new FormData(form);
  if(active&&!r.some(g=>g.gid===active.gid&&!g.r))stopClock();
  const dialog=$('modal');
  if(dialog.open){
    if(!T[dialog.dataset.type])dialog.close();
    else showCode(dialog.dataset.type);
  }
  document.body.className=role;
  $('nav').innerHTML=admin?`<a href="${esc(cfg.home)}">‹ Schachtrainer</a>${local?'':btn(T.tv?'code':'tv',t('tv'),'tv')}`:
    (tv?btn('full',t('tv')):btn('leave',t('leave')));
  if(role==='player'){
    const me=S[pid],i=r.findIndex(g=>g.w===pid||g.b===pid);
    $('page').innerHTML=`<article class="welcome"><header>${t('round')} ${n}<h1>${esc(me.name)}</h1>${half(me.pts)} ${t('points')} · ${Math.round(me.elo)} Elo</header>
      ${me.away?`<p class="awayNote">${t('absent')} · ${t('nextDraw')}</p>`:''}
      ${i<0?`<h2>${t('watch')}</h2>`:game(r[i],i,S,false,true)}</article>`;
    return;
  }
  const ready=players.length>=2&&!T.rounds.some(rd=>rd.some(g=>!g.r))&&n<(T.mode==='fair'?64:T.total);
  const rows=list.map((p,i)=>{
    const d=Math.round(p.delta);
    const label=t(p.away?'return':'markAway');
    const toggle=admin?`<button class="attendance" data-op="away" data-key="${p.id}" aria-label="${esc(p.name)} · ${label}">${label}</button>`:'';
    return `<tr class="${p.away?'absent':''}"><td>${i+1}</td><td>${esc(p.name)}${p.away?`<small class="awayNote">${t('absent')}</small>`:''}${toggle}</td><td>${half(p.pts)}</td>
      ${showElo?`<td>${Math.round(p.elo)}</td><td class="${d<0?'negative':'positive'}">${d>0?'+':''}${d}</td>`:''}
      <td>${p.w}/${p.d}/${p.l}</td></tr>`;
  }).join('');
  $('page').innerHTML=`<div class="top"><header><div>${icon('trophy')} ${t(T.mode)}</div><h1>${t('title')}</h1>
   ${players.length} ${t('player')} · ${t('round')} ${n} · ${r.filter(g=>g.b&&g.r).length} / ${r.filter(g=>g.b).length}</header>${controls()}</div>
   <div class="grid"><article><div class="row"><h2>${icon('swords')} ${t('round')} ${n||1}</h2>${admin?btn('add','+ '+t('player')):''}</div>
   ${r.map((g,i)=>game(g,i,S,admin,true)).join('')||t('watch')}
   ${admin?`<button data-op="draw" class="primary wide" ${ready?'':'disabled'}>${t('draw')}</button>`:''}</article>
   <article><div class="row"><h2>${icon('trophy')} ${t('standings')}</h2>${admin?btn('elo','Elo'):''}</div>
   ${admin&&list.length?`<small>${t('nextDraw')}</small>`:''}
   <div class="scroll"><table><thead><tr><th>#</th><th>${t('player')}</th><th>${t('points')}</th>${showElo?'<th>Elo</th><th>±</th>':''}
   <th title="${t('win')} / ${t('mt.draw')} / ${t('loss')}">1 / ½ / 0</th></tr></thead><tbody>${rows}</tbody></table></div>
   ${admin?btn('export',icon('download')+t('export')):''}</article></div>
   ${admin?`<details id="archive"><summary>${t('archive')}</summary>${T.rounds.slice(0,-1).map((rd,j)=>`<h3>${t('round')} ${j+1}</h3>${rd.map((g,i)=>game(g,i,S,true,false)).join('')}`).join('')}</details>${settings()}`:''}`;
  if(admin){
    $('settings').open=!!old;$('archive').open=!!archive;
    if(draft)for(const [k,v] of draft)$('signup').elements[k].value=v;
  }
}
function download(){
  const {S,list}=calc();
  const safe=s=>s.replace(/^[=+\-@]/,"'$&").replaceAll(';',',');
  const lines=[['#',t('player'),t('points'),t('win'),t('mt.draw'),t('loss'),'Elo','±'].join(';'),
    ...list.map((p,i)=>[i+1,safe(p.name),p.pts,p.w,p.d,p.l,Math.round(p.elo),Math.round(p.delta)].join(';'))];
  T.rounds.forEach((rd,j)=>{
    lines.push(t('round')+' '+(j+1));
    rd.forEach(g=>lines.push([safe(S[g.w].name),g.b?safe(S[g.b].name):'',scores[g.r]||(g.r?t(g.r):'')].join(';')));
  });
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'}));
  a.download='Schachturnier.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
document.addEventListener('submit',async e=>{
  e.preventDefault();
  const data=Object.fromEntries(new FormData(e.target));
  if(e.target.id==='setup')return act('settings',{...data,boards:+data.boards,total:+data.total});
  const v=T?.v;
  await act(cfg.guest?'join':'add',{name:data.name,elo:+data.elo||1200});
  if(T&&T.v!==v&&$('signup'))$('signup').reset();
});
document.addEventListener('click',async e=>{
  const b=e.target.closest('[data-op]');if(!b)return;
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
  if(['end','undo','stop'].includes(op)&&!confirm(t(op)+'?'))return;
  if((op==='tv'&&T.tv||op==='invite'&&T.join)&&!confirm(t('renew')+'?'))return;
  if(op==='end'&&T.players.length)download();
  await act(op);
});
