/* SPDX-License-Identifier: AGPL-3.0-or-later */
/* Prüft inhalte/lernkarten/lernkarten_master.csv und gibt einzelne Karten im Importformat der App aus.
   node tools/lernkarten.cjs               prüfen, Fehler führen zu Exitcode 1
   node tools/lernkarten.cjs --export ID   eine Karte als JSON für den Einzelimport */
const fs=require('node:fs'),path=require('node:path'),{Chess}=require('../src/vendor/chess.js')
const FILE=path.join(__dirname,'../inhalte/lernkarten/lernkarten_master.csv')
const SKILLS=new Set(require('../data/skills.json').map(s=>s.id))
const FIELDS=('card_id karteikartenversion archetype_id leitsatz min_elo max_elo st_learning_stage question_type title source skill fen moves '+
 'question explanation is_counterexample step0_prophylaxis threat_arrows target_problem_squares target_goal_squares plan_options plan_arrows '+
 'hint_question expected_square expected_moves hint_explanation highlight_squares').split(' ')
const ELO={v1_basis:[0,750],v2_polgar_quick:[750,1800],v3_strategy_dialog:[900,2100]}
const LIMIT=140
const TYPES=['zug_am_brett','feld_am_brett']
const APPROVED=path.join(__dirname,'../inhalte/lernkarten/freigabe.txt')

function parse(text){
 const rows=[];let row=[],cell='',quoted=false
 text=text.replace(/^\uFEFF/,'').replace(/\r\n/g,'\n')
 for(let i=0;i<text.length;i++){
  const c=text[i]
  if(quoted){
   if(c!=='"')cell+=c
   else if(text[i+1]==='"'){cell+='"';i++}
   else quoted=false
  }else if(c==='"')quoted=true
  else if(c===','){row.push(cell);cell=''}
  else if(c==='\n'){row.push(cell);rows.push(row);row=[];cell=''}
  else cell+=c
 }
 if(quoted)throw Error('Anführungszeichen nicht geschlossen')
 if(cell||row.length){row.push(cell);rows.push(row)}
 const head=rows.shift()||[]
 if(head.join()!==FIELDS.join())throw Error('Spalten entsprechen nicht dem Schema')
 return rows.filter(r=>r.some(Boolean)).map((r,i)=>{
  if(r.length!==FIELDS.length)throw Error('Zeile '+(i+2)+': '+r.length+' statt '+FIELDS.length+' Spalten')
  return Object.fromEntries(FIELDS.map((k,n)=>[k,r[n]]))
 })
}
const list=s=>s.split(' ').filter(Boolean)
const play=(g,u)=>/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(u)&&g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]})

