/* Klassenrunde (#252): Vier Bretter, drei Wechsel. Zwei Paare üben an eigenen Geräten, zwei Bretter an einem gemeinsamen, eines davon mit elektronischem Brett.
   Der Server ist nachgebaut. Dass der echte jedem Brett jede Eröffnung nur einmal gibt und wer was darf, prüft tests/rounds.php. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs'),{antworte}=require('./modi-browser.cjs'),{fake}=require('./brettgeraet-browser.cjs'),{verbinde,setz}=require('./gleichesbrett-browser.cjs')
const NAME={jana:'Jana Muster',ada:'Ada',ben:'Ben',cem:'Cem',dora:'Dora',emil:'Emil',fine:'Fine',gero:'Gero'}
const neuerServer=()=>{const Z={r:null,posts:[],id:0,left:600,kaputt:false},pairs=new Map(),person=u=>u?{uid:u,name:NAME[u]}:null
 const auf=(i,t)=>Z.r.openings[(i+t)%Z.r.openings.length],lege=()=>Z.r.boards.forEach((b,i)=>{if(b.one)return;const[line,half]=auf(i,Z.r.turn),x=pairs.get(b.pair),white=Z.r.turn%2?b.b:b.a;if(x?.status==='on')Object.assign(x,{line,half,white,stage:'see',moves:[],run:x.run+1,rev:x.rev+1});else{b.pair=++Z.id+100;pairs.set(b.pair,{id:b.pair,a:b.a,b:b.b,white,line,half,stage:'see',moves:[],status:'on',run:1,rev:1})}})
 const lehrer=()=>{const{boards,openings,...r}=Z.r;return{...r,left:Z.left,boards:boards.map((b,i)=>({a:person(b.a),b:person(b.b),one:b.one,line:auf(i,r.turn)[0],next:r.turn+1<r.turns?auf(i,r.turn+1)[0]:''}))}}
 const mein=u=>{const i=Z.r?Z.r.boards.findIndex(b=>b.a===u||b.b===u):-1;if(i<0)return[];const b=Z.r.boards[i],[line,half]=auf(i,Z.r.turn),w=b.a===u?b.b:b.a;return[{id:Z.r.id,from:person('jana'),board:i+1,turn:Z.r.turn,turns:Z.r.turns,left:Z.left,line,half,my:(b.a===u)===(Z.r.turn%2===0)?'w':'b',one:b.one,pair:b.pair||0,with:person(w)}]}
 const paar=(x,u)=>{const my=x.white===u?'w':'b',n=x.moves.length;return{id:x.id,status:x.status,own:x.a===u,with:person(x.a===u?x.b:x.a),my,line:x.line,half:x.half,stage:x.stage,moves:[...x.moves],turn:x.status==='on'&&(n%2?'b':'w')===my&&n<x.half,note:{f:{},t:[]},coach:['',''],table:[0,0],told:[{n:0,w:''},{n:0,w:''}],help:['wenig','wenig'],run:x.run,rev:x.rev,since:1,updated:x.rev}}
 const zu=()=>{for(const b of Z.r.boards)if(b.pair){const x=pairs.get(b.pair);x.status='end';x.rev++}Z.r=null},vor=()=>{if(Z.r.turn+1<Z.r.turns){Z.r.turn++;Z.left=600;lege()}else zu()}
 return Object.assign(Z,{pairs,zu,vor,async route(p,u){await p.route(/\/api\/(groups|tasks|live|cups|pairs|matches$)/,async r=>{if(r.request().url().endsWith('/api/groups/sheets'))return r.fulfill({json:{sheets:[]}});const q=r.request(),w=new URL(q.url()).pathname.replace(/^.*\/api/,''),m=q.method(),b=q.postDataJSON()||{},ok=json=>r.fulfill({json}),nein=s=>r.fulfill({status:s,json:{detail:'x'}}),x=pairs.get(+w.split('/')[2])
  if(m!=='GET')Z.posts.push([u,m,w,b]);if(Z.kaputt&&m!=='GET')return nein(500)
  if(w==='/groups/weak')return ok({groups:[]});if(w==='/cups')return ok({cups:[]});if(w==='/matches')return ok([])
  if(w==='/groups')return ok({groups:[{id:'ag',name:'Schach-AG',more:false,members:Object.keys(NAME).map(person),tasks:[],talks:[],live:null,round:Z.r?lehrer():null}]})
  if(w==='/groups/rounds'&&m==='POST'){Z.r={id:++Z.id,group:b.group,turn:0,turns:b.turns,minutes:b.minutes,openings:b.openings,boards:b.boards.map(x=>({...x,pair:0}))};Z.left=600;lege();return ok(lehrer())}
  if(w.startsWith('/groups/rounds/')){if(!Z.r||+w.split('/')[3]!==Z.r.id)return nein(404);if(m==='DELETE'){zu();return ok({ok:true})}if(w.endsWith('/next')&&b.turn===Z.r.turn)vor();return ok(lehrer())}
  if(w==='/tasks')return ok({tasks:[],talks:[],cups:[],live:[],teachers:u==='jana'?[]:[{uid:'jana',name:NAME.jana,group:'Schach-AG'}],rounds:mein(u),pairs:[...pairs.values()].filter(x=>x.status==='on'&&[x.a,x.b].includes(u)).map(x=>paar(x,u))})
  if(w==='/live')return ok({live:[],rounds:mein(u)})
  if(!x||![x.a,x.b].includes(u))return nein(404);if(m==='GET')return ok(paar(x,u))
  if(w.endsWith('/note'))return ok({ok:true});if(w.endsWith('/move')){if(b.run!==x.run||b.n!==x.moves.length)return nein(409);x.moves.push(b.move);x.rev++;return ok(paar(x,u))}
  if(w.endsWith('/next')){if(b.rev!==x.rev)return nein(409);Object.assign(x,{stage:b.stage,moves:[],run:x.run+1,rev:x.rev+1});return ok(paar(x,u))}
  if(m==='DELETE'){x.status='end';x.rev++;return ok({ok:true})}return nein(404)})}})}
module.exports=async function klassenrunde(browser,out){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2,dorf3:3},pro:1,stgV:1,stg:99}})
 await Promise.all([[390,844,'light','de'],[1280,900,'dark','de'],[320,640,'light','ru']].map(r=>one(browser,out,...r)))
 console.log('PASS: Klassenrunde mit vier Brettern und drei Wechseln, an eigenen und gemeinsamen Geräten, drei Breiten')
}
async function one(browser,out,width,height,theme,lang){
 const S=neuerServer(),P=[],errors=[],at=' bei '+lang+' '+width
 const auf=async uid=>{const c=await browser.newContext({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE'}),p=await c.newPage();P.push(p);p.setDefaultTimeout(12000);p.on('pageerror',e=>errors.push(uid+' '+(e.stack||e.message)));await S.route(p,uid)
  await p.route(/\/api\/hero$/,async r=>{const a=await r.fetch(),j=await a.json();return r.fulfill({response:a,json:{...j,me:{id:uid,name:NAME[uid]}}})})
  await p.addInitScript(fake);await p.addInitScript(([l,uid,name])=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus','coach-on':'1'}))if(localStorage.getItem('ot-'+k)==null)localStorage.setItem('ot-'+k,v);let c;Object.defineProperty(window,'__NC',{get:()=>c,set:v=>{c={...v,teach:uid==='jana',uid,name}},configurable:true})},[lang,uid,NAME[uid]])
  await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(lang==='de'?'':'?lang='+lang));await p.waitForFunction(()=>HJ.synced&&MEHR.da&&TDL.da);return p}
 const T=(p,k,o)=>p.evaluate(([k,o])=>T(k,o),[k,o]),bild=async(p,n)=>{if(out)await p.screenshot({path:path.join(out,`klassenrunde-${n}-${lang}-${width}-${theme}.jpg`),quality:88})},
  ganz=async(p,was)=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),was+' passt in die Breite'+at),
  gross=async(p,sel)=>assert.deepEqual(await p.evaluate(s=>[...document.querySelectorAll(s+' :is(button,input,select)')].filter(b=>b.checkVisibility()&&b.getBoundingClientRect().height<43.5).map(b=>b.outerHTML.slice(0,120)),sel),[],'Alles ist groß genug zum Tippen'+at),
  am=p=>p.evaluate(()=>[mode,ZZ.lern?.k,ZZ.lern?.st,zzZahl(),ZZ.ich]),da=(p,k)=>p.waitForFunction(k=>mode==='duo'&&ZZ.lern?.k===k,k),
  feld=async(p,f)=>{const r=await p.evaluate(f=>{const o=document.querySelector('#board cg-board').getBoundingClientRect(),x='abcdefgh'.indexOf(f[0]),y=+f[1]-1;return[o.left+(flip?7.5-x:x+.5)*o.width/8,o.top+(flip?y+.5:7.5-y)*o.height/8]},f);await p.mouse.click(...r)},zieh=async(p,u)=>{await antworte(p);await feld(p,u.slice(0,2));await feld(p,u.slice(2,4))}
 try{
  const [jana,ada,ben,cem,emil]=await Promise.all(['jana','ada','ben','cem','emil'].map(auf))
  // 1 · Jana setzt zusammen. Sie selbst ist nicht dabei. Aus sieben Leuten werden drei Paare, eine Person übt mit einem Gast.
  await jana.evaluate(()=>{klMischen=L=>[...L];return goTab('trainer')});await jana.locator('#prDozent').click();const kachel=jana.locator('[data-dzkl]');await kachel.waitFor();assert.deepEqual([await kachel.locator('.tdtx b').innerText(),await kachel.locator('.tdtx small').innerText()],[await T(jana,'kl.t'),await T(jana,'kl.sub')]);await kachel.click()
  const karten=jana.locator('#klB>li'),leute=i=>karten.nth(i).locator('.klZwei>*').evaluateAll(L=>L.map(x=>(x.querySelector(':scope>span:last-child')||x).textContent.trim()));await karten.first().waitFor();assert.equal(await karten.count(),4);assert.equal(await jana.locator('[data-klda]').count(),7);assert.deepEqual(await leute(0),['Ada','Ben']);assert.equal(await karten.nth(3).locator('.klGast').innerText(),await T(jana,'zz.gast'))
  // Fehlt jemand, rücken die anderen nach. Zwei nacheinander angetippt tauschen den Platz.
  await jana.locator('[data-klda=ben]').click();assert.deepEqual([await leute(0),await karten.count()],[['Ada','Cem'],4],'drei Paare und eine Eröffnung für später');assert.equal(await karten.nth(3).locator('b').first().innerText(),await T(jana,'kl.dazu'));await jana.locator('[data-klda=ben]').click()
  await jana.locator('[data-kltausch=ben]').click();assert.equal(await jana.locator('[data-kltausch=ben]').getAttribute('aria-pressed'),'true');await jana.locator('[data-kltausch=cem]').click();assert.deepEqual(await leute(0),['Ada','Cem']);await jana.locator('[data-kltausch=ben]').click();await jana.locator('[data-kltausch=cem]').click();assert.deepEqual([await leute(0),await leute(1)],[['Ada','Ben'],['Cem','Dora']])
  // Vier verschiedene Eröffnungen. Wer eine nimmt, die schon woanders liegt, tauscht sie.
  const wahl=()=>jana.locator('[data-kllinie]').evaluateAll(L=>L.map(x=>x.value)),vorher=await wahl();assert.equal(new Set(vorher).size,4);await jana.locator('[data-kllinie="0"]').selectOption(vorher[1]);assert.deepEqual(await wahl(),[vorher[1],vorher[0],vorher[2],vorher[3]]);await jana.locator('[data-kllinie="0"]').selectOption(vorher[0])
  await jana.locator('[data-kloft="5"]').click();assert.equal((await wahl()).length,6);await jana.locator('[data-kloft="3"]').click();assert.equal(await jana.locator('#klSumme').innerText(),await T(jana,'kl.summe',{n:40}))
  // Cem und Dora sitzen an einem Gerät
  await jana.locator('[data-kleins=cem]').click();await gross(jana,'#klnw');await ganz(jana,'Zusammensetzen');await bild(jana,'neu')
  S.kaputt=true;await jana.locator('#klLos').click();await jana.waitForFunction(()=>$('klM').textContent===T('rn.fail')&&!$('klLos').disabled);S.kaputt=false;await jana.locator('#klLos').click();await jana.locator('#klJetzt').waitFor()
  const post=S.posts.at(-1);assert.deepEqual(post.slice(0,3),['jana','POST','/groups/rounds']);assert.deepEqual(post[3].boards,[{a:'ada',b:'ben',one:false},{a:'cem',b:'dora',one:true},{a:'emil',b:'fine',one:false},{a:'gero',b:'',one:true}]);assert.deepEqual([post[3].turns,post[3].minutes,post[3].openings.map(o=>o[0])],[4,10,vorher]);for(const [,h] of post[3].openings)assert.ok(h>=2&&h<=12)
  const O=vorher,titel=(p,k)=>p.evaluate(k=>klTitel(k),k),bretter=()=>jana.locator('#klL .klWas>b').allInnerTexts(),sieht=async t=>{await jana.waitForFunction(t=>$('klStand')?.textContent===T('kl.stand',{n:t+1,m:4}),t);assert.deepEqual(await bretter(),await Promise.all([0,1,2,3].map(i=>jana.evaluate(k=>klName(k),O[(i+t)%4]))),'Jana sieht, wo was dran ist'+at)}
  await sieht(0);assert.match(await jana.locator('#klZeit').innerText(),/^(10:00|9:5\d)$/);assert.ok(!/Fehl|Tipp/.test(await jana.locator('#klw').innerText()));await gross(jana,'#klw');await ganz(jana,'Während der Runde');await bild(jana,'laeuft')
  // 2 · Bei allen steht es oben auf „Heute“, nur einmal. Ein Tipp, und sie sitzen am Brett.
  const platz=async(p,i,n)=>{await p.evaluate(()=>dzLoad().then(tdListPaint));const k=p.locator('[data-row^="kl-"]');await k.waitFor();assert.equal(await p.locator('[data-row]').first().getAttribute('data-row'),'kl-1','ganz oben');assert.equal(await p.locator('[data-row^="pair-"]').count(),0);assert.ok((await k.innerText()).includes(await T(p,'kl.dein',{n:i+1})));await p.evaluate(()=>TDL.items.get('kl-1').go());await da(p,O[i]);assert.deepEqual((await am(p)).slice(2),['see',0,n])}
  await ada.evaluate(()=>dzLoad().then(tdListPaint));await ada.locator('[data-row^="kl-"]').waitFor();await bild(ada,'heute')
  await platz(ada,0,'w');await platz(ben,0,'b');await platz(cem,1,'w');await platz(emil,2,'w')
  assert.ok((await ada.locator('#olabel').textContent()).endsWith(await T(ada,'kl.rest',{n:10})));assert.deepEqual([await ada.evaluate(()=>!!ZZ.fern),await cem.evaluate(()=>[!!ZZ.fern,ZZ.n])],[true,[false,'Dora']]);await ganz(ada,'Am Brett');await bild(ada,'brett')
  // Ada zieht am eigenen Gerät, bei Ben kommt es an. Cem und Dora ziehen am selben.
  const U=await ada.evaluate(()=>ZZ.lern.l.uci.slice(0,2));await zieh(ada,U[0]);await ben.evaluate(()=>zfTakt(0));await ben.waitForFunction(()=>zzZahl()===1);const V=await cem.evaluate(()=>ZZ.lern.l.uci.slice(0,2));await zieh(cem,V[0]);await zieh(cem,V[1]);await cem.waitForFunction(()=>zzZahl()===2)
  // Emil und Fine sitzen am elektronischen Brett, verbunden ist Emils Gerät.
  await verbinde(emil);const E=await emil.evaluate(()=>ZZ.lern.l.uci[0]);await emil.evaluate(()=>B.stellung(ZZ.g.fen()));await setz(emil,E);await emil.waitForFunction(()=>zzZahl()===1)
  // 3 · Drei Wechsel. Der erste kommt von Jana, die anderen von der Uhr. Bei allen öffnet sich die nächste Eröffnung von selbst, mit getauschter Farbe.
  const gehabt=[0,1,2].map(i=>[O[i]]),alle=[[ada,0],[ben,0],[cem,1],[emil,2]]
  for(const t of [1,2,3]){
   if(t===1)await jana.locator('#klJetzt').click();else{S.vor()}
   await Promise.all(alle.map(async([p,i])=>{await p.evaluate(()=>glHolen());if(await p.evaluate(()=>!!ZZ.fern))await p.evaluate(()=>zfTakt(0));await da(p,O[(i+t)%4])}));for(const [p,i] of alle){const k=(await am(p))[1];if(p!==ben){assert.ok(!gehabt[i].includes(k),'jede Eröffnung nur einmal je Brett'+at);gehabt[i].push(k)}}
   assert.deepEqual([(await am(ada)).slice(2),(await am(ben)).slice(2),(await am(cem)).slice(2)],[['see',0,t%2?'b':'w'],['see',0,t%2?'w':'b'],['see',0,t%2?'b':'w']]);for(const p of [ada,cem])assert.ok((await p.locator('#otext').innerText()).replace(/\s+/g,' ').includes((await T(p,'kl.wechsel',{o:await titel(p,O[((p===ada?0:1)+t)%4])})).replace(/\s+/g,' ')),'Der Trainer sagt den Wechsel an'+at)
   // Auch am elektronischen Brett: aufstellen, ziehen, weiter.
   if(t===2){await emil.evaluate(()=>B.stellung(new Chess().fen()));const e=await emil.evaluate(()=>[ZZ.lern.l.uci[0],ZZ.ich]);assert.equal(e[1],'w');await setz(emil,e[0]);await emil.waitForFunction(()=>zzZahl()===1)}
   await sieht(t);if(t===1){await bild(ada,'wechsel');await bild(cem,'wechsel-ein-geraet')}
  }
  for(const g of gehabt)assert.equal(new Set(g).size,4);assert.equal(await jana.locator('#klJetzt').count(),0,'nach dem letzten Wechsel gibt es nur noch „Beenden“')
  // Wer etwas anderes macht, wird nicht gestört
  await emil.evaluate(()=>goTab('heute'));
  // 4 · Jana beendet. Am eigenen Gerät ist die Übung zu Ende, am gemeinsamen darf man sie noch fertig spielen.
  await jana.locator('#klEnde').click();await jana.waitForFunction(()=>document.querySelector('[data-dzkl] small')?.textContent===T('kl.sub'));assert.equal(await jana.evaluate(()=>document.activeElement.dataset.dzkl),'0');assert.equal(S.r,null)
  await Promise.all([ada,cem].map(p=>p.evaluate(()=>glHolen())));await ada.evaluate(()=>zfTakt(0));for(const p of [ada,cem])await p.waitForFunction(()=>$('otext').querySelector('.zzSagt')?.textContent===T('gl.over'));const W=await cem.evaluate(()=>ZZ.lern.l.uci[0]);await zieh(cem,W);await cem.waitForFunction(()=>zzZahl()===1);await bild(ada,'vorbei')
  await emil.evaluate(()=>glHolen());await emil.waitForFunction(()=>!document.querySelector('[data-row^="kl-"]'));assert.equal(await emil.evaluate(()=>mode==='duo'),false)
  // 5 · Hat jemand anderes die Runde beendet, sagt es die Seite, und es geht mit einer neuen weiter.
  await jana.locator('[data-dzkl]').click();await jana.locator('#klLos').click();await jana.locator('#klJetzt').waitFor();S.zu();await jana.waitForFunction(()=>$('klStand')?.textContent===T('gl.over'));await jana.locator('#klNoch').click();await jana.locator('#klLos').waitFor()
  // Im Profil steht, was der Dozent davon sieht.
  assert.ok((await ada.evaluate(()=>dzSiehtText({name:'Jana Muster',group:'AG'}))).includes(await ada.evaluate(()=>esc(T('dz.yes.round')))))
  assert.deepEqual(errors,[],at)
 }catch(e){e.message+=at;if(out)for(const p of P)await p.screenshot({path:path.join(out,`klassenrunde-rot-${P.indexOf(p)}-${lang}-${width}.png`)}).catch(()=>{});throw e}finally{await Promise.all(P.map(p=>p.context().close()))}
}
