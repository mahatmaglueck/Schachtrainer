// Auslosung und Wertung aus dem eigenständigen Schachturnier.
// Mut-Bonus: je 100 Elo, die der Gegner stärker ist, +1 beim Sieg und +½ beim Remis (höchstens +3 / +1½).
const steps=(own,opp)=>Math.max(0,Math.min(3,Math.floor((opp-own)/100)));
function ptsFor(sa,own,opp){
  if(T.scoring==='classic')return sa;
  const st=steps(own,opp);
  return sa===1?2+st:sa===.5?1+st/2:0;
}
// Angezeigte Punkte: bei „Ähnliche Spielstärke“ die Wertungspunkte, sonst klassische Punkte.
const shown=s=>T.mode==='fair'?s.tp:s.pts;
function calc(){
  const S={},K=T.k||32;
  T.players.forEach(p=>S[p.id]={...p,elo:eloOf(p),tp:0,best:null,hist:[],pts:0,opp:[],w:0,d:0,l:0,white:0,black:0,last:'',bye:0,delta:0,games:0,watch:0,lastWatch:-9,lastOpp:null});
  const snaps=[];
  T.rounds.forEach((round,ri)=>{
    const snap={};Object.values(S).forEach(s=>snap[s.id]=s.elo);snaps.push(snap);
    round.forEach(g=>{
      const a=S[g.w];if(!a)return;
      if(g.r==='watch'){a.watch++;a.lastWatch=ri;return}
      if(!g.b){a.pts+=1;a.tp+=ptsFor(1,0,0);a.bye++;return}
      const b=S[g.b];if(!b)return;
      a.opp.push(b.id);b.opp.push(a.id);a.games++;b.games++;a.lastOpp=ri===T.rounds.length-1?b.id:a.lastOpp;b.lastOpp=ri===T.rounds.length-1?a.id:b.lastOpp;a.white++;b.black++;a.last='w';b.last='b';
      if(!g.r)return;
      const sa=g.r==='1'?1:g.r==='h'?.5:0;
      a.pts+=sa;b.pts+=1-sa;
      const ga=ptsFor(sa,snap[a.id],snap[b.id]),gb=ptsFor(1-sa,snap[b.id],snap[a.id]);a.tp+=ga;b.tp+=gb;
      a.hist.push({ri,o:b.name,c:'w',s:sa,p:ga});b.hist.push({ri,o:a.name,c:'b',s:1-sa,p:gb});
      if(sa===1&&(!a.best||ga>a.best.p))a.best={p:ga,o:b.name};
      if(sa===0&&(!b.best||gb>b.best.p))b.best={p:gb,o:a.name};
      if(sa===1){a.w++;b.l++}else if(sa===0){a.l++;b.w++}else{a.d++;b.d++}
      const ea=1/(1+10**((snap[b.id]-snap[a.id])/400));
      const dA=K*(sa-ea);
      a.elo+=dA;b.elo-=dA;a.delta+=dA;b.delta-=dA;
    });
  });
  Object.values(S).forEach(s=>s.bhz=s.opp.reduce((t,o)=>t+(S[o]?S[o].pts:0),0));
  const fair=T.mode==='fair';
  const list=Object.values(S).sort((x,y)=>(fair?(y.tp-x.tp||y.w-x.w||y.elo-x.elo):(y.pts-x.pts||y.bhz-x.bhz||y.elo-x.elo))||x.name.localeCompare(y.name));
  return {S,list,snaps};
}
const half=v=>String(v).replace(/^0\.5$/,'½').replace('.5','½');
// Gewinnchance von Weiß zu Rundenbeginn und ihr Etikett.
function chance(g,ri,snaps,S){
  const sn=snaps[ri]||{},a=S[g.w],b=S[g.b];
  const pc=Math.round(100/(1+10**(((sn[b.id]??b.elo)-(sn[a.id]??a.elo))/400)));
  return {pc,tag:pc>=40&&pc<=60?'tense':pc>=25&&pc<=75?'open':'fav'};
}
// Partie des Abends: Summe je Partie, sortiert. Gleichstand an der Spitze ergibt keinen Sieger.
function tally(S){
  return Object.entries(T.tally||{}).map(([k,n])=>{const [ri,gi]=k.split('-').map(Number),g=(T.rounds[ri]||[])[gi];
    return g&&g.b&&S[g.w]&&S[g.b]?{k,n,ri,g,a:S[g.w],b:S[g.b]}:null}).filter(Boolean).sort((x,y)=>y.n-x.n||x.ri-y.ri);
}
function potnWinner(S){const t=tally(S);return t.length&&(t.length===1||t[0].n>t[1].n)?t[0]:null}


