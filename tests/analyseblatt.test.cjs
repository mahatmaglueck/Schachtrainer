/* Analyse eines Dozenten: PGN mit Kommentaren, Zeichen, Varianten, Feldern und Pfeilen lesen und wieder schreiben. Was hinausgeht, muss jedes andere Schachprogramm lesen können. */
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const R=path.join(__dirname,'..'),lies=f=>fs.readFileSync(path.join(R,f),'utf8')
const x=vm.createContext({module:{},exports:{}});vm.runInContext(lies('src/vendor/chess.js')+';this.Chess=typeof Chess==="undefined"?exports.Chess:Chess',x)
vm.runInContext(`const mvUci=(g,u)=>g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||'q'}),esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');`+lies('src/app/65j-analyseblatt.js')+`;Object.assign(globalThis,{daLesen,daSchreiben,daPartien,daFlach,daBaum,daNeu,daZug,daHaupt,daHauptlinie,daAst,daNachVorn,daWeg,daHtml,daRein,daAlle})`,x)
const j=y=>JSON.parse(JSON.stringify(y)),flach=r=>j(x.daFlach(r.w))
const PGN=`[Event "Vereinsabend"]
[White "Ben"]
[Black "Ada \\"die Schnelle\\""]
[Date "2026.12.29"]
[Result "1-0"]

{Eine lehrreiche Partie.} 1. e4 {[%clk 0:05:00]} e5 2. Nf3 Nc6 3. Bc4 Nf6 4. Ng5 d5 5. exd5 Nxd5? { Sieht natürlich aus,
aber jetzt geht Sxf7. [%csl Gf7,Rd5][%cal Gg5f7] } (5... Na5! 6. Bb5+ c6 7. dxc6 bxc6 (7... Bd7?! 8. cxd7+) 8. Be2) ({Auch gespielt:} 5... b5 $5)
6. Nxf7 $3 Kxf7 7. Qf3+ Ke6 8. Nc3 1-0
`
test('Alles kommt an und geht genauso wieder hinaus',()=>{
 const r=x.daLesen(PGN);assert.equal(typeof r,'object',String(r));assert.equal(r.fehlt,0)
 assert.deepEqual(j(r.info),{white:'Ben',black:'Ada "die Schnelle"',event:'Vereinsabend',date:'2026.12.29',result:'1-0'})
 const L=flach(r),n=u=>L.find(y=>y[1]===u);assert.deepEqual(L[0],[-1,'','','Eine lehrreiche Partie.',''])
 assert.deepEqual(n('f6d5').slice(2),['?','Sieht natürlich aus, aber jetzt geht Sxf7.','Gf7 Rd5 Gg5f7']);assert.equal(n('c6a5')[2],'!');assert.equal(n('g5f7')[2],'!!');assert.deepEqual(n('b7b5').slice(2,4),['!?','Auch gespielt:']);assert.equal(n('c8d7')[2],'?!');assert.equal(n('e2e4')[3],'','Uhrzeiten bleiben draußen')
 // Beide Varianten hängen am Zug davor, die Partie bleibt vorn.
 const p=L.findIndex(y=>y[1]==='e4d5');assert.deepEqual(L.filter(y=>y[0]===p).map(y=>y[1]),['f6d5','c6a5','b7b5']);assert.equal(x.daHauptlinie(r.w).map(y=>y.san).join(' '),'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5 Nxf7 Kxf7 Qf3+ Ke6 Nc3')
 const aus=x.daSchreiben(r.info,r.w);assert.ok(aus.split('\n').every(z=>z.length<=80),'Zeilen bis 80 Zeichen');const glatt=aus.replace(/\s+/g,' ');assert.ok(glatt.includes('5. exd5 Nxd5 $2 {[%csl Gf7,Rd5][%cal Gg5f7] Sieht')&&glatt.includes('(5... Na5 $1 6. Bb5+')&&aus.includes('[Black "Ada \\"die Schnelle\\""]'),aus)
 const zwei=x.daLesen(aus);assert.deepEqual(flach(zwei),L);assert.deepEqual(j(zwei.info),j(r.info));assert.equal(x.daSchreiben(zwei.info,zwei.w),aus)
 assert.deepEqual(j(x.daFlach(x.daBaum('',L))),L,'gespeichert und geladen')
})
test('Eigene Stellung, Schwarz beginnt, Umwandlung',()=>{
 const fen='8/8/8/8/8/k7/4p3/K7 b - - 0 40',w=x.daNeu(fen),a=x.daZug(w,'e2e1q');assert.match(a.san,/^e1=Q/);const b=x.daZug(w,'e2e1r');assert.notEqual(a,b);assert.equal(x.daZug(w,'e2e1q'),a,'derselbe Zug entsteht nicht zweimal');assert.equal(x.daZug(w,'a3a1'),null)
 const aus=x.daSchreiben({},w);assert.ok(aus.includes(`[FEN "${fen}"]`)&&aus.includes('[SetUp "1"]')&&aus.includes('40... '+a.san)&&aus.trim().endsWith('*'),aus);assert.deepEqual(flach(x.daLesen(aus)),j(x.daFlach(w)))
})
test('Text aus der App geht als einfacher Text hinaus',()=>{
 const w=x.daNeu(),n=x.daZug(w,'e2e4');n.t='**Wichtig**: {Zentrum}\n- *erstens* <b>\n- zweitens';const aus=x.daSchreiben({},w);assert.ok(aus.replace(/\s+/g,' ').includes('{Wichtig: (Zentrum) – erstens <b> – zweitens}'),aus)
 assert.equal(x.daHtml(n.t),'<b>Wichtig</b>: {Zentrum}<ul><li><i>erstens</i> &lt;b&gt;</li><li>zweitens</li></ul>')
})
test('Hauptlinie, Variante nach vorn, löschen',()=>{
 const w=x.daNeu(),a=x.daZug(w,'e2e4'),b=x.daZug(w,'d2d4'),c=x.daZug(b,'d7d5');assert.ok(x.daHaupt(a)&&!x.daHaupt(c));assert.equal(x.daAst(c),b);assert.equal(x.daAst(a),null);x.daNachVorn(b);assert.ok(x.daHaupt(c)&&!x.daHaupt(a));assert.equal(x.daWeg(b),w);assert.deepEqual(x.daAlle(w).map(n=>n.u).join(' ').trim(),'e2e4')
})
test('Mehrere Partien, Fehler und Grenzen',()=>{
 assert.equal(x.daPartien(PGN+'\n'+PGN).length,2);assert.equal(x.daPartien(PGN.replace('Eine lehrreiche','\n[Event "nur Text"]\n')).length,1,'ein Kopf im Kommentar ist keiner');assert.equal(x.daPartien('\n \n').length,0)
 assert.equal(x.daLesen('1. e4 e5 2. Ke3'),'da.pgn.bad');assert.equal(x.daLesen('[Variant "Atomic"]\n1. e4'),'da.pgn.variant');assert.equal(x.daLesen('Hallo'),'da.pgn.bad');assert.equal(x.daLesen('[White "A"]\n\n*'),'da.pgn.none');assert.equal(x.daLesen('[FEN "kaputt"]\n\n*'),'da.pgn.bad')
 // Ein falscher Zug in einer Variante kostet nur ihren Rest.
 const r=x.daLesen('1. e4 (1. d4 d5 2. Ke5 e6 (2... c6) 3. c4) 1... e5 ; bis hier\n2. Nf3 (2. -- d5) *');assert.equal(r.fehlt,2);assert.equal(x.daAlle(r.w).slice(1).map(n=>n.san).join(' '),'e4 e5 Nf3 d4 d5');assert.equal(x.daHauptlinie(r.w)[1].t,'bis hier')
 // Alte Schreibweisen: Rochade mit Nullen, angehängte Zeichen, Zahlen ohne Abstand
 assert.equal(x.daHauptlinie(x.daLesen('1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.0-0!? Nf6').w)[6].san,'O-O')
 let lang='';for(let i=0;i<800;i++)lang+=`${2*i+1}. Nf3 Nf6 ${2*i+2}. Ng1 Ng8 `;assert.equal(x.daLesen(lang),'da.pgn.big')
})
