/* Die Stimme spricht Züge und Felder nicht mit. Ein Satz wie „Du kannst zurückschlagen: Sxe5“ hinge dann in der Luft.
   Geprüft: Die eigenen Sätze der Trainer in Taktik und „Deine Fehler“ kommen ganz ohne Zug und Feld aus, in allen Sprachen.
   Und alles, was auf der Sprechliste steht, ist ein ganzer Satz. */
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const B=require('./brettsaetze.cjs'),R=path.join(__dirname,'..')
function csv(p){const rows=[[]];let f='',q=false;const s=fs.readFileSync(path.join(R,p),'utf8');for(let i=0;i<s.length;i++){const c=s[i];if(q){if(c!=='"')f+=c;else if(s[i+1]==='"'){f+=c;i++}else q=false}else if(c==='"')q=true;else if(c===','){rows.at(-1).push(f);f=''}else if(c==='\n'){rows.at(-1).push(f);f='';rows.push([])}else if(c!=='\r')f+=c}return rows.filter(r=>r.length>1)}
const [KOPF,...ZEILEN]=csv('l10n/texts.csv'),SPR=KOPF.slice(1),T=Object.fromEntries(ZEILEN.map(r=>[r[0],Object.fromEntries(SPR.map((l,i)=>[l,r[i+1]]))]))
const TRAINER=['theo','erna','gustav','fridolin','irina'],ZIELE=['mate','mate1','win','tempo','defend','trade','improve','promote','think']
// Zu jedem Moment die Schlüssel der fünf Trainer. Bei den Fragen (goal) ist Theos Satz zugleich der allgemeine.
const MOMENTE={}
for(const z of ZIELE)MOMENTE['goal.'+z]=w=>'goal.'+z+(w==='theo'?'':'.'+w)
for(const k of ['acht.mate','acht.frei','acht.win','acht.defend','acht.tempo','acht.trade','acht.improve','acht.promote','tipp.check','tipp.take','tipp.back','tipp.loes','tipp.no','tipp.game','tipp.att','rt.tausch','own.ok','own.alt','tn.square','tn.und','tn.mattweg','tn.oh','tn.allein.q','tn.allein.r','tn.allein.b','tn.allein.n'])MOMENTE[k]=w=>k+'.'+w
for(const k of ['pa.krit','pa.nochmal','pa.nix','pa.start','pa.lern','pa.ende','pa.flug.begeistert','pa.flug.nachdenklich','pa.flug.besorgt'])MOMENTE[k]=w=>k+'.'+w
for(const a of ['glatt','miss','tipp','zu'])MOMENTE['fin.'+a]=w=>'fin.'+w+'.'+a
for(const c of ['miss','rush','calc','wert','plan'])MOMENTE['rf.a.'+c]=w=>'rf.a.'+c+'.'+w
for(const a of ['ja','anfang','bauch'])MOMENTE['rf.a.lob.'+a]=w=>'rf.a.lob.'+a+'.'+w
const alle=k=>['','.2','.3'].map(x=>k+x).filter(x=>T[x]),ENDE=/[.!?…。！？]["“”»」]?$/
test('Zu jedem Moment hat jeder Trainer einen eigenen Satz, in allen Sprachen',()=>{
 for(const [m,k] of Object.entries(MOMENTE))for(const l of SPR){
  const saetze=TRAINER.flatMap(w=>{const L=alle(k(w)).map(x=>T[x][l]);assert.ok(L.length&&L.every(Boolean),`${m} ${w} ${l}: fehlt`);return L})
  assert.equal(new Set(saetze).size,saetze.length,`${m} ${l}: zwei Sätze sind gleich`)
 }
})
test('Diese Sätze nennen weder Zug noch Feld und sind ganze Sätze',()=>{
 for(const k of Object.values(MOMENTE).flatMap(f=>TRAINER.flatMap(w=>alle(f(w)))))for(const l of SPR){
  const t=T[k][l];assert.doesNotMatch(t,/[{}#]|\b[a-h][1-8]\b/,`${k} ${l}`);assert.match(t,ENDE,`${k} ${l}`);assert.doesNotMatch(t,/[:：]\s*$/,`${k} ${l}`)
  // Drei Zeilen in der Blase am Handy
  if(l==='de')assert.ok(t.length<=100,`${k}: ${t.length} Zeichen`)
 }
})
test('Vor dem gezeigten Zug steht ein ganzer Satz',()=>{
 for(const l of SPR){const s=TRAINER.map(w=>T['pa.besser.'+w][l]);assert.equal(new Set(s).size,5,l)
  for(const t of s){assert.match(t,/^[^{}:：]{4,}\s?[:：]\s?\{m\}[.。]$/,l+': '+t);if(l==='de')assert.doesNotMatch(t,/\b(war|ist|nach|auf|mit|wäre):/,t)}}
})
test('Fridolin siezt, die anderen duzen',()=>{
 for(const f of Object.values(MOMENTE)){
  for(const k of alle(f('fridolin')))assert.doesNotMatch(T[k].de,/\b(du|dir|dich|dein\w*)\b/i,k)
  for(const w of TRAINER)if(w!=='fridolin')for(const k of alle(f(w)))assert.doesNotMatch(T[k].de,/\b(Ihnen|Ihr\w*)\b/,k)
 }
})
// In der Partieanalyse folgt der Zug hinter dem Doppelpunkt. Davor steht trotzdem immer ein ganzer Satz.
const ANA=ZEILEN.map(r=>r[0]).filter(k=>k.startsWith('ana.'))
test('Partieanalyse: Fehler, ungenau, verpasstes Matt und starker Zug klingen bei jedem Trainer anders',()=>{
 for(const k of ['played','inexact','missed','stark'])for(const l of SPR)assert.equal(new Set(TRAINER.map(w=>T['ana.'+k+'.'+w][l])).size,5,k+' '+l)
})
test('Partieanalyse: Jeder Satz steht auch ohne den Zug für sich, Fridolin siezt',()=>{
 assert.ok(ANA.length>=35)
 for(const k of ANA)for(const l of SPR){const t=T[k][l];assert.match(t,/^[^{}:：]{4,}\s?[:：]\s?\{\w+\}[.。]$/,k+' '+l);if(l==='de')assert.doesNotMatch(t,/(?<!\p{L})(war|ist|nach|auf|mit|wäre|droht|schlagen):/u,k)}
 for(const k of ANA)if(k.endsWith('.fridolin'))assert.doesNotMatch(T[k].de,/\b(du|dir|dich|dein\w*)\b/i,k);else assert.doesNotMatch(T[k].de,/\b(Ihnen|Ihr\w*)\b/,k)
 // Redet der gemeinsame Satz jemanden an, hat Fridolin seinen eigenen.
 for(const k of ANA)if(k.split('.').length===2&&/\b(du|dir|dich|dein\w*)\b/i.test(T[k].de))assert.ok(T[k+'.fridolin'],k)
})
test('Lernkarten: Beispiel, Ausnahme und Merksatz klingen bei jedem Trainer anders, die Einschränkung steht als eigener Satz da',()=>{
 for(const k of ['bsp','aus','ausw','mind'])for(const l of SPR){
  const s=TRAINER.map(w=>T['lk.'+k+'.'+w][l]);assert.equal(new Set(s).size,5,k+' '+l)
  for(const t of s){if(k==='bsp'||k==='ausw')assert.doesNotMatch(t,/\{/);else assert.match(t,/^[^{}:：]+[.!。！] ?\{t\}/,k+' '+l+': '+t);assert.match(t.replace(/ ?\{t\}$/,''),ENDE,t)}
 }
 for(const w of TRAINER)for(const k of ['bsp','aus','ausw','mind'])assert.doesNotMatch(T['lk.'+k+'.'+w].de,w==='fridolin'?/\b(du|dir|dich|dein\w*)\b/i:/\b(Ihnen|Ihr\w*)\b/,w)
})
test('Kein gesprochener Satz endet mit einem Doppelpunkt',()=>assert.deepEqual(Object.keys(B.GESPROCHEN).filter(k=>/[:：]$/.test(B.GESPROCHEN[k])),[]))
test('Auf der Sprechliste steht nichts, was in der Luft endet',()=>{
 // Diese Wörter verlangen danach noch etwas: „Kann dein Gegner danach auf“, „Der Springer deckt den“
 const HAENGT=/(?<!\p{L})(auf|nach|von|mit|gegen|durch|für|zwischen|und|dem|den|des|zum|zur)[.!?]$/iu
 // Als abgetrennte Vorsilbe stehen „auf“, „nach“, „mit“ und „durch“ zu Recht am Ende: „Auf den passt gerade keiner auf.“, „Zähl nach.“
 const verb=/(?<!\p{L})(pass|zähl|rechn|hör|gib|geb|geh|komm|fäll|fall|mach|wach|lös|steh|räum|bau|nimm|nehm|klopf|heb|halt|hält|schau|stell|spiel|denk|zieh|deck|lauf|läuf|hilf|half|kling|kämpf|taucht|tauch|find|setz|sperr|les|lies|führ|reiß|ging|wart|nahm|gab|blick|fühl|frag|bring|wirk|red)\p{L}*(?!\p{L})/iu
 const offen=[];for(const z of fs.readFileSync(B.ZIEL,'utf8').split('\n')){
  const m=/^[a-z]+: (?:\[[a-z ,]+\] )?(.+)/.exec(z);if(!m||m[0].startsWith('zeigt'))continue
  // Einzelne Wörter und Felder, aus denen ein Zug zusammengesetzt wird
  if(/^(\S+( \S+)?)[,.]$/.test(m[1])||/ schlägt,$/.test(m[1]))continue
  // Eine Überschrift, danach folgt der Merksatz
  if(m[1]==='Zum Merken:')continue
  if(/[:,]$/.test(m[1])||HAENGT.test(m[1])&&!(/(auf|nach|mit|durch)[.!?]$/i.test(m[1])&&verb.test(m[1])))offen.push(m[1])
 }
 assert.deepEqual([...new Set(offen)],[])
})
