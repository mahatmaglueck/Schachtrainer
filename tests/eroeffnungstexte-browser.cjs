/* Eröffnungen lernen: Zu jedem Zug sagt der Trainer etwas, und Anfang und Ende der Lektion werden vorgelesen wie der Zug darunter. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
module.exports=async function eroeffnungstexte(browser,out){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2,dorf3:3,dorf4:4},pro:true,stgV:1,stg:99,elo:1134,eloN:30}})
 await Promise.all([['de','gustav'],['de','fridolin'],['ja','erna'],['ru','irina']].map(async([lang,trainer])=>{
  const p=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'}),errors=[],wo=lang+'/'+trainer
  p.setDefaultTimeout(12000);p.on('pageerror',e=>errors.push(e.stack||e.message))
  await p.addInitScript(([l,c])=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,coach:c,'coach-on':'1'}))localStorage.setItem('ot-'+k,v)},[lang,trainer])
  try{
   await p.goto('http://127.0.0.1:'+server.address().port+'/frame?stimme='+lang+'&ui='+encodeURIComponent('{"voices":"1"}'));await p.waitForFunction(()=>MEHR.da&&HJ.synced)
   // Jede Eröffnung, jeder Zug: ein Satz in der Blase, ohne offene Platzhalter
   const leer=await p.evaluate(id=>{
    const r=[];if(coach().id!==id)r.push('Trainer '+coach().id)
    for(const l of DATA.flatMap(d=>d.lines))for(let i=0;i<l.uci.length;i++){const t=lehrSie(zugText(l,i));if(!t||/[{}]|zug\.|undefined/.test(t))r.push(l.name+' '+i+': '+t)}
    return r
   },trainer)
   assert.deepEqual(leer,[],wo+': Zug ohne Erklärung')
   // Am Brett steht der Satz in der Blase, auch bei einer Eröffnung ohne eigenes Kapitel.
   await p.evaluate(()=>{setView('auto');setLine(DATA.flatMap(d=>d.lines).find(l=>!l.ch&&l.uci.length>8));setMode('learn',true)})
   for(let i=1;i<=4;i++){
    await p.evaluate(()=>$('bn').click());await p.waitForFunction(i=>ply===i,i)
    // Fragt der Trainer gerade etwas zum Zug (73h-modi.js), kommt seine Erklärung gleich nach der Antwort.
    if(await p.evaluate(()=>!!MO.f)){assert.equal(i,3,wo+': erst beim dritten Zug');await p.locator('#moG [data-mof]').first().click()}
    const z=await p.evaluate(()=>({t:lehrSie(zugText(line,ply-1)),o:$('otext').innerText}));assert.ok(z.o.includes(z.t),wo+' Zug '+i+' steht in der Blase: '+z.t+' / '+z.o)
   }
   // Die Lektion „Kennenlernen“: Gesprochen wird erst der Anfang, dann der Zug.
   await p.evaluate(()=>{window.gesagt=[];vlFind=(who,t)=>[t.trim()];vlSpeak=(ids,role)=>{if(role==='coach')gesagt.push(ids)}
    olStart({rep:0,count:3,stage:'see',review:false,mentor:coach().id,name:REP[0].line.name,side:REP[0].side})})
   await p.waitForFunction(t=>gesagt.flat().includes(lehrSie(T('ol.start.see'))))
   const lead=await p.evaluate(()=>{const g=gesagt.at(-1);return g.length>1&&g[1].length>5});assert.equal(lead,true,wo+': danach der erste Satz am Brett')
   const start=await p.evaluate(()=>({t:lehrSie(T('ol.start.see')),blase:document.querySelector('#olBlase .olWort').textContent,g:gesagt.at(-1)}))
   assert.equal(start.blase,start.t,wo);assert.equal(start.g[0],start.t,wo+': Anfang zuerst')
   if(trainer==='fridolin')assert.doesNotMatch(start.t,/\bdir\b|\bdu\b/i,'Fridolin siezt')
   const n=await p.evaluate(()=>olLimit())
   for(let i=1;i<=n;i++){
    await p.evaluate(()=>{gesagt=[];$('bn').click()});await p.waitForFunction(i=>ply===i,i)
    // Eine offene Frage deckt die Erklärung zu, auch für die Ohren. Nach der Antwort ist sie zu sehen und zu hören.
    if(await p.evaluate(()=>!!MO.f)){await p.waitForTimeout(80);assert.equal(await p.evaluate(()=>gesagt.flat().includes(lehrSie(zugText(line,ply-1)))),false,wo+': verrät nichts');await p.locator('#moG [data-mof]').first().click()}
    await p.waitForFunction(()=>gesagt.length)
    const z=await p.evaluate(()=>({t:lehrSie(zugText(line,ply-1)),o:$('otext').innerText,g:gesagt.flat().join('\n')}))
    assert.ok(z.o.includes(z.t),wo+' Zug '+i+' steht in der Blase: '+z.t);assert.ok(z.g.includes(z.t),wo+' Zug '+i+' wird gesprochen')
   }
   // Am Ende: der letzte Zug, danach das Schlusswort. Stufe und Abschnitt stehen nur da.
   await p.waitForFunction(()=>olActive().done)
   await p.waitForTimeout(80)
   const ende=await p.evaluate(()=>({wort:lehrSie(olActive().feedback),g:gesagt.flat(),zug:lehrSie(zugText(line,ply-1)),stufe:document.querySelector('#olBlase .olStufe').textContent}))
   assert.ok(ende.g.at(-1).includes(ende.wort),wo+': Schlusswort zuletzt '+JSON.stringify(ende));assert.ok(ende.g.join('\n').indexOf(ende.zug)<ende.g.join('\n').indexOf(ende.wort),wo+': erst der Zug')
   assert.ok(ende.stufe&&!ende.g.join('\n').includes(ende.stufe),wo+': die Stufe wird nicht vorgelesen')
   if(out&&trainer==='gustav')await p.screenshot({path:path.join(out,'eroeffnungstexte.png')})
   assert.deepEqual(errors,[],wo)
  }finally{await p.close()}
 }))
 console.log('PASS: Jeder Eröffnungszug wird erklärt, Anfang und Ende der Lektion werden vorgelesen')
}
