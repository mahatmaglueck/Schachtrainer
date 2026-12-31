/* Minispiele an zwei Geräten (73o-minizuzweit.js, Pairs.php): Zwei Seiten spielen über einen nachgebauten Server gegeneinander. Aufstellung, Würfe,
   Züge und Ergebnis sind auf beiden dieselben, jede Person zieht nur ihre Farbe, eine Pause und ein kurzer Ausfall stören nicht, und ein
   Zug gegen die Regeln kommt nicht aufs Brett. Dazu der ganze Weg von Hand: einladen, zusagen, spielen, Seiten tauschen, beenden. */
const assert=require('node:assert/strict'),path=require('node:path')
const {seed}=require('./browser-fixture.cjs'),{fake}=require('./brettgeraet-browser.cjs'),{oeffne}=require('./menueband-browser.cjs'),{brett}=require('./brettuebung-browser.cjs')
module.exports=async function minifern(browser,out){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2,dorf3:3,dorf4:4,bru1:5,bru2:6},pro:true,stgV:1,stg:99,elo:1050,eloN:14}})
 await Promise.all([0,1,2].map(k=>alle(browser,out,k)))
 await Promise.all([weg(browser,out,390,'light','de'),weg(browser,out,320,'light','ru'),stoerung(browser,out),amBrett(browser,out),einBrett(browser,out,390,'light','de'),vonDrueben(browser,out,390,'light','de'),vonDrueben(browser,out,320,'light','ru'),einBrett(browser,out,320,'dark','ru')])
 console.log('PASS: Alle 16 Minispiele an zwei Geräten: gleiche Aufstellung und Würfe, Pause, Ausfall, fremde Züge, Seitentausch, Ende, E-Brett und ein Brett für beide')
}
// Wie Pairs.php: wer dran ist, welcher Durchgang, welche Nummer der Zug hat. Regeln prüft er nicht.
function server(){
 const S={r:null,aus:{},post:[],n:7}
 const sicht=u=>{const r=S.r,own=u==='ada',w=(r.side==='w')===own;return{id:r.id,status:r.status,own,with:{uid:own?'ben':'ada',name:own?'Ben':'Ada'},my:w?'w':'b',line:r.line,half:0,stage:'free',moves:[...r.moves],turn:r.status==='on'&&(r.moves.length%2===0)===w,note:{f:{},t:[]},help:['',''],coach:['',''],table:own?[...(r.tisch||[0,0])]:[...(r.tisch||[0,0])].reverse(),told:[{n:0,w:''},{n:0,w:''}],run:r.run,rev:r.rev,since:1,updated:Math.floor(Date.now()/1000)}}
 S.ruf=(u,url,o)=>{
  const m=o.method||'GET',d=o.body?JSON.parse(o.body):{},nein=s=>({fehler:s}),r=S.r;S.post.push([u,m,url,d])
  if(S.aus[u])return nein(0)
  if(url==='/api/pairs'&&m==='POST'){if(!/^mini\|[a-z]+\|[1-9]\d{0,8}$/.test(d.line)||d.half!==0||d.stage!=='free')return nein(400);S.r={id:S.n++,status:'ask',side:d.side,line:d.line,moves:[],run:1,rev:1};return{ok:sicht(u)}}
  if(!r||!url.startsWith('/api/pairs/'+r.id))return nein(404)
  if(url.endsWith('/me')){if(d.join){r.status='on';r.rev++;return{ok:sicht(u)}}r.status='no';r.rev++;return{ok:sicht(u)}}
  if(url.endsWith('/move')){if(r.status!=='on'||d.run!==r.run||d.n!==r.moves.length||!(sicht(u).turn||sicht(u).table.every(Boolean)&&sicht(u).table[0]===2)||!/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(d.move))return nein(409);r.moves.push(d.move);r.rev++;return{ok:sicht(u)}}
  if(url.endsWith('/table')){const t=[...(r.tisch||[0,0])];t[u==='ada'?0:1]=d.how;r.tisch=d.how?t:[0,0];r.rev++;return{ok:sicht(u)}}
  if(url.endsWith('/next')){if(r.status!=='on'||d.rev!==r.rev||d.stage!=='free')return nein(409);if(d.swap)r.side=r.side==='w'?'b':'w';Object.assign(r,{moves:[],run:r.run+1,rev:r.rev+1});return{ok:sicht(u)}}
  if(m==='DELETE'){if(r.status==='on'){r.status='end';r.rev++}else S.r=null;return{ok:{}}}
  return{ok:sicht(u)}
 };S.sicht=sicht;return S
}
async function paar(browser,o,name,f){
 const S=server(),errors=[],{lang='de',width=390,colorScheme='light',out}=o
 const P=await Promise.all(['ada','ben'].map(async u=>{const p=await browser.newPage({viewport:{width,height:844},colorScheme,reducedMotion:'reduce',locale:'de-DE'});p.setDefaultTimeout(9000);p.on('pageerror',e=>errors.push(u+': '+(e.stack||e.message)));return p}))
 try{
  await Promise.all(P.map(async(p,i)=>{const u=['ada','ben'][i];await p.exposeFunction('__ruf',(url,o)=>S.ruf(u,url,o));await p.addInitScript(fake);await oeffne(p,'minispiel',lang)
   await p.evaluate(L=>{window.__SERVER=true;const a0=api;api=async(u,o={})=>{
    if(u.startsWith('/api/players')){const q=decodeURIComponent(u.split('q=')[1]).toLowerCase();return L.filter(x=>x.name.toLowerCase().startsWith(q))}
    if(u.startsWith('/api/pairs')){const r=await __ruf(u,{method:o.method,body:o.body});if('fehler' in r)throw Object.assign(Error('Server '+r.fehler),{status:r.fehler||undefined});return r.ok}
    return a0(u,o)};window.__blick=()=>mzRunde(MGS.zwei.fern)},[{id:'ben',name:'Ben'},{id:'bea',name:'Bea'}])}))
  await f(P,S,async(p,n)=>{if(out)await p.screenshot({path:path.join(out,`minifern-${n}-${lang}-${width}.jpg`),quality:84})});assert.deepEqual(errors,[])
 }catch(e){if(out)await Promise.all(P.map((p,i)=>p.screenshot({path:path.join(out,`minifern-fehler-${name}-${i}.jpg`)}).catch(()=>{})));e.message=name+': '+e.message+' '+errors.join('\n');throw e}finally{await Promise.all(P.map(p=>p.close()))}
}
const stand=p=>p.evaluate(()=>[MGS.id,MGS.g.fen(),MGS.res,MGS.mine,MGS.zwei.fern.run,MGS.zwei.fern.L.join(' ')])
const nach=(p,n)=>p.evaluate(()=>void __blick()).then(()=>p.waitForFunction(n=>MGS.zwei.fern.L.length>=n&&!MGS.zwei.fern.offen,n))
// Ein Zug von der Person, die dran ist. Zurück kommt, was die andere zu sehen bekommt.
async function halb(P,S){
 const w=S.sicht('ada').turn?0:1,p=P[w],q=P[1-w],n=S.r.moves.length
 assert.deepEqual([await p.evaluate(()=>mgMyTurn()),await q.evaluate(()=>mgMyTurn())],[true,false],'Nur eine Person ist dran')
 const e=await p.evaluate(()=>{const S=MGS;if(S.id==='wuerfel'){mzWurf();if(S.busy)return'aus'}const L=mgMoves(S.id,S.g,S.die);if(!L.length)return'kein Zug';mgPlay(L.find(m=>m.promotion)||L[Math.floor(Math.random()*L.length)]);return''})
 assert.ok(e!=='kein Zug','Es fehlt ein Zug, aber das Spiel geht weiter');await p.waitForFunction(n=>MGS.zwei.fern.L.length===n+1&&!MGS.zwei.fern.offen,n);assert.equal(S.r.moves.length,n+1);await nach(q,n+1);return e
}
const alle=(browser,out,k)=>paar(browser,{out,width:k?1280:390,colorScheme:k===2?'dark':'light'},'alle'+k,async(P,S,bild)=>{
 const ids=(await P[0].evaluate(()=>Object.keys(MG).filter(id=>!MG[id].na?.solo)));assert.equal(ids.length,16)
 for(const [i,id] of ids.entries()){if(i%3!==k)continue
  const line=await P[0].evaluate(id=>mzLine(id),id);S.r={id:S.n++,status:'on',side:i%2?'b':'w',line,moves:[],run:1,rev:1}
  await Promise.all(P.map((p,j)=>p.evaluate(d=>zfAuf(d),S.sicht(['ada','ben'][j]))))
  const [a,b]=await Promise.all(P.map(stand));assert.deepEqual(a,b,id+' beginnt verschieden');assert.equal(a[0],id)
  const F=await Promise.all(P.map(p=>p.evaluate(()=>[flip,MGS.zwei.fern.d.my,$('otext').innerText,MGS.co,document.documentElement.scrollWidth<=innerWidth])));for(const f of F){assert.equal(f[0],f[1]==='b',id+': Die eigene Farbe ist unten');assert.ok(!/[{}]|undefined|NaN|mz\./.test(f[2]+f[3]),f[2]);assert.equal(f[4],true)}
  const zug=async n=>{for(let j=0;j<n&&!await P[0].evaluate(()=>!!MGS.res);j++){await halb(P,S);const [a,b]=await Promise.all(P.map(stand));assert.deepEqual(a,b,id+' läuft auseinander')}}
  await zug(id==='wuerfel'?16:9)
  // Hinaus und wieder hinein: Alles steht wieder da. Auf der Kachel ist es dieselbe Stellung.
  const vor=await stand(P[0]),d=S.sicht('ada');assert.deepEqual(await P[0].evaluate(d=>{const m=JSON.stringify([MGS.id,MGS.co,MGS.res]),s=mzSchau(d);return[s.fen,s.res,m===JSON.stringify([MGS.id,MGS.co,MGS.res])]},d),[vor[1],vor[2],true],id+' als Kachel')
  await P[0].evaluate(d=>{mzHeim();zfAuf(d)},d);assert.deepEqual(await stand(P[0]),vor,id+' nach der Pause');await zug(5);if(i<6)await bild(P[1],id)
  // Bis zum Ende: Der Rest wird auf einem Gerät ausgespielt und kommt beim anderen als Ganzes an.
  const rest=await P[0].evaluate(()=>{const S=MGS,F=S.zwei.fern;mzStill(F);let n=0;while(!S.res&&n++<395){if(S.id==='wuerfel')S.die=mzFernWurf(F);const L=mgMoves(S.id,S.g,S.die),m=L.find(m=>m.captured)||L[Math.floor(Math.random()*L.length)];if(m){mzTu(m);F.L.push(m.from+m.to+(m.promotion?'q':''))}else{mgPass(S.g);S.die=null;F.L.push(MZ_AUS)}}return[F.L,S.res,S.g.fen()]})
  S.r.moves=rest[0];S.r.rev++;await nach(P[1],rest[0].length);assert.deepEqual((await stand(P[1])).slice(1,3),[rest[2],rest[1]],id+' endet verschieden')
  if(rest[1]){assert.equal(await P[1].evaluate(d=>zfFertig(d)&&!zfZug(d),S.sicht('ben')),true,'Fertig ist fertig');assert.equal(await P[1].evaluate(()=>mgMyTurn()&&!MGS.res),false)
   assert.ok((await P[1].locator('#otext').innerText()).includes(await P[1].evaluate(()=>MGS.res==='d'?T('mt.draw'):T('zz.sieg',{n:mzName(MGS.res)}))))}
  await Promise.all(P.map(p=>p.evaluate(()=>mzHeim())))
 }})
