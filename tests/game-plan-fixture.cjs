// Zwei betroffene Partien, darunter eine mit mehreren Schlagmöglichkeiten.
module.exports=function gamePlanFixture(){
 TV.data={games:[1,2,3].map(id=>({id,my_color:id===1?'w':'b',played_at:Math.floor(Date.now()/1000)-id*86400,
  summary:{src:id===2?'app':'server',ph:{o:[0,0,0,8]},mot:{hang:[0,2,1,0][id],mate:0,mated:0,other:0}}}))}
 TV.sk=null
 ls.set('ot-training-events','null')
 ls.set('ot-today','null')
 const plan=tdPlan().P
 for(const task of plan.tasks){
  if(task.id==='tac')break
  task.done=true
 }
 ls.set('ot-today',JSON.stringify(plan))
 if(view!=='heute')setView('heute')
 tdRender()
 const reason=T('focus.game.hang',{n:2,m:3,theme:tvTheme('hangingPiece')})
 if(document.querySelector('.tdsay p')?.textContent!==reason)throw Error('Partiebegründung fehlt: '+reason)
 return reason
}
