/* Zu jedem Eröffnungszug sagt der Trainer, warum man ihn spielt. Hier rechnet das Brett nach, ob es stimmt:
   Was gedeckt, angegriffen, gefesselt oder vorbereitet sein soll, muss es in genau dieser Stellung auch sein. */
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const {Chess}=require('../src/vendor/chess.js'),ROOT=path.join(__dirname,'..')
const LINES=JSON.parse(fs.readFileSync(path.join(ROOT,'src/openings.json'),'utf8')).flatMap(g=>g.lines)
const xy=q=>[q.charCodeAt(0)-97,+q[1]-1],sq=(x,y)=>x>=0&&x<8&&y>=0&&y<8?String.fromCharCode(97+x)+(y+1):null
const LAUF={b:[[1,1],[1,-1],[-1,1],[-1,-1]],r:[[1,0],[-1,0],[0,1],[0,-1]]};LAUF.q=LAUF.k=[...LAUF.b,...LAUF.r];LAUF.n=[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]]
// Felder, die die Figur auf q sieht
function sieht(g,q){
 const p=g.get(q),[x,y]=xy(q),out=[];if(!p)return out
 if(p.type==='p')return[-1,1].map(d=>sq(x+d,y+(p.color==='w'?1:-1))).filter(Boolean)
 for(const [a,b] of LAUF[p.type])for(let i=1;i<8;i++){const z=sq(x+a*i,y+b*i);if(!z)break;out.push(z);if('nk'.includes(p.type)||g.get(z))break}
 return out
}
const alle=(g,c)=>Object.values(g.SQUARES).filter(q=>g.get(q)?.color===c),deckt=(g,c,q)=>alle(g,c).filter(z=>sieht(g,z).includes(q))
const ist=(g,q,c,t)=>{const p=g.get(q);return !!p&&p.color===c&&(!t||t.includes(p.type))}
const wert=(g,c)=>alle(g,c).reduce((n,q)=>n+{p:1,n:3,b:3,r:5,q:9,k:0}[g.get(q).type],0)
// Hinter der Figur auf a steht aus Sicht von z in gerader Linie die Figur t
function fessel(g,z,a,t){const [x,y]=xy(z),[u,v]=xy(a),dx=Math.sign(u-x),dy=Math.sign(v-y),c=g.get(z).color;if(!sieht(g,z).includes(a)||!g.get(a)||g.get(a).color===c)return false
 for(let i=1;;i++){const q=sq(u+dx*i,v+dy*i);if(!q)return false;const p=g.get(q);if(p)return p.color!==c&&t.includes(p.type)}}
