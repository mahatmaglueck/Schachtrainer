/* KI-Erklärung als Feld mit drei Schritten: Anleitung mit Stockfish-Linien, Antwort prüfen, Studie am Brett, Varianten, Rückweg, Breiten und Farbschemata. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs'),game=require('./gm-fixture.json')
module.exports=async function explain(browser,out){
 for(const width of [320,390,430,1280].filter(w=>!process.env.NUR||w===+process.env.NUR))for(const theme of ['light','dark']){
  const full=width===390&&theme==='light'
  seed({state:{lm:{},endg:{}},hero:{done:{dorf1:1},pro:true,stgV:1,stg:99}})
  const ctx=await browser.newContext({viewport:{width,height:844},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE',permissions:['clipboard-read','clipboard-write']}),p=await ctx.newPage(),errors=[]
  p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.stack||e.message))
  const shot=n=>out&&p.screenshot({path:path.join(out,'ki-'+n+'-'+width+'-'+theme+'.jpg'),quality:84})
  const fits=async(sel,what)=>assert.deepEqual(await p.locator(sel).evaluate(el=>[...el.querySelectorAll('button,select,textarea,p,h4')].filter(b=>{const r=b.getBoundingClientRect();return r.width&&(r.left<-1||r.right>innerWidth+1||b.tagName==='BUTTON'&&!b.dataset.x&&(r.height<43.5||b.scrollWidth>b.clientWidth+1))}).map(b=>b.outerHTML.slice(0,100))),[],what+' passt bei '+width)
  // Ein Schritt sichtbar, kein Fenster, das Brett bleibt frei, das Feld steht über der Navigation
  const step=async(n,brd='#board')=>{
   assert.deepEqual(await p.evaluate(([n,brd])=>{
    const out=[],w=$('aiw'),r=w?.getBoundingClientRect(),b=document.querySelector(brd).getBoundingClientRect(),nav=$('sw').getBoundingClientRect()
    if(!w?.closest('#bdTool'))return['kein Feld'];if(document.body.classList.contains('modal-on')||document.querySelector('[inert]'))out.push('Fenster')
    if(!w.querySelector('.bdH').innerText.includes('Schritt '+n+' von 3'))out.push(w.querySelector('.bdH').innerText)
    if(w.querySelectorAll('.aiBar .on').length!==n)out.push('Balken')
    if(w.querySelectorAll('.btn.pri').length!==1)out.push('eine Hauptaktion')
    if([!!$('aiMake'),!!$('aiCopy'),!!$('aiPaste')].indexOf(true)!==n-1||[...w.querySelectorAll('#aiMake,#aiCopy,#aiPaste')].length!==1)out.push('mehrere Schritte')
    if(r.top<b.bottom-1&&r.bottom>b.top+1&&r.left<b.right-1&&r.right>b.left+1)out.push('liegt auf dem Brett')
    if(nav.top>innerHeight/2&&r.height<nav.top-60&&r.bottom>nav.top+1)out.push('unter der Navigation')
    if(document.documentElement.scrollWidth>innerWidth+1)out.push('Seite zu breit')
    if(/\b[a-z]+\.[a-z][a-z0-9]*\b/.test(w.innerText))out.push('Schlüssel statt Text: '+w.innerText.match(/\b[a-z]+\.[a-z][a-z0-9]*\b/)[0])
    return out},[n,brd]),[],'Schritt '+n+' bei '+width)
   await fits('#aiw','Schritt '+n)}
  const answer=()=>p.evaluate(()=>{
   const r=GMR,line=n=>{const g=new Chess(r.fens[n]),a=g.moves();return a[0]}
   // Zug 11 von Schwarz (Halbzug 21) mit echter Linie, danach eine erfundene und eine unmögliche Variante
   let t='Gern! Hier ist die Partie:\n```pgn\n[Event "Test"]\n[White "X"]\n\n{ Ein Klassiker. } '
   r.san.forEach((s,i)=>{
    t+=(i%2?'':(i/2+1)+'. ')+s+' '
    if(i===0)t+='{ Weiß nimmt sich <b>Raum</b>. [%eval 0.2] } '
    if(i===2)t+='( 2. '+line(2)+' { Das zeigt Stockfish. } ) ( 2. Nf3 Nf6 ( 2... e5 ) 3. Nc3 ) ( 2. c4 Ke3 ) '
   })
   return t+r.d.result+'\n```\nViel Spaß!'
  })
  try{
   await p.addInitScript(()=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:'de',view:'heute',fx:'aus'}))localStorage.setItem('ot-'+k,v)})
   await p.goto('http://127.0.0.1:'+server.address().port+'/frame');await p.locator('#tdgo').waitFor()
   await p.evaluate(g=>{
    window.realEval=evalPos;window.evals=0;window.kiGame=g
    // Nachgestellte Engine: immer der erste mögliche Zug, zwölf Halbzüge lang
    evalPos=async fen=>{evals++;const c=new Chess(fen),pv=[];while(pv.length<16){const m=c.moves({verbose:true})[0];if(!m)break;c.move(m);pv.push(m.from+m.to+(m.promotion||''))}
     return{cp:fen.includes(' b ')?-35:20,mate:null,best:pv[0]||null,pv,depth:16,src:'Stockfish',over:!pv.length}}
    goTab('spielen');window.backs=0
   },game)
   await p.evaluate(()=>gmPlay(kiGame,{gid:'kaspTopa',side:'w',label:'Zurück',back:()=>{backs++;spSelEnter('list')}}))
   await p.locator('#gmAi').click();await p.locator('#aiMake').waitFor()
   assert.equal(await p.locator('#aiOld').count(),0);await step(1);await shot('schritt1')
   // Zweiter Druck und Escape schließen, der Fokus kehrt zum Knopf zurück
   await p.locator('#gmAi').click();assert.equal(await p.locator('#aiw').count(),0);await p.locator('#gmAi').click();await p.keyboard.press('Escape');assert.deepEqual(await p.evaluate(()=>[!!BD.open,document.activeElement.id]),[false,'gmAi']);await p.locator('#gmAi').click()
   assert.equal(await p.locator('#aiSkip').count(),0,'Ohne Anleitung gibt es noch keine Antwort');assert.equal(await p.locator('[data-depth="5"]').getAttribute('aria-pressed'),'true')
   await p.locator('[data-depth="3"]').click();assert.deepEqual(await p.locator('#aiw [aria-pressed=true]').evaluateAll(b=>b.map(x=>x.dataset.scope||x.dataset.depth)),['all','3']);await p.locator('#aiMake').click();await p.locator('#aiCopy').waitFor()
   const text=await p.locator('#aiText').inputValue()
   assert.match(text,/bis zu 3 Zügen/);assert.match(text,/1\. e4 d6 2\. d4 Nf6/);assert.match(text,/\n2\. d4 \| \+0\.20 -> -0\.35 \|  ?2\. /);assert.doesNotMatch(text,/undefined|NaN|\?\?|\{\w+\}/)
   assert.equal(text.split('STOCKFISH')[1].trim().split('\n').length,game.san.length+1,'Eine Zeile je Zug')
   assert.ok(text.split('\n').filter(l=>/^2\. d4 \|/.test(l))[0].split('|')[2].trim().split(' ').length<=9,'Höchstens drei Züge je Linie')
   await step(2);assert.equal(await p.locator('#aiText').isVisible(),false);await p.locator('#aiShow').click();assert.ok(await p.locator('#aiText').isVisible());await fits('#aiw','Text');await shot('schritt2')
   await p.locator('#aiCopy').click();await p.waitForFunction(()=>$('aiState').textContent==='Kopiert.');assert.equal((await p.evaluate(()=>navigator.clipboard.readText())).replace(/\r/g,''),text)
   await step(3);await shot('schritt3')
   if(full){
    // Tiefer rechnen nur auf Wunsch, Wendepunkte markiert
    const n=await p.evaluate(()=>evals);await p.locator('#aiPaste').fill('angefangen');await p.locator('#aiBack').click();await step(2);await p.locator('#aiSkip').click();assert.equal(await p.locator('#aiPaste').inputValue(),'angefangen','Zurück verliert nichts')
    await p.locator('#aiBack').click();await p.locator('#aiBack').click();await step(1);assert.equal(await p.locator('[data-depth="3"]').getAttribute('aria-pressed'),'true','Auswahl bleibt');await p.locator('[data-scope=key]').click()
    await p.locator('#aiMake').click();await p.locator('#aiCopy').waitFor();assert.equal(await p.evaluate(()=>evals),n,'Fertige Linien werden wiederverwendet')
    assert.equal((await p.locator('#aiText').inputValue()).split('\n').filter(l=>l.startsWith('* ')).length>=await p.evaluate(()=>GMR.keys.length),true)
    // Zwischenablage gesperrt: Der Text erscheint markiert, der Schritt bleibt
    await p.evaluate(()=>{window.realWrite=navigator.clipboard.writeText;navigator.clipboard.writeText=async()=>{throw Error('gesperrt')}});await p.locator('#aiCopy').click();await p.waitForFunction(()=>/von Hand/.test($('aiState').textContent))
    assert.deepEqual(await p.evaluate(()=>[$('aiText').hidden,$('aiText').selectionEnd===$('aiText').value.length,document.activeElement.id]),[false,true,'aiText']);await step(2);await p.evaluate(()=>{navigator.clipboard.writeText=realWrite});await p.locator('#aiSkip').click()
    // Falsche Antworten: verändert, ohne Partie, ohne Text
    for(const [t,re] of [['Das kann ich leider nicht.',/keine lesbare Partie/],['1. e4 d6 2. Nf3 { gut } *',/folgt 2\. d4/],['1. e4 d6 2. d4',/fehlen die Erklärungen/]]){
     await p.locator('#aiPaste').fill(t);await p.locator('#aiCheck').click();assert.match(await p.locator('#aiErr').innerText(),re)
    }
    await step(3)
   }
   const reply=await answer()
   await p.locator('#aiPaste').fill(reply);await p.locator('#aiCheck').click();await p.locator('.aiMark').waitFor()
   assert.equal(await p.evaluate(()=>GMR.i),0);assert.match(await p.locator('#gmPanel').innerText(),/Ein Klassiker/)
   await p.locator('[data-ainext]').click();assert.equal(await p.evaluate(()=>GMR.i),1)
   assert.match(await p.locator('#gmPanel').innerText(),/<b>Raum<\/b>\./,'Text bleibt Text');assert.doesNotMatch(await p.locator('#gmPanel').innerText(),/%eval/)
   assert.match(await p.locator('.aiMark').innerText(),/KI-Text, nicht geprüft/)
   await p.locator('[data-ainext]').click();assert.equal(await p.evaluate(()=>GMR.i),3)
   assert.deepEqual(await p.locator('.aiVar small').allInnerTexts(),['Stockfish-Linie','Vorschlag der KI, nicht von Stockfish','Vorschlag der KI, nicht von Stockfish'])
   assert.match(await p.locator('#gmPanel').innerText(),/unmöglichen Zügen: 1/)
   await fits('#gmPanel','Erklärung');await shot('erklaerung')
   // Variante: vor und zurück über die Zugleiste, danach steht die Partie wieder richtig
   const before=await p.evaluate(()=>GMR.g.fen())
   await p.locator('[data-aivar="1"]').click();assert.match(await p.locator('#gmPanel').innerText(),/2\. Sf3 Sf6 3\. Sc3/);await p.locator('#bl').click()
   assert.equal(await p.evaluate(()=>GMR.vr.n),3);assert.equal(await p.locator('#bn').isDisabled(),true);await shot('variante')
   await p.locator('#aiVarBack').click();assert.deepEqual(await p.evaluate(()=>[GMR.g.fen(),GMR.vr]),[before,null])
   await p.locator('#bl').click();assert.equal(await p.evaluate(()=>GMR.g.fen()===GMR.fens.at(-1)),true)
   // PGN für eine Lichess-Studie: unsere Partie, lesbar, gekennzeichnet
   await p.locator('#aiPgnCopy').click();const pgn=await p.evaluate(()=>navigator.clipboard.readText())
   assert.match(pgn,/\[Annotator "KI-Text, nicht geprüft"\]/);assert.match(pgn,/\[White "Garry Kasparov"\]/);assert.match(pgn,/2\. d4 \( 2\. \S+ \{ Das zeigt Stockfish\. \} \)/)
   assert.equal(await p.evaluate(t=>{const s=aiRead(t,aiFromGm(GMR));return s.end===GMR.uci.length&&s.vars.length===3},pgn),true,'Eigene Ausgabe lässt sich wieder lesen')
   await p.locator('#aiLeave').click();await p.locator('#gmNext').waitFor();assert.deepEqual(await p.evaluate(()=>[GMR.state,GMR.i,GMR.max]),['intro',0,0],'Nachspielen verrät danach nichts')
   // Beginnt das Nachspielen, schließt das Feld: Der Anleitungstext verriete sonst die gesuchten Züge
   await p.locator('#gmAi').click();await p.locator('#aiMake').waitFor();await p.locator('#gmNext').click();await p.waitForFunction(()=>GMR.state!=='intro');assert.equal(await p.locator('#aiw').count(),0,'Nachspielen schließt das Feld')
   await p.evaluate(()=>{const r=GMR;Object.assign(r,{state:'intro',k:-1,max:0,told:null});gmGo(0)})
   // Wieder öffnen, auch ohne Zwischenspeicher im Arbeitsspeicher (Seite neu geladen)
   await p.evaluate(()=>AI.lines.clear());await p.locator('#gmAi').click();await p.locator('#aiSkip').click();await p.locator('#aiPaste').fill(reply);await p.locator('#aiCheck').click();await p.locator('.aiMark').waitFor()
   assert.equal(await p.evaluate(()=>GMR.study.vars[0].sf),true);await p.locator('#aiLeave').click()
   await p.locator('#gmAi').click();await p.locator('#aiOld').click();await p.locator('.aiMark').waitFor()
   await p.locator('#spback').click();assert.deepEqual(await p.evaluate(()=>[backs,GMR]),[1,null])
   // Eigene Partie: Knopf in der Analyse, Namen bleiben draußen, Rückweg in die Analyse
   await p.evaluate(require('./review-fixture.cjs'));assert.equal(await p.locator('#zai').isVisible(),false,'Die KI-Erklärung wohnt beim Trainergespräch');const ask=async()=>{await p.locator('#zchatb').click();await p.locator('#zai').waitFor()};await ask();assert.ok((await p.locator('#zai').boundingBox()).height>=43.5);await shot('analyse')
   if(full)await p.evaluate(()=>{evalPos=realEval})
   if(width===390){for(const w of [360,375]){await p.setViewportSize({width:w,height:844});await p.waitForTimeout(60);assert.deepEqual(await p.evaluate(()=>[document.documentElement.scrollWidth<=innerWidth,[...$('znav').querySelectorAll('.zarr')].every(b=>b.getBoundingClientRect().right<=innerWidth-15),new Set([...$('znav').querySelectorAll('.zarr')].map(b=>Math.round(b.getBoundingClientRect().top))).size]),[true,true,1],'Zugleiste bei '+w)}await p.setViewportSize({width,height:844})}
   await p.locator('#zai').click();await step(1,'#zboard');await shot('eigene');await p.locator('#aiMake').click();await p.locator('#aiCopy').waitFor();await step(2,'#zboard')
   const own=await p.locator('#aiText').inputValue();assert.doesNotMatch(own,/Ada|Ben"/,'Namen eigener Partien stehen nicht in der Anleitung');assert.match(own,/1\. f3 e5 2\. g4 Nc6/)
   if(full)assert.match(own,/-> #-1/,'Echtes Stockfish sieht das Matt')
   await p.locator('#aiSkip').click();await p.locator('#aiPaste').fill('1. f3 e5 2. g4 { Das öffnet die Diagonale. } Sc6?? ( 2... Dh4# { Matt! } )');await p.locator('#aiCheck').click();await p.locator('.aiMark').waitFor()
   assert.equal(await p.locator('#aiLeave').count(),0);await p.locator('[data-ainext]').click();assert.match(await p.locator('.aiVar').innerText(),/Dh4#/,'Deutsche Notation wird gelesen')
   if(full)assert.equal(await p.evaluate(()=>GMR.study.vars[0].sf),true)
   await p.locator('#spback').click();assert.deepEqual(await p.evaluate(()=>[view,GMR,GV.san.length]),['game',null,4])
   // Beginnt eine Aufgabe, verschwindet das Feld samt Linien. Mitten im Rechnen bricht es ab, Fertiges bleibt.
   await ask();await p.locator('#zai').click();await p.evaluate(()=>{AI.lines.clear();BD.open.__close();const f=evalPos;let n=0;evalPos=async x=>{if(++n===3)await new Promise(r=>window.goOn=r);return{cp:0,mate:null,best:null,pv:[],depth:16,src:'Stockfish',over:false}};aiOpen(aiFromGame());$('aiMake').click();window.backEval=()=>{evalPos=f}})
   await p.waitForFunction(()=>window.goOn);await p.evaluate(()=>openPuzzle());assert.equal(await p.evaluate(()=>!!BD.open),false,'Aufgabe schließt das Feld')
   await p.evaluate(async()=>{goOn();await new Promise(r=>setTimeout(r,30));backEval()});assert.equal(await p.locator('#aiCopy').count(),0);assert.ok(await p.evaluate(()=>[...AI.lines.values()][0].length)>=2,'Gerechnete Linien bleiben')
   await p.waitForTimeout(30);assert.equal(await p.locator('#zai').isVisible(),false,'Beim Fehler-Puzzle kein Knopf, der die Lösung verrät')
   assert.deepEqual(errors,[])
  }finally{await ctx.close()}
 }
 console.log('PASS: KI-Erklärung kopieren, prüfen und am Brett zeigen, vier Breiten')
}
