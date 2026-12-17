/* ===== Server-Modus: Meine Partien (Liste, Import, Speichern) ===== */
const L={offset:0,total:0,source:'',busy:false,rows:[],show:3};
async function api(path,opt){
 const r=await fetch(String(path).replace(/^\//,''),Object.assign({credentials:'same-origin',headers:{'Content-Type':'application/json'}},opt||{}));
 if(r.status==401){location.href='login';throw new Error('nicht angemeldet')}
 const j=await r.json().catch(()=>({}));
 if(!r.ok)throw new Error(j.detail||j.message||('Fehler '+r.status));
 return j;
}
const SRC={lichess:'Lichess',chesscom:'Chess.com',pgn:'PGN',trainer:'Trainer'};
function rowHTML(g){
 const me=g.my_color,opp=me=='w'?[g.black,g.black_elo]:me=='b'?[g.white,g.white_elo]:null;
 const title=opp?stT(['Gegen {n}','Against {n}']).replace('{n}',(opp[0]||'?')+(opp[1]?' ('+opp[1]+')':'')):`${g.white||stT(['Weiß','White'])} – ${g.black||stT(['Schwarz','Black'])}`;
 let res=g.result||'';if(me&&res){res=res=='1/2-1/2'?stT(['Remis','Draw']):res=='*'?stT(['offen','open']):((res=='1-0')==(me=='w')?stT(['Sieg','Win']):stT(['Niederlage','Loss']))}
 const d=g.played_at?new Date(g.played_at*1000).toLocaleDateString(LANG||'de',{day:'numeric',month:'short',year:'numeric'}):'';
 const meta=[d,SRC[g.source]||g.source,me=='w'?stT(['Weiß','White']):me=='b'?stT(['Schwarz','Black']):'',g.time_control||''].filter(Boolean).join(' · ');
 const s=g.summary;let badge=`<span class="gl-na">${esc(stT(['noch nicht analysiert','not analysed yet']))}</span>`;
 if(s){const parts=[['mmate','#'],['blun','??'],['mist','?'],['inacc','?!']].filter(([k])=>s[k]).map(([k,sym])=>`<span class="gl-b" data-ui="background" style="--ui-background:${CL[k][1]}">${s[k]} ${sym}</span>`);
  badge=parts.length?parts.join(''):`<span class="gl-ok">${esc(stT(['fehlerfrei','no mistakes']))}</span>`}
 const sel=GV.loaded&&GV.srvId==g.id;
 return `<div class="trow glrow${sel?' sel':''}" data-id="${g.id}"><div class="tgh"><b>${icon('knight')}<span>${esc(title)}</span></b><small>${esc(meta)}</small><small class="gl-bs">${badge}</small></div>
  ${res?`<span class="gl-res">${esc(res)}</span>`:''}<div class="tgb"><button type="button" class="btn tl sm" data-an="${g.id}">${esc(stT(['Analysieren','Analyse']))}</button><button type="button" class="btn tl sm glopt" aria-label="${esc(stT(['Optionen','Options']))}" data-del="${g.id}">⋯</button></div></div>`;
}
async function loadList(reset){
 if(L.busy&&!reset)return;
 const request=L.request={};L.busy=true;
 const offset=reset?0:L.offset;
 $('glmsg').textContent=reset?'Lade Partien …':'';
 try{const j=await api(`api/games?offset=${offset}&limit=20&source=${L.source}`);
  if(request!==L.request)return
  L.total=j.total;L.rows=reset?j.games:L.rows.concat(j.games);L.offset=offset+j.games.length
  if(reset)L.show=3
  $('glmsg').textContent=L.total?'':L.source?stT(['Für diese Quelle gibt es noch keine Partien.','There are no games from this source yet.']):''}
 catch(e){if(request!==L.request)return;$('glmsg').textContent=stT(['Liste nicht verfügbar: {e}. Eine PGN kannst du trotzdem analysieren.','List not available: {e}. You can still analyse a PGN.']).replace('{e}',e.message)}
 L.busy=false;renderList();pvEmpty();try{tvGamesRow()}catch(e){stErr(e)}
}
/* Leere Liste: Hinweis in der Liste, Filter ohne Treffer setzt man mit „Alle anzeigen“ zurück */
function pvEmpty(){
 const e=$('glempty');if(!e)return
 const none=!L.total&&!L.busy
 e.classList.toggle('hide',!none)
 if(!none)return
 e.innerHTML=L.source?`<button type="button" class="btn" id="glall">${esc(stT(['Alle anzeigen','Show all']))}</button>`:`${icon('book')}<b>${esc(stT(['Noch keine Partien','No games yet']))}</b><p class="hint">${esc(stT(['Deine gespeicherten Partien erscheinen hier. Wähle eine für die Analyse aus.','Your saved games appear here. Choose one to analyse.']))}</p>`
 const a=$('glall');if(a)a.onclick=()=>$('glfilter').querySelector('[data-s=""]').click()
}
function renderList(){
 $('glcount').textContent=L.total?stT(['{n} Partien','{n} games']).replace('{n}',L.total):'';$('gempty').classList.toggle('hide',GV.loaded);
 let vis=L.rows.slice(0,L.show);const cur=GV.loaded&&(L.rows.find(g=>g.id==GV.srvId)||(L.current?.id==GV.srvId&&L.current));
 if(cur&&(!L.source||cur.source===L.source)&&!vis.includes(cur))vis=[cur,...vis];
 $('glrows').innerHTML=vis.map(rowHTML).join('');
 $('glmore').classList.toggle('hide',L.show>=L.rows.length&&L.offset>=L.total);
 $('glrows').querySelectorAll('[data-an]').forEach(b=>b.onclick=()=>pvAnalyse(+b.dataset.an));
 $('glrows').querySelectorAll('.glopt').forEach(b=>b.onclick=e=>{e.stopPropagation();const row=b.closest('.glrow');
  const old=document.querySelector('.gl-menu');if(old){const same=old.parentNode==row;old.remove();if(same)return}
  if(row.querySelector('.gl-conf'))return;const id=+b.dataset.del,g=L.rows.find(x=>x.id==id)||(L.current?.id==id&&L.current)||{};
  const mn=document.createElement('div');mn.className='gl-menu';
  const om=g.my_color=='w'?[g.black]:g.my_color=='b'?[g.white]:[];
  mn.innerHTML=(g.summary?'<button data-a="re">Neu analysieren</button>':'')+(g.my_color?`<button data-a="col">Ich hatte ${g.my_color=='w'?'Schwarz':'Weiß'}</button>`:'')+(om[0]&&(g.source=='lichess'||g.source=='chesscom')?`<button data-a="prep">${esc(stT(['Gegner vorbereiten','Prepare for opponent']))}</button>`:'')+'<button data-a="del" class="dang">Löschen</button>';
  row.appendChild(mn);mn.onclick=async ev=>{ev.stopPropagation();const a=ev.target.dataset.a;if(!a)return;mn.remove();
   if(a=='prep'){prepFromList(g.source,om[0]);return}
   if(a=='re'||a=='col'){if(a=='re'){await pvAnalyse(id)}else if(GV.srvId!=id||!GV.loaded)await openSrvGame(id);if(GV.srvId!=id)return;
    if(a=='re')$('greanalyse').click();else{const c=GV.my=='w'?'b':'w';const btn=$('gcolor').querySelector(`[data-c="${c}"]`);if(btn)btn.click();g.my_color=c;renderList()}return}
   delAsk()};
  setTimeout(()=>document.addEventListener('click',function cl(){mn.remove();document.removeEventListener('click',cl)}),0);
  function delAsk(){const c=document.createElement('div');c.className='gl-conf';
  c.innerHTML='<span>Partie löschen?</span><button class="btn">Ja</button><button class="btn">Nein</button>';row.appendChild(c);
  const [y,n]=c.querySelectorAll('button');n.onclick=ev=>{ev.stopPropagation();c.remove()};
  y.onclick=async ev=>{ev.stopPropagation();try{await api('api/games/'+b.dataset.del,{method:'DELETE'});log('Partie','gelöscht');if(GV.srvId==+b.dataset.del)GV.srvId=null;if(ls.get('ot-lastsrv','')==b.dataset.del)ls.set('ot-lastsrv','');loadList(true)}catch(err){c.querySelector('span').textContent=err.message}}}});
}
async function openSrvGame(id){
 if(GV.busy)return;
 try{
  $('glmsg').textContent='Öffne Partie …';
  const g=await api('api/games/'+id);
  const err=loadGame(g.pgn);if(err){$('glmsg').textContent=err;return}
  L.current=g;GV.srvId=id;GV.showImport=false;
  if(g.my_color){GV.my=g.my_color;GV.myKnown=true}
  if(g.analysis&&g.analysis.an&&g.analysis.an.length==GV.fens.length){GV.an=g.analysis.an;GV.engineName=g.analysis.eng||''}
  if(GV.an.length)classify(); // immer mit der richtigen Farbe neu einordnen
  ls.set('ot-lastsrv',String(id));
  if(g.comments)GV.cm=g.comments;
  if(g.puzzles){P.res=g.puzzles;ls.set('ot-pz-'+GV.id,JSON.stringify(P.res))}
  if(GV.cls.length){const sm=srvSummary();if(JSON.stringify(sm)!=JSON.stringify(g.summary||null))srvSave({summary:sm})} // ältere, falsch eingeordnete Zusammenfassungen berichtigen
  $('glmsg').textContent='';gRender();renderList();window.scrollTo({top:0,behavior:'smooth'});
  log('Partie',`aus der Liste geöffnet (#${id})`);
 }catch(e){if(+ls.get('ot-lastsrv','0')==id)ls.set('ot-lastsrv','');$('glmsg').textContent='Partie konnte nicht geöffnet werden: '+e.message}
}
const pendingEdits=new Map();
function srvSave(part){
 const id=GV.srvId
 if(!id)return
 const edit=pendingEdits.get(id)||{body:{}}
 pendingEdits.set(id,edit)
 Object.assign(edit.body,part)
 clearTimeout(edit.timer)
 edit.timer=setTimeout(async()=>{
  pendingEdits.delete(id)
  try{await api('api/games/'+id,{method:'PUT',body:JSON.stringify(edit.body)})}
  catch(e){log('Speichern','fehlgeschlagen: '+e.message);msg('Speichern auf dem Server fehlgeschlagen – lokal bleibt alles erhalten.','bad')}
 },700)
}
function srvSummary(){const c=countMine();const s={mmate:c.mmate||0,blun:c.blun||0,mist:c.mist||0,inacc:c.inacc||0};
 {const L=puzzleList(),r=P.res||{};s.pz=L.length;s.ok=L.filter(k=>r[k]=='ok').length;s.retry=L.filter(k=>r[k]=='retry').length;s.fail=L.filter(k=>r[k]=='fail').length}
 if(GV.op&&GV.op.dev!==null&&myMove(GV.op.dev))s.book=GV.fens[GV.op.dev].split(' ')[5];
 try{const ph={o:[0,0,0,0],m:[0,0,0,0],e:[0,0,0,0]},acc=[];
  const phase=i=>{if(i<20)return'o';const b=GV.fens[i].split(' ')[0];return(b.match(/[qrbnQRBN]/g)||[]).length<=6?'e':'m'};
  for(let i=0;i<GV.san.length;i++){if(!myMove(i))continue;const p=ph[phase(i)],x=GV.cls[i];p[3]++;
   if(x&&(x.k=='blun'||x.k=='mmate'))p[0]++;else if(x&&x.k=='mist')p[1]++;else if(x&&x.k=='inacc')p[2]++;
   const a=GV.an[i],b=GV.an[i+1];if(a&&b){const d=Math.max(0,pov(a,GV.my)-pov(b,GV.my))*50;acc.push(Math.max(0,Math.min(100,103.1668*Math.exp(-0.04354*d)-3.1669)))}}
  s.ph=ph;if(acc.length)s.acc=Math.round(acc.reduce((x,y)=>x+y,0)/acc.length)}catch(e){stErr(e)}
 return s}
function srvAfterAnalysis(){
 const keys=keyMoves().filter(k=>isErr(k));const thumb=keys.length?GV.fens[keys[0]]:GV.fens[GV.fens.length-1];
 srvSave({analysis:{an:GV.an,eng:GV.engineName},summary:srvSummary(),thumb:thumb.split(' ')[0]});
 setTimeout(()=>loadList(true),1200);
}
function srvShowSource(source){
 if(!L.source||L.source===source)return
 L.source=''
 $('glfilter').querySelectorAll('button').forEach(b=>b.classList.toggle('on',!b.dataset.s))
}
// Nur noch nicht bestätigte Partien puffern, getrennt nach Nextcloud-Konto.
// Wie gespeicherte Partien bleiben sie bei einem Lernfortschritts-Reset erhalten.
const gameWrites=new Map()
function srvPendingUI(){
 const box=$('glpending'),failed=[...gameWrites.values()].filter(x=>x.error)
 box.classList.toggle('hide',!failed.length)
 box.querySelector('span').textContent=failed.length?T('game.unsaved',{n:failed.length})+' '+failed[0].error:''
}
function srvPendingInit(user){
 if(!user)return
 L.pendingPrefix='ot-pgn-pending:'+encodeURIComponent(user)+':'
 try{
  for(const key of Object.keys(localStorage)){
   if(!key.startsWith(L.pendingPrefix))continue
   const data=JSON.parse(localStorage.getItem(key))
   if(data?.pgn&&!gameWrites.has(data.pgn))gameWrites.set(data.pgn,{key,data,error:T('game.noConfirmation')})
  }
 }catch(e){stErr(e)}
 srvPendingUI()
}
function srvStoreGame(data){
 let item=gameWrites.get(data.pgn)
 if(item?.sending)return item.sending
 if(!item){
  item={data,current:GV.fens}
  gameWrites.set(data.pgn,item)
  if(L.pendingPrefix){
   item.key=L.pendingPrefix+(crypto.randomUUID?.()||Date.now()+'-'+Math.random())
   ls.set(item.key,JSON.stringify(data))
  }
 }
 item.sending=(async()=>{
  try{
   const j=await api('api/games',{method:'POST',body:JSON.stringify(item.data)})
   if(!(Number(j.id)>0))throw new Error(T('game.noConfirmation'))
   gameWrites.delete(data.pgn)
   if(item.key)try{localStorage.removeItem(item.key)}catch(e){stErr(e)}
   return j
  }catch(e){
   item.error=e.message||T('game.noConfirmation')
   log('Speichern',item.error)
   if(view==='spiel')msg(T('game.unsaved',{n:gameWrites.size}),'bad')
   return null
  }finally{
   item.sending=null
   srvPendingUI()
  }
 })()
 return item.sending
}
async function srvArchiveTrainer(pgn,color,archive){
 const saved=await srvStoreGame({pgn,source:'trainer',my_color:color})
 if(!saved)return
 archive.saved=saved
 srvShowSource('trainer')
 await loadList(true)
}
async function srvAddCurrent(source,pgn,saved){
 const current=GV.fens
 const j=saved||await srvStoreGame({pgn,source,my_color:GV.myKnown?GV.my:null})
 if(!j)return
 if(current===GV.fens){
  GV.srvId=j.id;ls.set('ot-lastsrv',String(j.id))
  srvShowSource(source)
  // Auch ältere Importe anzeigen, wenn sie außerhalb der ersten Seite liegen.
  try{
   const g=await api('api/games/'+j.id)
   if(current===GV.fens){
    L.current=g
    if(!GV.an.length&&g.analysis?.an?.length===GV.fens.length){GV.an=g.analysis.an;GV.engineName=g.analysis.eng||'';classify();gRender()}
   }
  }catch(e){stErr(e)}
 }
 await loadList(true)
}
async function srvUsage(){try{const j=await api('api/me');$('glogn').textContent=`Claude heute: ${j.claude.used}/${j.claude.limit} Anfragen · ${j.claude.tokens_in} Token rein · ${j.claude.tokens_out} Token raus`}catch(e){stErr(e)}}
async function srvInit(){
 const retry=$('glpending').querySelector('button')
 retry.onclick=async()=>{
  retry.disabled=true
  try{
   for(const {data,error,current} of [...gameWrites.values()]){
    if(!error)continue
    const saved=await srvStoreGame(data)
    if(!saved)continue
    srvShowSource(data.source)
    if(data.source==='pgn'&&current===GV.fens)await srvAddCurrent(data.source,data.pgn,saved)
   }
   await loadList(true)
  }finally{retry.disabled=false}
 }
 $('gld').classList.remove('hide');$('gexpsrv').classList.remove('hide');$('gback').classList.remove('hide')
 /* „Meine Partien“ lebt im Profil: Liste einmal dorthin umziehen, am Analysebrett bleibt nur der Rückweg */
 $('pvlist').appendChild($('gld'));$('glrows').classList.add('tbox')
 if(!$('glempty')){const e=document.createElement('div');e.id='glempty';e.className='gcard glempty hide';$('glrows').after(e)}
 try{const j=await api('api/me');$('gli').value=j.user.lichess||'';$('gcc').value=j.user.chesscom||'';$('gluser').textContent=j.user.name;srvPendingInit(j.user.name);
  L.names={lichess:j.user.lichess||'',chesscom:j.user.chesscom||''};window.__MYNAMES=[j.user.lichess,j.user.chesscom].filter(Boolean)}catch(e){stErr(e)}
 if(PV.on)pvRender()
 // Zuletzt geöffnete Partie vom Server holen (mit Farbe und Ergebnissen), statt nur die lokale Kopie zu zeigen
 {const last=+ls.get('ot-lastsrv','0');if(last){try{await openSrvGame(last)}catch(e){ls.set('ot-lastsrv','')}}}
 $('glsave').onclick=async()=>{const li=$('gli').value.trim(),cc=$('gcc').value.trim();try{await api('api/settings',{method:'PUT',body:JSON.stringify({lichess:li,chesscom:cc})});L.names={lichess:li,chesscom:cc};window.__MYNAMES=[li,cc].filter(Boolean);$('glsetmsg').textContent=stT(['Gespeichert','Saved']);pvRender();setTimeout(()=>{gTab('list');$('pvacct').focus()},600)}catch(e){$('glsetmsg').textContent=e.message}};
 $('pvgo').onclick=()=>{if(!pvHasNames()){gTab('acc');return}pvFetch()};
 $('gback').onclick=pvReturn;
 $('glmore').onclick=()=>{if(L.show<L.rows.length){L.show+=10;renderList()}else{L.show+=10;loadList(false)}};
 $('glfilter').querySelectorAll('button').forEach(b=>b.onclick=()=>{L.source=b.dataset.s;$('glfilter').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x==b));loadList(true)});
 loadList(true);
}

