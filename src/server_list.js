/* ===== Server-Modus: Meine Partien (Liste, Import, Speichern) ===== */
const L={offset:0,total:0,source:'',busy:false,rows:[],show:3};
async function api(path,opt){
 let r
 try{r=await fetch(String(path).replace(/^\//,''),Object.assign({credentials:'same-origin',headers:{'Content-Type':'application/json'}},opt||{}))}
 catch(e){throw e.name==='AbortError'?e:new Error(T('sp.offline'))}
 if(r.status==401){location.href='login';throw new Error('nicht angemeldet')}
 const j=await r.json().catch(()=>({}));
 // 1.76.0: Statuscode mitgeben, damit Aufrufer Eingabefehler, Limits und fehlende Einrichtung unterscheiden.
 if(r.status===429)throw Object.assign(new Error(T('limit.wait')),{status:429});
 if(!r.ok)throw Object.assign(new Error(j.detail||j.message||('Fehler '+r.status)),{status:r.status});
 return j;
}
const SRC={lichess:'Lichess',chesscom:'Chess.com',pgn:'PGN',trainer:'Trainer',get duo(){return T('zz.kurz')}};
function rowHTML(g){
 const me=g.my_color,opp=me=='w'?[g.black,g.black_elo]:me=='b'?[g.white,g.white_elo]:null;
 const title=opp?stT(['Gegen {n}','Against {n}']).replace('{n}',(opp[0]||'?')+(opp[1]?' ('+opp[1]+')':'')):`${g.white||stT(['Weiß','White'])} – ${g.black||stT(['Schwarz','Black'])}`;
 let res=g.result||'';if(me&&res){res=res=='1/2-1/2'?stT(['Remis','Draw']):res=='*'?stT(['offen','open']):((res=='1-0')==(me=='w')?stT(['Sieg','Win']):stT(['Niederlage','Loss']))}
 const d=g.played_at?new Date(g.played_at*1000).toLocaleDateString(LANG||'de',{day:'numeric',month:'short',year:'numeric'}):'';
 const meta=[d,SRC[g.source]||g.source,me=='w'?stT(['Weiß','White']):me=='b'?stT(['Schwarz','Black']):'',g.time_control||''].filter(Boolean).join(' · ');
 const s=g.summary;let badge=`<span class="gl-na">${esc(T('pf.offen'))}</span>`;
 if(s){const parts=[['mmate','#'],['blun','??'],['mist','?'],['inacc','?!']].filter(([k])=>s[k]).map(([k,sym])=>`<span class="gl-b" data-ui="background" style="--ui-background:${BADGE[k][1]}">${s[k]} ${sym}</span>`);
  badge=parts.length?parts.join(''):`<span class="gl-ok">${esc(stT(['fehlerfrei','no mistakes']))}</span>`}
 // Nur was noch offen ist, heißt „Jetzt prüfen“ (17c-pruefen.js)
 const offen=g.ready===false&&me&&typeof prfStand==='function',stand=offen?prfStand(g.id):'';if(stand)badge=`<span class="gl-na">${esc(stand)}</span>`
 const sel=GV.loaded&&GV.srvId==g.id;
 return `<div class="trow glrow${sel?' sel':''}" data-id="${g.id}"><div class="tgh"><b>${icon('knight')}<span>${esc(title)}</span></b><small>${esc(meta)}</small><small class="gl-bs">${badge}</small></div>
  ${res?`<span class="gl-res">${esc(res)}</span>`:''}<div class="tgb">${offen?`<button type="button" class="btn tl sm" data-pr="${g.id}" ${stand?'disabled':''}>${esc(T('pf.jetzt'))}</button>`:`<button type="button" class="btn tl sm" data-an="${g.id}">${esc(stT(['Analysieren','Analyse']))}</button>`}<button type="button" class="btn tl sm glopt" aria-label="${esc(stT(['Optionen','Options']))}" data-del="${g.id}">⋯</button></div></div>`;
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
 L.busy=false;renderList();pvEmpty();
}
/* Leere Liste: Hinweis in der Liste, Filter ohne Treffer setzt man mit „Alle anzeigen“ zurück */
function pvEmpty(){
 const e=$('glempty');if(!e)return
 const none=!L.total&&!L.busy
 {const ld=$('pvlead');if(ld)ld.classList.toggle('hide',!none)}
 e.classList.toggle('hide',!none)
 if(!none)return
 e.innerHTML=L.source?`<button type="button" class="btn" id="glall">${esc(stT(['Alle anzeigen','Show all']))}</button>`:`${icon('book')}<b>${esc(stT(['Noch keine Partien','No games yet']))}</b><p class="hint">${esc(stT(['Deine gespeicherten Partien erscheinen hier. Wähle eine für die Analyse aus.','Your saved games appear here. Choose one to analyse.']))}</p>`
 const a=$('glall');if(a)a.onclick=()=>$('glfilter').querySelector('[data-s=""]').click()
}
function renderList(){
 $('glfilter').classList.toggle('hide',!L.total&&!L.source)
 $('glcount').textContent=L.total?stT(['{n} Partien','{n} games']).replace('{n}',L.total):'';$('gempty').classList.toggle('hide',GV.loaded);
 let vis=L.rows.slice(0,L.show);const cur=GV.loaded&&(L.rows.find(g=>g.id==GV.srvId)||(L.current?.id==GV.srvId&&L.current));
 if(cur&&(!L.source||cur.source===L.source)&&!vis.includes(cur))vis=[cur,...vis];
 $('glrows').innerHTML=vis.map(rowHTML).join('');
 $('glmore').classList.toggle('hide',L.show>=L.rows.length&&L.offset>=L.total);
 $('glrows').querySelectorAll('[data-an]').forEach(b=>b.onclick=()=>pvAnalyse(+b.dataset.an));
 $('glrows').querySelectorAll('[data-pr]').forEach(b=>b.onclick=()=>prfJetzt(+b.dataset.pr));
 $('glrows').querySelectorAll('.glopt').forEach(b=>b.onclick=e=>{e.stopPropagation();const row=b.closest('.glrow');
  const old=document.querySelector('.gl-menu');if(old){const same=old.parentNode==row;old.remove();if(same)return}
  if(row.querySelector('.gl-conf'))return;const id=+b.dataset.del,g=L.rows.find(x=>x.id==id)||(L.current?.id==id&&L.current)||{};
  const mn=document.createElement('div');mn.className='gl-menu';
  const om=g.my_color=='w'?[g.black]:g.my_color=='b'?[g.white]:[];
  mn.innerHTML=(row.querySelector('[data-pr]')?`<button type="button" data-a="auf">${esc(T('pf.auf'))}</button>`:'')+(window.__NC&&['1-0','0-1','1/2-1/2'].includes(g.result)?`<button type="button" data-a="review">${esc(T('rn.title'))}</button>`:'')+(g.summary?'<button data-a="re">Neu analysieren</button>':'')+(g.my_color?`<button data-a="col">Ich hatte ${g.my_color=='w'?'Schwarz':'Weiß'}</button>`:'')+(om[0]&&(g.source=='lichess'||g.source=='chesscom')?`<button data-a="prep">${esc(stT(['Gegner vorbereiten','Prepare for opponent']))}</button>`:'')+'<button data-a="del" class="dang">Löschen</button>';
  row.appendChild(mn);mn.onclick=async ev=>{ev.stopPropagation();const a=ev.target.dataset.a;if(!a)return;mn.remove();
   if(a==='auf'){pvAnalyse(id);return}
   if(a==='review'){rnOpen('game-'+id);return}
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
  $('glmsg').textContent='';gRender();renderList();window.scrollTo({top:0,behavior:'smooth'});pbHolen(id);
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
  try{
   await api('api/games/'+id,{method:'PUT',body:JSON.stringify(edit.body)})
   // Nach bestätigter Analyse auch bei offenem Tab den nächsten Tagesplan versorgen.
   const game=TV.data?.games?.find(g=>g.id===id)
   if(game&&edit.body.summary){
    game.summary=edit.body.summary
    if(edit.body.my_color)game.my_color=edit.body.my_color
    delete game.bad
    TV.sk=null
   }
  }
  catch(e){log('Speichern','fehlgeschlagen: '+e.message);msg('Speichern hat nicht geklappt. Auf diesem Gerät bleibt alles erhalten.','bad')}
 },700)
}
// Gleiche Motive und Übungsdaten wie in der serverseitigen Analyse.
function srvMotifs(s){
 if(!GV.myKnown)return
 const mot={hang:0,mate:0,mated:0,other:0},ex=[]
 const checked=[]
 GV.cls.forEach((c,i)=>{
  if(!c||c.unsure||!myMove(i))return
  const a=GV.an[i],b=GV.an[i+1]
  if(![a,b].every(e=>e&&(e.src==='Regel'||e.depth>=10)))return
  if(GV.uci[i])checked.push([GV.fens[i],GV.uci[i]])
  let type
  if(c.k==='mmate')type='mate'
  else if(c.k==='blun'||c.k==='mist'){
   if(isMateFor(b,GV.my==='w'?'b':'w'))type='mated'
   else{
    type=ownHang(GV.fens[i],GV.fens[i+1],b.best)?'hang':'other'
   }
  }else return
  mot[type]++
  if(i>0&&a.best&&a.best===a.pv?.[0]&&a.best!==GV.uci[i]&&ex.length<12)
   ex.push({t:type,ply:i,fen:GV.fens[i-1],pre:GV.uci[i-1],best:a.best,mine:GV.uci[i],...(b.best?{reply:b.best}:{}),line:a.pv.slice(0,12).join(' '),...(a.deep?{ok:1}:{}),loss:Math.round(Math.max(0,c.drop)*50)})
 })
 if(checked.length)Object.assign(s,{src:'app',mot,mot2:lpAnalyse(GV,myMove)})
 if(ex.length)s.ex=ex
 // Für Motive und Anwendung gelten dieselben sicher bewerteten eigenen Züge.
 if(checked.length)try{s.occ=chainCount(checked)}catch(e){stErr(e)}
}
function srvSummary(){const c=countMine();const s={mmate:c.mmate||0,blun:c.blun||0,mist:c.mist||0,inacc:c.inacc||0};
 {const L=puzzleList(),r=P.res||{};s.pz=L.length;s.ok=L.filter(k=>r[k]=='ok').length;s.retry=L.filter(k=>r[k]=='retry').length;s.fail=L.filter(k=>r[k]=='fail').length}
 if(GV.op&&GV.op.dev!==null&&myMove(GV.op.dev))s.book=GV.fens[GV.op.dev].split(' ')[5];
 try{const ph={o:[0,0,0,0],m:[0,0,0,0],e:[0,0,0,0]},acc=[];
  const phase=i=>{if(i<20)return'o';const b=GV.fens[i].split(' ')[0];return(b.match(/[qrbnQRBN]/g)||[]).length<=6?'e':'m'};
  for(let i=0;i<GV.san.length;i++){if(!myMove(i))continue;const p=ph[phase(i)],x=GV.cls[i];p[3]++;
   if(x&&(x.k=='blun'||x.k=='mmate'))p[0]++;else if(x&&x.k=='mist')p[1]++;else if(x&&x.k=='inacc')p[2]++;
   const a=GV.an[i],b=GV.an[i+1];if(a&&b){const d=Math.max(0,pov(a,GV.my)-pov(b,GV.my))*50;acc.push(Math.max(0,Math.min(100,103.1668*Math.exp(-0.04354*d)-3.1669)))}}
  s.ph=ph;srvMotifs(s);if(GV.myKnown)s.why={v:1,e:uwPartie(),...(GV.an[0]?.zw?{l:lbSpeichern(lbPartie())}:{})};if(acc.length)s.acc=Math.round(acc.reduce((x,y)=>x+y,0)/acc.length)}catch(e){stErr(e)}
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
   if(data?.pgn&&!gameWrites.has(data.pgn))gameWrites.set(data.pgn,{key,data,error:T('game.noConfirmation'),netz:true})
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
   if(window.__NC&&item.data.botNotes)await botFinishNotes(j.id,item.data.botNotes)
   gameWrites.delete(data.pgn)
   if(item.key)try{localStorage.removeItem(item.key)}catch(e){stErr(e)}
   return j
  }catch(e){
   item.error=e.message||T('game.noConfirmation')
   item.netz=nrNetz(e)
   if(item.netz)nrWarte()
   log('Speichern',item.error)
   // Nur einmal sagen: Die Versuche danach laufen still im Hintergrund.
   if(view==='spiel'&&!item.gesagt)msg(T('game.unsaved',{n:gameWrites.size}),'bad')
   item.gesagt=true
   return null
  }finally{
   item.sending=null
   srvPendingUI()
  }
 })()
 return item.sending
}
async function srvArchiveTrainer(pgn,color,archive,notes){
 const data={pgn,source:'trainer',my_color:color}
 if(window.__NC&&notes&&Object.keys(notes).length)data.botNotes=notes
 const saved=await srvStoreGame(data)
 if(!saved)return
 archive.saved=saved
 srvShowSource('trainer')
 loadOppResults()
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
// auto: von selbst nur, was am Netz oder am Server lag. Was der Server ablehnt, wartet auf „Erneut speichern“.
async function srvRetry(auto){
 let n=0
 for(const {data,error,netz,current,sending} of [...gameWrites.values()]){
  if(!error||sending||(auto&&!netz))continue
  if(!auto)gameWrites.get(data.pgn).gesagt=false
  const saved=await srvStoreGame(data)
  if(!saved){if(auto)break;continue}
  n++
  srvShowSource(data.source)
  if(data.source==='pgn'&&current===GV.fens)await srvAddCurrent(data.source,data.pgn,saved)
 }
 if(n||!auto)await loadList(true)
}
async function srvInit(){
 const retry=$('glpending').querySelector('button')
 retry.onclick=async()=>{
  retry.disabled=true
  try{
   await srvRetry(false)
  }finally{retry.disabled=false}
 }
 $('gld').classList.remove('hide');$('gexpsrv').classList.remove('hide')
 /* „Meine Partien“ lebt im Profil: Liste einmal dorthin umziehen, am Analysebrett bleibt nur der Rückweg */
 $('pvlist').appendChild($('gld'));$('glrows').classList.add('tbox')
 if(!$('glempty')){const e=document.createElement('div');e.id='glempty';e.className='gcard glempty hide';$('glrows').after(e)}
 try{const j=await api('api/me');$('gli').value=j.user.lichess||'';$('gcc').value=j.user.chesscom||'';$('gluser').textContent=j.user.name;srvPendingInit(j.user.name);
  L.names={lichess:j.user.lichess||'',chesscom:j.user.chesscom||''};window.__MYNAMES=[j.user.lichess,j.user.chesscom].filter(Boolean)}catch(e){stErr(e)}
 try{const st=await api('/api/state');impMerge(st&&st.imp)}catch(e){stErr(e)}
 // Ab hier geht es um Partien. Ihre Seiten gehören zum zweiten Teil des Programms (app/00-nachladen.js).
 await mehr()
 if(PV.on)pvRender()
 setTimeout(pvAuto,1500)
 // Zuletzt geöffnete Partie vom Server holen (mit Farbe und Ergebnissen), statt nur die lokale Kopie zu zeigen
 {const last=+ls.get('ot-lastsrv','0');if(last){try{await openSrvGame(last)}catch(e){ls.set('ot-lastsrv','')}}}
 $('glsave').onclick=async()=>{const cc=$('gcc').value.trim();try{await accSave({chesscom:cc})
   /* Automatik je Konto: ausdrücklich ein- oder ausschalten. Beim Einschalten einmal sofort abrufen. */
   const x=impGet(),fresh=[]
   for(const [k,box] of [['lichess','gliauto'],['chesscom','gccauto']]){const o=impSrc(x,k),on=!!(L.names[k]&&$(box).checked);if(on&&!o.auto){o.try=0;fresh.push(k)}if(o.auto!==on){o.auto=on;o.set=Date.now()}}
   impPut(x)
   $('glsetmsg').textContent=stT(['Gespeichert','Saved']);pvRender();setTimeout(()=>{gTab('list');$('pvacct').focus();if(fresh.length&&window.__NCIMP)pvFetch(fresh,true)},600)}catch(e){$('glsetmsg').textContent=e.message}};
 $('pvgo').onclick=()=>{if(!pvHasNames()){gTab('acc');return}const r=$('pvgo').dataset.retry;pvFetch(r?r.split(','):null)};
 $('pvacct').addEventListener('click',()=>{const x=impGet();$('gliauto').checked=!!impSrc(x,'lichess').auto;$('gccauto').checked=!!impSrc(x,'chesscom').auto})
 $('glmore').onclick=()=>{if(L.show<L.rows.length){L.show+=10;renderList()}else{L.show+=10;loadList(false)}};
 $('glfilter').querySelectorAll('button').forEach(b=>b.onclick=()=>{L.source=b.dataset.s;$('glfilter').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x==b));loadList(true)});
 loadList(true);
}

