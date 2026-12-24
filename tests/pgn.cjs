const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const {Chess}=require('../src/vendor/chess.js')
const read=file=>fs.readFileSync(file,'utf8')
const source='[Event "Test"]\r\n[White "Vera"]\r\n\r\n1. e4 {Plan} e5 $1 (1... c5 {Variante}) 2.Nf3 ;Kommentar\r\nNc6 *\r\n\r\n[Event "B"]\n1.d4 d5 *'
const scope=vm.createContext({Chess})
vm.runInContext(read('src/pgn-reader.js'),scope)
const games=scope.pgnParts(source)
games.forEach(scope.pgnReplay)
assert.equal(games.length,2)
assert.equal(games[0].steps[3].notes[0].text,'Kommentar')
assert.equal(scope.pgnChange(source,games[0].steps[1],0,'Idee'),source.replace('{Plan}','{Idee}'))
assert.equal(scope.pgnChange(source,games[0].steps[2],-1,'Zwei'),source.replace('e5','e5 {Zwei} '))
assert.throws(()=>scope.pgnChange(source,games[0].steps[1],0,'} e6 {'))
assert.throws(()=>scope.pgnReplay(scope.pgnParts('1. e6 *')[0]))
const view=read('templates/pgn.html')
assert.match(view,/Chessground\(board.firstElementChild/)
// Alle zwölf Figuren der eigenen Sätze: Regel und Bild müssen in der Datei stehen, der fremde Satz nicht.
for(const [c,color] of [['w','white'],['b','black']])for(const [k,role] of Object.entries({k:'king',q:'queen',r:'rook',b:'bishop',n:'knight',p:'pawn'})){
 assert.ok(view.includes(`.cg-wrap piece.${color}.${role},`)&&view.includes(`background-image:var(--pc-${c}${k})`),color+' '+role)
 assert.equal(view.split(`--pc-${c}${k}:url("data:image/svg+xml,`).length-1,3,'Je Satz ein Bild: '+c+k)
}
assert.doesNotMatch(view,/piece\.\w+\.(?:white|black)\s*\{/)
assert.match(view,/\.cgb coords.files/)
assert.equal(games[0].steps[1].last,'e2e4')
for(const m of view.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g))new vm.Script(m[1])
const window={},location={assign:url=>{location.url=url}}
vm.runInNewContext(read('js/st-pgn.js'),{window,location})
const node={basename:'Vera.PGN',path:'/A & B/Vera.PGN',permissions:1}
const a=window._nc_fileactions[0]
assert.equal(window._nc_files_scope.v4_0.fileActions.get(a.id),a)
assert.ok(a.enabled([node])&&a.enabled({nodes:[node]}))
assert.ok(!a.enabled([{...node,basename:'Vera.pgn.txt'}])&&!a.enabled([node,node]))
assert.ok(!a.enabled([node],{id:'trashbin'}))
a.exec({nodes:[node]})
assert.deepEqual(JSON.parse(decodeURIComponent(location.url.split('#')[1])),[node.path,false])
assert.doesNotMatch(read('templates/frame.html'),/api\/archive|pgnArchiveClient/)
console.log('PGN-Reader und Dateien-Aktion OK')
