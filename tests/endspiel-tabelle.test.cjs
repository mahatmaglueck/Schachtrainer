/* Ausgerechnete Endspiele: Die Tabelle muss auf jede Stellung genau stimmen, sonst lehrt der Tipp Falsches. */
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const src=f=>fs.readFileSync(path.join(__dirname,'../src',f),'utf8')
const {Chess}=(()=>{const m={exports:{}},e=m.exports;return new Function('module','exports',src('vendor/chess.js')+';return{Chess:typeof Chess==="function"?Chess:exports.Chess}')(m,e)})()
const {etBuild,etLook,ET}=new Function(src('app/13a-endspiel-tabelle.js')+';return{etBuild,etLook,ET}')()
const count=t=>{const n=a=>a.reduce((s,x)=>s+(x!==255),0),max=a=>a.reduce((s,x)=>x===255?s:Math.max(s,x),0);return[n(t.win),max(t.win),n(t.lose),max(t.lose)]}
test('bekannte Zahlen: Dame höchstens 10, Turm höchstens 16 Züge, 124960 und 97604 gewonnene Bauernstellungen',()=>{
 assert.deepEqual(count(etBuild('Q')),[144508,10,200896,10])
 assert.deepEqual(count(etBuild('R')),[175168,16,201700,16])
 const p=count(etBuild('P'));assert.deepEqual([p[0],p[2]],[124960,97604])
 for(const K of [4,7,27])assert.ok(count(etBuild('RR',K))[3]<=12,'Treppenmatt passt ins Zuglimit')
})
// Kleiner fester Zufall, damit jeder Lauf dieselben Stellungen prüft
let r=7;const rnd=n=>{r=r+0x6D2B79F5|0;let t=Math.imul(r^r>>>15,1|r);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)%n}
const fen=(men,turn)=>{const b=Array(64).fill('');for(const [c,s] of men)b[s]=c;let out='';for(let y=7;y>=0;y--){let e=0;for(let x=0;x<8;x++){const c=b[y*8+x];if(c){out+=(e||'')+c;e=0}else e++}out+=(e||'')+(y?'/':'')}return out+' '+turn+' - - 0 1'}
test('jede Zahl folgt aus den Zügen: Weiß findet den kürzesten Weg, Schwarz den längsten',()=>{
 const seen=new Set()
 for(let i=0;seen.size<1500&&i<9000;i++){
  const kind=['Q','R','P'][i%3],s=new Set();while(s.size<3)s.add(rnd(64));const [K,k,x]=s;if(kind==='P'&&(x<8||x>55))continue
  const f=fen([['K',K],['k',k],[kind,x]],i%2?'w':'b'),g=new Chess(f)
  // Nur mögliche Stellungen: Könige getrennt, der Gegner am Zug nicht schon geschlagen
  if(Math.max(Math.abs((K&7)-(k&7)),Math.abs((K>>3)-(k>>3)))<2)continue
  if(g.turn()==='w'){const o=new Chess(f.replace(' w ',' b '));if(o.in_check())continue}
  const n=etLook(f).n,next=g.moves({verbose:true}).map(m=>{const h=new Chess(f);h.move(m);const promo=m.promotion;if(promo){const safe=!h.in_stalemate()&&!h.moves({verbose:true}).some(x=>x.captured);return'qr'.includes(promo)&&safe?0:null}const l=etLook(h.fen());return l?l.n:null})
  if(!next.length)assert.equal(n,g.in_check()?0:null,f)
  else if(g.turn()==='w'){const w=next.filter(x=>x!=null);assert.equal(n,w.length?Math.min(...w)+1:null,f)}
  else assert.equal(n,next.some(x=>x==null)?null:Math.max(...next),f)
  seen.add(f)
 }
 assert.equal(seen.size,1500,'So viele verschiedene Stellungen')
})
test('was die Tabelle nicht kennt, sagt sie auch',()=>{
 for(const f of ['1K1k4/1P6/8/8/8/8/r7/2R5 w - - 0 1','4k3/8/8/8/8/8/8/4K3 w - - 0 1','4k3/8/8/8/8/8/p7/4K3 w - - 0 1','4k3/8/8/8/8/8/8/B3K3 w - - 0 1'])assert.equal(etLook(f),null,f)
 // Zwei Türme: Wo es nur mit dem eigenen König ginge, gibt es keine Aussage statt „Remis“. Zieht der König, gilt die neue Tabelle.
 let open=0,known=0
 for(const K of [4,20,4]){
  const t=etBuild('RR',K),check=(k,a,b,turn)=>{
   if(new Set([K,k,a,b]).size<4||Math.max(Math.abs((K&7)-(k&7)),Math.abs((K>>3)-(k>>3)))<2)return
   const f=fen([['K',K],['k',k],['R',a],['R',b]],turn);if(turn==='w'&&new Chess(f.replace(' w ',' b ')).in_check())return
   const n=(turn==='w'?t.win:t.lose)[a<<12|k<<6|b];n===255?open++:known++
   assert.deepEqual(etLook(f),n===255?null:{n},f)
  }
  for(let i=0;i<500;i++)check(rnd(64),rnd(64),rnd(64),i%2?'w':'b')
  // Selten: Schwarz am Zug, ein Turm hängt. Gezielt neben den König gestellt.
  for(let k=0;k<64;k++)for(const a of [k-1,k+1,k-8,k+8])if(a>=0&&a<64)check(k,a,rnd(64),'b')
 }
 assert.ok(open>30&&known>1000,'Beides kommt vor: '+open+' ohne, '+known+' mit Aussage');assert.equal(ET.RR.K,4)
})