const klick=async(p,f)=>{const [x,y]=await p.evaluate(f=>{const o=document.querySelector('#board cg-board').getBoundingClientRect(),x='abcdefgh'.indexOf(f[0]),y=+f[1]-1;return[o.left+(flip?7.5-x:x+.5)*o.width/8,o.top+(flip?y+.5:7.5-y)*o.height/8]},f);await p.mouse.click(x,y);await p.waitForTimeout(40)}
// Der ganze Weg von Hand
const weg=(browser,out,width,colorScheme,lang)=>paar(browser,{out,width,colorScheme,lang},'weg',async([a,b],S,bild)=>{
 const T=(k,o)=>a.evaluate(([k,o])=>window.eval('T')(k,o),[k,o]),KL='#krMenue ',wer=p=>p.locator('#otext .obst').textContent(),ich=await a.evaluate(()=>hjName())
 await a.locator('#spKreise [data-krmehr]').click();await a.locator(KL+'[data-km]',{hasText:await T('gg.t')}).click();await a.locator(KL+'[data-gg=name]').click();await a.fill('#ggN','be');await a.locator(KL+'[data-ggto]').first().click();await a.locator('#zfw #zfWeg').waitFor()
 const [,,,d]=S.post.find(x=>x[1]==='POST');assert.deepEqual([d.to,d.stage,d.half,d.side,d.line.split('|').slice(0,2)],['ben','free',0,'w',['mini',await a.evaluate(()=>MGS.id)]]);assert.ok((await a.locator('#zfw').innerText()).includes(await a.evaluate(()=>mgT(MG[MGS.id].t))));await bild(a,'wartet')
 // Die Einladung: ein Satz, das Brett und der Name des Spiels
 await b.evaluate(d=>{zfMerk(d);zfGo(d)},S.sicht('ben'));await b.locator('#zfJa').waitFor();assert.ok((await b.locator('#zfw').innerText()).includes(await T('mz.sagt')));assert.equal(await b.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);await bild(b,'einladung')
 await b.locator('#zfJa').click();await b.waitForFunction(()=>MGS.zwei?.fern);await a.waitForFunction(()=>MGS.zwei?.fern);assert.equal(await a.locator('#zfw').isVisible(),false,'Die Einladung ist zu')
 assert.equal(await wer(a),await T('mt.yourturn'));assert.equal(await wer(b),await T('mt.theirturn',{n:'Ada'}));assert.equal(await b.evaluate(()=>flip),true)
 // Schwarz ist nicht dran, und niemand zieht die fremde Farbe
 await klick(b,'d7');await klick(b,'d5');assert.equal(await b.evaluate(()=>MGS.zwei.fern.L.length),0);const ort=p=>p.evaluate(()=>{const r=$('board').getBoundingClientRect();return[Math.round(r.top+scrollY),Math.round(r.width)]}),o=await ort(a)
 await klick(a,'e2');await klick(a,'e4');await a.waitForFunction(()=>MGS.zwei.fern.L.length===1&&!MGS.zwei.fern.offen);await b.waitForFunction(()=>MGS.zwei.fern.L.length===1);assert.equal(await wer(a),await T('mt.theirturn',{n:'Ben'}));assert.equal(await wer(b),await T('mt.yourturn'));assert.deepEqual(await ort(a),o,'Das Brett bleibt stehen')
 await klick(b,'d7');await klick(b,'d5');await a.waitForFunction(()=>MGS.zwei.fern.L.length===2);for(const p of [a,b])assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('button')].filter(e=>e.getClientRects().length&&e.getBoundingClientRect().right>innerWidth+.5).map(e=>e.id||e.textContent)),[],'Kein Knopf ragt hinaus');await bild(a,'spiel');await bild(b,'spiel-schwarz')
 // Mittendrin neu anfangen behält die Seiten, nach dem Ende tauschen sie. Es gilt für beide.
 await a.locator('#prepa').click();await b.waitForFunction(()=>MGS.zwei.fern.run===2&&!MGS.zwei.fern.L.length);assert.equal(await a.evaluate(()=>MGS.zwei.fern.d.my),'w')
 await Promise.all([a,b].map(p=>p.evaluate(()=>{mzEnde('w');draw()})));assert.equal(await wer(b),await T('zz.sieg',{n:'Ada'}));await b.locator('#prepa').click();await a.waitForFunction(()=>MGS.zwei.fern.run===3);assert.deepEqual(await a.evaluate(()=>[MGS.zwei.fern.d.my,flip,MGS.res,MGS.zwei.w,MGS.zwei.b]),['b',true,null,'Ben',ich])
 // Beenden fragt nach und sagt es der anderen Person. Danach steht wieder das Spiel gegen die Figur da.
 assert.equal((await a.locator('#prepb').textContent()).trim(),await T('zz.ende'));await a.locator('#prepb').click();await a.getByRole('button',{name:await T('zz.ende'),exact:true}).last().click();await a.waitForFunction(()=>mode==='mini'&&!MGS.zwei);assert.equal(await a.evaluate(()=>flip),false)
 await b.waitForFunction(()=>MGS.zwei.fern.zu);assert.equal(await wer(b),await T('zf.aus',{n:'Ada'}));assert.equal(await b.locator('#prepb').isVisible(),false);assert.equal((await b.locator('#prepa').textContent()).trim(),await b.evaluate(()=>trRaw('Zurück')));await bild(b,'beendet');await b.locator('#prepa').click();await b.waitForFunction(()=>!MGS.zwei);assert.equal(await b.evaluate(()=>(SO.pairs||[]).length),0)
})
// Kein Netz, ein zweites Gerät und ein Zug, den es nicht gibt
const stoerung=(browser,out)=>paar(browser,{out},'stoerung',async(P,S,bild)=>{
 const [a,b]=P,T=(k,o)=>a.evaluate(([k,o])=>window.eval('T')(k,o),[k,o]),wer=p=>p.locator('#otext .obst').textContent(),auf=(p,u)=>p.evaluate(d=>zfAuf(d),S.sicht(u)),neu=async id=>{S.r={id:S.n++,status:'on',side:'w',line:'mini|'+id+'|4711',moves:[],run:1,rev:1};await auf(a,'ada');await auf(b,'ben')}
 const zieh=(p,u)=>p.evaluate(u=>mgPlay(MGS.g.moves({verbose:true}).find(m=>m.from+m.to===u)),u)
 await neu('bauern');S.aus.ada=true;await zieh(a,'e2e4');await a.waitForFunction(()=>MGS.zwei.fern.aus);assert.equal(await wer(a),await T('zf.netz'));assert.equal(await a.evaluate(()=>mgMyTurn()),false);assert.equal(S.r.moves.length,0)
 S.aus.ada=false;await a.evaluate(()=>void __blick());await a.waitForFunction(()=>!MGS.zwei.fern.offen&&!MGS.zwei.fern.aus);assert.deepEqual(S.r.moves,['e2e4']);assert.equal(await wer(a),await T('mt.theirturn',{n:'Ben'}));await nach(b,1)
 // Ben zieht am zweiten Gerät. Was hier noch offen war, gilt nicht mehr.
 S.r.moves.push('d7d5');S.r.rev++;await zieh(b,'e7e5');await b.waitForFunction(()=>MGS.zwei.fern.L.join(' ')==='e2e4 d7d5'&&!MGS.zwei.fern.offen);await nach(a,2);assert.deepEqual(await stand(a).then(x=>x[1]),await stand(b).then(x=>x[1]))
 // Der Server kennt die Regeln nicht. Das Brett nimmt so einen Zug nicht an, und „Noch einmal“ hilft beiden weiter.
 S.r.moves.push('e1e8');S.r.rev++;await b.evaluate(()=>void __blick());await b.waitForFunction(()=>MGS.zwei.fern.fremd);assert.equal(await wer(b),await T('mz.fremd'));assert.equal(await b.evaluate(()=>mgMyTurn()),false);assert.equal((await stand(b))[5],'e2e4 d7d5');await bild(b,'fremd')
 await b.locator('#prepa').click();await a.waitForFunction(()=>MGS.zwei.fern.run===2);assert.deepEqual(await b.evaluate(()=>[!!MGS.zwei.fern.fremd,MGS.zwei.fern.L.length,MGS.zwei.fern.d.my]),[false,0,'b'])
 // Aussetzen gibt es nur beim Würfeln, und nur, wenn wirklich kein Zug geht
 S.r.moves=['a1a1'];S.r.rev++;await a.evaluate(()=>void __blick());await a.waitForFunction(()=>MGS.zwei.fern.fremd)
 // Unbekanntes Spiel aus einer neueren Fassung: kein Absturz, es lässt sich beenden
 const d={...S.sicht('ada'),line:'mini|neu|5'};assert.equal(await a.evaluate(d=>zfTitel(d)+zfArt(d).fen.slice(0,3),d),await T('gg.t')+'8/8')
 // Karte auf „Heute“: nur wenn man dran ist
 S.r.moves=[];assert.deepEqual(await Promise.all(P.map((p,i)=>p.evaluate(d=>{SO.pairs=[d];return zfCards().length},S.sicht(['ada','ben'][i])))),[1,0])
})
// Am eigenen elektronischen Brett: Der eigene Zug geht hinaus, der fremde wird nachgestellt.
const amBrett=(browser,out)=>paar(browser,{out},'brett',async([a,b],S)=>{
 await brett(a);S.r={id:9,status:'on',side:'w',line:'mini|bauern|4711',moves:[],run:1,rev:1};await a.evaluate(d=>zfAuf(d),S.sicht('ada'));await b.evaluate(d=>zfAuf(d),S.sicht('ben'));await a.waitForFunction(()=>ebSpiel()?.uebung);await a.evaluate(()=>B.stell(MGS.g.fen()));await a.waitForFunction(()=>EB.stand&&EB.da)
 await a.evaluate(()=>{const z=ebSpiel().zuege().find(z=>z.m.from==='e2');B.setz('e2','.');FB.push();setTimeout(()=>B.stell(z.fen),150)});await a.waitForFunction(()=>MGS.zwei.fern.L.length===1&&!MGS.zwei.fern.offen);await nach(b,1)
 await b.evaluate(()=>mgPlay(MGS.g.moves({verbose:true}).find(m=>m.from==='d7')));await b.waitForFunction(()=>MGS.zwei.fern.L.length===2&&!MGS.zwei.fern.offen);await nach(a,2);await a.waitForFunction(()=>B.text()).catch(()=>{throw Error('Das Brett sagt nicht, wie Ben gezogen hat')});assert.equal(S.r.moves.length,2);await a.evaluate(()=>B.stell(MGS.g.fen()));await a.waitForFunction(()=>EB.da&&!B.text());assert.equal(await a.evaluate(()=>mgMyTurn()),true)})
