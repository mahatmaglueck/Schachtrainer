/* ===== Nextcloud-App: Partien prüft und holt der Browser selbst, gespeichert wird in der Nextcloud ===== */
(function(){
 const base=api;
 async function sha(s){
  try{const b=await crypto.subtle.digest('SHA-1',new TextEncoder().encode(s));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('').slice(0,20)}
  catch(e){let h=0x811c9dc5;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return 'f'+h.toString(16)}}
 function tags(pgn){const t={};pgn.replace(/\[(\w+)\s+"([^"]*)"\]/g,(m,k,v)=>{t[k]=v});return t}
 function dateTs(t){const d=(t.UTCDate||t.Date||'').replace(/\./g,'-').slice(0,10);const x=Date.parse(d+(t.UTCTime?'T'+t.UTCTime+'Z':'T12:00:00Z'));return isNaN(x)?Math.floor(Date.now()/1000):Math.floor(x/1000)}
 // Regelkonform? Dann Datensatz mit Endstellung (für das Vorschaubild)
 function check(pgn){const c=new Chess();if(!c.load_pgn(pgn,{sloppy:true}))return null;const h=c.history({verbose:true});if(!h.length)return null;return {c,h,thumb:c.fen()}}
 function rec(source,ext,pgn,v,meta){const t=tags(pgn);meta=meta||{};
  return {source,ext_id:ext,pgn,thumb:v.thumb,white:meta.white||t.White,black:meta.black||t.Black,
   white_elo:meta.white_elo||t.WhiteElo,black_elo:meta.black_elo||t.BlackElo,result:meta.result||t.Result,
   played_at:meta.played_at||dateTs(t),time_control:meta.time_control||t.TimeControl,opening:meta.opening||t.Opening,my_color:meta.my_color||null}}
 async function send(records,skipped,imp){
  const out={new:0,dup:0,skipped:skipped||0};
  for(let i=0;i<records.length||i==0;i+=100){
   const part=records.slice(i,i+100),last=i+100>=records.length;
   const j=await base('api/games/bulk',{method:'POST',body:JSON.stringify({records:part,skipped:i==0?out.skipped:0,import:last?imp:null})});
   out.new+=j.new;out.dup+=j.dup;if(i==0)out.skipped=j.skipped;else out.skipped+=j.skipped;
   if(!records.length)break}
  return out}
 // --- Lichess (öffentliche Schnittstelle, direkt aus dem Browser) ---
 async function impLichess(name,since){
  const p=new URLSearchParams({max:200,pgnInJson:'true',opening:'true',clocks:'false',evals:'false'});
  if(since){p.set('since',since+1);p.set('sort','dateAsc')}
  const r=await fetch(`https://lichess.org/api/games/user/${encodeURIComponent(name)}?${p}`,{headers:{Accept:'application/x-ndjson'}});
  if(r.status==404)throw new Error(`Lichess-Benutzer „${name}“ nicht gefunden`);
  if(r.status==429)throw new Error('Lichess bittet um eine Pause – in einer Minute nochmal versuchen');
  if(!r.ok)throw new Error('Lichess: Fehler '+r.status);
  const recs=[];let skipped=0,newest=since;
  for(const line of (await r.text()).split('\n')){
   if(!line.trim())continue;let g;try{g=JSON.parse(line)}catch(e){continue}
   if(!['standard','fromPosition'].includes(g.variant||'standard')||!g.pgn)continue;
   const v=check(g.pgn);if(!v){skipped++;continue}
   const pw=g.players.white||{},pb=g.players.black||{};
   recs.push(rec('lichess','li:'+g.id,g.pgn,v,{white:(pw.user||{}).name||'Computer',black:(pb.user||{}).name||'Computer',
    white_elo:String(pw.rating||''),black_elo:String(pb.rating||''),
    result:g.winner=='white'?'1-0':g.winner=='black'?'0-1':['draw','stalemate'].includes(g.status)?'1/2-1/2':'*',
    played_at:Math.floor((g.createdAt||0)/1000),time_control:g.speed,opening:(g.opening||{}).name}));
   newest=Math.max(newest,g.lastMoveAt||g.createdAt||0)}
  return (await send(recs,skipped,newest?{source:'lichess',last_ts:newest}:null)).new}
 // --- Chess.com (monatliche Archive) ---
 async function impChesscom(name,since){
  const r=await fetch(`https://api.chess.com/pub/player/${encodeURIComponent(name.toLowerCase())}/games/archives`);
  if(r.status==404)throw new Error(`Chess.com-Benutzer „${name}“ nicht gefunden`);
  if(!r.ok)throw new Error('Chess.com: Fehler '+r.status);
  const months=((await r.json()).archives||[]).reverse();
  const recs=[];let skipped=0,newest=since,seen=0;const sd=since?new Date(since*1000):null;
  for(const url of months){
   if(sd){const [y,m]=url.replace(/\/$/,'').split('/').slice(-2).map(Number);if(y<sd.getUTCFullYear()||(y==sd.getUTCFullYear()&&m<sd.getUTCMonth()+1))break}
   const mr=await fetch(url);if(!mr.ok)throw new Error('Chess.com: Fehler '+mr.status);
   const games=((await mr.json()).games||[]).sort((a,b)=>(b.end_time||0)-(a.end_time||0));
   for(const g of games){
    if((g.rules||'chess')!='chess'||!g.pgn)continue;if(since&&(g.end_time||0)<=since)continue;
    const v=check(g.pgn);if(!v){skipped++;continue}
    const w=g.white||{},b=g.black||{},mo=g.pgn.match(/\[ECOUrl "[^"]*\/openings\/([^"]+)"\]/);
    recs.push(rec('chesscom','cc:'+(g.url||g.uuid||''),g.pgn,v,{white:w.username,black:b.username,white_elo:String(w.rating||''),black_elo:String(b.rating||''),
     result:w.result=='win'?'1-0':b.result=='win'?'0-1':'1/2-1/2',played_at:g.end_time,time_control:g.time_class,opening:mo?mo[1].replace(/-/g,' '):null}));
    seen++;newest=Math.max(newest,g.end_time||0)}
   if(!since&&seen>=200)break}
  return (await send(recs,skipped,newest?{source:'chesscom',last_ts:newest}:null)).new}
 async function ncImport(){
  const me=await base('api/me'),since=await base('api/imports');
  if(!me.user.lichess&&!me.user.chesscom)throw new Error('Bitte zuerst Lichess- oder Chess.com-Namen eintragen.');
  const res={new:{},errors:{}};
  for(const [src,fn] of [['lichess',impLichess],['chesscom',impChesscom]]){
   const name=me.user[src];if(!name)continue;
   try{res.new[src]=await fn(name,since[src]||0)}catch(e){res.errors[src]=e.message||String(e)}}
  return res}
 // --- PGN-Datei mit vielen Partien ---
 async function ncBulk(txt){
  const parts=txt.replace(/\r/g,'').split(/\n(?=\s*\[Event\s)/).filter(s=>s.trim()).slice(0,1000);
  const recs=[];let skipped=0;
  for(const p of parts){const v=check(p.trim());if(!v||v.h.length<4){skipped++;continue}const t=tags(p);
   recs.push(rec('pgn','h:'+await sha(v.h.map(m=>m.from+m.to+(m.promotion||'')).join(' ')+(t.White||'')+(t.Black||'')+(t.Date||'')),p.trim(),v))}
  return send(recs,skipped,null)}
 // --- eine Partie (eingefügt oder aus dem Trainer) ---
 async function ncAdd(b){
  const pgn=(b.pgn||'').trim();if(!pgn)throw new Error('PGN fehlt');const v=check(pgn);if(!v)throw new Error('Das PGN enthält keine gültige Partie.');
  const source=['pgn','trainer'].includes(b.source)?b.source:'pgn';
  return base('api/games',{method:'POST',body:JSON.stringify({record:rec(source,'h:'+await sha(pgn.replace(/\s+/g,' ')),pgn,v,{my_color:b.my_color||null})})})}
 api=async function(path,opt){
  const p=String(path).replace(/^\//,''),m=((opt&&opt.method)||'GET').toUpperCase();
  if(p=='api/import'&&m=='POST')return ncImport();
  if(p=='api/games/bulk'&&m=='POST')return ncBulk(JSON.parse(opt.body).pgn||'');
  if(p=='api/games'&&m=='POST')return ncAdd(JSON.parse(opt.body));
  return base(path,opt)};
})();
