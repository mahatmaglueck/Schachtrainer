/* Die Tabelle der Neckereien (Ticket 249) stimmt mit den Texten überein und hat keine Lücke. */
'use strict'
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),{tabelle,ZIEL}=require('../tools/neckereien.cjs')
test('docs/neckereien.md ist aktuell und vollständig',()=>{const t=tabelle();assert.equal(fs.readFileSync(ZIEL,'utf8'),t,'node tools/neckereien.cjs --schreiben');assert.ok(!/undefined/.test(t));assert.equal((t.match(/später im Durchgang/g)||[]).length,10)})
