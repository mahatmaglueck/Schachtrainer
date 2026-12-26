/* Design-Baukasten (tools/baukasten.html): jeder Baustein sieht aus wie in der App, Texte lassen sich ändern, der Auftrag für die KI trägt Code und
   Regeln. Fehlt ein Baustein in der App, ist das ein Fehler. Hat sich nur sein Aussehen geändert, erscheint eine Warnung. */
const assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url')
const {server,seed}=require('./browser-fixture.cjs'),B=require('./baukasten.cjs')
module.exports=async function baukasten(browser,out){
 seed(B.HELD);const neu=await B.sammeln(browser,server.address().port),alt=B.lesen()
 assert.deepEqual(neu.fehlt,[],'Diese Bausteine gibt es in der App nicht mehr. tools/baukasten/bausteine.json anpassen')
 assert.deepEqual(alt.bereiche.map(b=>b.id),['allgemein','fenster-hinweise','eingaben','listen','brett','heute','trainieren','spielen','reise','profil'],'Allgemein, alle Formen und je Seite')
 assert.deepEqual(alt.bereiche.map(b=>b.teile.map(t=>[t.id,t.name,t.wofuer,t.regeln])),B.plan().bereiche.map(b=>b.teile.map(t=>[t.id,t.name,t.wofuer,t.regeln])),'node tests/baukasten.cjs --schreiben ausführen')
 const a=B.kern(alt),anders=B.kern(neu).filter(x=>!a.includes(x)).map(x=>x.split(':')[0]);if(anders.length)console.log((process.env.GITHUB_ACTIONS?'::warning title=Design-Baukasten::':'WARNUNG ')+'Anders als in der App: '+anders.join(', ')+'. node tests/baukasten.cjs --schreiben')
 // Aussehen in der App und im Baukasten: Farben, Schrift und Maße der wichtigsten Stücke
 await Promise.all([[390,'light'],[1280,'dark']].map(async([width,colorScheme])=>{const p=await browser.newPage({viewport:{width,height:900},colorScheme}),errors=[];p.setDefaultTimeout(12000);p.on('pageerror',e=>errors.push(e.message));await p.route('https://raw.githubusercontent.com/**/img/hero/*',r=>r.fulfill({path:path.join(__dirname,'../img/hero',path.basename(new URL(r.request().url()).pathname))}))
  try{await p.goto(pathToFileURL(B.ZIEL).href);const n=alt.bereiche.flatMap(b=>b.teile).length;assert.ok(n>=50);const F=alt.bereiche.flatMap(b=>b.teile),id=F.filter(t=>!t.mit).map(t=>t.id);assert.equal(id.length,28,'So viele Formen nennt der Baukasten. Kommt eine dazu, erst prüfen, ob es sie schon gibt');assert.ok(F.every(t=>!t.mit||id.includes(t.mit)));await p.waitForFunction(n=>[...document.querySelectorAll('iframe')].filter(f=>f.offsetHeight>70&&f.contentDocument?.body?.querySelector('*')).length===n,n)
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'passt in die Breite')
   const stil=(id,sel,...k)=>p.evaluate(([id,sel,k])=>{const e=document.querySelector('#v-'+id).contentDocument.querySelector(sel);if(!e)return null;const s=getComputedStyle(e),r=e.getBoundingClientRect();return k.map(x=>x==='h'?Math.round(r.height):x==='w'?Math.round(r.width):s[x])},[id,sel,k])
   const gold='rgb(229, 191, 133)',cs=await stil('knopf','.btn.pri','backgroundColor','h');assert.equal(cs[0],gold);assert.ok(cs[1]>=44)
   assert.match((await stil('karte','li:nth-child(2) .tdArt','backgroundImage'))[0],/p-lotte\.jpg/);const bild=await stil('karte','.tdArt .mb','w','h');assert.ok(bild[0]>60&&Math.abs(bild[0]-bild[1])<2,'Das kleine Brett ist quadratisch');assert.equal((await stil('karte','.mb.z4','gridTemplateColumns'))[0].split(' ').length,4)
   assert.match((await stil('blase','.coav','backgroundImage'))[0],/p-gustav\.jpg/);assert.match((await stil('szene','.hjp','fontFamily'))[0],/Georgia/);assert.match((await stil('naechster','.spHero, .tdreise','backgroundImage'))[0],/url|none/);assert.equal((await stil('fenster','.ced','position'))[0]==='fixed',false)
   // Formen, die erst nach einem Handgriff erscheinen, stehen offen und ganz da
   assert.equal((await stil('fenster','.btn.danger','display'))[0]==='none',false);assert.equal((await stil('hinweis','.hjtoast','position'))[0],'static');const feld=await stil('felder','input','h','w');assert.ok(feld[0]>=40&&feld[1]>50,'Eingabefelder sind gestaltet, auch auf einer ganzen Seite');const mb=await stil('schachbrett','.board','w','h');assert.ok(mb[0]>200&&Math.abs(mb[0]-mb[1])<40)
   assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('iframe')].filter(f=>f.contentDocument.documentElement.scrollWidth>f.clientWidth+1).map(f=>f.id)),[],'Keine Form ragt hinaus');assert.equal(await p.evaluate(()=>BAUKASTEN.ALLE.filter(t=>/undefined|René/.test(t.html||'undefined')).length),0)
   // Angeglichen: gleiche Fläche für Listen und Hinweiskarten, gleiches Zeichen für „gewählt“, gleiches Kreuz in allen Fenstern
   const flaeche=await stil('karte','.tdCard','backgroundColor','borderTopLeftRadius');for(const[i,s]of[['leer','.gcard'],['fehler','.gcard'],['empfehlung','.trStart'],['listenkarte','li'],['gegnerliste','.tbox'],['rangliste','.hjrank']])assert.deepEqual(await stil(i,s,'backgroundColor','borderTopLeftRadius'),flaeche,i+': weiße Karte')
   assert.deepEqual(await stil('filter','.on','backgroundColor','boxShadow','borderTopLeftRadius'),await stil('umschalter','.on','backgroundColor','boxShadow','borderTopLeftRadius'),'Gewähltes sieht überall gleich aus');assert.deepEqual(await stil('neuepartie','.ced-h button','backgroundColor','borderTopLeftRadius'),await stil('fenster','.ced-h button','backgroundColor','borderTopLeftRadius'),'Gleiches Kreuz')
   // Text ändern wirkt auf Bild, Code und Auftrag, und bleibt Text
   await p.locator('[data-t="naechster"]').nth(1).fill('Gabeln <b>finden</b>');await p.waitForFunction(()=>document.querySelector('#v-naechster').contentDocument?.body?.innerText.includes('Gabeln <b>finden</b>'))
   const auftrag=await p.evaluate(()=>BAUKASTEN.auftrag(BAUKASTEN.ALLE.find(t=>t.id==='naechster')));assert.match(auftrag,/Wo er steht: Spielen[\s\S]*Bild füllt die Karte[\s\S]*320 Pixeln[\s\S]*Gabeln &lt;b&gt;finden/)
   await p.locator(colorScheme==='dark'?'#hell':'#dunkel').click();await p.waitForFunction(d=>document.querySelector('#v-knopf').contentDocument?.documentElement?.className===(d?'th-light':'th-dark'),colorScheme==='dark')
   assert.match(await p.evaluate(()=>BAUKASTEN.auftrag(BAUKASTEN.ALLE.find(t=>t.id==='neuepartie'))),/„Fenster: Neue Partie“[\s\S]*Schließen ändert nie etwas/,'Beispiele tragen auch die Regeln ihrer Form')
   if(out)await p.screenshot({path:path.join(out,`baukasten-${width}-${colorScheme}.jpg`),quality:80,fullPage:true});assert.deepEqual(errors,[])
  }finally{await p.close()}}))
 console.log('PASS: Design-Baukasten allgemein und je Seite, Aussehen wie in der App, Texte und KI-Auftrag')
}
