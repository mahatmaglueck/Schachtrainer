// Verwaltung: Knopf und Stand der Stimmen, mit jeder Antwort des Servers
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{JSDOM}=require('jsdom')
const code=fs.readFileSync(path.join(__dirname,'../js/admin.js'),'utf8'),php=fs.readFileSync(path.join(__dirname,'../templates/admin.php'),'utf8')
const part=/<h3>Stimmen<\/h3>[\s\S]*?(?=<h3>)/.exec(php)[0]
async function page(answers){
 const w=new JSDOM(`<button id="st-save"></button>${part}`,{runScripts:'outside-only',url:'https://cloud.example/'}).window,calls=[]
 w.OC={generateUrl:u=>u,requestToken:'t'}
 w.fetch=async(u,o={})=>{if(!u.endsWith('/api/admin/voices'))return{ok:true,json:async()=>({})};const m=o.method||'GET';calls.push(m);const a=answers[m].shift();if(a instanceof Error)throw a;return{ok:true,json:async()=>a}}
 w.eval(code);const wait=()=>new Promise(r=>setTimeout(r,25));await wait()
 const b=w.document.getElementById('st-voice-load'),t=()=>w.document.getElementById('st-voice-res').textContent
 return{b,t,calls,click:async()=>{b.click();const during=[b.disabled,t()];await wait();return during}}
}
test('Noch nicht geladen: Knopf mit Größe, danach Erfolg ohne Knopf',async()=>{
 const p=await page({GET:[{state:'missing',count:0,mb:34}],POST:[{state:'ready',count:1377,mb:34}]})
 assert.deepEqual([p.b.hidden,p.b.textContent,p.t()],[false,'Jetzt laden (34 MB)','Die Aufnahmen kommen in den nächsten Minuten von selbst.'])
 assert.deepEqual(await p.click(),[true,'Lade … das kann ein paar Minuten dauern.'])
 assert.deepEqual([p.b.hidden,p.t(),p.calls],[true,'✓ 1.377 Aufnahmen sind geladen.',['GET','POST']])})
test('Fehler beim Laden: Grund steht da, neuer Versuch möglich',async()=>{
 const p=await page({GET:[{state:'old',count:1300,mb:36}],POST:[{state:'old',count:1300,mb:36,error:'Die Datei kam unvollständig an'}]})
 assert.equal(p.b.textContent,'Jetzt laden (36 MB)');assert.equal(p.t(),'1.300 Aufnahmen sind da. Neue kommen in den nächsten Minuten von selbst.')
 await p.click();assert.deepEqual([p.b.hidden,p.b.disabled,p.t()],[false,false,'✗ Laden fehlgeschlagen: Die Datei kam unvollständig an'])})
test('Server bricht die lange Anfrage ab: Der Stand entscheidet',async()=>{
 for(const [state,text] of [['ready',/✓ 1\.377/],['missing',/keine Antwort/]]){const p=await page({GET:[{state:'missing',count:0,mb:34},{state,count:1377,mb:34}],POST:[Error('504')]});await p.click();assert.match(p.t(),text)}})
test('Mitgeliefert oder nicht vorhanden: kein Knopf',async()=>{
 for(const [state,text] of [['bundled',/liegen bei der App/],['none',/keine Aufnahmen/]]){const p=await page({GET:[{state,count:5,mb:0}]});assert.equal(p.b.hidden,true);assert.match(p.t(),text)}})
