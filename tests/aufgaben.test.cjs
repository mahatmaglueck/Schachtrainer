// Was der Dozent wählen kann, muss der Server annehmen, und umgekehrt: Tasks.php und die App zählen dasselbe.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const lies=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8'),php=lies('lib/Service/Tasks.php'),app=lies('src/app/65d-dozenten.js')
const zahl=n=>+new RegExp(`const ${n} = (\\d+)`).exec(php)[1],worte=s=>[...s.matchAll(/'([\w]+)'/g)].map(m=>m[1])
test('Endspiele',()=>{const quelle=lies('src/app/13-endspiele.js');const teil=quelle.slice(quelle.indexOf('const ENDG'));const app=[...teil.slice(0,teil.indexOf('\n];')).matchAll(/^\s+id: '(\w+)'/gm)].map(m=>m[1]);assert.ok(app.length>=7);assert.deepEqual(worte(/const ENDS = \[([^\]]+)/.exec(php)[1]).sort(),app.sort())})
test('Lernkarten',()=>assert.equal(zahl('SKILLS'),JSON.parse(lies('data/skills.json')).length??Object.keys(JSON.parse(lies('data/skills.json'))).length))
test('Taktikthemen kennt der Server',()=>{const themen=worte(/THEMES = \[([\s\S]*?)\];/.exec(lies('lib/Service/Puzzles.php'))[1]),wahl=worte(/tac: \(\) => \[([\s\S]*?)\]/.exec(app)[1]);assert.ok(wahl.length>=15);for(const t of wahl)assert.ok(themen.includes(t),t)})
test('Anzahlen und Texte',()=>{for(const n of /DZ_ZAHL = \[([\d, ]+)\]/.exec(app)[1].split(',').map(Number))assert.ok(n>=1&&n<=10);const csv=lies('l10n/texts.csv');for(const t of worte(/tac: \(\) => \[([\s\S]*?)\]/.exec(app)[1]))assert.ok(csv.includes(`\ntheme.${t},`),t)})
