// Die Aufteilung darf keinen Test verlieren, doppeln oder zu ungleich verteilen.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const {AUS,units,split,pick}=require('./gruppen.cjs')
const flow=fs.readFileSync(path.join(__dirname,'../.github/workflows/check.yml'),'utf8')
const ids=list=>list.map(u=>u.id).sort()
test('Jede Testdatei gehört genau zu einer Gruppe',()=>{
 const files=fs.readdirSync(__dirname).filter(f=>f.endsWith('-browser.cjs')).map(f=>f.slice(0,-12)).filter(n=>!AUS.includes(n))
 assert.ok(files.length>=21)
 for(const n of [1,2,3,4,5]){
  const all=split(n).flat();assert.deepEqual(ids(all),ids(units()),n+' Gruppen')
  for(const f of files)assert.equal(all.filter(u=>u.name===f).length,1,f)
 }
})
test('Ansichten, Prolog und Breitenwechsel sind dabei',()=>assert.deepEqual(['ansichten','prolog','breiten'].map(a=>units().filter(u=>u.art===a).length),[8,1,1]))
test('GitHub startet genau die Gruppen, in die aufgeteilt wird',()=>{
 const list=JSON.parse(/teil: (\[[\d, ]+\])/.exec(flow)[1]),n=+/design-browser\.cjs --teil \$\{\{ matrix\.teil \}\}\/(\d+)/.exec(flow)[1]
 assert.deepEqual(list,Array.from({length:n},(_,i)=>i+1))
 const sums=split(n).map(g=>g.reduce((a,u)=>a+u.s,0));assert.ok(Math.max(...sums)<=1.25*Math.min(...sums),'Zu ungleich: '+sums)
})
test('Eine falsche Angabe fällt auf, statt still nichts zu prüfen',()=>{for(const bad of ['5/4','0/4','2','a/b','2/0'])assert.throws(()=>pick(bad),/Gruppe als/)})
