/* Welche Züge zu welchem Grundsatz passen (lp.rule0 bis 21), so wie die Frage lp.g oder lp.ask es verlangt.
   rule(m,g,h,pre): m eigener Zug, g Stellung davor, h Stellung danach, pre Zug des Gegners. ok(g): Hier lässt sich die Frage stellen.
   Grundsatz 1 (Drohung) hat keine Regel: Dort zählt jeder Zug, der gut bleibt. Benutzt von tools/grundsaetze.cjs und tests/grundsaetze.test.cjs. */
const {Chess}=require('../src/vendor/chess.js')
const V={p:1,n:3,b:3,r:5,q:9,k:0},SQ=[];for(const f of 'abcdefgh')for(let r=1;r<9;r++)SQ.push(f+r)
const X=s=>s.charCodeAt(0)-97,Y=s=>+s[1],foe=c=>c==='w'?'b':'w',home=c=>c==='w'?'1':'8'
function hits(g,a,b){const p=g.get(a);if(!p||a===b)return false;const dx=X(b)-X(a),dy=Y(b)-Y(a),ax=Math.abs(dx),ay=Math.abs(dy)
 if(p.type==='k')return Math.max(ax,ay)===1;if(p.type==='n')return ax*ay===2;if(p.type==='p')return ax===1&&dy===(p.color==='w'?1:-1)
 const gerade=!dx||!dy,schraeg=ax===ay;if(!(p.type==='q'&&(gerade||schraeg)||p.type==='r'&&gerade||p.type==='b'&&schraeg))return false
 const sx=Math.sign(dx),sy=Math.sign(dy);for(let i=1;i<Math.max(ax,ay);i++)if(g.get(String.fromCharCode(97+X(a)+sx*i)+(Y(a)+sy*i)))return false;return true}
const find=(g,t)=>SQ.filter(s=>{const p=g.get(s);return p&&t(p,s)})
const start=m=>'nb'.includes(m.piece)&&m.from[1]===home(m.color)&&({n:'bg',b:'cf'})[m.piece].includes(m.from[0]),edge=m=>'ah'.includes(m.to[0])
const MID=['d4','e4','d5','e5'],open=(g,f)=>[2,3,4,5,6,7].every(r=>g.get(f+r)?.type!=='p')
const mitte=s=>Math.max(Math.abs(X(s)-3.5),Math.abs(Y(s)-4.5))
const material=(g,c)=>find(g,p=>p.color===c).reduce((a,s)=>a+V[g.get(s).type],0)-find(g,p=>p.color!==c).reduce((a,s)=>a+V[g.get(s).type],0)
const back=(h,sq)=>h.moves({verbose:true}).some(r=>r.to===sq)
function passed(g,c){const up=c==='w'?1:-1,F=find(g,p=>p.type==='p'&&p.color!==c);return find(g,p=>p.type==='p'&&p.color===c).filter(s=>!F.some(t=>Math.abs(X(t)-X(s))<2&&(Y(t)-Y(s))*up>0))}
function shield(g,c){const k=find(g,p=>p.type==='k'&&p.color===c)[0];if(!k||k[1]!==home(c)||!'gh'.includes(k[0]))return false;const r=c==='w'?'2':'7';return ['f','g','h'].every(f=>{const p=g.get(f+r);return p?.type==='p'&&p.color===c})}
function runs(h,c){// läuft ein Bauer der Farbe c (am Zug: c) dem König davon?
 const k=find(h,p=>p.type==='k'&&p.color!==c)[0],e=c==='w'?8:1;return passed(h,c).some(s=>{const st=Math.abs(e-Y(s))-(s[1]===(c==='w'?'2':'7')?1:0),far=Math.max(Math.abs(X(k)-X(s)),Math.abs(Y(k)-e));return far>st+(h.turn()===c?0:1)})}
function safeQueen(m,g,h){if(m.piece!=='q')return false;return !h.moves({verbose:true}).some(r=>{if(r.to===m.to)return true;if(r.piece==='k')return false;const k=new Chess(h.fen());k.move(r);if(!'qk'.includes(r.piece)){if(!find(k,(p,s)=>p.color===r.color&&p.type!=='q'&&p.type!=='k'&&hits(k,s,m.to)).length)return false}else return false
 return !k.moves({verbose:true}).some(z=>z.to===r.to&&V[r.piece]+(r.captured?0:0)>=V[z.piece])})}
