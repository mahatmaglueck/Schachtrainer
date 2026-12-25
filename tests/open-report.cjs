/* SPDX-License-Identifier: AGPL-3.0-or-later
   1.72.0 (21): Bericht über die offenen Stellungen.
   Zählt eigenständige Stellungen je Motiv und Farbe (Spiegelungen zählen nicht), meldet Dubletten und gesperrte Prüfstellungen,
   prüft legale Varianten (akzeptierte Lösungen, plausible Fehlentscheidung, belegte Antwort) und simuliert 30 Tage Auswahl.
   Aufruf: node tests/open-report.cjs [--quiet] */
'use strict'
const assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),vm=require('vm')
const ROOT=path.join(__dirname,'..'),quiet=process.argv.includes('--quiet')
const {Chess}=require(path.join(ROOT,'src/vendor/chess.js'))
const ctx={Chess,START_FEN:'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',HJ:{s:{}},TODAY:'2026-03-01'}
ctx.mvUci=(g,u)=>g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||'q'})
vm.createContext(ctx)
const rd=f=>fs.readFileSync(path.join(ROOT,'src/app',f),'utf8').replace(/\bconst (\w+) ?=/g,'var $1=')
vm.runInContext(rd('52-wiederholung.js').split('\n').filter(l=>!/^(const|var) STUDY_(GAPS|UP)/.test(l)||true).join('\n')
 .replace(/function studySchedAll[\s\S]*$/,''),ctx)
