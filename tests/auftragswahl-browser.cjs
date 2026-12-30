/* Der Geheimauftrag trifft meist, was die antwortende Person üben sollte (#300). Der Grund steht nirgends, und wer abweicht, bekommt nur
   eine Zahl. Dass der echte Server so zieht und nichts verrät, prüft tests/pairs.php. */
const assert=require('node:assert/strict')
const {server,seed}=require('./browser-fixture.cjs'),{neuerServer,NAME}=require('./zuzweitfern-browser.cjs')
const LINIE='e4|Italienisch (Giuoco Piano)'
module.exports=async function auftragswahl(browser){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2,dorf3:3},pro:1,stgV:1,stg:99}})
 const S=neuerServer(),errors=[],C=[],rufe=[]
 const auf=async uid=>{const c=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce',locale:'de-DE'}),p=await c.newPage();C.push(c);p.setDefaultTimeout(9000);p.on('pageerror',e=>errors.push(uid+' '+(e.stack||e.message)));await S.route(p,uid)
  p.on('request',r=>{if(/\/api\/pairs/.test(r.url())&&r.method()==='POST')rufe.push([uid,r.url().split('/').pop(),r.postDataJSON()])})
  await p.route(/\/api\/hero$/,async r=>{const a=await r.fetch(),j=await a.json();return r.fulfill({response:a,json:{...j,me:{id:uid,name:NAME[uid]}}})})
  await p.addInitScript(([uid,name])=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:'de',view:'heute',fx:'aus','coach-on':'1'}))localStorage.setItem('ot-'+k,v);let c;Object.defineProperty(window,'__NC',{get:()=>c,set:v=>{c={...v,uid,name}}})},[uid,NAME[uid]])
  await p.goto('http://127.0.0.1:'+server.address().port+'/frame');await p.waitForFunction(()=>HJ.synced&&MEHR.da&&TDL.da);return p}
 // Welche Aufträge zu einer Ursache passen, sagt der Grund in der Liste
 const GRUND={wert:/^x$/,plan:/^(entw|mitte|oo|att)$/}
 try{
  const [ada,ben]=await Promise.all(['ada','ben'].map(auf)),fehlt=(p,c)=>p.evaluate(c=>{ixBedarf=()=>c&&{art:'da',c,n:3}},c)
  // 1 · Die Losnummern treffen genau die passenden Aufträge, sehen aus wie andere und sind bei jeder Eröffnung gültig
  for(const c of ['wert','plan']){await fehlt(ada,c)
   const x=await ada.evaluate(()=>{const r=[];for(const k of Object.keys(AUFTRAEGE)){const l=zlLinie(k),L={l,halb:l.uci.length},w=gaWunsch(L);for(const c of ['w','b'])for(const s of w[c]){const G=gaWahl(L,c,s);r.push([s,G.wer===c,G.warum.split(' ')[0],w[c].length])}}return r})
   assert.ok(x.length>60,c+': '+x.length);for(const [s,farbe,grund,n] of x)assert.ok(Number.isInteger(s)&&s>=1&&s<=9999&&farbe&&GRUND[c].test(grund)&&n<=6,c+' '+[s,farbe,grund,n]);assert.ok(new Set(x.map(y=>y[0])).size>x.length/2,'Keine auffälligen Zahlen')}
  for(const c of [null,'zeit']){await fehlt(ada,c);assert.deepEqual(await ada.evaluate(k=>gaWunsch({l:zlLinie(k),halb:10}),LINIE),{w:[],b:[]},'Fehlt nichts Bestimmtes, wünscht sich niemand etwas')}
  // Was schon beantwortet ist, kommt nicht gleich wieder
  await fehlt(ada,'wert');assert.ok(await ada.evaluate(k=>{const L={l:zlLinie(k),halb:zlLinie(k).uci.length},P=gaPasst(L,'b'),x=gaFarbe(L,'b')[P[0]];GA_DA.add(gaKenn(L,x));const ok=!gaPasst(L,'b').includes(P[0]);GA_DA.clear();return ok},LINIE))
  // 2 · An einem Gerät: Weicht der Gast ab, passt es meist, aber nicht immer. Weichst du ab, ist es ein gewöhnliches Los.
  const z=await ada.evaluate(k=>{const alt=gaSeite,r={gast:[0,0],ich:[0,0],text:''};gaSeite=()=>{};for(let i=0;i<120;i++){zlStart('Mila','w',{k,z:10,st:'secret',hilfe:zlHilfeLesen()});const G=ZZ.lern.ga,x=G.warum.split(' ')[0]==='x';r[G.wer==='w'?'ich':'gast'][x?0:1]++}gaSeite=alt;gaSeite();return r},LINIE)
  const quote=([a,b])=>a/(a+b);assert.ok(quote(z.gast)>.55&&z.gast[1]>0&&quote(z.gast)>quote(z.ich)+.15,JSON.stringify(z))
  // Nichts auf der Seite nennt den Grund, auch nicht nach dem Aufdecken
  const nichts=async p=>{const t=await p.locator('body').innerText();for(const w of await p.evaluate(()=>UW.flatMap(c=>[T('uw.'+c),T('ut.'+c)])))assert.ok(!t.includes(w),'„'+w+'“ steht auf der Seite')}
  await nichts(ada);await ada.locator('#gaZ').click();await nichts(ada);await ada.locator('#gaw [data-x]').click();await ada.evaluate(()=>spSelEnter())
  // 3 · An zwei Geräten: Das Gerät meldet beim Hineingehen nur Zahlen, einmal, und die andere Person bekommt davon nichts
  await fehlt(ada,'wert');S.los=['ben',1];S.x={id:7,owner:'ada',other:'ben',side:'w',line:LINIE,half:10,stage:'recall',status:'on',moves:[],notes:{ada:{h:'wenig',c:'erna'},ben:{h:'wenig',c:'erna'}},run:1,rev:1};rufe.length=0
  for(const [p,u] of [[ada,'ada'],[ben,'ben']]){await p.evaluate(d=>zfAuf(d),S.sicht(u));await p.waitForFunction(()=>mode==='duo'&&ZZ.fern&&!ZZ.fern.notiz&&!ZZ.fern.laeuft)}
  const w=S.x.notes.ada.w;assert.ok(w.b.length>0&&w.b.every(Number.isInteger),JSON.stringify(S.x.notes));assert.deepEqual(rufe.filter(r=>r[0]==='ada'&&r[1]==='note').length,1);assert.equal(rufe.filter(r=>r[0]==='ben'&&r[1]==='note'&&(r[2].note.w.w.length||r[2].note.w.b.length)).length,0)
  assert.ok(!JSON.stringify(rufe).includes('wert'),'Der Grund verlässt das Gerät nicht');for(const u of ['ada','ben'])assert.ok(!('w' in S.sicht(u).note),'Die Wünsche gehen an niemanden zurück')
  // Eine Einladung oder Zusage gleich zum Geheimauftrag nimmt die Wünsche mit
  rufe.length=0;await ada.evaluate(k=>zfLaden({to:{uid:'ben'},k,z:5,st:'secret'},'w'),LINIE);await fehlt(ben,'plan');await ben.evaluate(d=>zfSeite(d),S.sicht('ben'));await ben.locator('#zfJa').click();await ben.waitForFunction(()=>ZZ.fern&&ZZ.lern?.st==='secret')
  for(const [u,p] of [['ada','pairs'],['ben','me']]){const r=rufe.find(r=>r[0]===u&&r[1]===p);assert.ok(r&&r[2].wish.w.length+r[2].wish.b.length>0,u+' '+JSON.stringify(r))}
  for(const p of [ada,ben])await nichts(p)
  assert.deepEqual(errors,[]);console.log('PASS: Der Geheimauftrag trifft meist, was die andere Person üben sollte, und niemand erfährt den Grund')
 }catch(e){throw Object.assign(e,{message:e.message+' '+errors.join('\n')})}finally{await Promise.all(C.map(c=>c.close()))}
}