// Ein Brett für beide (#349): Adas Gerät ist verbunden und fragt von selbst. Sagen beide ja, zählen vom Brett beide Farben, bis eine Person es beendet.
const einBrett=(browser,out,width,colorScheme,lang)=>paar(browser,{out,width,colorScheme,lang},'einbrett',async([a,b],S,bild)=>{
 const T=(p,k,o)=>p.evaluate(([k,o])=>window.eval('T')(k,o),[k,o]),karte=p=>p.locator('#otext .gbKarte'),blick=p=>p.evaluate(()=>void __blick()),breit=p=>p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)
 S.r={id:9,status:'on',side:'w',line:'mini|bauern|4711',moves:[],run:1,rev:1};await b.evaluate(d=>zfAuf(d),S.sicht('ben'));await a.evaluate(d=>zfAuf(d),S.sicht('ada'));assert.equal(await karte(a).count(),0,'Ohne Brett fragt niemand')
 await brett(a);await karte(a).locator('[data-gb=brettja]').waitFor();assert.ok((await karte(a).innerText()).includes(await T(a,'zf.b.selbst',{n:'Ben'})));assert.equal(await breit(a),true);await bild(a,'einbrett-selbst')
 const zieh=async(von,n)=>{await a.evaluate(von=>{const z=ebSpiel().zuege().find(z=>z.m.from===von);B.setz(von,'.');FB.push();setTimeout(()=>B.stell(z.fen),150)},von);await a.waitForFunction(n=>MGS.zwei.fern.L.length===n&&!MGS.zwei.fern.offen,n)}
 // Bis Ben zusagt, zählt nur Adas Farbe
 await karte(a).locator('[data-gb=brettja]').click();await blick(b);await karte(b).locator('[data-gb=brettja]').waitFor();assert.ok((await karte(b).innerText()).includes(await T(b,'zf.b.frage',{n:'Ada'})));assert.equal(await breit(b),true);await bild(b,'einbrett-frage');assert.equal(await a.evaluate(()=>gbMeldet()),false)
 await karte(b).locator('[data-gb=brettja]').click();await b.waitForFunction(()=>gbDa());await blick(a);await a.waitForFunction(()=>gbMeldet());assert.deepEqual(S.r.tisch,[2,1]);assert.ok((await karte(a).innerText()).includes(await T(a,'zf.b.ich')));assert.ok((await karte(b).innerText()).includes(await T(b,'zf.b.da',{n:'Ada'})));assert.equal(await a.locator('#spKreise [data-kr=tisch]').getAttribute('aria-pressed'),'true')
 await a.waitForFunction(()=>ebSpiel()?.uebung);await a.evaluate(()=>B.stell(MGS.g.fen()));await a.waitForFunction(()=>EB.stand&&EB.da)
 await zieh('e2',1);await zieh('d7',2);await zieh('c2',3);assert.deepEqual(S.post.filter(x=>x[2].endsWith('/move')).map(x=>x[0]),['ada','ada','ada']);await nach(b,3);assert.deepEqual(await stand(b),await stand(a));assert.equal(await karte(b).count(),0,'Der Satz geht mit dem ersten Zug');await bild(b,'einbrett-dabei')
 // Ben kann weiter am eigenen Gerät ziehen und es jederzeit beenden. Danach zählt vom Brett wieder nur Adas Farbe.
 await b.evaluate(()=>mgPlay(MGS.g.moves({verbose:true}).find(m=>m.from==='h7')));await b.waitForFunction(()=>MGS.zwei.fern.L.length===4&&!MGS.zwei.fern.offen);await nach(a,4)
 await b.evaluate(()=>gbSetze(0));await b.waitForFunction(()=>!gbDa());await blick(a);await a.waitForFunction(()=>!gbDa());await a.evaluate(()=>B.stell(MGS.g.fen()));await a.waitForFunction(()=>EB.da);await zieh('a2',5);assert.equal(await a.evaluate(()=>mgMyTurn()),false);assert.equal(await a.evaluate(()=>gbSelbst()),false,'Nach dem Ende fragt niemand wieder von selbst')})