vm.runInContext(rd('52b-offen-daten.js')+'\n'+rd('53-offen.js'),ctx)
vm.runInContext("var hjToday=()=>TODAY",ctx)
const key=f=>f.split(' ').slice(0,4).join(' '),out=s=>{if(!quiet)console.log(s)}
const {OPEN,OPEN_THEMES}=ctx
// 1. Zählung eigenständiger Stellungen
const fam={};for(const o of Object.values(OPEN))(fam[o.fam]||=[]).push(o)
const count={};for(const t of OPEN_THEMES)count[t]={w:0,b:0}
for(const list of Object.values(fam)){const o=list[0],side=ctx.openBoard(o.id).turn();count[o.theme][side]++}
out('Eigenständige Stellungen je Motiv (Weiß/Schwarz am Zug):')
for(const t of OPEN_THEMES){out(`  ${t.padEnd(9)} ${count[t].w+count[t].b}  (${count[t].w}/${count[t].b})`);assert.ok(count[t].w+count[t].b>=10,t+': mindestens zehn');assert.ok(count[t].w>=4&&count[t].b>=4,t+': beide Farben')}
const total=Object.keys(fam).length;out('  gesamt    '+total);assert.ok(total>=70)
// 2. Dubletten (Stellung, auch über Spiegelungen) und gesperrte Prüfstellungen
const practice=fs.readFileSync(path.join(ROOT,'docs/praxistest/praxistest-aufgaben.pgn'),'utf8')
const locked=new Set(JSON.parse(fs.readFileSync(path.join(ROOT,'data/praxistest-gesperrt.json'),'utf8')).map(key))
for(const m of practice.matchAll(/\[FEN "([^"]+)"\]/g))locked.add(key(m[1]))
const seen=new Map();let dup=0
for(const o of Object.values(OPEN)){
 const g=ctx.openBoard(o.id),k=key(g.fen()),m=key(ctx.openMirrorFen(g.fen()))
 for(const x of [k,m])if(seen.has(x)&&OPEN[seen.get(x)].fam!==o.fam){dup++;out('  Dublette: '+o.id+' = '+seen.get(x))}
 seen.set(k,o.id)
 assert.ok(!locked.has(k)&&!locked.has(m),'gesperrte Prüfstellung im Training: '+o.id)
}
assert.equal(dup,0,'keine Dubletten');out('Dubletten: 0 · gesperrte Prüfstellungen im Training: 0')
// 3. Legale Varianten und Einstufung (nur die erzeugten Einträge tragen dokumentierte Lösungen)
for(const x of ctx.OPEN_MORE){
 const g=new Chess();assert.ok(g.load(x.fen),x.id+' FEN')
 assert.ok(!g.in_check()&&!g.game_over(),x.id)
 const o=OPEN[x.id],sp=ctx.openSplit(g,o)
 assert.deepEqual(sp.good.slice().sort(),x.ok,x.id+': akzeptierte Lösungen')
 assert.ok(sp.bad.includes(x.wrong),x.id+': plausible Fehlentscheidung ist ein Fehler')
 const j=ctx.openJudge(g,o,x.wrong);assert.equal(j.reply||null,x.reply,x.id+': belegte Antwort')
 if(x.reply){const a=new Chess(x.fen);ctx.mvUci(a,x.wrong);const r=a.moves({verbose:true}).find(m=>m.from+m.to===x.reply);assert.ok(r&&(r.captured||r.san.endsWith('#')),x.id+': Antwort widerlegt')}
 assert.ok([1,2,3].includes(x.lvl)&&/^(puzzle|opening):/.test(x.src),x.id)
}
out('Legale Varianten geprüft: '+ctx.OPEN_MORE.length)
// 4. Simulation über 30 Tage: wann und warum kehrt eine Aufgabe wieder?
let seed=7;const rnd=()=>(seed=(seed*1103515245+12345)%2147483648)/2147483648
const day=d=>{const t=new Date(2026,2,1+d);return t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0')}
ctx.HJ.s={study:{}};const log=ctx.HJ.s.study,reasons={new:0,due:0,known:0};let immediate=0,prev=[]
out('Simulation (eine Runde pro Tag, erste Entscheidung zufällig: 60 % richtig, 25 % mit Hilfe, 15 % falsch):')
for(let d=0;d<30;d++){
 ctx.TODAY=day(d)
 const before=Object.fromEntries(Object.keys(OPEN).map(id=>[id,ctx.openWhy(id,ctx.TODAY)]))
 const ids=ctx.openRound(ctx.TODAY),line=[]
 assert.equal(new Set(ids.map(id=>OPEN[id].theme)).size,3,'drei verschiedene Motive')
 for(const id of ids){
  const why=before[id];reasons[why]++
  // Unmittelbare Wiederholung nur, wenn es für das Motiv keine unbekannte Stellung mehr gibt
  if(prev.includes(id)||Object.keys(OPEN).some(x=>OPEN[x].fam===OPEN[id].fam&&x!==id&&prev.includes(x))){
   const unseen=Object.keys(OPEN).some(x=>OPEN[x].theme===OPEN[id].theme&&before[x]==='new')
   if(unseen)immediate++
  }
  const r=rnd(),res=r<.6?'good':r<.85?'help':'bad',e=log.mixed?.[id]
  ;(log.mixed||={})[id]=e?{...e,solved:ctx.TODAY,...(res==='good'?{solo:ctx.TODAY}:{})}:{first:res==='help'?'good':res,day:ctx.TODAY,help:res==='help',solved:ctx.TODAY,...(res==='good'?{solo:ctx.TODAY}:{})}
  line.push(`${id}(${why}${why==='due'?': '+e.first+(e.help?'+Hilfe':'')+' am '+e.day:''})→${res}`)
 }
 prev=ids;out(`  Tag ${String(d+1).padStart(2)}: ${line.join(' · ')}`)
}
out(`Gründe: neu ${reasons.new}, fällig ${reasons.due}, bekannt ${reasons.known} · vermeidbare unmittelbare Wiederholungen: ${immediate}`)
assert.equal(immediate,0,'keine vermeidbare unmittelbare Wiederholung')
assert.ok(reasons.due>0,'fällige Wiederholungen kommen vor')
console.log('PASS: offene Stellungen ('+total+' eigenständig, '+Object.keys(OPEN).length+' Aufgaben), Varianten, 30-Tage-Simulation')
// 90 Tage einschließlich der Phase nach Erschöpfung des neuen Vorrats.
for(const mode of ['solo','help','mixed']){
 const mixed={},last=new Map(),tail=new Set(),counts=new Map()
 ctx.HJ.s={study:{mixed}}
 for(let d=0;d<90;d++){
  const t=day(d),ids=ctx.openRound(t)
  assert.equal(new Set(ids.map(id=>OPEN[id].theme)).size,3)
  for(const id of ids){
   const f=OPEN[id].fam
   if(last.has(f))assert.ok(d-last.get(f)>=2)
   last.set(f,d);if(d>=60)tail.add(f)
   counts.set(f,(counts.get(f)||0)+1)
   const solo=mode==='solo'||mode==='mixed'&&rnd()<.6
   const r=mixed[id]||={first:'good',help:!solo,day:t}
   ctx.openRecord(r,t,solo);r.solved=t;if(solo)r.solo=t
  }
 }
 assert.equal(last.size,total)
 assert.ok(tail.size>=42,mode+' zu einseitig: '+tail.size)
 assert.ok(Math.min(...counts.values())>=2)
 console.log(mode,tail.size,'verschiedene Stellungen an Tag 61–90')
}
const record={first:'bad',day:day(0),help:true}
for(const [d,solo,gap] of [[0,false,2],[2,true,4],[6,true,8],[14,true,16],[30,true,30],[60,false,2]]){
 ctx.openRecord(record,day(d),solo);ctx.openRecord(record,day(d),!solo)
 assert.equal(record.due,day(d+gap))
}
assert.equal(record.attempts,6);assert.equal(record.day,day(0));assert.equal(record.first,'bad')
