/* Storymaker (tools/storymaker.html): führt zu einem Ordner, den die echte Prüfung annimmt, sagt vorher in Sätzen, was fehlt, und hält Vorschau,
   Rollen, Übersetzungen und Bilder zusammen. Läuft ohne Server und ohne Internet. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process'),{pathToFileURL}=require('node:url')
const R=path.join(__dirname,'..'),SEITE=pathToFileURL(path.join(R,'tools/storymaker.html')).href
module.exports=async function storymaker(browser,out){
 const offen=async(width,theme)=>{const ctx=await browser.newContext({viewport:{width,height:844},colorScheme:theme,locale:'de-DE',acceptDownloads:true}),p=await ctx.newPage(),errors=[],netz=[];p.setDefaultTimeout(10000);p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>/^https?:/.test(r.url())&&netz.push(r.url()));p.on('dialog',d=>d.accept());await p.goto(SEITE);return{ctx,p,errors,netz}}
 const f=(p,n)=>p.locator('#f-'+n),weiter=p=>p.locator('#weiter').click(),fehlt=p=>p.locator('#fehlt').innerText()
 const breit=async(p,wo)=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),wo+' passt in die Breite')
 await Promise.all([[320,'dark'],[390,'light'],[1280,'light']].map(async([width,theme])=>{const {ctx,p,errors,netz}=await offen(width,theme),shot=n=>out&&p.screenshot({path:path.join(out,`storymaker-${n}-${width}-${theme}.jpg`),quality:84,fullPage:width<900})
  try{
   // 1 · Anlass: Es steht da, was fehlt. Die Kennung kommt aus dem Namen und ist frei.
   assert.match(await fehlt(p),/braucht einen Namen/);await f(p,'titel').fill('Tag des Käses');assert.match(await fehlt(p),/alles da/)
   await f(p,'tag').fill('31');await f(p,'monat').selectOption('5');assert.match(await fehlt(p),/Den 31\. Juni gibt es nicht/);await f(p,'tag').fill('12');await f(p,'monat').selectOption('4')
   await f(p,'titel').fill('Frühjahrsputz');assert.match(await fehlt(p),/gibt es schon/);await f(p,'titel').fill('Tag des Käses');await breit(p,'Anlass');await shot('anlass');await weiter(p)
   // 2 · Übung und Duell
   assert.match(await fehlt(p),/Überschrift fehlt[\s\S]*Thema/);await f(p,'teile-0-titel').fill('Markt vor dem Wirtshaus')
   for(const x of ['geschichte','danach'])await p.locator(`[data-art="${x}|text"]`).click()
   await f(p,'teile-0-geschichte').fill('Auf dem Dorfplatz stehen heute dreißig Käsestände.\n\n"Zwei auf einmal", murmelt Theo, {n}, und hebt die Gabel. „Genau so gewinnt man Figuren.“')
   await f(p,'teile-0-auftrag').fill('Such zweimal die Gabel.');await f(p,'teile-0-danach').fill('Theo nickt. „Jetzt hast du den Bogen raus.“');await p.locator('[data-thema="0"][value="Gabel"]').check();assert.match(await fehlt(p),/alles da/)
   await f(p,'teile-0-titel').fill('<img src=x onerror=alert(1)>');assert.match(await fehlt(p),/nicht erlaubt/);assert.equal(await p.locator('#tele img[src=x]').count(),0,'Text bleibt Text');await f(p,'teile-0-titel').fill('Markt vor dem Wirtshaus')
   // Umschalten: Aus dem Text werden Sprechblasen mit den richtigen Gesichtern und wieder genau derselbe Text
   const wer=x=>p.locator(`#ed-${x} [data-ist][aria-pressed="true"]`).evaluateAll(L=>L.map(b=>b.getAttribute('aria-label'))),text0=await p.evaluate(()=>STORYMAKER.text())
   await p.locator('[data-art="geschichte|blasen"]').click();assert.deepEqual(await wer('geschichte'),['Erzähler','Theo','Erzähler','Theo']);await p.locator('[data-art="danach|blasen"]').click();assert.deepEqual(await wer('danach'),['Erzähler','Theo']);assert.equal(await p.evaluate(()=>STORYMAKER.text()),text0,'Hin und zurück ändert nichts')
   assert.match(await fehlt(p),/alles da/);await breit(p,'Übung');await shot('uebung');await weiter(p)
   await f(p,'teile-1-titel').fill('Das Käse-Duell');
   // „lacht“ ersetzt „sagt“, auch nach dem Umschalten zwischen Text und Blasen und beim Wechsel der Figur
   const zus=p.locator('[data-zusatz="geschichte|0"]'),art=async x=>p.locator(`[data-art="geschichte|${x}"]`).click(),sagt=()=>p.evaluate(()=>STORYMAKER.text().split('\n').filter(z=>z.includes('Käse!')||z.includes('Na gut')).join('|'))
   await p.locator('[data-ist="geschichte|0|theo"]').click();await p.locator('#b-geschichte-0').fill('Na gut');await art('text');assert.equal(await f(p,'teile-1-geschichte').inputValue(),'„Na gut“, sagt Theo.');await art('blasen');assert.equal(await p.locator('#ed-geschichte .blase').count(),1,'Eine Blase bleibt eine Blase')
   await zus.selectOption('lacht');assert.match(await sagt(),/„Na gut“, lacht Theo\.$/);await art('text');await art('blasen');assert.equal(await zus.inputValue(),'lacht');await zus.selectOption('auto');assert.match(await sagt(),/„Na gut“, sagt Theo\.$/)
   await art('text');await f(p,'teile-1-geschichte').fill('„Na gut“, sagt Theo und grinst.');await art('blasen');await zus.selectOption('lacht');assert.match(await sagt(),/„Na gut“, lacht Theo und grinst\.$/);await p.locator('[data-ist="geschichte|0|lotte"]').click();assert.match(await sagt(),/„Na gut“, lacht Lotte und grinst\.$/)
   await p.locator('[data-weg="geschichte|1"]').evaluate(b=>{window.confirm=()=>true;b.click()});await p.locator('#b-geschichte-0').fill('');await zus.selectOption('auto');await p.locator('[data-ist="geschichte|0|erzaehler"]').click()
   // Sprechblasen von Anfang an: schreiben, Plus, Gesicht wählen, Figur dazuholen, umsortieren, löschen
   const b=n=>p.locator('#b-geschichte-'+n);await b(0).fill('Der letzte Bergkäse steht neben dem Brett.');await p.locator('[data-dazu="geschichte"]').click();assert.equal(await p.evaluate(()=>document.activeElement.id),'b-geschichte-1','Gleich weiterschreiben');await p.locator('[data-ist="geschichte|1|lotte"]').click();await b(1).fill('Wer gewinnt, darf anschneiden!')
   assert.match(await p.locator('#tele').innerText(),/„Wer gewinnt, darf anschneiden!“, ruft Lotte\./);await p.locator('[data-dazu="geschichte"]').click();await p.locator('[data-dazu="geschichte"]').click();await p.locator('[data-wahl="geschichte|3"]').click();await p.locator('.alle [data-ist="geschichte|3|krummbein"]').click();await b(3).fill('Und wer bekommt die "Rinde"?');assert.equal(await p.locator('#ed-danach [data-ist="danach|0|krummbein"]').count(),1,'Wer dazukommt, steht überall zur Wahl');await shot('blasen')
   assert.match(await p.evaluate(()=>STORYMAKER.text()),/„Und wer bekommt die ‚Rinde‘\?“, fragt Käpt’n Krummbein\./);await p.locator('[data-hoch="geschichte|3"]').click();assert.equal(await b(2).inputValue(),'Und wer bekommt die "Rinde"?');await p.locator('[data-weg="geschichte|2"]').click();await p.locator('[data-weg="geschichte|2"]').click();assert.equal(await p.locator('#ed-geschichte .blase').count(),2);await p.locator('[data-an="geschichte|1"]').click();assert.match(await p.evaluate(()=>STORYMAKER.text()),/neben dem Brett\. „Wer gewinnt/)
   await f(p,'teile-1-auftrag').fill('Gewinn gegen Lotte.');await p.locator('#b-danach-0').fill('Lotte schiebt dir das größte Stück hin.')
   await f(p,'teile-1-ziel').selectOption('antreten');assert.match(await fehlt(p),/Niederlage/);await f(p,'teile-1-ziel').selectOption('gewinnen');await f(p,'teile-1-bed').selectOption('mindestens schlagen');assert.equal(await f(p,'teile-1-bedN').inputValue(),'4');await p.locator('summary').click();await f(p,'teile-1-start').fill('Finger weg vom Käse!');await breit(p,'Duell');await weiter(p)
   // 3 · Paket für die Bild-KI: echte Vorbilder, jede Figur der Geschichte, je Bild ein Auftrag
   await p.route('https://raw.githubusercontent.com/**',r=>r.fulfill({path:path.join(R,new URL(r.request().url()).pathname.split('/main/')[1]),headers:{'access-control-allow-origin':'*'}}));const n0=netz.length
   const[bp]=await Promise.all([p.waitForEvent('download'),p.locator('#bildpaket').click()]);assert.equal(bp.suggestedFilename(),'bild-paket-tag-des-kaeses.zip');const inhalt=await p.evaluate(async()=>{const{o,fehlt}=await STORYMAKER.bildPaket(),t=n=>new TextDecoder().decode(o[n]);return[Object.keys(o).sort(),fehlt,t('1-anweisung.txt'),t('2-bild-1.txt'),t('2-bild-2.txt'),o['referenz/figurenblatt.jpg'].length]})
   assert.deepEqual(inhalt[0],['1-anweisung.txt','2-bild-1.txt','2-bild-2.txt','LIES-MICH.txt','figuren/held.jpg','figuren/lotte.jpg','figuren/theo.jpg','referenz/figurenblatt.jpg','referenz/stil-draussen.jpg','referenz/stil-innen.jpg']);assert.equal(inhalt[1],0);assert.ok(inhalt[5]>50000)
   assert.match(inhalt[2],/FIXED RULES[\s\S]*mustard-yellow turtleneck[\s\S]*ginger hair/);assert.match(inhalt[3],/theo\.jpg[\s\S]*dreißig Käsestände/);assert.doesNotMatch(inhalt[3],/lotte\.jpg|\{n\}/);assert.match(inhalt[4],/lotte\.jpg[\s\S]*finished bild-1\.jpg/);assert.ok(netz.slice(n0).every(u=>/\/main\/(inhalte|img)\//.test(u)));netz.length=n0
   // Bild: zu groß und falsches Format wird passend gemacht
   const png=await p.evaluate(()=>{const c=document.createElement('canvas');c.width=2400;c.height=2400;const g=c.getContext('2d');for(let i=0;i<4000;i++){g.fillStyle=`hsl(${i%360} 70% 50%)`;g.fillRect(i*37%2400,i*91%2400,90,90)}return c.toDataURL('image/png').split(',')[1]})
   await p.locator('[data-bild="0"]').setInputFiles({name:'kaese.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});await p.locator('#schritt .feld img').first().waitFor();const vor=await p.locator('#schritt .feld img').first().getAttribute('src');await f(p,'teile-0-by').evaluate(e=>{e.value=100;e.dispatchEvent(new Event('input',{bubbles:true}))});assert.notEqual(await p.locator('#schritt .feld img').first().getAttribute('src'),vor,'Der Ausschnitt lässt sich verschieben');await breit(p,'Bilder');await shot('bilder');await weiter(p)
   // 4 · Übersetzen: Nur was zum deutschen Text passt, wird übernommen
   const de=await p.evaluate(()=>STORYMAKER.text());await p.locator('#uebein').fill('=== text-en.txt ===\n'+de.replace('Markt vor dem Wirtshaus','Market')+'\n\n=== text-fr.txt ===\n'+de.replace(/KNOPF\n.*\n\n/,''));await p.locator('#uebnehm').click();assert.match(await p.locator('#uebsagt').innerText(),/Übernommen: Englisch[\s\S]*Französisch: Die Überschriften passen nicht[\s\S]*Erwartet: Abschnitt 1, KNOPF[\s\S]*Es fehlen noch: Spanisch/)
   // Der Auftrag nennt jede gewählte Sprache mit Dateiname, zeigt den ganzen Aufbau und endet mit dem deutschen Text
   const auftrag=()=>p.evaluate(()=>STORYMAKER.auftragUeb());let a=await auftrag();assert.doesNotMatch(a,/text-en\.txt/,'Fertiges wird nicht noch einmal bestellt');assert.match(a,/diese 9 Sprachen[\s\S]*1\. Spanisch \(Español\), Block: === text-es\.txt ===[\s\S]*9\. Japanisch[\s\S]*AUSGABEFORMAT[\s\S]*Codeblock[\s\S]*=== text-es\.txt ===\nTITEL\n\[Übersetzung\][\s\S]*Absatz 2 von 2[\s\S]*=== ENDE ===[\s\S]*DER DEUTSCHE TEXT[\s\S]*dreißig Käsestände/)
   for(const l of ['pt','zh','ru','nl','it','pl'])await p.locator(`[data-sprache="${l}"]`).uncheck();a=await auftrag();assert.match(a,/diese 3 Sprachen/);assert.doesNotMatch(a,/text-ru/);assert.match(await p.locator('#uebkop').innerText(),/3 Sprachen/);await p.locator('#uebkop').click();assert.equal(await p.locator('#uebtext').textContent(),a,'Was man ansieht, wird auch kopiert')
   // Die KI bekommt ihre Fehler genau genannt
   assert.match(await p.evaluate(()=>STORYMAKER.auftragFehler()),/nur diesen Block[\s\S]*text-fr\.txt \(Französisch\): Die Überschriften/);assert.ok(await p.locator('#uebfehl').isVisible())
   // Unsaubere Verpackung: Gerede davor, Codeblöcke, Sternchen, Rauten, Doppelpunkte, fehlende Leerzeilen, gerade Anführungszeichen. Der Wortlaut bleibt.
   const nimm=async t=>{await p.locator('#uebein').fill(t);await p.locator('#uebnehm').click();return p.locator('#uebsagt').innerText()},ueb=l=>p.evaluate(l=>new TextDecoder().decode(STORYMAKER.dateien()['text-'+l+'.txt']),l)
   const md=t=>t.replace(/^(-+ )(ABSCHNITT \d)( -+)$/gm,'## $2').replace(/^([A-Z]{4,}(?: [A-Z]+)*)$/gm,'**$1:**').replace(/\n\n(?=[„A-Za-z])/g,'\n')
   assert.match(await nimm('Gerne! Hier sind die Übersetzungen:\n\n### text-es.txt\n```text\n'+md(de).replace(/„([^“]*)“/g,'"$1"')+'\n```\n\n**Französisch (fr)**\n'+md(de)+'\n\nViel Spaß!'.replace('Viel Spaß!','')+'\n=== WEITER ==='),/Übernommen: Spanisch, Französisch/)
   const es=await ueb('es'),teile=t=>t.split('\n').filter(z=>/^[A-Z ]{4,}$|ABSCHNITT/.test(z)).join('|');assert.equal(teile(es),teile(de));assert.match(es,/«Zwei auf einmal»/);assert.doesNotMatch(es,/["*#`]/);assert.equal(await p.locator('#uebfehl').count(),0)
   // Auch die Überschriften übersetzt: Der Aufbau verrät, wohin sie gehören
   assert.match(await nimm('=== text-pl.txt ===\n'+de.replaceAll('TITEL','TYTUŁ').replaceAll('GESCHICHTE','HISTORIA').replaceAll('AUFTRAG','ZADANIE').replaceAll('KNOPF','PRZYCISK').replaceAll('DANACH','POTEM').replaceAll('ABSCHNITT','CZĘŚĆ').replace('GEGNER AM ANFANG','NA POCZĄTKU')),/Übernommen: Polnisch/);assert.equal(teile(await ueb('pl')),teile(de))
   // Genaue Fehler: ein Absatz zu wenig, abgebrochene Antwort, Auftrag statt Antwort
   assert.match(await nimm('=== text-ja.txt ===\n'+de.replace(/\n\n„Zwei auf[^\n]*/,'')),/Japanisch: Abschnitt 1, GESCHICHTE hat 1 Absatz statt 2/);assert.match(await nimm('=== text-ja.txt ===\n'+de.slice(0,de.indexOf('DANACH'))),/bricht ab[\s\S]*Abschnitt 1, DANACH/);assert.match(await nimm(a),/Auftrag, nicht die Antwort/);assert.match(await nimm('Hallo'),/keine Übersetzung/)
   // Eine einzelne Sprache geht auch ohne Kopfzeile, Dateien gehen auch
   for(const l of ['pt','zh','ru','nl','it'])await p.locator(`[data-sprache="${l}"]`).uncheck();assert.match(await nimm(de),/Übernommen: Japanisch/);await p.locator('[data-uebdatei]').setInputFiles(['pt','zh'].map(l=>({name:`text-${l}.txt`,mimeType:'text/plain',buffer:Buffer.from(de)})));await p.waitForFunction(()=>/Übernommen: Portugiesisch, Chinesisch/.test(document.querySelector('#uebsagt').textContent))
