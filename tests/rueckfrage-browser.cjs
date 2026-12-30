/* Rückfrage nach einem groben Patzer (#268, 21c-rueckfrage.js): einmal je Zug, nur in frischen Partien, an der Stelle der Kreise.
   Das Brett bleibt auf den Pixel stehen. Antwort oder Weiterklicken führen zur Ursache, und beides bleibt gespeichert. */
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs')
const {los,server,seed}=require('./browser-fixture.cjs'),X=require('./momente-fixture.json')
module.exports=async function rueckfrage(browser,out){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1},pro:1,stgV:1,stg:99,elo:1700,eloN:14}})
 await Promise.all([[390,844,'de','erna','light'],[320,568,'fr','irina','dark'],[1280,800,'de','fridolin','light']].map(a=>einer(browser,out,...a)))
 console.log('PASS: Nach einem groben Patzer fragt der Trainer einmal kurz nach, das Brett bleibt stehen, Antwort und Überspringen bleiben gespeichert')
}
async function einer(browser,out,width,height,lang,wer,farbe){
 const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce',locale:'de-DE',colorScheme:farbe}),errors=[],at=lang+' '+width;p.setDefaultTimeout(12000);p.on('pageerror',e=>errors.push(e.stack||e.message))
 await p.addInitScript(([l,w,f])=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus',sound:'0',coach:w,theme:f}))localStorage.setItem('ot-'+k,v)},[lang,wer,farbe])
 try{
  await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(lang==='de'?'':'?lang='+lang));await p.waitForFunction(()=>MEHR.da&&HJ.synced)
  await p.evaluate(X=>{evalPos=async()=>({src:'keine',cp:0,mate:null,best:null,pv:[]})
   // tage: wie lange die Partie her ist. behalten: gespeicherte Antworten bleiben, wie nach dem Neuladen.
   window.partie=(tage=0,behalten=false,elo=1700)=>{HJ.s.elo=elo;HJ.s.tief=[];setView('heute');setView('game');const d=new Date(Date.now()-tage*86400000),z=n=>String(n).padStart(2,'0')
    const pgn='[White "Ada"]\n[Black "Ben"]\n[Date "'+[d.getFullYear(),z(d.getMonth()+1),z(d.getDate())].join('.')+'"]\n\n'+X.pgn
    if(!behalten){loadGame(pgn);ls.set('ot-pz-'+GV.id,'{}')}
    loadGame(pgn);Object.assign(GV,{my:'w',myKnown:true,op:null});GV.an=X.an.map(([cp,mate,pv])=>({src:'Stockfish',depth:12,cp,mate,best:pv.split(' ')[0]||null,pv:pv?pv.split(' '):[]}));classify();gRender();openZen()}
   // Bei 320 px bricht das Schlagwort zwischen den Pfeilen um, darunter rückt die Reihe eine Zeile nach. Das Brett steht überall.
   window.lage=()=>{const r=q=>{const b=document.querySelector(q).getBoundingClientRect();return [b.x,b.y,b.width,b.height].join()};return ['#zboard',...(innerWidth>=390?['#znav','#zact']:[])].map(r)}},X)
  const blase=()=>p.locator('#ztext').innerText().then(t=>t.replace(/\s+/g,' ').trim()),reihe=p.locator('#rfReihe [data-rf]')
  await p.evaluate(()=>partie());const k=await p.evaluate(()=>Z.k)
  assert.ok(await p.evaluate(()=>momente()[0]===Z.k&&kind(Z.k)==='blun'),'Beginnt bei einem groben Patzer '+at)
  // Die Frage steht allein da und verrät nichts
  assert.deepEqual(await reihe.evaluateAll(L=>L.map(b=>b.dataset.rf)),['bauch','z1','z2','z3'],at)
  assert.equal(await blase(),{de:'Wie weit '+(wer==='fridolin'?'haben Sie':'hast du')+' hier gerechnet?',fr:'Jusqu’où as-tu calculé ici ?'}[lang],at)
  assert.equal(await p.locator('#uwKopf,#zboard .uwFeld,#zvlbl .uw').count(),0,'Keine Vermutung während der Frage '+at)
  const markiert=()=>p.evaluate(()=>[...document.querySelectorAll('#zboard square')].map(e=>e.className+e.getAttribute('style')).sort().join('|')),vorher=await markiert(),lage=await p.evaluate(()=>lage())
  assert.equal(await p.evaluate(()=>[...document.querySelectorAll('#zkreise button')].filter(b=>b.checkVisibility({visibilityProperty:true})).length),0,'Die üblichen Kreise machen Platz '+at)
  const kr=await reihe.evaluateAll(L=>L.map(b=>{const k=b.querySelector('.kr').getBoundingClientRect(),s=b.querySelector('small');return {w:k.width,h:k.height,l:k.left,r:k.right,y:k.top+k.height/2,name:b.getAttribute('aria-label'),eng:s.scrollWidth>s.clientWidth+1}}))
  for(const x of kr){assert.equal(x.w,44);assert.equal(x.h,44);assert.ok(x.l>=0&&x.r<=width&&!x.eng&&x.name.length>1,JSON.stringify(x)+at)}
  if(lang==='de')assert.deepEqual(kr.map(x=>x.name),['Aus dem Bauch','Einen Zug','Zwei Züge','Drei oder mehr Züge'])
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,at)
  if(out)await p.screenshot({path:path.join(out,`rueckfrage-${lang}-${width}.jpg`),type:'jpeg',quality:84})
  // Antwort: Die Ursache steht ohne Fragezeichen da, der Trainer geht darauf ein, die Kreise sind zurück, das Brett steht
  await reihe.first().click();assert.equal(await p.locator('#rfReihe').count(),0)
  const c=await p.evaluate(k=>P.res.why[k],k);assert.ok(['rush','plan'].includes(c),at)
  assert.equal(await p.locator('#uwKopf').innerText(),await p.evaluate(c=>T('uw.'+c),c),at);assert.ok((await blase()).startsWith(await p.evaluate(c=>T('rf.a.'+c+'.'+coach().id),c)),at)
  assert.deepEqual(await p.evaluate(()=>lage()),lage,'Das Brett bewegt sich nicht '+at);assert.notEqual(await markiert(),vorher,'Jetzt darf das Brett zeigen, worum es geht '+at)
  if(width>=390)assert.ok(Math.abs(await p.evaluate(()=>{const b=document.querySelector('#zgo').getBoundingClientRect();return b.top+b.height/2})-kr[0].y)<=2,'Dieselbe Höhe wie die üblichen Kreise '+at)
  assert.equal(await p.evaluate(()=>document.activeElement.id),'zgo','Weiter geht es mit der Tastatur an derselben Stelle '+at)
  // Beim zweiten Besuch und nach dem Neuladen fragt er nicht noch einmal
  await p.evaluate(k=>{goPos(k);goMove(k)},k);assert.equal(await reihe.count(),0);await p.evaluate(()=>partie(0,true));assert.equal(await p.evaluate(()=>Z.k),k);assert.equal(await reihe.count(),0,'Nach dem Neuladen '+at);assert.equal(await p.evaluate(k=>uwZug(k).s,k),c)
  // Überspringen mit dem Pfeil oder der Taste: erst die Erklärung mit der Vermutung, dann der nächste Zug
  for(const weiter of [()=>p.locator('#znext').click(),()=>p.keyboard.press('ArrowRight')]){
   await p.evaluate(()=>partie());assert.equal(await reihe.count(),4);await weiter()
   assert.deepEqual(await p.evaluate(()=>[Z.k,P.res.why?.[Z.k]??null,P.res.frag]),[k,null,[k]],at);assert.equal(await reihe.count(),0);assert.match(await p.locator('#uwKopf').innerText(),/\?$/,'Es bleibt eine Vermutung '+at)
   assert.deepEqual(await p.evaluate(()=>lage()),lage,at);await p.evaluate(()=>partie(0,true));assert.equal(await reihe.count(),0,'Auch das Überspringen bleibt '+at);await weiter();assert.equal(await p.evaluate(()=>Z.k),k+1,at)
  }
  // Die Auswahl aller Ursachen öffnet sich weiterhin mit einem Tipp auf das Schlagwort
  await p.evaluate(k=>goMove(k),k);await p.locator('#uwKopf').click();assert.equal(await p.locator('#uwWahl [data-uw]').count(),7)
  // Nicht gefragt wird bei älteren Partien, außerhalb der Momente, bei Folgefehlern und bei unsicherer Rechnung
  await p.evaluate(()=>partie(6));assert.equal(await reihe.count(),0,'Nach einigen Tagen weiß es niemand mehr '+at)
  await p.evaluate(()=>partie(2));assert.equal(await reihe.count(),4)
  const still=await p.evaluate(k=>{const r=[momente().filter(rfOffen),keyMoves().filter(x=>uwZug(x)?.c==='nach').some(rfOffen)];GV.cls[k].unsure=true;r.push(rfOffen(k));GV.cls[k].unsure=false;partie(0,false,700);r.push(momente().includes(k),rfOffen(k));return r},k)
  assert.deepEqual(still,[[k],false,false,false,false],at)
  // Genau gefragt wird nur, was das Brett sicher zeigt
  const art=await p.evaluate(()=>{partie();const alt={fens:GV.fens,uci:GV.uci,an:GV.an,cls:GV.cls,kd:kind},r={}
   const lage={
    matt:['6k1/5ppp/8/8/8/8/r4PPP/1R4K1 w - - 0 1','b1b7','a2a1'],
    b:['3rk3/8/8/8/8/8/8/2B3K1 w - - 0 1','c1d2','d8d2'],
    n:['3rk3/8/8/8/8/2N5/8/6K1 w - - 0 1','c3d5','d8d5'],
    p:['3rk3/8/8/8/8/3P4/8/6K1 w - - 0 1','d3d4','d8d4'],
    dame:['3rk3/8/8/8/8/2Q5/8/6K1 w - - 0 1','c3d4','d8d4'],
    r:['3bk3/8/8/8/8/8/8/R5K1 w - - 0 1','a1a5','d8a5'],
    gabel:['4k3/8/8/8/3n4/8/P7/R3K3 w - - 0 1','a2a3','d4c2 e1d1 c2a1'],
    spiess:['4k2r/8/8/8/8/8/5K2/3Q4 w - - 0 1','f2e1','h8h1 e1e2 h1d1 e2d1'],
    fessel:['4kb2/8/8/8/8/3R4/8/4K3 w - - 0 1','d3d2','f8b4 e1e2 b4d2 e2d2'],
    tausch:['3qk3/3r4/8/3b4/8/8/3R4/6K1 w - - 0 1','d2d5','d7d5'],
    gedeckt:['3rk3/8/8/8/2P5/2N5/8/6K1 w - - 0 1','c3d5','d8d5 c4d5'],
   }
   kind=()=>'blun'
   for(const [n,[fen,u,pv]] of Object.entries(lage)){const g=new Chess(fen),m=mvUci(g,u);if(!m){r[n]='Zug fehlt';continue}const L=pv.split(' ');GV.fens=[fen,g.fen()];GV.uci=[u];GV.an=[{cp:0,mate:null,best:u,pv:[u]},{cp:n==='matt'?null:-600,mate:n==='matt'?-1:null,best:L[0],pv:L}];r[n]=rfArt(0)}
   kind=()=>'mmate';r.mattaus=rfArt(0);kind=alt.kd;Object.assign(GV,{fens:alt.fens,uci:alt.uci,an:alt.an,cls:alt.cls});return r})
  if(process.env.ZEIG)console.log(JSON.stringify(art))
  assert.equal(art.matt,'matt');for(const x of ['spiess','fessel'])assert.equal(art[x],x);assert.equal(art.gedeckt,'tiefe','Eine gedeckte Figur hängt nicht sicher');assert.equal(art.mattaus,'mattaus');for(const x of ['b','n','p','r'])assert.equal(art[x],x);assert.equal(art.dame,'q');assert.equal(art.gabel,'gabel');assert.equal(art.tausch,'tausch')
  // Aus Antwort und Zug wird die Ursache
  const U=await p.evaluate(()=>{const r=(e,a,art='tiefe')=>rfUrsache(e,art,a);return [r({},'nein','b'),r({},'spaet','b'),r({},'ja','b'),r({},'ja','tausch'),r({c:'plan'},'bauch'),r({z:1},'bauch'),r({z:3},'z1'),r({z:3},'z2'),r({z:1},'z1'),r({z:2},'z3'),r({},'z3')]})
  assert.deepEqual(U,['miss','rush','calc','wert','plan','rush','calc','calc','miss','wert','wert'])
  // Eine genaue Frage hat drei Antworten. Wer zu kurz gerechnet hat, hat diese Tiefe übersehen.
  await p.evaluate(()=>{window.artAlt=rfArt;rfArt=()=>'b';partie()});assert.deepEqual(await reihe.evaluateAll(L=>L.map(b=>b.dataset.rf)),['nein','spaet','ja']);if(wer==='fridolin')assert.equal(await blase(),'Haben Sie gesehen, dass Ihr Läufer hängt?')
  await reihe.first().click();assert.equal(await p.evaluate(k=>P.res.why[k],k),'miss')
  assert.deepEqual(await p.evaluate(k=>{rfArt=artAlt;partie();rfAntwort(k,'tiefe','z1',{z:3});return HJ.s.tief},k),[[3,0]])
  // Beim Üben derselben Stellung kommt die Frage erst nach der Lösung, und nur einmal
  await p.evaluate(k=>{partie();openPuzzle(false,k)},k);assert.equal(await p.evaluate(()=>Z.mode+P.state),'puzzletry');assert.equal(await p.locator('.rfKarte,#rfReihe').count(),0,'Vor der Lösung verrät nichts die Antwort '+at)
  await p.evaluate(()=>{P.pv=[tgt(P.k)];P.state='solved';P.result='solved';renderZen()});await p.locator('.rfKarte [data-rf]').first().click();assert.equal(await p.evaluate(()=>P.res.why[P.k]),c);assert.equal(await p.locator('.rfKarte [data-rf]').count(),0);assert.ok((await p.locator('.rfKarte').innerText()).length>10)
  await p.evaluate(()=>renderZen());assert.equal(await p.locator('.rfKarte').count(),0)
  // Alle Beschriftungen passen in höchstens zwei Zeilen unter ihren Kreis, in jeder Sprache
  if(lang==='fr'){
   await p.evaluate(()=>partie());const texte=await p.evaluate(()=>{const s=[...document.querySelectorAll('#rfReihe small')];return s.length})
   assert.equal(texte,4);const zeilen=fs.readFileSync(path.join(__dirname,'../l10n/texts.csv'),'utf8').split('\n').filter(z=>/^rf\.(bauch|z1|z2|z3),/.test(z)).map(z=>z.split(',').slice(1));assert.equal(zeilen.length,4)
   for(let i=0;i<zeilen[0].length;i++){const zu=await p.evaluate(t=>[...document.querySelectorAll('#rfReihe small')].map((s,j)=>{s.textContent=t[j];return [s.scrollWidth-s.clientWidth,s.getBoundingClientRect().height]}).filter(([a,h])=>a>1||h>31),zeilen.map(z=>z[i]));assert.deepEqual(zu,[],zeilen.map(z=>z[i]).join())}
  }
  assert.deepEqual(errors,[])
 }finally{await p.close()}
}
