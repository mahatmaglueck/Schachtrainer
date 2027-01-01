/* Verteilt die Browsertests auf Gruppen, die GitHub gleichzeitig ausführt.
   Jede Datei tests/*-browser.cjs läuft von selbst mit. Niemand muss sie irgendwo eintragen, und keine kann vergessen werden. */
const fs=require('node:fs'),path=require('node:path')
// design-browser.cjs ist der Ablauf selbst. learning-browser.cjs prüft einen Stand vor dem Umbau und lief nie in GitHub.
const AUS=['design','learning']
// Gemessene Sekunden auf GitHub (30.12.2026), nur für eine gleichmäßige Verteilung. Fehlt ein Wert, zählt er als 30.
const DAUER={gm:113,vorlesen:112,lernweg:65,trainieren:61,endspiel:56,endspielneu:60,menueband:52,gegner:50,cards:48,hilfestufen:46,trainerwissen:30,stimmeschalter:20,szenenbild:10,botlive:20,spielen:46,brettspiel:43,brettuebung:40,brettminispiel:25,minipruefen:30,minibrett:30,minifern:30,minizuzweit:30,ausspielen:15,kalender:43,geheimauftrag:38,reisekarte:38,nachladen:36,reise:34,fallen:33,heute:31,ki:30,
 klassenrunde:28,start:28,trainerreihe:24,zweiterweg:24,brettmarken:23,geraete:23,loesungsweg:23,rueckmeldung:23,analysestimmen:22,'dozent-analyse':22,besprechen:20,meister:20,zuzweit:20,profil:19,wechseln:19,modi:18,brettgeraet:17,
 gleichesbrett:17,drucken:16,brettstimmen:16,grundsaetze:16,sprachen:16,zuzweitfern:16,zuzweitlernen:16,zweitrainer:16,brett:15,ordnung:15,taktik:15,'turnier-online':15,wege:15,baukasten:13,gemeinsam:13,grundsatz:13,tagesplan:13,aufgaben:12,
 erklaeren:12,funkloch:12,zughilfe:12,brettkopf:11,fehler:11,konto:11,'lichess-partie':11,toene:11,lichess:10,mitlesen:10,partiefragen:10,pruefen:10,alsteam:9,zugliste:9,blass:8,feinschliff:8,neuigkeiten:8,persoenlich:8,
 momente:8,bauernplan:12,schach960:12,freunde960:14,starkezuege:7,lob:9,bedarf:8,mitrechnen:14,auftragswahl:10,rueckfrage:8,seitenkreise:8,weiterspielen:8,analyseende:7,champions:7,fortschritt:7,loslassen:7,partieende:7,rival:7,seiten:7,ursache:7,ursachentraining:7,zugtiefe:7,altgeraet:6,bauern:6,fuehrung:6,lernpfad:6,partiekreise:6,rechentiefe:6,
 rundgang:6,schlusswort:6,storymaker:6,uebungsindex:6,weltmeister:6,wiederholen:6,willkommen:6,fenster:5,frage:5,hauptknopf:5,knobeln:5,naschen:5,reisepartie:5,rennen:5,sprechverlauf:5,stellungsindex:5,suche:5,teilen:5,vorbild:5,
 zugang:5,einstellungen:4,empfehlung:4,ersterton:4,gegnerwahl:4,herausforderung:4,reisetrainer:4,chatkreuz:3,geschichten:3,lernkartenkarte:3,menschlich:3,neulinge:3,pgn:3,vorschau:3,wach:3,dozenten:2,eroeffnungstexte:2,faellig:2,
 figuren:2,freundchat:2,freundepost:2,indexieren:2,kacheln:2,markierung:2,richtung:2,schwaechen:2,trainerwahl:2,waechter:2,elo:1}
const suites=()=>fs.readdirSync(__dirname).map(f=>/^(.+)-browser\.cjs$/.exec(f)?.[1]).filter(n=>n&&!AUS.includes(n)).sort()
// Ansichten: alle Seiten als Bild in vier Größen, hell und dunkel, dazu Prolog und Breitenwechsel
const SIZES=[[390,844],[768,1024],[1024,768],[1280,900]],THEMES=['light','dark']
function units(){
 return[
  ...suites().map(name=>({id:name,art:'test',name,s:DAUER[name]??30})),
  ...SIZES.flatMap(([w,h])=>THEMES.map(theme=>({id:`ansichten-${w}-${theme}`,art:'ansichten',w,h,theme,s:17}))),
  {id:'prolog',art:'prolog',s:12},{id:'breiten',art:'breiten',s:4}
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
