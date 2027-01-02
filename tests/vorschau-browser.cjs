/* Kleine Bilder für kleine Kacheln: „Heute“ lädt am Handy die Vorschau, am Rechner das große Bild, und ohne Vorschau ebenfalls das große. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs'),ort=path.join(__dirname,'../img/hero')
module.exports=async function vorschau(browser,out){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2},pro:true,stgV:1,stg:99,elo:900,eloN:14}})
 const handy=await lauf(browser,390,844,3);assert.ok(handy.L.length>=4,'Bilder geladen: '+handy.L);// Groß bleiben das Bild im Kopf über die ganze Breite und das eigene Gesicht oben
 assert.deepEqual(handy.L.filter(x=>!x.startsWith('klein/')).sort(),['dorf3.jpg','p-held.jpg'],'Sonst nur Vorschaubilder: '+handy.L)
 assert.ok(handy.kb<270,'Alle zusammen klein: '+handy.kb+' KB');assert.ok(handy.scharf.length&&handy.scharf.every(([n,ist,soll])=>ist>=soll),'Scharf bei dreifacher Auflösung: '+JSON.stringify(handy.scharf));if(out)await handy.p.screenshot({path:path.join(out,'vorschau-390.png')});await handy.p.close()
 const rechner=await lauf(browser,1280,900,1);assert.ok(!rechner.L.some(x=>x.startsWith('klein/')),'Am Rechner die großen: '+rechner.L);await rechner.p.close()
 // Neue Bilder ohne Vorschau erscheinen trotzdem
 const ohne=await lauf(browser,390,844,3,true);assert.ok(ohne.L.length>=4&&!ohne.L.some(x=>x.startsWith('klein/')),'Ohne Vorschau das große Bild: '+ohne.L);assert.equal(ohne.weg,0);await ohne.p.close()
 console.log('PASS: Vorschaubilder am Handy, große Bilder am Rechner und als Rückfall')
}
async function lauf(browser,width,height,deviceScaleFactor,ohne){
 const c=await browser.newContext({viewport:{width,height},deviceScaleFactor,reducedMotion:'reduce',locale:'de-DE'}),p=await c.newPage(),L=[],errors=[];let weg=0;p.on('pageerror',e=>errors.push(e.stack||e.message))
 p.on('response',r=>{const u=new URL(r.url()).pathname;if(u.startsWith('/img/hero/')){L.push(u.slice(10));if(r.status()!==200)weg++}})
 if(ohne)await p.route('**/js/st-app.js*',async r=>{const a=await r.fetch();await r.fulfill({response:a,body:(await a.text()).replace(/const BILD_KLEIN=\[[^\]]*\]/,'const BILD_KLEIN=[]')})})
 await p.addInitScript(()=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:'de',view:'heute',fx:'aus'}))localStorage.setItem('ot-'+k,v)})
 await p.goto('http://127.0.0.1:'+server.address().port+'/frame');await p.locator('#tdLos').waitFor();await p.waitForFunction(()=>HJ.synced);await p.waitForTimeout(500);assert.deepEqual(errors,[])
 // Breite des Bilds gegen die Breite der Kachel in echten Bildpunkten. Zugelassen ist ein Zehntel weniger.
 const geladen=[...L],scharf=await p.evaluate(async()=>{const out=[];for(const e of document.querySelectorAll('#tdDazu .tdPic')){const m=/klein\/[\w-]+\.jpg/.exec(getComputedStyle(e).backgroundImage);if(!m)continue;const i=new Image();i.src=HJ_IMG+m[0];await i.decode();const r=e.getBoundingClientRect(),k=Math.max(r.width/i.width,r.height/i.height);// Gesichter gibt es im Original nur mit 256 Punkten, mehr kann auch die Vorschau nicht zeigen
  const g=new Image();g.src=HJ_IMG+m[0].slice(6);await g.decode();out.push([m[0],1/k,Math.min(devicePixelRatio,1/Math.max(r.width/g.width,r.height/g.height))*.9])}return out})
 return{p,L:geladen,weg,scharf,kb:Math.round(geladen.reduce((a,f)=>a+fs.statSync(path.join(ort,f)).size,0)/1024)}
}
