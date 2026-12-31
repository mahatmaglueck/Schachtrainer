/* Modus Brett in den Minispielen (73h-modi.js, #306): Spielt das elektronische Brett mit, ist das Gerät nur das Gespräch. Gegen eine Figur, zu zweit und an
   zwei Geräten. Wo nur der Bildschirm Mauern, Ziele oder das Spielfeld zeigt, bleibt das Brett zu sehen. */
const assert=require('node:assert/strict'),path=require('node:path')
const {seed}=require('./browser-fixture.cjs'),{fake}=require('./brettgeraet-browser.cjs'),{oeffne}=require('./menueband-browser.cjs'),{brett}=require('./brettuebung-browser.cjs')
const SCHIRM=['mauer','platz','tausch','suche','reise','frieden','wache']
module.exports=async function minibrett(browser,out){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2,dorf3:3,dorf4:4,bru1:5,bru2:6},pro:true,stgV:1,stg:99,elo:1050,eloN:14}})
 await Promise.all([...[0,1,2].map(k=>alle(browser,out,k)),...[[390,844,'light','de'],[320,640,'light','ru'],[1280,800,'dark','de']].map(r=>weg(browser,out,...r)),zwei(browser,out)])
 console.log('PASS: Modus Brett in 17 Minispielen, gegen eine Figur, zu zweit und an zwei Geräten. Die sieben mit Mauern, Zielen oder Spielfeld bleiben auf dem Bildschirm')
}
async function seite(browser,o,name,f){
 const {width=390,height=844,theme='light',lang='de',out}=o,p=await browser.newPage({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE'}),errors=[]
 p.setDefaultTimeout(9000);p.on('pageerror',e=>errors.push(e.stack||e.message))
 const H={T:(k,o)=>p.evaluate(([k,o])=>window.eval('T')(k,o),[k,o]),bild:async n=>{if(out)await p.screenshot({path:path.join(out,`minibrett-${n}-${lang}-${width}.jpg`),quality:86})},art:a=>p.waitForFunction(a=>($('moG').dataset.art||'')===a,a).catch(async()=>{throw Error(`statt ${a||'Brett'}: ${await p.evaluate(()=>[$('moG').dataset.art,EB.text,EB.da,MGS.id])}`)}),gross:()=>p.locator('#moG .moT').innerText(),
  auf:async(id,z)=>{await p.evaluate(([id,z])=>{for(let i=0;i<64;i++)FB.set(i,0);FB.push();mgStart(id);if(z)mzStart('Mila')},[id,z]);await p.waitForFunction(()=>ebSpiel()?.uebung);await p.evaluate(()=>B.stell(MGS.g.fen()));await p.waitForFunction(()=>EB.stand&&EB.da)},
  zieh:()=>p.evaluate(()=>{const z=ebSpiel().zuege()[0];window.__n=MGS.mine;B.setz(z.m.from,'.');FB.push();setTimeout(()=>B.stell(z.fen),150);return z.m.from}),
  // Alles im Bild, nichts liegt auf den Knöpfen
  passt:was=>p.evaluate(()=>{const o=[],V=innerWidth,G=$('moG').getBoundingClientRect(),K=$('spKreise').getBoundingClientRect();if(document.documentElement.scrollWidth>V+1)o.push('zu breit');for(const e of $('moG').querySelectorAll('p,button,b,small,.mgdice')){const r=e.getBoundingClientRect();if(r.left<-1||r.right>V+1)o.push('ragt hinaus: '+e.textContent)}if(G.bottom>K.top+1&&G.right>K.left+1)o.push('liegt auf den Knöpfen');if(/[{}]|undefined|NaN/.test($('moG').innerText))o.push($('moG').innerText);return o}).then(o=>assert.deepEqual(o,[],was))}
 try{await p.addInitScript(fake);await oeffne(p,'minispiel',lang);await f(p,H);assert.deepEqual(errors,[])}
 catch(e){if(out)await p.screenshot({path:path.join(out,`minibrett-fehler-${name}.jpg`)}).catch(()=>{});e.message=name+': '+e.message+' '+errors.join('\n');throw e}finally{await p.close()}
}
// Jedes Minispiel: Gespräch oder Bildschirm, und nur wo es das Gespräch gibt, steht „Brett zeigen“ unter „Mehr“
const alle=(browser,out,k)=>seite(browser,{out,width:[390,1280,768][k]},'alle'+k,async(p,H)=>{
 const ids=await p.evaluate(()=>Object.keys(MG));assert.equal(ids.length,24)
 // Ohne elektronisches Brett bleibt alles auf dem Bildschirm
 assert.deepEqual(await p.evaluate(()=>[moArt(),moDa()]),['','']);await brett(p)
 for(const [i,id] of ids.entries()){if(i%3!==k)continue;await H.auf(id);const g=!SCHIRM.includes(id)
  assert.equal(await p.evaluate(()=>($('moG').dataset.art||'')),'',id+': erst das Brett')
  if(g)await H.art('g');else{await p.waitForTimeout(2700);await H.art('')}
  assert.equal(await p.evaluate(()=>getComputedStyle($('board')).visibility),g?'hidden':'visible',id);assert.equal(await p.locator('#krVorn [data-kr=brettsicht]').count(),+g,id)
  if(!g)continue
  // Sein Satz steht groß, dazu wer dran ist und der Stand
  assert.equal(await H.gross(),await p.evaluate(()=>$('otext').querySelector('.cobub .cotx>p').textContent.replace(/\s+/g,' ').trim()),id);const [text,dran,stand]=await p.evaluate(()=>[$('moG').textContent,$('otext').querySelector('.obst')?.textContent||'',$('otext').querySelector('.naScore')?.textContent||'']);assert.ok(text.includes(dran)&&text.includes(stand),id+': '+text);await H.passt(id)
 }})
const weg=(browser,out,width,height,theme,lang)=>seite(browser,{out,width,height,theme,lang},'weg-'+width,async(p,H)=>{
 await brett(p);await H.auf('bauern');const kn=()=>p.evaluate(()=>Math.round($('spKreise').getBoundingClientRect().top+scrollY)),o=await kn();await H.art('g');await H.passt('Beginn');await H.bild('beginn');if(lang==='de')assert.equal(await kn(),o,'Die Knöpfe bleiben stehen')
 // Der eigene Zug zählt, der Zug der anderen Figur ist zu lesen, bis er nachgestellt ist
 await H.zieh();await p.waitForFunction(()=>MGS.mine===__n+1);await p.waitForFunction(()=>MGS.g.turn()==='w'&&!MGS.busy&&EB.text);await H.art('g');assert.ok((await p.locator('#moG').innerText()).includes(await p.evaluate(()=>EB.text)));await H.passt('Antwort');await H.bild('antwort');await p.evaluate(()=>B.stell(MGS.g.fen()));await p.waitForFunction(()=>EB.da&&!EB.text)
 // „Brett zeigen“ holt das Brett zurück, noch ein Tipp führt wieder ins Gespräch
 const mehr=async()=>{await p.locator('#spKreise [data-krmehr]').click();const z=p.locator('#krMenue [data-km]',{hasText:await H.T('mo.brett')});await z.waitFor();return z};let z=await mehr();assert.equal(await z.getAttribute('aria-checked'),'false');await z.click();await H.art('');await p.waitForTimeout(100);z=await mehr();assert.equal(await z.getAttribute('aria-checked'),'true');await z.click();await H.art('g')
 // Steht eine Figur falsch, kommt das Brett von selbst, bis alles stimmt
 await p.evaluate(()=>{B.setz('a5','Q');FB.push()});await p.waitForFunction(()=>EB.fehl);await H.art('');await p.evaluate(()=>{B.stell(MGS.g.fen())});await H.art('g')
 // Seine Frage steht im Gespräch, die Antwort auch
 await p.evaluate(()=>{const L=mgMoves(MGS.id,MGS.g);MO.f={...mpWahl('ziel',T('mp.q.ziel',{n:mgChar().n}),mpWeg(L[0]),[mpWeg(L[1])],'nein'),k:mpKey(),fertig(){}};moMalen()});assert.equal(await p.locator('#moG .moB button').count(),2);await H.passt('Frage');await H.bild('frage');await p.locator('#moG .moB button').first().click();assert.equal(await p.locator('#moG .moB').count(),0);await H.art('g')
 // Am Ende steht wieder das Brett da, mit dem Ergebnis
 await p.evaluate(()=>{mgEnd('w');draw()});await H.art('');assert.equal(await p.evaluate(()=>getComputedStyle($('board')).visibility),'visible')
 // Würfelschach: Geworfen wird am Gerät, die Figur steht im Gespräch
 await H.auf('wuerfel');await H.art('g');assert.equal(await p.locator('#moG .mgdie').count(),0);await p.evaluate(()=>{window.__r=Math.random;Math.random=()=>.5/6});await p.locator('#prepa').click();await p.evaluate(()=>{Math.random=__r});await p.locator('#moG .mgdie').waitFor();await H.passt('Wurf');await H.bild('wurf');await H.zieh();await p.waitForFunction(()=>MGS.mine===1)
 // Getrennt ist das Brett wieder auf dem Bildschirm
 await p.evaluate(()=>BG.trennen());await H.art('');assert.equal(await p.locator('#krVorn [data-kr=brettsicht]').count(),0)
})
// Zu zweit am Brett: Im Gespräch steht, wer dran ist, und der Trainer bleibt bei der Regel. An zwei Geräten endet es, wenn die andere Person geht.
const zwei=(browser,out)=>seite(browser,{out},'zwei',async(p,H)=>{
 await brett(p);await H.auf('meins',true);await H.art('g');const co=await H.gross(),wer=n=>H.T('mt.theirturn',{n});assert.ok((await p.locator('#moG').innerText()).includes(await wer(await p.evaluate(()=>hjName()))));await H.passt('zu zweit');await H.bild('zwei')
 await H.zieh();await p.waitForFunction(()=>MGS.g.turn()==='b');await H.art('g');assert.ok((await p.locator('#moG').innerText()).includes(await wer('Mila')));assert.equal(await H.gross(),co);await p.waitForFunction(()=>EB.da&&!EB.text);await H.zieh();await p.waitForFunction(()=>MGS.g.turn()==='w'&&MGS.g.history().length===2)
 await p.evaluate(()=>{const d={id:7,status:'on',own:true,with:{uid:'ben',name:'Ben'},my:'w',line:'mini|bauern|5',half:0,stage:'free',moves:[],turn:true,note:{f:{},t:[]},run:1,rev:1,since:1,updated:1},a0=api;api=async(u,o)=>u.startsWith('/api/pairs/7')?d:a0(u,o);zfAuf(d)});await p.waitForFunction(()=>ebSpiel()?.id==='mini-'+MGS.rid);await p.evaluate(()=>B.stell(MGS.g.fen()));await H.art('g');assert.ok((await p.locator('#moG').innerText()).includes(await H.T('mt.yourturn')));await H.bild('fern')
 // Die Frage nach dem gemeinsamen Brett steht samt Antworten im Gespräch, sonst käme man hier nicht an sie heran.
 assert.ok((await p.locator('#moG').innerText()).includes(await H.T('zf.b.selbst',{n:'Ben'})));await H.passt('Frage');await p.locator('#moG [data-gb=brettnein]').click();assert.equal(await p.locator('#moG [data-gb]').count(),0);assert.ok((await p.locator('#moG').innerText()).includes(await H.T('mt.yourturn')))
 await p.evaluate(()=>mzZu(MGS.zwei.fern));await H.art('');assert.ok((await p.locator('#otext').innerText()).includes(await H.T('zf.aus',{n:'Ben'})))
})
