/* Gemeinsam lösen: Der Dozent zeigt, vier Lernende ziehen, er löst auf. Wer was darf und dass keine Namen hinausgehen, prüft der Server (tests/aufgaben.php). */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
// Schäfermatt, davor zieht Schwarz Sf6. Die zweite endet mit einer Umwandlung und beginnt mit Schwarz am Zug.
const P1={id:'aa1',fen:'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3',moves:'g8f6 h5f7',rating:900,themes:'mateIn1'},P2={id:'aa2',fen:'8/8/8/8/8/2k5/2p4K/8 w - - 0 1',moves:'h2g2 c2c1q g2f3',rating:900,themes:'promotion'}
const neuerServer=()=>{const Z={live:null,posts:[],kaputt:false,rate:0},zuege=new Map();let id=0
 const viele=()=>{const c={};for(const u of zuege.values())c[u]=(c[u]||0)+1;return Object.entries(c).sort((a,b)=>b[1]-a[1])},sicht=()=>{const{line,...r}=Z.live;return r.shown?{...r,line,moves:viele()}:r},dozent=()=>({...sicht(),group:'ag',n:zuege.size}),lern=uid=>Z.live?[{...sicht(),mine:zuege.get(uid)||'',from:{uid:'jana',name:'Jana Muster'}}]:[]
 return Object.assign(Z,{zuege,async route(p,uid){await p.route(/\/api\/(groups|tasks|live|tactics\/next)/,async r=>{if(r.request().url().endsWith('/api/groups/sheets'))return r.fulfill({json:{sheets:[]}});const q=r.request(),u=new URL(q.url()),w=u.pathname,m=q.method(),b=q.postDataJSON()||{},ok=json=>r.fulfill({json}),weg=()=>r.fulfill({status:404,json:{detail:'weg'}}),da=Z.live&&w.split('/').includes(String(Z.live.id))
  if(m!=='GET')Z.posts.push([uid,m,w,b]);if(Z.kaputt&&m!=='GET')return r.fulfill({status:500,json:{detail:'x'}})
  if(w==='/api/tactics/next')return u.searchParams.get('theme')==='promotion'?ok(P2):u.searchParams.get('theme')==='pin'?weg():ok(P1)
  if(w==='/api/groups/weak')return ok({groups:[]})
  if(w==='/api/groups')return ok({groups:[{id:'ag',name:'Schach-AG',more:false,members:['ada','ben','cem','dora','jana'].map(u=>({uid:u,name:u==='jana'?'Jana Muster':u[0].toUpperCase()+u.slice(1)})),tasks:[],talks:[{id:5,game:7,white:'Ada Muster',black:'Otto',event:'',date:'',result:'',side:'w',moves:'e2e4 e7e5 d1h5 b8c6 f1c4 g8f6',notes:[[6,'Hier!']],by:{uid:'ada',name:'Ada'}}],live:Z.live?dozent():null}]})
  if(w==='/api/groups/live'&&m==='POST'){zuege.clear();Z.live={id:++id,fen:b.fen,last:b.last,line:b.line,shown:false};return ok(dozent())}
  if(w.startsWith('/api/groups/live/')){if(!da)return weg();if(m==='DELETE'){Z.live=null;return ok({ok:true})}if(w.endsWith('/show'))Z.live.shown=true;return ok(dozent())}
  if(w==='/api/tasks')return ok({tasks:[],talks:[],teachers:uid==='jana'?[]:[{uid:'jana',name:'Jana Muster',group:'Schach-AG'}],live:lern(uid)})
  if(w==='/api/live')return ok({live:lern(uid)})
  if(w.startsWith('/api/live/')){if(!da||Z.live.shown)return weg();zuege.set(uid,b.move);return ok({ok:true})}
  return weg()})}})}
