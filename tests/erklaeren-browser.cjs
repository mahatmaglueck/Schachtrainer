/* Erst erklären, dann üben: Beim ersten Mal steht über der Aufgabe, was das Thema bedeutet, bis eine Karte allein gelungen ist.
   Die Züge der Figuren sagt Lotte in der ersten Partie, je Figur ein Satz und nur einmal. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
module.exports=async function erklaeren(browser,out){
 const runs=[[320,568,'light','de'],[390,844,'dark','ru'],[1280,800,'light','ja']].filter(r=>!process.env.NUR||r[0]===+process.env.NUR)
 seed({state:{lm:{},endg:{}},hero:HELD})
 const pages=await Promise.all(runs.map(r=>open(browser,...r)))
 // Jede Seite übernimmt ein Drittel der 48 Themen, dazu prüft jede die Regeln und Lotte.
 await Promise.all(pages.map((p,i)=>one(p,out,i,pages.length,...runs[i])))
 console.log('PASS: Jedes Thema wird vor der ersten Aufgabe erklärt, Lotte erklärt die Züge in der Partie')
}
const HELD={xp:0,done:{},pro:1,stgV:1,stg:0,from:'new'}
async function open(browser,width,height,theme,lang){
 const p=await browser.newPage({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE'});p.errors=[];p.setDefaultTimeout(10000);p.on('pageerror',e=>p.errors.push(e.stack||e.message))
 await p.addInitScript(([l,h])=>{for(const [k,v] of Object.entries({lang:l,view:'heute',fx:'aus',hero:h}))localStorage.setItem('ot-'+k,v)},[lang,JSON.stringify(HELD)])
 await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(lang==='de'?'':'?lang='+lang));await p.locator('#tdLos').waitFor();return p
}
const ready=p=>p.waitForFunction(()=>TC.state==='try'&&!TC.busy&&!!TC.p?.lp)
const lies=p=>p.evaluate(()=>{const e=document.querySelector('#otext [data-auf]');if(!e)return null;const r=e.getBoundingClientRect(),t=e.closest('p'),b=t.closest('.cotx,.obtx')
 return{t:e.textContent,ganz:t.scrollHeight<=t.clientHeight+2&&r.height>0,breit:document.documentElement.scrollWidth<=innerWidth+1,still:e.hasAttribute('data-still'),auf:b.querySelector('.comore')?.getAttribute('aria-expanded')}})
const solve=p=>p.evaluate(async()=>{for(let n=0;TC.state==='try'&&n<400;n++){if(!TC.busy){const u=TC.sol[TC.step];tacTap(u.slice(0,2));tacTap(u.slice(2,4));document.querySelector('#lessonPromotion [data-promote='+(u[4]||'q')+']')?.click()}await new Promise(r=>setTimeout(r,15))}return TC.state})
async function one(p,out,nr,von,width,height,theme,lang){
 const at=lang+' '+width
 try{
  // Alle Texte da, kurz und je Thema ein eigener
  const all=await p.evaluate(()=>LP_SKILLS.map((k,i)=>[k.id,lpMeaning(i+1)]))
  assert.equal(all.length,48);for(const [id,t] of all){assert.ok(t.trim()&&!/^(lern|motif)\./.test(t),at+' '+id);assert.ok(t.length<=180,at+' '+id+' '+t.length)}
  // Nur Springergabel und andere Gabeln teilen sich einen Satz, das Motiv ist dasselbe.
  assert.equal(new Set(all.map(x=>x[1])).size,47,at)
  for(let id=1+nr;id<=48;id+=von){
   await p.evaluate(id=>lpFree(id),id);await ready(p);const x=await lies(p),free=await p.evaluate(()=>!!TC.p.lp.free)
   assert.ok(x,at+' ohne Erklärung: '+all[id-1][0]+(free?' (frei)':''));assert.equal(x.t,all[id-1][1]);assert.ok(x.ganz&&x.breit&&x.still,at+' '+all[id-1][0]+' '+JSON.stringify(x));assert.notEqual(x.auf,'false')
  }
  if(out)await p.screenshot({path:path.join(out,`erklaeren-${width}-${theme}.jpg`),quality:84})
  // Einklappen geht und bleibt
  await p.evaluate(()=>lpFree(1));await ready(p);const more=p.locator('#otext .comore')
  if(await more.count()){await more.click();assert.equal(await more.getAttribute('aria-expanded'),'false');await p.evaluate(()=>draw());assert.equal(await more.getAttribute('aria-expanded'),'false');await more.click();assert.equal(await more.getAttribute('aria-expanded'),'true')}
  // Nach einem falschen Figurenzug steht die Erklärung noch da
  await p.evaluate(()=>{const m=TC.g.moves({verbose:true}).find(m=>m.from+m.to!==TC.sol[TC.step].slice(0,4)&&m.piece!=='k')||TC.g.moves({verbose:true}).find(m=>m.from+m.to!==TC.sol[TC.step].slice(0,4));tacTap(m.from);tacTap(m.to)});assert.ok(await lies(p),at+' nach Fehler')
  // Allein gelöst: Danach steht nur noch die Aufgabe da. Fünf misslungene Karten holen den Satz zurück.
  assert.deepEqual(await p.evaluate(()=>{const s=lpLoad(),q=x=>{s.skills[9]=x;lpStore(s);return lpNew(9)},alt=s.skills[9],f=ok=>({ok,d:hjToday()})
   const r=[q(undefined),q({attempts:[f(false)]}),q({attempts:[f(false),f(true)]}),q({attempts:[f(false),f(false)],recent:[1]}),q({placed:true})];s.skills[9]=alt;if(!alt)delete s.skills[9];lpStore(s);return r}),[true,true,false,false,false],at)
  await p.evaluate(()=>{const s=lpLoad();s.skills[2]={...(s.skills[2]||{}),attempts:[{ok:true,d:hjToday()}]};lpStore(s);lpFree(2)});await ready(p);assert.equal(await lies(p),null,at+' schon gekonnt')
  // Nach der Lösung steht statt einer allgemeinen Frage, worum es ging
  const ziel=await p.evaluate(()=>LP_SKILLS.findIndex((k,i)=>!lpIntroduction(i+1)&&k.id.startsWith('piece.'))+1);await p.evaluate(id=>lpFree(id),ziel);await ready(p);assert.equal(await solve(p),'solved');assert.ok((await p.locator('#otext').innerText()).replace(/\s+/g,' ').includes(all[ziel-1][1]),at+' nach der Lösung')
  // In der Probe bleibt alles ohne Hilfe
  await p.evaluate(()=>{const s=lpLoad();s.probe=null;lpStore(s);lpProbeGo()});await ready(p);assert.equal(await p.evaluate(()=>TC.p.lp.probe===true),true);assert.equal(await lies(p),null,at+' Probe')
  await lotte(p,at,out&&path.join(out,`lotte-${width}-${theme}.jpg`))
  assert.deepEqual(p.errors,[],at)
 }finally{await p.close()}
}
async function lotte(p,at,bild){
 const start=(id='lotte')=>p.evaluate(id=>{ls.set('ot-spsave','');goTab('spielen');spStart(spOpp(id),'w','off')},id)
 const nimm=(q)=>p.evaluate(q=>{SP.say='';sel=null;playTap(q);return[SP.say,document.querySelector('#otext').innerText]},q)
 await start();const text=await p.evaluate(()=>Object.fromEntries([...'pnbrqk'].map(t=>[t,T('lotte.'+t)])))
 for(const [t,q] of Object.entries({p:'e2',n:'g1',b:'f1',r:'a1',q:'d1',k:'e1'})){
  const [say,seen]=await nimm(q);assert.equal(say,text[t],at+' Lotte '+t);assert.ok(say.length<=70,at+' kurz '+say);assert.ok(seen.replace(/\s+/g,' ').includes(say));if(t==='n'&&bild)await p.screenshot({path:bild,quality:84})
  assert.equal((await nimm(q))[0],'',at+' nur einmal '+t)
 }
 // Nur Lotte, nur für Neulinge: nicht bei Ben, nicht nach gelöster Probe, nicht mit Wertung, nicht für Leute von Lichess.
 const neu=()=>p.evaluate(()=>ls.set('ot-lotte',''))
 await neu();await start('ben');assert.equal((await nimm('e2'))[0],'',at+' Ben')
 await start();for(const f of ["lpLoad().probe={right:2,finished:hjToday()}","HJ.s.from='lichess'","HJ.s.elo=1200;HJ.s.eloN=9"]){
  assert.equal(await p.evaluate(f=>{const probe=lpLoad().probe,{from,elo,eloN}=HJ.s;const g=lpLoad;if(f.startsWith('lpLoad'))lpLoad=()=>({...g(),probe:{right:2}});else Function('HJ',f)(HJ);SP.say='';sel=null;playTap('e2');const s=SP.say;lpLoad=g;Object.assign(HJ.s,{from,elo,eloN});return s},f),'',at+' '+f)}
 assert.equal((await nimm('e2'))[0],text.p,at+' wieder da')
}