const P={}
const regel=(namen,f)=>namen.split(' ').forEach(n=>{(P[n]||=[]).push(f)})
// x: vor, g nach dem Zug, m der Zug, c wer zieht, e der andere, z Zielfeld, sees sieht die gezogene Figur, a/b/d Felder im Text
regel('gegen gegenw auf',x=>ist(x.g,x.a,x.e)&&deckt(x.g,x.c,x.a).length>0&&x.m.piece==='p')
regel('att att2 druck lgreift fern greift seite basis kga4 weichatt datt ddruck tatt dam1 fro2 fra3',x=>ist(x.g,x.a,x.e)&&x.sees(x.a))
regel('beides',x=>ist(x.g,x.a,x.c)&&x.sees(x.a)&&ist(x.g,x.b,x.e)&&x.sees(x.b))
regel('def def2 halt halt2 kette nhalt ldeckt lhalt le3 ddeckt drueck zurhalt tro3 gro2 scho4 stuetzt stuetzt2 offen kga2 phi1 f3',x=>ist(x.g,x.a,x.c)&&x.sees(x.a))
regel('nhalt',x=>ist(x.g,x.a,x.c,'n'))
regel('fra4',x=>ist(x.g,x.a,x.c)&&deckt(x.g,x.c,x.a).some(q=>x.g.get(q).type==='k'))
regel('d5 wacht wacht2 wacht3 kontr kontr2 raumk fern2 fern3 fbauer bremst lwacht verh ziel visier schwach koenig alt1 nc31 bereit hilft hilft2 car7 car1 vor vorw fra1',x=>x.sees(x.a))
regel('nc31',x=>x.sees(x.b))
regel('schwach',x=>x.a==='f7'&&ist(x.g,'f7','b','p'))
regel('koenig',x=>deckt(x.g,'b',x.a).some(q=>x.g.get(q).type==='k'))
regel('ziel fern',x=>x.m.piece==='b')
// Ein Bauer kann wirklich noch dorthin ziehen
regel('bereit hilft hilft2 car1 vor vorw fra1 thilft thilft2 hol1 sla1 sla2',x=>{const [u,v]=xy(x.a),c=/sla/.test(x.k)?'b':x.c;return !ist(x.g,x.a,c,'p')&&Array.from({length:3},(_,i)=>sq(u,v+(c==='w'?-1:1)*(i+1))).some(q=>q&&ist(x.g,q,c,'p'))})
regel('thilft thilft2 hol1',x=>x.z[0]===x.a[0]||x.sees(x.a)||x.k==='hol1')
regel('sla2',x=>x.sees(x.a)&&ist(x.g,x.b,'b','p'))
regel('jagt jagtn wie1 car3 lspringer lattr tro1',x=>ist(x.g,x.a,x.e,'n')&&x.sees(x.a))
regel('fro4 pir2',x=>ist(x.g,x.a,x.e,'n'))
regel('jagtl konter ltausch',x=>ist(x.g,x.a,x.e,'b')&&x.sees(x.a))
regel('frage',x=>x.sees('b4')&&ist(x.g,'b4',x.e,'b'))
regel('jagtq dame eng3',x=>ist(x.g,x.a,x.e,'q')&&x.sees(x.a))
regel('lar2',x=>x.v.in_check()&&x.sees('h4')&&ist(x.g,'h4',x.e,'q'))
regel('stuetze stuetze2',x=>ist(x.g,x.a,x.e,'n')&&x.sees(x.a)&&ist(x.g,x.b,x.e)&&sieht(x.g,x.a).includes(x.b))
regel('pin',x=>ist(x.g,x.a,x.e,'n')&&fessel(x.g,x.z,x.a,'q'))
regel('pink pinv',x=>ist(x.g,x.a,x.e,'n')&&fessel(x.g,x.z,x.a,'k')&&sieht(x.g,x.a).includes(x.b))
regel('pink',x=>ist(x.g,x.b,x.e));regel('pinv',x=>!ist(x.g,x.b,x.e))
regel('scho3',x=>ist(x.g,x.a,x.e,'p')&&fessel(x.g,x.z,x.a,'k'));regel('scho5',x=>ist(x.g,x.a,x.e,'p')&&fessel(x.g,x.z,x.a,'q'))
regel('frei scho4',x=>alle(x.v,x.e).some(q=>alle(x.v,x.c).some(a=>'np'.includes(x.v.get(a).type)&&fessel(x.v,q,a,'qk'))))
regel('unter',x=>x.sees(x.a)&&ist(x.g,x.b,x.e,'n')&&sieht(x.g,x.a).includes(x.b))
regel('schach',x=>x.sees(x.a)&&alle(x.v,x.e).some(q=>x.v.get(q).type==='q'&&sieht(x.v,q).includes(x.a)))
regel('f3',x=>x.sees(x.b))
// Der Weg des Läufers: Er sieht das Feld, das der Bauer gerade verlassen hat
regel('stuetzt stuetzt2',x=>ist(x.g,x.b,x.c,'b')&&sieht(x.g,x.b).includes(x.m.from))
regel('weg weg2 mitte car8 nc33',x=>ist(x.g,x.a,x.c,'b')&&sieht(x.g,x.a).includes(x.m.from))
regel('car8',x=>sieht(x.g,x.a).includes(x.b)&&ist(x.g,x.b,x.c,'p'))
regel('offen car1 phi1 fra1',x=>ist(x.g,x.b,x.c,'b'));regel('offen car1',x=>!ist(x.g,x.c==='w'?'e3':'e6',x.c,'p'));regel('fra1',x=>x.z==='e6')
regel('fi fi2 ruhig sok1',x=>alle(x.g,x.c).some(q=>x.g.get(q).type==='b'&&sieht(x.g,q).includes(x.a)&&!x.g.get(x.a)))
regel('lang lang2',x=>x.m.piece==='b'&&['b2','g2','b7','g7'].includes(x.z));regel('lang',x=>/[gG]/.test(x.z[0])&&/[KQkq]/.test(x.g.fen().split(' ')[2]))
regel('fi2 lang2',x=>x.vorher.some(k=>/^(fi|fi2|lang|ruhig|sok1)$/.test(k)))
regel('oo oo2 fra4',x=>/^O-O/.test(x.m.san));regel('oo2',x=>x.vorher.some(k=>/^(oo|fra4)$/.test(k)));regel('oo',x=>!x.vorher.some(k=>/^(oo|fra4)$/.test(k)))
regel('rochade rochade2 frei ldeckt lattr',x=>x.m.piece==='b'&&['f1','f8'].includes(x.vonAnfang)&&x.g.fen().split(' ')[2].includes(x.c==='w'?'K':'k'))
regel('rochade2',x=>x.vorher.includes('rochade'))
regel('vorher',x=>x.m.from[0]==='c'&&ist(x.g,x.c==='w'?'e2':'e7',x.c,'p'))
regel('lrueck',x=>{const [a,b]=xy(x.m.from),[c,d]=xy(x.z);return x.m.piece==='b'&&Math.abs(a-c)===Math.abs(b-d)})
regel('lzw',x=>x.v.in_check()&&alle(x.g,x.e).some(q=>x.g.get(q).type==='b'&&x.sees(q)))
regel('lgegen',x=>alle(x.g,x.e).some(q=>x.g.get(q).type==='b'&&Math.abs(xy(q)[0]-xy(x.z)[0])===Math.abs(xy(q)[1]-xy(x.z)[1])))
regel('zur lhol dhol bzur rus2 ska1 ska2 opfer opfers sok3 ueberl nim4 kat1 sla1 zweiter gru1 wie1 wol3 ben1 ben2 tauschd tauschc tauschcw car2',x=>x.m.captured==='p')
regel('zur',x=>x.m.piece==='n'&&/^[de][45]$/.test(x.z));regel('mittig',x=>x.m.piece==='n'&&/^[de][45]$/.test(x.z)&&deckt(x.v,x.e,x.m.from).length>0)
regel('rueck konter weichatt lweich lrueck kid1 fra5 lon1 nc32 kat2',x=>deckt(x.v,x.e,x.m.from).length>0)
regel('rus2',x=>!deckt(x.v,x.e,x.a).length);regel('rus1',x=>ist(x.g,x.a,x.c,'p')&&x.sees(x.b)&&ist(x.g,x.b,x.e))
regel('rus4',x=>{const d=sieht(x.g,x.z).find(q=>ist(x.g,q,x.e,'b'));return !!d&&sieht(x.g,d).includes(x.a)})
regel('opfer opfers',x=>wert(x.g,x.c)-wert(x.g,x.e)===1);regel('zweiter',x=>wert(x.g,x.c)-wert(x.g,x.e)===2)
regel('zur lhol dhol bzur ska2',x=>wert(x.g,'w')-wert(x.g,'b')===(x.name.includes('Englund')?1:0))
regel('doppel',x=>x.m.captured==='n'&&/^b/.test(x.folgt));regel('nimmtn',x=>x.m.captured==='n'&&deckt(x.v,x.e,x.m.from).length>0);regel('nim3',x=>alle(x.g,'w').filter(q=>x.g.get(q).type==='b').length===2&&alle(x.g,'b').filter(q=>x.g.get(q).type==='b').length===1)
regel('wacht2 wacht3 def2 kontr2 weg2 stuetzt2 thilft2 fern3 fia2 halt2',x=>x.vorher.includes(x.k.replace(/\d$/,''))||x.vorher.some(k=>/^(wacht|def|att|bereit|verh|erstn|schach|hilft)/.test(k)))
regel('wacht4',x=>['c3','f3'].every(q=>ist(x.g,q,'w','n'))&&['c6','f6'].every(q=>ist(x.g,q,'b','n')))
regel('vier2',x=>x.v.get('d8')?.type==='q'&&deckt(x.g,'b','d8').some(q=>x.g.get(q).type==='n')&&ist(x.g,'g5','w','b'));regel('vier3',x=>['c3','f3'].every(q=>ist(x.g,q,'w','n'))&&['c6','f6'].every(q=>ist(x.g,q,'b','n')))
regel('kga1 alb1 wol1 eng1 fro1',x=>x.m.piece==='p'&&deckt(x.g,x.e,x.z).length>0)
regel('kga1',x=>ist(x.g,x.a,x.e));regel('dam2 tro2 lar1',x=>x.g.in_check());regel('dam3 dam4',x=>x.m.piece==='b');regel('dam3',x=>ist(x.g,x.a,x.e,'b'));regel('dam4',x=>x.m.from===x.a&&deckt(x.g,x.c,x.a).some(q=>x.g.get(q).type==='n'))
regel('dd2',x=>ist(x.g,'e3','w','b')&&x.sees('e3')&&sieht(x.g,'e3').includes(x.a));regel('le3',x=>x.z==='e3')
regel('fra2',x=>x.z===x.b&&deckt(x.g,x.e,x.a).some(q=>x.g.get(q).type==='p'));regel('gru2 bot1 fia1 fia2',x=>x.z===x.a);regel('gru2',x=>x.sees(x.b)&&ist(x.g,x.b,x.c)&&ist(x.g,'f2','w','p'))
regel('fia1 fia2',x=>ist(x.g,x.b,x.c,'b')&&sieht(x.g,x.b).length>4);regel('bot1',x=>ist(x.g,'f2','w','p'))
regel('fra5',x=>ist(x.g,'c7','b','p')&&ist(x.g,'d4','w','p'));regel('car4',x=>ist(x.g,'g6','b','b')&&x.z==='h4');regel('car5',x=>!x.g.get(x.a)&&sieht(x.g,'g6').includes(x.a))
regel('sla3',x=>ist(x.g,x.a,'b','p')&&sieht(x.g,'f1').includes(x.a));regel('alt1',x=>sieht(x.g,'d8').includes(x.b));regel('nim2',x=>ist(x.g,x.a,'w','n')&&x.sees(x.a))
regel('nc32',x=>x.sees(x.a));regel('wol6',x=>sieht(x.g,x.z).includes(x.a));regel('wol5',x=>x.m.captured==='b'&&/^K/.test(x.folgt));regel('gro2',x=>ist(x.g,'f7','b','p'))
regel('sok2',x=>x.m.captured==='p'&&deckt(x.g,'w',x.b).length>0);regel('kia1 sym1',x=>!/[KQ]/.test(x.g.fen().split(' ')[2]));regel('lon1',x=>x.z==='g3'&&ist(x.g,'h2','w','p')&&ist(x.g,'h1','w','r'))
regel('kat2',x=>x.z[0]==='c');regel('vorbei',x=>x.m.piece==='p'&&!x.m.captured);regel('raum',x=>x.z==='e5');regel('basis',x=>ist(x.g,'e5','w','p')&&sieht(x.g,x.a).includes('e5'))
regel('tauschc tauschcw',x=>x.m.from[0]==='c'&&'de'.includes(x.z[0]));regel('zwei zweis',x=>['d','e'].every(f=>ist(x.g,f+(x.c==='w'?4:5),x.c,'p')));regel('platzs platzw e5 kia2',x=>/^[de][45]$/.test(x.z));regel('breit',x=>alle(x.g,'w').filter(q=>/^[cdef][45]$/.test(q)&&x.g.get(q).type==='p').length>1)