function pairSwiss(S){
  let pool=Object.values(S).filter(x=>!x.away).sort((x,y)=>y.pts-x.pts||y.elo-x.elo);
  const games=[];let bye=null;
  if(pool.length%2){
    const minBye=Math.min(...pool.map(p=>p.bye));
    for(let i=pool.length-1;i>=0;i--){if(pool[i].bye===minBye){bye=pool[i];break}}
    pool=pool.filter(p=>p!==bye);
  }
  let attempts=0; const rec=(l,strict)=>{ if(strict&&++attempts>20000)return null;
    if(!l.length)return [];
    const a=l[0];
    for(let j=1;j<l.length;j++){
      const b=l[j];
      if(strict&&a.opp.includes(b.id))continue;
      const rest=rec(l.filter((_,k)=>k!==0&&k!==j),strict);
      if(rest)return [[a,b],...rest];
    }
    return null;
  };
  const pairs=rec(pool,true)||rec(pool,false)||[];
  pairs.forEach(([a,b])=>games.push(colour(a,b)));
  if(bye)games.push({w:bye.id,b:null,r:'bye'});
  return games;
}
function colour(a,b){
  const da=a.white-a.black,db=b.white-b.black;
  const wa=da<db?true:da>db?false:a.last==='b'?true:b.last==='b'?false:T.rounds.length%2===0;
  return wa?{w:a.id,b:b.id,r:null}:{w:b.id,b:a.id,r:null};
}
function pairFair(S){
  const all=Object.values(S).filter(x=>!x.away),n=all.length,ri=T.rounds.length;
  let play=n-(n%2);
  if(T.boards>0)play=Math.min(play,T.boards*2);
  const tb=x=>((x.id*7919+ri*104729)%997);
  const key=x=>x.games*1000-x.lastWatch;
  const order=[...all].sort((x,y)=>key(x)-key(y)||(tb(x)-tb(y)));
  const cnt=(a,b)=>a.opp.filter(o=>o===b.id).length;
  const cost=(a,b)=>Math.abs(a.elo-b.elo)+cnt(a,b)*350+(a.lastOpp===b.id?2000:0);
  const match=pl=>{
  const memo=new Map(),m=pl.length;
  const best=mask=>{
    if(mask===(1<<m)-1)return [0,[]];
    if(memo.has(mask))return memo.get(mask);
    let i=0;while(mask>>i&1)i++;
    let res=[Infinity,null];
    for(let j=i+1;j<m;j++){if(mask>>j&1)continue;
      const [c,pr]=best(mask|1<<i|1<<j);const t=c+cost(pl[i],pl[j]);
      if(t<res[0])res=[t,[[i,j],...pr]];}
    memo.set(mask,res);return res;
  };
  const r=best(0);return [r[0],r[1].map(([i,j])=>[pl[i],pl[j]])];
  };
  let players=order.slice(0,play);
  if(play<n&&play>0){
    const ck=key(order[play-1]),fixed=order.filter(x=>key(x)<ck),tie=order.filter(x=>key(x)===ck),need=play-fixed.length;
    let bestC=Infinity,tries=0;
    const pick=(st,acc)=>{
      if(tries>4000)return;
      if(acc.length===need){tries++;const c=match([...fixed,...acc])[0];if(c<bestC){bestC=c;players=[...fixed,...acc]}return}
      for(let i=st;i<=tie.length-(need-acc.length);i++)pick(i+1,[...acc,tie[i]]);
    };
    if(tie.length<=12&&play<=12)pick(0,[]);
  }
  const watch=order.filter(x=>!players.includes(x));
  const games=[];
  if(players.length<=16) games.push(...match(players)[1].map(([a,b])=>colour(a,b)));
  else {
    const pool=players.slice().sort((x,y)=>y.elo-x.elo);
    while(pool.length){
      const a=pool.shift();
      pool.sort((b,c)=>cost(a,b)-cost(a,c));
      games.push(colour(a,pool.shift()));
    }
  }
  games.sort((x,y)=>Math.max(S[y.w].elo,S[y.b].elo)-Math.max(S[x.w].elo,S[x.b].elo));
  watch.forEach(p=>games.push({w:p.id,b:null,r:'watch'}));
  return games;
}
function pairRR(){
  const ids=T.players.filter(p=>!p.away).map(p=>p.id);if(ids.length%2)ids.push(null);
  const n=ids.length,r=T.rounds.length%(n-1);
  const arr=r?[ids[0],...ids.slice(n-r),...ids.slice(1,n-r)]:ids;
  const games=[];
  for(let i=0;i<n/2;i++){
    let a=arr[i],b=arr[n-1-i];
    if(a===null||b===null){const x=a===null?b:a;games.push({w:x,b:null,r:'bye'});continue}
    if((i===0&&r%2)||(i>0&&i%2))[a,b]=[b,a];
    games.push({w:a,b:b,r:null});
  }
  return games.sort((x,y)=>(x.b===null)-(y.b===null));
}
