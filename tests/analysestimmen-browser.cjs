/* Der Trainer spricht in der Partieanalyse: genau das, was da steht, und nur dort, wo er etwas zu sagen hat. Die Töne sind erzeugte Stille. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs'),B=require('./brettsaetze.cjs')
const WAV=(()=>{const n=1600,b=Buffer.alloc(44+n,128);b.write('RIFF',0);b.writeUInt32LE(36+n,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(8000,24);b.writeUInt32LE(8000,28);b.writeUInt16LE(1,32);b.writeUInt16LE(8,34);b.write('data',36);b.writeUInt32LE(n,40);return b})()
// Läuft im Browser: aus echten Stellungen die Sätze der Analyse bilden und nachsehen, ob jeder eine Aufnahme hat. Auch für tests/sprachen-browser.cjs.
const AUFGABEN=JSON.parse(fs.readFileSync(path.join(__dirname,'../data/puzzles.json'),'utf8')).filter((x,i)=>i%35===0).slice(0,300).map(x=>[x[1],x[2].split(' ')])
function stellungen({puzzles,coach}){
 const bad=[],kinds=new Set,end=trS('Und jetzt?')||'Und jetzt?',ok=t=>{const L=vlFind(coach,t+' '+end);return L.at(-1)===vlKey(coach,end)};let n=0
 for(const [fen,m] of puzzles){
  const g=new Chess(fen);if(!mvUci(g,m[0]))continue
  const f0=g.fen(),all=g.moves({verbose:true}).filter(x=>x.from+x.to!==m[1].slice(0,4)),x=all[(n*7)%all.length];if(!x)continue
  g.move(x);const f1=g.fen(),re=g.moves({verbose:true}),cap=re.find(y=>y.captured)||re.find(y=>/[+#]/.test(y.san))||re[0];g.undo()
  for(const mate of [false,true,null]){ // null: unsicher bewertet, dann steht vorn nur der Zug
   Object.assign(GV,{loaded:true,fens:[f0,f1],san:[x.san],uci:[x.from+x.to+(x.promotion||'')],my:f0.split(' ')[1],myKnown:true,op:null,cls:[{k:mate?'mmate':'blun',unsure:mate===null}],an:[{best:m[1],pv:m.slice(1),cp:300,mate:null,src:'Stockfish',depth:16},cap?{best:cap.from+cap.to+(cap.promotion||''),pv:[],cp:-300,mate:null,src:'Stockfish',depth:16}:{best:null,src:'keine',cp:0,mate:null}]})
   const c=mate===null?reviewLesson(0):autoComment(0),t=[c.kurz,c.folge,c.warum].map(zAnrede).filter(Boolean).join('\n');n++;if(!ok(t))bad.push(t);if(coach==='fridolin'&&/\b(du|dich|dir|dein\w*)\b/i.test(t))bad.push('Du: '+t)
   vlNorm(t).split(/(?<=[.!?])\s/).forEach(s=>kinds.add(s))
  }}
 return{n,bad:bad.slice(0,5),k:kinds.size}
}
module.exports=async function analysestimmen(browser){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1},pro:1,stgV:1,stg:99,elo:900,eloN:14}})
 const SAGT={};{let id;for(const l of fs.readFileSync(B.ZIEL,'utf8').split('\n')){const h=/^\[(.+)\]$/.exec(l),t=/^([a-z]+): (.+)/.exec(l);if(h)id=h[1];else if(t&&t[1]!=='zeigt')SAGT[id]=t[2].replace(/^\[[a-z ]+\] /,'')}}
 const open=async(coach,ui={voices:'1',sound:'0'})=>{
  const p=await browser.newPage({viewport:{width:390,height:750},reducedMotion:'reduce',locale:'de-DE'}),errors=[],heard=[];p.setDefaultTimeout(12000);p.on('pageerror',e=>errors.push(e.stack||e.message))
  await p.route('**/audio/de/*',r=>{const id=new URL(r.request().url()).pathname.split('/').pop().replace('.mp3','');if(/-k/.test(id)&&r.request().resourceType()==='media'&&heard.at(-1)!==id)heard.push(id);return r.fulfill({contentType:'audio/wav',body:WAV})})
  await p.addInitScript(c=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:'de',view:'heute',fx:'aus',coach:c}))localStorage.setItem('ot-'+k,v)},coach)
  await p.goto('http://127.0.0.1:'+server.address().port+'/frame?ui='+encodeURIComponent(JSON.stringify(ui)));await p.locator('#tdLos').waitFor();await p.waitForFunction(()=>HJ.synced)
  await p.evaluate(ids=>{for(const id of ids)VL_FILES[id]='abc'},Object.keys(SAGT));await p.mouse.click(2,2)
  // Erst abwarten, dass die App die Karte gelesen hat, dann bis zur Stille.
  const say=async()=>{await p.waitForFunction(()=>{const e=document.querySelector(VLB_CARD);return!!e&&VLB.seen.coach===vlWho(e.dataset.voice)+'|'+vlRead(e)});await p.waitForFunction(()=>!VL.say&&!VLB.q.length);return heard.splice(0).map(id=>SAGT[id])}
  return{p,errors,heard,say}
 }
 // 1 · Jeder Satz, den die Analyse aus echten Stellungen bildet, hat bei jedem Trainer eine Stimme. Fridolin duzt nie.
 for(const coach of ['erna','fridolin','gustav','theo','irina']){const {p,errors}=await open(coach);try{
  const R=await p.evaluate(stellungen,{puzzles:AUFGABEN,coach})
  // Jede Schreibweise eines Zugs, dazu ein echter Fehler von Anfang bis Ende.
  const Z=await p.evaluate(who=>[...['23. Sg7','5… Tad8','10. e4','10. exd5+','40. gxh8=D#','8… O-O-O'].map(move=>ana('played',{move})),ana('fork',{l:'Turm auf e8, König auf g8'}),ana('center',{b:'d4'})].map(t=>vlFind(who,zAnrede(t)).slice(1)),coach)
  assert.deepEqual(Z.map(x=>x.map(id=>SAGT[id].replace(/^Ha /,'H ')).join(' ')),['Springer, G sieben.','Turm, D acht.','Bauer, E vier.','Bauer schlägt, D fünf. Schach.','Bauer schlägt, H acht. wird Dame. Matt.','Lange Rochade.','Turm, E acht. König, G acht.','D vier.'],coach)
  assert.deepEqual(R.bad,[],coach);assert.ok(R.n>=600&&R.k>=18,JSON.stringify(R));assert.deepEqual(errors,[])
  // Auch die Aufnahme selbst siezt. Als Gegner am Brett darf er duzen, deshalb nur die Sätze der Analyse.
  if(coach==='fridolin'){const own=(await p.evaluate(B.sammeln)).filter(x=>x[1]==='fridolin'&&x[2]==='analyse').map(x=>SAGT[x[0]]);assert.ok(own.length>=45,'Analysesätze: '+own.length);for(const t of own)assert.doesNotMatch(t,/\b(du|dich|dir|dein\w*)\b/i,'Fridolin siezt: '+t)}
 }finally{await p.close()}}
 // 2 · Ablauf: Überblick, Erklärung, Übung. Gesprochen wird, was auf der Karte steht, einmal.
 {const {p,errors,heard,say}=await open('erna');try{
  await p.evaluate(require('./review-fixture.cjs'));assert.deepEqual(await say(),['In dieser Partie hast du ein Matt verpasst.'])
  // Der ganze Satz, mit dem gespielten und dem besseren Zug.
  await p.evaluate(()=>{renderZen();renderZen()});await p.waitForTimeout(150);assert.deepEqual(heard,[],'Neuzeichnen wiederholt nichts')
  await p.locator('#zgo').click();const L=await say();assert.deepEqual(L.slice(0,7),['Ach Kind, da lag ein Matt, und du bist vorbeigelaufen.','Springer,','C sechs.','Sieh mal, Kind, so wäre es gemütlicher gewesen.','Dame,','H vier.','Matt.'],L.join(' | '))
  // Auf „Warum?“ geht es Schritt für Schritt weiter, auch das Matt wird erklärt.
  await p.locator('#ztext .zwhy').click();while(await p.evaluate(()=>Z.weg.steps[Z.weg.i].art!=='matt'))await p.evaluate(()=>zWegGeh(1));assert.ok((await say()).includes('Die Dame gibt Schach.'));await p.evaluate(()=>goMove(Z.k));await say();
  await p.locator('#zprev').click();await p.waitForTimeout(250);assert.deepEqual(heard,[],'Beim Zug des Gegners schweigt der Trainer');assert.equal(await p.locator('#zen .zcard[data-voice]').count(),0)
  await p.evaluate(()=>openPuzzle(false));assert.deepEqual(await say(),['Finde das Matt.'],'Beim Üben verrät er nichts')
  // Nach der Lösung erklärt er das Matt.
  await p.evaluate(()=>pSolution());await p.waitForFunction(()=>P.state!=='try'&&!P.busy&&document.querySelector('#ztext .zlehr'));const M=await say();assert.ok(M.includes('Die Dame gibt Schach.')&&M.join(' ').includes('So wird die Aufgabe gelöst. Dame, H vier. Matt.'),'Lösung: '+M.join(' | '))
  // Wer die Analyse verlässt, hört nichts mehr.
  await p.evaluate(()=>{closeZen()});await p.evaluate(()=>goTab('heute'));await p.waitForFunction(()=>!VL.say&&!VLB.q.length,null,{timeout:3000});assert.deepEqual(errors,[])
 }finally{await p.close()}}
 // 2b · Zu den neuen Sätzen gibt es noch keine Aufnahme: Zu lesen ist der neue, zu hören der alte mit demselben Sinn. Verstummen darf nichts.
 for(const coach of ['erna','fridolin']){const {p,errors}=await open(coach);try{
  const R=await p.evaluate(who=>{
   const alt=['Dein Fehler: #.','Ungenau war: #.','Damit hast du das Matt verpasst: #.','Stark: #.','Jetzt kann dein Gegner schlagen: #.','Dein Gegner antwortet stark: #.','Nicht mehr gedeckt ist: #.','Du kannst zurückschlagen: #.','Damit greifst du an: #.','Damit kontrollierst du ein wichtiges Feld in der Mitte: #.'].map(zAnrede),K=['played','inexact','missed','stark','capture','reply','lost','back','fork','center']
   for(const k of K)for(const x of ['ana.'+k,'ana.'+k+'.'+who])delete VL_FILES[vlKey(who,T(x,{move:'#',m:'#',p:'#',l:'#',b:'#'}))]
   for(const t of alt)VL_FILES[vlKey(who,t)]='abc'
   return K.map((k,i)=>{const z='23. Sg7',t=zAnrede(ana(k,{move:z,m:z,p:'Turm auf e8',l:'Turm auf e8, König auf g8',b:'d4'})),L=vlFind(who,t);return[k,L[0]===vlKey(who,alt[i]),L.length>1]})},coach)
  assert.deepEqual(R.filter(x=>!x[1]||!x[2]),[],coach);assert.deepEqual(errors,[])
 }finally{await p.close()}}
 // 3 · Abgeschaltet in den persönlichen Einstellungen: still.
 {const {p,heard}=await open('erna',{voices:'0',sound:'1'});try{await p.evaluate(require('./review-fixture.cjs'));await p.locator('#zgo').click();await p.waitForTimeout(300);assert.deepEqual(heard,[])}finally{await p.close()}}
 console.log('PASS: Stimmen in der Analyse: jeder Satz aus 300 Stellungen, Fridolin siezt, Ablauf, Schweigen und Abschalten')
}
Object.assign(module.exports,{stellungen,AUFGABEN})
