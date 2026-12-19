/* Files 30–32 (Liste) und 33+ (Registry). Nur im angemeldeten Dateibereich. */
;(()=>{
 const action={
  id:'schachtrainer-pgn',order:-100,default:'default',
  displayName:()=> 'Schachtrainer',
  iconSvgInline:()=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 21h14l-2-4H7zM8 16l2-6a4 4 0 1 1 4 0l2 6"/></svg>',
  enabled(context,view){
   const nodes=context.nodes||context,v=context.view||view,n=nodes[0]
   return nodes.length===1&&n.type!=='folder'&&v?.id!=='trashbin'&&!!(n.permissions&1)&&/\.pgn$/i.test(n.basename)
  },
  async exec(context){
   const node=context.nodes?.[0]||context
   const route='/apps/schachtrainer/pgn'
   location.assign((window.OC?.generateUrl?OC.generateUrl(route):(window.OC?.webroot||'')+'/index.php'+route)+'#'+encodeURIComponent(JSON.stringify([node.path,!!(node.permissions&2)])))
   return null
  }
 }
 const old=window._nc_fileactions??=[]
 if(!old.some(a=>a.id===action.id))old.push(action)
 const scope=window._nc_files_scope??={},v4=scope.v4_0??={}
 v4.fileActions??=new Map()
 if(!v4.fileActions.has(action.id)){
  v4.fileActions.set(action.id,action)
  v4.registry?.dispatchEvent(new CustomEvent('register:action',{detail:action}))
 }
})()
