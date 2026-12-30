/* Stimmen am Brett: Sprechliste passt zur App, Gegner und Trainer sprechen genau den gezeigten Satz, lassen einander ausreden
   und schweigen, wenn man es nicht will. Die Töne sind erzeugte Stille. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs'),B=require('./brettsaetze.cjs')
function silence(ms){const n=Math.round(8*ms),b=Buffer.alloc(44+n,128);b.write('RIFF',0);b.writeUInt32LE(36+n,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(8000,24);b.writeUInt32LE(8000,28);b.writeUInt16LE(1,32);b.writeUInt16LE(8,34);b.write('data',36);b.writeUInt32LE(n,40);return b}
module.exports=async function brettstimmen(browser,out){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2,dorf3:3,dorf4:4},pro:1,stgV:1,stg:99,elo:900,eloN:14}})
 const open=async(width,theme,{lang='de',ms=250,on='1',sound='0'}={})=>{
  const p=await browser.newPage({viewport:{width,height:844},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE'}),errors=[],heard=[],len={ms}
  p.setDefaultTimeout(12000);p.on('pageerror',e=>errors.push(e.stack||e.message))
  await p.route('**/audio/de/*',r=>{if(r.request().resourceType()==='media')heard.push(new URL(r.request().url()).pathname.split('/').pop().replace('.mp3',''));return r.fulfill({contentType:'audio/wav',body:silence(len.ms)})})
  await p.addInitScript(l=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus',coach:'erna','coach-on':'1'}))localStorage.setItem('ot-'+k,v)},lang)
  await p.goto('http://127.0.0.1:'+server.address().port+'/frame?lang='+lang+'&ui='+encodeURIComponent(JSON.stringify({sound,...(on==null?{}:{voices:on})})));await p.locator('#tdLos').waitFor();await p.waitForFunction(()=>HJ.synced)
  // Jede Aufnahme der Sprechliste gilt als vorhanden, damit der Test nicht von der Aufnahme abhängt.
  await p.evaluate(ids=>{for(const id of ids)VL_FILES[id]='abc'},Object.keys(LISTE));await p.mouse.click(2,2)
  return{p,errors,heard,len,names:()=>heard.filter((x,i,a)=>x!==a[i-1]&&/-k/.test(x)),quiet:()=>p.waitForFunction(()=>!VL.say&&!VLB.q.length),
   // Die App liest die Blase erst beim nächsten Bild. Vorher ist es immer still, deshalb erst abwarten, dass sie den Satz kennt.
   read:(role,t)=>p.waitForFunction(([role,t])=>VLB.seen[role]?.endsWith('|'+t),[role,t])}
 }
 const LISTE={};{let id;for(const l of fs.readFileSync(B.ZIEL,'utf8').split('\n')){const h=/^\[(.+)\]$/.exec(l),t=/^([a-z]+): (.+)/.exec(l);if(h)LISTE[id=h[1]]={};else if(t)LISTE[id][t[1]==='zeigt'?'zeigt':'sagt']=t[2].replace(/^\[[a-z ]+\] /,'')}}
 const start=p=>p.evaluate(()=>{ls.set('ot-spsave','');goTab('spielen');spStart(spOpp('lotte'),'w','off');draw()})
 const shown=id=>LISTE[id].zeigt||LISTE[id].sagt
 // 1 · Die Sprechliste ist genau das, was die App sagt. Geändert? node tests/brettsaetze.cjs --schreiben
 {const {p,errors}=await open(390,'light');try{
  const L=await p.evaluate(B.sammeln);assert.equal(new Set(L.map(x=>x[0])).size,L.length)
  assert.equal(B.liste(L,B.stimmen()),fs.readFileSync(B.ZIEL,'utf8'),'stimmen/de/brett/texte.txt ist veraltet')
  // Züge, Felder, Zahlen, Gegner und der eigene Name ändern die Aufnahme nicht. Ein anderer Satz schon.
  assert.deepEqual(await p.evaluate(()=>{HJ.me={...HJ.me,name:'Rosa'};const k=(a,b)=>JSON.stringify(vlFind('erna',a))===JSON.stringify(vlFind('erna',b))&&vlFind('erna',a).length>0
   return[k('Nach Lxf7+ kommt Dd8+, und dein Turm ist weg.','Nach e4 kommt O-O-O, und dein Turm ist weg.'),k('Als Nächstes wartet Ben (≈ 900).','Als Nächstes wartet Pullunder-Paul (≈ 1050).'),vlFind('erna','Hier steht etwas Neues. Was droht dir?').length,vlFind('erna','Was droht dir? Hier steht etwas Neues.').length,
    vlFind('turmalin','Du bist weit gekommen, Rosa. Zeig mir alles, was du gelernt hast.').length,vlFind('schatten','Ich kenne deine Züge.').length]}),[true,true,0,1,1,0]);assert.deepEqual(errors,[])
 }finally{await p.close()}}
 await Promise.all([[320,'dark'],[390,'light'],[1280,'dark']].map(async([width,theme])=>{const {p,errors,heard,len,names,quiet,read}=await open(width,theme);try{
  // 2 · Partie: Der Gegner begrüßt, gesprochen wird der Satz aus seiner Blase. Neuzeichnen wiederholt nichts.
  await start(p);await p.evaluate(()=>{SP.say=SAY_CHAR.lotte.start[0];draw()})
  await p.locator('#otext .obub p').waitFor();const say=(await p.locator('#otext .obub p').innerText()).trim();await read('foe',say);await quiet();assert.equal(names().filter(x=>x.startsWith('lotte')).map(shown).at(-1),say)
  const n=heard.length;await p.evaluate(()=>{draw();draw()});await p.waitForTimeout(120);assert.equal(heard.length,n,'Neuzeichnen spricht nicht noch einmal')
  // 3 · Gegner und Trainer zugleich: einer nach dem anderen, ein neuer Satz derselben Person ersetzt den alten.
  heard.length=0;await p.evaluate(()=>{SP.say='Mampf!';draw();coSay(T('think.q2'))});await read('foe','Mampf!');await read('coach','Was droht dir?');await quiet();assert.deepEqual(names().map(shown),['Mampf!','Was droht dir?'])
  heard.length=0;await p.evaluate(()=>{coSay('');SP.say=SAY_CHAR.lotte.check[0];draw()});await p.waitForFunction(()=>VL.say);await p.evaluate(()=>{SP.say='Mein Pferdchen!';draw()});await read('foe','Mein Pferdchen!');await quiet();assert.equal(shown(names().at(-1)),'Mein Pferdchen!')
  if(out)await p.screenshot({path:path.join(out,`brettstimmen-${width}-${theme}.jpg`),quality:84})
  // 4 · Minispiel: Regel und Tipp in Stücken, nacheinander. Verlassen macht still.
  heard.length=0;await p.evaluate(()=>{HJ.s.mg||={};HJ.s.mg.schafe={lv:0};mgStart('schafe')});await p.waitForFunction(()=>VL.say);await quiet()
  const mini=names().map(shown),card=(await p.locator('#otext .cobub p').innerText()).trim();assert.ok(card.startsWith(mini.filter(x=>card.includes(x)).join(' ')));assert.ok(mini.some(x=>x.startsWith('Tipp:'))&&mini.length>=3,mini.join('|'))
  len.ms=6000;await p.evaluate(()=>{MGS.co=T('re.lost.schafe');draw()});await p.waitForFunction(()=>VL.say&&VL.au.currentTime>0);await p.evaluate(()=>goTab('heute'));await p.waitForFunction(()=>!VL.say&&VL.au.paused,null,{timeout:2500});len.ms=250
  assert.deepEqual(errors,[])
 }finally{await p.close()}}))
 // 5 · Lernen: Eröffnung Zug für Zug, Endspiel und die Erklärung nach dem Rätsel. Der eigene Zug davor steht nur da und hält nichts auf. Fridolin siezt.
 await Promise.all(['erna','fridolin'].map(async who=>{const {p,errors,heard,names,quiet}=await open(390,'light');try{
  const sie=who==='fridolin',gesagt=()=>names().filter(x=>x.startsWith(who+'-')).map(id=>LISTE[id].sagt),text=()=>p.locator('#otext .cotx').innerText().then(t=>t.replace(/\s+/g,' '))
  const hoert=async t=>{for(let i=0;i<80&&!gesagt().some(x=>x.includes(t));i++)await p.waitForTimeout(50);assert.ok(gesagt().some(x=>x.includes(t)),who+' sagt nicht „'+t+'“, sondern: '+gesagt().join(' | '));await quiet()}
  await p.evaluate(who=>{CO.id=who;ls.set('ot-coach',who);olStart({rep:0,count:3,stage:'see'});},who)
  await hoert(sie?'Schauen Sie sich den ersten Zug an.':'Schau dir den ersten Zug an.');heard.length=0
  const zug=await p.evaluate(()=>{ply=1;draw();return lehrSie(line.ch.m[0])});await quiet();for(let i=0;i<40&&!gesagt().length;i++)await p.waitForTimeout(50)
  assert.deepEqual(names().map(shown),[zug]);assert.doesNotMatch(gesagt()[0],/[a-h][1-8]/,'Felder werden ausgesprochen')
  // Selbstständig spielen: Der Trainer eröffnet, meldet sich bei jedem falschen Zug und lobt den richtigen. Die Lösung verrät er nicht.
  const zieh=(a,b)=>p.evaluate(([a,b])=>[a,b].forEach(q=>tap(q,parse(curFen()))),[a,b]),blasen=()=>p.evaluate(()=>[...document.querySelectorAll('#openingLesson .cobub,#ocard .cobub[data-voice]')].filter(e=>e.checkVisibility()).length)
  heard.length=0;await p.evaluate(()=>olStart({rep:0,count:3,stage:'recall'}));await hoert(sie?'Ziehen Sie den ersten Zug.':'Zieh den ersten Zug.');assert.match(await text(),/ohne Fehler und ohne Hinweise/);assert.equal(await blasen(),1,'Eine Blase, keine zweite darüber');assert.equal(await p.locator('#olabel').innerText(),'Selbstständig spielen')
  for(let i=0;i<2;i++){heard.length=0;await zieh('a2','a3');await hoert(sie?'Versuchen Sie es noch einmal.':'Versuch es noch einmal.');const t=await text();assert.match(t,/a3 ist nicht der Theoriezug/);assert.doesNotMatch(t,/e4/)}
  heard.length=0;await zieh('e2','e4');await p.waitForFunction(()=>ply===2&&!busy);await quiet();const lob=await p.evaluate(()=>coach().pr.findIndex(t=>document.querySelector('#otext .cotx').innerText.includes(t)));assert.ok(lob>=0,'Lob steht in der Blase');assert.deepEqual([...new Set(heard)],[who+'-pr'+(lob+1)],'und ist einmal zu hören')
  // Mit Hilfe bleibt es bei der Erklärung, nur der falsche Zug kommt dazu. Ein neuer Anlauf beginnt ohne ihn.
  heard.length=0;await p.evaluate(()=>olStart({rep:0,count:3,stage:'guide'}));await zieh('a2','a3');await hoert(sie?'Versuchen Sie es noch einmal.':'Versuch es noch einmal.');await zieh('e2','e4');await p.waitForFunction(()=>ply===2&&!busy);assert.doesNotMatch(await text(),/Theoriezug/);await p.evaluate(()=>setMode('drill',true));assert.doesNotMatch(await text(),/Theoriezug/)
  heard.length=0;await p.evaluate(()=>{setView('endspiel');EG.i=ENDG.findIndex(e=>e.id==='krk');endStart(0)});await hoert(sie?'sperrt Ihr Turm den König ein?':'sperrt dein Turm den König ein?')
  if(sie){assert.match(await text(),/Ihr Turm/);assert.doesNotMatch(await text(),/\b(dein|du|dir)/i)}
  heard.length=0;await p.evaluate(()=>{EG.state='miss';EG.msg='<strong>'+esc(T('end.misswin',{m:'Kd5'}))+'</strong> '+esc(endStepText('krk',0));draw()});await hoert('Damit ist der Gewinn weg.');assert.ok(gesagt()[1].startsWith('Abschneiden:'))
  heard.length=0;await p.route('**/api/tactics/result',r=>r.fulfill({json:{rating:990,delta:-10}}))
  await p.evaluate(()=>soPlay({id:null,fen:'4k3/8/8/8/8/2n5/8/R3K2R b KQ - 0 1',moves:'c3e4 e1g1',rating:900,themes:'fork short',themes_de:[],review:1}));await p.waitForFunction(()=>TC.state==='try'&&!TC.busy)
  await p.evaluate(()=>{tacTap('e1');tacTap('g1')});await p.waitForFunction(()=>TC.done&&TC.msg!==esc(tnT('tn.und')));await hoert('Das Motiv: Gabel.')
  assert.equal(gesagt().at(-1).slice(0,17),'Das Motiv: Gabel.');{const wort=await p.evaluate(()=>tnWahl('fin.'+coach().id+'.glatt',TC.startFen));assert.ok(gesagt().join(' ').includes(wort),wort)};assert.match(await text(),/2\. O-O/)
  // Lernkarte: Thema und Frage, nach der Lösung das Motiv. Bei einem Grundsatz die Frage, der Grund und was zu beachten ist.
  heard.length=0;await p.evaluate(()=>{const [key,fen,moves,rating,kind,answers]=LP_DECK[16][3];lessonStart({id:key,fen,moves,rating,lp:{travel:true,id:16,pace:false,kind,answers,number:1,total:1}})});await hoert('Springergabel erkennen')
  // Trainer mitten in der Aufgabe gewechselt: Der neue fragt selbst, statt die Frage des alten vorzutragen.
  if(!sie){await p.evaluate(()=>{trainingCoach=null;TC.inject=null;soPlay({id:null,fen:'4k3/8/8/8/8/2n5/8/R3K2R b KQ - 0 1',moves:'c3e4 e1g1',rating:900,themes:'fork short',themes_de:[],review:1})});await p.waitForFunction(()=>TC.state==='try'&&!TC.busy);await p.evaluate(()=>tacA());await p.waitForFunction(()=>!document.querySelector('#otext [data-typing]'));const alt=await text(),frage=await p.evaluate(()=>TC.msg.replace(/<[^>]+>/g,''));assert.match(alt,/Erna/);assert.ok(alt.includes(frage),alt)
   await p.evaluate(()=>{CO.id='gustav';draw()});await p.waitForFunction(()=>!document.querySelector('#otext [data-typing]'));const neu=await text();assert.match(neu,/Gustav/);assert.ok(!neu.includes(frage),neu);await p.evaluate(()=>{CO.id='erna'})}
  // Eigener Fehler: Den neuen Zug nennt der Trainer. Kein Satz bleibt übrig.
  const satz=await p.evaluate(who=>{const miss=[],t=lehrSie(['Richtig!',T('own.now',{m:'Dxd4'}),T('lp.ask1'),T('lp.why18'),T('lk.mind.'+who,{t:T('lp.limit2')}),T('err.att.r',{d:'a7',t:'b7'})].join('\n'));const ids=vlFind(who,t,miss);return{ids,miss}},who)
  assert.deepEqual(satz.miss,[]);assert.deepEqual(satz.ids.slice(1,4).map(id=>LISTE[id].sagt),['Und schon ist es vorbei.','Dame schlägt,','D vier.'])
assert.deepEqual(errors,[])
 }finally{await p.close()}}))
 // 6 · Von Anfang an an. Still bleibt es, wenn man es abschaltet, wenn der Ton am Brett aus ist und in anderen Sprachen.
 for(const [o,talks] of [[{on:null,sound:'1'},true],[{on:'0',sound:'1'},false],[{on:null,sound:'0'},false],[{lang:'en',sound:'1'},false]]){const {p,heard,names}=await open(390,'light',o);try{await start(p);await p.waitForFunction(()=>VLB.seen.foe);for(let i=0;i<(talks?60:4)&&!names().some(x=>x.startsWith('lotte-'));i++)await p.waitForTimeout(50);assert.equal(names().some(x=>x.startsWith('lotte-')),talks,JSON.stringify(o));if(!talks)assert.deepEqual(heard,[],JSON.stringify(o))}finally{await p.close()}}
 console.log('PASS: Stimmen am Brett: Sprechliste, Gegner und Trainer nacheinander, Minispiel, an und aus, drei Breiten')
}
