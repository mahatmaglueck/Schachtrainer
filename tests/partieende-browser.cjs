/* Nach der Partie: eine Karte mit Ergebnis, Gesicht des Gegners und genau einem goldenen Schritt, der zur Lage passt. */
const assert=require('node:assert/strict'),path=require('node:path')
const {tippe,los,server,seed}=require('./browser-fixture.cjs')
// Lottes Duell ist geschafft. Sonst wäre jede Partie gegen sie eine Partie der Reise (reisepartie-browser.cjs).
const HERO={xp:900,done:{dorf1:1,dorf2:2,dorf3:3,dorf4:4},pro:1,stgV:1,stg:99,elo:800,eloN:14,eloH:[{t:Date.now()-9*864e5,r:800,d:5,o:'lotte',s:1}]}
module.exports=async function ending(browser,out){
 seed({state:{lm:{},endg:{}},hero:HERO})
 const runs=[[320,568,'dark','ru'],[390,844,'light','de'],[768,1024,'light','en'],[1280,800,'dark','de']].filter(r=>!process.env.NUR||r[0]===+process.env.NUR)
 await Promise.all((await Promise.all(runs.map(r=>one(browser,out,...r)))).map(f=>f()))
 console.log('PASS: Abschluss nach Sieg, Niederlage, Remis, Duell, Prüfung und Planpartie, vier Breiten und drei Sprachen')
}
async function one(browser,out,width,height,theme,lang){
 const de=lang==='de',at=lang+' '+width,p=await browser.newPage({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE'}),errors=[]
 p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.stack||e.message))
 await p.addInitScript(l=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus',sound:'0','coach-on':'1',coach:'erna'}))localStorage.setItem('ot-'+k,v)},lang)
 await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(de?'':'?lang='+lang));await p.locator('#tdLos').waitFor();await p.waitForFunction(()=>HJ.synced)
 // Hier fallen viele Partien in wenige Sekunden. Errungenschaften meldet die App verzögert, je nach Tempo mitten in eine andere Prüfung. Sie sind hier nicht Thema.
 await p.evaluate(()=>{hjAchCheck=()=>{}})
 const shot=x=>out&&p.screenshot({path:path.join(out,`partieende-${x}-${lang}-${width}-${theme}.jpg`),quality:84}),T=(k,o)=>p.evaluate(([k,o])=>window.eval('T')(k,o),[k,o])
 const LINE='1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. c3 Nf6'
 // Eine Partie gegen Lotte beenden: Matt am Brett oder ein festes Ergebnis
 const play=(res,o={})=>p.evaluate(([res,o,LINE])=>{
  $('hjtoast')?.classList.remove('on');ls.set('ot-spsave','');if(!o.keep){goTab('spielen');spStart(spOpp('lotte'),'w','off',o.practice)}side='w';flip=false
  if(o.duel)HJ.s.duel={k:'dorf4',bot:'lotte'};if(o.exam){EX.on=true;EX.x='theo';exStart=()=>{}}
  if(res==='matt'){game.load_pgn('1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6');draw();playTap('h5');playTap('f7');return}
  game.load_pgn(o.moves||LINE);draw();if(o.stats)CO.stats={praise:0,inacc:0,...o.stats};PG.over={res,why:o.why||'resign'};finishTrainerGame()},[res,o,LINE])
 const card=async()=>{await p.waitForFunction(()=>game?.__end&&document.querySelector('.geCard'));return p.evaluate(()=>{const v=e=>!!e&&e.getClientRects().length>0,c=document.querySelector('.geCard')
  return{h:c.querySelector('h3').textContent,sub:c.querySelector('.geSub').textContent.replace(/\u00a0/g,' '),co:c.querySelector('.geCo')?.textContent.trim()||'',art:c.querySelector('.tdArt').getAttribute('style')||'',notes:[...c.querySelectorAll('.geNotes li')].map(x=>x.textContent.trim()),
   btns:[...document.querySelectorAll('#spKreise [data-ge]')].filter(b=>b.getClientRects().length||b.matches('.krIm')).sort((a,b)=>a.dataset.ge-b.dataset.ge).map(b=>b.ariaLabel||b.textContent),mehr:c.querySelectorAll('[data-ge]').length,gold:[...document.querySelectorAll('.btn.pri')].filter(b=>v(b)&&!b.closest('.hjtoast:not(.on)')).map(b=>b.textContent.trim()),toast:!!document.querySelector('#hjtoast.on'),old:['playrow','corow','msg','cobub'].filter(i=>v($(i)))}})}
 const fits=async w=>{assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,w+' passt bei '+at);assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('.geCard :is(h3,p,.btn,q)')].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.textContent)),[],w+' '+at)
  assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('.geCard button')].filter(b=>b.getBoundingClientRect().height<44).map(b=>b.textContent)),[],'Trefferflächen '+at);assert.doesNotMatch(await p.locator('.geCard').innerText(),/\bge\.|\{\w\}|undefined/,at)}
 return async()=>{try{
  const look=await T('ge.look'),again=await T('ge.again'),train=await p.evaluate(()=>stT(['Gegen {n} trainieren','Train against {n}']).replace('{n}','Lotte'))
  // 1 · Sieg: Lotte ist geknickt, Elo steht in der Karte statt in einer Meldung, Gold führt in die Analyse.
  await play('matt');let c=await card();assert.equal(c.h,await T('mt.won'));assert.match(c.art,/p-lotte-matt/);assert.match(c.sub,/\+\d+ Elo → 8\d\d/);assert.ok(c.sub.includes(await T('ge.moves',{n:4})))
  assert.deepEqual(c.gold,[look]);assert.deepEqual(c.btns,[look,again]);assert.equal(c.toast,false,'Keine Meldung darüber');assert.deepEqual(c.old,[],'Alte Knöpfe und Sprechblasen sind weg');assert.ok(c.co.includes(await T('ge.q.won')));assert.deepEqual(c.notes,[]);await fits('Sieg');await shot('sieg')
  if(width===390)assert.ok(await p.evaluate(()=>document.querySelector('#krGold .pri').getBoundingClientRect().bottom<=document.querySelector('#sw').getBoundingClientRect().top),'Gold ohne Scrollen')
  // Zurückblättern lässt die Karte stehen.
  await p.locator('#bp').click();assert.equal(await p.locator('.geCard h3').innerText(),c.h);await los(p.locator('[data-ge="0"]'));await p.waitForFunction(()=>view==='game');assert.equal(await p.evaluate(()=>document.body.classList.contains('gameEnd')&&!!document.querySelector('.geCard')?.getClientRects().length),false)
  // 2 · Niederlage: Lotte jubelt. Der Trainer nennt, was er gesehen hat, und lobt nicht. Üben gegen Lotte steht daneben.
  await play('0-1',{stats:{acc:[90,80,70,95,60],blun:2,mist:1}});c=await card();assert.equal(c.h,await T('mt.lost'));assert.match(c.art,/p-lotte-jubel/);assert.equal(c.co,await T('ge.blun',{n:2})+' '+await T('ge.q.lost'));assert.deepEqual(c.btns,[look,again,train]);assert.equal(c.gold.length,1);await fits('Niederlage');await shot('niederlage')
  await tippe(p.locator('[data-ge="2"]'));await p.waitForFunction(()=>view==='gegner')
  // Aussagen nur mit genug bewerteten Zügen
  for(const [stats,want] of [[{acc:[90,90,90,90,90],blun:0,mist:0},await T('ge.clean')],[{acc:[90,90,90,90,90],blun:0,mist:3},await T('ge.mist',{n:3})],[{acc:[90],blun:1,mist:0},'']]){await play('0-1',{stats});assert.equal((await card()).co,[want,await T('ge.q.lost')].filter(Boolean).join(' '))}
  // 3 · Remis: neutrales Bild, eigene Frage. „Nochmal spielen“ beginnt sofort, die alten Knöpfe sind wieder da.
  await play('1/2-1/2',{why:'agreed'});c=await card();assert.equal(c.h,await T('mt.draw'));assert.match(c.art,/p-lotte\.jpg/);assert.ok(c.co.includes(await T('ge.q.draw')))
  await tippe(p.locator('[data-ge="1"]'));await p.waitForFunction(()=>game&&!game.__end&&!game.history().length);assert.deepEqual(await p.evaluate(()=>[SP.c,mode,!!document.querySelector('.geCard'),$('cohint').getClientRects().length>0,document.body.classList.contains('gameEnd')]),['lotte','play',false,true,false])
  // 4 · Zu kurz für eine Analyse: Gold ist die neue Partie.
  await play('0-1',{moves:'1. e4'});c=await card();assert.deepEqual([c.gold,c.btns],[[again],[again,train]]);assert.ok(!c.co.includes(await T('ge.q.lost')))
  // 5 · Übungspartie behält ihre Vorgabe, der Trainer aus bleibt still.
  await play('1-0',{practice:'n',stats:{acc:[]}});c=await card();const odds=await p.evaluate(()=>game.__odds);assert.equal(odds,'n');await tippe(p.locator('[data-ge="1"]'));await p.waitForFunction(()=>!game.__end);assert.equal(await p.evaluate(()=>game.__odds),odds)
  await p.evaluate(()=>{window.on=CO.on;CO.on=false});await play('0-1');c=await card();assert.equal(c.co,await T('ge.q.lost'));assert.equal(await p.locator('.geFace').count(),0);await p.evaluate(()=>{CO.on=window.on})
  // 6 · Aus dem Tagesplan: Der Weg nach „Heute“ steht mit in der Karte.
  await p.evaluate(()=>{ls.set('ot-spsave','');setView('coach');setView('heute');TDL.run=true;tdPlay()});await play('0-1',{keep:true});c=await card();assert.deepEqual([c.btns,c.mehr],[[look,again,await T('today.back'),train],0],'Alle Schritte im Band, keiner in der Karte');assert.deepEqual(c.gold,[look]);await tippe(p.locator('#spKreise [data-ge="2"]'));assert.equal(await p.evaluate(()=>view),'heute')
  // 7 · Duell verloren: aus der Partie lernen, nochmal oder zur Geschichte. Gewonnen: Die Geschichte geht weiter, mit dem Satz des Mentors.
  await p.evaluate(()=>{delete HJ.s.done.dorf4;HJ.s.done.dorf3=3});await play('0-1',{duel:true});c=await card();const story=await T('ge.story')
  if(await p.evaluate(()=>!HJ.s.done.dorf4)){assert.deepEqual(c.gold,[look]);assert.equal(c.btns.at(-1),await T('today.tostory'))}else assert.deepEqual(c.gold,[story])
  await p.evaluate(()=>{delete HJ.s.done.dorf4});await play('matt',{duel:true});c=await card();assert.deepEqual([c.gold,c.btns],[[story],[story,look]]);assert.ok(c.co.length>10);assert.equal(c.toast,false);await fits('Duell');await shot('duell')
  await los(p.locator('[data-ge="0"]'));assert.deepEqual(await p.evaluate(()=>[view,HJ.open]),['held','dorf'])
  // 8 · Mehrere Meldungen dieses Moments stehen in der Karte, spätere erscheinen wieder wie gewohnt.
  await p.evaluate(()=>{HJ.s.gt={lotte:{prep:Date.now()}}});await play('matt');c=await card();const well=await p.evaluate(()=>stT(['Gut vorbereitet: Sieg gegen {n}!','Well prepared: win against {n}!']).replace('{n}','Lotte'));assert.ok(c.notes.includes(well));assert.equal(new Set(c.notes).size,c.notes.length);assert.equal(c.toast,false);await p.evaluate(()=>hjToast('Später',''));assert.equal(await p.locator('#hjtoast.on').count(),1)
  // 9 · Trainerprüfung: Der Prüfer spricht selbst, die Karte zeigt kein zweites Gold.
  await p.evaluate(()=>{$('hjtoast').classList.remove('on');const d=EX_CHAIN.find(d=>['safe','clean'].includes(d.a)),a0=exAspect;exAspect=function(){const o=this,a=arguments;return new Promise(r=>{window.judge=()=>{exAspect=a0;r(a0.apply(o,a))}})};goTab('spielen');ls.set('ot-spsave','');EX.on=true;EX.x=d.id;SP.c='ex_'+d.by;ls.set('ot-char',SP.c);side='w';SPV.sel=false;setMode('play',true);game.load_pgn('1. e4 e5 2. Nf3 Nc6');draw();PG.over={res:'0-1',why:'resign'};finishTrainerGame()})
  c=await card();assert.ok(await p.locator('#cobub.think').isVisible(),'Solange geprüft wird, steht es da');await p.evaluate(()=>judge());await p.waitForFunction(()=>document.querySelector('#cobtns .btn.pri'));assert.deepEqual(c.btns,[look]);assert.equal(await p.locator('.geCard .btn.pri').count(),0);assert.ok(await p.locator('#cobub').isVisible(),'Der Prüfer bleibt sichtbar');assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('.btn.pri')].filter(b=>b.getClientRects().length&&!b.closest('.hjtoast:not(.on)')).map(b=>b.parentElement.id)),['cobtns'],'Genau ein Gold')
  assert.deepEqual(errors,[])
 }finally{await p.close()}}
}
