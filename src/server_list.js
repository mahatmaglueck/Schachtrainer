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
 const title=opp?`gegen ${esc(opp[0]||'?')}${opp[1]?' ('+esc(opp[1])+')':''}`:`${esc(g.white||'Weiß')} – ${esc(g.black||'Schwarz')}`;
 let res=g.result||'';if(me&&res){res=res=='1/2-1/2'?'Remis':((res=='1-0')==(me=='w')?'Sieg':(res=='*'?'offen':'Niederlage'))}
 const d=g.played_at?new Date(g.played_at*1000).toLocaleDateString('de-DE'):'';
 const s=g.summary;let badge='<span class="gl-na">noch nicht analysiert</span>';
 if(s){const parts=[['mmate','#'],['blun','??'],['mist','?'],['inacc','?!']].filter(([k])=>s[k]).map(([k,sym])=>`<span class="gl-b" data-ui="background" style="--ui-background:${CL[k][1]}">${s[k]} ${sym}</span>`);
  if(s.book)parts.push(`<span class="gl-b" data-ui="info">Theorie Zug ${esc(String(s.book))}</span>`);
  badge=parts.length?parts.join(''):'<span class="gl-ok">fehlerfrei</span>'}
 const sel=GV.loaded&&GV.srvId==g.id,mode=sel&&typeof Z!='undefined'&&Z.open?(Z.mode=='puzzle'?' · Fehler-Puzzle':Z.mode=='analysis'?' · Fehleranalyse':''):'';
 return `<div class="gl-row${sel?' sel':''}" data-id="${g.id}"><div class="mbw">${miniBoard(g.thumb,me=='b')}${chkOverlay(g.summary)}</div><div class="gl-tx">${sel?`<span class="gl-cur">Ausgewählt${mode}</span>`:''}<div class="gl-t">${title}</div>
  <div class="gl-s"><span class="gl-res ${res=='Sieg'?'win':res=='Niederlage'?'loss':''}">${esc(res)}</span> · ${esc(g.opening||'Eröffnung unbekannt')}</div>
  <div class="gl-s">${esc(d)} · ${esc(SRC[g.source]||g.source)}${g.time_control?' · '+esc(g.time_control):''}</div>
  <div class="gl-bs">${badge}</div>${opp&&opp[0]&&(g.source=="lichess"||g.source=="chesscom")?`<button class="gl-prep" data-pname="${esc(opp[0])}" data-psite="${g.source}">Gegner vorbereiten</button>`:""}</div><button class="gl-del" aria-label="Optionen" data-del="${g.id}">⋯</button></div>`;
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
  $('glmsg').textContent=L.total?'':'Noch keine Partien gespeichert. Über ⋯ → „Partien importieren“ holst du deine Lichess- und Chess.com-Partien oder lädst PGN-Dateien.'}
 catch(e){if(request!==L.request)return;$('glmsg').textContent='Liste nicht verfügbar: '+e.message+' – Analyse per PGN funktioniert trotzdem.'}
 L.busy=false;renderList();
}
function renderList(){
 $('glcount').textContent=L.total?`(${L.total})`:'';$('gempty').classList.toggle('hide',GV.loaded);
 let vis=L.rows.slice(0,L.show);const cur=GV.loaded&&(L.rows.find(g=>g.id==GV.srvId)||(L.current?.id==GV.srvId&&L.current));
 if(cur&&(!L.source||cur.source===L.source)&&!vis.includes(cur))vis=[cur,...vis];
 $('glrows').innerHTML=vis.map(rowHTML).join('');
 $('glmore').classList.toggle('hide',L.show>=L.rows.length&&L.offset>=L.total);
 $('glrows').querySelectorAll('.gl-prep').forEach(b=>b.onclick=e=>{e.stopPropagation();prepFromList(b.dataset.psite,b.dataset.pname)});
 $('glrows').querySelectorAll('.gl-row').forEach(r=>r.onclick=e=>{if(e.target.closest('.gl-del')||e.target.closest('.gl-conf'))return;openSrvGame(+r.dataset.id)});
 $('glrows').querySelectorAll('.gl-del').forEach(b=>b.onclick=e=>{e.stopPropagation();const row=b.closest('.gl-row');
  const old=document.querySelector('.gl-menu');if(old){const same=old.parentNode==row;old.remove();if(same)return}
  if(row.querySelector('.gl-conf'))return;const id=+b.dataset.del,g=L.rows.find(x=>x.id==id)||(L.current?.id==id&&L.current)||{};
  const mn=document.createElement('div');mn.className='gl-menu';
  mn.innerHTML=(g.summary?'<button data-a="re">Neu analysieren</button>':'')+(g.my_color?`<button data-a="col">Ich hatte ${g.my_color=='w'?'Schwarz':'Weiß'}</button>`:'')+'<button data-a="del" class="dang">Löschen</button>';
  row.appendChild(mn);mn.onclick=async ev=>{ev.stopPropagation();const a=ev.target.dataset.a;if(!a)return;mn.remove();
   if(a=='re'||a=='col'){if(GV.srvId!=id||!GV.loaded)await openSrvGame(id);if(GV.srvId!=id)return;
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
 $('gld').classList.remove('hide');$('gsrvimp').classList.remove('hide');$('gexpsrv').classList.remove('hide');
 try{const j=await api('api/me');$('gli').value=j.user.lichess||'';$('gcc').value=j.user.chesscom||'';$('gluser').textContent=j.user.name;srvPendingInit(j.user.name);
  window.__MYNAMES=[j.user.lichess,j.user.chesscom].filter(Boolean);
  if(!j.user.lichess&&!j.user.chesscom)$('glset').classList.remove('hide')}catch(e){stErr(e)}
 // Zuletzt geöffnete Partie vom Server holen (mit Farbe und Ergebnissen), statt nur die lokale Kopie zu zeigen
 {const last=+ls.get('ot-lastsrv','0');if(last){try{await openSrvGame(last)}catch(e){ls.set('ot-lastsrv','')}}}
 $('glsettings').onclick=()=>$('glset').classList.toggle('hide');
 $('glsave').onclick=async()=>{try{await api('api/settings',{method:'PUT',body:JSON.stringify({lichess:$('gli').value.trim(),chesscom:$('gcc').value.trim()})});$('glsetmsg').textContent='Gespeichert ✓';setTimeout(()=>$('glset').classList.add('hide'),900)}catch(e){$('glsetmsg').textContent=e.message}};
 $('glimport').onclick=async()=>{if(L.importing)return;L.importing=true;$('glimport').textContent='Importiere …';$('glmsg').textContent='Hole Partien von Lichess und Chess.com …';
  try{const j=await api('api/import',{method:'POST'});const parts=Object.entries(j.new).map(([k,v])=>`${SRC[k]}: ${v} neu`);const errs=Object.entries(j.errors).map(([k,v])=>`${SRC[k]}: ${v}`);
   $('glmsg').textContent=[parts.join(' · '),errs.join(' · ')].filter(Boolean).join(' – ')||'Keine neuen Partien.';log('Import',$('glmsg').textContent);await loadList(true);gTab('list');if(errs.length)$('glmsg').textContent=errs.join(' · ')}
  catch(e){$('glmsg').textContent='Import fehlgeschlagen: '+e.message}
  L.importing=false;$('glimport').textContent='Partien holen'};
 $('glmore').onclick=()=>{if(L.show<L.rows.length){L.show+=10;renderList()}else{L.show+=10;loadList(false)}};
 $('glfilter').querySelectorAll('button').forEach(b=>b.onclick=()=>{L.source=b.dataset.s;$('glfilter').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x==b));loadList(true)});
 loadList(true);
}

function prepFromList(site,name){guard(async()=>{ls.set('ot-usub','gegner');await loadBots();
 const b=SP.bots.find(x=>x.site==site&&x.name.toLowerCase()==name.toLowerCase());
 if(b&&b.status=='ready'){ls.set('ot-gegner','b'+b.id);setView('gegner');return}
 setView('gegner');openPicker('gegner');pkPage(true);
 if(b&&(b.status=='queued'||b.status=='running'))$('bmsg').textContent=`${name} wird gerade gebaut – danach kannst du dich vorbereiten.`;
 setTimeout(()=>{if(!(b&&(b.status=='queued'||b.status=='running'))){SP.site=site;$('bsite').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x.dataset.s==site));$('bname').value=name;
   $('bmsg').textContent=`Tippe auf „Bot erstellen“: Der Trainer lädt die Partien von ${name} (${site=='chesscom'?'Chess.com':'Lichess'}), analysiert sie und baut daraus deinen Gegner zum Vorbereiten.`;$('bgo').focus()}
  $('addopp').scrollIntoView({behavior:'smooth',block:'center'})},250)})}
