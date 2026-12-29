/* Zu zweit an einem Brett (Ticket 243): Zwei Menschen spielen an einem Gerät, am Bildschirm oder auf dem elektronischen Brett.
   Geprüft wird eine ganze Partie mit Schlagen, en passant, Umwandlung und Rochade, dazu Uhr, Zurücknehmen, Remis, Aufgeben, Weiterspielen und Speichern. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs'),{fake}=require('./brettgeraet-browser.cjs')
const PARTIE='e2e4 a7a6 e4e5 d7d5 e5d6 b8c6 d6c7 g8f6 c7d8n c6d8 g1f3 g7g6 f1c4 f8g7 e1g1 e8g8'.split(' '),SAN='e4 a6 e5 d5 exd6 Nc6 dxc7 Nf6 cxd8=N Nxd8 Nf3 g6 Bc4 Bg7 O-O O-O'
module.exports=async function zuzweit(browser,out){
 await Promise.all([[390,844,'light','de'],[1280,900,'dark','de'],[320,640,'light','ru']].map(r=>one(browser,out,...r)))
 console.log('PASS: Zu zweit am Brett: Bildschirm und elektronisches Brett, Uhr, Zurücknehmen, Remis, Aufgeben, Weiterspielen, Speichern')
}
async function one(browser,out,width,height,theme,lang){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2,dorf3:3},pro:1,stgV:1,stg:99}})
 const p=await browser.newPage({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE'}),errors=[],at=' bei '+lang+' '+width
 p.setDefaultTimeout(8000);p.on('pageerror',e=>errors.push(e.stack||e.message))
 const bild=async n=>{if(out)await p.screenshot({path:path.join(out,`zuzweit-${n}-${lang}-${width}-${theme}.jpg`),quality:88})}
 try{
  await p.addInitScript(fake)
  await p.addInitScript(l=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus','coach-on':'1'}))localStorage.setItem('ot-'+k,v)},lang)
  await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(lang==='de'?'':'?lang='+lang));await p.locator('#tdLos').waitFor();await p.waitForFunction(()=>HJ.synced&&MEHR.da)
  await p.evaluate(()=>{window.__SERVER=true;window.__post=[];window.__elo=JSON.stringify([HJ.s.eloN,HJ.s.elo,HJ.s.xp]);const a0=api;api=async(u,o)=>{
   if(/api\/games$/.test(u)&&o?.method==='POST'){const d=JSON.parse(o.body);__post.push(d);return{id:900+__post.length,status:'new'}}
   if(/api\/games\?source=duo/.test(u))return{games:__post.map((d,i)=>({id:901+i,source:d.source,white:/White "(.*)"/.exec(d.pgn)[1],black:/Black "(.*)"/.exec(d.pgn)[1],result:/Result "(.*)"/.exec(d.pgn)[1],my_color:d.my_color,played_at:1798500000+i})),total:__post.length}
   return a0(u,o)}})
  const T=(k,o)=>p.evaluate(([k,o])=>window.eval('T')(k,o),[k,o]),san=()=>p.evaluate(()=>ZZ.g.history().join(' ')),name=await p.evaluate(()=>hjName()),
   feld=async f=>{const r=await p.evaluate(f=>{const o=document.querySelector('#board cg-board').getBoundingClientRect(),x='abcdefgh'.indexOf(f[0]),y=+f[1]-1;return[o.left+(flip?7.5-x:x+.5)*o.width/8,o.top+(flip?y+.5:7.5-y)*o.height/8]},f);await p.mouse.click(...r)},
   zug=async u=>{const n=await p.evaluate(()=>ZZ.g.history().length);await feld(u.slice(0,2));await feld(u.slice(2,4));if(u[4])await p.locator(`[data-promote="${u[4]}"]`).click();await p.waitForFunction(n=>ZZ.g.history().length===n+1,n)},
   mehr=async wort=>{await p.locator('#spKreise [data-krmehr]').click();await p.locator('#krMenue [data-km]',{hasText:wort}).click()},
   ganz=async was=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),was+' passt in die Breite'+at)
  // 1 · Die Kachel steht unter „Spielen“ in der Reihe „Gegner“. Name, Farbe und Zeit stehen auf einer Seite
  await p.evaluate(()=>goTab('spielen'));const kachel=p.locator('[data-td="duo-neu"]');await kachel.scrollIntoViewIfNeeded();await bild('kachel');await kachel.click();await p.locator('#zzset .zzForm').waitFor()
  assert.equal(await p.locator('#zzset [data-w=ich]').textContent(),name);assert.equal(await p.locator('#zzset [data-w=gast]').textContent(),await T('zz.gast'));await p.fill('#zzN','Mila "M" <b>');assert.equal(await p.locator('#zzset [data-w=gast]').textContent(),'Mila "M" <b>');await p.fill('#zzN','Mila')
  await p.locator('#zzset [data-tc="10+5"]').click();assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('#zzset :is([data-w],[data-tc])[aria-pressed=true]')].map(b=>b.dataset.w||b.dataset.tc)),['ich','10+5']);await ganz('Startseite')
  assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('#zzset button,#zzset input')].filter(b=>b.checkVisibility()&&b.getBoundingClientRect().height<43.5).map(b=>b.outerHTML)),[],'Alles ist groß genug zum Tippen'+at);await bild('start');await p.locator('#zzset .btn.pri').click();await p.waitForFunction(()=>mode==='duo')
  // 2 · Beide Namen stehen am Brett, die Uhr wartet auf den ersten Zug. Keine Tipps, keine Bewertung, kein Trainer
  assert.deepEqual(await p.evaluate(()=>['lgTop','lgBot'].map(i=>$(i).innerText.replace(/\s+/g,' ').trim())),['Mila 10:00',name+' 10:00']);assert.equal(await p.locator('#olabel').textContent(),await T('mt.theirturn',{n:name}))
  assert.deepEqual(await p.evaluate(()=>[$('prepa').disabled,$('prepb').disabled,zzLaeuft(),$('cobub').classList.contains('hide'),getComputedStyle($('oprog').closest('.zeval')).display]),[true,true,null,true,'none'])
  // 3 · Eine ganze Partie: Schlagen, en passant, Umwandlung zum Springer und zwei Rochaden
  await feld('e2');await feld('e5');assert.equal(await san(),'','Verbotenes geht nicht');for(const u of PARTIE.slice(0,5))await zug(u);assert.equal(await p.evaluate(()=>zzLaeuft()),'b');assert.ok(await p.evaluate(()=>$('lgTop').classList.contains('run')))
  // Gemeinsam zurücknehmen: Zug und Uhr stehen wieder wie davor
  const vorher=await p.evaluate(()=>ZZ.uhr.at(-1));await p.locator('#prepb').click();assert.equal(await san(),'e4 a6 e5 d5');assert.equal(await p.locator('#otext [role=status]').textContent(),await T('zz.back',{m:'exd6'}));assert.ok(await p.evaluate(v=>Math.abs(ZZ.t.w-v.w)<1,vorher));for(const u of PARTIE.slice(4))await zug(u)
  assert.equal(await san(),SAN);await ganz('Partie');await bild('partie')
  // Frühere Züge ansehen, ohne etwas zu ändern
  await p.locator('.zzZuege [data-sk="2"]').click();assert.deepEqual(await p.evaluate(()=>[vwCur(),ZZ.g.history().length]),[2,16]);await feld('b1');await p.waitForFunction(()=>!vwOk());assert.deepEqual(await p.evaluate(()=>[vwCur(),sel,ZZ.g.history().length]),[16,null,16],'Ein Tipp aufs Brett führt zur aktuellen Stellung')
  // 4 · Hinaus und zurück: Die Uhr steht, die Partie liegt unter „Offene Partien“ und übersteht ein Neuladen des Stands
  await p.evaluate(()=>goTab('heute'));assert.deepEqual(await p.evaluate(()=>[mode!=='duo',ZZ.on,$('lgTop').classList.contains('hide')]),[true,false,true]);const stand=await p.evaluate(()=>JSON.parse(localStorage.getItem('ot-duo')).t);await p.waitForTimeout(300)
  await p.evaluate(()=>{ZZ.g=null;goTab('spielen')});await p.locator('[data-td="duo"]').click();await p.waitForFunction(()=>mode==='duo');assert.equal(await san(),SAN);assert.ok(await p.evaluate(t=>Math.abs(zzRest('w')-t.w)<200&&ZZ.t.b===t.b,stand),'Die Uhr stand in der Pause'+at)
  // Eine neue Partie fragt vorher
  await p.evaluate(()=>{spBack();zzSeite()});assert.equal(await p.inputValue('#zzN'),'Mila');await p.locator('#zzset .btn.pri').click();await p.getByText(await p.evaluate(()=>T('today.togame'))).last().click();await p.waitForFunction(()=>mode==='duo');assert.equal(await san(),SAN);await p.evaluate(()=>pgClear())
  // 5 · Beenden: Remis oder wer aufgibt. ✕ ändert nichts
  await mehr(await T('zz.ende'));assert.deepEqual(await p.locator('#mtEnde [data-zz]').allTextContents(),await p.evaluate(n=>[T('mt.draw'),T('zz.auf',{n}),T('zz.auf',{n:'Mila'})],name));await ganz('Beenden');await bild('ende');await p.locator('#mtEnde [data-krzu]').click();assert.ok(await p.evaluate(()=>zzLive()&&$('mtEnde').classList.contains('hide')))
  await mehr(await T('zz.ende'));await p.locator('#mtEnde [data-zz=b]').click();await p.waitForFunction(()=>ZZ.res);assert.equal(await p.locator('#olabel').textContent(),await p.evaluate(n=>T('zz.sieg',{n})+' · '+T('mt.reason.resign'),name));await feld('f3');await feld('e5');await p.waitForTimeout(200);assert.equal(await p.evaluate(()=>$('board').__cg.getFen()),await p.evaluate(()=>ZZ.g.fen().split(' ')[0]),'Nach dem Ende ruht das Brett');await bild('fertig')
  // 6 · Gespeichert mit beiden Namen und eigener Quelle. Elo, Reise und Spielstärke bleiben, wie sie waren
  await p.waitForFunction(()=>__post.length===1&&ZZ.saved);const g=await p.evaluate(()=>__post[0]);assert.equal(g.source,'duo');assert.equal(g.my_color,'w');for(const x of [`[White "${name}"]`,'[Black "Mila"]','[Result "1-0"]','[TimeControl "600+5"]','8. O-O O-O 1-0'])assert.ok(g.pgn.includes(x),x+' fehlt in '+g.pgn)
  assert.equal(await p.evaluate(()=>JSON.stringify([HJ.s.eloN,HJ.s.elo,HJ.s.xp])),await p.evaluate(()=>__elo));assert.equal(await p.evaluate(()=>localStorage.getItem('ot-duo')),'null')
  // 7 · Nochmal mit getauschten Farben: Du sitzt unten, also dreht sich das Brett. Matt beendet die Partie von selbst
  await p.locator('#prepa').click();await p.waitForFunction(()=>zzLive());assert.deepEqual(await p.evaluate(()=>[ZZ.ich,flip,ZZ.tc]),['b',true,'10+5']);for(const u of ['f2f3','e7e5','g2g4','d8h4'])await zug(u);await p.waitForFunction(()=>ZZ.res==='0-1'&&__post.length===2);assert.equal(await p.locator('#olabel').textContent(),await p.evaluate(n=>T('zz.sieg',{n})+' · '+T('mt.reason.mate'),name))
  // 8 · Uhr abgelaufen: Der andere gewinnt, mit nacktem König ist es Remis. Ohne Uhr gibt es keine Zeit am Brett
  await p.evaluate(()=>zzStart('Mila','w','5+3'));await zug('e2e4');await p.evaluate(()=>{ZZ.t.b=10});await p.waitForFunction(()=>ZZ.res);assert.equal(await p.evaluate(()=>ZZ.res+' '+zzStand()),await p.evaluate(n=>'1-0 '+T('zz.sieg',{n})+' · '+T('lg.time'),name));assert.equal(await p.evaluate(()=>__post.length),2,'Ein einzelner Zug wird keine Partie')
  await p.evaluate(()=>{zzStart('Mila','w','5+3');ZZ.g.load('4k3/8/8/8/8/8/4P3/4K3 w - - 0 1');zzZug('e2e4');zzZug('e8e7');ZZ.t.w=0;zzTick()});assert.equal(await p.evaluate(()=>ZZ.res),'1/2-1/2')
  await p.evaluate(()=>zzWeg());await p.reload();await p.waitForFunction(()=>HJ.synced&&MEHR.da)
  await p.evaluate(()=>{goTab('spielen');zzStart('Mila','w','off')});assert.equal(await p.locator('.lgBar .lgClock').count(),0);await zug('e2e4');await zug('e7e5');await ganz('Ohne Uhr')
  if(width===390)await brett(p,{T,san,at,bild})
  // 9 · Die Analyse öffnet dieselbe Partie
  if(width!==390){for(const u of ['g1f3','b8c6'])await zug(u);await p.evaluate(()=>zzEnde('','' ));await p.locator('#prepb').click();if(await p.evaluate(()=>mode==='duo'))await p.locator('#prepb').click();await p.waitForFunction(()=>view==='game'&&GV.san.length===4);assert.equal(await p.evaluate(()=>GV.my),'w')}
  assert.deepEqual(errors,[])
 }catch(e){throw Object.assign(e,{message:e.message+at+' '+errors.join('\n')})}finally{await p.close()}
}
/* Dieselbe Partie auf dem elektronischen Brett, ohne das Handy zu berühren */
async function brett(p,{T,san,at,bild}){
 await p.evaluate(()=>{
  const Z='.qkbpnRPrBNQK',nr=f=>(8-+f[1])*8+7-'abcdefgh'.indexOf(f[0])
  const B=window.B={setz:(f,x)=>FB.set(nr(f),Z.indexOf(x)),nimm:f=>{B.setz(f,'.');FB.push()},hin:(f,x)=>{B.setz(f,x);FB.push()},stell:fen=>{[...ebStellung(fen)].forEach((x,i)=>B.setz(bgFeld(i),x));FB.push()},
   lichter:()=>{const b=(FB.sent.filter(x=>x.startsWith('0a 08')).at(-1)||'0a 08 00 00 00 00 00 00 00 00').split(' ').slice(2).map(x=>parseInt(x,16)),L=[];for(let i=0;i<64;i++)if(b[i>>3]&1<<(i%8))L.push('hgfedcba'[i%8]+(8-(i>>3)));return L.sort().join()},
   text:()=>$('bsSagt').classList.contains('hide')?'':$('bsSagt').innerText.trim()}
  zzStart('Mila','w','10+5');window.S=new Chess()
  const b=document.createElement('button');b.id='los';b.textContent='los';b.onclick=()=>bgVerbinden();document.body.append(b);b.style.cssText='position:fixed;left:0;top:0;z-index:99999;width:44px;height:44px'})
 await p.locator('#los').click();await p.waitForFunction(()=>BG.zustand==='an'&&BG.stellung);await p.evaluate(()=>$('los').remove())
 // Eine Figur nach der anderen, wie mit der Hand
 const hand=async u=>{const S=await p.evaluate(u=>{const m=S.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]}),r=m.to[1],F=x=>m.color==='w'?x.toUpperCase():x,L=[];if(m.flags.includes('c'))L.push([m.to,'.']);L.push([m.from,'.'],[m.to,F(m.promotion||m.piece)]);if(m.flags.includes('e'))L.push([m.to[0]+m.from[1],'.']);if(m.flags.includes('k'))L.push(['h'+r,'.'],['f'+r,F('r')]);return L},u);for(const [f,x] of S){await p.evaluate(([f,x])=>B.hin(f,x),[f,x]);await p.waitForTimeout(60)}},
  zuege=async n=>{const t=SAN.split(' ').slice(0,n).join(' ');await p.waitForFunction(t=>ZZ.g.history().join(' ')===t,t).catch(async()=>assert.equal(await san(),t,'Brett'+at))}
 for(const [i,u] of PARTIE.slice(0,10).entries()){await hand(u);await zuege(i+1);assert.equal(await p.evaluate(()=>B.lichter()),'','Nichts leuchtet, alles steht schon da'+at)}
 // Schnell gespielt: Die Antwort steht schon da, bevor der erste Zug galt. Beide zählen in der richtigen Reihenfolge
 await hand(PARTIE[10]);await hand(PARTIE[11]);await zuege(12)
 // Der Gegner hat seine Figur schon in der Hand: Der Zug davor gilt trotzdem
 await hand(PARTIE[12]);await p.evaluate(()=>B.nimm('f8'));await zuege(13);await p.evaluate(()=>B.hin('f8','b'));await hand(PARTIE[13]);await zuege(14);await hand(PARTIE[14]);await zuege(15);await hand(PARTIE[15]);await zuege(16)
 // Ein verbotener Zug leuchtet und zählt nicht. Zurückgestellt ist alles gut
 await p.evaluate(()=>{B.setz('a1','.');B.hin('a5','R')});await p.waitForFunction(()=>B.lichter()==='a1,a5');assert.equal(await p.evaluate(()=>B.text()),await T('bs.um',{m:await p.evaluate(()=>de('R')+'a5 → a1')}));await bild('brett');await p.evaluate(()=>{B.setz('a5','.');B.hin('a1','R')});await p.waitForFunction(()=>B.lichter()===''&&B.text()==='');await zuege(16)
 // Ein Zug am Bildschirm leuchtet auf dem Brett. Zurücknehmen am Bildschirm zeigt, was zurückgestellt wird
 await p.evaluate(()=>zzZug('d2d4'));await p.waitForFunction(()=>B.lichter()==='d2,d4');await p.evaluate(()=>{B.setz('d2','.');B.hin('d4','P')});await p.waitForFunction(()=>B.lichter()==='');await p.locator('#prepb').click();await p.waitForFunction(()=>B.lichter()==='d2,d4');await p.waitForTimeout(700);await zuege(16);await p.evaluate(()=>{B.setz('d4','.');B.hin('d2','P')});await p.waitForFunction(()=>B.lichter()==='')
 // Dunkler Bildschirm: Namen und beide Uhren
 await p.evaluate(()=>edAuf());assert.equal(await p.locator('#ebDunkel b').textContent(),await T('mt.theirturn',{n:await p.evaluate(()=>zzName('w'))}));assert.match(await p.locator('#ebDunkel i').textContent(),/^\d+:\d\d · \d+:\d\d$/);await p.evaluate(()=>edZu())
}
