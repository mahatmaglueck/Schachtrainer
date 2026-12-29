// Verwaltung: WM-Partien in Schritten laden, bis alles da ist oder die Quelle nicht mehr antwortet
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{JSDOM}=require('jsdom')
const code=fs.readFileSync(path.join(__dirname,'../js/admin.js'),'utf8'),php=fs.readFileSync(path.join(__dirname,'../templates/admin.php'),'utf8')
const part=/<h4 id="st-wm">[\s\S]*?(?=<h3>)/.exec(php)[0]
async function page(answers){
 const w=new JSDOM(`<button id="st-save"></button>${part}`,{runScripts:'outside-only',url:'https://cloud.example/'}).window,calls=[],seen=[]
 w.OC={generateUrl:u=>u,requestToken:'t'};const t=()=>w.document.getElementById('st-wm-res').textContent
 w.fetch=async(u,o={})=>{const wm=/\/api\/(admin\/)?wm$/.exec(u);if(!wm)return{ok:true,json:async()=>({})};calls.push(wm[1]?'laden':'stand');seen.push(t());assert.equal(o.headers.requesttoken,'t');const a=answers.shift();if(a instanceof Error)throw a;return{ok:!a.status,status:a.status||200,json:async()=>a}}
 w.eval(code);// Unter Last dauert es länger: erst weiter, wenn so viele Antworten abgeholt sind.
 const wait=async rest=>{for(let i=0;i<100&&answers.length>rest;i++)await new Promise(r=>setTimeout(r,20));await new Promise(r=>setTimeout(r,30))};await wait(answers.length-1)
 const b=w.document.getElementById('st-wm-load');return{b,t,calls,seen,click:async()=>{b.click();await wait(0)}}
}
const s=(have,loaded=0,x={})=>({total:59,have,loaded,events:[],...x})
test('Ein Tipp lädt alles, in Schritten und mit Stand',async()=>{
 const p=await page([s(0),s(0),s(5,5),s(10,5),s(59,49)]);assert.deepEqual([p.b.hidden,p.t()],[false,'Noch nicht geladen.'])
 await p.click();assert.deepEqual(p.calls,['stand','stand','laden','laden','laden']);assert.deepEqual(p.seen.slice(2),['Wird geladen … 0 von 59','Wird geladen … 5 von 59','Wird geladen … 10 von 59']);assert.deepEqual([p.b.hidden,p.t()],[true,'✓ 59 Weltmeisterschaften'])})
test('Antwortet die Quelle nicht, hört es auf und lässt sich fortsetzen',async()=>{
 const p=await page([s(0),s(0),s(5,5),s(5,0)]);await p.click();assert.deepEqual(p.calls.length,4);assert.deepEqual([p.b.hidden,p.b.disabled],[false,false]);assert.match(p.t(),/^✗ 5 von 59 geladen\. PGN Mentor antwortet gerade nicht/)})
test('Ohne Internet und bei Fehlern steht der Grund da',async()=>{
 let p=await page([s(0),s(0),s(0,0,{offline:true})]);await p.click();assert.equal(p.t(),'✗ Dieser Server darf nicht ins Internet.')
 p=await page([s(0),s(0),{status:403}]);await p.click();assert.deepEqual([p.b.disabled,p.t()],[false,'✗ Fehler 403'])})
