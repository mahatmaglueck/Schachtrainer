// node tools/stellungskatalog.cjs > stellungen.jsonl
// Vollständiger Export zum Prüfen. Kein Schreibzugriff auf den Bestand oder auf Konten.
const {Chess}=require('../src/vendor/chess.js')
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const skills=require('../data/skills.json'),deck=require('../data/learning-deck.json')
const ctx={window:{},Chess,LP_SKILLS:skills}
for(const file of ['js/l10n-texts.js','src/app/59-karten.js','src/app/60-transfer.js']){
 vm.runInNewContext(fs.readFileSync(__dirname+'/../'+file,'utf8'),ctx)
}
const T=k=>ctx.window.ST_L10N.t[k]?.de
ctx.T=T
const move=(g,u)=>g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||'q'})
const positions=new Map(),items=[]
for(const [id,rows] of Object.entries(deck)){
 const s=skills[id-1]
 assert(s&&T(s.label))
 for(const row of rows){
  const [key,fen,line,rating,kind,answers]=row
  const g=new Chess(),[first,...solution]=line.split(' ')
  assert(g.load(fen)&&move(g,first)&&solution.length,key)
  const start=g.fen(),signature=start.split(' ').slice(0,4).join(' ')
  positions.set(signature,(positions.get(signature)||0)+1)
  for(const u of answers||[])assert(move(new Chess(start),u),key+' '+u)
  for(const u of solution)assert(move(g,u),key+' '+u)
  const goal={take:'lp.take',hold:'lp.hold',plan:'lp.central',develop:'lp.central',isolated:'lp.isolated'}[kind]
  items.push({key,skill:s.id,active:ctx.lpActive(+id,row),goal:T(s.label),requires:s.requires,stage:s.stage,rating,
   fen:start,previous:first,signature,side:start.split(' ')[1],prompt:T(goal||s.label),solution,alternatives:answers||[],
   explanation:ctx.lpIntroduction(+id)||null,counterexample:null,automatic:ctx.lpMeasurable(+id),
   source:/^(school|drill)-/.test(key)?'Schachtrainer':s.sources,legal:true,review:{by:null,date:null,result:'offen'}})
 }
}
assert.equal(new Set(items.map(x=>x.skill)).size,48)
for(const x of items){
 x.uses=positions.get(x.signature)
 if(!process.argv.includes('--check'))console.log(JSON.stringify(x))
}
console.error(items.length+' Zuordnungen, '+positions.size+' verschiedene Stellungen, '+items.filter(x=>x.active).length+' aktive Zuordnungen. Fachprüfung offen.')
