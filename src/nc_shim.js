/* ===== Nextcloud-App: Partien prüft und holt der Browser selbst, gespeichert wird in der Nextcloud ===== */
(function(){
 const base=api,archive=pgnArchiveClient(base);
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
   played_at:meta.played_at||dateTs(t),time_control:meta.time_control||t.TimeControl,opening:meta.opening||t.Opening,my_color:meta.my_color||null,summary:meta.summary||null,
   uci:v.h.slice(0,300).map(m=>m.from+m.to+(m.promotion||'')).join(' ')}}
 // Lichess-Analyse (falls die Partie dort analysiert wurde) in unsere Zusammenfassung übersetzen
 function liSummary(g,myc){
  const P=((g.players||{})[myc=='w'?'white':'black'])||{},A=P.analysis;if(!A||!Array.isArray(g.analysis))return null;
  const d=g.division||null,mid=d?(d.middle||1e9):20,end=d?(d.end||1e9):1e9,ph={o:[0,0,0,0],m:[0,0,0,0],e:[0,0,0,0]};
  g.analysis.forEach((x,i)=>{if((i%2==0)!=(myc=='w'))return;const p=ph[i<mid?'o':i<end?'m':'e'];p[3]++;
   const j=String((x&&x.judgment&&x.judgment.name)||'').toLowerCase();if(j=='blunder')p[0]++;else if(j=='mistake')p[1]++;else if(j=='inaccuracy')p[2]++});
  const s={blun:A.blunder||0,mist:A.mistake||0,inacc:A.inaccuracy||0,mmate:0,ph,src:'lichess'};
  if(A.accuracy!=null)s.acc=Math.round(A.accuracy);if(A.acpl!=null)s.acpl=A.acpl;return s}
 async function send(records,skipped,imp){
  const out={new:0,dup:0,upd:0,skipped:skipped||0};
  for(let i=0;i<records.length||i==0;i+=100){
   const part=records.slice(i,i+100),last=i+100>=records.length;
   const j=await base('api/games/bulk',{method:'POST',body:JSON.stringify({records:part,skipped:i==0?out.skipped:0,import:last?imp:null})});
   if(j.new)archive()
   out.new+=j.new;out.dup+=j.dup;out.upd+=j.upd||0;if(i==0)out.skipped=j.skipped;else out.skipped+=j.skipped;
   if(!records.length)break}
  return out}
 // --- Lichess (öffentliche Schnittstelle, direkt aus dem Browser) ---
 async function impLichess(name,since,opt){
  const p=new URLSearchParams({max:(opt&&opt.max)||200,pgnInJson:'true',opening:'true',clocks:'false',evals:'true',accuracy:'true',division:'true'});
  if(opt&&opt.analysed)p.set('analysed','true');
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
   const pw=g.players.white||{},pb=g.players.black||{},ln=name.toLowerCase(),myc=((pw.user||{}).name||'').toLowerCase()==ln?'w':((pb.user||{}).name||'').toLowerCase()==ln?'b':null;
   recs.push(rec('lichess','li:'+g.id,g.pgn,v,{my_color:myc,summary:myc?liSummary(g,myc):null,white:(pw.user||{}).name||'Computer',black:(pb.user||{}).name||'Computer',
    white_elo:String(pw.rating||''),black_elo:String(pb.rating||''),
    result:g.winner=='white'?'1-0':g.winner=='black'?'0-1':['draw','stalemate'].includes(g.status)?'1/2-1/2':'*',
    played_at:Math.floor((g.createdAt||0)/1000),time_control:g.speed,opening:(g.opening||{}).name}));
   newest=Math.max(newest,g.lastMoveAt||g.createdAt||0)}
  if(opt&&opt.resync){const o=await send(recs,skipped,null);return{n:recs.length,withAn:recs.filter(r=>r.summary).length,upd:o.upd||0,new:o.new}}
  return (await send(recs,skipped,newest?{source:'lichess',last_ts:newest}:null)).new}
 // Bereits importierte Lichess-Partien mit ihren Lichess-Analysen ergänzen
 async function ncResync(){const me=await base('api/me');if(!me.user.lichess)throw new Error('Kein Lichess-Name eingetragen.');return impLichess(me.user.lichess,0,{max:300,analysed:true,resync:true})}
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
 // sources: nur diese Anbieter abfragen (Automatik, „Erneut versuchen“ für fehlgeschlagene Quellen)
 async function ncImport(sources){
  const me=await base('api/me'),since=await base('api/imports');
  if(!me.user.lichess&&!me.user.chesscom)throw new Error('Bitte zuerst Lichess- oder Chess.com-Namen eintragen.');
  const res={new:{},errors:{},names:{}};
  for(const [src,fn] of [['lichess',impLichess],['chesscom',impChesscom]]){
   const name=me.user[src];if(!name||(sources&&!sources.includes(src)))continue;res.names[src]=name;
   try{res.new[src]=await fn(name,since[src]||0)}catch(e){res.errors[src]=e.message||String(e)}}
  return res}
 // Dieselbe Zugprüfung wie in der Vorschau, auch bei fehlender Leerzeile,
 // Zeitkommentaren und 0-0 statt O-O. Das originale PGN bleibt erhalten.
 function imported(pgn){
  const parsed=parseGamePgn(pgn)
  if(typeof parsed==='string')return null
  return {h:parsed.g.history({verbose:true}),thumb:parsed.g.fen()}
 }
 // --- PGN-Datei mit vielen Partien ---
 async function ncBulk(txt){
  const parts=splitPgn(txt).slice(0,1000);
  const recs=[];let skipped=0;
  for(const p of parts){const v=imported(p.trim());if(!v||v.h.length<4){skipped++;continue}const t=tags(p);
   recs.push(rec('pgn','h:'+await sha(v.h.map(m=>m.from+m.to+(m.promotion||'')).join(' ')+(t.White||'')+(t.Black||'')+(t.Date||'')),p.trim(),v))}
  return send(recs,skipped,null)}
 // --- eine Partie (eingefügt oder aus dem Trainer) ---
 async function ncAdd(b){
  const pgn=(b.pgn||'').trim();if(!pgn)throw new Error('PGN fehlt');const v=imported(pgn);if(!v)throw new Error('Das PGN enthält keine gültige Partie.');
  const source=['pgn','trainer'].includes(b.source)?b.source:'pgn';
  const saved=await base('api/games',{method:'POST',body:JSON.stringify({record:rec(source,'h:'+await sha(pgn.replace(/\s+/g,' ')),pgn,v,{my_color:b.my_color||null})})})
  archive();return saved}
 /* Externe Partien holt ausschließlich der Browser – nur dann darf „Meine Partien“ automatisch abrufen */
 window.__NCIMP=true;
 api=async function(path,opt){
  const p=String(path).replace(/^\//,''),m=((opt&&opt.method)||'GET').toUpperCase();
  if(p=='api/import'&&m=='POST'){let s=null;try{s=JSON.parse((opt&&opt.body)||'{}').sources||null}catch(e){}return ncImport(s)}
  if(p=='api/import/resync'&&m=='POST')return ncResync();
  if(p=='api/games/bulk'&&m=='POST')return ncBulk(JSON.parse(opt.body).pgn||'');
  if(p=='api/games'&&m=='POST')return ncAdd(JSON.parse(opt.body));
  const data=await base(path,opt)
  if(/^api\/matches(\/|$)/.test(p)&&data&&(m==='POST'||(data.rev!=null&&data.rev!==MT.d?.rev)))archive(data.id||true)
  return data};
})();