function check(cards){
 const errors=[],notes=[],ids=new Set(),groups=new Map()
 for(const c of cards){
  const bad=t=>errors.push(c.card_id+': '+t)
  if(!/^[a-z0-9-]+$/.test(c.card_id)||ids.has(c.card_id))bad('Karten-ID fehlt, ist ungültig oder doppelt')
  ids.add(c.card_id)
  const range=ELO[c.karteikartenversion],lo=Number(c.min_elo),hi=Number(c.max_elo)
  if(!range)bad('unbekannte karteikartenversion')
  else if(!/^\d+$/.test(c.min_elo)||!/^\d+$/.test(c.max_elo)||lo>=hi||lo<range[0]||hi>range[1])bad('Elo-Bereich passt nicht zur Version')
  if(!/^[0-5]$/.test(c.st_learning_stage))bad('Lernstufe muss 0 bis 5 sein')
  if(!/^[a-z0-9_]+$/.test(c.archetype_id))bad('archetype_id fehlt oder ist ungültig')
  if(!SKILLS.has(c.skill))bad('unbekannte Fähigkeit '+c.skill)
  if(!['true','false'].includes(c.is_counterexample))bad('is_counterexample muss true oder false sein')
  if(!TYPES.includes(c.question_type))bad('unbekannter question_type '+c.question_type)
  for(const k of ['title','source','question','explanation'])if(!c[k].trim())bad(k+' fehlt')
  for(const k of ['leitsatz','step0_prophylaxis','hint_question','hint_explanation'])if(c[k].length>=LIMIT)bad(k+' hat '+c[k].length+' Zeichen')
  for(const k of ['question','explanation'])if(c[k].length>=LIMIT)notes.push(c.card_id+': '+k+' hat '+c[k].length+' Zeichen, Ziel unter '+LIMIT)
  for(const k of ['target_problem_squares','target_goal_squares','expected_square','highlight_squares'])
   if(!list(c[k]).every(s=>/^[a-h][1-8]$/.test(s)))bad(k+' enthält kein gültiges Feld')
  for(const k of ['threat_arrows','plan_arrows'])
   if(!list(c[k]).every(s=>/^[a-h][1-8][a-h][1-8]$/.test(s)))bad(k+' enthält keinen gültigen Pfeil')
  if(c.karteikartenversion==='v3_strategy_dialog')
   for(const k of ['leitsatz','step0_prophylaxis','target_problem_squares','target_goal_squares','plan_options','plan_arrows'])if(!c[k].trim())bad(k+' fehlt für den Strategie-Dialog')
  const g=new Chess(),valid=g.validate_fen(c.fen)
  if(!valid.valid||!g.load(c.fen)){bad('FEN ungültig: '+(valid.error||c.fen));continue}
  const line=list(c.moves)
  if(line.length<2||line.length%2)bad('moves braucht den gegnerischen Vorzug und eine Antwort')
  // Erwartete Züge gelten in der Stellung nach dem gegnerischen Vorzug.
  if(line[0]&&play(g,line[0])){
   const start=g.fen()
   for(const u of list(c.expected_moves))if(!play(new Chess(start),u))bad('expected_moves nicht legal: '+u)
   for(const u of line.slice(1))if(!play(g,u)){bad('Zug nicht legal: '+u);break}
  }else bad('Zug nicht legal: '+line[0])
  if(!groups.has(c.archetype_id))groups.set(c.archetype_id,[])
  groups.get(c.archetype_id).push(c)
 }
 for(const [id,items] of groups)if(!items.some(c=>c.is_counterexample==='true'))notes.push(id+': Gegenbeispiel fehlt')
 return{errors,notes,archetypes:groups.size}
}
// Freigegeben werden nur vollständige Schnellübungen. Der Strategie-Dialog ist noch nicht gebaut.
function release(cards,ids){
 return ids.flatMap(id=>{
  const c=cards.find(x=>x.card_id===id)
  if(!c)return [id+': Freigabe ohne Karte']
  if(c.karteikartenversion==='v3_strategy_dialog')return [id+': Strategie-Dialog ist noch nicht eingebaut']
  return ['leitsatz','hint_question','expected_square','hint_explanation','expected_moves'].filter(k=>!c[k].trim()).map(k=>id+': '+k+' fehlt für die Freigabe')
 })
}
const approved=()=>fs.readFileSync(APPROVED,'utf8').split('\n').map(x=>x.split('#')[0].trim()).filter(Boolean)
const read=()=>parse(fs.readFileSync(FILE,'utf8'))
const lesson=c=>Object.fromEntries(['title','source','skill','fen','moves','question','explanation'].map(k=>[k,c[k]]))
module.exports={FIELDS,parse,check,read,lesson,release,approved}

if(require.main===module){
 const cards=read(),at=process.argv.indexOf('--export')
 if(at>0){
  const card=cards.find(c=>c.card_id===process.argv[at+1])
  if(!card){console.error('Karte nicht gefunden. Vorhanden: '+cards.map(c=>c.card_id).join(', '));process.exit(1)}
  console.log(JSON.stringify(lesson(card),null,2))
 }else{
  const r=check(cards),ids=approved()
  r.errors.push(...release(cards,ids))
  r.notes.forEach(t=>console.log('Offen · '+t))
  r.errors.forEach(t=>console.error('Fehler · '+t))
  console.log(cards.length+' Karten, '+r.archetypes+' Archetypen, '+r.errors.length+' Fehler, '+r.notes.length+' offene Punkte, '+ids.length+' freigegeben')
  if(r.errors.length)process.exit(1)
 }
}
