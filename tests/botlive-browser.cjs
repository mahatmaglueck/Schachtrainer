/* Partie gegen einen Bot live teilen (#367): „Live“ neben Stellung und Partie, zweites Gerät sieht jeden Zug, beenden macht den Link tot. Wer darf, prüft tests/botlive.php. */
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs')
const {tippe,server,seed}=require('./browser-fixture.cjs')
const WATCH=fs.readFileSync(path.join(__dirname,'../templates/watch.html'),'utf8').replaceAll('__NONCE__','x')
module.exports=async function botlive(browser,out){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2,dorf3:3},pro:1,stgV:1,stg:99,elo:900,eloN:14}})
 await Promise.all([[390,'light','de'],[320,'dark','ru'],[1280,'light','en']].map(r=>one(browser,out,...r)))
 console.log('PASS: Partie gegen einen Bot live teilen, zusehen, fortsetzen und beenden')
}
// Der Server im Kleinen: höchstens eine geteilte Partie, Zuschauer bekommen nur die feste Feldliste
const amtlich=()=>{const A={rows:new Map,log:[],n:40,stumm:0,nein:0}
 A.an=p=>p.route(/\/(api\/botlive|watch)/,async r=>{const q=r.request(),t=new URL(q.url()).pathname.split('/'),m=q.method()
  if(t[1]==='watch'){if(!t[2])return r.fulfill({contentType:'text/html',body:WATCH})
   const g=A.rows.get(+t[3]);assert.equal(t[2],'bot');if(!g||q.headers()['x-chess-view']!==g.token)return r.fulfill({status:404,json:{detail:'–'}})
   const w=g.side==='w';return r.fulfill({json:{white:w?'René':g.bot,black:w?g.bot:'René',start:g.fen,moves:g.moves?g.moves.split(' '):[],result:g.result,delay:false}})}
  const b=q.postDataJSON();A.log.push([m,+t[3]||0,b])
  if(A.stumm){A.stumm--;return r.fulfill({status:503,json:{}})}
  if(m==='DELETE'){A.rows.delete(+t[3]);return r.fulfill({json:{ok:true}})}
  if(!t[3]){if(A.nein){A.nein--;return r.fulfill({status:403,json:{detail:'Nein'}})}A.rows.clear();const g={id:++A.n,token:(A.n%10+'a').repeat(32),result:'*',...b};A.rows.set(g.id,g);return r.fulfill({json:{id:g.id,token:g.token,scope:b.scope,target:b.target}})}
  const g=A.rows.get(+t[3]);if(!g)return r.fulfill({status:404,json:{detail:'weg'}});Object.assign(g,b);return r.fulfill({json:{ok:true}})})
 return A}
