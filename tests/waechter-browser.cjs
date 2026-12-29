/* Prüft den Stimmen-Wächter selbst: Er meldet einen Satz ohne Aufnahme, und nur den. */
const assert=require('node:assert/strict'),{server,seed}=require('./browser-fixture.cjs'),W=require('./stimmen-waechter.cjs')
const PROBE='Diesen Satz hat niemand aufgenommen.'
module.exports=async function waechter(browser){
 // 1 · Das Urteil: Eingetragenes darf schweigen, alles andere nicht. Ein Platzhalter erlaubt nicht alles.
 const L=W.lesen('[bewusst] nur zur Probe da\nsatz: # schaut hin …\nsatz: Du: #\nmodus: endg\nort: #hview'),x=(satz,modus='spiel')=>W.urteil([{wer:'erna',modus,satz}],L).length
 assert.deepEqual([x('Oma Erna schaut hin …'),x('Du: 41… Sxe4'),x('Irgendetwas','endg'),x('Irgendetwas'),x('Du: Irgendetwas'),x('Du: 2. Tb8# · Irgendetwas')],[0,0,0,1,1,1])
 assert.deepEqual([W.urteil([{ort:'#hview .cobub',text:'a'}],L).length,W.urteil([{ort:'#otext .cobub',text:'a'}],L).length],[0,1])
 for(const falsch of ['satz: ohne Abschnitt','[fehlt] kurz','[fehlt] lang genug hier\ntext: gibt.es.nicht','[fehlt] lang genug hier\nsats: vertippt'])assert.throws(()=>W.lesen(falsch),undefined,falsch)
 // Kein Eintrag erlaubt versehentlich einen beliebigen Satz
 assert.equal(W.urteil([{wer:'erna',modus:'tactic',satz:PROBE}]).length,1,'stumm.txt ist zu großzügig')
 // Es bleibt bei einer Warnung: Sie wirft nichts, nennt jede Stelle und erscheint auf GitHub als eine Meldung
 const zeilen=[],sag=z=>zeilen.push(z);W.warnen([],sag,{});assert.deepEqual(zeilen,[],'Ohne Fund kein Wort')
 W.warnen(['erna bleibt stumm: „100 %“','zweite'],sag,{GITHUB_ACTIONS:'true'});assert.equal(zeilen.length,1);assert.match(zeilen[0],/^::warning title=Stimmen-Wächter::.*2 stumme Stellen.*%0Aerna bleibt stumm: „100 %25“%0Azweite$/)
 // Viele Funde: Die Meldung bleibt unter der Grenze von GitHub und zerschneidet kein Emoji
 {const viele=Array.from({length:400},(_,i)=>i+' 👵🧑‍🏫 '+'x'.repeat(i%7)),z=[];W.warnen(viele,x=>z.push(x),{GITHUB_ACTIONS:'true'});const t=z[0].replace(/%0A/g,'\n');assert.ok(z[0].length<4000,'Meldung zu lang: '+z[0].length);assert.ok(t.isWellFormed());const n=t.split('\n').length-2;assert.ok(n>50);assert.ok(t.endsWith(`… und ${400-n} weitere, alle in der Zusammenfassung.`),t.slice(-80))}
 const vorher=process.exitCode;W.warnen(['eine'],sag,{});assert.equal(process.exitCode,vorher,'Eine Warnung macht nichts rot');assert.match(zeilen[1],/^WARNUNG .*1 stumme Stelle\./)
 // 2 · In der echten App: erst ein aufgenommener Satz, dann einer ohne Aufnahme, der sich eintippt
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1},pro:1,stgV:1,stg:99,elo:900,eloN:14}})
 const p=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce',locale:'de-DE'});p.setDefaultTimeout(12000)
 try{
  await p.addInitScript(()=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:'de',view:'heute',fx:'aus',coach:'erna','coach-on':'1'}))localStorage.setItem('ot-'+k,v)})
  await p.goto('http://127.0.0.1:'+server.address().port+'/frame');await p.locator('#tdLos').waitFor();await p.waitForFunction(()=>HJ.synced)
  await p.evaluate(()=>{ls.set('ot-spsave','');goTab('spielen');spStart(spOpp('lotte'),'w','off');draw()})
  const da=s=>[...W.gemeldet.values()].filter(x=>x.satz?.includes(s)),sag=t=>p.evaluate(t=>coSay(t,'',[],{force:true}),t)
  const gut=await p.evaluate(()=>coach().pr.find((t,i)=>VL_FILES[coach().id+'-pr'+(i+1)]));if(gut){await sag(gut);await p.waitForTimeout(400);assert.deepEqual(da(gut),[],'Aufgenommenes wird nicht gemeldet')}
  // Halbfertig, auch wenn das Eintippen lange stockt: noch keine Meldung
  await p.evaluate(t=>{const b=document.querySelector('#cobub .cotx');b.dataset.typing=1;$('cotext').textContent=t},PROBE.slice(0,18));await p.waitForTimeout(700);assert.deepEqual(da('Diesen'),[],'Halbe Sätze zählen nicht')
  await p.evaluate(t=>{$('cotext').textContent=t;delete document.querySelector('#cobub .cotx').dataset.typing},PROBE)
  for(let i=0;i<40&&!da(PROBE).length;i++)await p.waitForTimeout(50)
  assert.deepEqual(da(PROBE),[{wer:'erna',modus:'spiel',satz:PROBE}],'Der Wächter hört nicht zu')
  assert.equal(W.urteil(da(PROBE)).length,1);assert.equal(da('Diesen').length,1,'Nur der ganze Satz wird gemeldet')
  // Zwei Testseiten teilen sich keinen Spielstand
  const q=await browser.newPage();try{await q.goto('http://127.0.0.1:'+server.address().port+'/frame');const put=(s,xp)=>s.evaluate(xp=>fetch('/api/hero',{method:'PUT',body:JSON.stringify({xp})}).then(()=>fetch('/api/hero')).then(r=>r.json()).then(j=>j.hero.xp),xp)
   assert.equal(await put(q,7777),7777);assert.notEqual(await p.evaluate(()=>fetch('/api/hero').then(r=>r.json()).then(j=>j.hero.xp)),7777,'Nachbarseite schreibt in den eigenen Spielstand')}finally{await q.close()}
  // Gegner sagen auch im Minispiel ihre eigenen Sätze, keine allgemeinen. Ob es Aufnahmen gibt, ist hier egal.
  assert.deepEqual(await p.evaluate(()=>{mgStart('lauf');const id=mgChar().id;return['start','win','lose'].map(k=>{mgSay(k);return SAY_CHAR[id][k].some(x=>fillSay(x,mgChar(),null)===MGS.say)?'':id+': '+MGS.say}).filter(Boolean)}),[],'Gegner im Minispiel ohne eigene Sätze')
 }finally{await p.close();for(const [k,v] of W.gemeldet)if(v.satz?.startsWith('Diesen Satz'))W.gemeldet.delete(k)}
 console.log('PASS: Stimmen-Wächter meldet stumme Sätze, lässt Eingetragenes und Aufgenommenes durch')
}
