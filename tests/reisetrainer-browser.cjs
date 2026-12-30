/* Reise, Reihe „Trainer“: Wer da ist, lässt sich wählen. Wer fehlt, führt zu seiner Mission. Niemand verliert einen Trainer. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
const IDS=['gustav','erna','theo','fridolin','irina']
module.exports=async function reisetrainer(browser,out){
 for(const [width,height,theme,lang] of [[390,844,'light','de'],[320,568,'dark','ru'],[1280,850,'light','de']]){
  seed({state:{lm:{},endg:{}},hero:{xp:0,done:{},pro:true,stgV:1,stg:99,exam:{__init:1}}})
  const p=await browser.newPage({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE'}),errors=[],at=lang+' '+width,de=lang==='de'
  p.setDefaultTimeout(8000);p.on('pageerror',e=>errors.push(e.stack||e.message))
  const card=id=>p.locator(`#jrTrainer [data-td="co-${id}"]`),shot=async n=>{if(!out)return;await p.locator('#jrTrainer').evaluate(e=>e.scrollIntoView({block:'center'}));await p.screenshot({path:path.join(out,`reisetrainer-${n}-${lang}-${width}.png`)})}
  const lage=()=>p.locator('#jrTrainer .tdCard').evaluateAll(b=>b.map(x=>[x.dataset.td.slice(3),x.disabled?'zu':'auf',x.querySelector('small')?.innerText||'']))
  // Spielstand setzen: geschaffte Szenen und bestandene Prüfungen
  const stand=(done,exam={})=>p.evaluate(([d,e])=>{HJ.s.done=Object.fromEntries(d.map((k,i)=>[k,i+1]));HJ.s.exam={__init:1,...e};HJ.open=null;hjRender()},[done,exam])
  const bis=k=>p.evaluate(k=>{const a=HCH.flatMap(c=>c.steps.map(s=>s.k));return a.slice(0,a.indexOf(k)+1)},k)
  const passt=()=>p.evaluate(()=>{const o=[];if(document.documentElement.scrollWidth>innerWidth+1)o.push('zu breit');const c=[...document.querySelectorAll('#jrTrainer .tdCard')],h=new Set([...c,...document.querySelectorAll('#jrChapters .tdCard')].map(x=>Math.round(x.getBoundingClientRect().height)));if(h.size!==1)o.push('Größen '+[...h]);for(const x of c)if(!x.querySelector('small')?.innerText.trim()||!x.querySelector('b').innerText.trim())o.push('Name oder Angabe fehlt '+x.dataset.td);for(const x of c){const s=x.querySelector('small'),t=x.querySelector('.tdtx');if(s.getBoundingClientRect().bottom>t.getBoundingClientRect().bottom+1)o.push('Angabe verdeckt '+x.dataset.td)}return o})
  try{
   await p.addInitScript(l=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'1',lang:l,view:'heute',fx:'aus',coach:'gustav','coach-on':'1'}))if(localStorage.getItem('ot-'+k)==null)localStorage.setItem('ot-'+k,v)},lang)
   await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(de?'':'?lang='+lang));await p.locator('#tdLos').waitFor();await p.evaluate(()=>mehr());await p.evaluate(()=>{CO.on=true;CO.id='gustav';goTab('held')});await p.locator('#jrTrainer').waitFor()
   // 1 · Reihenfolge der Reise, ganz am Anfang: Gustav ist da, Erna hat eine Mission, die anderen warten in ihrem Kapitel
   await stand(['dorf1'])
   assert.deepEqual(await p.locator('#hview .tdGroup').evaluateAll(g=>g.map(x=>x.id)),['jrLehre','jrChapters','jrTrainer','jrSpecial','jrSide'],at)
   let l=await lage();assert.deepEqual(l.map(x=>x[0]),IDS);assert.deepEqual(l.map(x=>x[1]),['auf','auf','zu','zu','zu'],at)
   if(de)assert.deepEqual(l.map(x=>x[2]),['Dein Trainer','Lies „Der Ruf“','Kapitel 2','Kapitel 4','Kapitel 6'])
   assert.deepEqual(await passt(),[],at);await shot('anfang')
   // 2 · Die Mission führt direkt zur Szene, zurück geht es zur Kachel
   await card('erna').click();await p.locator('#hjback').waitFor();assert.deepEqual(await p.evaluate(()=>[HJ.open,document.querySelector('.hjsc.cur [data-hjread]').dataset.hjread]),['dorf','dorf2'],at)
   await p.locator('#hjback').click();assert.equal(await p.evaluate(()=>document.activeElement.dataset.td),'co-erna',at)
   // 3 · Szene geschafft: Als Nächstes kommt die Prüfung, der Tipp zeigt sie
   await stand(await bis('dorf2'));l=await lage();assert.equal(l[1][2],await p.evaluate(()=>T('exam.title')),at);await card('erna').click();await p.locator('#colist .exready .exbox').waitFor();assert.ok(await p.locator('#colist .exready [data-study]').isVisible());assert.ok(await p.locator('#colist .exready').evaluate(e=>{const r=e.getBoundingClientRect();return r.top<innerHeight&&r.bottom>0}),'Prüfung im Bild '+at)
   await p.evaluate(()=>closeCoaches())
   // 4 · Ben besiegen führt in Kapitel 2, sobald es offen ist
   await stand(await bis('bru1'),{erna:'ok'});l=await lage();assert.deepEqual(l.map(x=>x[1]),['auf','auf','auf','zu','zu'],at);if(de)assert.match(l[2][2],/^Besiege .*Ben/);await shot('mission')
   await card('theo').click();assert.deepEqual(await p.evaluate(()=>[HJ.open,document.querySelector('.hjsc.cur [data-hjread]').dataset.hjread]),['bruecke','bru2'],at);await p.locator('#hjback').click()
   await stand(await bis('gew1'),{erna:'ok',theo:'ok'});if(de)assert.match((await lage())[3][2],/^Besiege .*Kai/);assert.deepEqual(await passt(),[],'Fridolins Mission sichtbar '+at)
   await stand(await bis('bru1'),{erna:'ok'})
   // 5 · Freigeschaltet: Der Tipp zeigt den Trainer, dort wählt man ihn. Danach steht er auf der Kachel.
   await card('erna').click();await p.locator('#cpw [data-cpact=coach],#cpw .prActs button').first().waitFor();assert.ok((await p.locator('#cpw').innerText()).includes(await p.evaluate(()=>exCo('erna').n)),at);await p.locator('#cpw .btn.pri').first().click()
   await p.waitForFunction(()=>CO.id==='erna'&&!document.querySelector('#cpw:not(.hide)'));assert.equal(await p.evaluate(()=>view),'held',at);const mein=await p.evaluate(()=>trRaw('Dein Trainer'));l=await lage();assert.deepEqual(l.filter(x=>x[2]===mein).map(x=>x[0]),['erna'],at)
   // Auch in der Liste gewählt, stimmt die Kachel
   await p.evaluate(()=>openCoaches());await p.locator('#colist [data-co=gustav]').click();l=await lage();assert.deepEqual(l.filter(x=>x[2]===mein).map(x=>x[0]),['gustav'],at)
   // 6 · Alle da. Wer die Reise neu beginnt, behält jeden Trainer.
   const alle=await p.evaluate(()=>HCH.flatMap(c=>c.steps.map(s=>s.k)));await stand(alle,{erna:'alt',theo:'ok',fridolin:'ok',irina:'ok'});assert.deepEqual((await lage()).map(x=>x[1]),IDS.map(()=>'auf'),at);await shot('alle')
   await p.locator('#hjngpb').click();await p.locator('#hjngpy').click();await p.waitForFunction(()=>HJ.s.ngp>=1&&!Object.keys(HJ.s.done).length);await p.evaluate(()=>{document.getElementById('hjpro')?.remove();HJ.open=null;hjRender()})
   assert.deepEqual((await lage()).map(x=>x[1]),IDS.map(()=>'auf'),'Neue Reise, alle Trainer noch da '+at);assert.deepEqual(await p.evaluate(()=>COACHES.filter(c=>hjLocked(c.id)).length),0)
   assert.deepEqual(errors,[],at)
  }catch(e){e.message+=' '+at+' '+JSON.stringify(errors);throw e}finally{await p.close()}
 }
}