/* ---- Profil → Meine Partien: Konten, Abruf, Analysieren und Rückweg ---- */
/* Abrufstatus je Anbieter (ot-imp, geräteübergreifend als state „imp“):
   {lichess:{name,auto,set,try,ok,n,err}, chesscom:{…}}. try = letzter Versuch, ok = letzter Erfolg (auch ohne neue Partie).
   Automatik nur nach Aktivierung, nur im Browser (window.__NCIMP), frühestens 12 Stunden nach dem letzten Versuch. */
const IMP_SRC=['lichess','chesscom'],IMP_GAP=12*3600e3,IMP_LOCK=120e3;
function impGet(){try{return JSON.parse(ls.get('ot-imp','{}'))||{}}catch(e){return{}}}
function impPut(x){ls.set('ot-imp',JSON.stringify(x));if(window.__SERVER&&typeof api=='function')api('/api/state',{method:'PUT',body:JSON.stringify({k:'imp',v:x})}).catch(()=>{})}
/* Kontoname geändert: alter Status gilt nicht für den neuen Namen */
function impSrc(x,src){const name=(L.names||{})[src]||'';let o=x[src];if(!o||o.name!==name)o=x[src]={name,auto:!!(o&&o.name===name&&o.auto)};return o}
function impMerge(server){
 const x=impGet();let ch=false
 for(const k of IMP_SRC){const a=x[k],b=server&&server[k];if(!b)continue
  const t=o=>Math.max(o.set||0,o.try||0);if(!a||t(b)>t(a)){x[k]=b;ch=true}}
 if(ch)ls.set('ot-imp',JSON.stringify(x))
 return x
}
function impDue(now){
 now=now||Date.now();const x=impGet()
 return IMP_SRC.filter(k=>{const n=(L.names||{})[k];const o=x[k];return n&&o&&o.name===n&&o.auto&&now-(o.try||0)>=IMP_GAP})
}
function impAutoOn(){const x=impGet();return IMP_SRC.some(k=>(L.names||{})[k]&&x[k]&&x[k].name===(L.names||{})[k]&&x[k].auto)}
/* Zeitpunkt als „heute um 09:14“, „gestern um 19:42“ oder „am 3. Dez. um 08:00“ */
function impWhen(ts){
 const d=new Date(ts),t=d.toLocaleTimeString(LANG||'de',{hour:'2-digit',minute:'2-digit'}),day=x=>new Date(x).toDateString()
 const y=new Date();y.setDate(y.getDate()-1)
 const w=day(ts)===day(Date.now())?stT(['heute um {t}','today at {t}']):day(ts)===day(y)?stT(['gestern um {t}','yesterday at {t}']):stT(['am {d} um {t}','on {d} at {t}']).replace('{d}',d.toLocaleDateString(LANG||'de',{day:'numeric',month:'short'}))
 return w.replace('{t}',t)
}
const impCap=s=>s.charAt(0).toUpperCase()+s.slice(1)
function pvHasNames(){return!!(L.names&&(L.names.lichess||L.names.chesscom))}
function impLast(){const x=impGet();return IMP_SRC.map(k=>(L.names||{})[k]&&x[k]&&x[k].name===L.names[k]?x[k]:null).filter(Boolean)}
function srvPvSub(){
 const n=L.total?stT(['{n} Partien','{n} games']).replace('{n}',L.total):'',ok=Math.max(0,...impLast().map(o=>o.ok||0))
 return[n,ok?stT(['{w} geholt','fetched {w}']).replace('{w}',impWhen(ok)):''].filter(Boolean).join(' · ')
}
/* Status je Anbieter: gemeinsam, wenn alle gleich ausgingen, sonst getrennt */
function pvStatus(){
 const el=$('pvstat'),x=impGet(),N=L.names||{},rows=IMP_SRC.filter(k=>N[k]&&x[k]&&x[k].name===N[k]&&(x[k].try||x[k].ok)).map(k=>[k,x[k]])
 if(L.importing){el.classList.remove('err');el.innerHTML=`<b>${icon('download')}<span>${esc(stT(['Partien werden geholt …','Fetching games …']))} ${esc(L.importing.map(k=>SRC[k]).join(', '))}</span></b><small>${esc(stT(['Deine gespeicherten Partien bleiben nutzbar.','Your saved games stay usable.']))}</small>`;return}
 if(!rows.length){el.innerHTML='';return}
 const bad=rows.filter(([,o])=>o.err),good=rows.filter(([,o])=>!o.err&&o.ok)
 const news=good.reduce((n,[,o])=>n+(o.n||0),0),latest=Math.max(0,...good.map(([,o])=>o.ok))
 const detail=good.filter(([,o])=>o.n).map(([k,o])=>`${o.n} ${SRC[k]}`).join(', ')
 let title,sub
 if(bad.length){
  title=bad.length===rows.length?stT(['Abruf fehlgeschlagen. Deine gespeicherten Partien bleiben verfügbar.','Fetch failed. Your saved games stay available.']):bad.map(([k])=>stT(['{s} nicht erreichbar','{s} not reachable']).replace('{s}',SRC[k])).join(' · ')
  sub=good.length?good.map(([k,o])=>`${SRC[k]} · ${o.n?stT(['{n} neu {w}','{n} new {w}']).replace('{n}',o.n):stT(['geprüft {w}','checked {w}'])}`.replace('{w}',impWhen(o.ok))).join(' · '):bad.map(([k,o])=>`${SRC[k]}: ${o.err}`).join(' · ')
 }else{
  title=impCap((news?stT(['{w} geholt','fetched {w}']):stT(['{w} geprüft','checked {w}'])).replace('{w}',impWhen(latest)))
  sub=news?(news==1?stT(['1 neue Partie','1 new game']):stT(['{n} neue Partien','{n} new games']).replace('{n}',news))+(good.filter(([,o])=>o.n).length>1?' · '+detail:''):stT(['Keine neuen Partien','No new games'])
 }
 el.classList.toggle('err',!!bad.length)
 el.innerHTML=`<b>${icon(bad.length?'warn':'check')}<span>${esc(title)}</span></b><small>${esc(sub)}</small>`
}
function srvPvRender(){
 const N=L.names||{},rows=[['lichess','Lichess'],['chesscom','Chess.com']].filter(([k])=>N[k]),x=impGet()
 const failed=IMP_SRC.filter(k=>N[k]&&x[k]&&x[k].name===N[k]&&x[k].err)
 $('pvnames').innerHTML=rows.length?rows.map(([k,n])=>`<span>${n} · ${esc(N[k])}</span>`).join(''):`<p class="hint">${esc(stT(['Verbinde dein Spielkonto oder öffne eine PGN-Datei ohne Konto.','Connect your game account or open a PGN file without an account.']))}</p>`
 $('pvauto').textContent=rows.length&&impAutoOn()?stT(['Automatischer Abruf aktiv','Automatic fetch on']):''
 const go=$('pvgo');go.classList.remove('hide');$('pvacct').classList.toggle('hide',!rows.length)
 go.disabled=!!L.importing
 go.textContent=L.importing?stT(['Partien werden geholt …','Fetching games …']):rows.length?(failed.length?stT(['Erneut versuchen','Try again']):stT(['Partien holen','Fetch games'])):stT(['Konto hinzufügen','Add account'])
 go.dataset.retry=failed.join(',')
 pvStatus()
}
/* Ein Abruf für die gewählten Anbieter. Parallele Tabs verhindert eine kurze Sperre in ot-implock. */
async function pvFetch(sources,auto){
 if(L.importing)return
 const N=L.names||{};sources=(sources||IMP_SRC).filter(k=>N[k]);if(!sources.length)return
 if(auto&&(!navigator.onLine||document.visibilityState!=='visible'))return
 const lock=+ls.get('ot-implock','0');if(lock&&Date.now()-lock<IMP_LOCK)return
 ls.set('ot-implock',String(Date.now()))
 const names=Object.fromEntries(sources.map(k=>[k,N[k]])),t0=Date.now()
 L.importing=sources;srvPvRender()
 let j=null,fail=''
 try{j=await api('api/import',{method:'POST',body:JSON.stringify({sources})})}catch(e){fail=e.message||String(e)}
 const x=impGet()
 for(const k of sources){
  if((L.names||{})[k]!==names[k])continue // Konto wurde inzwischen geändert: Antwort verwerfen
  const o=impSrc(x,k);o.try=t0
  const err=fail||(j&&j.errors&&j.errors[k])
  if(err)o.err=String(err)
  else{o.err='';o.ok=Date.now();o.n=+((j&&j.new&&j.new[k])||0)}
 }
 impPut(x)
 ls.set('ot-implock','')
 L.importing=false
 log('Import',sources.map(k=>SRC[k]+': '+(!x[k]?'verworfen':x[k].err||(x[k].n+' neu'))).join(' · '))
 await loadList(true)
 srvPvRender()
}
/* Beim Öffnen: fällige Konten still im Hintergrund holen. Kein Dialog, keine Navigation, Brett bleibt frei. */
function pvAuto(){
 if(!window.__NCIMP)return
 const due=impDue();if(!due.length)return
 if(document.visibilityState!=='visible'){document.addEventListener('visibilitychange',function v(){if(document.visibilityState==='visible'){document.removeEventListener('visibilitychange',v);pvAuto()}});return}
 pvFetch(due,true)
}
async function pvAnalyse(id){
 PV.sel=id;PV.y=window.scrollY;PV.back=null
 setView('game')
 PV.open=true;trainingBar('game')
 await openSrvGame(id)
 window.scrollTo(0,0)
}
/* Eine Partie, die als Karte in einem Profil liegt, führt dorthin zurück. */
function pvBackTo(f){
 PV.back=f
 if(view==='game')trainingBar('game')
}
/* Zurück aus der Analyse: Profil-Unterseite, gleiche Liste, Fokus auf der gewählten Zeile */
function pvReturn(){
 if(PV.back){const f=PV.back;PV.back=null;f();return}
 goPartien()
 const id=PV.sel,y=PV.y
 setTimeout(()=>{window.scrollTo(0,y||0);const b=id&&document.querySelector('#glrows [data-an="'+id+'"],#glrows [data-pr="'+id+'"]');if(b)b.focus({preventScroll:true})},0)
}
function prepFromList(site,name){guard(async()=>{ls.set('ot-usub','gegner');await loadBots();
 const b=SP.bots.find(x=>x.site==site&&x.name.toLowerCase()==name.toLowerCase());
 if(b&&b.status=='ready'){ls.set('ot-gegner','b'+b.id);setView('gegner');return}
 setView('gegner');openPicker('gegner');pkPage(true);
 if(b&&(b.status=='queued'||b.status=='running'))$('bmsg').textContent=`${name} wird gerade gebaut – danach kannst du dich vorbereiten.`;
 setTimeout(()=>{if(!(b&&(b.status=='queued'||b.status=='running'))){playerKnown(site,name);
   $('bmsg').textContent=T('find.known',{n:name});$('bfound').querySelector('[data-find]')?.focus()}
  $('addopp').scrollIntoView({behavior:'smooth',block:'center'})},250)})}
