// Verwaltung: Knopf und Stand der Stimmen, mit jeder Antwort des Servers
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{JSDOM}=require('jsdom')
const code=fs.readFileSync(path.join(__dirname,'../js/admin.js'),'utf8'),php=fs.readFileSync(path.join(__dirname,'../templates/admin.php'),'utf8')
const part=/<h3>Stimmen<\/h3>[\s\S]*?(?=<h3>)/.exec(php)[0]
async function page(answers){
 const w=new JSDOM(`<button id="st-save"></button>${part}`,{runScripts:'outside-only',url:'https://cloud.example/'}).window,calls=[]
 w.OC={generateUrl:u=>u,requestToken:'t'}
 w.fetch=async(u,o={})=>{if(!u.endsWith('/api/admin/voices'))return{ok:true,json:async()=>({})};const m=o.method||'GET';calls.push(m);const a=answers[m].shift();if(a instanceof Error)throw a;return{ok:true,json:async()=>a}}
 w.eval(code); const b=w.document.getElementById('st-voice-load'),t=()=>w.document.getElementById('st-voice-res').textContent
 // Warten, bis der Stand da ist, statt eine feste Zeit
 const wait=async()=>{for(let i=0;i<200;i++){await new Promise(r=>setTimeout(r,10));if(t()&&!t().startsWith('Lade'))break}await new Promise(r=>setTimeout(r,10))};await wait()
 return{b,t,calls,click:async()=>{b.click();const during=[b.disabled,t()];await wait();return during}}
}
const both=(a,b,x)=>({board:{state:a,count:1131,mb:15},stories:{state:b,count:246,mb:19},...x})
test('Brett kommt von selbst, Aufnahmen zum Vorlesen auf Wunsch: Knopf nennt, was noch fehlt',async()=>{
 const p=await page({GET:[both('missing','missing')],POST:[both('ready','ready')]})
 assert.deepEqual([p.b.hidden,p.b.textContent],[false,'Jetzt alles laden (34 MB)']);assert.match(p.t(),/^Brett: kommt in den nächsten Minuten von selbst · Vorlesen: noch nicht geladen/)
 assert.deepEqual(await p.click(),[true,'Lade … das kann ein paar Minuten dauern.'])
 assert.deepEqual([p.b.hidden,p.t(),p.calls],[true,'Brett: ✓ 1.131 Aufnahmen · Vorlesen: ✓ 246 Aufnahmen',['GET','POST']])})
test('Fehler beim Laden: Grund steht da, neuer Versuch möglich',async()=>{
 const p=await page({GET:[both('ready','missing')],POST:[both('ready','missing',{error:'Die Datei kam unvollständig an'})]})
 assert.equal(p.b.textContent,'Jetzt alles laden (19 MB)');await p.click();assert.deepEqual([p.b.hidden,p.b.disabled],[false,false]);assert.match(p.t(),/^✗ Laden fehlgeschlagen: Die Datei kam unvollständig an\. Brett: ✓/)})
test('Server bricht die lange Anfrage ab: Der Stand entscheidet',async()=>{
 for(const [state,text] of [['ready',/^Brett: ✓.*Vorlesen: ✓/],['missing',/keine Antwort/]]){const p=await page({GET:[both('missing','missing'),both('ready',state)],POST:[Error('504')]});await p.click();assert.match(p.t(),text)}})
test('Mitgeliefert, veraltet oder nicht vorhanden',async()=>{
 for(const [state,hidden,text] of [['ready',true,/✓ 1\.131/],['none',true,/keine Aufnahmen/],['old',false,/neue kommen von selbst/]]){const p=await page({GET:[both(state,state)]});assert.equal(p.b.hidden,hidden);assert.match(p.t(),text)}})