module.exports=async function gemeinsam(browser,out){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2},pro:true,stgV:1,stg:99,elo:1000,eloN:12}})
 await Promise.all([[390,844,'light','de'],[320,700,'dark','ru'],[1280,720,'light','de']].map(async([width,height,theme,lang])=>{
  const S=neuerServer(),L=[],errors=[],at=` ${lang} ${width}`
  // Jedes Gerät für sich, sonst räumt das zweite Konto den Speicher des ersten leer
  const auf=async uid=>{const x=await browser.newContext({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce'}),p=await x.newPage(),name=uid==='jana'?'Jana Muster':uid;L.push(p);p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(uid+' '+(e.stack||e.message)));await S.route(p,uid)
   await p.route(/\/api\/hero$/,async r=>{const a=await r.fetch(),j=await a.json();return r.fulfill({response:a,json:{...j,me:{id:uid,name}}})})
   await p.addInitScript(([l,uid,name])=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus',sound:'0'}))localStorage.setItem('ot-'+k,v);let c;Object.defineProperty(window,'__NC',{get:()=>c,set:v=>{c={...v,teach:uid==='jana',uid,name}},configurable:true});
    // Vollbild hieße hier ein anderes Fenstermaß. Gemerkt wird nur, dass es verlangt und verlassen wurde.
    window.voll=[];Element.prototype.requestFullscreen=function(){voll.push('an');Object.defineProperty(document,'fullscreenElement',{value:this,configurable:true});return Promise.resolve()};document.exitFullscreen=()=>{voll.push('aus');Object.defineProperty(document,'fullscreenElement',{value:null,configurable:true});return Promise.resolve()}},[lang,uid,name])
   await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(lang==='de'?'':'?lang='+lang));await p.waitForFunction(()=>MEHR.da&&HJ.synced&&TDL.da);await p.evaluate(()=>{askTrainer=async()=>{};GL_ALLE.dozent=GL_ALLE.zug=400});return p}
  const T=(p,k,o)=>p.evaluate(([k,o])=>T(k,o),[k,o]),shot=async(p,n)=>{if(!out)return;await p.evaluate(()=>document.activeElement?.blur?.());await p.waitForTimeout(250);await p.screenshot({path:path.join(out,`gemeinsam-${n}-${lang}-${width}.png`)})}
  const gut=async(p,sel)=>{assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,'Querrollen'+at);for(const b of await p.locator(sel+' button:visible:not(:disabled):not([data-dzfat])').all())assert.ok((await b.boundingBox()).height>=43.5,'Knopf hoch genug: '+await b.innerText()+at)}
  // Tippt auf ein Feld des Bretts, wie mit dem Finger.
  const feld=async(p,f)=>{const b=await p.locator('#glZb cg-board').boundingBox(),flip=await p.evaluate(()=>$('glZb').__cgFlip),s=f.charCodeAt(0)-97,z=8-f[1];await p.mouse.click(b.x+((flip?7-s:s)+.5)*b.width/8,b.y+((flip?7-z:z)+.5)*b.height/8)},zieh=async(p,a,b)=>{await feld(p,a);await p.waitForFunction(a=>$('glZb').__cgCfg.selected===a,a);await feld(p,b)}
  const balken=p=>p.locator('.glL li').evaluateAll(L=>L.map(l=>[l.querySelector('b').textContent.replace(/^[^a-h\d]/,''),+l.querySelector('span:last-of-type').textContent,l.className==='ok',l.querySelector('small')?.textContent||'']))
  try{
   const [jana,ada,ben]=await Promise.all(['jana','ada','ben'].map(auf))
   // 1 · Jana wählt eine Stellung. Die Lösung steht erst da, wenn sie sie aufklappt.
   await jana.evaluate(()=>goTab('trainer'));await jana.locator('#prDozent').click();const kachel=jana.locator('[data-dzgl]');await kachel.waitFor();assert.deepEqual([await kachel.locator('.tdtx b').innerText(),await kachel.locator('.tdtx small').innerText()],[await T(jana,'gl.t'),await T(jana,'gl.sub')]);await gut(jana,'#dozw');await shot(jana,'dozent');await kachel.click()
   await jana.waitForFunction(()=>!$('glZeig').disabled);assert.equal(await jana.locator('#glSol').isVisible(),false,'die Lösung bleibt zu');assert.ok(!(await jana.locator('#glnw').innerText()).includes('f7'));await gut(jana,'#glnw');await shot(jana,'waehlen')
   await jana.locator('[data-glthema="pin"]').click();await jana.waitForFunction(()=>$('glMsg').textContent===T('gl.none')&&$('glZeig').disabled);assert.equal(await jana.locator('#glAuf').isVisible(),false);await jana.locator('[data-glthema="fork"]').click();await jana.waitForFunction(()=>!$('glZeig').disabled)
   await jana.locator('#glAuf').click();assert.match(await jana.locator('#glSol').inputValue(),/xf7#$/);await jana.locator('#glSol').fill('e4e6');assert.equal(await jana.locator('#glMsg').innerText(),await T(jana,'dz.sol.bad'));assert.equal(await jana.locator('#glZeig').isDisabled(),true);await jana.locator('#glSol').fill('h5f7')
   S.kaputt=true;await jana.locator('#glZeig').click();await jana.waitForFunction(()=>$('glMsg').textContent===T('rn.fail')&&!$('glZeig').disabled);S.kaputt=false;await jana.locator('#glZeig').click();await jana.locator('#glShow').waitFor()
   assert.deepEqual(S.posts.at(-1),['jana','POST','/api/groups/live',{group:'ag',fen:'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4',last:'g8f6',line:'h5f7'}]);assert.deepEqual(await jana.evaluate(()=>voll),['an'])
   const zahl=n=>jana.waitForFunction(n=>document.querySelector('.glZahl')?.textContent===n+' '+T(n===1?'gl.of1':'gl.of',{m:4}),n);await zahl(0);assert.equal(await jana.locator('#glR h3').innerText(),await T(jana,'gl.w'))
   // Am Beamer ist nichts anderes zu sehen, und das Brett ist so groß wie es geht.
   assert.deepEqual(await jana.evaluate(()=>[[5,5],[innerWidth-5,innerHeight-5],[innerWidth/2,innerHeight-5]].map(([a,b])=>!!document.elementFromPoint(a,b).closest('#glbw'))),[true,true,true]);if(width>800)assert.ok(await jana.evaluate(()=>$('glBb').getBoundingClientRect().height>innerHeight*.85),'großes Brett');await gut(jana,'#glbw')
   // 2 · Ada merkt es auf „Heute“ von selbst, ganz oben. Ihr Zug kommt an und lässt sich ändern.
   await ada.evaluate(()=>glHolen());const karte=ada.locator('[data-row="gl-jana"]');await karte.waitFor();assert.equal(await ada.locator('[data-row]').first().getAttribute('data-row'),'gl-jana','ganz oben');assert.ok((await karte.innerText()).includes(await T(ada,'gl.now',{n:'Jana'})));await shot(ada,'heute')
   const hin=p=>p.evaluate(()=>glHolen().then(()=>TDL.items.get('gl-jana').go()));await hin(ada);await ada.locator('#glS .dzfSagt').waitFor();assert.equal(await ada.locator('#glS p').innerText(),await T(ada,'gl.ask.w'));await gut(ada,'#glzw');await shot(ada,'frage')
   const sagt=(p,k,o)=>p.waitForFunction(([k,o])=>document.querySelector('#glS .dzfSagt p')?.textContent===T(k,o&&{m:glSan(o[0],o[1])}),[k,o]),F1=S.live.fen
   S.kaputt=true;await zieh(ada,'c4','f7');await ada.waitForFunction(()=>$('glZm').textContent===T('rn.fail'));await sagt(ada,'gl.ask.w');S.kaputt=false;await zieh(ada,'c4','f7');await sagt(ada,'gl.sent',[F1,'c4f7']);await zahl(1);assert.equal(await ada.evaluate(()=>$('glZb').__cgFen.split('/')[1]),'pppp1Bpp','der eigene Zug steht am Brett');await feld(ada,'d2');assert.equal(await ada.evaluate(()=>$('glZb').__cgCfg.selected||null),null,'gezogen ist gezogen')
   await ada.locator('#glAnd').click();await sagt(ada,'gl.ask.w');await zieh(ada,'h5','f7');await sagt(ada,'gl.sent',[F1,'h5f7']);await shot(ada,'angekommen');assert.equal(S.zuege.size,1,'es bleibt ein Zug')
   await hin(ben);await zieh(ben,'c4','f7');await sagt(ben,'gl.sent',[F1,'c4f7']);S.zuege.set('cem','h5f7');await zahl(3);await shot(jana,'beamer')
   // Zurück beendet nichts. Die Kachel führt wieder hin.
   await jana.locator('#glbw .pgBack').click();await jana.waitForFunction(()=>document.querySelector('[data-dzgl] small')?.textContent===T('gl.on'));assert.deepEqual(await jana.evaluate(()=>voll),['an','aus']);await jana.locator('[data-dzgl]').click();await zahl(3)
   // 3 · Auflösen: am Beamer und bei allen die Verteilung ohne Namen, der eigene Zug nur bei einem selbst.
   await jana.locator('#glShow').click();await jana.locator('#glNext').waitFor();assert.equal(await jana.locator('#glR h3').innerText(),await jana.evaluate(f=>T('gl.mate',{m:glSan(f,'h5f7')}),F1));assert.deepEqual(await balken(jana),[['xf7#',2,true,''],['xf7+',1,false,'']]);assert.equal(await jana.locator('.glB .ov line').count(),1);assert.ok(!/Ada|Ben|Cem|Dora/.test(await jana.locator('#glbw').innerText()));await gut(jana,'#glbw');await shot(jana,'aufgeloest')
   const mein=await T(ada,'gl.mine'),los=await T(ada,'dz.sol');await Promise.all([ada,ben].map(p=>p.locator('.glL').waitFor()));assert.deepEqual(await balken(ada),[['xf7#',2,true,los+' · '+mein],['xf7+',1,false,'']]);assert.deepEqual(await balken(ben),[['xf7#',2,true,los],['xf7+',1,false,mein]]);assert.equal(await ben.locator('.glB .ov line').count(),1,'Ben sieht, was besser war');assert.equal(await ada.locator('.glB .ov line').count(),0);await gut(ben,'#glzw');await shot(ada,'loesung');await shot(ben,'loesung-ben')
   assert.ok((await jana.locator('.glL .ok i').boundingBox()).width>(await jana.locator('.glL li:not(.ok) i').boundingBox()).width*1.8,'die Balken zeigen das Verhältnis')
   // 4 · Nächste Stellung: Wer noch da ist, bekommt sie von selbst. Hier zieht Schwarz und wandelt um.
   await jana.locator('#glNext').click();assert.deepEqual(await jana.evaluate(()=>voll),['an','aus','an'],'zwischen zwei Stellungen bleibt es groß');await jana.locator('[data-glthema="+"]').click();await jana.locator('[data-glthema="promotion"]').click();await jana.waitForFunction(()=>!$('glZeig').disabled&&$('glSol').value);await jana.locator('#glZeig').click();await zahl(0)
   await sagt(ben,'gl.ask.b');assert.equal(await ben.evaluate(()=>$('glZb').__cgFlip),true,'Schwarz sitzt unten');await zieh(ben,'c2','c1');await ben.locator('#glZb [data-promote="r"]').click();await ben.waitForFunction(()=>$('glAnd'));assert.equal(S.zuege.get('ben'),'c2c1r');await zahl(1)
   // Ada hat noch keinen Zug, wenn aufgelöst wird. Ein Zug, der sich damit überschneidet, zählt nicht mehr.
   await sagt(ada,'gl.ask.b');await feld(ada,'c3');await ada.waitForFunction(()=>$('glZb').__cgCfg.selected==='c3');S.live.shown=true;await feld(ada,'c4');await ada.locator('.glL').waitFor();assert.deepEqual((await balken(ada)).map(z=>z.slice(1)),[[1,false,''],[0,true,los]]);assert.equal(S.zuege.has('ada'),false);await jana.locator('#glEnd').waitFor()
   // 5 · Beenden räumt bei allen auf.
   await jana.locator('#glEnd').click();await jana.waitForFunction(()=>document.querySelector('[data-dzgl] small')?.textContent===T('gl.sub'));assert.equal(await jana.evaluate(()=>document.activeElement.dataset.dzgl),'0','der Fokus steht wieder auf der Kachel');assert.equal(S.live,null);assert.deepEqual((await jana.evaluate(()=>voll)).at(-1),'aus');await sagt(ada,'gl.over');await ada.locator('#glzw .pgBack').click();await ada.waitForFunction(()=>!document.querySelector('[data-row^="gl-"]'))
   // 6 · Aus einer gezeigten Partie: die Stelle der Anmerkung, dazu ein Vorschlag. Und eine eigene Stellung.
   await jana.locator('[data-dzgl]').click();await jana.evaluate(()=>{evalPos=async f=>({cp:0,mate:/2n2n2/.test(f)?1:null,pv:/2n2n2/.test(f)?['h5f7','e8f7']:['g1g2']})});await jana.locator('[data-glart="game"]').click();await jana.waitForFunction(()=>!$('glZeig').disabled);assert.match(await jana.locator('#glSol').inputValue(),/xf7#$/);await gut(jana,'#glnw');await shot(jana,'partie')
   await jana.locator('[data-glart="pos"]').click();assert.equal(await jana.locator('#glZeig').isDisabled(),true);await jana.locator('#glFen').fill('kaputt');assert.equal(await jana.locator('#glMsg').innerText(),await T(jana,'dz.fen.bad'));await jana.locator('#glFen').fill('7k/8/8/8/8/8/8/K5R1 w - - 0 1');await jana.waitForFunction(()=>!$('glZeig').disabled);await jana.locator('#glZeig').click();await zahl(0);assert.equal(S.posts.at(-1)[3].line,'g1g2');assert.equal(S.posts.at(-1)[3].last,'')
   // Hat jemand anderes die Runde beendet, sagt es die Seite.
   S.live=null;await jana.waitForFunction(()=>document.querySelector('#glR h3').textContent===T('gl.over'));await jana.locator('#glNext').click();await jana.locator('#glFen').waitFor()
   assert.deepEqual(errors,[],at)
  }catch(e){e.message+=at;if(out)for(const p of L)await p.screenshot({path:path.join(out,`gemeinsam-rot-${L.indexOf(p)}-${lang}-${width}.png`)}).catch(()=>{});throw e}finally{await Promise.all(L.map(p=>p.context().close()))}
 }))
 console.log('PASS: Gemeinsam lösen vom Zeigen bis zum Beenden, drei Breiten')
}
