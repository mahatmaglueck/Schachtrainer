/* Aufgaben aus eigenen Fehlern und normale Taktik: Am Anfang steht nur, wer am Zug ist. Danach passt die Frage zur Lösung, und jeder
   Fehlversuch hilft ein Stück mehr. Geprüft zu jeder Art von Lösung, bei allen fünf Trainern und in allen Sprachen. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
const SPRACHEN=['de','en','es','fr','pt','zh','ru','nl','it','pl','ja'],TRAINER=['erna','gustav','theo','fridolin','irina']
// Stellung vor dem gesuchten Zug und die Lösung
const ART={
 mate:['6k1/5ppp/8/8/8/8/5PPP/1R4K1 w - - 0 1','b1b8'],
 win:['rn2k1r1/pp2ppb1/2p1b2p/4B1p1/3N1Pn1/2QP2P1/qPP4P/2K1RB1R w - - 0 16','e5g7 g8g7 d4e6 f7e6 c3g7'],
 tempo:['4k3/8/8/8/3r4/8/8/2B1K3 w - - 0 1','c1e3 d4d8'],
 defend:['r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3','g7g6 h5f3'],
 trade:['4k3/8/3p4/4n3/8/3N4/8/4K3 w - - 0 1','d3e5 d6e5'],
 improve:['rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2','g1f3 b8c6'],
 promote:['8/8/P6k/8/8/8/8/K7 w - - 0 1','a6a7 h6g6 a7a8q'],
 think:['rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1','e2e4 e7e5'],
}
// Der Gegner droht hier etwas (Sxe5), gesucht ist aber der eigene Gewinn. Früher kam trotzdem „Was droht dir?“.
module.exports=async function hilfestufen(browser,out){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1},pro:true,from:'new',stgV:1,stg:99,elo:1134,eloN:30}})
 await Promise.all(SPRACHEN.map(async lang=>{
  const c=await browser.newContext({viewport:{width:390,height:844},locale:'de-DE',reducedMotion:'reduce'}),p=await c.newPage(),errors=[]
  p.setDefaultTimeout(20000);p.on('pageerror',e=>errors.push(e.stack||e.message))
  try{
   await p.addInitScript(l=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',coach:'gustav','coach-on':'1',fx:'aus',sound:'0'}))localStorage.setItem('ot-'+k,v)},lang)
   await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(lang==='de'?'':'?lang='+lang));await p.waitForFunction(()=>MEHR.da&&HJ.synced)
   await p.evaluate(()=>{
    evalPos=async fen=>({src:'Stockfish',cp:window.gut===fen.split(' ')[0]?900:-900,mate:null,best:null,pv:[]})
    window.stell=(fen,line,own,wer)=>{CO.on=true;CO.id=wer;ls.set('ot-coach',wer);trainingCoach=COACHES.find(c=>c.id===wer)
     const sol=line.split(' ');if(mode!=='tactic'){goTab('spielen');extEnter('tactic')}cofCancel()
     Object.assign(TC,{state:'try',busy:false,own:own?{t:'other',list:[],i:1}:null,mt:null,done:false,help:false,hinted:false,hintStage:0,tipp:0,weg:null,probe:null,line:null,reply:null,arrow:null,vh:null,vg:null,request:(TC.request||0)+1,
      p:{id:'t',fen,rating:900,themes:'fork',themes_de:[],...(own?{own:{fen,pre:'',best:sol[0],line:sol,t:'other',ok:1}}:{})},g:new Chess(fen),startFen:fen,sol:own?['',sol[0]]:['',...sol],step:1,me:fen.split(' ')[1]})
     const h=new Chess(fen);mvUci(h,sol[0]);window.gut=h.fen().split(' ')[0];hintSq=null;sel=null;TC.msg=TC.ask=tacAsk();TC.askBy=wer;draw()}
    window.sagt=()=>document.querySelector('#otext').innerText.replace(/\s+/g,' ').trim()
   })
   // 1 · Zu jeder Art, bei jedem Trainer: erst keine Frage, dann genau die passende, danach vier weitere Hilfen, die sich nicht wiederholen
   const r=await p.evaluate(([ART,TRAINER])=>{const aus=[];for(const [art,[fen,line]] of Object.entries(ART))for(const wer of TRAINER)for(const own of [true,false]){
     stell(fen,line,own,wer);const start=sagt(),ziel=tippZiel(),stufen=[1,2,3,4,5].map(n=>new DOMParser().parseFromString(lehrSie(esc(tippText(n))),'text/html').body.textContent);aus.push({art,wer,own,start,ziel,stufen,frage:['','.2','.3'].map(x=>T('goal.'+(art==='mate'?'mate1':art)+(wer==='theo'?'':'.'+wer)+x))})}return aus},[ART,TRAINER])
   for(const x of r){const wo=[lang,x.art,x.wer,x.own?'eigen':'Taktik'].join(' ')
    assert.equal(x.ziel,x.art,wo);assert.ok(x.frage.includes(x.stufen[0]),wo+': '+x.stufen[0]);assert.doesNotMatch(x.start,/[?？]/,wo+': Am Anfang keine Frage: '+x.start);assert.ok(x.start,wo+': Am Zug steht da')
    assert.equal(new Set([x.start,...x.stufen]).size,6,wo+': fünf verschiedene Hilfen '+x.stufen.join(' | '))
    assert.doesNotMatch(x.stufen.join(' '),/\b(goal|acht|tipp|think|lesson|tip)\.\w|\{\w+\}|undefined/,wo)
    const [f,z]=[ART[x.art][1].slice(0,2),ART[x.art][1].slice(2,4)];x.stufen.forEach((t,i)=>{assert.ok(!t.includes(f)&&!t.includes(z),wo+': Stufe '+(i+1)+' nennt ein Feld: '+t)})
    if(lang==='de'&&x.wer==='fridolin')assert.doesNotMatch(x.stufen.join(' '),/\b(du|dir|dich|dein\w*|kannst|Schau mal,|Achte|Such|Zähl)\b/,'Fridolin siezt: '+x.stufen.join(' | '))}
   // Jeder Trainer hat seinen eigenen Ton
   for(const art of Object.keys(ART))for(const n of [0,3,4])assert.equal(new Set(r.filter(x=>x.art===art&&x.own).map(x=>x.stufen[n])).size,5,lang+' '+art+': fünf Trainer, fünf Sätze in Stufe '+(n+1))
   // 2 · „Was droht dir?“ kommt nur, wenn der gesuchte Zug die Drohung wirklich abwehrt. Im Schach darf es von Anfang an dastehen.
   const schach=await p.evaluate(()=>{stell('4k3/8/8/8/8/8/4r3/K3R3 b - - 0 1','e2e1',true,'erna');stell('4r1k1/8/8/8/8/8/3P4/4K3 w - - 0 1','e1f2',true,'erna');return[sagt(),T('tipp.startx',{c:T('own.white')})]});assert.ok(schach[0].endsWith(schach[1]),lang+': '+schach[0])
   if(!['de','en','ja'].includes(lang))return assert.deepEqual(errors,[])
   // 3 · Am Brett: Fünfmal falsch gibt fünf verschiedene, immer klarere Hilfen. Die vierte lässt die Figur leuchten, die fünfte bietet die Lösung an.
   const [fen,line]=ART.win
   for(const own of [true,false]){
    await p.evaluate(([f,l,o])=>stell(f,l,o,'gustav'),[fen,line,own]);const texte=[]
    for(const [i,u] of ['h2h3','b2b3','c1d2','e1e2','f1e2'].entries()){
     await p.evaluate(u=>{tacTap(u.slice(0,2));tacTap(u.slice(2,4))},u);await p.waitForFunction(n=>TC.tipp===n&&!TC.busy,i+1)
     const t=await p.evaluate(()=>[sagt(),new DOMParser().parseFromString(esc(tippText(TC.tipp)),'text/html').body.textContent,hintSq,TC.state,TC.help,TC.hinted]);assert.ok(t[0].includes(t[1]),lang+' '+t[0]);assert.ok(t[0].length>t[1].length,'Davor steht, warum der Zug nicht geht');assert.deepEqual(t.slice(2),[i>=3?'e5':null,'try',true,false]);texte.push(t[0])
     const z=await p.evaluate(()=>{const e=document.querySelector('#otext p')||document.querySelector('#otext'),s=getComputedStyle(e);return Math.round(e.getBoundingClientRect().height/parseFloat(s.lineHeight))});assert.ok(z<=4,`${lang}: ${z} Zeilen: ${t[0]}`)
     if(out&&i in {0:1,2:1,4:1})await p.screenshot({path:path.join(out,`hilfe-${i+1}-${own?'eigen':'taktik'}-${lang}.jpg`),type:'jpeg',quality:84})
    }
    assert.equal(new Set(texte).size,5)
    assert.equal(await p.evaluate(()=>tacOutcome(true)),'retry','Die Wertung bleibt: gelöst nach Fehlversuch')
    await p.evaluate(()=>tacA());await p.waitForFunction(()=>TC.state==='show')
   }
   // Nach einem harmlosen Fehlversuch steht die Frage ganz in den drei sichtbaren Zeilen, bei jedem Trainer und in jeder Fassung.
   if(lang==='de'){const lang3=await p.evaluate(([ART,TRAINER])=>{const zu=[];for(const wer of TRAINER)for(const [art,[fen,line]] of Object.entries(ART)){stell(fen,line,true,wer);TC.help=true
     for(const x of ['','.2'])for(const n of [1,2,4,5]){TC.msg=esc(T('tipp.no.'+wer+x))+' '+esc(tippText(n));draw();const e=document.querySelector('#otext .cotx>p')||document.querySelector('#otext p'),h=parseFloat(getComputedStyle(e).lineHeight),r=document.createRange();r.selectNodeContents(e)
      const zeilen=Math.round(r.getBoundingClientRect().height/h);if(zeilen>3)zu.push(wer+' '+art+' '+n+': '+zeilen+' Zeilen: '+e.textContent)}}return zu},[ART,TRAINER]);assert.deepEqual(lang3,[])}
   // 4 · „Tipp“ geht eine Stufe weiter, auch nach einem Fehlversuch. Der Fehlzug aus der Partie wird erkannt.
   await p.evaluate(([f,l])=>{stell(f,l,true,'theo');TC.p.own.mine='h2h3'},[fen,line]);const folge=[]
   for(const w of ['tipp','h2h3','tipp','tipp']){await p.evaluate(w=>w==='tipp'?tacA():(tacTap(w.slice(0,2)),tacTap(w.slice(2,4))),w);await p.waitForFunction(()=>!TC.busy);folge.push(await p.evaluate(()=>[TC.tipp,TC.hintStage,tacOutcome(true),sagt()]))}
   assert.deepEqual(folge.map(x=>x.slice(0,3)),[[1,1,'clue'],[2,1,'clue'],[3,1,'clue'],[4,2,'piece']]);assert.equal(new Set(folge.map(x=>x[3])).size,4);assert.ok(folge[1][3].includes(await p.evaluate(()=>T('tipp.game.theo'))))
   // 5 · Bei mehreren Zügen beginnt die Hilfe mit jedem Zug neu
   await p.evaluate(([f,l])=>{stell(f,l,false,'erna');tacA();tacA();tacTap('e5');tacTap('g7')},[fen,line]);await p.waitForFunction(()=>TC.step===3&&!TC.busy);assert.deepEqual(await p.evaluate(()=>[TC.tipp,TC.hintStage,tippText(1)===goalAsk(tippZiel(),TC.g.fen())]),[0,0,true])
   assert.deepEqual(errors,[])
  }finally{await c.close()}
 }))
 console.log('PASS: Erst selbst probieren, dann passende Frage und fünf Stufen Hilfe, fünf Trainer, elf Sprachen')
}
