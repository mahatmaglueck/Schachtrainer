/* Feld am Brett: Tipp, Chat, Notiz, Plan und Fehlermeldung stehen unter dem Brett statt in einem Fenster.
   Die Umwandlung zeigt vier Figuren auf dem Brett, in jeder Übung und in Partien gegen Freunde. */
const assert=require('node:assert/strict'),path=require('node:path')
const {tippe,server,seed}=require('./browser-fixture.cjs')
module.exports=async function board(browser,out){
 const runs=([[320,568,'light','de'],[390,844,'light','de'],[768,1024,'dark','de'],[1280,800,'light','de'],[320,568,'dark','ru']]).filter(r=>!process.env.NUR||r[0]===+process.env.NUR)
 await Promise.all(runs.map(([width,height,theme,lang])=>one(browser,out,width,height,theme,lang)))
 console.log('PASS: Feld am Brett in fünf Größen, Brett bleibt frei und bedienbar')
}
async function one(browser,out,width,height,theme,lang){
 // Ohne Erfahrungspunkte verwirft der Abgleich den Stand. Dann startet beim Besuch der Reise der Prolog und liegt über dem Brett.
 seed({state:{lm:{},endg:{}},hero:{xp:1,done:{dorf1:1},pro:true,stgV:1,stg:99}})
 const p=await browser.newPage({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE'}),errors=[],at=lang+' '+width
 p.setDefaultTimeout(10000);p.on('pageerror',e=>errors.push(e.stack||e.message))
 const shot=n=>out&&p.screenshot({path:path.join(out,`brett-${n}-${lang}-${width}-${theme}.jpg`),quality:84})
 // Kein Fenster, nichts über dem Brett, alles passt und ist groß genug zum Tippen.
 const fits=async(id,brd='#board')=>assert.deepEqual(await p.evaluate(([id,brd])=>{
  const out=[],w=document.getElementById(id),r=w?.getBoundingClientRect(),b=document.querySelector(brd).getBoundingClientRect()
  if(!r?.width)return['nicht sichtbar'];if(!w.closest('#bdTool'))out.push('nicht im Feld');if(document.querySelectorAll('#bdTool>section').length!==1)out.push('mehr als ein Feld')
  if(document.body.classList.contains('modal-on')||document.querySelector('[inert]')||document.querySelector('.cedw:not(.hide)'))out.push('Fenster')
  if(r.top<b.bottom-1&&r.bottom>b.top+1&&r.left<b.right-1&&r.right>b.left+1)out.push('liegt auf dem Brett')
  for(const f of [.1,.5,.9]){const x=b.left+b.width*f,y=b.top+b.height*f,e=y>0&&y<innerHeight&&document.elementFromPoint(x,y);if(e&&!e.closest(brd+',.bbox,.zbbox,.head'))out.push('Brett verdeckt: '+(e.id||e.className))}
  if(document.documentElement.scrollWidth>innerWidth+1)out.push('Seite zu breit')
  if(getComputedStyle(w).position==='fixed')out.push('schwebt')
  for(const e of w.querySelectorAll('button,input,textarea')){const q=e.getBoundingClientRect();if(q.width&&(q.height<43.5||q.width<43.5||q.right>r.right+1||e.scrollWidth>e.clientWidth+1&&e.tagName==='BUTTON'))out.push('Knopf: '+(e.textContent||e.ariaLabel)+' '+Math.round(q.width)+'×'+Math.round(q.height))}
  const nav=document.querySelector('#sw')?.getBoundingClientRect();if(nav&&nav.top>innerHeight/2&&r.height<nav.top-60&&r.bottom>nav.top+1)out.push('unter der Navigation')
  if(w.querySelector('.bdH').getBoundingClientRect().top>innerHeight-40)out.push('unter dem Bildrand')
  return out},[id,brd]),[],id+' bei '+at)
 // Umwandlung: vier Figuren auf dem Brett, beim Zielfeld, ganz im Bild, keine hervorgehoben
 const onBoard=async(to,brd='#board')=>assert.deepEqual(await p.evaluate(([to,brd])=>{
  const out=[],w=document.getElementById('lessonPromotion'),el=document.querySelector(brd),b=el.querySelector('cg-board').getBoundingClientRect(),q=[...w?.querySelectorAll('[data-promote]')||[]]
  if(q.map(x=>x.dataset.promote).join()!=='q,r,b,n')return['Figuren fehlen'];if(document.body.classList.contains('modal-on'))out.push('Fenster')
  const f=to.charCodeAt(0)-97,fl=el.__cgFlip,x=b.left+((fl?7-f:f)+.5)*b.width/8,y=b.top+((fl?to[1]-1:8-to[1])+.5)*b.height/8
  if(!q[0].contains(document.elementFromPoint(x,y)))out.push('Dame nicht am Zielfeld')
  for(const e of w.querySelectorAll('button')){const r=e.getBoundingClientRect();if(r.width<43.5||r.height<43.5)out.push('zu klein '+Math.round(r.width));if(r.left<b.left-8||r.right>b.right+8||r.top<b.top-8||r.bottom>b.bottom+8)out.push('neben dem Brett');if(!e.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)))out.push('verdeckt: '+e.ariaLabel)}
  for(const e of q)if(!/url/.test(getComputedStyle(e.querySelector('piece')).backgroundImage)||!e.ariaLabel)out.push('kein Zeichen')
  if(new Set(q.map(e=>getComputedStyle(e).borderColor+getComputedStyle(e).backgroundColor)).size!==1||q.some(e=>e===document.activeElement))out.push('Vorauswahl')
  return out},[to,brd]),[],'Umwandlung '+to+' bei '+at)
 const square=async sq=>{
  await p.evaluate(()=>$('board').scrollIntoView({block:'start',behavior:'instant'}));await p.waitForTimeout(80)
  const b=await p.locator('#board cg-board').boundingBox(),f=await p.evaluate(()=>flip),x=sq.charCodeAt(0)-97,y=8-sq[1]
  await p.mouse.click(b.x+((f?7-x:x)+.5)*b.width/8,b.y+((f?7-y:y)+.5)*b.height/8)
 }
 const open=()=>p.locator('#bdTool>section,#lessonPromotion').count(),active=()=>p.evaluate(()=>document.activeElement?.id)
 const play=lp=>p.evaluate(lp=>{TC.state='idle';TC.mt=null;TC.p=null;soPlay({id:'brett',fen:'7k/P7/8/8/8/8/8/6K1 b - - 0 1',moves:'h8g7 a7a8q',review:1,rating:1000,themes:'promotion',themes_de:['Test'],...lp})},lp||{})
 const ready=()=>p.waitForFunction(()=>TC.state==='try'&&!TC.busy&&TC.p?.id==='brett')
 try{
  await p.addInitScript(l=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus'}))localStorage.setItem('ot-'+k,v)},lang)
  await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(lang==='de'?'':'?lang='+lang));await p.locator('#tdLos').waitFor()
  // Ohne Brett ist die Fehlermeldung eine Seite mit Rückweg
  await p.evaluate(()=>rnError());assert.ok(await p.locator('#rnError.pg').isVisible());assert.equal(await open(),0)
  await p.locator('#rnError [data-x]').click();assert.ok(await p.locator('#tdLos').isVisible())

  // Chat: zweiter Druck und Escape schließen, der Fokus kehrt zurück
  await p.evaluate(()=>{SAMPLE=async()=>({text:'Schau auf den Bauern.'})})
  await play();await ready()
  await tippe(p.locator('#tacChat'));await fits('tacDialog');await shot('chat')
  assert.equal(await p.locator('#tacChat').getAttribute('aria-expanded'),'true')
  await tippe(p.locator('#tacChat'));assert.equal(await open(),0);assert.equal(await p.locator('#tacChat').getAttribute('aria-expanded'),null)
  await tippe(p.locator('#tacChat'));await p.keyboard.press('Escape');assert.equal(await open(),0);assert.equal(await p.evaluate(()=>document.activeElement.hasAttribute('data-krmehr')),true)
  await tippe(p.locator('#tacChat'));await p.locator('#tacDialog input').fill('Und jetzt?');await p.keyboard.press('Enter')
  await p.waitForFunction(()=>document.querySelector('#tacDialog .tacReply p')?.textContent==='Schau auf den Bauern.');await fits('tacDialog')

  // Umwandlung: Der Zug schließt den Chat. Keine Vorauswahl. Wer weiter tippt, wählt neu.
  await square('a7');await square('a8');await p.locator('#lessonPromotion').waitFor();await onBoard('a8');await shot('umwandlung');assert.equal(await p.locator('#bdTool>section').count(),0)
  await square('g1');await p.waitForFunction(()=>!BD.open&&sel==='g1').catch(()=>{throw Error('Neue Auswahl verwirft die alte Umwandlung nicht')});assert.equal(await p.evaluate(()=>TC.done),false)
  await square('a7');await square('a8');await p.locator('#lessonPromotion [data-promote=q]').click();await p.waitForFunction(()=>TC.done);assert.equal(await open(),0)
  // Schwarz, gedrehtes Brett, Rand rechts, nur mit Tastatur: Pfeil, Eingabe, Escape
  await play({fen:'6k1/8/8/8/8/8/7p/K7 w - - 0 1',moves:'a1b1 h2h1r'});await ready();await square('h2');await square('h1');await p.locator('#lessonPromotion').waitFor();await onBoard('h1');await shot('schwarz')
  await p.keyboard.press('Escape');assert.equal(await open(),0);assert.equal(await p.evaluate(()=>[TC.done,sel].join()),'false,h2');await square('h1');await p.locator('#lessonPromotion').waitFor()
  await p.keyboard.press('ArrowDown');assert.equal(await p.evaluate(()=>!!document.activeElement.dataset),true);await p.locator('[data-promote=r]').focus();await p.keyboard.press('Enter');await p.waitForFunction(()=>TC.done&&TC.g.get('h1').type==='r')
  // Partie gegen Freunde: gewählt statt ungefragt zur Dame gemacht
  await p.evaluate(()=>{window.sent=[];window.realApi=api;window.realMt={...MT};extEnter('match');MT.id=7;MT.g=new Chess('7k/P7/8/8/8/8/8/6K1 w - - 0 1');MT.d={id:7,status:'active',myTurn:true,my:'w',uci:[],opp:'Ben'};MT.busy=false
   api=async(u,o)=>{if(o?.method==='POST'&&u.endsWith('/move')){sent.push(JSON.parse(o.body).uci);throw Error('Test')}return u==='/api/matches/7'?{...MT.d,uci:[]}:realApi(u,o)};mtTap('a7');mtTap('a8')})
  assert.deepEqual(await p.evaluate(()=>sent),[]);assert.equal(await p.locator('#lessonPromotion [data-promote]').count(),4)
  await p.evaluate(()=>document.querySelector('[data-promote=r]').click());assert.deepEqual(await p.evaluate(()=>sent),['a7a8r'])
  await p.evaluate(()=>{api=realApi;Object.assign(MT,realMt);goTab('train')})
  // Die Antwort gehört zur Stellung. Nach dem Zug ist sie weg.
  await play();await ready();await tippe(p.locator('#tacChat'));await p.evaluate(()=>{mvUci(TC.g,'g1f1');draw()});assert.equal(await open(),0,'Zug schließt den Chat')

  // Notiz: auch ohne „Speichern“ gesichert, wenn man einfach weitergeht
  await p.evaluate(()=>lessonCapture(1));await p.waitForFunction(()=>TC.state==='try'&&TC.p?.lp?.capture==='hold')
  await tippe(p.locator('#tacChat'));await fits('classNote');await p.locator('#classNote textarea').fill('Turm hinter den Bauern');await shot('notiz')
  await p.evaluate(()=>goTab('train'));assert.equal(await open(),0,'Bereichswechsel schließt')
  await p.evaluate(()=>lessonCapture(1));await p.waitForFunction(()=>TC.state==='try'&&TC.p?.lp?.capture==='hold')
  await tippe(p.locator('#tacChat'));assert.equal(await p.locator('#classNote textarea').inputValue(),'Turm hinter den Bauern')
  await p.locator('#classNote textarea').fill('');await p.locator('#classNote [data-save]').click();assert.equal(await open(),0)
  assert.equal(await p.evaluate(()=>Object.keys(lpLoad().notes||{}).length),0)

  // Plan: Werkzeuge ruhen, falsche Felder erklären sich, richtige beenden die Karte
  const plan=()=>play({fen:'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR b KQkq - 0 1',moves:'a7a6 g1f3',lp:{id:9,kind:'plan',answers:['g1f3'],number:1,total:1,free:true}})
  await plan();await ready();await square('g1');await square('f3');await p.locator('#lpCentre').waitFor();await fits('lpCentre')
  assert.ok(await p.locator('#tacChat').isDisabled());assert.ok(await p.locator('#prepb').isDisabled())
  await p.locator('[data-pair=e4d5]').click();assert.ok((await p.locator('#lpCentre [role=status]').innerText()).length>5);await fits('lpCentre');await shot('plan')
  await p.locator('[data-pair=d4e5]').click();await p.waitForFunction(()=>TC.done&&!TC.busy);assert.equal(await open(),0)
  // Mittendrin weggehen: nichts wird gewertet, nichts bleibt gesperrt, gleich wohin
  await p.evaluate(()=>{window.ends=0;window.realDone=tacDone;tacDone=function(){ends++;return realDone.apply(this,arguments)}})
  for(const leave of ["goTab('heute')","goTab('spielen')","goTab('held')","setMode('prep')"]){
   await plan();await ready();await square('g1');await square('f3');await p.locator('#lpCentre').waitFor();await p.evaluate(x=>{(0,eval)(x)},leave)
   assert.equal(await p.evaluate(()=>!!HJ.s.pro),true,'Prolog gilt als gesehen')
   assert.deepEqual(await p.evaluate(()=>[ends,!!TC.done,TC.busy,!!BD.open]),[0,false,false,false],leave)
  }
  await p.evaluate(()=>{tacDone=realDone;goTab('train')})

  // Am Brett bleibt bei einem Fehler die Stellung stehen
  await play();await ready();await p.evaluate(()=>rnError());await fits('rnError');await p.locator('#rnError [data-x]').click();assert.equal(await open(),0)

  // Fehler-Puzzle: dasselbe Feld unter dem Analysebrett, danach wieder am alten Platz
  await p.evaluate(require('./review-fixture.cjs'));await p.evaluate(()=>openPuzzle())
  await p.waitForFunction(()=>Z.open&&Z.mode==='puzzle'&&P.state==='try')
  await p.evaluate(()=>{Object.assign(P,{fen:'8/P5k1/8/8/8/8/8/6K1 w - - 0 1',pv:['a7a8n'],step:0,sel:null});renderPuzzle();pTap('a7');pTap('a8')})
  await onBoard('a8','#zboard');await shot('puzzle')
  // Die Seite bleibt stehen, wenn die Figurenauswahl schließt
  const still=async(what,go)=>{const y=await p.evaluate(()=>scrollY);await go();await p.waitForTimeout(80);assert.deepEqual(await p.evaluate(y=>[scrollY,Math.min(y,document.documentElement.scrollHeight-innerHeight)],y).then(([a,b])=>Math.abs(a-b)<2?'steht':a+' statt '+b),'steht',what+' bei '+at)}
  await still('Neue Auswahl',()=>p.evaluate(()=>pTap('g1')));assert.equal(await open(),0)
  await p.evaluate(()=>rnError());await fits('rnError','#zboard');assert.equal(await p.locator('#zkreise+#bdTool').count(),1);await p.locator('#rnError [data-x]').click();assert.equal(await p.locator('#spKreise+#bdTool').count(),1)
  await p.evaluate(()=>{pTap('a7');pTap('a8')});await still('Springer gewählt',()=>p.locator('[data-promote=n]').click());await p.waitForFunction(()=>/^N/.test(P.fen));assert.equal(await open(),0)
  assert.deepEqual(errors,[],at)
 }catch(e){e.message=at+': '+e.message;await shot('fehler');throw e}finally{await p.close()}
}
