/* Reproducible UCI audit. Node only, bundled WASM, no network. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),{spawn}=require('node:child_process'),{Chess}=require('../src/vendor/chess.js')
const assert=require('node:assert/strict')
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8')
function bank(file,name){
 const s=read('src/app/'+file+'.js'),start=s.indexOf('const '+name+'=')+name.length+7
 const open=s[start],end=name==='ENDG'?s.indexOf('];',start)-1:s.indexOf('\n'+(open==='['?']':'}'),start)
 return vm.runInNewContext('('+s.slice(start,end+2)+')',{}, {timeout:1000})
}
function move(g,u){
 const m=g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]})
 assert.ok(m,'Illegal '+u+' '+g.fen());return m
}
function catalog(){
 const rows=new Map(),add=(fen,u,limit,id)=>{
  const k=fen+' '+u
  if(!rows.has(k))rows.set(k,{fen,u,limit,id})
 }
 for(const d of JSON.parse(read('src/openings.json')))for(const l of d.lines){
  const g=new Chess()
  l.uci.forEach((u,i)=>{
   assert.equal(g.fen().split(' ')[0],l.fen[i],l.name)
   add(g.fen(),u,50,l.name+' '+(i+1));move(g,u)
  })
 }
 for(const [id,[pos,steps,goal,reply]] of Object.entries(bank('50-study','STUDY_BANK'))){
  const g=new Chess(),fen=pos+' - - 0 1'
  assert.ok(g.load(fen),id)
  for(const [i,u] of [steps].flat().entries()){
   if(!(i%2)&&goal!=='hold')add(g.fen(),u,30,id)
   move(g,u)
  }
  if(/^mate/.test(goal))assert.ok(g.in_checkmate(),id)
  if(reply)move(g,reply)
 }
 for(const o of bank('52b-offen-daten','OPEN_MORE')){
  for(const u of o.ok){const g=new Chess(o.fen);move(g,u);add(o.fen,u,30,o.id)}
  const g=new Chess(o.fen);move(g,o.wrong);if(o.reply)move(g,o.reply)
 }
 for(const e of bank('13-endspiele','ENDG')){
  for(const fen of [e.fen,...e.more||[]]){const g=new Chess();assert.ok(g.load(fen)&&g.moves().length,e.id+' '+fen)}
 }
 return [...rows.values()]
}
function accepted(best,actual,limit,unique=false,second=null){
 if(!best||!actual)return false
 if(unique&&(!second||second.type!=='cp'||best.type!=='cp'||best.n-second.n<150))return false
 return best.type===actual.type&&(best.type==='mate'?best.n===actual.n:best.n-actual.n<=limit)
}
async function audit(rows,depth,output){
 const child=spawn(process.execPath,[path.join(__dirname,'../js/stockfish-19-lite-single.js')])
 const rl=require('node:readline').createInterface({input:child.stdout})
 function send(s){child.stdin.write(s+'\n')}
 function until(cmd,pattern){
  return new Promise((ok,fail)=>{
   const lines=[],timeout=setTimeout(()=>fail(Error('UCI timeout '+cmd)),90000)
   function on(line){lines.push(line);if(pattern.test(line)){clearTimeout(timeout);rl.off('line',on);ok(lines)}}
   rl.on('line',on);send(cmd)
  })
 }
 async function scan(fen,u){
  send('ucinewgame');await until('isready',/^readyok/)
  send('position fen '+fen)
  const lines=await until('go depth '+depth+(u?' searchmoves '+u:''),/^bestmove/)
  const score=lines.reverse().map(l=>l.match(/^info depth (\d+).*? score (cp|mate) (-?\d+) nodes .*? pv (\S+)/)).find(Boolean)
  assert.ok(score&&(+score[1]>=depth||score[2]==='mate')&&(!u||score[4]===u),fen+' '+u)
  return {type:score[2],n:+score[3],u:score[4]}
 }
 try{
  await until('uci',/^uciok/);send('setoption name Hash value 16')
  const seen=new Map(),results=[]
  for(const r of rows){
   const best=seen.get(r.fen)||await scan(r.fen)
   seen.set(r.fen,best)
   const actual=r.u===best.u?best:await scan(r.fen,r.u)
   const result={...r,depth,best,actual,ok:accepted(best,actual,r.limit)}
   results.push(result)
   if(output)fs.appendFileSync(output,JSON.stringify(result)+'\n')
  }
  return results
 }finally{send('quit');child.kill()}
}
module.exports={catalog,accepted,move,audit}
if(require.main===module){
 const rows=catalog()
 console.log(rows.length+' legal candidates')
 if(process.argv.includes('--full')||process.argv.includes('--smoke')){
  const sample=process.argv.includes('--smoke'),out=process.argv[process.argv.indexOf('--out')+1]
  const file=process.argv.includes('--out')?out:null
  if(file)fs.writeFileSync(file,'')
  audit(sample?rows.slice(0,3):rows,18,file).then(res=>{
   const errors=res.filter(x=>!x.ok)
   console.log(errors.length+' outside tolerance / '+res.length)
   if(errors.length)process.exitCode=1
  })
 }
}
