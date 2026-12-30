/* Schreibt docs/neckereien.md: die Tabelle der Neckereien zwischen zwei Trainern (Ticket 249), lesbar aus den Texten in l10n/texts.csv.
   Aufruf: node tools/neckereien.cjs --schreiben */
'use strict'
const fs=require('node:fs'),path=require('node:path'),W=path.join(__dirname,'..'),ZIEL=path.join(W,'docs/neckereien.md')
const NAME={gustav:'Gustav',erna:'Erna',theo:'Theo',fridolin:'Fridolin',irina:'Irina'},ANLASS={eroeffnung:'Eröffnung',schach:'Zug: Schach',rochade:'Zug: Rochade',schlag:'Zug: etwas geschlagen',feld:'Feld: d4, d5, e4, e5',ende:'Ende'}
// Deutsche Texte unter zc.…, auch in Anführungszeichen
function texte(){const T={};for(const z of fs.readFileSync(path.join(W,'l10n/texts.csv'),'utf8').split('\n')){const m=/^(zc\.[\w.]+),(?:"((?:[^"]|"")*)"|([^,]*)),/.exec(z);if(m)T[m[1]]=(m[2]??m[3]).replaceAll('""','"')}return T}
function tabelle(){
 const T=texte(),zeile=(...x)=>`| ${x.join(' | ')} |`,L=[],setz=(t,n)=>t.replaceAll('{n}',n)
 for(const k of Object.keys(ANLASS))for(const a in NAME)L.push(zeile(NAME[a],'alle',ANLASS[k],T[`zc.${k}.${a}`],k==='ende'?'':'siehe unten'))
 for(const k of Object.keys(T)){const m=/^zc\.paar\.(\w+)\.(\w+)$/.exec(k);if(m)L.push(zeile(NAME[m[1]],NAME[m[2]],'später im Durchgang',setz(T[k],NAME[m[2]]),setz(T[k+'.a'],NAME[m[1]])))}
 const A=Object.keys(NAME).flatMap(a=>[1,2].map(i=>zeile(NAME[a],T[`zc.antwort.${a}.${i}`])))
 return `# Neckereien zwischen zwei Trainern

Lernt ihr zu zweit und habt verschiedene Trainer, necken sich die beiden ab und zu. Was sie sagen, steht in dieser Tabelle. Die Texte liegen in elf Sprachen in \`l10n/texts.csv\` unter \`zc.\`, das Programm dazu ist \`src/app/73k-zweitrainer.js\`. Diese Datei schreibt \`node tools/neckereien.cjs --schreiben\`.

- **Wann:** Einmal nach dem dritten bis fünften Zug, passend zu dem, was gerade geschah, einmal später zwischen genau diesen beiden, und ein letztes Wort am Ende. Die Antwort kommt nach dem nächsten Zug.
- **Wer anfängt:** Der Trainer der Person, die eben gezogen hat.
- **Wann nicht:** Neben einem Fehler, einer offenen Frage oder beim Fallenstellen.
- **Platzhalter:** \`{n}\` ist der andere Trainer, \`{e}\` die Eröffnung, \`{f}\` das Feld.

| Trainer 1 | Trainer 2 | Anlass | Satz | Antwort |
|---|---|---|---|---|
${L.join('\n')}

## Antworten auf Eröffnung, Zug und Feld

| Trainer 2 | Antwort |
|---|---|
${A.join('\n')}
`}
module.exports={tabelle,ZIEL}
if(require.main===module&&process.argv.includes('--schreiben')){fs.writeFileSync(ZIEL,tabelle());console.log('geschrieben: docs/neckereien.md')}