function between(g,c){const R=find(g,(p,s)=>p.type==='r'&&p.color===c&&s[1]===home(c));if(R.length!==2)return null;const [a,b]=R.map(X).sort();const L=[];for(let x=a+1;x<b;x++){const s=String.fromCharCode(97+x)+home(c);if(g.get(s))L.push(s)}return L}
const queens=g=>find(g,p=>p.type==='q').length,pieces=g=>find(g,p=>'nbrq'.includes(p.type)).length
const devel=g=>find(g,(p,s)=>p.color===g.turn()&&'nb'.includes(p.type)&&s[1]!==home(p.color)).length
const R=[
 {rule:m=>!!m.captured,min:3,bad:1},
 {},
 {rule:(m,g,h)=>m.captured&&'nbrq'.includes(m.captured)&&!back(h,m.to),puzzle:/hangingPiece/},
 {rule:(m,g,h)=>m.piece==='p'&&!m.captured&&!m.promotion&&(MID.includes(m.to)||MID.some(s=>hits(h,m.to,s))),ok:g=>MID.some(s=>g.get(s))},
 {rule:m=>start(m)&&!edge(m)},
 {rule:m=>start(m)&&!edge(m),ok:g=>devel(g)>0},
 {rule:safeQueen,ok:g=>!g.in_check()&&find(g,p=>p.type==='q'&&p.color===g.turn()).some(q=>find(g,(p,s)=>p.color!==g.turn()&&p.type!=='q'&&p.type!=='k'&&hits(g,s,q)).length)},
 {rule:m=>/[kq]/.test(m.flags)},
 {rule:(m,g,h)=>m.piece==='n'&&!m.captured&&(MID.includes(m.to)||MID.filter(s=>hits(h,m.to,s)).length===2)&&!(MID.includes(m.from)||MID.filter(s=>hits(g,m.from,s)).length===2)},
 {rule:m=>m.piece==='k'&&mitte(m.to)<mitte(m.from),ok:g=>!queens(g)&&pieces(g)<=3},
 {rule:(m,g,h)=>h.in_checkmate(),puzzle:/mateIn1/,ok:g=>{const k=find(g,p=>p.type==='k'&&p.color!==g.turn())[0];return pieces(g)<=5&&('18'.includes(k[1])||'ah'.includes(k[0]))}},
 {rule:(m,g,h)=>h.in_checkmate(),puzzle:/mateIn1/,ok:g=>pieces(g)>=7&&g.moves().filter(x=>/[+#]/.test(x)).length>=3},
 {rule:(m,g,h,pre)=>!!m.captured&&m.to===pre.to,preCap:1,min:2},
 {rule:m=>m.piece==='n'&&start(m)&&!edge(m)},
 {rule:m=>start(m)},
 {rule:(m,g,h)=>'nbrq'.includes(m.piece)&&m.from[1]===home(m.color)&&!m.captured&&shield(h,m.color),ok:g=>shield(g,g.turn())},
 {rule:(m,g,h)=>{const L=between(g,m.color);return L?.length===1&&m.from===L[0]&&m.to[1]!==home(m.color)&&g.get(L[0]).type!=='k'},ok:g=>{const L=between(g,g.turn());return L?.length===1&&g.get(L[0]).type!=='k'}},
 {rule:(m,g)=>m.piece==='r'&&open(g,m.to[0])&&!open(g,m.from[0])},
 {rule:(m,g,h)=>m.captured&&'nbrq'.includes(m.captured)&&V[m.captured]===V[m.piece]&&back(h,m.to),ok:g=>material(g,g.turn())>=3,win:1},
 {rule:(m,g,h)=>{const s=m.color==='w'?'h2':'h7';return m.piece==='n'&&!m.captured&&g.get(s)?.type==='p'&&g.get(s).color===m.color&&hits(h,m.to,s)&&!hits(g,m.from,s)},ok:g=>{const k=find(g,p=>p.type==='k'&&p.color===g.turn())[0];return ['e1','g1','h1','e8','g8','h8'].includes(k)&&k[1]===home(g.turn())}},
 {rule:(m,g)=>m.piece==='p'&&!m.captured&&passed(g,m.color).includes(m.from)},
 {rule:(m,g,h)=>m.piece==='k'&&!runs(h,h.turn()),ok:g=>pieces(g)===0&&passed(g,foe(g.turn())).length>0&&g.moves({verbose:true}).some(m=>{const h=new Chess(g.fen());h.move(m);return m.piece==='k'&&runs(h,h.turn())}),min:2,bad:1},
]
module.exports = R;
