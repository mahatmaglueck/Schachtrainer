let active=null, wake=null;
async function awake(){
  if(!navigator.wakeLock||!active||document.hidden)return;
  try{
    const lock=await navigator.wakeLock.request('screen');
    if(active)wake=lock;else lock.release();
  }catch{}
}
function stopClock(){
  active=null;
  if(wake)wake.release().catch(()=>{});
  wake=null;
  if($('clock').open)$('clock').close();
}
function openClock(gid){
  const g=T.rounds.at(-1)?.find(g=>g.gid===gid&&!g.r);
  if(!g)return;
  const {S}=calc(),box=$('clock');
  active={gid,request:0,last:0};
  const dial=s=>`<button class="dial" id="c${s}" disabled><span>${esc(S[g[s]].name)} · ${t(s==='w'?'own.white':'own.black')}</span>
    <strong id="t${s}">–:–</strong><small id="h${s}"></small></button>`;
  box.innerHTML=dial('b')+`<div class="center">
    <div class="row"><button id="leave">${t('back')}</button><select id="preset" disabled aria-label="${t('ng.time')}">
    ${['1+0','3+2','5+0','10+0','10+5','15+10'].map(p=>`<option ${p==='10+0'?'selected':''}>${p}</option>`).join('')}</select>
    <button id="flip">${t('rotate')}</button></div><div class="row"><button class="primary" id="toggle" disabled>${t('start')}</button>
    <button id="reset" disabled>${t('reset')}</button></div><small role="status" id="notice"></small></div>`+dial('w');
  box.classList.toggle('flipped',pid===g.b);
  box.oncancel=$('leave').onclick=stopClock;
  $('flip').onclick=()=>box.classList.toggle('flipped');
  $('toggle').onclick=()=>tick(active.c.running?'pause':'start');
  $('reset').onclick=()=>{if(confirm(t('reset')+'?'))tick('reset')};
  $('preset').onchange=()=>tick('reset');
  for(const s of ['w','b'])$('c'+s).onclick=()=>tick('tap',s);
  box.showModal();tick();awake();
}
function paint(){
  const a=active,c=a?.c;if(!c)return;
  const stale=a.error||performance.now()-a.last>4000;
  const lock=!!stale||a.busy;
  $('preset').disabled=lock||c.running||!!c.moves||!!c.fallen||c.w<parseInt(c.preset)*60000;
  $('reset').disabled=lock||c.running;
  $('toggle').disabled=lock||!!c.fallen;
  $('toggle').textContent=t(c.running?'pause':'start');
  $('notice').textContent=stale?t('offline'):c.fallen?t('flag'):c.preset;
  for(const s of ['w','b']){
    const on=c.running&&c.turn===s;
    const secs=Math.max(0,Math.ceil((c[s]-(on?performance.now()-a.at:0))/1000));
    $('t'+s).textContent=[Math.floor(secs/60),secs%60].map(n=>String(n).padStart(2,'0')).join(':');
    $('c'+s).disabled=lock||!on||!secs;
    $('c'+s).classList.toggle('active',on);
    $('c'+s).classList.toggle('flag',c.fallen===s);
    $('h'+s).textContent=on?t('tap'):c.fallen===s?t('flag'):'';
  }
}
async function tick(action='read',side){
  const a=active;
  if(!a||a.busy||action==='read'&&a.reading)return;
  const read=action==='read';
  if(read)a.reading=true;else a.busy=true;
  const before=performance.now();
  try{
    const {clock:c}=await request('clock',{gid:a.gid,action,side,cv:a.c?.v,preset:$('preset').value});
    if(active!==a)return;
    if(!a.c||c.v>a.c.v||c.v===a.c.v&&before>=a.request){
      a.c=c;a.request=before;a.last=performance.now();a.at=(before+a.last)/2;
      if($('preset').value!==c.preset)$('preset').value=c.preset;
      a.error=false;
    }
  }catch(e){
    if(active!==a)return;
    if(e.status===410||e.status===403){stopClock();act('sync')}
    else if(e.status===409)setTimeout(()=>tick(),50);
    else a.error=true;
  }finally{if(read)a.reading=false;else a.busy=false;paint()}
}
setInterval(()=>{if(active&&!document.hidden)paint()},100);
setInterval(()=>{if(active&&!document.hidden)tick()},900);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&active){tick();awake()}});
if(cfg.guest&&login&&room)act('relogin');
else if(cfg.guest&&!token){
  if(pass&&room)registration();else message('expired');
}else act('sync');
setInterval(()=>{
  if(!document.hidden&&!active&&(T||token||!cfg.guest)&&!document.activeElement?.closest('form'))act('sync');
},3500);
