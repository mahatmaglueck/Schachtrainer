/* Schach960 gegen Freunde aus der eigenen Nextcloud (#296): aussuchen, einladen, zwei Geräte an einer Partie, Rochade, Ende, Verlauf und Datei */
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs')
const {server,seed}=require('./browser-fixture.cjs'),{Chess}=require('../src/vendor/chess.js'),{neunFen}=require('./neun-960.cjs')
module.exports=async function freunde960(browser,out){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2,dorf3:3},pro:1,stgV:1,stg:99,elo:1200,eloN:14}})
 await Promise.all([[390,'light','de'],[320,'dark','ru'],[1280,'light','en']].map(r=>one(browser,out,...r)))
 console.log('PASS: Schach960 gegen Freunde: aussuchen, einladen, ziehen und rochieren an zwei Geräten, Verlauf und Datei')
}
// Der Server im Kleinen: eine Liste von Partien. Ob ein Zug erlaubt ist, prüft zugregeln.php am echten Programm.
const amtlich=()=>{
 const M=new Map([[7,{id:7,white:'rene',black:'mia',uci:['e2e4','e7e5'],neun:518,status:'done',result:'1-0',reason:'resign',created:1766e6}]]),neu=[]
 const spiel=m=>{const g=new Chess(neunFen(m.neun));for(const u of m.uci)if(!g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||'q'}))throw Error('Unerlaubt '+u);return g}
 const sicht=(m,ich)=>{const g=spiel(m),my=m.white===ich?'w':'b',opp=my==='w'?m.black:m.white,N={rene:'René',mia:'Mia',anna:'Anna'};return{id:m.id,my,opp,oppName:N[opp],white:N[m.white],black:N[m.black],uci:m.uci,start:m.neun===518?'':neunFen(m.neun),fen:g.fen(),status:m.status,result:m.result,reason:m.reason,rev:m.uci.length+m.status,myTurn:m.status==='active'&&g.turn()===my,created:m.created,updated:m.created+m.uci.length,link:'https://cloud.example/m/'+m.id}}
 return{M,neu,an:(p,ich)=>p.route(/\/api\/(matches|players)/,async r=>{const q=r.request(),u=new URL(q.url()),t=u.pathname.split('/'),b=q.postDataJSON()
  if(t[2]==='players')return r.fulfill({json:[{id:'anna',name:'Anna'},{id:'rene',name:'René'}].filter(x=>x.name.toLowerCase().startsWith(u.searchParams.get('q').toLowerCase().slice(0,3)))})
  if(!t[3]&&q.method()==='POST'){neu.push(b);if(b.opponent==='anna'&&neu.length===1)return r.fulfill({status:500,json:{error:'Gerade nicht'}});const m={id:40+neu.length,white:b.color==='b'?b.opponent:ich,black:b.color==='b'?ich:b.opponent,uci:[],neun:b.neun??518,status:'active',result:null,created:1767e6};M.set(m.id,m);return r.fulfill({json:sicht(m,ich)})}
  if(!t[3])return r.fulfill({json:[...M.values()].filter(m=>[m.white,m.black].includes(ich)).map(m=>sicht(m,ich))})
  const m=M.get(+t[3]);if(t[4]==='move'){assert.equal(b.n,m.uci.length);m.uci=[...m.uci,b.uci];spiel(m)}else if(t[4]==='resign')Object.assign(m,{status:'done',result:m.white===ich?'0-1':'1-0',reason:'resign'})
  else if(t[4])return r.fulfill({json:{}})
  return r.fulfill({json:sicht(m,ich)})})}
}
async function one(browser,out,width,colorScheme,lang){
 const A=amtlich(),errors=[],at=lang+' '+width,seite=async(ich,breite)=>{
  const p=await browser.newPage({viewport:{width:breite,height:844},colorScheme,reducedMotion:'reduce',locale:'de-DE'});p.setDefaultTimeout(12000);p.on('pageerror',e=>errors.push(ich+': '+(e.stack||e.message)));await A.an(p,ich)
  await p.addInitScript(([l,ich])=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus',sound:'0',konto:ich}))localStorage.setItem('ot-'+k,v)},[lang,ich])
  await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(lang==='de'?'':'?lang='+lang));await p.locator('#tdLos').waitFor();await p.waitForFunction(()=>HJ.synced&&MEHR.da)
  await p.evaluate(ich=>{window.__SERVER=true;window.__NC={...window.__NC,uid:ich,webroot:'',talk:false};evalPos=async()=>({cp:0,mate:null,best:null,pv:[],src:'Stockfish',depth:16})},ich);return p}
 const p=await seite('rene',width),T=(k,o)=>p.evaluate(([k,o])=>window.eval('T')(k,o),[k,o]),bild=(q,n)=>out&&q.screenshot({path:path.join(out,`freunde960-${n}-${lang}-${width}-${colorScheme}.jpg`),quality:84})
 const passt=async(q,w)=>{assert.ok(await q.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),w+' '+at);assert.doesNotMatch(await q.locator('main').innerText(),/\bneun\.[a-z]|\bgg\.[a-z]|\{\w\}|undefined|NaN/,w+' '+at)}
 let k=null
 try{
  /* 1 · Die dritte Wahl auf der Seite hinter der Kachel */
  await p.evaluate(()=>goTab('spielen'));await p.locator('#spFriends [data-td="neun"]').click();const S=p.locator('#neunset'),los=S.locator('.btn.pri');await S.locator('[data-wer=nc]').waitFor()
  assert.equal(await S.locator('#neunF').isVisible(),false);assert.ok(await S.locator('#neunZeit').isVisible());await S.locator('[data-wer=nc]').click()
  assert.deepEqual(await Promise.all(['#neunF','#neunZeit','#neunN','[data-neunc]'].map(s=>S.locator(s).isVisible())),[true,false,false,false],'ohne Uhr '+at);assert.ok(await los.isDisabled(),'erst jemanden aussuchen')
  // Wer schon mitgespielt hat, steht gleich da
  await S.locator('[data-nf]',{hasText:'Mia'}).waitFor();await passt(p,'Seite');await bild(p,'seite')
  assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('#neunset :is(button,input)')].filter(b=>b.checkVisibility()&&(b.getBoundingClientRect().height<43.5||b.scrollWidth>b.clientWidth+1)).map(b=>b.textContent||b.id)),[],'groß genug und lesbar '+at)
  const feld=S.locator('#neunQ');await feld.fill('zzz');await p.waitForFunction(t=>$('neunM').textContent===t,await T('mt.nobody'));assert.equal(await S.locator('[data-nf]').count(),0)
  await feld.fill('ren');await p.waitForFunction(()=>!document.querySelector('#neunL [data-nf]')&&$('neunM').textContent);await feld.fill('ann');await S.locator('[data-nf]',{hasText:'Anna'}).click()
  assert.equal(await S.locator('[data-nf][aria-pressed=true]').count(),1);assert.equal(await los.isDisabled(),false);await S.locator('#neunNr').fill('335');await S.locator('[data-col=w]').click();await passt(p,'ausgesucht');await bild(p,'gewaehlt')
  // Weitertippen nimmt die Wahl zurück
  await feld.fill('anna');assert.ok(await los.isDisabled());await S.locator('[data-nf]',{hasText:'Anna'}).click()
  /* 2 · Kommt die Einladung nicht an, bleibt alles stehen. Beim zweiten Mal steht die Partie am Brett. */
  await los.click();await p.locator('#hjtoast.on',{hasText:/\S/}).waitFor();await p.waitForFunction(()=>!document.querySelector('#neunset .btn.pri').disabled);assert.equal(await S.locator('#neunNr').inputValue(),'335');assert.equal(await p.evaluate(()=>mode==='match'),false)
  await los.click();await p.waitForFunction(()=>mode==='match'&&MT.d?.start);assert.deepEqual(A.neu,Array(2).fill({opponent:'anna',color:'w',neun:335}));assert.equal(await p.evaluate(()=>MT.g.fen()===neunFen(335)&&!$('neunset')?.__done),true,'Aufstellung '+at)
  const id=[...A.M.keys()].at(-1),txt=await p.locator('#ocard').innerText();for(const w of [await T('neun.t'),await T('neun.nr',{n:335}),await T('neun.roch')])assert.ok(txt.includes(w),w+' '+at);await passt(p,'Partie');await bild(p,'partie')
  /* 3 · Zwei Geräte an einer Partie. Beide rochieren: König antippen, dann Turm. */
  k=await seite('anna',390);const zug=(q,u)=>q.evaluate(async u=>{await mtZug(u)},u),hier=async q=>{await q.evaluate(async id=>{const d=await api('/api/matches/'+id);mtSet(d);draw()},id)}
  // Bei Anna auf „Heute“ und unter „Spielen“ mit dem richtigen Bild
  const g=new Chess(neunFen(335)),zieh=async(q,u)=>{await zug(q,u);assert.ok(g.move({from:u.slice(0,2),to:u.slice(2,4)}),u)}
  await zieh(p,'g2g3');assert.equal(await k.evaluate(async()=>{await mtList();const c=spMatches().find(d=>d.start);return tdFen(c.start,c.uci)}),g.fen());await k.evaluate(id=>mtOpen(id),id);await k.waitForFunction(()=>mode==='match'&&MT.d?.my==='b');assert.equal(await k.evaluate(()=>MT.g.fen()),g.fen(),'zweites Gerät '+at)
  const roch=()=>g.moves({verbose:true}).find(m=>/[kq]/.test(m.flags));let wer=1
  // Freie Bahn schaffen: Es zieht, was zwischen König und Turm steht, bis beide rochieren konnten
  const Q=[p,k],fertig=new Set;for(let i=0;fertig.size<2&&i<60;i++,wer^=1){const q=Q[wer];await hier(q);const r=roch()
   if(r&&!fertig.has(wer)){fertig.add(wer);await q.evaluate(async([a,b])=>{await mtTap(a);await mtTap(b)},[r.from,r.to]);assert.ok(g.move({from:r.from,to:r.to}));assert.match(g.history().at(-1),/^O-O/);assert.deepEqual(await q.evaluate(()=>[MT.g.fen(),MT.d.uci.at(-1),MT.busy]),[g.fen(),r.from+r.to,false],'Rochade '+at);continue}
   const L=g.moves({verbose:true}).filter(m=>m.piece!=='k'&&m.piece!=='r'&&!m.captured),grund=wer?'8':'1',f=L.filter(m=>m.from[1]===grund&&m.to[1]!==grund),b=L.filter(m=>m.piece==='p'&&'2734'.includes(m.from[1])),m=(i%4<2?b[i%b.length]:f[i%(f.length||1)])||f[0]||L[0];await zieh(q,m.from+m.to)}
  assert.equal(fertig.size,2,'beide rochieren '+at);assert.ok(g.history().filter(x=>/^O-O/.test(x)).length>=2);await hier(p);assert.equal(await p.evaluate(()=>MT.g.fen()),g.fen());assert.ok(!(await p.locator('#ocard').innerText()).includes(await T('neun.roch')),'Der Hinweis steht nur am Anfang');await bild(p,'rochiert')
  /* 4 · Zurückblättern, Datei und Teilen kennen die Startstellung */
  assert.deepEqual(await p.evaluate(()=>{const r=mtReplay();return [r.positions[0]===neunFen(335),r.positions.at(-1)===MT.g.fen(),r.labels.length===MT.d.uci.length+1]}),[true,true,true]);await p.evaluate(()=>{vwBuild(MT.g);vwSet(0)});assert.equal(await p.evaluate(()=>VW.fens[0]),neunFen(335).split(' ')[0]);await p.evaluate(()=>vwSet(MT.d.uci.length))
  const pgn=await p.evaluate(()=>mtPGN(MT.d,{1:'Notiz'}));assert.ok(pgn.includes('[Variant "Chess960"]')&&pgn.includes('[SetUp "1"]')&&pgn.includes('[FEN "'+neunFen(335)+'"]')&&pgn.includes('{Notiz}')&&/ O-O/.test(pgn),pgn);assert.deepEqual(await p.evaluate(x=>{const d=parseGamePgn(x);return [typeof d,d.fens?.at(-1)]},pgn),['object',g.fen()])
  /* 5 · Ende: Partie besprechen, Liste der Partien, kein Einfluss auf die Elo */
  const elo=await p.evaluate(()=>[HJ.s.elo,HJ.s.eloN]);A.M.get(id).status='done';Object.assign(A.M.get(id),{result:'1-0',reason:'resign'});await hier(p);await passt(p,'Ende')
  await p.route('**/api/review/match-*',r=>r.fulfill({json:{moves:A.M.get(id).uci,fen:neunFen(335),side:'w',opponent:'Anna',revision:'x',notes:{},shares:[]}}));await p.evaluate(id=>rnOpen('match-'+id),id);await p.waitForFunction(()=>mode==='discuss');assert.deepEqual(await p.evaluate(()=>[RN.positions[0]===neunFen(335),RN.positions.at(-1)]),[true,g.fen()])
  assert.deepEqual(await p.evaluate(()=>[HJ.s.elo,HJ.s.eloN]),elo)
  /* 6 · Normale Partien unter Freunden wie immer, ohne Aufstellung und ohne Hinweis */
  await p.evaluate(()=>mtOpen(7));await p.waitForFunction(()=>mode==='match'&&MT.d?.id===7);assert.ok(!(await p.locator('#ocard').innerText()).includes(await T('neun.t')));assert.ok(!(await p.evaluate(()=>mtPGN(MT.d))).includes('Variant'));assert.equal(await p.evaluate(()=>mtReplay().positions[0]===START_FEN),true)
  await p.evaluate(()=>mtCreate({id:'mia'},'b'));assert.deepEqual(A.neu.at(-1),{opponent:'mia',color:'b'})
  // Ohne Nextcloud gibt es die Wahl nicht
  await p.evaluate(()=>{window.__SERVER=false;goTab('spielen');neunSeite()});assert.equal(await S.locator('[data-wer]').count(),2)
  assert.deepEqual(errors,[],at)
 }catch(e){if(out){await p.screenshot({path:path.join(out,`freunde960-rot-${lang}-${width}.png`)}).catch(()=>{})}throw Object.assign(e,{message:e.message+' '+at+' '+errors.join('\n')})}finally{await p.close();await k?.close()}
}
// Die Zuschauerseite spielt von derselben Startstellung aus nach
assert.match(fs.readFileSync(path.join(__dirname,'../src/watch.html'),'utf8'),/new Chess\(d\.start\|\|undefined\)/)
