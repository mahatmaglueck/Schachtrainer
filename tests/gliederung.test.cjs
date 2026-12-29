// Beide Einstellungsseiten: Was zusammengehört, steht zusammen. Neue Felder brauchen hier einen festen Platz.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8')
const outline=(html,re)=>html.split('<h3').slice(1).map(x=>[/>([^<]+)<\/h3>/.exec(x)[1],...[...x.matchAll(re)].map(m=>m[1])])
test('Persönliche Einstellungen',()=>{
 const php=read('templates/personal.php'),html=php.split('<style>')[0]
 assert.deepEqual(outline(html,/data-k="(\w+)"|(?!)/g).map(([h,...k])=>[h,[...new Set(k)].join(' ')]),[['Training','planMinutes coachOn coach zughilfe zugtiefe solve'],['Darstellung','lang pieces fx zen'],['Töne und Stimmen','sound voices'],['Reise und Geschichten','hjlock stgall'],['Spielkonten und Partien','chesscom'],['Benachrichtigungen',''],['Was andere sehen','pub prof'],['Hilfe und Fragen',''],['Protokoll und Zurücksetzen','']])
 const part=h=>html.split('<h3').find(x=>x.includes('>'+h+'</h3>'))
 for(const [h,ids] of [['Darstellung',['id="stp-motion"','id="stp-lookt"']],['Reise und Geschichten',['id="stp-packs"','id="stp-stories"']],['Spielkonten und Partien',["$go('acc')","$go('imp')","$go('sync')","$_['pgn']","$go('expo')"]],['Benachrichtigungen',['id="bellSettings"']],['Hilfe und Fragen',['wiki/H%C3%A4ufige-Fragen','discussions/categories/q-a']],['Protokoll und Zurücksetzen',["$go('log')","$go('reset')"]]])for(const id of ids){assert.ok(part(h).includes(id),h+': '+id);assert.equal(html.split(id).length,2,id+' genau einmal')}
 // Jede Sprache der App steht zur Wahl.
 const langs=read('l10n/texts.csv').split('\n')[0].trim().split(',').slice(1);assert.equal(langs.length,11);for(const l of langs)assert.match(php,new RegExp(`'${l}' => '`),'Sprache '+l)
 assert.match(php,/#stp-msg:not\(:empty\)\{position:sticky/,'„Gespeichert“ bleibt im Bild')
})
// Was für alle auf der Nextcloud gilt, braucht Adminrechte. Nextcloud prüft sie, solange weder NoAdminRequired noch PublicPage dabeisteht.
test('Nur die Verwaltung lädt und ändert für alle',()=>{
 const dir=path.join(__dirname,'../lib/Controller'),methods=php=>[...php.matchAll(/((?:^[ \t]*#\[[^\n]*\n)+)[ \t]*public function (\w+)\([\s\S]*?(?=^[ \t]*(?:\/\*\*|#\[|p\w+ function)|(?![\s\S]))/gm)].map(m=>({head:m[1],name:m[2],body:m[0]}))
 const offen=m=>/NoAdminRequired|PublicPage/.test(m.head),fuerAlle=m=>/->askStories\(|stories->load\(|order->load\(|matches->load\(|->config->(?:set(?:App)?Value|delete(?:Key|AppValue))/.test(m.body)
 const verstoss=php=>methods(php).filter(m=>offen(m)&&(/\/api\/admin\//.test(m.head)||fuerAlle(m))).map(m=>m.name)
 for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('Controller.php')))assert.deepEqual(verstoss(read('lib/Controller/'+f)),[],f)
 const story=read('lib/Controller/StoryController.php'),voice=read('lib/Controller/VoiceController.php'),world=read('lib/Controller/WorldController.php')
 assert.deepEqual([story,voice,world].map(s=>methods(s).filter(fuerAlle).map(m=>m.name)),[['load'],['load'],['load']])
 // Gegenprobe: Ein Attribut zu viel, und jeder könnte laden.
 assert.deepEqual(verstoss(story.replace("\t#[FrontpageRoute(verb: 'POST'","\t#[NoAdminRequired]\n\t#[FrontpageRoute(verb: 'POST'")),['load'])
 assert.doesNotMatch(read('js/personal.js')+read('templates/personal.php'),/stp-stories-load|method: 'POST'|api\/admin/)
})
test('Verwaltung',()=>{
 const html=read('templates/admin.php'),O=outline(html,/<(?:input|button|select) id="st-([\w-]+)"/g).map(([h,...k])=>[h,k.join(' ')])
 assert.deepEqual(O,[['Engine (optional)','engine-url engine-key engine-test gm-players gm-load'],['Partien auswerten','an tb sf ms budget'],['KI-Trainer','ai-test ai ai-limit save'],['Stimmen','voice-load'],['Rätsel, Geschichten und WM-Partien','wm-load'],['Übersetzungen','l10n-lang l10n-q l10n-only l10n-save l10n-csv']])
 // Alles, was der Knopf speichert, steht über ihm.
 const js=read('js/admin.js'),body=/const body = \{([\s\S]*?)\}\n/.exec(js)[1],at=html.indexOf('id="st-save"')
 for(const [,id] of body.matchAll(/\$\('(st-[\w-]+)'\)/g))assert.ok(html.indexOf(`id="${id}"`)<at&&html.includes(`id="${id}"`),id+' steht über „Speichern“')
 assert.match(html,/st-savebar[\s\S]*Speichert Engine, Auswertung und KI-Trainer/)
})
// GitHub zeigt auf der Startseite .github/README vor README.md. Lag dort eine Notiz, sah niemand mehr die richtige.
test('README auf GitHub',()=>{
 assert.deepEqual(fs.readdirSync(path.join(__dirname,'../.github')).filter(f=>/^readme/i.test(f)),[])
 const md=read('README.md'),files=[...md.matchAll(/(?:\]\(|src(?:set)?=")(screenshots\/[^)"]+)/g)].map(m=>m[1])
 assert.ok(files.length>=10);for(const f of new Set([...files,...[...read('appinfo/info.xml').matchAll(/main\/(screenshots\/[^<]+)</g)].map(m=>m[1])]))assert.ok(fs.existsSync(path.join(__dirname,'..',f)),f+' fehlt')
 // Sprungmarken im Text gibt es wirklich
 const anchors=new Set([...md.matchAll(/^#+ (.+)$/gm)].map(m=>m[1].toLowerCase().replace(/[^\p{L}\p{N} -]/gu,'').replaceAll(' ','-')))
 for(const [,a] of md.matchAll(/\]\(#([^)]+)\)/g))assert.ok(anchors.has(a),'Sprungmarke '+a)
})
// Die Adresse kannte nur die ersten fünf Strukturen, die übrigen blieben ohne Großmeisterpartien und ohne Meldung.
test('Jede Bauernstruktur erreicht die Engine',()=>{
 const src=read('src/app/66b-bauern.js'),keys=[...src.slice(src.indexOf('const BS =')).matchAll(/^ *(?:\{ )?k: '([a-z]+)'/gm)].map(m=>m[1])
 const rule=/api\/gm\/struct\/\{k\}', requirements: \['k' => '([^']+)'\]/.exec(read('lib/Controller/GmController.php'))[1]
 assert.ok(new Set(keys).size>=12);for(const k of keys)assert.match(k,new RegExp(`^(?:${rule})$`),k)
 for(const k of ['../x','a/b','A1'])assert.doesNotMatch(k,new RegExp(`^(?:${rule})$`))
 const known=[...read('engine/app/gm.py').matchAll(/return "([a-z]+)", side/g)].map(m=>m[1]);assert.deepEqual([...new Set(known)].sort(),[...new Set(keys)].sort())
})
// Der Server verlangte immer Deutsch, die App die eigene Sprache.
test('Die KI antwortet in der Sprache der App',()=>{
 const list=s=>Object.fromEntries([...s.matchAll(/["']?(\w\w)["']?(?: =>|:) ?["']([A-ZÄÖÜa-zäöüß ()]+)["']/g)].map(m=>[m[1],m[2]]))
 const app=list(/const AILN = \{([^}]+)\}/.exec(read('src/app/01-sprachen.js'))[1]),php=read('lib/Controller/ApiController.php'),py=read('engine/app/main.py')
 assert.equal(Object.keys(app).length,10);assert.deepEqual(list(/AI_LANGS = \[([^\]]+)\]/.exec(php)[1]),app);assert.deepEqual(list(/AI_LANGS = \{([^}]+)\}/.exec(py)[1]),app)
 for(const s of [php,py])assert.doesNotMatch(s,/"Antworte auf Deutsch/)
 assert.match(read('src/server_shim.js'),/tools, lang: /)
})
// Nextcloud merkt sich Einstellungen einige Sekunden. Wer beim Laden nebenbei schreibt, ohne frisch nachzusehen, trifft einen Eintrag, den ein anderer Aufruf gerade angelegt hat.
test('Dienste sehen frisch nach, bevor sie eine Einstellung schreiben',()=>{
 const blind=s=>s.split(/\n\t(?=(?:public|protected|private|abstract|static)\b)/).filter(f=>/config->setValue\w+\(/.test(f)&&!/clearCache\(\)[^]*config->setValue\w+\(/.test(f)).map(f=>f.split('\n')[0])
 const dir=path.join(__dirname,'../lib/Service');for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.php')))assert.deepEqual(blind(fs.readFileSync(path.join(dir,f),'utf8')),[],f)
 assert.equal(blind('\n\tpublic function x(): void {\n\t\t$this->config->setValueInt(1);').length,1)
})
// Wer Auswahl, Tipp und Fehlerfeld einzeln löscht, vergisst leicht eins. Dann bleibt ein Feld der alten Stellung markiert.
test('Das Brett wird mit boardClear geleert, nicht Stück für Stück',()=>{
 const einzeln=s=>/\b(sel|hintSq|errSq) = null;\s*(sel|hintSq|errSq) = null|(hintSq = errSq|errSq = hintSq|sel = hintSq) = null/.test(s.replace(/function boardClear\(\) \{[^}]*\}/,''))
 for(const f of fs.readdirSync(path.join(__dirname,'../src/app')))assert.equal(einzeln(read('src/app/'+f)),false,f)
 assert.ok(einzeln('sel = null;\n  hintSq = null;'));assert.ok(!einzeln('sel = null;\n  draw();'))
})
