// Nach 1. f3 e5 2. g4 kann Schwarz mit Dh4 mattsetzen. Die Testpartie spielt stattdessen Sc6.
module.exports=function reviewFixture(){
 const error=loadGame('[Event "Test"]\n[White "Ada"]\n[Black "Ben"]\n[Result "*"]\n\n1. f3 e5 2. g4 Nc6 *')
 if(error)throw Error(error)
 GV.my='b';GV.myKnown=true;GV.op=null
 GV.an=['f2f3','e7e5','g2g4','d8h4','e2e4'].map((best,i)=>({
  cp:i===3?null:0,mate:i===3?-1:null,best,pv:[best],depth:16,src:'Stockfish'
 }))
 classify()
 setView('game')
 openZen(true)
}
