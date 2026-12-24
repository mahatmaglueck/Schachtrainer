/* ================= Deine Fehler =================
   Alle ausgewerteten eigenen Partiefehler nach Art, mit Fortschritt. Die Stellungen liefert der Server (/api/mistakes),
   hier steht nur, was daraus wurde: HJ.s.mist = {ok:{Stellung:Tag}, tr:{Stellung:Tag}, r:{Art:Wertung}}.
   Behoben ist ein Fehler, wenn er allein und beim ersten Zug gelingt. Die Wertung bewegt nur der erste Versuch je Stellung,
   sonst stiege sie durch Auswendiglernen. */
const MIST_KINDS=['hang','mate','mated','other'],MIST_MAX=600
const MISTS={by:null,asked:0,key:''}
function mistKey(x){let h=2166136261;for(const c of x.fen.split(' ').slice(0,2).join(' ')+x.pre)h=Math.imul(h^c.charCodeAt(0),16777619);return(h>>>0).toString(36)}
function mistState(){const M=HJ.s.mist||={};M.ok||={};M.tr||={};M.r||={};return M}
// Grob geschätzt: Schläge und Schachs sieht man leichter als stille Züge, große Verluste leichter als kleine. 0 leicht bis 2 schwer.
function mistLevel(x){
 const g=new Chess(x.fen);if(!mvUci(g,x.pre))return 1
 const m=mvUci(g,x.best);if(!m)return 1
 return(m.captured||g.in_check()?0:1)+((x.loss||0)>=20?0:1)
}
// Offene zuerst, die leichteren vorn. Ist alles behoben, kommt alles noch einmal.
function mistSort(list){
 const ok=mistState().ok,open=list.filter(x=>!ok[mistKey(x)])
 return(open.length?open:list).map((x,i)=>[x,mistLevel(x),i]).sort((a,b)=>a[1]-b[1]||a[2]-b[2]).map(x=>x[0])
}
function mistDone(x,result){
 const M=mistState(),k=mistKey(x),day=hjToday()
 if(!M.tr[k]){
  M.tr[k]=day
  const base=(typeof strategyElo==='function'?strategyElo():null)??hjEloShown()??1000,rec=M.r[x.t]
  M.r[x.t]={...lpRating(rec||{r:base,rd:200,sigma:.06},Math.max(400,Math.min(2600,base+(mistLevel(x)-1)*200)),result==='clean'?1:result==='clue'?.5:0),n:(rec?.n||0)+1}
 }
 if(result==='clean')M.ok[k]=day;else delete M.ok[k]
 for(const part of [M.ok,M.tr]){const old=Object.keys(part);if(old.length>MIST_MAX)for(const k of old.slice(0,old.length-MIST_MAX))delete part[k]}
 hjSave()
}
// Zwei Geräte: Behobenes und Versuchtes beider zählt, bei der Wertung die mit mehr Versuchen.
function mistMerge(a,b){
 if(!a||!b)return a||b
 const r={...a.r};for(const [k,x] of Object.entries(b.r||{}))if((x?.n||0)>(r[k]?.n||0))r[k]=x
 return{ok:{...b.ok,...a.ok},tr:{...b.tr,...a.tr},r}
}
// Einmal je Stand der Partien laden. Ohne Server oder bei einem Fehler bleibt die bisherige Karte.
async function mistLoad(){
 const key=(TV.data?.games||[]).length+'/'+(TV.data?.games?.[0]?.id||'')
 if(!window.__NC&&!window.__SERVER||typeof api!=='function'||!TV.data?.games?.length||MISTS.asked===key)return
 MISTS.asked=key
 try{
  const lists=await Promise.all(MIST_KINDS.map(t=>api('/api/mistakes?type='+t+'&limit=60')))
  MISTS.by=Object.fromEntries(MIST_KINDS.map((t,i)=>[t,Array.isArray(lists[i])?lists[i].filter(x=>x?.fen&&x.pre&&x.best).map(x=>({...x,t})):[]]))
  if(view==='training')trRepaint()
 }catch(e){MISTS.asked='';stErr(e)}
}
function mistGroups(){
 const ok=mistState().ok
 return MIST_KINDS.map(t=>{const list=MISTS.by?.[t]||[],done=list.filter(x=>ok[mistKey(x)]).length;return{t,list,done,open:list.length-done,rec:mistState().r[t]}})
  .filter(g=>g.list.length).sort((a,b)=>b.open-a.open||b.list.length-a.list.length)
}
const mistName=t=>T('tv.l.mot.'+t)
const mistArt=x=>({fen:tdFen(x.fen,[x.pre]),flip:x.fen.split(' ')[1]==='w',last:x.pre})
// Die Karte in „Aus deinen Partien“, sobald es Stellungen gibt. Sonst null.
function mistCard(){
 const G=mistGroups();if(!G.length)return null
 const all=G.reduce((s,g)=>s+g.list.length,0),done=G.reduce((s,g)=>s+g.done,0)
 return{art:mistArt(mistSort(G[0].list)[0]),done:done===all,t:T('mist.t'),r:T('mist.fixed',{n:done,m:all}),go:mistPage}
}
function mistPage(){
 const G=mistGroups(),all=G.reduce((s,g)=>s+g.list.length,0),done=G.reduce((s,g)=>s+g.done,0),bar=(n,m)=>`<span class="miBar" aria-hidden="true"><i data-ui="width" style="--ui-width:${Math.round(n/m*100)}%"></i></span>`
 const w=hjPage('mistW',esc(T('mist.t')),`<div class="miAll"><b>${esc(T('mist.fixed',{n:done,m:all}))}</b>${bar(done,all)}<p>${esc(T('mist.why'))}</p></div>
 <ul class="miList">${G.map((g,i)=>`<li data-mist="${g.t}">${tdArt(mistArt(mistSort(g.list)[0]))}<div><h3>${esc(mistName(g.t))}</h3><small>${esc(T('mist.fixed',{n:g.done,m:g.list.length}))}</small>${bar(g.done,g.list.length)}${g.rec?.n>=5?`<small>${esc(T('mist.elo',{n:Math.round(g.rec.r/10)*10}))}</small>`:''}${grMost(g.list)!=null?`<small class="miGr">${esc(T('gr.most',{r:grText(grMost(g.list))}))}</small>`:''}</div>
 <button type="button" class="btn${!i&&g.open?' pri':''}" data-mistgo="${g.t}">${esc(g.open?T('tr.practise'):stT(['Nochmal','Again']))}</button></li>`).join('')}</ul>`,null,T('tab.train'))
 w.querySelectorAll('[data-mistgo]').forEach(b=>b.onclick=()=>{TR.back={td:'free-own',y:0};pgClear();TC.inject=null;TC.mt=null;trainingLaunch({go:()=>tvGo('mist:'+b.dataset.mistgo)})})
}