// Anfangen kann auch das Gerät ohne Brett: Ben tippt auf „Brett über Ada verbinden“, bei Ada führt das Ja gleich zum Verbinden. Geht das Brett weg und kommt wieder, weiß es Bens Gerät.
const vonDrueben=(browser,out,width,colorScheme,lang)=>paar(browser,{out,width,colorScheme,lang},'drueben',async([a,b],S,bild)=>{
 const T=(p,k,o)=>p.evaluate(([k,o])=>window.eval('T')(k,o),[k,o]),karte=p=>p.locator('#otext .gbKarte'),blick=p=>p.evaluate(()=>void __blick()),breit=p=>p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)
 await b.evaluate(()=>{BG.unfaehig=true});S.r={id:9,status:'on',side:'w',line:'mini|bauern|4711',moves:[],run:1,rev:1};await b.evaluate(d=>zfAuf(d),S.sicht('ben'));await a.evaluate(d=>zfAuf(d),S.sicht('ada'))
 await b.locator('#spKreise [data-krmehr]').click();await b.locator('#krMenue [data-km]',{hasText:await T(b,'zf.b.ueber',{n:'Ada'})}).waitFor();assert.equal(await breit(b),true);await bild(b,'drueben-menue');await b.locator('#krMenue [data-km]',{hasText:await T(b,'zf.b.ueber',{n:'Ada'})}).click()
 await b.waitForFunction(()=>gbStand()[0]===1);assert.ok((await karte(b).innerText()).includes(await T(b,'zf.b.gleich',{n:'Ada'})));await blick(a);await karte(a).locator('[data-gb=brettja]').waitFor();assert.ok((await karte(a).innerText()).includes(await T(a,'zf.b.bitte',{n:'Ben'})));assert.equal((await karte(a).locator('[data-gb=brettja]').innerText()).trim(),await T(a,'bg.on'),'Ada verbindet nur noch, sie stimmt nicht zu');assert.equal(await breit(a),true);await bild(a,'drueben-bitte')
 await karte(a).locator('[data-gb=brettja]').click();await a.waitForFunction(()=>BG.zustand==='an'&&gbMeldet());assert.deepEqual(S.r.tisch,[2,1]);await blick(b);await b.waitForFunction(()=>gbDa());assert.ok((await karte(b).innerText()).includes(await T(b,'zf.b.da',{n:'Ada'})));await bild(b,'drueben-dabei')
 await a.evaluate(()=>BG.trennen());await a.waitForFunction(()=>gbStand()[0]===1);assert.deepEqual(S.r.tisch,[1,1]);await blick(b);await b.waitForFunction(()=>gbOhne());assert.ok((await karte(b).innerText()).includes(await T(b,'zf.b.ohne')));assert.equal(await a.evaluate(()=>gbMeldet()),false)
 await a.locator('#spKreise [data-krmehr]').click();await a.locator('#krMenue [data-km]',{hasText:await T(a,'bg.on')}).first().click();await a.waitForFunction(()=>gbMeldet());assert.deepEqual(S.r.tisch,[2,1],'Wieder verbunden, niemand muss noch einmal zustimmen')
 // Adas Brett ist schon verbunden: Bens Wunsch genügt, bei Ada steht keine Frage.
 await b.evaluate(()=>gbSetze(0));await b.waitForFunction(()=>!gbStand().some(Boolean));await blick(a);await a.waitForFunction(()=>!gbStand().some(Boolean));await a.evaluate(()=>{window.__ja=0;new MutationObserver(()=>{if(document.querySelector('[data-gb=brettja]'))__ja++}).observe(document.body,{childList:true,subtree:true})});await b.evaluate(()=>gbSetze(1));await blick(a);await a.waitForFunction(()=>gbMeldet());assert.deepEqual([S.r.tisch,await a.evaluate(()=>__ja)],[[2,1],0]);await blick(b);await b.waitForFunction(()=>gbDa());await bild(a,'drueben-gleich')})
