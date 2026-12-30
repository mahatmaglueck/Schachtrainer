/* Taktik: Nach der Aufgabe hat jeder Trainer sein eigenes Schlusswort, passend dazu, wie es lief. Die Erklärung bleibt, sichtbar sind höchstens drei Zeilen. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
module.exports=async function schlusswort(browser,out){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2,dorf3:3,dorf4:4},pro:true,stgV:1,stg:99,elo:1134,eloN:30}})
 const alle=new Map()
 await Promise.all([['erna','de',390],['gustav','de',320],['theo','ru',390],['fridolin','de',390],['irina','ja',1280]].map(async([trainer,lang,width])=>{
  const p=await browser.newPage({viewport:{width,height:844},reducedMotion:'reduce'}),errors=[],at=' bei '+trainer+' '+lang
  p.setDefaultTimeout(12000);p.on('pageerror',e=>errors.push(e.stack||e.message))
  await p.route('**/api/tactics/result',r=>r.fulfill({json:{rating:990,delta:-10}}))
  await p.addInitScript(([l,c])=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,coach:c,'coach-on':'1'}))localStorage.setItem('ot-'+k,v)},[lang,trainer])
  const los=()=>p.evaluate(()=>soPlay({id:null,fen:'4k3/8/8/8/8/2n5/8/R3K2R b KQ - 0 1',moves:'c3e4 e1g1',rating:900,themes:'fork short',themes_de:[],review:1})).then(()=>p.waitForFunction(()=>TC.state==='try'&&!TC.busy))
  const zug=(a,b)=>p.evaluate(([a,b])=>{tacTap(a);tacTap(b)},[a,b])
  const faelle={glatt:()=>zug('e1','g1'),miss:async()=>{await zug('a1','a2');await p.waitForFunction(()=>TC.help&&!TC.busy);await zug('e1','g1')},
   tipp:async()=>{await p.evaluate(()=>tacA());await zug('e1','g1')},zu:async()=>{for(let i=0;i<12&&!await p.evaluate(()=>TC.done);i++){await p.evaluate(()=>tacA());await p.waitForTimeout(40)}}}
  try{
   await p.goto('http://127.0.0.1:'+server.address().port+'/frame');await p.waitForFunction(()=>MEHR.da&&HJ.synced);assert.equal(await p.evaluate(()=>coach().id),trainer)
   for(const [k,tu] of Object.entries(faelle)){
    await p.evaluate(()=>{goTab('heute');TC.p=null});await los();await tu();await p.waitForFunction(()=>TC.done&&!TC.busy)
    // Für glatte Lösungen und nach einem Fehlversuch gibt es zwei Fassungen, die Stellung wählt eine davon.
    const wort=await p.evaluate(([c,k])=>tnWahl('fin.'+c+'.'+k,TC.startFen),[trainer,k]);assert.ok(await p.evaluate(([c,k,w])=>['','.2'].some(x=>T('fin.'+c+'.'+k+x)===w),[trainer,k,wort]),wort+at);await p.waitForFunction(w=>document.querySelector('#otext').textContent.includes(w),wort)
    if(lang==='de'){assert.ok(!alle.has(wort),wort+at);alle.set(wort,trainer)}
    if(trainer==='fridolin')assert.doesNotMatch(wort,/\b(du|dir|dich|dein)/i)
    await p.waitForTimeout(80)
    const s=await p.evaluate(()=>{coClamp();const t=document.querySelector('#otext'),L=[...t.querySelectorAll('.cotx>p')].filter(x=>x.getClientRects().length),z=parseFloat(getComputedStyle(L[0]).lineHeight)||parseFloat(getComputedStyle(L[0]).fontSize)*1.4
     return{zeilen:Math.round(L.reduce((n,x)=>n+x.getBoundingClientRect().height,0)/z),motif:t.textContent.includes(T('motif.fork'))||!!TC.weg?.on&&!!wegText(TC.weg.steps[TC.weg.i]),html:t.innerHTML}})
    assert.ok(s.motif,'die Erklärung bleibt'+at);assert.ok(s.zeilen<=3,k+': '+s.zeilen+' Zeilen'+at+' '+s.html)
    // Das Motiv steht in den sichtbaren Zeilen, nicht hinter dem Aufklapp-Pfeil.
    if(k!=='zu')assert.ok(await p.evaluate(()=>{const q=document.querySelector('#otext .cotx>p'),s=q.querySelector('strong');return s.getBoundingClientRect().bottom<=q.getBoundingClientRect().bottom+1}),k+': Erklärung versteckt'+at)
    if(out)await p.screenshot({path:path.join(out,`schlusswort-${trainer}-${k}.png`)})
   }
   // Der Hinweis zur Wertung gehört nur zu seiner Aufgabe. Beim eigenen Fehler danach steht er nicht mehr da.
   await p.evaluate(()=>{goTab('heute');TC.p=null;TC.nach=' Rest von vorher'});await los();await p.evaluate(()=>{TC.p.own={fen:TC.p.fen,pre:'c3e4'}});await zug('e1','g1');await p.waitForFunction(()=>TC.done&&!TC.busy)
   assert.ok(!(await p.locator('#otext').textContent()).includes('Rest von vorher'),'alter Hinweis'+at)
   // Fehlt die Aufnahme, wird das Schlusswort übersprungen und die Erklärung trotzdem gesprochen.
   assert.deepEqual(await p.evaluate(()=>{const f=vlFind;vlFind=()=>[];const a=tacSchluss('glatt');vlFind=()=>['x'];const b=tacSchluss('glatt');vlFind=f;return[/data-still/.test(a),/data-still/.test(b)]}),[true,false])
   assert.deepEqual(errors,[],at)
  }finally{await p.close()}
 }))
 console.log('PASS: Jeder Trainer hat sein eigenes Schlusswort für alle vier Fälle')
}
