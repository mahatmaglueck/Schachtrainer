/* Quellbereiche statt Neuschreiben: Varianten, Tags, Uhren und weitere Partien bleiben erhalten. */
function pgnParts(source){
 if(source.length>2097152)throw Error('PGN')
 const games=[]
 let depth=0,game=null
 const tokens=/\s+|\[(\w+)\s+"((?:\\.|[^"\\])*)"\s*\]|\{[^}]*\}|;[^\n\r]*|[()]|\$\d+|\d+\.{1,3}|\.{3}|[^\s{}();[\]$]+/gy
 while(tokens.lastIndex<source.length){
  const token=tokens.exec(source)
  if(!token)throw Error('PGN')
  const [s,key,value]=token
  if(!s.trim())continue
  if(s==='('){depth++;continue}
  if(s===')'){if(--depth<0)throw Error('PGN');continue}
  if(depth||s[0]==='$'||/^(?:\d+)?\.+$/.test(s)||/^[?!]+$/.test(s))continue
  const comment=s[0]==='{'||s[0]===';'
  if(!game||(!comment&&(game.end||key&&(game.steps.length>1||key==='Event'&&game.tags.Event!=null)))){
   if(games.length>=1000)throw Error('PGN')
   game={tags:Object.create(null),steps:[{pos:token.index,notes:[]}]}
   games.push(game)
  }
  const last=game.steps.at(-1)
  if(key){game.tags[key]=value.replace(/\\(["\\])/g,'$1');last.pos=tokens.lastIndex}
  else if(comment)last.notes.push({start:token.index,end:tokens.lastIndex,text:(s[0]===';'?s.slice(1):s.slice(1,-1)).trim()})
  else if(/^(1-0|0-1|1\/2-1\/2|\*)$/.test(s))game.end=s
  else{
   if(game.steps.length>1500)throw Error('PGN')
   game.steps.push({san:s,pos:tokens.lastIndex,notes:[]})
  }
 }
 if(depth||!games.length||games.some(g=>g.steps.length===1&&!Object.keys(g.tags).length&&!g.end))throw Error('PGN')
 return games
}
function pgnReplay(game){
 const g=new Chess()
 if(game.tags.FEN&&!g.load(game.tags.FEN))throw Error('FEN')
 for(const step of game.steps){
  if(step.san){
   const turn=g.turn(),number=g.fen().split(' ')[5]
   const m=g.move(step.san.replace(/[?!]+$/,'').replace(/^0-0(-0)?/,s=>s.replace(/0/g,'O')),{sloppy:true})
   if(!m)throw Error('PGN')
   step.label=number+(turn==='w'?'. ':'… ')+m.san
   step.last=m.from+m.to
  }
  step.fen=g.fen()
 }
}
function pgnChange(source,step,n,text){
 if(/[{}]/.test(text))throw Error('PGN')
 const note=step.notes[n],at=note?note.start:step.pos
 const gap=note?'':step.san?' ':source.includes('\r\n')?'\r\n\r\n':'\n\n'
 return source.slice(0,at)+(text.trim()?gap+'{'+text.trim()+'}'+(note?'':' '):'')+source.slice(note?note.end:at)
}
