/* Erzeugt src/app/52b-offen-daten.js: eigenständige offene Stellungen je Motiv (1.72.0).
   Quellen: geprüfte Puzzle-Daten (data/puzzles.json) und Eröffnungslinien (src/openings.json).
   Jede Stellung wird mit derselben Bewertung wie in der App geprüft (openJudge/openSplit aus src/app/53-offen.js).
   Aufruf: node tools/offene-stellungen.cjs [--check]  – deterministisch, gleiche Eingaben ergeben dieselbe Datei. */
'use strict'
const fs=require('fs'),path=require('path'),vm=require('vm')
const ROOT=path.join(__dirname,'..')
const {Chess}=require(path.join(ROOT,'src/vendor/chess.js'))
const ctx={Chess,START_FEN:'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',OPEN_MORE:[]}
ctx.mvUci=(g,u)=>g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||'q'})
vm.createContext(ctx)
vm.runInContext(fs.readFileSync(path.join(ROOT,'src/app/53-offen.js'),'utf8').replace(/\bconst (\w+) ?=/g,'var $1='),ctx)
const J=ctx,PER=10,THEMES=['mate','defend','save','win','exchange','develop','castle']
const key=f=>f.split(' ').slice(0,4).join(' ')
const practice=fs.readFileSync(path.join(ROOT,'docs/praxistest/praxistest-aufgaben.pgn'),'utf8')
const locked=new Set(JSON.parse(fs.readFileSync(path.join(ROOT,'data/praxistest-gesperrt.json'),'utf8')).map(key))
for(const m of practice.matchAll(/\[FEN "([^"]+)"\]/g))locked.add(key(m[1]))
const known=new Set();for(const o of Object.values(J.OPEN)){const g=J.openBoard(o.id);known.add(key(g.fen()))}
const lvl=r=>r<1100?1:r<1500?2:3
const tempting=(g,u)=>{const c=new Chess(g.fen()),m=J.mvUci(c,u);return!!m&&(!!m.captured||c.in_check())}
function judgeAll(g,o){return J.openSplit(g,o)}
const excluded=require('../data/engine-exclusions.json')
const cand={};THEMES.forEach(t=>cand[t]=[])
function add(theme,g,meta,o={theme}){
 const fen=g.fen(),k=key(fen)
 if(known.has(k)||locked.has(k)||g.in_check()||g.game_over())return
 if(cand[theme].filter(x=>x.side===g.turn()&&x.lvl===meta.lvl).length>=8)return
 const sp=judgeAll(g,o)
 sp.good=sp.good.filter(u=>!excluded[fen]?.includes(u))
 if(!sp.good.length||!sp.bad.length)return
 // Plausibel: Schlag oder Schach, bei Strategie-Aufgaben auch ein ruhiger Zug, der nachweislich verliert.
 const wrong=sp.bad.find(u=>tempting(g,u))||(meta.wrong&&sp.bad.includes(meta.wrong)?meta.wrong:null)||(o.good?sp.bad[0]:null)
 if(!wrong)return
 if(meta.wrong&&sp.bad.includes(meta.wrong)&&!tempting(g,wrong))return
 cand[theme].push({theme,fen,ok:sp.good.slice().sort(),wrong:meta.wrong&&sp.bad.includes(meta.wrong)?meta.wrong:wrong,
  reply:J.openJudge(g,o,meta.wrong&&sp.bad.includes(meta.wrong)?meta.wrong:wrong).reply||null,lvl:meta.lvl,src:meta.src,good:o.good||null,side:g.turn()})
}
const data=require(path.join(ROOT,'data/puzzles.json'))
for(const [id,fen,moves,rating,th] of data){
 const t=th.split(' '),seq=moves.split(' ')
 const p0=new Chess(fen),p1=new Chess(fen);J.mvUci(p1,seq[0])
 const meta={lvl:lvl(rating),src:'puzzle:'+id}
 // Matt setzen: Matt in einem Zug vorhanden.
 if(t.includes('mateIn1'))add('mate',p1,meta)
 // Matt verhindern: Gegner droht Matt in einem Zug, der Partiezug seq[0] ließ es zu.
 const n0=(()=>{if(p0.in_check())return null;const f=p0.fen().split(' ');f[1]=f[1]==='w'?'b':'w';f[3]='-';const n=new Chess();return n.load(f.join(' '))?n:null})()
 if(n0&&J.openMate(n0)&&!J.openMate(p0))add('defend',p0,{...meta,wrong:seq[0]})
 // Figur retten: der Gegner droht Material zu gewinnen, keine Mattdrohung; seq[0] verlor Material.
 else if(n0&&J.openWorst(n0).loss>=2&&!J.openMate(n0)&&!J.openMate(p0))add('save',p0,{...meta,wrong:seq[0]})
 // Material gewinnen / Abtausch: die Lösung schlägt.
 const c=new Chess(p1.fen()),m=J.mvUci(c,seq[1])
 if(m?.captured&&!t.includes('mateIn1')&&!c.in_checkmate()){
  if(J.OPEN_VAL[m.captured]>J.OPEN_VAL[m.piece]&&J.openSee(c,m.to)>0)add('exchange',p1,meta)
  else if(t.includes('hangingPiece'))add('win',p1,meta)
 }
}
// Entwicklung und Königssicherheit aus den Eröffnungslinien.
const BACK={w:'1',b:'8'}
for(const grp of require(path.join(ROOT,'src/openings.json')))for(const line of grp.lines||[]){
 const g=new Chess()
 for(let i=0;i<Math.min(line.san.length,20);i++){
  const san=line.san[i],mv=new Chess(g.fen()).move(san)
  if(!mv)break
  const side=g.turn(),src={lvl:i<6?1:i<10?2:3,src:'opening:'+line.name}
  const castles=g.moves({verbose:true}).filter(x=>x.flags.includes('k')||x.flags.includes('q')).map(x=>x.from+x.to)
  // Königssicherheit: Rochade legal und sicher (kein Matt, kein Materialverlust danach), König noch in der Mitte.
  const safe=castles.filter(u=>{const a=new Chess(g.fen());J.mvUci(a,u);return!J.openMate(a)&&J.openWorst(a).loss===0})
  if(i>=4&&safe.length)add('castle',new Chess(g.fen()),src,{theme:'castle',good:safe})
  if(san==='O-O'||san==='O-O-O'){}
  else if(i>=2&&['n','b'].includes(mv.piece)&&mv.from[1]===BACK[side]){
   // Akzeptiert: jede Leichtfigur, die die Grundreihe sicher verlässt.
   // Nicht an den Rand: Springer nicht auf die a-/h-Linie, Läufer nicht auf a3/h3 bzw. a6/h6.
   const rim=x=>x.piece==='n'?/^[ah]/.test(x.to):['a3','h3','a6','h6'].includes(x.to)
   const good=g.moves({verbose:true}).filter(x=>['n','b'].includes(x.piece)&&x.from[1]===BACK[side]&&!x.captured&&!rim(x)).map(x=>x.from+x.to)
    .filter(u=>{const a=new Chess(g.fen());J.mvUci(a,u);return!J.openMate(a)&&J.openWorst(a).loss===0})
   if(good.includes(mv.from+mv.to))add('develop',new Chess(g.fen()),src,{theme:'develop',good})
  }
  g.move(san)
 }
}
// Auswahl: je Motiv 9 neue Stellungen (mit der vorhandenen Grundstellung 10), Farben ausgeglichen, Stufen gemischt, keine Dubletten.
const out=[],used=new Set()
for(const theme of THEMES){
 const base=J.OPEN_SRC.find(x=>x.theme===theme)
 const baseSide=J.OPEN[base.id+'-w'].pre.split(' ')[1]==='w'&&!J.OPEN[base.id+'-w'].last?'w':J.openBoard(base.id+'-w').turn()
 const need={w:Math.floor(PER/2)-(baseSide==='w'?1:0),b:Math.ceil(PER/2)-(baseSide==='b'?1:0)}
 const list=cand[theme].filter(x=>!used.has(key(x.fen))).sort((a,b)=>a.lvl-b.lvl||a.src.localeCompare(b.src))
 const pick=[],srcs=new Set()
 for(const lv of [1,2,3,1,2,3,1,2,3,1,2,3])for(const side of ['w','b']){
  if(pick.filter(x=>x.side===side).length>=need[side])continue
  const x=list.find(y=>y.side===side&&y.lvl===lv&&!pick.includes(y)&&!used.has(key(y.fen))&&!srcs.has(y.src))
  if(x){pick.push(x);used.add(key(x.fen));srcs.add(x.src)}
 }
 for(const side of ['w','b'])while(pick.filter(x=>x.side===side).length<need[side]){
  const x=list.find(y=>y.side===side&&!pick.includes(y)&&!used.has(key(y.fen)));if(!x)break;pick.push(x);used.add(key(x.fen))
 }
 pick.forEach((x,i)=>out.push({id:`o-${{mate:'mate',defend:'defend',save:'save',win:'win',exchange:'trade',develop:'develop',castle:'castle'}[theme]}-${i+2}`,...x}))
 if(pick.length<PER-1)console.error('Zu wenige Stellungen für',theme,pick.length,'von',cand[theme].length)
}
const body='/* Erzeugt von tools/offene-stellungen.cjs – nicht von Hand ändern.\n   Je Eintrag: Ziel (theme), Stellung (fen), akzeptierte Lösungen (ok), plausible Fehlentscheidung (wrong) mit belegter Antwort (reply), Stufe (lvl), Quelle (src). */\n'+
 'const OPEN_MORE=[\n'+out.map(x=>' '+JSON.stringify({id:x.id,theme:x.theme,fen:x.fen,ok:x.ok,wrong:x.wrong,reply:x.reply,lvl:x.lvl,src:x.src,...(x.good?{good:x.good}:{})})).join(',\n')+'\n]\n'
const file=path.join(ROOT,'src/app/52b-offen-daten.js')
if(process.argv.includes('--check')){if(fs.readFileSync(file,'utf8')!==body){console.error('52b-offen-daten.js ist nicht aktuell');process.exit(1)}console.log('OK: offene Stellungen aktuell')}
else{fs.writeFileSync(file,body);const c={};out.forEach(x=>{c[x.theme]=c[x.theme]||{w:0,b:0};c[x.theme][x.side]++});console.log(out.length,'Stellungen',JSON.stringify(c))}
