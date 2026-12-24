/* SPDX-License-Identifier: AGPL-3.0-or-later */
/* Shared learning rules. No DOM, storage or engine calls. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.ST_LEARNING=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 const DAY=86400000,INTERVALS=[0,1,3,7,14,30];
 const profiles={gustav:{guided:true,puzzles:2},erna:{guided:true,puzzles:3},theo:{guided:false,puzzles:5},fridolin:{guided:false,puzzles:6},irina:{guided:false,puzzles:8}};
 const day=t=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
 function ownCount(line,side){return Math.ceil((line.san.length-(side==='b'?1:0))/2)}
 function sections(line,side){const n=ownCount(line,side),a=[];for(let i=Math.min(3,n);i<n;i+=2)a.push(i);if(n&&!a.includes(n))a.push(n);return a}
 function limit(line,side,count){return Math.min(line.san.length,count*2-(side==='b'?0:1))}
 const key=(side,count)=>side+':'+count;
 function segment(e,side,count){return(e&&e.learning&&e.learning[key(side,count)])||null}
 function state(e,line,side,count){
  const s=segment(e,side,count);if(s)return s;
  // Old full-line drills remain credited as guided practice, never as proven recall without hints.
  return e&&!e.learning&&e.n>0?{seen:true,guided:true,days:[],box:0,due:0,attempts:[]}:{};
 }
 function record(old,line,side,count,stage,result,now,id){
  const e=JSON.parse(JSON.stringify(old||{}));
  if(e.n>0&&!e.learning){e.learning={};sections(line,side).forEach(n=>{e.learning[key(side,n)]={seen:true,guided:true,days:[],box:0,due:0,attempts:[]}})}
  const s=JSON.parse(JSON.stringify(state(e,line,side,count)));
  const clean=!result.errors&&!result.hints,passed=stage!=='recall'||clean;
  const attempt={id:id||String(now)+'-'+Math.random().toString(36).slice(2),t:now,day:day(now),stage,errors:result.errors||0,hints:result.hints||0,passed};
  if(result.mistakes)attempt.mistakes=Object.assign({},result.mistakes);
  s.seen=true;s.guided=!!s.guided||stage!=='see';s.days=s.days||[];
  if(stage==='recall'&&passed){const fresh=!s.days.includes(attempt.day);if(fresh)s.days.push(attempt.day);s.days=s.days.sort().slice(-12);if(fresh||!s.box){s.box=Math.min(5,(s.box||0)+1);const due=new Date(now);due.setDate(due.getDate()+INTERVALS[s.box]);due.setHours(0,0,0,0);s.due=due.getTime()}}
  else if(stage==='recall'){s.box=0;s.due=now}
  s.last=now;s.attempts=[...(s.attempts||[]),attempt].slice(-20);
  e.learning=e.learning||{};e.learning[key(side,count)]=s;e.updated=now;e.n=(e.n||0)+1;
  // Keep old fields only as history of FULL drills. A short section must never mark the whole line clean.
  if(count===ownCount(line,side)&&stage!=='see'){if(clean)e.clean=true;e.box=s.box||0;e.due=s.due||0}
  return{entry:e,passed,attempt};
 }
 function reviews(repertoire,lm,now){const out=[];repertoire.forEach((r,rep)=>{
  const e=lm[r.line.name];if(!e)return;
  if(e.learning){sections(r.line,r.side).forEach(count=>{const s=segment(e,r.side,count);if(s&&s.days&&s.days.length&&s.due&&s.due<=now)out.push({rep,count,stage:'recall',review:true,due:s.due})})}
  // Legacy results have no hint history. Check a short section before scheduling reviews.
 });return out.sort((a,b)=>a.due-b.due)}
 function next(repertoire,lm,coach,now,only){
  const due=reviews(repertoire,lm,now).filter(x=>only==null||x.rep===only);if(due.length)return due[0];
  const profile=profiles[coach]||profiles.erna;
  for(let rep=0;rep<repertoire.length;rep++){
   if(only!=null&&rep!==only)continue;
   const r=repertoire[rep],e=lm[r.line.name];
   for(const count of sections(r.line,r.side)){
    const s=state(e,r.line,r.side,count);
    if(!s.seen)return{rep,count,stage:'see',review:false};
    if(!s.guided&&profile.guided)return{rep,count,stage:'guide',review:false};
    if(!(s.days||[]).length)return{rep,count,stage:'recall',review:false};
    // One success is practice, two separate days are stable recall. Offer other activity until due.
    if(s.days.length<2)return null;
   }
  }return null;
 }
 function merge(a,b){
  if(!a)return b;if(!b)return a;
  const newer=(a.updated||0)>(b.updated||0)?a:(a.updated||0)<(b.updated||0)?b:(a.n||0)>(b.n||0)?a:(a.n||0)<(b.n||0)?b:(a.due||0)>(b.due||0)?a:b;
  const out=Object.assign({},a,b,newer),learning=Object.assign({},a.learning||{},b.learning||{});
  for(const k of Object.keys(learning)){
   const x=a.learning&&a.learning[k],y=b.learning&&b.learning[k];if(!x||!y){learning[k]=x||y;continue}
   const n=(x.last||0)>(y.last||0)?x:y;
   const attempts=new Map();[...(x.attempts||[]),...(y.attempts||[])].forEach(t=>attempts.set(t.id,t));
   learning[k]=Object.assign({},n,{seen:!!(x.seen||y.seen),guided:!!(x.guided||y.guided),days:[...new Set([...(x.days||[]),...(y.days||[])])].sort().slice(-12),attempts:[...attempts.values()].sort((p,q)=>p.t-q.t).slice(-20)});
  }
  out.n=Math.max(a.n||0,b.n||0);out.clean=!!(a.clean||b.clean);if(Object.keys(learning).length)out.learning=learning;return out;
 }
 function completed(task,events,base,entry,started){
  if(events.some(e=>e.seq>base&&e.kind==='opening'&&e.name===task.name&&e.side===task.side&&e.count===task.count&&e.stage===task.stage&&e.passed))return true;
  const s=segment(entry,task.side,task.count);
  return!!(started&&s&&(s.attempts||[]).some(a=>a.t>=started&&a.stage===task.stage&&a.passed));
 }

 // Nur ein eindeutiges oder bewusst gewähltes Motiv pro Aufgabe.
 const motifs=new Set('fork pin skewer discoveredAttack mateIn1 mateIn2 mateIn3 backRankMate sacrifice hangingPiece trappedPiece deflection attraction doubleCheck promotion defensiveMove'.split(' '));
 function tacticGroups(events,now){
  const groups=new Map(),seen=new Set();
  for(const e of events){
   if(!e||e.own||!e.puzzle||!Number.isFinite(e.t)||e.t>now||now-e.t>28*DAY)continue;
   if(e.kind==='tac'?!['clean','retry','clue','piece','help'].includes(e.result):e.kind!=='tacShown'||e.result!=='shown')continue;
   const tags=Array.isArray(e.themes)?e.themes.filter(k=>motifs.has(k)):[];
   const theme=tags.includes(e.focus)?e.focus:tags.length===1?tags[0]:null;
   const id=String(e.puzzle);
   if(!theme||seen.has(id))continue;
   seen.add(id);
   if(!groups.has(theme))groups.set(theme,[]);
   groups.get(theme).push(e);
  }
  return groups;
 }
 // Gemeinsame Stichprobe der ausgewerteten Partien (Plan und Profil): letzte 28 Tage, nie vor dem Reset,
 // nie in der Zukunft, gültige Analyse, neueste zuerst, nach ID dedupliziert, höchstens fünf.
 function gameSample(games,now,reset=0){
  const seen=new Set(),recent=[];
  const rows=(Array.isArray(games)?games:[]).filter(g=>{
   const s=g?.summary,at=g?.played_at*1000;
   return g?.id&&!g.bad&&['w','b'].includes(g.my_color)&&at>0&&at>=reset&&at<=now&&now-at<=28*DAY&&
    s?.mot&&!s.err&&['server','app'].includes(s.src)&&['o','m','e'].some(k=>s.ph?.[k]?.[3]>0);
  }).sort((a,b)=>b.played_at-a.played_at||b.id-a.id);
  for(const g of rows){
   if(seen.has(g.id))continue;
   seen.add(g.id);recent.push(g);
   if(recent.length===5)break;
  }
  return recent;
 }
 function tacticFocus(events,now,games=[],rating=1000,reset=0){
  const groups=tacticGroups(events.filter(e=>e?.t>=reset),now);
  let best=null;
  for(const [theme,items] of groups){
   const recent=items.slice(-5),total=recent.length,clean=recent.filter(e=>e.result==='clean').length;
   if(total<3||clean*2>total||recent.slice(-2).every(e=>e.result==='clean'))continue;
   const last=recent[total-1].t;
   if(!best||clean*best.total<best.clean*total||(clean*best.total===best.clean*total&&last>best.last))
    best={theme,total,clean,last};
  }
  // Mehrere Patzer in einer Partie sind nur ein Beleg. Kein Rückschluss aus „other“.
  const recent=gameSample(games,now,reset);
  if(recent.length<3)return best;
  const ids=recent.map(g=>g.id),from=recent[recent.length-1].played_at*1000,to=recent[0].played_at*1000;
  const themes={hang:'hangingPiece',mated:'defensiveMove',mate:rating>=1200?'mateIn2':'mateIn1'};
  let pick=null;
  for(const [motif,theme] of Object.entries(themes)){
   const hits=recent.filter(g=>Number.isInteger(g.summary.mot[motif])&&g.summary.mot[motif]>0);
   if(hits.length<2)continue;
   const last=hits[0].played_at*1000;
   const attempts=(groups.get(theme)||[]).filter(e=>e.t>last);
   if(attempts.length>=2&&attempts.slice(-2).every(e=>e.result==='clean'))continue;
   const candidate={theme,motif,total:recent.length,hits:hits.length,last,ids,from,to};
   if(theme===best?.theme)return candidate;
   if(!pick||candidate.hits>pick.hits||(candidate.hits===pick.hits&&last>pick.last))pick=candidate;
  }
  return best||pick;
 }
 // One piece of evidence per puzzle. Repeated single-theme missions still need distinct IDs.
 function missionHits(task,previous,event){
  if(!event?.id||previous.some(h=>h.id===event.id)||previous.length>=task.n)return previous;
  let theme=null;
  if(task.eg){if(task.eg!==event.id)return previous}
  else if(task.th?.length){
   const tags=event.themes||[];
   theme=tags.includes(event.focus)?event.focus:tags.length===1?tags[0]:null;
   if(!task.th.includes(theme))return previous;
   const quota=Array.from({length:task.n},(_,i)=>task.th[i%task.th.length]).filter(t=>t===theme).length;
   if(previous.filter(h=>h.theme===theme).length>=quota)return previous;
  }
  return previous.concat(typeof event.help==='boolean'?{id:event.id,theme,help:event.help}:{id:event.id,theme});
 }
 // Start the other colour before lengthening the first line. Due reviews keep priority.
 function dailyOpening(rep,lm,mentor,now){
  const standard=next(rep,lm,mentor,now);
  if(standard?.review)return standard;
  const first=rep[0];
  if(first&&segment(lm[first.line.name],first.side,3)?.days?.length){
   const i=rep.findIndex(r=>r.side!==first.side);
   if(i>=0&&!segment(lm[rep[i].line.name],rep[i].side,3)?.days?.length)
    return next(rep,lm,mentor,now,i);
  }
  return standard;
 }
 // Strategiekarten: Die Abstände gelten je Prinzip, nicht je Stellung.
 function strategyFits(c,elo){
  if(c.karteikartenversion==='v1_basis')return elo==null||elo<800;
  return elo==null?c.min_elo<=800:elo>=c.min_elo&&elo<=c.max_elo;
 }
 function strategyNext(cards,store,today,elo,skip=[]){
  const groups=new Map();
  for(const c of cards){
   if(skip.includes(c.archetype_id)||!strategyFits(c,elo))continue;
   if(!groups.has(c.archetype_id))groups.set(c.archetype_id,[]);
   groups.get(c.archetype_id).push(c);
  }
  const ready=[...groups].filter(([id])=>!store?.[id]||store[id].next<=today)
   .sort(([a],[b])=>(store?.[a]?.next||'9999').localeCompare(store?.[b]?.next||'9999'));
  if(!ready.length)return null;
  const [id,items]=ready[0],r=store?.[id];
  // Zuerst das Muster, bei der Wiederholung eine andere Stellung einschließlich Gegenbeispiel.
  const pool=items.filter(c=>c.card_id!==r?.last),order=c=>r?.seen?.[c.card_id]||0;
  const card=(pool.length?pool:items).slice().sort((a,b)=>order(a)-order(b)||(r?0:Number(a.is_counterexample)-Number(b.is_counterexample)))[0];
  return{card,review:!!r};
 }
 // grade 3 ohne Hilfe, 2 mit Tipp, 1 nach Fehlversuch oder gezeigter Lösung.
 function strategyRecord(old,card,grade,today){
  const r=old||{stage:Number(card.st_learning_stage)||0,n:0,seen:{}},n=r.n+1;
  // Dieselbe Stellung nach Tipp oder Lösung am selben Tag ist kein eigener Nachweis.
  if(grade===3&&r.last===card.card_id&&r.helped===today)grade=2;
  const stage=grade===1?0:grade===3&&r.clean!==today?Math.min(5,r.stage+1):r.stage;
  const days=grade===1?0:Math.max(1,INTERVALS[stage]);
  const next=new Date(Date.parse(today)+days*DAY).toISOString().slice(0,10);
  return{stage,n,next,last:card.card_id,seen:{...r.seen,[card.card_id]:n},clean:grade===3?today:r.clean,helped:grade===3?r.helped:today};
 }
 // Spielen gehört zum Training: an jedem zweiten Tag, höchstens an drei von sieben Tagen. Ob gegen Bots oder auf einer Plattform, ist egal.
 // offer = {d,n}: an welchem Tag zuletzt eine Partie im Plan stand und wie oft nacheinander niemand spielte.
 // Dann ist erst wieder Übung dran: einen Tag Pause, danach zwei, höchstens drei. Sonst stünde jeden Tag nur „Partie“ im Plan.
 function gameDue(times,now,offer){
  if(offer?.d&&offer.d<day(now)&&!times.some(t=>t<=now&&day(t)>=offer.d)){
   const [y,m,d]=offer.d.split('-').map(Number);
   if(day(now)<=day(new Date(y,m-1,d+Math.min(3,offer.n||1)).getTime()))return false;
  }
  const ago=n=>{const d=new Date(now);d.setDate(d.getDate()-n);return day(d)};
  const played=new Set(times.filter(t=>Number.isFinite(t)&&t<=now).map(day));
  if(played.has(ago(0))||played.has(ago(1)))return false;
  return [2,3,4,5,6].filter(n=>played.has(ago(n))).length<3;
 }
 // Endspiel passend zur Spielstärke: Kapitel der Reise, nur mit Hilfe gelöst, neu, dann Wiederholung nach 7, 21 und 60 Tagen. Sonst keins.
 const END_GAPS=[7,21,60];
 function endgamePick(list,results,elo,today,want){
  const wanted=want&&list.find(e=>e.id===want);
  if(wanted)return wanted;
  const r=elo??800,fit=list.filter(e=>r>=(e.min??0)&&r<=(e.max??9999)),got=e=>results[e.id];
  const open=fit.find(e=>got(e)?.help)||fit.find(e=>!got(e));
  if(open)return open;
  const left=e=>{const x=got(e);return x.day?(Date.parse(today)-Date.parse(x.day))/DAY-END_GAPS[Math.min(x.n||1,3)-1]:0};
  return fit.filter(e=>left(e)>=0).sort((a,b)=>(got(a).day||'').localeCompare(got(b).day||''))[0]||null;
 }
 function endgameRecord(old,help,today){
  return{help:!!help&&(!old||!!old.help),day:today,n:help?1:old&&!old.help&&old.day!==today?(old.n||1)+1:old?.n||1};
 }
 // Zwei Geräte: Ohne Hilfe gelöst bleibt gelöst, der spätere Tag zählt.
 function endgameMerge(a,b){
  if(!a||!b)return a||b;
  const late=(b.day||'')>(a.day||'')?b:a;
  return{...late,help:!!a.help&&!!b.help};
 }
 // Ab welcher Spielstärke eine Stufe als bekannt gilt. Regeln wie die Rochade kennt man früher.
 const KNOWN_FROM={1:900,2:1100,3:1400,4:1700,5:2000},RULES=['special.castle','special.enpassant','pawn.promote'];
 function skillKnown(skill,elo){
  return elo!=null&&elo>=(RULES.includes(skill.id)?900:KNOWN_FROM[skill.stage]??Infinity);
 }
 return{gameDue,endgamePick,endgameRecord,endgameMerge,skillKnown,strategyNext,strategyRecord,missionHits,dailyOpening,tacticFocus,gameSample,DAY,profiles,day,sections,ownCount,limit,key,segment,state,record,reviews,next,merge,completed};
});
