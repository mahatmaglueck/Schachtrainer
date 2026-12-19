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
const part=read('src/app/11b-partiewerkzeuge.js')
let text='',calls=0,errors=0
const d={id:19,rev:1,created:1767225600,white:'A',black:'B',uci:['e2e4'],result:'*'}
const env={Chess,mvUci:(g,u)=>g.move({from:u.slice(0,2),to:u.slice(2)}),window:{__NC:{archive:true,uid:'u',webroot:''}},
 ls:{set(){}},T:x=>x,$:()=>null,setTimeout:()=>{},stErr:()=>errors++,
 fetch:async(url,opt)=>{
  assert.ok(url.endsWith('/Schachtrainer/Partien/2026/01/Match-19.pgn'))
  if(opt.method==='PUT'){
   if(!text)assert.equal(opt.headers['If-None-Match'],'*')
   else assert.equal(opt.headers['If-Match'],'tag')
   text=opt.body;calls++
  }
  return {ok:!!text,status:text?200:404,headers:{get:k=>k==='ETag'?'tag':null},text:async()=>text}
 }}
vm.runInNewContext(part.slice(part.indexOf('function mtPGN'),part.indexOf('async function mtFile'))+read('src/archive.js'),env)
;(async()=>{
 const run=env.pgnArchiveClient(async()=>({matches:[d],more:false,next:-1}))
 await run(true);await run(true);assert.equal(calls,1)
 d.uci.push('e7e5');await run(true);assert.equal(calls,2)
 assert.ok(text.includes('1. e4 e5 *'))
 text=text.replace('e4','e4 {extern}');d.uci.push('g1f3')
 await run(true);assert.equal(calls,2);assert.equal(errors,1)
 const phases=[]
 env.setTimeout=(fn,ms)=>{if(ms!==600)fn()}
 const split=env.pgnArchiveClient(async(_,opt)=>{
  const {games}=JSON.parse(opt.body);phases.push(games)
  if(phases.length===1)throw Object.assign(Error('locked'),{status:423})
  if(games)return {more:phases.length===2,next:-1,matches:[]}
  throw Object.assign(Error('archive.private'),{status:409})
 })
 await split(true)
 assert.deepEqual(phases,[true,true,true,false]);assert.equal(errors,2)
 console.log('PGN-Dateiaktion, Kommentare und Archiv synchronisiert')
})().catch(e=>{console.error(e);process.exitCode=1})
