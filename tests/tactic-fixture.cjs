// Gemeinsamer Testfall für Browser und DOM mit synthetischen Ergebnissen.
module.exports=function tacticFixture(){
 // Gestern gespielt, sonst gehört der Tag einer Partie.
 HJ.s.eloH=[{t:Date.now()-864e5,r:800,o:'lotte',s:1}]
 const previous={p:TC.p,focus:TC.focus,hinted:TC.hinted,help:TC.help}
 const attempt=(id,hint,ok,from)=>{
  Object.assign(TC,{p:{id,themes:'fork middlegame'},focus:'fork',hinted:hint,help:false})
  tacRecord(ok,from)
 }
 attempt('eins',true,true)
 attempt('zwei',false,true)
 attempt('weiter',false,false)
 attempt('drei',true,false,0)
 Object.assign(TC,previous)
 ls.set('ot-today','null')
 const plan=tdPlan().P
 for(const task of plan.tasks){
  if(task.id==='tac')break
  task.done=true
 }
 ls.set('ot-today',JSON.stringify(plan))
 if(view!=='heute')setView('heute')
 tdRender()
 const reason=T('focus.practice',{theme:tvTheme('fork'),n:1,m:3})
 if(!document.querySelector('.tdsay p')?.textContent.includes(reason))throw Error('Begründung fehlt: '+reason)
 return reason
}