assert.match(await fehlt(p),/3 Sprachen sind noch offen/);await breit(p,'Übersetzen');await shot('uebersetzen');await weiter(p)
   // 5 · Stimmen: Rede und Erzähler getrennt, der Sprecher aus dem Satz erraten und änderbar
   assert.deepEqual(await p.evaluate(()=>STORYMAKER.sprechen(0)[1].teile.map(x=>[x.wer,x.t])),[['theo','Zwei auf einmal,'],['erzaehler','murmelt Theo, und hebt die Gabel.'],['theo','Genau so gewinnt man Figuren.']])
   assert.equal(await p.evaluate(()=>STORYMAKER.sprechen(1)[0].teile[1].wer),'lotte');await p.locator('[data-ton^="1|geschichte-1-1"]').selectOption('excited');await p.locator('[data-schritt="1"]').first().click();await p.locator('[data-teil="0"]').click();await p.locator('[data-wahl="danach|1"]').click();await p.locator('.alle [data-ist="danach|1|erna"]').click();await weiter(p);await p.locator('[data-schritt="4"]').first().click();await weiter(p);await p.locator('[data-schritt="4"]').first().click();assert.deepEqual(await p.locator('[data-echt]').allInnerTexts(),['Erzähler','Theo','Oma Erna','Lotte'],'Jede Stimme einmal');await breit(p,'Stimmen')
   // Aussehen der App: dieselben Grundwerte, ein goldener Knopf, Seitentitel in der Schrift der Geschichte, eine Figur erklärt
   assert.deepEqual(await p.evaluate(()=>{const s=getComputedStyle(document.documentElement),h=getComputedStyle(document.querySelector('#schritt h2'));return[s.getPropertyValue('--r-l').trim(),/Georgia/.test(h.fontFamily),document.querySelectorAll('#schritt .kn.go').length,document.querySelectorAll('.kopf .sagt img').length]}),['16px',true,1,1])
   // ElevenLabs: ein Text je Satz hinaus, Tondateien wieder herein, zusammengefügt wirklich so lang wie die Stücke
   const paket=await p.evaluate(()=>{const o=STORYMAKER.stimmPaket(),t=n=>new TextDecoder().decode(o[n]);return[Object.keys(o),t('saetze/03-erzaehler.txt'),t('stimmen.txt'),t('alles.txt').trim().split('\n').length]})
   assert.deepEqual(paket[0].slice(0,6),['LIES-MICH.txt','stimmen.txt','alles.txt','saetze/01-erzaehler.txt','saetze/02-theo.txt','saetze/03-erzaehler.txt']);assert.match(paket[1],/^murmelt Theo/);assert.match(paket[2],/THEO\n[\s\S]*mountain hut/);const saetze=paket[3];assert.equal(paket[0].length,saetze+3)
   const[sp]=await Promise.all([p.waitForEvent('download'),p.locator('#stimmpaket').click()]);assert.equal(sp.suggestedFilename(),'stimmen-tag-des-kaeses.zip')
   const mp3=o=>path.join(R,'inhalte/figuren',o,'stimmprobe.mp3'),stand=()=>p.locator('#tonsagt').innerText();await p.locator('[data-tondatei]:not([data-tondatei=alle])').first().setInputFiles(mp3('erzaehler'));await p.locator('[data-tonhoer]').first().waitFor();assert.match(await stand(),new RegExp('Eine Aufnahme eingesetzt\\. 1 von '+saetze))
   await p.locator('[data-tondatei=alle]').setInputFiles({name:'brief.txt',mimeType:'text/plain',buffer:Buffer.from('kein Ton')});await p.waitForFunction(()=>/keine MP3-Datei/.test(document.querySelector('#tonsagt').textContent))
   const datei=fs.readFileSync(mp3('theo'));await p.locator('[data-tondatei=alle]').setInputFiles(Array.from({length:saetze},(_,i)=>({name:String(i+1).padStart(2,'0')+'.mp3',mimeType:'audio/mpeg',buffer:datei})));await p.waitForFunction(n=>document.querySelector('#tonsagt').textContent.includes(n+' von '+n),saetze);assert.match(await stand(),/passt zu keinem Satz mehr/)
   const laenge=await p.evaluate(async()=>{const c=new OfflineAudioContext(1,44100,44100),d=async b=>(await c.decodeAudioData(b.slice().buffer)).duration,o=STORYMAKER.tonFertig(),k=Object.keys(o).find(k=>/s1-2\.mp3$/.test(k)),teile=STORYMAKER.sprechen(0)[1].teile.map(x=>STORYMAKER.TON.get([x.wer,x.ton||'',x.t].join('|')).b);let n=0;for(const t of teile)n+=await d(t);return[await d(o[k]),n,teile.length]});assert.ok(laenge[2]===3&&Math.abs(laenge[0]-laenge[1])<.3,'Alle Stücke sind zu hören: '+laenge)
   // Ein anderer Ton oder Wortlaut macht die Aufnahme ungültig. Nach dem Neuladen sind die übrigen noch da.
   await p.locator('[data-ton]').first().selectOption('dryly');assert.match(await stand(),new RegExp(saetze-1+' von '+saetze));await p.locator('[data-tondatei=alle]').setInputFiles(mp3('theo'));await p.waitForFunction(n=>document.querySelector('#tonsagt').textContent.includes(n+' von '+n),saetze);await breit(p,'Stimmen mit Aufnahmen');await shot('stimmen');await weiter(p)
   // 6 · Fertig: Die echte Prüfung des Projekts nimmt den Ordner an, und die Sprechliste passt zum Text
   assert.match(await p.locator('h2').first().innerText(),/Fertig/);await breit(p,'Fertig');await shot('fertig');assert.equal(await p.locator('#szenen').innerText(),'kaeses1 kaeses2')
   const [d]=await Promise.all([p.waitForEvent('download'),p.locator('#laden').click()]);assert.equal(d.suggestedFilename(),'tag-des-kaeses.zip')
   const dir=fs.mkdtempSync(path.join(R,'inhalte/geschichten/narrenkalender/_storymaker'));try{
    await d.saveAs(path.join(dir,'a.zip'));const sagt=execFileSync('python3',['-c',`
import sys,json,zipfile,pathlib,re
sys.path[:0]=['tools','tools/stimmen','tools/geschichten']
import inhalte as I,liste as L,paket as P
d=pathlib.Path(sys.argv[1]);z=zipfile.ZipFile(d/'a.zip');assert z.testzip() is None
for n in z.namelist():
    o,f=n.split('/',1);assert o=='tag-des-kaeses';(d/f).parent.mkdir(exist_ok=True);(d/f).write_bytes(z.read(n))
g=I.Geschichte(d);c,sag,_=g.kapitel();g.bilder();s=L.lesen(d/'sprecher.txt')
t=json.loads((d/'ton/texte.json').read_text(encoding='utf-8'));assert {k:[list(x) for x in v] for k,v in s.items()}==t,'Ton und Sprechliste';assert all((d/'ton'/(k+'.mp3')).stat().st_size>1000 for k in s)
text={}
for i,x in enumerate(c['steps'],1):
    text.update({f'{g.id}{i}-{n}':t for n,t in enumerate(x['story'],1)});text[f'{g.id}{i}-out']=x['out'];text[f'{g.id}{i}-say']=x['task']['say']
assert list(text)==list(s),(list(text),list(s))
for k in text:
    if '{n}' not in text[k]:assert P.glatt(''.join(t for _,t in s[k]))==P.glatt(text[k]),k
print(json.dumps([g.id,c['d'],c['t'],c['t_en'],[x['task'].get('th') or [x['task']['bot'],x['task']['cond'],x['task']['cf']] for x in c['steps']],c['steps'][0]['task']['goT'],sag,g.fehlende_sprachen(),(d/'bild-1.jpg').stat().st_size<I.MAX_BILD,s[g.id+'1-out'][1][0],s[g.id+'2-1'][1]],ensure_ascii=False))`,dir],{cwd:R,encoding:'utf8'})
    const j=JSON.parse(sagt);assert.deepEqual(j.slice(0,3),['kaeses',[5,12],'Tag des Käses']);assert.deepEqual(j[4],[['fork'],['lotte',{caps:4},'Gewinnen und mindestens 4-mal schlagen.']]);assert.equal(j[5],'Zwei Rätsel lösen');assert.deepEqual(j[6].kaeses2.start,['Finger weg vom Käse!']);assert.equal(j[7].length,3);assert.deepEqual(j.slice(8),[true,'erna',['lotte','[excited] Wer gewinnt, darf anschneiden!,']])
   }finally{fs.rmSync(dir,{recursive:true,force:true})}
   // Alles übersteht ein Neuladen. Nichts ging ins Internet.
   await p.waitForTimeout(400);await p.reload();for(let i=0;i<100&&!await f(p,'titel').inputValue();i++)await p.waitForTimeout(50);assert.equal(await f(p,'titel').inputValue(),'Tag des Käses');assert.equal(await p.evaluate(()=>STORYMAKER.pruefen().flat().length),0);await p.waitForFunction(()=>STORYMAKER.TON.size>5)
   // Vorschau: wie in der App, am Handy über einen Knopf
   if(width<900){assert.equal(await p.locator('#tele').isVisible(),false);await p.locator('#wechselkn').click()}
   assert.match(await p.locator('#tele').innerText(),/Narrenkalender · 12\. Mai[\s\S]*Tag des Käses[\s\S]*Alex[\s\S]*Zwei Rätsel lösen/i);await breit(p,'Vorschau');await shot('vorschau');await p.locator('[data-vteil="1"]').click();assert.match(await p.locator('#tele').innerText(),/Finger weg[\s\S]*Gegen Lotte antreten/)
   assert.deepEqual(errors,[]);assert.deepEqual(netz,[],'Nichts verlässt das Gerät')
  }finally{await ctx.close()}}))
 // Eine früher gespeicherte Geschichte mit „lacht Theo. sagt Theo.“ wird beim Öffnen berichtigt
 const alt=await browser.newPage();try{await alt.goto(pathToFileURL(path.join(R,'tools/storymaker.html')).href);await alt.evaluate(m=>{const b=(wer,t,zusatz,an)=>({wer,t,ton:'',zusatz,an}),teil=(geschichte,...B)=>({titel:'A',geschichte,art:{geschichte:'blasen',danach:'blasen'},blasen:{geschichte:B,danach:[b('erzaehler','','auto',false)]}});localStorage.setItem(m,JSON.stringify({titel:'Alt',teile:[teil('„Na gut“, lacht Theo. sagt Theo.',b('theo','Na gut,','lacht',false),b('erzaehler','sagt Theo.','',true)),teil('„Na gut“, sagt Theo.\n\nTheo grinst.',b('theo','Na gut','auto',false),b('erzaehler','Theo grinst.','auto',false))]}))},'schachtrainer-storymaker');await alt.reload()
  const t=await alt.evaluate(()=>STORYMAKER.text());assert.match(t,/„Na gut“, lacht Theo\.(\n|$)/);assert.doesNotMatch(t,/lacht Theo\. sagt/);assert.match(t,/„Na gut“, sagt Theo\.\s+[\s\S]*Theo grinst\./)}finally{await alt.close()}
 console.log('PASS: Storymaker führt zu einem Ordner, den die Prüfung annimmt, drei Breiten, ohne Internet')
}
