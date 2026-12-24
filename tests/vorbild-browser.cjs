/* Ergebniskarte: Vergleich der Eröffnung mit Partien von Großmeistern. Nur nach der Partie, nur Belegtes, ohne Urteil. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
const G=(id,w,b)=>({id,white:w,black:b,white_id:1,black_id:2,white_elo:2830,black_elo:2790,result:'1-0',date:'2024.05.01',event:'Norway Chess',eco:'C50',opening:'Italian Game',speed:'classical',plies:12,url:'https://lichess.org/x',evals:true,gm:[true,true]})
const P=(n,own,top,san,topn,gid='italgame',owngid='italgame')=>({n,own,top,san,topn,gid,owngid})
// Italienisch: drei eigene Züge wie Großmeister, im vierten zogen sie c3
const ITAL=[P(2761,1272,'e2e4','e4',1272),P(500,480,'e7e5','e5',480),P(462,429,'g1f3','Nf3',429),P(408,353,'b8c6','Nc6',353),P(364,103,'f1b5','Bb5',207),P(93,33,'g8f6','Nf6',54),P(38,1,'c2c3','c3',19,'carlcaru','')]
module.exports=async function models(browser,out){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2,dorf3:3},pro:1,stgV:1,stg:99,elo:800,eloN:14}})
 const runs=[[320,568,'dark','ru'],[390,844,'light','de'],[1280,800,'dark','en']].filter(r=>!process.env.NUR||r[0]===+process.env.NUR)
 await Promise.all((await Promise.all(runs.map(r=>one(browser,out,...r)))).map(f=>f()))
 console.log('PASS: Vergleich mit Großmeistern nach der Partie, Nachspielen und Rückweg, zwei Sätze vom Trainer, stumm ohne Belege, drei Breiten und drei Sprachen')
}
async function one(browser,out,width,height,theme,lang){
 const de=lang==='de',at=lang+' '+width,p=await browser.newPage({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE'}),errors=[],asked=[];let answer={},hold=null
 p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.stack||e.message))
 await p.route('**/api/gm/line**',async r=>{asked.push(new URL(r.request().url()).searchParams.get('moves'));if(hold)await hold;return answer===500?r.fulfill({status:502,json:{}}):r.fulfill({json:answer})})
 await p.route('**/api/gm/game/**',r=>r.fulfill({json:{...G('carlcaru','Carlsen, Magnus','Caruana, Fabiano'),san:'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O O-O'.split(' '),eval:[20,20,25,20,20,20,20,20,20,20,20,20],pgn:'',source:{}}}))
 await p.addInitScript(l=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus',sound:'0','coach-on':'1',coach:'erna'}))localStorage.setItem('ot-'+k,v)},lang)
 await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(de?'':'?lang='+lang));await p.locator('#tdgo').waitFor();await p.waitForFunction(()=>HJ.synced)
 const shot=x=>out&&p.screenshot({path:path.join(out,`vorbild-${x}-${lang}-${width}-${theme}.jpg`),quality:84,fullPage:true}),T=(k,o)=>p.evaluate(([k,o])=>window.eval('T')(k,o),[k,o]),box=p.locator('.geGm')
 const play=(moves,my='w',practice)=>p.evaluate(([moves,my,practice])=>{$('hjtoast')?.classList.remove('on');ls.set('ot-spsave','');goTab('spielen');spStart(spOpp('lotte'),my,'off',practice);if(!practice)game.load_pgn(moves);draw()},[moves,my,practice])
 const end=(res='0-1')=>p.evaluate(res=>{PG.over={res,why:'resign'};finishTrainerGame()},res),card=()=>p.waitForFunction(()=>!!document.querySelector('.geCard')),settled=async n=>{for(let i=0;i<100&&asked.length<n;i++)await p.waitForTimeout(20);await p.waitForTimeout(120)}
 const fits=async()=>{assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,'Passt bei '+at);assert.doesNotMatch(await p.locator('.geCard').innerText(),/\bgmv\.|\{\w\}|undefined/,at)}
 const fitsBoard=async()=>assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,'Trainer passt bei '+at)
 // Der Vergleich ist da, aber zugeklappt: Erst ein Tipp auf „Mehr zu dieser Partie“ zeigt ihn.
 const more=async()=>{const b=p.locator('#geMore');await box.waitFor({state:'attached'});assert.equal(await box.isVisible(),false);assert.equal(await b.getAttribute('aria-expanded'),'false');await b.click();assert.equal(await b.getAttribute('aria-expanded'),'true');assert.equal(await p.evaluate(()=>document.activeElement.id),'geMore')}
 const LINE='1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. h3 Nf6'
 return async()=>{try{
  answer={ready:true,plies:ITAL,games:{carlcaru:G('carlcaru','Carlsen, Magnus','Caruana, Fabiano'),italgame:G('italgame','Anand, V','Gukesh, D')}}
  // 1 · Während der Partie wird nichts gefragt und nichts gezeigt. Danach: Lob, die Abweichung ohne Urteil, ein Beleg.
  await play(LINE);await p.waitForTimeout(150);assert.equal(asked.length,0,'Keine Hilfe während der Partie');assert.equal(await box.count(),0);await end();await card();await more();await box.waitFor()
  assert.equal(asked[0],'e2e4,e7e5,g1f3,b8c6,f1c4,f8c5,h2h3,g8f6');const m=await p.evaluate(()=>[de('c3'),de('h3')]);const text=await box.locator('p').innerText()
  assert.equal(text,await T('gmv.like',{n:3})+' '+await T('gmv.here',{n:4,a:19,b:38,m:m[0],own:m[1]}));assert.match(await p.locator('#vbGame').innerText(),/Carlsen – Caruana, 2024/);await fits();await shot('karte')
  // Der goldene Schritt bleibt der einzige und steht darüber.
  assert.equal(await p.locator('.geCard .btn.pri').count(),1);assert.ok(await p.evaluate(()=>document.querySelector('.geCard .btn.pri').getBoundingClientRect().bottom<=document.querySelector('.geGm').getBoundingClientRect().top));assert.ok((await p.locator('#vbGame').boundingBox()).height>=44)
  // 2 · Nachspielen aus Sicht dessen, der den Zug fand. Zurück steht die eigene Karte unverändert da und funktioniert weiter.
  const before=await p.locator('.geCard').innerText();await p.locator('#vbGame').click();await p.waitForFunction(()=>mode==='gm'&&GMR?.gid==='carlcaru');assert.equal(await p.evaluate(()=>GMR.side),'w');assert.equal(await p.evaluate(()=>$('spback').title),await T('gmv.back'));assert.equal(await p.evaluate(()=>document.body.classList.contains('gameEnd')),false)
  await p.locator('#spback').click();await card();assert.equal(await p.locator('.geCard').innerText(),before);assert.deepEqual(await p.evaluate(()=>[document.activeElement.id,mode,side,game.history().length,PG.over.res,$('board').getClientRects().length>0]),['vbGame','play','w',8,'0-1',true]);assert.equal(asked.length,1,'Nicht noch einmal gefragt')
  await p.locator('[data-ge="0"]').click();await p.waitForFunction(()=>view==='game')
  // 3 · Schwarz: gezählt werden nur die eigenen Züge, das Lob nennt den eigenen letzten.
  answer={ready:true,plies:[P(9,9,'e2e4','e4',9),P(9,9,'e7e5','e5',9),P(9,9,'g1f3','Nf3',9),P(9,8,'b8c6','Nc6',8),P(9,0,'f1b5','Bb5',9),P(9,7,'f8c5','Bc5',7)],games:{italgame:G('italgame','Anand, V','Gukesh, D')}}
  await play(LINE,'b');await end('1-0');await card();await more();await box.waitFor();assert.equal(await box.locator('p').innerText(),await T('gmv.like',{n:3}));assert.match(await p.locator('#vbGame').innerText(),/Anand – Gukesh/)
  // 4 · Zu wenig Belege, keine Partien geladen, Fehler: Der Platz bleibt leer, die Karte vollständig.
  let n=asked.length
  for(const a of [{ready:true,plies:[P(9,9,'e2e4','e4',9),P(9,9,'e7e5','e5',9),P(4,0,'f1c4','Bc4',4)],games:{}},{ready:true,plies:[P(9,2,'d2d4','d4',2)],games:{}},{ready:true,plies:ITAL.slice(0,4),games:{}},{ready:false,plies:[],games:{}},500]){answer=a;await play(LINE);await end();await card();await settled(++n);assert.equal(await box.count(),0,JSON.stringify(a).slice(0,60));assert.equal(await p.locator('.geCard .btn.pri').count(),1)}
  // Bekannte Stellung ohne Partie als Beleg: Text ja, Knopf nein
  answer={ready:true,plies:ITAL,games:{}};await play(LINE);await end();await card();await settled(++n);assert.equal(await box.count(),1);assert.equal(await p.locator('#vbGame').count(),0)
  // 5 · Partien mit Vorgabe haben eine andere Grundstellung und werden nicht verglichen.
  await play('','w','n');await p.evaluate(()=>{for(let i=0;i<4;i++)game.move(game.moves()[0])});await end();await card();await p.waitForTimeout(200);assert.equal(asked.length,n);assert.equal(await box.count(),0)
  // 6 · Die Antwort kommt erst nach dem Start der nächsten Partie: Dort erscheint sie nicht.
  let free;hold=new Promise(r=>free=r);await play(LINE);await end();await card();await settled(++n);await play('1. d4 d5');free();hold=null;await p.waitForTimeout(250);assert.equal(await p.locator('.geCard').count(),0);assert.equal(await box.count(),0)
  // 7 · Der Trainer während der Partie: erst ab dem vierten eigenen Zug, höchstens zwei Sätze, nie der Zug der Großmeister.
  const say=()=>p.evaluate(()=>$('cobub').classList.contains('hide')?'':$('cotext').textContent),talk=async(moves,my='w')=>{await p.evaluate(([m,my])=>{game.load_pgn(m);side=my;coSay('');return vbTalk(game)},[moves,my]);return say()}
  const known=k=>Array.from({length:24},(_,i)=>P(40,i<k?20:0,'a2a3','a3',9));answer={ready:true,plies:known(24),games:{italgame:G('italgame','Anand, V','Gukesh, D')}}
  await p.evaluate(()=>{CO.id='erna';CO.on=true});await play('');n=asked.length
  assert.equal(await talk('1. e4 e5 2. Nf3 Nc6 3. Bc4'),'');assert.equal(asked.length,n,'Vor dem vierten Zug keine Frage')
  assert.equal(await talk('1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. c3'),await T('gmv.talk',{n:20})+' '+await T('gmv.eg',{w:'Anand',b:'Gukesh',y:'2024'}));await fitsBoard();await shot('trainer')
  assert.equal(await talk('1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. c3 Nf6 5. d3'),'','Nur einmal')
  answer={...answer,plies:known(10)};assert.equal(await talk('1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. c3 Nf6 5. d3 d6 6. h3'),await T('gmv.leave'));n=asked.length
  assert.equal(await talk('1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. c3 Nf6 5. d3 d6 6. h3 h6 7. a4'),'');assert.equal(asked.length,n,'Danach ist Ruhe')
  // Kritik des Trainers geht vor, Schwarz zählt eigene Züge, bei Prüfung und ohne Partien bleibt es still.
  answer={...answer,plies:known(24)};await play('');await p.evaluate(()=>{game.load_pgn('1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. c3');side='w';coSay('Oje','crit');return vbTalk(game)});assert.equal(await say(),'Oje')
  await play('','b');assert.notEqual(await talk('1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. c3 Nf6','b'),'');await play('');await p.evaluate(()=>{EX.on=true});n=asked.length;assert.equal(await talk('1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. c3'),'');assert.equal(asked.length,n);await p.evaluate(()=>{EX.on=false})
  answer={ready:false,plies:[],games:{}};await play('');assert.equal(await talk('1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. c3'),'')
  assert.deepEqual(errors,[])
 }finally{await p.close()}}
}
