/* Erzeugt src/app/73e-auftraege-daten.js: geprüfte Abweichungen für den Geheimauftrag (#245).
   Zu jeder Eröffnung der App stehen dort Züge, mit denen jemand vom gelernten Weg abweichen kann, und die richtigen Antworten darauf.
   Eine Abweichung kostet höchstens zwei Bauern, sonst wäre sie albern. Ab 40 Hundertsteln heißt sie schwächer, darunter nur anders.
   Als Antwort gilt alles, was höchstens 60 Hundertstel schlechter ist als das Beste. Bei mehr als fünf solchen Zügen ist es keine Frage,
   in ruhigen Eröffnungen ohne anderen Auftrag bei mehr als sieben.
   Was in einer anderen Eröffnung der App an derselben Stelle gelernt wird, ist kein Auftrag.
   Neu rechnen: node tools/auftraege.cjs (drei Rechenwege nebeneinander). Mit --luecken nur ergänzen, wo noch keiner steht. Mit --check nur prüfen, ob Datei und Eröffnungen zusammenpassen. */
'use strict'
const fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process'),{Chess}=require('../src/vendor/chess.js')
const ZIEL=path.join(__dirname,'../src/app/73e-auftraege-daten.js'),LINIEN=require('../src/openings.json').flatMap(d=>d.lines.map(l=>({k:d.key+'|'+l.name,l})))
const GROB=10,FEIN=12,KOSTET=200,SCHWACH=40,GILT=60,V={p:1,n:3,b:3,r:5,q:9,k:99}
const zug=(g,u)=>g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||'q'}),uci=m=>m.from+m.to+(m.promotion||''),kurz=f=>f.split(' ').slice(0,4).join(' ')
const seite=g=>[...g.board()].flat().reduce((n,p)=>n+(p&&p.type!=='k'?V[p.type]*(p.color==='w'?1:-1):0),0)
const andersrum=g=>{const a=g.fen().split(' ');a[1]=a[1]==='w'?'b':'w';a[3]='-';const h=new Chess();return h.load(a.join(' '))?h:null}
// Schlagen lohnt sich: ungedeckt oder mehr wert als die Figur, die schlägt
const beute=g=>g?g.moves({verbose:true}).filter(m=>m.captured&&(V[m.captured]>V[m.piece]||(()=>{const t=new Chess(g.fen());t.move(m);return!t.moves({verbose:true}).some(x=>x.to===m.to)})())):[]
/* Wozu die Antwort gut ist, nur mit Beleg aus der Stellung. pv: die beste Folge ab der Antwort. '' heißt: Das ließe sich nicht erklären. */
function grund(fen,pv){
 const g=new Chess(fen),ich=g.turn(),vor=seite(g)*(ich==='w'?1:-1),letzter=fen.split(' ')[3],m=zug(g,pv[0]);if(!m)return['']
 if(g.in_checkmate())return['mate']
 const t=new Chess(fen);let ende=null
 for(const [i,u] of pv.slice(0,7).entries()){const x=zug(t,u);if(!x)break;if(i%2===0&&!t.moves({verbose:true}).some(y=>y.captured))ende=seite(t)*(ich==='w'?1:-1)-vor}
 if(m.captured&&ende>=1||ende>=2)return['win']
 if(g.in_check())return['check']
 if(m.flags.includes('k')||m.flags.includes('q'))return['oo']
 const h=andersrum(g),neu=[...new Set(beute(h).filter(x=>x.from===m.to&&x.captured!=='k').map(x=>x.to))]
 const bedroht=beute(andersrum(new Chess(fen))).filter(x=>x.captured!=='k')
 if(bedroht.some(x=>x.to===m.from)&&!beute(g).some(x=>x.to===m.to))return[neu.length?'weich':'safe',...neu]
 if(neu.length)return['att',...neu]
 const jetzt=beute(g).map(x=>x.to),gedeckt=[...new Set(bedroht.map(x=>x.to))].filter(q=>q!==m.from&&!jetzt.includes(q))
 if(m.captured)return['x']
 if(gedeckt.length)return['deckt',...gedeckt]
 if(m.piece==='p'&&/[de][45]/.test(m.to))return['mitte']
 if('nb'.includes(m.piece)&&m.from[1]===(ich==='w'?'1':'8')&&m.to[1]!==m.from[1])return['entw']
 return['']
}
function maschine(){
 const c=spawn(process.execPath,[path.join(__dirname,'../js/stockfish-19-lite-single.js')]),rl=require('node:readline').createInterface({input:c.stdout})
 const bis=(cmd,re)=>new Promise((ok,no)=>{const L=[],t=setTimeout(()=>no(Error('Zeit: '+cmd)),60000),on=l=>{L.push(l);if(re.test(l)){clearTimeout(t);rl.off('line',on);ok(L)}};rl.on('line',on);c.stdin.write(cmd+'\n')})
 return{start:async()=>{await bis('uci',/^uciok/)},ende:()=>{c.stdin.write('quit\n');c.kill()},
  // Alle Züge einer Stellung, der beste zuerst: [Zug, Wert, Folge]. Jede Stellung beginnt leer, damit immer dasselbe herauskommt.
  werte:async(fen,tiefe,n)=>{c.stdin.write('ucinewgame\nsetoption name MultiPV value '+n+'\nposition fen '+fen+'\n');const s={}
   for(const l of await bis('go depth '+tiefe,/^bestmove/)){const m=/^info depth (\d+) .*? score (cp|mate) (-?\d+) .*? pv (.+)$/.exec(l);if(m&&+m[1]===tiefe){const pv=m[4].trim().split(' ');s[pv[0]]=[pv[0],m[2]==='cp'?+m[3]:Math.sign(+m[3])*9000,pv]}}
   return Object.values(s).sort((a,b)=>b[1]-a[1])}}
}
// weit: für ruhige Eröffnungen, in denen sonst nichts bleibt. Dann zählen mehr Züge als Frage und bis zu sieben als Antwort.
async function pruefen(M,fen,theorie,weit){
 const alle=await M.werte(fen,GROB,60),wert=Object.fromEntries(alle),basis=Math.max(alle[0][1],-9000),out=[],hier=new Chess(fen);let mit=null
 const von=hier.moves({verbose:true}).filter(m=>!m.promotion&&!'rk'.includes(m.piece)&&!theorie.has(uci(m))&&uci(m) in wert&&basis-wert[uci(m)]<=KOSTET+40)
 // Naheliegend zuerst: schlagen, entwickeln, Mitte, dann der Rest nach Wert
 const nah=m=>(m.captured?3:0)+('nb'.includes(m.piece)&&'18'.includes(m.from[1])?2:0)+(m.piece==='p'&&/[c-f][3-6]/.test(m.to)?2:0)-(/[ah]/.test(m.to[0])?1:0)
 von.sort((a,b)=>nah(b)-nah(a)||wert[uci(b)]-wert[uci(a)])
 for(const m of von.slice(0,weit?24:6)){if(out.length>(weit?1:2))break
  const g=new Chess(fen);g.move(m);const nach=g.fen()
  const grob=await M.werte(nach,GROB,12),gut=grob.filter(x=>grob[0][1]-x[1]<=GILT);if(gut.length>(weit?9:6))continue
  const fein=await M.werte(nach,FEIN,12),ok=fein.filter(x=>fein[0][1]-x[1]<=GILT);if(!ok.length||ok.length>(weit?7:5))continue
  mit??=await M.werte(fen,FEIN,2);const kostet=mit[0][1]+fein[0][1];if(kostet>KOSTET||Math.abs(fein[0][1])>=9000)continue
  // Für die Erklärung zählt die beste Antwort, die sich begründen lässt.
  const e=ok.map(x=>[x,grund(nach,x[2])]).find(x=>x[1][0]);if(!e||ok[0][1]-e[0][1]>(weit?GILT:30))continue
  out.push([uci(m),kostet>=SCHWACH?1:0,[e[0][0],...ok.map(x=>x[0]).filter(u=>u!==e[0][0])].join(' '),e[1].join(' ')])
 }
 // Schwächere zuerst und solche mit wenigen richtigen Antworten
 return out.sort((a,b)=>b[1]-a[1]||a[2].length-b[2].length).slice(0,3)
}
// Was in irgendeiner Eröffnung der App an dieser Stelle gelernt wird
function lehre(){const T=new Map();for(const {l} of LINIEN)l.uci.forEach((u,i)=>{const k=kurz(l.fen[i]);if(!T.has(k))T.set(k,new Set());T.get(k).add(u)});return T}
async function alle(jobs,weit){
 const L=[...jobs.values()],T=lehre();let n=0;const t0=Date.now()
 await Promise.all([0,1,2].map(async()=>{const M=maschine();await M.start();try{while(n<L.length){const j=L[n++];j.r=await pruefen(M,j.fen,T.get(kurz(j.fen))||T.get(j.k),weit);if(n%20===0)console.error(n+'/'+L.length,Math.round((Date.now()-t0)/1000)+' s')}}finally{M.ende()}}))
}
async function rechnen(){
 const jobs=new Map()
 for(const {l} of LINIEN){const g=new Chess();l.uci.forEach((u,i)=>{const fen=g.fen();if(i>=2&&i<l.uci.length-1&&!jobs.has(fen))jobs.set(fen,{fen,k:kurz(l.fen[i])});zug(g,u)})}
 await alle(jobs)
 const D={};for(const {k,l} of LINIEN){const g=new Chess();D[k]=[];l.uci.forEach((u,i)=>{for(const r of jobs.get(g.fen())?.r||[])D[k].push([i,...r]);zug(g,u)})}
 return D
}
// Zweiter Durchgang nur dort, wo in einer Länge für eine Farbe noch kein Auftrag steht
async function fuellen(D){
 const jobs=new Map(),orte=[]
 for(const {k,l,z,c} of luecken(D)){const g=new Chess();l.uci.forEach((u,i)=>{const fen=g.fen();if(i>0&&i%2===c&&i+1<Math.min(l.uci.length,2*z)){if(!jobs.has(fen))jobs.set(fen,{fen,k:kurz(l.fen[i])});orte.push([k,i,fen])}zug(g,u)})}
 await alle(jobs,true)
 for(const [k,i,fen] of orte)for(const r of jobs.get(fen).r)if(!D[k].some(x=>x[0]===i&&x[1]===r[0]))D[k].push([i,...r])
 for(const k in D)D[k].sort((a,b)=>a[0]-b[0])
 return D
}
const lesen=()=>JSON.parse(/= (\{[\s\S]*\});/.exec(fs.readFileSync(ZIEL,'utf8'))[1])
const luecken=D=>LINIEN.flatMap(({k,l})=>{const L=[];for(let z=3;z<=Math.ceil(l.uci.length/2);z++)for(const c of [0,1])if(!(D[k]||[]).some(x=>x[0]%2===c&&x[0]+1<Math.min(l.uci.length,2*z)))L.push({k,l,z,c});return L})
// Passt jeder Auftrag zu seiner Eröffnung, und gibt es in jeder Länge für beide Farben einen?
function fehler(D){
 const F=[]
 for(const {k,l} of LINIEN){
  for(const [i,u,art,ok,why] of D[k]||[]){const g=new Chess();for(const x of l.uci.slice(0,i))zug(g,x);const a=u!==l.uci[i]&&zug(g,u),n=g.fen();if(!a||![0,1].includes(art)||!why||!ok.split(' ').every(x=>zug(new Chess(n),x)))F.push(k+' '+i+' '+u)}
 }
 for(const {k,z,c} of luecken(D))F.push(k+' '+z+' Züge '+(c?'Schwarz':'Weiß')+': kein Auftrag')
 for(const k in D)if(!LINIEN.some(x=>x.k===k))F.push(k+' gibt es nicht')
 return F
}
module.exports={LINIEN,lesen,fehler,maschine}
if(require.main===module)(async()=>{
 if(!process.argv.includes('--check')){
  const D=await fuellen(process.argv.includes('--luecken')?lesen():await rechnen())
  fs.writeFileSync(ZIEL,'// Erzeugt von tools/auftraege.cjs, nicht von Hand ändern.\n// Je Eröffnung: [Halbzug, Abweichung, 1 schwächer oder 0 nur anders, richtige Antworten (die erste wird erklärt), Grund mit Feldern]\n// prettier-ignore\nconst AUFTRAEGE = '+JSON.stringify(D,null,0).replace(/\],"/g,'],\n"')+';\n')
 }
 const D=lesen(),F=fehler(D),A=Object.values(D).flat(),n={};A.forEach(x=>{const k=x[4].split(' ')[0];n[k]=(n[k]||0)+1})
 console.log(A.length+' Aufträge in '+Object.keys(D).length+' Eröffnungen, '+A.filter(x=>x[2]).length+' schwächer',n,fs.statSync(ZIEL).size+' Bytes');if(F.length){console.log(F.length+' Fehler',F.slice(0,60));process.exitCode=1}
})()
