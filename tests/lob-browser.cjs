/* Lob mit Schlagwort (#275, 21e-lob.js): Jeder starke Zug bekommt höchstens ein Schlagwort, am Brett, in der Zugliste und in der Summe.
   Beim stärksten Zug einer frischen Partie fragt der Trainer einmal nach. Weiterklicken überspringt, das Lob bleibt. */
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs')
const {server,seed}=require('./browser-fixture.cjs'),F=require('./lob-fixture.json'),X=require('./momente-fixture.json')
module.exports=async function lob(browser,out){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1},pro:1,stgV:1,stg:99,elo:1700,eloN:14}})
 await Promise.all([[390,844,'de','erna','light'],[390,844,'ru','irina','dark'],[1280,800,'de','fridolin','dark']].map(a=>einer(browser,out,...a)))
 console.log('PASS: Starke Züge bekommen ihr Schlagwort, die Summe stimmt, der Trainer fragt höchstens einmal, und das Lob bleibt auch ohne Antwort')
}
async function einer(browser,out,width,height,lang,wer,farbe){
 const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce',locale:'de-DE',colorScheme:farbe}),errors=[],at=lang+' '+width;p.setDefaultTimeout(12000);p.on('pageerror',e=>errors.push(e.stack||e.message))
 await p.addInitScript(([l,w,f])=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus',sound:'0',coach:w,theme:f}))localStorage.setItem('ot-'+k,v)},[lang,wer,farbe])
 try{
  await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(lang==='de'?'':'?lang='+lang));await p.waitForFunction(()=>MEHR.da&&HJ.synced)
  const T=(k,o)=>p.evaluate(([k,o])=>T(k,o),[k,o]),bild=n=>out&&p.screenshot({path:path.join(out,`lob-${n}-${lang}-${width}.jpg`),type:'jpeg',quality:84})
  // 1 · Die Einordnung an nachgerechneten Stellungen
  const W=await p.evaluate(F=>F.map(x=>{const g=new Chess(x.fen);mvUci(g,x.u);const v={fens:[x.fen,g.fen()],uci:[x.u],an:[{pv:x.pv}],my:x.fen.split(' ')[1]},uhr=(r,tc)=>lbWort({...v,clocks:{0:r},tc},0,0)
   return {san:x.san,w:lbWort(v,0,0),nach:lbWort(v,0,1),knapp:lbWort({fens:[0,0,...v.fens],uci:[0,0,x.u],an:[0,0,...v.an],my:v.my,clocks:{0:20,2:15},tc:'600+0'},2,1),genug:lbWort({fens:[0,0,...v.fens],uci:[0,0,x.u],an:[0,0,...v.an],my:v.my,clocks:{0:300,2:280},tc:'600+0'},2,0)}}),F)
  assert.deepEqual(W.map(x=>[x.san,x.w]),F.map(x=>[x.san,x.w]),at);for(const [i,x] of W.entries()){assert.equal(x.nach,'nach');assert.equal(x.knapp,'zeit','Zeitnot geht vor');assert.equal(x.genug,F[i].w,'Mit genug Zeit zählt der Zug')}
  // 2 · Eine Partie mit drei starken Zügen. tage: wie lange sie her ist, behalten: gespeicherte Antworten bleiben wie nach dem Neuladen
  await p.evaluate(X=>{evalPos=async()=>({src:'keine',cp:0,mate:null,best:null,pv:[]})
   window.partie=(tage=0,behalten=false,ohne=false)=>{HJ.s.elo=1700;HJ.s.tief=[];setView('heute');setView('game');const d=new Date(Date.now()-tage*86400000),z=n=>String(n).padStart(2,'0')
    const pgn='[White "Ada"]\n[Black "Ben"]\n[Date "'+[d.getFullYear(),z(d.getMonth()+1),z(d.getDate())].join('.')+'"]\n\n'+X.pgn;loadGame(pgn);if(!behalten){ls.set('ot-pz-'+GV.id,'{}');loadGame(pgn)}window.pgnJetzt=pgn
    Object.assign(GV,{my:'w',myKnown:true,op:null});GV.an=X.an.map(([cp,mate,pv])=>({src:'Stockfish',depth:12,cp,mate,best:pv.split(' ')[0]||null,pv:pv?pv.split(' '):[]}));GV.an[0].zw=[]
    // Die drei Züge: der beste mit deutlichem Abstand zum zweitbesten, die Zugfolge ist die der Partie
    if(!ohne)for(const [i,k] of window.drei.entries()){GV.an[k].best=GV.uci[k];GV.an[k].pv=GV.uci.slice(k,k+9);GV.an[k].zw=[300,60*i-60]}
    classify();gRender();openZen()}
   window.drei=[];window.partie(0,false,true);window.drei=GV.uci.map((u,k)=>k).filter(k=>k>=10&&myMove(k)&&!['blun','mmate'].includes(kind(k))&&!szKlar(GV.fens[k],GV.uci[k],GV.uci[k-1])).slice(-3)
   window.lage=()=>{const r=q=>{const b=document.querySelector(q).getBoundingClientRect();return [b.x,b.y,b.width,b.height].join()};return ['#zboard','#znav','#zact'].map(r)}},X)
  const L=await p.evaluate(()=>{partie();return {drei,L:lbPartie(),summe:lbSumme(),stark:keyMoves().filter(szStark),erst:SZ.erst}})
  if(process.env.ZEIG)console.log(at,JSON.stringify(L),await p.evaluate(()=>drei.map(k=>[sanNum(GV.fens[k],[GV.san[k]]),GV.fens[k],lbFrage(k)])))
  assert.deepEqual(L.stark,L.drei);assert.deepEqual(L.L.map(e=>e.p),L.drei);assert.equal(L.erst,L.drei[0],'Der mit dem größten Abstand')
  const zahl={};for(const e of L.L)if(e.c)zahl[e.c]=(zahl[e.c]||0)+1;assert.ok(Object.keys(zahl).length,at)
  const soll=(await Promise.all(Object.entries(zahl).sort((a,b)=>b[1]-a[1]).map(async([w,n])=>`${n} × ${await T('lb.'+w)}`))).join(', ');assert.equal(L.summe,soll,at)
  // Am Brett, neben der Einstufung und in der Zugliste dasselbe Wort, ohne Fragezeichen und nicht zum Ändern
  await p.evaluate(()=>partie(9));const mit=L.L.find(e=>e.c),wort=await T('lb.'+mit.c);await p.evaluate(k=>goMove(k),mit.p)
  assert.equal(await p.locator('#lbKopf').innerText(),wort);assert.equal(await p.locator('#zvlbl .uw').innerText(),wort);assert.ok((await p.locator('#ztext .tsl .uw').allInnerTexts()).includes(wort),at);assert.equal(await p.locator('#uwKopf,#uwWahl').count(),0);assert.equal(await p.locator('#rfReihe').count(),0,'Nach neun Tagen fragt niemand mehr')
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,at);await bild('zug')
  // „Warum?“ führt durch die eigene Zugfolge bis zum Merksatz
  await p.locator('#ztext .zwhy').first().click();assert.equal(await p.evaluate(()=>Z.weg.von),mit.p);assert.ok(await p.evaluate(()=>Z.weg.steps.length>1&&Z.weg.steps[0].us[0]===GV.uci[Z.weg.von]&&Z.weg.steps.every(s=>s.art!=='problem')),'Kein Fehler, also auch kein besserer Zug '+at)
  // Ohne starken Zug kein Lob
  assert.deepEqual(await p.evaluate(()=>{partie(0,false,true);return [lbPartie(),lbSumme(),keyMoves().filter(szStark)]}),[[],'',[]])
  // 3 · Am Ende zuerst das Gute
  await p.evaluate(()=>{partie();zSchluss()});const ende=(await p.locator('#zsrc').innerText()).split('\n').filter(Boolean);assert.equal(ende[0],await T('lb.summe',{l:soll}),at);assert.equal(ende[1],await p.evaluate(()=>T('lb.arbeit',{l:uwSumme()})));assert.equal(ende.length,2);assert.equal(await p.locator('#lbKopf').count(),0);await bild('ende')
  // 4 · Die Frage beim stärksten Zug
  await p.evaluate(()=>{window.artAlt=lbFrageArt;lbFrageArt=()=>'lob.matt';window.k=drei[0];const m=momente;momente=()=>[...new Set([...m(),k])].sort((a,b)=>a-b);partie();goMove(k)})
  const reihe=p.locator('#rfReihe [data-rf]'),blase=()=>p.locator('#ztext').innerText().then(t=>t.replace(/\s+/g,' ').trim()),lage=await p.evaluate(()=>lage())
  assert.deepEqual(await reihe.evaluateAll(L=>L.map(b=>b.dataset.rf)),['ja','anfang','bauch'],at);assert.equal(await blase(),{de:wer==='fridolin'?'Stark! Haben Sie das Matt bis zum Ende gesehen?':'Stark! Hast du das Matt bis zum Ende gesehen?',ru:'Сильно! Удалось увидеть мат до конца?'}[lang])
  const staerkstes=L.L[0].c;assert.ok(staerkstes);assert.equal(await p.locator('#lbKopf').innerText(),await T('lb.'+staerkstes),'Das Lob steht schon da '+at)
  const kr=await reihe.evaluateAll(L=>L.map(b=>{const r=b.querySelector('.kr').getBoundingClientRect(),s=b.querySelector('small');return [r.width,r.height,s.scrollWidth<=s.clientWidth+1]}));assert.deepEqual(kr,[[44,44,true],[44,44,true],[44,44,true]],at);await bild('frage')
  assert.deepEqual(await p.evaluate(()=>keyMoves().filter(x=>szStark(x)&&rfOffen(x))),[L.drei[0]],'Höchstens eine Frage zum Lob je Partie')
  for(const a of ['ja','anfang','bauch']){
   await p.evaluate(()=>{partie();goMove(k)});await p.locator(`#rfReihe [data-rf=${a}]`).click();assert.equal(await reihe.count(),0)
   assert.deepEqual(await p.evaluate(()=>[P.res.lob,P.res.why??null]),[{[L.drei[0]]:a},null],'Lob ist keine Ursache '+at);assert.ok((await blase()).startsWith(await T(`rf.a.lob.${a}.${wer}`)),at);assert.deepEqual(await p.evaluate(()=>lage()),lage,'Das Brett bleibt stehen '+at)
   assert.equal(await p.locator('#lbKopf').count(),1,'Das Lob bleibt bei jeder Antwort')
   await p.evaluate(()=>zAdvance());assert.equal(await p.evaluate(()=>Z.weg?.von??null),a==='ja'?null:L.drei[0],'Der Trainer zeigt den Rest nur, wenn er fehlte '+at)
   await p.evaluate(()=>{partie(0,true);goMove(k)});assert.equal(await reihe.count(),0,'Nach dem Neuladen fragt er nicht noch einmal '+at)
  }
  await p.evaluate(()=>{partie();goMove(k)});await p.locator('#znext').click();assert.deepEqual(await p.evaluate(()=>[Z.k,P.res.lob??null,P.res.frag]),[L.drei[0],null,[L.drei[0]]],'Weiterklicken überspringt '+at);assert.equal(await reihe.count(),0);assert.equal(await p.locator('#lbKopf').count(),1)
  await p.evaluate(()=>{partie(6);goMove(k)});assert.equal(await reihe.count(),0,'Nach einigen Tagen weiß es niemand mehr')
  // Bei einer Taktik weiß der Spieler besser, wie weit er gesehen hat. Bei allem anderen bleibt das Wort.
  const S=await p.evaluate(()=>{const bau=(fen,us,wahl)=>{const g=new Chess(fen),fens=[fen];for(const u of us){mvUci(g,u);fens.push(g.fen())}return lbListe({fens,uci:us,an:fens.map((x,i)=>({pv:us.slice(i)})),my:'w'},[0],()=>false,wahl).map(e=>e.c+(e.a||''))[0]}
   // Damenopfer, dann Matt auf der Grundreihe
   const zwei=['r5k1/5ppp/8/8/8/8/4QPPP/4R1K1 w - - 0 1',['e2e8','a8e8','e1e8']],ruhig=['4k3/8/8/8/8/8/4P3/4K3 w - - 0 1',['e2e4','e8e7']]
   return {ohne:bau(...zwei),ja:bau(...zwei,{0:'ja'}),anfang:bau(...zwei,{0:'anfang'}),bauch:bau(...zwei,{0:'bauch'}),falsch:bau(...zwei,{0:'<b>'}),ruhig:bau(...ruhig),ruhigAnfang:bau(...ruhig,{0:'anfang'})}})
  assert.deepEqual(S,{ohne:'miss',ja:'calcja',anfang:'missanfang',bauch:'missbauch',falsch:'miss',ruhig:'plan',ruhigAnfang:'plananfang'})
  // Die Frage passt zum Brett, und ohne sicheres Motiv gibt es keine
  const Q=await p.evaluate(()=>{const r={},alt={fens:GV.fens,uci:GV.uci,an:GV.an},lp=lbPartie,fr=artAlt
   for(const [n,fen,pv,c] of [['matt','r5k1/5ppp/8/8/8/8/4QPPP/4R1K1 w - - 0 1','e2e8 a8e8 e1e8','miss'],['gabel','r3k3/8/8/3N4/8/8/8/4K3 w - - 0 1','d5c7 e8d7 c7a8','miss'],['spiess','4q3/8/8/4k3/8/8/8/R5K1 w - - 0 1','a1e1 e5d6 e1e8','miss'],['droht','4k3/8/8/8/8/8/4P3/4K3 w - - 0 1','e2e4 e8e7 e1e2','rush'],['plan','4k3/8/8/8/8/8/4P3/4K3 w - - 0 1','e2e4 e8e7 e1e2','plan'],['nichts','4k3/8/8/8/8/8/4P3/4K3 w - - 0 1','e2e4 e8e7 e1e2',''],['kurz','4k3/8/8/8/8/8/4P3/4K3 w - - 0 1','e2e4 e8e7','plan']]){
    const L=pv.split(' ');Object.assign(GV,{fens:[fen],uci:[L[0]],an:[{pv:L}]});lbPartie=()=>[{p:0,c}];r[n]=fr(0)}
   lbPartie=lp;Object.assign(GV,alt);return r})
  assert.deepEqual(Q,{matt:'lob.matt',gabel:'lob.gabel',spiess:'lob.spiess',droht:'lob.droht',plan:'lob.plan',nichts:'',kurz:''},at)
  // 5 · Gespeichert wird dasselbe, ob am Brett oder nebenher gerechnet
  const G=await p.evaluate(()=>{partie();P.res.lob={[k]:'bauch'};const a=GV.an,b=srvSummary().why.l,w=ixPartie(pgnJetzt,a,'w',{},{[k]:'bauch'}).l,ohne=ixPartie(pgnJetzt,a.map(({zw,...e})=>e),'w');return {b,w,ohne:'l' in ohne}});assert.ok(G.b.length&&G.b.every(e=>e.c));assert.equal(G.ohne,false,'Ältere Auswertungen zählen beim Fortschritt nicht mit')
  assert.deepEqual(G.w.filter(e=>G.b.some(x=>x.p===e.p)),G.b.filter(e=>G.w.some(x=>x.p===e.p)),at);assert.equal(G.b[0].a,'bauch')
  // 6 · Fortschritt: Übersehen seltener, Scharfer Blick häufiger. Bauchgefühl zählt nicht.
  const P=await p.evaluate(()=>{const neu=(a='')=>({e:[],l:[{p:20,c:'miss',...(a?{a}:{})}]}),alt={e:[{p:9,k:'blun',c:'miss'}],l:[]},mal=(n,x)=>Array(n).fill(x),r={gut:lbFortschritt([...mal(5,neu()),...mal(5,alt)]),bauch:lbFortschritt([...mal(5,neu('bauch')),...mal(5,alt)]),wenig:lbFortschritt([...mal(4,neu()),...mal(5,alt)]),frueher:lbFortschritt([...mal(5,neu()),...mal(5,{e:alt.e})]),gleich:lbFortschritt(mal(10,neu()))}
   const vor=TV.data;TV.data={games:[...mal(5,neu()),...mal(5,alt)].map((w,i)=>({played_at:1e6-i,summary:{why:{v:1,...w}}}))};r.html=uwProfil();TV.data=vor;return r})
  assert.deepEqual([P.gut,P.bauch,P.wenig,P.frueher,P.gleich],['miss',null,null,null,null]);assert.ok(P.html.includes('id="lbFort"')&&P.html.includes(await T('lb.sicht')),at)
  // 7 · Jede Sprache passt: das Wort neben der Einstufung, die Antworten unter ihrem Kreis
  if(width===390&&lang==='de'){
   await p.evaluate(()=>{partie();goMove(k)});const Z=fs.readFileSync(path.join(__dirname,'../l10n/texts.csv'),'utf8').split('\n'),zeile=k=>Z.find(z=>z.startsWith(k+',')).split(',').slice(1)
   for(const w of zeile('rf.anfang')){const eng=await p.evaluate(w=>{const s=document.querySelectorAll('#rfReihe small')[1];s.textContent=w;return [s.scrollWidth-s.clientWidth,s.getBoundingClientRect().height]},w);assert.ok(eng[0]<=1&&eng[1]<=31,w+eng)}
   for(const c of ['rush','miss','calc','plan','wert','nach','zeit'])for(const w of zeile('lb.'+c))assert.equal(await p.evaluate(w=>{$('lbKopf').textContent=w;const a=$('lbKopf').getBoundingClientRect(),h=document.querySelector('#zen .zhead').getBoundingClientRect();return a.right<=h.right+1&&a.height<30},w),true,w)
  }
  assert.deepEqual(errors,[])
 }finally{await p.close()}
}