async function one(browser,out,width,colorScheme,lang){
 const A=amtlich(),errors=[],at=' bei '+lang+' '+width,ctx=await browser.newContext({viewport:{width,height:844},colorScheme,reducedMotion:'reduce',locale:lang==='ru'?'ru-RU':lang==='en'?'en-US':'de-DE'})
 const p=await ctx.newPage(),z=await ctx.newPage();for(const q of [p,z]){q.setDefaultTimeout(9000);q.on('pageerror',e=>errors.push(e.stack||e.message));await A.an(q)}
 const T=(k,o)=>p.evaluate(([k,o])=>window.eval('T')(k,o),[k,o]),bild=(q,n)=>out&&q.screenshot({path:path.join(out,`botlive-${n}-${lang}-${width}-${colorScheme}.jpg`),quality:86})
 await p.addInitScript(l=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus',sound:'0','coach-on':'0',konto:'rene'}))localStorage.setItem('ot-'+k,v)},lang)
 const auf=async()=>{await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(lang==='de'?'':'?lang='+lang));await p.locator('#tdLos').waitFor();await p.waitForFunction(()=>HJ.synced&&MEHR.da)
  // Der Bot zieht hier nicht von selbst, und die Zwischenablage landet in __kopie
  await p.evaluate(()=>{window.__SERVER=true;window.__NC={...window.__NC,uid:'rene',webroot:''};computer=()=>{};Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async t=>{window.__kopie=t}}})})}
 const neu=()=>p.evaluate(()=>{ls.set('ot-spsave','');goTab('spielen');spStart(spOpp('lotte'),'w','off');draw()})
 const zieh=(...m)=>p.evaluate(m=>{for(const x of m)if(!game.move(x))throw Error('Zug '+x);spSave();draw()},m)
 const stand=async(s,was)=>{const bis=Date.now()+8000;while(([...A.rows.values()][0]?.moves)!==s){if(Date.now()>bis)throw Error(was+': '+JSON.stringify([...A.rows.values()]));await p.waitForTimeout(40)}}
 const S=p.locator('#botDetail'),zeile=S.locator('details').first(),cmd=c=>S.locator(`[data-botcmd=${c}]`),teilen=()=>tippe(p.locator('#botShare'))
 const live=async(scope='public')=>{await teilen();await zeile.locator('summary').click();await S.locator('#lzScope').selectOption(scope);await cmd('liveStart').click();await cmd('liveEnd').waitFor()}
 const schau=async()=>{await z.goto('about:blank');await z.goto(await p.evaluate(()=>__kopie));await z.waitForFunction(()=>document.querySelector('h1').textContent)}
 try{
  await auf();await neu();await zieh('e4','e5');await p.waitForTimeout(150);assert.deepEqual(A.log,[],'Ohne Freigabe verlässt nichts das Gerät'+at)
  /* 1 · Live steht neben Stellung und Partie */
  await teilen();await zeile.waitFor();const koepfe=await S.locator('summary').allInnerTexts();assert.equal(koepfe.length,3);assert.equal(koepfe[0].trim(),await T('mx.live'));assert.match(koepfe[1],/e5/);assert.match(koepfe[2],/PGN/)
  await zeile.locator('summary').click();assert.deepEqual(await S.locator('#lzScope option').evaluateAll(o=>o.map(x=>x.value)),['cloud','public','user','group']);assert.equal(await S.locator('#lzTarget').isVisible(),false)
  await S.locator('#lzScope').selectOption('user');assert.ok(await S.locator('#lzTarget').isVisible());await S.locator('#lzTarget').fill(' mia ');await bild(p,'wahl')
  assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('#botDetail details[open] :is(button,select,input)')].filter(b=>b.getClientRects().length&&(b.getBoundingClientRect().height<43.5||b.scrollWidth>b.clientWidth+1)).map(b=>b.id||b.textContent)),[],'groß genug und lesbar'+at)
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'nichts ragt hinaus'+at)
  // Erlaubt die Nextcloud es nicht, steht das da, und die Wahl bleibt
  A.nein=1;await cmd('liveStart').click();await p.waitForFunction(t=>$('botStatus').textContent===t,await T('rn.fail'));assert.equal(await p.evaluate(()=>!!game.__live),false);assert.deepEqual(A.log.pop()[2],{bot:await p.evaluate(()=>curChar().n),side:'w',fen:'',moves:'e2e4 e7e5',scope:'user',target:'mia'})
  await S.locator('#lzScope').selectOption('public');assert.equal(await S.locator('#lzTarget').isVisible(),false);await cmd('liveStart').click();await cmd('liveEnd').waitFor();await bild(p,'an')
  assert.ok(await zeile.evaluate(d=>d.open));assert.match(await zeile.innerText(),new RegExp(await T('mx.public')));assert.ok(await p.evaluate(()=>$('botShare').classList.contains('mtDot')),'Punkt am Teilen'+at)
  assert.equal([...A.rows.values()][0].target,'','Ein Name zählt nur, wo man ihn sieht'+at)
  /* 2 · Das zweite Gerät sieht Namen und Züge, sonst nichts */
  await cmd('liveLink').click();await p.waitForFunction(()=>window.__kopie);assert.match(await p.evaluate(()=>__kopie),/\/watch#b=41\.[a-f0-9]{64}$/)
  await schau();assert.equal(await z.locator('h1').innerText(),'René – '+await p.evaluate(()=>curChar().n));assert.match(await z.locator('#moves').innerText(),/1\. e4\s+1… e5/);assert.deepEqual(await z.evaluate(()=>[...new Set([...document.querySelectorAll('#board span')].map(f=>{const r=f.getBoundingClientRect();return Math.abs(r.width-r.height)<1}))]),[true],'quadratische Felder'+at);await bild(z,'zuschauer')
  await p.evaluate(()=>{game.__notes={2:'geheim'}});await zieh('Nf3','Nc6');await stand('e2e4 e7e5 g1f3 b8c6','Zug kommt an'+at);assert.deepEqual(A.log.filter(l=>l[1]).map(l=>Object.keys(l[2]).join()).filter(k=>k!=='moves,result'),[],'nur Züge und Ergebnis');assert.ok(!JSON.stringify(A.log).includes('geheim'))
  // Die offene Seite holt den neuen Zug von selbst
  await z.waitForFunction(()=>/Nc6/.test(document.querySelector('#moves').textContent),null,{timeout:9000})
  /* 3 · Zurück, ohne Netz, neu laden */
  await p.evaluate(()=>$('undo').onclick());await stand('e2e4 e7e5','zurückgenommen'+at)
  A.stumm=1;await zieh('d4','exd4');await p.waitForTimeout(200);assert.equal([...A.rows.values()][0].moves,'e2e4 e7e5','ohne Netz');await stand('e2e4 e7e5 d2d4 e5d4','holt es von selbst nach'+at)
  const vorher=await p.evaluate(()=>JSON.stringify(game.__live));await auf();await p.evaluate(()=>{goTab('spielen');spResume();draw()});assert.equal(await p.evaluate(()=>JSON.stringify(game.__live)),vorher,'nach dem Neuladen dieselbe Freigabe'+at)
  await zieh('Qxd4','Nc6');await stand('e2e4 e7e5 d2d4 e5d4 d1d4 b8c6','weiter nach dem Neuladen'+at)
  /* 4 · Beenden: Der Link ist tot, die Partie geht weiter */
  await teilen();await cmd('liveLink').click();await p.waitForFunction(()=>window.__kopie);await schau();assert.match(await z.locator('#moves').innerText(),/3… Nc6/);await cmd('liveEnd').click();await S.locator('#lzScope').waitFor({state:'attached'});assert.equal(A.rows.size,0);await schau();assert.equal(await z.locator('#board').isVisible(),false);assert.equal(await z.locator('#moves').innerText(),'')
  let n=A.log.length;await zieh('Qd1','Nf6');await p.waitForTimeout(150);assert.equal(A.log.length,n,'Nach dem Beenden wird nichts mehr geschickt'+at);assert.equal(await p.evaluate(()=>$('botShare').classList.contains('mtDot')||!!JSON.parse(ls.get('ot-spsave','')).live),false)
  /* 5 · Das Ergebnis kommt an und bleibt stehen, auch wenn danach eine neue Partie beginnt */
  await neu();await zieh('f3','e5');await live();await cmd('liveLink').click();await p.waitForFunction(()=>/#b=42/.test(__kopie));await zieh('g4','Qh4#');await stand('f2f3 e7e5 g2g4 d8h4','Matt'+at);await schau();await z.waitForFunction(()=>document.querySelector('p').textContent==='0-1');await p.waitForFunction(()=>ls.get('ot-botlive','')==='')
  n=A.log.length;await neu();await zieh('e4','e5');await p.waitForTimeout(150);assert.equal(A.log.length,n);assert.equal(A.rows.size,1)
  /* 6 · Wer mitten in einer geteilten Partie eine neue beginnt, teilt die alte nicht weiter */
  await live('cloud');assert.ok(A.rows.has(43));await neu();await zieh('d4','d5');await p.waitForFunction(()=>ls.get('ot-botlive','')==='');assert.deepEqual([A.rows.size,A.log.at(-1).slice(0,2)],[0,['DELETE',43]],'alte Partie beendet'+at)
  /* 7 · Weiß der Server nichts mehr davon, bietet die App das Teilen neu an */
  await live('cloud');A.rows.clear();await zieh('c4','e6');await p.waitForFunction(()=>!game.__live);assert.equal(await p.evaluate(()=>$('botShare').classList.contains('mtDot')),false)
  assert.deepEqual(errors,[],'Fehler'+at)
 }catch(e){await bild(p,'rot').catch?.(()=>{});throw Object.assign(e,{message:e.message+at+' '+errors.join()})}finally{await ctx.close()}
}
