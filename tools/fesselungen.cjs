/* Leichte Fesselungen. Der Grundbestand nimmt sie in der Reihenfolge des Pools, und dort sind sie fast alle schwer: Bei „Absolute Fesselung
   nutzen“ lagen 2 von 30 unter 1200, gerade dort, wo man das Motiv lernt. Genommen wird nur, was die Fesselung am Brett wirklich zeigt:
   Der erste eigene Zug stellt sie her, und der zweite holt die gefesselte Figur oder was dahinter steht. Das Etikett der Sammlung genügt nicht. */
const {Chess}=require('../src/vendor/chess.js')
const MAX=1250,WANT=20,WERT={p:1,n:3,b:3,r:5,q:9,k:100},F='abcdefgh'
const RICHTUNG=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]
// Was die Figur auf `von` fesselt: [Feld der gefesselten Figur, ihr Buchstabe, Feld dahinter, Figur dahinter]
function fesselt(g,von){
 const p=g.get(von),x=F.indexOf(von[0]),y=+von[1]-1
 if(!p||!'brq'.includes(p.type))return []
 return RICHTUNG.filter(([a,b])=>p.type==='q'||(p.type==='b')===!!(a&&b)).flatMap(([a,b])=>{
  const hit=[]
  for(let i=x+a,j=y+b;i>=0&&i<8&&j>=0&&j<8&&hit.length<2;i+=a,j+=b){const s=F[i]+(j+1),q=g.get(s);if(q)hit.push([s,q])}
  const [v,h]=hit
  return h&&v[1].color!==p.color&&h[1].color!==p.color&&'nbrq'.includes(v[1].type)&&WERT[h[1].type]>WERT[v[1].type]?[[v[0],v[1].type,h[0],h[1].type]]:[]
 })
}
module.exports=function(deck,pool,reserved){
 const used=new Set(Object.values(deck).flat().map(r=>r[0]))
 const play=(g,u)=>g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||'q'})
 for(const r of pool.filter(r=>r[4].split(' ').includes('pin')&&r[3]<=MAX&&!reserved.has(r[0])&&!used.has(r[0])).sort((a,b)=>a[3]-b[3]||(a[0]<b[0]?-1:1))){
  const line=r[2].split(' '),g=new Chess(r[1])
  if(line.length<4||!line.every((u,i)=>i>1||play(g,u)))continue
  const zu=line[3].slice(2,4),f=fesselt(g,line[1].slice(2,4)).find(f=>zu===f[0]||zu===f[2])
  if(!f)continue
  const id=f[3]==='k'?18:25
  if(deck[id].filter(x=>x[3]<=MAX).length<WANT)deck[id].push(r.slice(0,4))
 }
}
module.exports.fesselt=fesselt