/* ---- Profil → Meine Partien: Konten, Abruf, Analysieren und Rückweg ---- */
function pvHasNames(){return!!(L.names&&(L.names.lichess||L.names.chesscom))}
function srvPvSub(){return L.total?stT(['{n} Partien','{n} games']).replace('{n}',L.total):''}
function srvPvRender(){
 const N=L.names||{},rows=[['lichess','Lichess'],['chesscom','Chess.com']].filter(([k])=>N[k])
 $('pvnames').innerHTML=rows.length?rows.map(([k,n])=>`<span>${n} · ${esc(N[k])}</span>`).join(''):`<p class="hint">${esc(stT(['Trag deinen Namen bei Lichess oder Chess.com ein. Du kannst auch ohne Konto eine PGN importieren.','Enter your Lichess or Chess.com name. You can also import a PGN without an account.']))}</p>`
 const go=$('pvgo');go.classList.remove('hide');$('pvacct').classList.toggle('hide',!rows.length)
 go.disabled=!!L.importing
 go.textContent=L.importing?stT(['Partien werden geholt …','Fetching games …']):rows.length?(L.failed?stT(['Erneut versuchen','Try again']):stT(['Partien holen','Fetch games'])):stT(['Konto hinzufügen','Add account'])
}
function pvStat(ok,title,detail){
 const el=$('pvstat');el.classList.toggle('err',!ok)
 el.innerHTML=`<b>${icon(ok?'check':'warn')}<span>${esc(title)}</span></b>${detail?`<small>${esc(detail)}</small>`:''}`
}
async function pvFetch(){
 if(L.importing)return
 L.importing=true;srvPvRender();pvStat(true,stT(['Partien werden geholt …','Fetching games …']),'')
 try{
  const j=await api('api/import',{method:'POST'})
  const news=Object.entries(j.new||{}),errs=Object.entries(j.errors||{}),total=news.reduce((n,[,v])=>n+(+v||0),0)
  const t=new Date().toLocaleTimeString(LANG||'de',{hour:'2-digit',minute:'2-digit'})
  const detail=news.filter(([,v])=>v).map(([k,v])=>`${v} ${SRC[k]}`).join(', ')
  L.failed=errs.length>0
  if(errs.length&&!news.some(([,v])=>v>=0&&!j.errors[v]))pvStat(false,stT(['Abruf fehlgeschlagen. Deine gespeicherten Partien bleiben verfügbar.','Fetch failed. Your saved games stay available.']),errs.map(([k,v])=>`${SRC[k]}: ${v}`).join(' · '))
  else if(errs.length)pvStat(false,errs.map(([k])=>stT(['{s} nicht erreichbar','{s} not reachable']).replace('{s}',SRC[k])).join(' · '),detail?stT(['{d} neu um {t}','{d} new at {t}']).replace('{d}',detail).replace('{t}',t):'')
  else pvStat(true,total?stT(['Heute um {t} geholt','Fetched today at {t}']).replace('{t}',t):stT(['Heute um {t} geprüft','Checked today at {t}']).replace('{t}',t),total?(total==1?stT(['1 neue Partie','1 new game']):stT(['{n} neue Partien','{n} new games']).replace('{n}',total))+(news.filter(([,v])=>v).length>1?' · '+detail:''):stT(['Keine neuen Partien','No new games']))
  log('Import',$('pvstat').textContent)
  await loadList(true)
 }catch(e){L.failed=true;pvStat(false,stT(['Abruf fehlgeschlagen. Deine gespeicherten Partien bleiben verfügbar.','Fetch failed. Your saved games stay available.']),e.message)}
 L.importing=false;srvPvRender()
}
async function pvAnalyse(id){
 PV.sel=id;PV.y=window.scrollY
 setView('game')
 await openSrvGame(id)
 window.scrollTo(0,0)
}
/* Zurück aus der Analyse: Profil-Unterseite, gleiche Liste, Fokus auf der gewählten Zeile */
function pvReturn(){
 goPartien()
 const id=PV.sel,y=PV.y
 setTimeout(()=>{window.scrollTo(0,y||0);const b=id&&document.querySelector('#glrows [data-an="'+id+'"]');if(b)b.focus({preventScroll:true})},0)
}
function prepFromList(site,name){guard(async()=>{ls.set('ot-usub','gegner');await loadBots();
 const b=SP.bots.find(x=>x.site==site&&x.name.toLowerCase()==name.toLowerCase());
 if(b&&b.status=='ready'){ls.set('ot-gegner','b'+b.id);setView('gegner');return}
 setView('gegner');openPicker('gegner');pkPage(true);
 if(b&&(b.status=='queued'||b.status=='running'))$('bmsg').textContent=`${name} wird gerade gebaut – danach kannst du dich vorbereiten.`;
 setTimeout(()=>{if(!(b&&(b.status=='queued'||b.status=='running'))){SP.site=site;$('bsite').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x.dataset.s==site));$('bname').value=name;
   $('bmsg').textContent=`Tippe auf „Bot erstellen“: Der Trainer lädt die Partien von ${name} (${site=='chesscom'?'Chess.com':'Lichess'}), analysiert sie und baut daraus deinen Gegner zum Vorbereiten.`;$('bgo').focus()}
  $('addopp').scrollIntoView({behavior:'smooth',block:'center'})},250)})}
