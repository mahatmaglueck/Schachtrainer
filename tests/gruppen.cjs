/* Verteilt die Browsertests auf Gruppen, die GitHub gleichzeitig ausführt.
   Jede Datei tests/*-browser.cjs läuft von selbst mit. Niemand muss sie irgendwo eintragen, und keine kann vergessen werden. */
const fs=require('node:fs'),path=require('node:path')
// design-browser.cjs ist der Ablauf selbst. learning-browser.cjs prüft einen Stand vor dem Umbau und lief nie in GitHub.
const AUS=['design','learning']
// Gemessene Sekunden auf GitHub, nur für eine gleichmäßige Verteilung. Fehlt ein Wert, zählt er als 30.
const DAUER={altgeraet:15,zugang:12,funkloch:22,konto:25,frage:8,hauptknopf:12,sprachen:45,geraete:25,markierung:8,waechter:4,suche:10,rival:6,ordnung:13,ki:27,kalender:43,vorlesen:75,heute:24,spielen:26,trainieren:34,brett:13,brettkopf:20,einstellungen:3,endspiel:25,fenster:5,
 'lichess-partie':8,lernweg:58,zweiterweg:40,wege:25,partieende:20,empfehlung:20,fehler:15,vorbild:10,bauern:12,lernpfad:15,kacheln:15,naschen:20,rennen:20,knobeln:15,brettstimmen:15,persoenlich:10,geschichten:15,richtung:12,analysestimmen:15,willkommen:14,neuigkeiten:6,grundsatz:20,toene:15,figuren:12,start:20,seiten:15,fortschritt:15,lichess:9,taktik:8,tagesplan:20,reise:27,rueckmeldung:21,profil:18,gm:109,cards:30,pgn:5}
const suites=()=>fs.readdirSync(__dirname).map(f=>/^(.+)-browser\.cjs$/.exec(f)?.[1]).filter(n=>n&&!AUS.includes(n)).sort()
// Ansichten: alle Seiten als Bild in vier Größen, hell und dunkel, dazu Prolog und Breitenwechsel
const SIZES=[[390,844],[768,1024],[1024,768],[1280,900]],THEMES=['light','dark']
function units(){
 return[
  ...suites().map(name=>({id:name,art:'test',name,s:DAUER[name]??30})),
  ...SIZES.flatMap(([w,h])=>THEMES.map(theme=>({id:`ansichten-${w}-${theme}`,art:'ansichten',w,h,theme,s:12}))),
  {id:'prolog',art:'prolog',s:8},{id:'breiten',art:'breiten',s:8}
 ]
}
// Das Längste zuerst, immer in die bisher kürzeste Gruppe. Gleiche Dateien ergeben immer dieselbe Aufteilung.
function split(n,all=units()){
 const out=Array.from({length:n},()=>({s:0,units:[]}))
 for(const u of all.slice().sort((a,b)=>b.s-a.s||a.id.localeCompare(b.id))){
  const g=out.reduce((a,b)=>b.s<a.s?b:a)
  g.units.push(u);g.s+=u.s
 }
 return out.map(g=>g.units)
}
// „2/4“ ist die zweite von vier Gruppen. Ohne Angabe läuft alles.
function pick(part){
 if(!part)return units()
 const m=/^([1-9]\d*)\/([1-9]\d*)$/.exec(part)
 if(!m||+m[1]>+m[2])throw Error('Gruppe als „2/4“ angeben, nicht „'+part+'“')
 return split(+m[2])[m[1]-1]
}
module.exports={AUS,suites,units,split,pick}
