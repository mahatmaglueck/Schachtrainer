/* Schach960 gegen den Computer und zu zweit am Brett (#296): auslosen, Nummer eingeben, Satz des Trainers, Rochade antippen, fortsetzen, speichern, auswerten */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
module.exports=async function schach960(browser,out){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2,dorf3:3},pro:1,stgV:1,stg:99,elo:1200,eloN:14}})
 await Promise.all([[390,'light','de'],[320,'dark','ru'],[1280,'light','en']].map(r=>one(browser,out,...r)))
 console.log('PASS: Schach960 gegen den Computer und zu zweit: Auswahl, Trainersatz, Rochade, Fortsetzen, Speichern und Auswerten ohne Elo')
}
async function one(browser,out,width,colorScheme,lang){
 const p=await browser.newPage({viewport:{width,height:844},colorScheme,reducedMotion:'reduce',locale:'de-DE'}),errors=[],at=lang+' '+width,pgns=[]
 p.setDefaultTimeout(12000);p.on('pageerror',e=>errors.push(e.stack||e.message))
 const T=(k,o)=>p.evaluate(([k,o])=>window.eval('T')(k,o),[k,o]),bild=n=>out&&p.screenshot({path:path.join(out,`schach960-${n}-${lang}-${width}-${colorScheme}.jpg`),quality:84})
 const passt=async w=>{assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),w+' '+at);assert.doesNotMatch(await p.locator('main').innerText(),/\bneun\.[a-z]|\{\w\}|undefined|NaN/,w+' '+at)}
 try{
  await p.route('**/api/games',async r=>{if(r.request().method()!=='POST')return r.fallback();const b=r.request().postDataJSON();pgns.push(b.record||b);return r.fulfill({json:{id:700+pgns.length}})})
  await p.route('**/api/play/move',r=>assert.fail('Der Server rechnet von der Grundstellung aus '+at))
  await p.addInitScript(l=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus',sound:'0'}))localStorage.setItem('ot-'+k,v)},lang)
  await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(lang==='de'?'':'?lang='+lang));await p.locator('#tdLos').waitFor();await p.waitForFunction(()=>HJ.synced&&MEHR.da)
  /* 1 · Schach960 ist eine Kachel bei den Gegnern und steht sonst nirgends, weder im Kopf noch auf der Karte des Gegners */
  await p.evaluate(()=>{evalPos=async()=>({cp:0,mate:null,best:null,pv:[],src:'Stockfish',depth:16});ls.set('ot-char','lotte');goTab('spielen')})
  const name=await T('neun.t'),kachel=p.locator('#spFriends [data-td="neun"]');await kachel.waitFor();assert.equal(await p.evaluate(()=>[...document.querySelectorAll('#spside h3,#spside h2')].some(h=>h.textContent.trim()===T('sp.spiele'))),true,'Die Reihe heißt „Spiele“ '+at);assert.ok((await kachel.innerText()).includes(name));assert.ok(!(await p.locator('#scur').innerText()).includes(name),'nicht im Kopf '+at);assert.equal(await p.locator('#scur .spW button').count(),3)
  await kachel.scrollIntoViewIfNeeded();await bild('kachel');await kachel.click();const S=p.locator('#neunset'),nr=S.locator('#neunNr');await nr.waitFor();assert.equal(await nr.getAttribute('placeholder'),await T('neun.los'))
  assert.equal(await S.locator('#neunN').isVisible(),false);assert.ok(await S.locator('[data-neunc]').isVisible());await passt('Seite');await bild('seite')
  assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('#neunset :is(button,input)')].filter(b=>b.checkVisibility()&&(b.getBoundingClientRect().height<43.5||b.scrollWidth>b.clientWidth+1)).map(b=>b.textContent||b.id)),[],'groß genug und lesbar '+at)
  // Den Computergegner aussuchen: ohne Freunde, die haben ihre eigene Wahl (freunde960-browser.cjs). Danach steht man wieder hier.
  await S.locator('[data-neunc]').click();await p.locator('#spsetup [data-spg]').first().waitFor();assert.equal(await p.locator('#spsetup [data-spg=freunde]').count(),0);await p.locator('#spsetup [data-spc=lotte]').first().click();assert.equal(await S.locator('[data-neunc] span').last().innerText(),'Lotte');assert.equal(await p.evaluate(()=>document.activeElement.dataset.neunc),'')
  // Ausgelost wird jede außer der normalen
  assert.deepEqual(await p.evaluate(()=>{const r=Math.random,L=[0,517.5/959,518.5/959,.99999].map(z=>{Math.random=()=>z;return neunLos('')});Math.random=r;return L}),['960:0','960:517','960:519','960:959'])
  await nr.pressSequentially('12a9');assert.equal(await nr.inputValue(),'129');await nr.fill('');await nr.pressSequentially('9999');assert.equal(await nr.inputValue(),'959')
  /* 2 · Partie mit Nummer 335 beginnt in dieser Aufstellung, der Trainer sagt einen Satz dazu */
  await nr.fill('335');await S.locator('[data-col=w]').click();await p.evaluate(()=>{CO.on=true});await S.locator('.btn.pri').click()
  await p.waitForFunction(()=>mode==='play'&&game?.__odds==='960:335');assert.equal(await p.evaluate(()=>game.fen()===neunFen(335)&&game.__start===neunFen(335)&&game.__elo===1&&curChar().id==='lotte'&&!$('neunset').__done),true)
  const satz=await p.locator('#cotext').textContent();assert.equal(satz,await p.evaluate(()=>neunSatz(335)));{const t=await p.locator('main').innerText();for(const k of ['neun.nr','neun.roch'])assert.ok(t.includes(await T(k,{n:335})),k+' '+at)};await passt('Partie');await bild('partie')
  assert.ok(await p.evaluate(()=>COACHES.every(c=>{const a=trainingCoach;trainingCoach=c;try{return [...Array(960).keys()].every(n=>{const s=neunSatz(n);return !s.includes('neun.')&&(LANG!=='de'||s.length<=130)})}finally{trainingCoach=a}})),'jeder Trainer, jede Aufstellung '+at)
  /* 3 · Rochade: König, dann Turm antippen. Das Zielfeld geht auch. Ein anderer eigener Stein wählt nur um. */
  const stand=(fen,x={})=>p.evaluate(([fen,x])=>{reqId++;thinking=false;SP.moveToken={};game.load(fen);game.__start=fen;side=x.s||'w';flip=side==='b';sel=null;CO.on=false;computer=()=>{};draw()},[fen,x]),tipp=(...f)=>p.evaluate(f=>{for(const n of f)playTap(n);return [game.fen().split(' ')[0].split('/')[side==='w'?7:0],game.history().at(-1)||'',sel]},f)
  const F='rk5r/pppppppp/8/8/8/8/PPPPPPPP/RK5R w KQkq - 0 1'
  await stand(F);assert.deepEqual(await tipp('b1','h1'),['R4RK1','O-O',null]);await stand(F);assert.deepEqual(await tipp('b1','g1'),['R4RK1','O-O',null]);await stand(F);assert.deepEqual(await tipp('b1','a1'),['2KR3R','O-O-O',null])
  await stand(F);assert.deepEqual(await tipp('b1','c1'),['R1K4R','Kc1',null],'ein Schritt bleibt ein Schritt');await stand(F);assert.deepEqual(await tipp('b1','b2'),['RK5R','','b2']);await stand(F);assert.deepEqual(await tipp('h1','a1'),['RK5R','','a1'],'Turm auf Turm wählt um')
  await stand(F.replace(' w ',' b '),{s:'b'});assert.deepEqual(await tipp('b8','h8'),['r4rk1','O-O',null])
  // Auf dem Brett selbst, mit echten Klicks
  await stand(F);const klick=async f=>{const b=await p.locator('#board .cg-wrap').boundingBox(),q=b.width/8;await p.mouse.click(b.x+('abcdefgh'.indexOf(f[0])+.5)*q,b.y+(8.5-f[1])*q)};await klick('b1');await p.waitForFunction(()=>sel==='b1');await klick('h1');await p.waitForFunction(()=>game.history().length===1);assert.equal(await p.evaluate(()=>game.history()[0]),'O-O')
  // Am elektronischen Brett: Stehen König und Turm auf ihren Zielfeldern, ist es die Rochade. Ein erster Schritt allein wartet länger.
  assert.deepEqual(await p.evaluate(f=>['O-O','O-O-O','Kc1','a3'].map(z=>{const g=new Chess(f),S={g,ich:'w',ruhe:1},h=new Chess(f);h.move(z);const r=ebDeuten(S,[...ebStellung(h.fen())]);return [r?.zug?.san,r?.ruhe>1]}),F),[['O-O',false],['O-O-O',false],['Kc1',true],['a3',false]])
  /* 4 · Eine ganze Partie bis zum Matt, dazwischen unterbrochen und fortgesetzt */
  await p.evaluate(()=>{computer=()=>{};ls.set('ot-spsave','');spStart(spOpp('lotte'),'w','off','960:335');computer=()=>{}})
  const elo=await p.evaluate(()=>[HJ.s.elo,HJ.s.eloN]),ganz=await p.evaluate(()=>{let x=5;const z=n=>(x=(x*1103515245+12345)%2147483648,(x>>8)%n);for(let i=0;i<9;i++){const L=game.moves({verbose:true});game.move(L[z(L.length)])}if(game.turn()!=='w'){const L=game.moves();game.move(L[0])}spSave();return [game.fen(),game.history()]})
  await p.evaluate(()=>{spSelEnter();spResume()});assert.deepEqual(await p.evaluate(()=>[game.fen(),game.history(),game.__odds,game.__start===neunFen(335)]),[...ganz,'960:335',true],'fortgesetzt '+at)
  // Der Computer zieht erlaubt weiter, auch wenn er rochiert
  await p.evaluate(()=>{const f='rk5r/pppppppp/8/8/8/8/PPPPPPPP/RK5R b KQkq - 0 1';game.load(f);game.__start=f;game.__odds='960:335';side='w';const c=curChar();c.bl=0;Math.random=()=>.99;think=(fen,ms,cb)=>cb({from:'b8',to:'h8'});thinking=true;charMove()});await p.waitForFunction(()=>game.history()[0]==='O-O')
  // Zu Ende gespielt: gespeichert mit Startstellung, ohne Elo, ohne Eröffnung, mit „Noch einmal“ und „Neu auslosen“
  const vorher=pgns.length;await p.evaluate(()=>{spStart(spOpp('lotte'),'w','off','960:518');const f=neunFen(335);game.load(f);game.__start=f;game.__odds='960:335';let x=11;const z=n=>(x=(x*1103515245+12345)%2147483648,(x>>8)%n);while(!game.game_over()&&game.history().length<400){const L=game.moves(),m=L.find(m=>m.includes('#'))||(game.turn()==='w'?L.find(m=>/^O-O/.test(m)):0)||L[z(L.length)];game.move(m)}afterMove()})
  await p.waitForFunction(n=>game.__end,0);for(let i=0;i<40&&pgns.length===vorher;i++)await p.waitForTimeout(50)
  const g=pgns.at(-1);assert.equal(g?.uci,null,'Der Server rechnet von der Grundstellung aus, also bekommt er keine Zugfolge');assert.equal(g?.source,'trainer',JSON.stringify(pgns).slice(0,300));assert.ok(g.pgn.includes('[Variant "Chess960"]')&&g.pgn.includes('[FEN "'+await p.evaluate(()=>neunFen(335))+'"]')&&!g.pgn.includes('[Opening'),g.pgn.slice(0,400));assert.deepEqual(await p.evaluate(()=>[HJ.s.elo,HJ.s.eloN]),elo,'Elo bleibt '+at)
  const s=await p.evaluate(()=>{const {gold,more}=geSteps(game);return [gold,...more].filter(Boolean).map(x=>x.t)});assert.ok(s.includes(await T('ge.again'))&&s.includes(await T('neun.neu')),s.join())
  assert.equal(await p.evaluate(()=>{geSteps(game).more.concat(geSteps(game).gold).find(x=>x?.t===T('ge.again')).go();return game.__odds}),'960:335','dieselbe Aufstellung')
  /* 5 · Auswerten: Das Analysebrett kennt Start, Züge und Rochaden. Keine Eröffnung. */
  const d=await p.evaluate(pgn=>{const d=parseGamePgn(pgn);return typeof d==='string'?d:{n:d.san.length,r:d.san.filter(m=>/^O-O/.test(m)).length,s:d.fens[0]===neunFen(335),op:detectOpening(d.fens[0],d.uci,d.headers)}},g.pgn);assert.ok(d.n>8&&d.r>0&&d.s,JSON.stringify(d));assert.equal(d.op,null)
  // Der Rechner bekommt vor der Stellung gesagt, wie die Rochade heißt, und danach wieder normal
  assert.deepEqual(await p.evaluate(()=>{const w=SF.w,f=SF.frc,L=[];SF.w={postMessage:x=>L.push(x)};SF.frc=false;for(const f of [neunFen(518),neunFen(335),neunFen(1),neunFen(518)])sfFen(f);SF.w=w;SF.frc=f;return L.filter(x=>x.startsWith('setoption'))}),['setoption name UCI_Chess960 value true','setoption name UCI_Chess960 value false'])
  /* 6 · Zu zweit am Brett: über dieselbe Kachel, gemerkt, gespeichert, und noch einmal mit getauschten Farben */
  await p.evaluate(()=>{ls.set('ot-spsave','');goTab('spielen');neunSeite()});await S.locator('[data-wer=duo]').click();assert.equal(await S.locator('[data-neunc]').isVisible(),false);await S.locator('#neunN').fill('Ada');await nr.fill('77');await S.locator('[data-col=w]').click();await passt('Seite zu zweit');await bild('zuzweit');await S.locator('.btn.pri').click();await p.waitForFunction(()=>mode==='duo'&&ZZ.on)
  assert.equal(await p.evaluate(()=>ZZ.neun==='960:77'&&ZZ.g.fen()===neunFen(77)),true);assert.ok((await p.locator('#otext').innerText()).includes(await T('neun.nr',{n:77})));await passt('zu zweit')
  await p.evaluate(()=>{for(let i=0;i<3;i++){const m=ZZ.g.moves({verbose:true})[i];zzZug(m.from+m.to)}});assert.equal(await p.evaluate(()=>{const f=ZZ.g.fen();zzWeg();return zzOffen().g.fen()===f&&zzOffen().neun==='960:77'}),true,'gemerkt '+at)
  await p.evaluate(()=>{zzWeiter();zzEnde('w','mt.reason.resign')});assert.ok(await p.evaluate(()=>ZZ.pgn.includes('[FEN "'+neunFen(77)+'"]')&&typeof parseGamePgn(ZZ.pgn)==='object'));assert.equal(await p.evaluate(()=>{zzA();return ZZ.neun+ZZ.ich}),'960:77b')
  /* 7 · Normale Partien wie immer */
  assert.deepEqual(await p.evaluate(()=>{zzWeg();ls.set('ot-duo','null');CO.on=false;spStart(spOpp('lotte'),'w','off');return [game.fen()===START_FEN,game.__start,game.__elo,SF.frc||false]}),[true,undefined,undefined,false])
  assert.deepEqual(errors,[],at)
 }catch(e){if(out)await p.screenshot({path:path.join(out,`schach960-rot-${lang}-${width}.png`)}).catch(()=>{});throw Object.assign(e,{message:e.message+' '+at+' '+errors.join('\n')})}finally{await p.close()}
}
