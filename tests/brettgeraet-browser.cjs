/* Elektronisches Brett: verbinden, Stellung mitlesen, Lichter, Abbruch und Ausfall. Das Brett ist nachgebildet,
   die Bytes der Grundstellung stammen aus einem Mitschnitt an einem echten Chessnut Air. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
module.exports=async function board(browser,out){
 const runs=[[320,640,'light','de'],[390,844,'dark','de'],[1280,900,'light','de'],[390,844,'light','ru']].filter(r=>!process.env.NUR||r[0]===+process.env.NUR)
 await Promise.all(runs.map(r=>one(browser,out,...r)))
 console.log('PASS: Elektronisches Brett: Stellung, Züge, Lichter, Abbruch und Ausfall, drei Breiten und Russisch')
}
// Läuft in der Seite: ein Brett, das antwortet wie das Vorbild
function fake(){
 const hex=s=>new Uint8Array(s.split(' ').map(x=>parseInt(x,16))),T={sent:[],name:'Chessnut GO',kennung:true,fremd:false,mode:'',asked:null,open:0}
 const START='01 24 58 23 31 85 44 44 44 44 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 77 77 77 77 a6 c9 9b 6a cb 01 00 00'
 const char=id=>{const c=new EventTarget();c.uuid=id;c.on=false;c.startNotifications=async()=>{c.on=true;return c}
  // Echte Meldungen liegen oft mitten in einem größeren Puffer.
  c.tell=b=>{if(!c.on)return;const big=new Uint8Array(b.length+5);big.set(b,5);c.value=new DataView(big.buffer,5,b.length);c.dispatchEvent(new Event('characteristicvaluechanged'))}
  let busy=false;c.writeValueWithResponse=async v=>{if(busy)throw new DOMException('GATT operation already in progress.','NetworkError');busy=true;await new Promise(r=>setTimeout(r,15));busy=false;const b=[...new Uint8Array(v.buffer||v)];T.sent.push(b.map(x=>x.toString(16).padStart(2,'0')).join(' '));T.reply(b)}
  return c}
 const U=n=>`1b7e${n}-2877-41c3-b46e-cf057c562023`,C={};T.board=hex(START);T.start=()=>{T.board=hex(START);T.push()}
 T.push=()=>C[8262].tell(T.board)
 // Feld setzen mit der Nummer aus der Beschreibung des Herstellers: h8 = 0 … a1 = 63
 T.set=(n,v)=>{const i=2+(n>>1);T.board[i]=n%2?T.board[i]&15|v<<4:T.board[i]&240|v}
 T.reply=b=>{if(b[0]===0x21)T.push();if(b[0]===0x29)C[8273].tell(hex('2a 02 57 00'));else if(b[0]===0x41)C[8273].tell(hex('41 03 0c 01 40'));else C[8273].tell(hex('23 01 00'))}
 T.off=()=>{T.dev.gatt.connected=false;T.dev.dispatchEvent(new Event('gattserverdisconnected'))}
 const bt={requestDevice:async o=>{T.asked=o;if(!navigator.userActivation.isActive)throw new DOMException('Must be handling a user gesture','SecurityError')
  // Wie im Browser: Zur Auswahl steht nur, was ein Filter trifft. Alte Browser kennen die Herstellerkennung nicht.
  const F=o.filters||[];if(T.mode==='alt'&&F.some(f=>f.manufacturerData)){T.alt=1;throw new TypeError('Unknown filter')}
  const trifft=o.acceptAllDevices||F.some(f=>f.namePrefix?T.name.startsWith(f.namePrefix):f.manufacturerData?.some(m=>T.kennung&&m.companyIdentifier===0x4450&&[...m.dataPrefix].join()==='67,83'))
  // Das Fenster steht offen: Die Seite darf sich dabei nicht rühren, sonst schließen manche Browser es wieder
  const vorher=document.querySelector('#bgBody')?.innerHTML,fokus=document.activeElement;await new Promise(r=>setTimeout(r,T.mode!=='blitz'&&(T.mode==='cancel'||!trifft)?950:60));T.ruhig=document.querySelector('#bgBody')?.innerHTML===vorher&&document.activeElement===fokus
  if(T.mode==='opera')throw new DOMException('Web Bluetooth is not supported on this platform. For a list of supported platforms see: https://goo.gl/J6ASzs','NotFoundError')
  if(T.mode==='blitz'||T.mode==='cancel'||!trifft)throw new DOMException('User cancelled the requestDevice() chooser.','NotFoundError')
  for(const n of [8262,8272,8273])C[n]=char(U(n));const d=T.dev=new EventTarget();d.name=T.name
  d.gatt={connected:false,connect:async()=>{await new Promise(r=>setTimeout(r,60));for(const n of [8262,8272,8273])C[n]=char(U(n));if(T.mode==='fail')throw new DOMException('Connection failed','NetworkError');d.gatt.connected=true;T.open++
    return{getPrimaryService:async s=>{if(T.fremd)throw new DOMException('No Services matching UUID found in Device.','NotFoundError');if(!o.optionalServices.includes(s))throw new DOMException('Not allowed','SecurityError');return{getCharacteristic:async c=>{const k=Object.keys(C).find(n=>U(n)===c);if(!k||U(k[2]==='6'?8261:8271)!==s)throw new DOMException('No Characteristics','NotFoundError');return C[k]}}}}},
   disconnect:()=>{if(d.gatt.connected){d.gatt.connected=false;T.open--;d.dispatchEvent(new Event('gattserverdisconnected'))}}}
  return d}}
 Object.defineProperty(navigator,'bluetooth',{configurable:true,get:()=>T.mode==='none'?undefined:bt});window.FB=T
}
async function one(browser,out,width,height,theme,lang){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2,dorf3:3},pro:1,stgV:1,stg:99}})
 const p=await browser.newPage({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE'}),errors=[],at=lang+' '+width
 p.setDefaultTimeout(8000);p.on('pageerror',e=>errors.push(e.stack||e.message))
 const shot=n=>out&&p.screenshot({path:path.join(out,`brettgeraet-${n}-${lang}-${width}-${theme}.jpg`),quality:84})
 const T=(k,o)=>p.evaluate(([k,o])=>window.eval('T')(k,o),[k,o]),note=()=>p.locator('#bgNote').textContent()
 const fits=async what=>assert.deepEqual(await p.evaluate(()=>{const o=[];if(document.documentElement.scrollWidth>innerWidth+1)o.push('Seite zu breit');for(const b of document.querySelectorAll('#bgw .btn')){const r=b.getBoundingClientRect();if(r.height<43.5||r.right>innerWidth+1||b.scrollWidth>b.clientWidth+1)o.push(b.textContent)}if(/\b(bg|kz)\.[a-z]+\b/.test(document.querySelector('#bgw').innerText))o.push('Schlüssel statt Text');return o}),[],what+' bei '+at)
 try{
  await p.addInitScript(fake);await p.addInitScript(l=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus'}))localStorage.setItem('ot-'+k,v)},lang)
  await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(lang==='de'?'':'?lang='+lang));await p.locator('#tdgo').waitFor()
  const open=async()=>{await p.evaluate(()=>goTab('spielen'));await p.locator('#spPlat [data-td=brett]').click();await p.locator('#bgBody').waitFor()}
  // Über die Kachel verbinden: Brett wählen, dann geht es von selbst zur Gegnerwahl. Die Kachel führt danach zur Ansicht des Bretts.
  const wahl=id=>p.locator('#bg-'+(id||'chessnut')).click(),verbunden=async()=>{await p.locator('#bgw').waitFor({state:'hidden'});assert.deepEqual(await p.evaluate(()=>[view,scrollY,BG.zustand]),['spiel',0,'an'],'Weiter zu Spielen bei '+at);await p.waitForFunction(t=>document.body.innerText.includes(t),await T('bg.choose',{n:await p.evaluate(()=>BG.name)}));assert.equal(await p.locator('#spPlat [data-td=brett] small').textContent(),await T('kz.bt1'));assert.equal(await p.locator('#hjtoast.on #hjtgo').count(),0,'Keine Reise in dieser Meldung');if(!shots++)await shot('gegner');await open();await p.locator('#bgLicht').waitFor()};let shots=0
  await p.evaluate(()=>goTab('spielen'));await p.locator('#spPlat [data-td=brett]').waitFor();assert.equal(await p.evaluate(()=>document.querySelector('#spPlat [data-td=brett] .ic').innerHTML===new DOMParser().parseFromString(icon('bluetooth'),'text/html').querySelector('.ic').innerHTML),true,'Bluetooth-Zeichen auf der Kachel');await open();await fits('Vor dem Verbinden');await shot('aus');assert.deepEqual(await p.locator('[data-bgt] b').allTextContents(),['Chessnut Go','Chessnut','Chessnut Move','Millennium','Square Off'])
  // 1 · Abgebrochene Auswahl und fehlgeschlagene Verbindung: ruhiger Hinweis, Knopf bleibt, nichts bleibt offen
  for(const [mode,k] of [['cancel','bg.none'],['fail','bg.fail']]){await p.evaluate(m=>{FB.mode=m},mode);await wahl();await p.waitForFunction(t=>document.querySelector('#bgNote')?.textContent===t,await T(k));assert.equal(await p.evaluate(()=>document.activeElement.id),'bg-chessnut');assert.equal(await p.locator('#bg-chessnut').isEnabled(),true)}
  // Der Browser schließt das Fenster von selbst: Das wird erklärt, auch vom Knopf beim Gegner aus
  await p.evaluate(()=>{FB.mode='blitz'});await wahl();await p.waitForFunction(t=>document.querySelector('#bgNote')?.textContent===t,await T('bg.flash'));await fits('Fenster von selbst zu');assert.match(await p.evaluate(()=>BG.protokoll.join('\n')),/Auswahl zu nach \d+ ms/)
  // 2 · Verbinden: das Brett wird gefunden, Stellung und Akku stimmen
  await p.evaluate(()=>{FB.mode='';FB.sent=[]});await wahl();await verbunden()
  assert.equal(await p.evaluate(()=>FB.ruhig),true,'Die Seite bleibt unberührt, solange das Fenster offen ist');assert.equal(await p.evaluate(()=>FB.asked.filters.some(f=>FB.name.startsWith(f.namePrefix))),true);assert.deepEqual(await p.evaluate(()=>FB.sent),['21 01 00','29 01 00'])
  assert.equal(await p.locator('.bgName b').textContent(),await T('bg.ok',{n:'Chessnut GO'}));assert.equal(await p.locator('#bgAkku').textContent(),await T('bg.akku',{n:87}))
  assert.equal(await p.evaluate(()=>bgFen(BG.stellung)),'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR');assert.equal(await p.locator('#bgLage').textContent(),await T('bg.start'));await fits('Verbunden');await shot('an')
  // Ohne Partie sagt die Seite, dass man eine starten muss, und führt hin
  assert.equal(await p.locator('#bgLos').textContent(),await T('bs.los'));assert.equal(await p.locator('#bgw .pri').count(),1);await p.locator('#bgSpielen').click();await p.locator('#bgw').waitFor({state:'hidden'});assert.equal(await p.evaluate(()=>view+BG.zustand),'spielan');await open()
  // 3 · e2–e4 kommt als Heben und Setzen, eine Wiederholung meldet nichts Neues
  await p.evaluate(()=>{window.seen=0;BG.hoeren(a=>{if(a==='stellung')seen++});FB.push();FB.push();FB.set(51,0);FB.push();FB.push()})
  assert.equal(await p.evaluate(()=>seen),1);assert.equal(await p.locator('#bgLetzte').textContent(),await T('bg.last',{f:'e2'}));assert.equal(await p.locator('#bgLage').textContent(),await T('bg.count',{n:31}))
  await p.evaluate(()=>{FB.set(35,7);FB.push()});assert.equal(await p.evaluate(()=>bgFen(BG.stellung)),'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR');assert.equal(await p.locator('#bgBrett .mb b').count(),32)
  // 4 · Lichter: genau e2 und e4, beim Verlassen der Seite aus, die Verbindung bleibt
  await p.evaluate(()=>{FB.sent=[]});await p.locator('#bgLicht').click();await p.waitForFunction(()=>FB.sent.length===1);assert.deepEqual(await p.evaluate(()=>FB.sent),['0a 08 00 00 00 00 08 00 08 00']);assert.equal(await note(),await T('bg.ledsay'));await shot('licht')
  await p.keyboard.press('Escape');await p.waitForFunction(()=>FB.sent.length===2);assert.equal(await p.evaluate(()=>FB.sent[1]),'0a 08 00 00 00 00 00 00 00 00');assert.equal(await p.evaluate(()=>FB.open),1);await open();assert.equal(await p.locator('#bgLicht').count(),1,'Zurück auf der Seite ist das Brett noch verbunden')
  // Viele Aufträge auf einmal stören sich nicht
  await p.evaluate(()=>{FB.sent=[];return Promise.all([BG.licht('a1'),BG.licht('h8'),BG.licht()])});assert.deepEqual(await p.evaluate(()=>FB.sent.map(x=>x.slice(6))),['00 00 00 00 00 00 00 80','01 00 00 00 00 00 00 00','00 00 00 00 00 00 00 00'])
  // 5 · Das Brett geht aus: Hinweis und neuer Versuch. Trennen von Hand schweigt.
  // Es verbindet sich von selbst neu, ohne Auswahlfenster. Bleibt es weg, sagt die Seite das nach dem letzten Versuch
  await p.evaluate(()=>{BG.pausen=[60,60,60];FB.asked=null;FB.off()});await p.locator('#bg-chessnut').waitFor();assert.equal(await note(),await T('bg.again'));assert.equal(await p.evaluate(()=>BG.stellung),'');await fits('Verbindung unterbrochen');await p.locator('#bgLicht').waitFor();assert.deepEqual(await p.evaluate(()=>[BG.zustand,FB.asked,!!BG.stellung]),['an',null,true],'Von selbst wieder da')
  await p.evaluate(()=>{FB.mode='fail';FB.off()});await p.waitForFunction(t=>document.querySelector('#bgNote')?.textContent===t,await T('bg.gone'));assert.equal(await p.evaluate(()=>BG.versucht()),false);await p.evaluate(()=>{FB.mode=''});await fits('Verbindung weg')
  await p.evaluate(()=>{FB.start&&(FB.open=0)});await wahl();await verbunden();await p.locator('#bgAus').click();await p.locator('#bg-chessnut').waitFor();assert.equal(await note(),'');assert.equal(await p.evaluate(()=>FB.open),0,'Wirklich getrennt')
  // 6 · Chessnut Move spricht anders: eigene Lichter, eigener Akku
  await p.evaluate(()=>{FB.name='Chessnut Move\n';FB.sent=[]});await wahl('chessnut-move');await verbunden();assert.deepEqual(await p.evaluate(()=>FB.sent),['21 01 00','41 01 0c']);assert.equal(await p.locator('#bgAkku').textContent(),await T('bg.akku',{n:64})+' · '+await T('bg.laedt'))
  await p.evaluate(()=>BG.licht('h8','g8'));assert.equal(await p.evaluate(()=>FB.sent.at(-1)),'43 20 22'+' 00'.repeat(31));await p.locator('#bgAus').click()
  // 7 · Fremdes Brett und Browser ohne Bluetooth
  const sagt=async k=>{await p.waitForFunction(t=>document.querySelector('#bgNote')?.textContent===t,await T(k));assert.equal(await p.locator('#bgLeer').textContent(),await T('bg.empty'),'Hilfe nach '+k);assert.equal(await p.evaluate(()=>FB.dev?.gatt.connected||false),false)},alle=p.locator('#bgAlle')
  await p.evaluate(()=>{FB.name='Smartphone';FB.kennung=false;FB.fremd=true});await wahl();await sagt('bg.none');await alle.click();await sagt('bg.foreign');await fits('Fremdes Gerät');await shot('leer')
  // 7b · Das Brett sendet seinen Namen nicht mit: gefunden an der Herstellerkennung, die angetippte Marke zählt
  await p.evaluate(()=>{FB.name='';FB.kennung=true;FB.fremd=false;FB.sent=[]});await wahl();await verbunden();assert.deepEqual(await p.evaluate(()=>[BG.name,FB.sent.join()]),['Chessnut Go','21 01 00,29 01 00']);await p.locator('#bgAus').click()
  await p.evaluate(()=>{FB.sent=[]});await wahl('chessnut-move');await verbunden();assert.deepEqual(await p.evaluate(()=>FB.sent),['21 01 00','41 01 0c']);await p.locator('#bgAus').click()
  // 7c · Weder Name noch Kennung: „Alle Geräte zeigen“ findet es trotzdem. Andere Schreibweise und alter Browser gehen auch
  await p.evaluate(()=>{FB.name='';FB.kennung=false});await wahl();await sagt('bg.none');await alle.click();await verbunden();assert.equal(await p.evaluate(()=>FB.asked.acceptAllDevices&&FB.asked.optionalServices.length===4&&BG.name),'Chessnut Go');await p.locator('#bgAus').click()
  for(const n of ['CHESS AIR','CHESSNUT GO']){await p.evaluate(n=>{FB.name=n},n);await wahl();await verbunden();assert.equal(await p.evaluate(()=>BG.name),n);await p.locator('#bgAus').click()}
  await p.evaluate(()=>{FB.name='Chessnut GO';FB.mode='alt'});await wahl();await verbunden();assert.equal(await p.evaluate(()=>FB.alt),1);await p.locator('#bgAus').click();await p.evaluate(()=>{FB.mode='';FB.kennung=true})
  // 8 · Bluetooth-Kreis in der Reihe unter „Spielen“, auf der Karte des Gegners und in der Einrichtung. Er verbindet sofort, man bleibt beim Gegner.
  await p.keyboard.press('Escape');await p.evaluate(()=>{FB.name='Chessnut GO';FB.open=0})
  const neben=async(go,was)=>{const L=await p.evaluate(go=>{const a=[...document.querySelectorAll(go)].find(e=>e.getClientRects().length),b=a.parentElement.querySelector('.prKreise>[data-bgan]'),x=a.getBoundingClientRect(),y=b.getBoundingClientRect();return{bt:b.matches('[data-bgan]'),unter:y.top>=x.bottom&&y.top-x.bottom<12,breiter:x.width>y.width,ziel:y.width>=44&&y.height>=44,drin:y.right<=innerWidth&&[...a.parentElement.children].every(e=>e.getBoundingClientRect().right<=innerWidth&&e.scrollWidth<=e.clientWidth+1),haken:!!b.querySelector('.bgOk').getClientRects().length===b.classList.contains('on')&&b.querySelector('.bgOk').getBoundingClientRect().right<=innerWidth,wort:b.ariaLabel,an:b.classList.contains('on')}},go);const wort=L.wort,an=L.an;delete L.wort;delete L.an;assert.deepEqual(L,{bt:true,unter:true,breiter:true,ziel:true,drin:true,haken:true},was+' bei '+at);return[wort,an]}
  await p.evaluate(()=>cpOpen('lotte'));await p.locator('#cpw [data-pract=play]').waitFor();assert.deepEqual(await neben('#cpw [data-pract=play]','Karte'),[await T('bg.on'),false]);await shot('einrichtung')
  await p.evaluate(()=>spProfile('lotte'));await p.locator('#cpw [data-pract=play]').waitFor();assert.deepEqual(await neben('#cpw [data-pract=play]','Karte'),[await T('bg.on'),false])
  await p.evaluate(()=>{FB.mode='cancel'});await p.locator('#cpw [data-bgan]').click();await p.waitForFunction(()=>BG.zustand==='aus');assert.equal(await p.locator('#bgw:not(.hide)').count(),0,'Selbst abgebrochen: keine Erklärung')
  await p.evaluate(()=>{FB.mode=''});await p.locator('#cpw [data-bgan]').click();await p.waitForFunction(()=>BG.zustand==='an');assert.deepEqual(await neben('#cpw [data-pract=play]','Karte verbunden'),[await T('bg.ok',{n:'Chessnut GO'}),true]);await p.waitForFunction(()=>{const o=document.createElement('i');o.style.color='var(--acc)';document.body.append(o);const c=getComputedStyle(o).color;o.remove();const b=getComputedStyle(document.querySelector('#cpw [data-bgan]'));return b.color===c&&b.boxShadow.includes(c)},null,{timeout:3000});assert.deepEqual(await p.evaluate(()=>{const b=document.querySelector('#cpw [data-pract=look]');return[b.textContent.trim(),!!b.ariaLabel,!!b.querySelector('.ic'),b.getBoundingClientRect().width>=44]}),['',true,true,true],'Analyse als Lupe mit Namen');assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('#cpw .prActs .btn:has(.ic)')].map(b=>{const x=b.getBoundingClientRect(),y=b.querySelector('.ic').getBoundingClientRect();return Math.abs(x.top+x.height/2-y.top-y.height/2)<=1&&Math.abs(x.left+x.width/2-y.left-y.width/2)<=1})),[true,true,true,true],'Zeichen sitzen in der Mitte');assert.equal(await p.locator('#cpw [data-pract=play]').isVisible(),true,'Beim Gegner geblieben');await shot('karte')
  await p.locator('#cpw [data-bgan]').click();await p.locator('#bgLicht').waitFor();await p.locator('#bgAus').click();await p.keyboard.press('Escape');assert.deepEqual(await neben('#cpw [data-pract=play]','Karte getrennt'),[await T('bg.on'),false])
  await p.evaluate(()=>{FB.mode='fail'});await p.locator('#cpw [data-bgan]').click();await p.locator('#bg-chessnut').waitFor();assert.equal(await note(),await T('bg.fail'));await p.evaluate(()=>{FB.mode=''});await wahl();await p.locator('#bgw').waitFor({state:'hidden'});assert.equal(await p.locator('#cpw [data-pract=play]').isVisible(),true,'Zurück zum selben Gegner');await p.evaluate(()=>BG.trennen());await p.keyboard.press('Escape')
  // 8b · Opera am Android: Der Knopf ist da, der Browser lehnt aber ab. Dann steht da, dass er es nicht kann, und nichts von Berechtigungen
  await p.evaluate(()=>{FB.mode='opera'});await p.evaluate(()=>spProfile('lotte'));await p.locator('#cpw [data-bgan]').click();await p.waitForFunction(t=>document.querySelector('#bgBody')?.innerText.includes(t),await T('bg.nobt'));assert.deepEqual(await p.evaluate(()=>[document.querySelectorAll('[data-bgt]').length,$('bgNote').textContent,!!$('bgLeer'),!!$('bgKopie'),bgKann()]),[0,'',false,true,false]);await fits('Opera');await p.keyboard.press('Escape');await p.evaluate(()=>{BG.unfaehig=false;FB.mode=''});await p.keyboard.press('Escape')
  // 9 · Ohne Bluetooth im Browser: kein Knopf beim Gegner, die Kachel erklärt es
  await p.evaluate(()=>{FB.mode='none'});await p.evaluate(()=>spProfile('lotte'));await p.locator('#cpw [data-pract=play]').waitFor();assert.equal(await p.locator('#cpw [data-bgan]').count(),0);await p.keyboard.press('Escape');await open();assert.equal(await p.locator('[data-bgt]').count(),0);assert.ok((await p.locator('#bgBody').innerText()).includes(await T('bg.nobt')));await fits('Ohne Bluetooth')
  assert.deepEqual(errors,[])
 }catch(e){throw Object.assign(e,{message:e.message+'\n'+at+' '+errors.join('\n')})}finally{await p.close()}
}
module.exports.fake=fake
