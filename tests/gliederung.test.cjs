// Beide Einstellungsseiten: Was zusammengehört, steht zusammen. Neue Felder brauchen hier einen festen Platz.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8')
const outline=(html,re)=>html.split('<h3').slice(1).map(x=>[/>([^<]+)<\/h3>/.exec(x)[1],...[...x.matchAll(re)].map(m=>m[1])])
test('Persönliche Einstellungen',()=>{
 const php=read('templates/personal.php'),html=php.split('<style>')[0]
 assert.deepEqual(outline(html,/data-k="(\w+)"|(?!)/g).map(([h,...k])=>[h,[...new Set(k)].join(' ')]),[['Training','planMinutes coachOn coach solve'],['Darstellung','lang pieces fx zen'],['Töne und Stimmen','sound voices'],['Reise und Geschichten','hjlock stgall'],['Spielkonten und Partien','chesscom'],['Benachrichtigungen',''],['Was andere sehen','pub prof'],['Protokoll und Zurücksetzen','']])
 const part=h=>html.split('<h3').find(x=>x.includes('>'+h+'</h3>'))
 for(const [h,ids] of [['Darstellung',['id="stp-motion"','id="stp-lookt"']],['Reise und Geschichten',['id="stp-packs"','id="stp-stories"']],['Spielkonten und Partien',["$go('acc')","$go('imp')","$go('sync')","$_['pgn']","$go('expo')"]],['Benachrichtigungen',['id="bellSettings"']],['Protokoll und Zurücksetzen',["$go('log')","$go('reset')"]]])for(const id of ids){assert.ok(part(h).includes(id),h+': '+id);assert.equal(html.split(id).length,2,id+' genau einmal')}
 // Jede Sprache der App steht zur Wahl.
 const langs=read('l10n/texts.csv').split('\n')[0].trim().split(',').slice(1);assert.equal(langs.length,11);for(const l of langs)assert.match(php,new RegExp(`'${l}' => '`),'Sprache '+l)
 assert.match(php,/#stp-msg:not\(:empty\)\{position:sticky/,'„Gespeichert“ bleibt im Bild')
})
test('Verwaltung',()=>{
 const html=read('templates/admin.php'),O=outline(html,/<(?:input|button|select) id="st-([\w-]+)"/g).map(([h,...k])=>[h,k.join(' ')])
 assert.deepEqual(O,[['Engine (optional)','engine-url engine-key engine-test gm-players gm-load'],['Partien auswerten','an tb sf ms budget'],['KI-Trainer','ai-test ai ai-limit save'],['Stimmen','voice-load'],['Rätsel und Geschichten',''],['Übersetzungen','l10n-lang l10n-q l10n-only l10n-save l10n-csv']])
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