const TEXTE=Object.fromEntries(fs.readFileSync(path.join(ROOT,'l10n/texts.csv'),'utf8').split('\n').filter(l=>l.startsWith('zug.')).map(l=>[l.slice(4,l.indexOf(',')),l]))
test('Jeder Zug jeder Eröffnung hat eine Erklärung',()=>{
 assert.equal(LINES.length,59)
 for(const l of LINES){const m=l.ch?.m||l.zug;assert.equal(m?.length,l.san.length,l.name);for(const [i,z] of m.entries())assert.ok(z,l.name+' '+l.san[i])}
})
test('Alle Texte sind da, und keiner bleibt übrig',()=>{
 const da=new Set(LINES.flatMap(l=>l.zug||[]).map(z=>z.split(' ')[0]))
 assert.deepEqual([...da].filter(k=>!TEXTE[k]),[]);assert.deepEqual(Object.keys(TEXTE).filter(k=>!da.has(k)),[])
})
test('Die Erklärungen stimmen am Brett',()=>{
 const falsch=[]
 for(const l of LINES.filter(l=>l.zug)){
  const v=new Chess(),g=new Chess(),her={},vorher=[]
  l.uci.forEach((u,i)=>{
   const m=g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]}),[k,a,b,d]=l.zug[i].split(' ')
   const z=m.to;her[z]=her[m.from]||m.from;delete her[m.from]
   const x={v,g,m,c:m.color,e:m.color==='w'?'b':'w',z,k,a,b,d,vorher,vonAnfang:her[z],folgt:l.san[i+1]||'',name:l.name,sees:q=>sieht(g,z).includes(q)}
   for(const [j,f] of (P[k]||[]).entries())if(!f(x))falsch.push(`${l.name} ${i+1}. ${l.san[i]}: ${l.zug[i]} (${j})`)
   // Zweimal derselbe Satz in einer Eröffnung klänge wie ein Automat.
   if(vorher.includes(l.zug[i])&&l.zug[i]===l.zug[i-1])falsch.push(`${l.name} ${i+1}. doppelt: ${l.zug[i]}`)
   vorher.push(k);v.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]})
  })
 }
 assert.deepEqual(falsch,[])
})
