/* Alle Weltmeister: in der Großmeisterliste und in der Suche, mit eigener Seite, Partien und Nachbauen als Gegner.
   „Du spielst wie …“ steht als Kachel im Profil und führt zu diesem Weltmeister. Im Profilkopf liegt ein Bild, das eigene Nextcloud-Bild steht davor. Alle Partien sind erfunden. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
const LIST=[{id:'steinitz',n:'Wilhelm Steinitz',y:1886,games:40},{id:'capablanca',n:'José Raúl Capablanca',y:1921,games:12},{id:'tal',n:'Mikhail Tal',y:1960,games:21},{id:'spassky',n:'Boris Spassky',y:1969,games:50},{id:'fischer',n:'Bobby Fischer',y:1972,games:60},{id:'carlsen',n:'Magnus Carlsen',y:2013,games:70},{id:'sindarov',n:'Javokhir Sindarov',y:2026,games:0}]
const G=i=>({w:i%2?'Muster, Gustav':'Fischer, Robert James',b:i%2?'Fischer, Robert James':'Muster, Gustav',r:['1-0','1-0','1/2-1/2'][i%3],d:i<21?'1972.07.11':'1962.05.02',n:i<21?String(i+1):'?',m:i<21?'wm1972':'wm1962',e:'C50',s:'e4 e5 Nf3 Nc6 Bc4 Bc5 O-O Nf6 d3 d6 c3 O-O Nbd2 a6',me:i%2?'b':'w'})
const MATCHES=[{id:'wm1972',y:'1972',g:21,p:2,vs:'Muster, Gustav',pts:[12.5,8.5]},{id:'wm1962',y:'1962',g:39,p:8}]
const prof={ac:{},opp:3,skills:null,eh:[],ec:0},BOARD=[{name:'Anna',me:false,xp:500,elo:1200,games:20,title:'',ch:3,stars:3,ngp:0,cur:'',last:0,streak:0,dayn:0,cnt:{tac:3},uid:'anna',prof,like:{id:'tal',pct:71}},{name:'Bodo',me:false,xp:400,elo:1100,games:9,title:'',ch:2,stars:1,ngp:0,cur:'',last:0,streak:0,dayn:0,cnt:{tac:3},uid:'bodo',prof}]
module.exports=async function champions(browser,out){
 await Promise.all([[320,568,'dark','ru'],[390,844,'light','de'],[1280,900,'light','en']].map(r=>one(browser,out,...r)))
 console.log('PASS: Alle Weltmeister mit Seite, Partien und Nachbau, „Du spielst wie …“ als Link, Profilkopf mit Bild')
}
async function one(browser,out,width,height,theme,lang){
 const at=' bei '+lang+' '+width
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2,dorf3:3},pro:true,stgV:1,stg:99,elo:1200,eloN:14}})
 const p=await browser.newPage({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE'}),errors=[];p.setDefaultTimeout(12000);p.on('pageerror',e=>errors.push(e.stack||e.message))
 let me={games:12},asked=0,bots=[],built=null
 await p.route('**/api/hero/board',r=>r.fulfill({json:{list:BOARD}}))
 await p.route('**/api/champions',r=>{asked++;return r.fulfill({json:{need:20,list:LIST,me}})})
 await p.route('**/api/champions/*',r=>r.fulfill({json:{games:Array.from({length:60},(_,i)=>G(i)),matches:MATCHES}}))
 await p.route('**/api/bots',r=>{if(r.request().method()==='POST'){built=r.request().postDataJSON();bots=[{id:7,site:'wm',name:'Fischer',status:'running',progress:20,msg:''}];return r.fulfill({json:{id:7}})}return r.fulfill({json:{bots,engines:{}}})})
 // 1×1-Bild als Profilbild aus der Nextcloud
 let bildDa=true;await p.route(u=>u.pathname.startsWith('/cloud/index.php/avatar/'),r=>!bildDa?r.fulfill({status:404,body:''}):r.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"><rect width="256" height="256" fill="#467"/></svg>'}))
 await p.addInitScript(l=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus',sound:'0'}))localStorage.setItem('ot-'+k,v)},lang)
 const T=(k,o)=>p.evaluate(([k,o])=>window.eval('T')(k,o),[k,o]),shot=x=>out&&p.screenshot({path:path.join(out,`champions-${x}-${lang}-${width}.png`)}),zu=()=>p.evaluate(()=>document.querySelectorAll('#cpw').forEach(w=>w.__close?.()))
 const fits=async(sel,was)=>{assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,was+' passt'+at);const t=await p.locator(sel).innerText();assert.doesNotMatch(t,/\b(chp|gm|hm|pr|find)\.\w|\{\w\}|undefined|NaN|null/,was+': Texte vorhanden'+at);assert.deepEqual(await p.locator(sel).evaluate(el=>[...el.querySelectorAll('.btn')].filter(b=>b.getClientRects().length&&(b.getBoundingClientRect().height<43.5||b.scrollWidth>b.clientWidth+1)).map(b=>b.textContent)),[],was+': Knöpfe'+at)}
 try{
  await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(lang==='de'?'':'?lang='+lang));await p.locator('#tdLos').waitFor();await p.waitForFunction(()=>HJ.synced&&typeof cpOpen==='function'&&typeof chpLoad==='function');await p.evaluate(()=>hjBoard())
  assert.equal(asked,0,'Erst ein Profil oder die Suche fragt den Server'+at)
  // Profil: zu wenig Partien, also steht da, wie viele fehlen. Im Kopf der Held der Geschichte.
  await p.evaluate(()=>goTab('trainer'));const kachel=p.locator('#prMine [data-prcard=like]');await kachel.waitFor()
  assert((await kachel.innerText()).includes('12 / 20'),'Acht fehlen noch'+at);await kachel.click();await p.locator('#prCard').waitFor();assert((await p.locator('#prCard').innerText()).includes(await T('hm.wait',{n:8})));await p.keyboard.press('Escape');await p.locator('#prCard').waitFor({state:'hidden'})
  const kopf=()=>p.evaluate(()=>{const h=document.querySelector('#tvgrid .prHead'),i=h.querySelector('.prPic'),r=h.getBoundingClientRect(),b=i.getBoundingClientRect(),n=h.querySelector('.cpname').getBoundingClientRect(),bg=getComputedStyle(h,'::before').backgroundImage;return{bild:/hero\/([\w-]+)\.jpg/.exec(bg)?.[1],img:i.querySelector('img')?.getAttribute('src')||'',innen:b.left>=r.left&&b.bottom<=r.bottom+1&&n.right<=r.right+1&&n.bottom<=r.bottom+1,hoch:r.height}})
  let k=await kopf();assert.deepEqual([k.bild,k.img,k.innen],['bru1','',true],'Held der Geschichte im Kopf'+at);assert(k.hoch>=(height<=720?130:200)&&k.hoch<=460,'Kopf ist ein Bild, kein Strich: '+k.hoch+at);await shot('profil-anfang')
  // Genug Partien und ein eigenes Bild in der Nextcloud: Name, Zahl und ein Weg zum Weltmeister. Kein erklärender Satz.
  me={games:34,id:'fischer',pct:82};await p.evaluate(()=>{localStorage.setItem('ot-konto','tester');window.__NC=Object.assign({},window.__NC,{uid:'tester',photo:true,webroot:'/cloud'});CHP.at=0;prMine()});await p.waitForFunction(()=>CHP.me?.id==='fischer'&&document.querySelector('#prMine [data-prcard=like]')?.innerText.includes('82 %'))
  const text=(await kachel.innerText()).replace(/\s*\n\s*/g,'|');assert(text.includes('Fischer')&&text.includes('82 %')&&text.includes(await T('chp.like')),text+at);assert(text.length<60,'Nur Name und Zahl: '+text)
  k=await kopf();assert.equal(k.img,'/cloud/index.php/avatar/tester/256','Eigenes Bild aus der Nextcloud'+at);await p.waitForFunction(()=>document.querySelector('#tvgrid .prPic img')?.naturalWidth>0);assert.equal(k.bild,await p.evaluate(()=>BILD_WM.includes('fischer')?'wm-fischer':'bru1'),'Bild des Weltmeisters'+at);assert.deepEqual(await p.evaluate(async()=>{const L=await Promise.all(BILD_WM.map(async n=>[n,(await fetch(hjPic('wm-'+n))).ok]));return[L.length,L.filter(x=>!x[1])]}),[23,[]],'Alle Bilder da'+at);assert.equal(k.innen,true)
  await fits('#tvgrid','Profil');await shot('profil')
  // Lädt das Bild nicht, steht dort der Held, bei anderen der Anfangsbuchstabe. Nie ein leeres Feld.
  bildDa=false;await p.evaluate(()=>{window.__NC.webroot='/fehlt';prMine()});await p.waitForFunction(()=>!document.querySelector('#tvgrid .prPic img')&&document.querySelector('#tvgrid .prPic[data-av]'))
  await p.evaluate(()=>cpOpen('nc:0'));await p.waitForFunction(()=>document.querySelector('#cpw .prPic')?.textContent.trim().startsWith('A')&&!document.querySelector('#cpw .prPic img'));await zu()
  bildDa=true;await p.evaluate(()=>{Object.assign(window.__NC,{webroot:'/cloud',photo:true});prMine()})
  // Die Kachel ist ein Link zur Seite des Weltmeisters
  await kachel.scrollIntoViewIfNeeded();await kachel.click();const w=p.locator('#cpw');await w.locator('[data-chpgame]').first().waitFor()
  assert.equal(await w.locator('.cpname').innerText(),'Bobby Fischer');assert((await w.innerText()).includes(await T('chp.since',{y:1972})));
  // Erst der Überblick, dann je Wettkampf eine Reihe: Gegner und Jahr als Überschrift, der neueste oben, darin alle seine Partien
  const reihen=await w.locator('.prRows .tdGroup').evaluateAll(L=>L.map(g=>[g.querySelector('h3').textContent,g.querySelector('.tdGroupH small')?.textContent||'',g.querySelectorAll('.tdCard').length]))
  assert.deepEqual(reihen,[[await T('pr.tab.over'),'',3],[await T('mt.vs',{n:'Muster'})+' · 1972','12½ : 8½',21],[await T('wm.tour',{n:8})+' · 1962','',39]],'Reihen'+at)
  assert.deepEqual([await w.locator('[data-chpgame="1"] .tdtx b').textContent(),await w.locator('[data-chpgame="1"] small').textContent(),await w.locator('[data-chpgame="30"] .tdtx b').textContent()],[await T('wm.game',{n:2}),await T('mt.lost'),'Muster'],'Kacheln'+at)
  // Bretter entstehen erst, wenn sie ins Bild kommen
  await w.locator('[data-chpgame="0"] .mb').waitFor();const bretter=()=>w.locator('[data-chpgame] .mb').count(),vorher=await bretter();assert(vorher<60,'Nicht alle Bretter auf einmal: '+vorher+at);await w.locator('[data-chpgame="59"]').scrollIntoViewIfNeeded();await w.locator('[data-chpgame="59"] .mb').waitFor();await p.evaluate(()=>scrollTo(0,0));
  await fits('#cpw','Seite');await shot('fischer')
  // Partie aus seiner Sicht nachspielen, zurück auf dieselbe Partie seiner Seite
  await w.locator('[data-chpgame="1"]').click();await p.waitForFunction(()=>mode==='gm'&&GMR?.state==='intro');assert.deepEqual(await p.evaluate(()=>[GMR.side,GMR.d.plain]),['b','PGN Mentor'],'Seite des Weltmeisters'+at)
  await p.locator('#spback').click();await p.waitForFunction(()=>document.activeElement?.dataset.chpgame==='1');assert.equal(await w.locator('.cpname').innerText(),'Bobby Fischer','Zurück auf seiner Seite'+at);assert.deepEqual(await p.evaluate(()=>[view,mode==='gm',!!document.querySelector('#gmPanel')]),['coach',false,false],'Dahinter liegt wieder das Profil'+at)
  // Überblick: Gewonnen, Remis, Verloren, je mit ihren Partien. Von dort eine Partie und zurück in die Liste.
  const zahlen=await w.locator('[data-prcard] .tdArt b').allTextContents();assert.equal(zahlen.map(Number).reduce((a,b)=>a+b),60,'Alle Partien im Überblick '+zahlen)
  await w.locator('[data-prcard="mt.draw"]').click();await p.locator('[data-wmg="3"]').waitFor();assert.equal(await p.locator('[data-wmg]').count(),20);assert((await p.locator('#wmOne').innerText()).includes('Bobby Fischer'));assert((await p.locator('[data-wmg="3"]').innerText()).includes('1972 · ½-½'));await fits('#wmOne','Remispartien')
  await p.locator('[data-wmg="3"]').click();await p.waitForFunction(()=>mode==='gm'&&GMR?.state==='intro');await p.locator('#spback').click();await p.waitForFunction(()=>document.activeElement?.dataset.wmg==='3');await p.locator('#wmOne .pgBack').click();await w.locator('.cpname').waitFor()
  // Als Gegner nachbauen: Auftrag, Stand, danach Spielen
  await p.evaluate(()=>{SPV.eng='ok'});await w.locator('[data-pract=chpbuild]').click();await p.waitForFunction(()=>SP.bots?.length===1&&!document.querySelector('#cpw [data-pract=chpbuild]'));assert.deepEqual(built,{site:'wm',name:'Fischer'});assert.equal(await w.locator('[data-pract=play]').count(),0,'Noch nicht fertig'+at);assert.equal(await p.locator('#hjtoast.on').count(),0,'Der Stand steht auf der Seite, keine Meldung davor'+at)
  assert.equal(await w.locator('.prReal').innerText(),await T('pr.real'),'Hinweis beim Nachbauen'+at);bots=[{id:7,site:'wm',name:'Fischer',status:'ready',profile:{elo:2700,speed:'classical',games:60,span:'1972–1972',fav_w:[['Italienisch',80]],fav_b:[['Sizilianisch',50]],traits:[],analysis:{rates:{}}}}];await p.evaluate(()=>loadBots());await w.locator('[data-pract=play]').waitFor();await fits('#cpw','Seite mit Bot');await shot('bot');await zu()
  // Noch ohne Partien: Name und Jahr, kein leerer Knopf
  await p.evaluate(()=>cpOpen('wc:sindarov'));await w.locator('.cpname').waitFor();assert.deepEqual([await w.locator('[data-chpgame],[data-prcard],.tdGroup,[data-pract=chpbuild]').count(),(await w.innerText()).includes(await T('gm.nogames'))],[0,true],'Ohne Partien'+at);await zu()
  await p.evaluate(()=>{CHP.list.find(c=>c.id==='tal').games=9;cpOpen('wc:tal')});await w.locator('.cpname').waitFor();assert.equal(await w.locator('[data-pract=chpbuild]').count(),0,'Zu wenig Partien zum Nachbauen'+at);await zu();await p.evaluate(()=>{CHP.list.find(c=>c.id==='tal').games=21})
  // Lebende und Spasski: Seite und Partien ja, nachbauen und Hinweis nein
  for(const id of ['carlsen','spassky']){await p.evaluate(id=>cpOpen('wc:'+id),id);await w.locator('[data-chpgame]').first().waitFor();assert.equal(await w.locator('[data-pract=chpbuild],[data-pract=play],.prReal').count(),0,id+' ist kein Gegner'+at);await fits('#cpw',id);if(id==='carlsen')await shot('carlsen');await zu()}
  // Der Hinweis steht bei nachgebauten Großmeistern, nicht bei anderen Spielern.
  assert.deepEqual(await p.evaluate(()=>{ls.set('ot-gmlist',JSON.stringify({t:Date.now(),p:['magnuscarlsen','irgendein_gm']}));return[pfIsGm({site:'wm',n:'Fischer'}),pfIsGm({site:'chesscom',n:'Hikaru'}),pfIsGm({site:'chesscom',n:'Irgendein_GM'}),pfIsGm({site:'chesscom',n:'nachbar7'}),pfIsGm({site:'lichess',n:'Hikaru'}),pfAccount('Carlsen, Magnus'),pfGm('carlsen',['magnuscarlsen']).length]}),[true,true,true,false,false,null,0],'Wer den Hinweis bekommt'+at)
  // Andere Spieler zeigen ihr Vorbild ebenso
  await p.evaluate(()=>cpOpen('nc:0'));const anna=w.locator('[data-prcard=like]');await anna.waitFor();assert.match((await anna.innerText()).replace(/\s*\n\s*/g,'|'),/71 % · Tal/);await shot('anna');await anna.click();await p.waitForFunction(()=>document.querySelector('#cpw .cpname')?.textContent.includes('Tal'));await zu()
  await p.evaluate(()=>cpOpen('nc:1'));await w.locator('.cpname').waitFor();assert.equal(await w.locator('[data-prcard=like]').count(),0);await zu()
  // Suche: auch ohne Engine, mit und ohne Akzent
  await p.route(/^https:\/\/(lichess\.org|api\.chess\.com)\//,r=>r.fulfill({status:404,contentType:'application/json',headers:{'Access-Control-Allow-Origin':'*'},body:'{}'}))
  await p.evaluate(()=>{const real=api;api=async(u,o)=>u.startsWith('/api/gm?')?{ready:false,players:[],state:'off'}:real(u,o);goTab('spielen');spSetup();SPV.grp='spezial';SPV.eng='ok';spRender();SPV.eng='ok';spEngPaint();spBuildOpen(document.querySelector('[data-spbuild=import]'))})
  const suche=async q=>{await p.locator('#personw #bname').fill(q);await p.locator('#personw #bname').press('Enter');await p.waitForFunction(()=>PF.groups&&Object.values(PF.groups).every(g=>g.done));return p.locator('#bfound [data-chp]').evaluateAll(L=>L.map(b=>b.dataset.chp))}
  assert.deepEqual([await suche('jose capa'),await suche('fischer'),await suche('niemand')],[['capablanca'],['fischer'],[]],'Suche'+at)
  // Verzeichnis: oben alle Weltmeister der Reihe nach, der Weg führt auf die Seite
  await p.evaluate(()=>gmDirOpen());await p.waitForFunction(()=>document.querySelectorAll('#bfound [data-chp]').length===7);assert.deepEqual(await p.locator('#bfound [data-chp]').evaluateAll(L=>L.map(b=>b.dataset.chp)),LIST.map(c=>c.id));await fits('#bfound','Verzeichnis');await shot('liste')
  await p.locator('#bfound [data-chp=tal]').click();await p.waitForFunction(()=>document.querySelector('#cpw .cpname')?.textContent.includes('Tal'))
  // Zuletzt gegen ihn spielen
  await zu();await p.evaluate(()=>cpOpen('wc:fischer'));await w.locator('[data-pract=play]').click();await p.waitForFunction(()=>mode==='play'&&SP.c==='b7');assert((await p.locator('#otitle').innerText()).includes('Fischer'),'Partie gegen den nachgebauten Weltmeister'+at);await shot('partie');await zu();
  assert.deepEqual(errors,[])
 }catch(e){if(out)await p.screenshot({path:path.join(out,`champions-fehler-${width}.png`)}).catch(()=>{});throw Object.assign(e,{message:e.message+at+' '+errors.join('\n')})}finally{await p.close()}
}
