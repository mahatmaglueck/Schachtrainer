/* Alle Sätze, die Trainer und Gegner am Brett sagen, aus der laufenden App gesammelt.
   Schreibt stimmen/de/brett/texte.txt neu:  node tests/brettsaetze.cjs --schreiben
   Lücken stehen als „#“. Gesprochen wird dann ein Satz ohne Feld, Zug oder Zahl (GESPROCHEN). */
const fs=require('node:fs'),path=require('node:path'),ZIEL=path.join(__dirname,'../stimmen/de/brett/texte.txt')
// Schlüssel → was die Stimme sagt, wenn der Text auf dem Bildschirm eine Lücke hat
const GESPROCHEN={
 'na.warn':'Vorsicht, da kann man dich schlagen!','na.best':'Alles weg. Kürzer geht es nicht!','na.solved':'Alles weg. Es geht noch kürzer. Findest du den Weg?',
 'na.took':'Gefangen! Die andere Seite hat keine Figur mehr.','na.more':'Gewonnen!','na.star3':'Den dritten Stern gibt es dafür gegen einen stärkeren Gegner.',
 'na.caught':'Du wurdest geschlagen. Schau vor jedem Zug, wohin die andere Figur ziehen kann.','na.lost':'Die andere Seite war diesmal schneller. Zähle, wer welches Stück zuerst erreicht.',
 're.lost.lauf':'Der andere König war zuerst im Ziel.','kn.won.suche':'Alle gefunden!','kn.lost.reise':'Sackgasse. Ein paar Felder fehlen noch. Versuch es noch einmal von vorn.',
 'kn.suche.r':'Auf dem Feld sind Figuren versteckt. Tippe ein Feld an: Die Zahl sagt, wie viele es angreifen. Finde alle mit wenigen Fragen.','kn.frieden.r':'Stell alle Figuren auf. Keine darf eine andere angreifen. Antippen stellt eine hin, noch einmal nimmt sie weg.','kn.wache.r':'Stell alle Figuren auf. Zusammen sollen sie jedes freie Feld angreifen. Antippen stellt eine hin, noch einmal nimmt sie weg.',
 'mg.next':'Der Nächste wartet schon.','reply.mate':'Danach setzt dein Gegner dich matt.','reply.q':'Danach schlägt dein Gegner zu, und deine Dame ist weg.',
 'reply.r':'Danach schlägt dein Gegner zu, und dein Turm ist weg.','reply.b':'Danach schlägt dein Gegner zu, und dein Läufer ist weg.',
 'reply.n':'Danach schlägt dein Gegner zu, und dein Springer ist weg.','audit.missed':'Damit hast du das Matt verpasst.',
 'look.erna':'Kann dein Gegner danach dort schlagen?','look.gustav':'Da wird ein Feld frei. Welche gegnerischen Züge führen dorthin?','look.theo':'Prüfe danach zuerst alle Schachgebote der Gegenseite.',
 'look.fridolin':'Welche Alternativen hatten Sie mit derselben Figur?','look.irina':'Berechne die Antworten darauf. Wie viele legale Züge bleiben?','look.finish':'Warum ist das matt?',
 'look.mated':'Nach Ihrer Wahl folgt Matt.','look.take':'Von dort aus kann Ihr Gegner schlagen. Was folgt dann?','finish.erna':'Von wo wird der König jetzt angegriffen?',
 'finish.gustav':'Verfolge den Angriff bis zum König. Welche Felder liegen auf dem Weg?','finish.theo':'Welche anderen Schachgebote gab es?','finish.irina':'Gab es noch einen anderen Mattzug?',
 'help.gustav':'Was hat dieser Zug verändert?','help.fridolin':'Was antwortet Ihr Gegner auf diesen Zug?','lesson.options':'Die richtige Figur hat mehrere Felder zur Auswahl. Eines davon taugt etwas.',
 'lesson.answers':'Nach dem richtigen Zug hat dein Gegner noch ein paar Antworten. Zähl nach.','lesson.square':'Diese Figur ist dran.','tip.mate':'Der König kann noch fliehen. Welches Schach nimmt ihm alle Felder weg?',
 'gmv.talk':'Diesen Zug spielten hier auch Großmeister.','lp19':'Denk diesmal daran: Prüfe, ob der Springer die Deckung vor dem König hält.',
 'free.his':'Achtung, dein Gegner hat einen freien Bauern. Halte ihn auf – oder sei schneller!','free.mine':'Dein Bauer ist frei, kein Bauer kann ihn mehr aufhalten. Schieb ihn!',
 'hill.his':'Vorsicht, der andere König steht direkt am Hügel. Versperre ihm die Zentrumsfelder!',
 // Partieanalyse: Felder und Züge sieht man markiert auf dem Brett
 'audit.overview.mate':'In dieser Partie hast du ein Matt verpasst.','audit.overview.mate.sie':'In dieser Partie haben Sie ein Matt verpasst.','audit.overview.book':'Hier weicht die Partie von der Eröffnungslinie ab.','audit.overview.focus':'An dieser Stelle gab es eine stärkere Fortsetzung.',
 'audit.game':'In der Partie kam ein anderer Zug.',
 'an.bester':'Das ist der beste Zug.','an.solide':'Der Zug ist solide.',
 'an.book':'Hier verlässt du die Hauptvariante.','an.book.sie':'Hier verlassen Sie die Hauptvariante.',
 'an.findbook':'Finde den Theoriezug.','an.findbook.sie':'Finden Sie den Theoriezug.','an.findmate':'Finde das Matt.','an.findmate.sie':'Finden Sie das Matt.','an.nobook':'Das ist nicht der Theoriezug. Versuch es noch einmal.','an.nobook.sie':'Das ist nicht der Theoriezug. Versuchen Sie es noch einmal.',
 'an.nobook2':'Das ist nicht der Theoriezug. Nimm einen Tipp.','an.nobook2.sie':'Das ist nicht der Theoriezug. Nehmen Sie einen Tipp.',
 // Endspiele
 'end.misswin':'Damit ist der Gewinn weg.','end.missdraw':'Damit gewinnt Weiß.','end.show':'Dieser Zug passt zum Plan.','end.best':'Dieser Zug ist hier stark.','learn.held':'So lange gehalten. Ziel erreicht!',
 'ol.first':'Schau dir den ersten Zug an. Tippe dafür auf den Pfeil.','ol.first.sie':'Schauen Sie sich den ersten Zug an. Tippen Sie dafür auf den Pfeil.',
 'hi.gustav':'Ich glaube, ich würde diesen Zug spielen. Ganz sicher bin ich mir aber nie.','hi.erna':'Probier doch mal diesen Zug, Kind.','hi.theo':'Schau dir diesen Zug an.','hi.fridolin':'Na gut, ein Hinweis. Mehr gibt es nicht.'
}
// Läuft im Browser. In anderen Sprachen gilt der übersetzte Text, so wie ihn die Sprechblase zeigt. Ergibt [Figur, Art, Text auf dem Bildschirm, Schlüssel]
function sammeln(){
 const out=[],F=c=>vlWho(c.id),fremd=LANG!=='de',P=(de,en)=>stT([de,en]),satz=t=>vlSaetze(t).filter(Boolean),add=(who,art,t,k)=>{if(art==='mini')t=lehrSie(t);if(fremd){t=TRX.raw.get(t.trim())||t;t=vlOhne(t,'{n}').replace(/\{\w+\}/g,'#');t=trS(t)||t}t=t.replace(/,? \{n\}/g,'').replace(/\{\w+\}/g,'#');if(t)out.push([who,art,t,k||''])},t0=(k,o)=>T(k,new Proxy(o||{},{get:(o,x)=>o[x]??'#',has:()=>true}))
 // Gegner
 for(const c of CHARS){
  const x=mergeChar0(c),who=F(c),one=(k,sub)=>sayList0(x,k,sub).forEach(t=>add(who,k,t))
  for(const k of ['start','win','lose','draw','check','checked','castle','promo'])one(k)
  for(const s of 'pnbrq')for(const k of ['capture','lost'])one(k,s)
  for(const s of 'pnbrqk')one('piece',s)
  for(const L of Object.values(x.say?.move||SAY_GEN.move))L.forEach(t=>add(who,'move',t))
  for(const t of ['Schon wieder? Wir spielen weiter.','Remis? Moment, ich schau mal …','Remis? Wir haben doch gerade erst angefangen!','Remis? Nicht mit mir – ich stehe besser!','Remis? Nein, ich spiele weiter.'])add(who,'draw',t)
  add(who,'win',P('Ha! Diesmal war ich schneller.','Ha! I was faster this time.'))
  if(RV_SAY[c.id])add(who,'start',stT(RV_SAY[c.id]))
 }
 for(const k in HJ_DS){const s=hjStep(k),c=s&&CHARS.find(c=>c.id===s.task.bot);if(c)for(const a of ['start','win','lose'])(fremd&&k==='dorf4'&&a==='win'?[stT([HJ_DS[k].win[0],HJ_DS[k].win_en[0]])]:HJ_DS[k][fremd?a+'_en':a]||HJ_DS[k][a]||[]).forEach(t=>add(F(c),a,t))}
 for(const k in MG){const d=MG[k],c=CHARS.find(c=>c.id===d.opp);if(c&&!d.na?.solo)add(F(c),'start',mgT(d.line))}
 // Partie mit Vorgabe und Prüfung: Der Gegner nennt die Bedingung
 for(const c of CHARS)if(!c.hid&&!c.bot)for(const o of ODDS)add(F(c),'start',P('Heute spiele ich {o}. Zeig mir, dass du den Vorteil nutzen kannst.','Today I’m playing {o}. Show me you can use the advantage.').replace('{o}',stT(o.t)))
 for(const d of EX_CHAIN)add(d.by,'ask',stT(d.r))
 // Trainer
 for(const c of COACHES){
  const w=c.id,say=(k,art,o)=>{const t=t0(k,o);if(t!==k)add(w,art||'talk',t,k)},sie=w==='fridolin'
  for(let i=1;i<8;i++)say('think.q'+i+(sie?'.sie':''),'ask');for(let i=1;i<6;i++)say('think.step'+i,'ask')
  for(const k of ({erna:['think.erna','think.erna.r','think.erna.q','look.erna','finish.erna','lesson.erna'],gustav:['think.gustav','look.gustav','finish.gustav','help.gustav','lesson.gustav'],theo:['think.theo','think.theo2','look.theo','finish.theo','lesson.theo'],
   fridolin:['think.fridolin','look.fridolin','look.finish','look.mated','look.take','help.fridolin','lesson.fridolin','lesson.options','lesson.options1'],irina:['think.irina','think.irina.x','look.irina','finish.irina','lesson.irina','lesson.answers','lesson.answers1','lesson.answers0']})[w])say(k,'ask')
  if(w==='gustav')for(const f of 'abcdefgh')say('lesson.file','ask',{file:f})
  for(const k of ['lesson.check','lesson.take','lesson.quiet','lesson.square','tip.mate','tip.mate0','tip.mate1','reply.mate','reply.q','reply.r','reply.b','reply.n','gmv.leave','gmv.talk',...(sie?[]:['audit.missed'])])say(k)
  for(const f of ['white','black'])say('own.find','ask',{c:T('own.'+f)})
  for(let i=0;i<22;i++)add(w,'talk',T('gr.mind',{r:grText(i)}),i===19?'lp19':'')
  // In der Partie: eigene Sätze je Trainer. Der bessere Zug steht hinter dem Doppelpunkt, gesprochen wird der Satz davor.
  for(const k of ['pa.krit','pa.nochmal','pa.nix','pa.start','pa.lern','pa.ende'])for(const x of ['','.2'])if(T(k+'.'+w+x)!==k+'.'+w+x)add(w,'talk',T(k+'.'+w+x))
  {const k='pa.besser.'+w;add(w,'talk',t0(k),'@'+k+'='+T(k).split(':')[0]+'.')}
  c.hi.forEach(t=>add(w,'talk',t,'hi.'+w))
  // Steht eine Bauernstruktur fest: ein Satz zum Aufmerken, dann der Plan
  add(w,'talk',T('bp.auf.'+w));for(const b of BS)for(const x of ['.own','.foe'])add(w,'talk',T('bp.'+b.k+x))
  // Schach960: Auftakt, welche Figur schlecht steht, wohin der König kann
  add(w,'talk',T('neun.auf.'+w));for(const x of ['f.n','f.q','f.b','f.r','k.kurz','k.lang','k.beide'])add(w,'talk',T('neun.'+x))
 }
 // Partieanalyse: dieselben Sätze bei jedem Trainer, Fridolin siezt
 {const mine=trainingCoach
  for(const c of COACHES){
   trainingCoach=c;const w=c.id,sie=w==='fridolin',an=(t,k='')=>{const u=zAnrede(t);add(w,'analyse',u,k&&(u!==t?k+'.sie':k))}
   for(const k of ['review.clear','audit.overview.mate','audit.overview.book','audit.overview.focus','audit.game','audit.compare','audit.checks','audit.guard','audit.castle','audit.develop',
    'mate.q','mate.r','mate.b','mate.n','mate.p','mate.two','mate.guard','mate.help','mate.pawns','mate.own','mate.pawnsrest','mate.ownrest','mate.all'])an(t0(k),k)
   // Hinter dem Doppelpunkt folgt der Zug aus einzelnen Aufnahmen (vlTeile), gesprochen wird davor ein ganzer Satz.
   for(const k of ['played','inexact','missed','stark','capture','check','mate','reply','lost','back','fork','center','loesung','theorie']){const x=['ana.'+k+'.'+w,'ana.'+k].find(x=>T(x)!==x);add(w,'analyse',t0(x),'@'+x+'='+T(x).split(':')[0]+'.')}
   an(T('vl.strafe'));for(const x of ['nur','opfer','still'])an(T('sz.'+x))
   // Rückfrage nach einem groben Patzer (21c-rueckfrage.js) und der Satz auf die Antwort
   for(const x of ['mattaus','matt','p','n','b','r','q','gabel','spiess','fessel','tausch','tiefe'])add(w,'analyse',lehrSie(T('rf.q.'+x)))
   for(const x of ['miss','rush','calc','wert','plan'])add(w,'analyse',T('rf.a.'+x+'.'+w))
   // Die Frage beim stärksten Zug und der Satz auf die Antwort (21e-lob.js)
   for(const x of ['matt','opfer','gabel','spiess','fessel','droht','plan'])add(w,'analyse',lehrSie(T('rf.q.lob.'+x)))
   for(const x of ['ja','anfang','bauch'])add(w,'analyse',T('rf.a.lob.'+x+'.'+w))
   for(const x of VL_TEILE)out.push([w,'teil',x,'~'+x,vlTeil(w,x)])
   for(const x of ['pp','p','o','m','mm'])an(T('vl.stand.'+x))
   an('Hier verlässt du die Hauptvariante #.','an.book');an(T('vl.lern'))
   an('Finde den Theoriezug (#).','an.findbook');an('Finde das Matt in #.','an.findmate');an('Finde den besten Zug.')
   an('Das war dein Zug aus der Partie – such einen besseren.');an('# ist nicht der Theoriezug. Versuch es nochmal.','an.nobook');an('# ist nicht der Theoriezug. Nimm einen Tipp.','an.nobook2')
   an('# ist der beste Zug.','an.bester');an('# ist solide.','an.solide');an('Dein Zug konnte nicht sicher geprüft werden – bitte nochmal.');an('Richtig! Der Gegner antwortet …');an('Und jetzt?')
  }
  trainingCoach=mine}
 // Minispiele erklärt der Trainer, den man gewählt hat
 const mein=trainingCoach
 for(const c of COACHES){
  trainingCoach=c
  const w=c.id,say=(k,art,o)=>{const t=t0(k,o);if(t!==k)add(w,art||'mini',t,k)},tip=t=>add(w,'mini',stT(['Tipp: ','Tip: '])+t)
  for(const k in MG){const d=MG[k];if(!KN[k])add(w,'mini',mgT(d.r));if(d.tip)tip(mgT(d.tip));(d.tips||[]).forEach(t=>{add(w,'mini',mgT(t));tip(mgT(t))})}
  for(const k of ['suche','reise','frieden','wache'])say('kn.'+k+'.r')
  for(const k of ['na.warn','na.best','na.solved','na.took','na.first','na.more','na.star2','na.star3','na.caught','na.lost','na.top','re.top','mg.next','mg.top','kn.won.suche','kn.won.reise','kn.won.frieden','kn.won.wache','kn.lost.reise','kn.full'])say(k)
  for(const k of ['lauf','kaefig','herde','jagd','schafe']){say('re.won.'+k);say('re.lost.'+k)}
  for(const t of [['Du bist Weiß und beginnst.','You are White and move first.'],['Du bist Weiß – würfle für deinen ersten Zug.','You are White – roll for your first move.'],['Erst würfeln – unten auf „Würfeln“ tippen.','Roll first – tap “Roll” below.'],['Mit dieser Figur geht kein Zug – du setzt aus.','No move with that piece – you skip your turn.'],['Du stehst im Schach: Diesmal darfst du jede Figur ziehen.','You are in check: this time you may move any piece.'],['Remis – keiner kam durch. Noch eine Runde?','Draw – nobody got through. One more round?']])add(w,'mini',stT(t))
  const ohne=t=>t.replace(/\{\w\}/g,'#');add(w,'mini',ohne(P('Achtung: {n} hat auf {s} einen freien Bauern. Halte ihn auf – oder sei schneller!','Watch out: {n} has a passed pawn on {s}. Stop it – or be faster!')),'free.his');add(w,'mini',ohne(P('Dein Bauer auf {s} ist frei – kein Bauer kann ihn mehr aufhalten. Schieb ihn!','Your pawn on {s} is passed – no pawn can stop it any more. Push it!')),'free.mine');add(w,'mini',ohne(P('Vorsicht: {n}s König steht direkt am Hügel. Versperre ihm die Zentrumsfelder!','Careful: {n}’s king is right next to the hill. Block the centre squares!')),'hill.his')
 }
 trainingCoach=mein
 // Lernen: Eröffnungen Zug für Zug, Endspiele und die Erklärung nach dem Rätsel. Fridolin siezt.
 {const mine=trainingCoach
  for(const c of COACHES){
   trainingCoach=c;const w=c.id,sie=w==='fridolin',L=(t,k='')=>add(w,'lehre',lehrSie(t),k),plain=t=>{const d=document.createElement('div');d.innerHTML=String(t).replace(/<br>/g,' ');return d.textContent}
   for(const l of DATA.flatMap(d=>d.lines))for(const t of l.ch?.m||[])if(t)L(plain(t),'~zug')
   // Kurze Zugerklärungen gleichen sich oft bis auf das Feld. Sie bekommen deshalb immer den genauen Wortlaut als Namen.
   for(const l of DATA.flatMap(d=>d.lines))if(!l.ch)for(let i=0;i<l.uci.length;i++){const t=lehrSie(zugText(l,i));out.push([w,'lehre',t,'~zug',vlGenau(w,t)])}
   // Anfang und Ende einer Eröffnungslektion
   for(const k of ['ol.start.see','ol.start.guide','ol.free','lesson.improved','lesson.hint'])L(T(k))
   for(const t of [P('Angesehen. Als Nächstes probierst du es selbst.','Viewed. Next, try it yourself.'),P('Mit Unterstützung geschafft. Das zählt als Fortschritt.','Completed with support. That counts as progress.'),P('Selbstständig geschafft. Wir wiederholen mit Abstand.','Completed independently. We will review after a break.'),P('Geschafft mit Unterstützung. Für den selbstständigen Nachweis versuche diesen Abschnitt erneut — dein Fortschritt bleibt erhalten.','Completed with support. Try this section again for independent recall — your progress is kept.')])L(t)
   L(P('Schau dir den ersten Zug an: Tippe auf › (nächster Zug).','Look at the first move: tap › (next move).'),'ol.first'+(sie?'.sie':''));L(P('Du spielst Weiß. Zieh den ersten Zug.','You play White. Make the first move.'));L(P('Du spielst Schwarz. Weiß zieht zuerst, dann bist du dran.','You play Black. White moves first, then it is your turn.'))
   for(const e of ENDG)for(const x of ['q','1','2','3'])L(T('end.'+e.id+'.'+x),'~zug')
   for(const k of ['end.misswin','end.missdraw','end.piece','end.show','end.best','learn.promoted','learn.held'])L(t0(k),k)
   for(const t of ['Matt – das ist mehr als Remis!','Matt!','Du bist matt.','Remis – gut verteidigt!','Patt! Der König hatte kein Feld mehr.','Remis – das reicht hier nicht.','Der Bauer ist durch.','Zu viele Züge gebraucht.'])L(t)
   for(const k of ['glatt','miss','tipp','zu'])for(const x of ['','.2'])if(T('fin.'+w+'.'+k+x)!=='fin.'+w+'.'+k+x)L(T('fin.'+w+'.'+k+x))
   for(let n=0;n<4;n++)L(T('zh.'+n))
   L(T('zt.hoch'));L(T('zt.runter'))
   // Lernkarten: Thema, Frage, Erklärung und was dabei zu beachten ist
   for(const s of LP_SKILLS)L(T(s.label))
   for(let i=0;i<22;i++){L(T('lp.ask'+i),'~zug');L(T('lp.why'+i),'~zug');L(T('lk.mind.'+w,{t:T('lp.limit'+i)}),'~zug')}
   // Fragen und Erklärungen zu den weiteren Stellungen. Nennt der Satz ein Feld, wird er ohne das Feld gesprochen.
   for(let i=0;i<22;i++){for(const k of ['lp.g'+i,'lp.w'+i])if(T(k)!==k&&T(k,{s:'a1'})===T(k,{s:'b2'}))L(T(k),'~zug');L(T('lk.aus.'+w,{t:T('lp.limit'+i)}),'~zug')}
   L(T('lk.ausw.'+w));L(T('lk.bsp.'+w))
   L(t0('lp.g12'),'@lp.g12='+(sie?'Hier wurde gerade geschlagen. Rechnen Sie zu Ende: Womit schlagen Sie zurück?':'Hier wurde gerade geschlagen. Rechne zu Ende: Womit schlägst du zurück?'))
   L(t0('lp.g19'),'@lp.g19='+(sie?'Stellen Sie einen Springer so, dass er den Randbauern vor dem König deckt.':'Stell einen Springer so, dass er den Randbauern vor dem König deckt.'))
   L(t0('lp.w19'),'@lp.w19='+(sie?'Von dort deckt Ihr Springer den Randbauern. Auf dieses Feld zielen viele Angriffe gegen den König.':'Von dort deckt dein Springer den Randbauern. Auf dieses Feld zielen viele Angriffe gegen den König.'))
   L(t0('lp.g21'),'@lp.g21='+(sie?'Der Bauer will sich umwandeln. Mit welchem Königszug holen Sie ihn noch ein?':'Der Bauer will sich umwandeln. Mit welchem Königszug holst du ihn noch ein?'))
   for(const s of LP_SKILLS)lpIntroduction(LP_SKILLS.indexOf(s)+1).split(' · ').forEach(t=>t&&L(t))
   T('lp.pace').split(' · ').forEach(t=>L(t,/\d/.test(t)?'@lp.pace2=Dreißig Sekunden als Ziel, danach in Ruhe weiterspielen.':''))
   for(const k of ['lp.take','lp.isolated','lp.hold','lp.save','lp.central','skill.retry','open.unclear','class.ask','class.rook','class.b5','class.b7','class.check','class.loss','class.count','class.look','learn.pin','learn.hold','learn.trade','learn.take','own.check','own.empty','own.unavailable'])L(T(k),'~zug')
   {L(t0('lp.destination').split(' · ').at(-1),sie?'@lp.ziel=Achten Sie auf das Zielfeld.':'@lp.ziel=Achte auf das Zielfeld.')}
   for(const [k,du,Sie] of [['lp.notyet','Das löst die Aufgabe noch nicht.'],['lp.aims','Der Springer wacht jetzt über zwei Zentrumsfelder.'],['lp.blockd','Damit kommt eine Figur ins Spiel, aber sie versperrt deinem D-Bauern den Weg. Such ein besseres Feld.','Damit kommt eine Figur ins Spiel, aber sie versperrt Ihrem D-Bauern den Weg. Suchen Sie ein besseres Feld.'],
    // Eigene Fehler
    ['own.wrong','Das ist es noch nicht. Nochmal oder Tipp?'],['own.done','Geschafft! Alle Stellungen dieser Fehlerart sind durchgearbeitet.'],
    ['open.good.develop','Damit kommt eine Figur ins Spiel.'],['help.theo','Vergleiche beide Züge. Was antwortet dein Gegner jeweils?','Vergleichen Sie beide Züge. Was antwortet Ihr Gegner jeweils?']])L(t0(k),'@'+k+'='+(sie&&Sie||du))
   // Hilfe in fünf Stufen und Lösungsweg (10c-loesungsweg.js), die Fragen im Ton des Trainers
   const eigen=k=>['','.2','.3'].forEach(x=>T(k+x)!==k+x&&L(T(k+x)))
   for(const z of ['mate','mate1','win','tempo','defend','trade','improve','promote','think'])eigen('goal.'+z+(w==='theo'?'':'.'+w))
   for(const k of ['acht.mate','acht.frei','acht.win','acht.defend','acht.tempo','acht.trade','acht.improve','acht.promote','tipp.check','tipp.take','tipp.back','tipp.loes','tipp.no','tipp.game','tipp.att','rt.tausch','own.ok','own.alt','tn.square','tn.und','tn.mattweg','tn.oh','tn.allein.q','tn.allein.r','tn.allein.b','tn.allein.n'])eigen(k+'.'+w)
   L(t0('rt.antwort'),'@rt.antwort='+(sie?'Ihr':'Dein')+' Gegner hat aber eine gute Antwort.')
   for(const k of ['rt.eins','rt.zwei','rt.spaeter','weg.miss','weg.back','weg.promo','weg.dazu','weg.was','weg.safe','weg.sonst','weg.wenn','weg.wenn2','weg.er.back','weg.er.tausch','merk.t','probe.start','zwei.run','zwei.weg','zwei.nein','own.gut','ende.t','ol.free'])L(T(k))
   for(const f of 'pnbrq'){L(T('weg.x.'+f));L(T('weg.er.x.'+f));L(T('weg.end.'+f))}
   for(const k of ['mat','stop','save','better'])L(T('weg.end.'+k))
   for(const k of ['mate','win','tief','defend','tempo','trade','improve','promote','think'])L(T('merk.'+k))
   // Endet mit Doppelpunkt, der Zug folgt aus einzelnen Aufnahmen (vlTeile)
   L(t0('own.now'),'@own.now=Und schon ist es vorbei.');L(T('own.ok'));L(T('tac.st.mate'));L(T('tac.st.check'))
   for(const [p,n] of Object.entries({p:'Der Bauer',n:'Der Springer',b:'Der Läufer',r:'Der Turm',q:'Die Dame',k:'Der König'}))for(const [a,b] of [['cover',' deckt das Feld.'],['att',' greift an.']]){const [x,y]=satz(t0('err.'+a+'.'+p));L(x,'@err.'+a+'.'+p+'='+n+b);if(y)L(y)}
   {const [x,y]=satz(t0('err.free'));L(x,'@err.free=Die Figur ist ungedeckt.');if(y)L(y)}
   // Grundsätze nach dem Minispiel, Prüfung, Lösung zum Blättern, Geschichten zu den Namen
   {const x=satz(t0('na.bridge',{s:''}));L(x[0],sie?'@gr.bridge=Denken Sie an Ihre letzte Partie.':'@gr.bridge=Denk an deine letzte Partie.');L(x.at(-1))}
   for(const [k,du,Sie] of [['s1','Dein Gegner hatte schon etwas vor.','Ihr Gegner hatte schon etwas vor.'],['s2','Deine Figur stand ungedeckt.','Ihre Figur stand ungedeckt.'],['s2b','Eine gegnerische Figur stand ungedeckt.'],['s5','Du hast dieselbe Figur noch einmal gezogen.','Sie haben dieselbe Figur noch einmal gezogen.'],['s6','Deine Dame wurde angegriffen.','Ihre Dame wurde angegriffen.'],
    ['s7','Dein König stand noch in der Mitte.','Ihr König stand noch in der Mitte.'],['s9','Dein König wartete noch ab.','Ihr König wartete noch ab.'],['s11','Du hast etwas davon übersehen.','Sie haben etwas davon übersehen.'],['s12','Der Tausch hat dich Material gekostet.','Der Tausch hat Sie Material gekostet.'],['s14','Es standen noch Figuren in der Grundreihe.'],['s15','Du hast deinen König geöffnet.','Sie haben Ihren König geöffnet.'],
    ['s8','Dein Springer ging an den Rand. In der Mitte hätte er mehr Felder.','Ihr Springer ging an den Rand. In der Mitte hätte er mehr Felder.'],['s11s','Danach hatte dein Gegner ein starkes Schach.','Danach hatte Ihr Gegner ein starkes Schach.'],['s11m','Danach konnte dein Gegner sofort mattsetzen.','Danach konnte Ihr Gegner sofort mattsetzen.'],['s11x','Danach konnte dein Gegner etwas schlagen.','Danach konnte Ihr Gegner etwas schlagen.'],
    ['s11f','Danach konnte dein Gegner zwei Figuren zugleich angreifen.','Danach konnte Ihr Gegner zwei Figuren zugleich angreifen.'],['s11a','Danach konnte dein Gegner deine Figur angreifen.','Danach konnte Ihr Gegner Ihre Figur angreifen.'],['s19','Dein Springer ging weg, der den Bauern vor deinem König deckte.','Ihr Springer ging weg, der den Bauern vor Ihrem König deckte.'],['s20','Dein Freibauer hätte laufen können.','Ihr Freibauer hätte laufen können.'],['s21','Dein König holt den gegnerischen Freibauern nicht mehr ein.','Ihr König holt den gegnerischen Freibauern nicht mehr ein.']])L(t0('gr.'+k),'@gr.'+k+'='+(sie&&Sie||du))
   for(const f of ['white','black'])L(T('tac.st.start',{c:T('own.'+f)}))
   // In der Prüfung spricht der Prüfer
   for(const d of EX_CHAIN)if(d.by===w){L(stT(d.ok));L(P('Neuer Trainer: {n}.','New trainer: {n}.').replace('{n}','#'),sie?'@ex.neu=Sie haben einen neuen Trainer!':'@ex.neu=Du hast einen neuen Trainer!');L((d.any?P('Achte noch einmal auf meine Bedingung: {a}','Mind my condition once more: {a}'):P('Gewonnen, ja – aber nicht so, wie ich es verlangt habe: {a}','You won, yes – but not the way I asked: {a}')).replace('{a}',stT(d.r)))
    for(const t of [['Den Teil hast du gemeistert, nur der Sieg fehlt. Beim nächsten Mal reicht mir auch ein Remis.','You’ve mastered that part, only the win is missing. Next time a draw is enough for me.'],['Fast! Den Aspekt hast du erfüllt – jetzt fehlt nur noch der Sieg.','Almost! You met the requirement – now only the win is missing.'],['Diesmal nicht. Schau dir die Partie an und versuch es nochmal.','Not this time. Look at the game and try again.']])L(stT(t))}
   for(const t of new Set(DATA.flatMap(d=>d.lines).flatMap(l=>l.nm||[])))L(plain(t),'~name')
   for(const k of TAC_MOTIFS)L(T('motif.t',{m:T('theme.'+k)})+' '+T('motif.'+k))
  }
  trainingCoach=mine}
 // Gesprochene Felder: Unterscheiden sich zwei Texte nur darin, würde einer die Aufnahme des anderen abspielen.
 const zug={}
 for(const x of out){const [w,,t,k,id]=x;if(id||k!=='~zug'&&k!=='~name'||(zug[vlKey(w,t)]??=t)===t)continue;if(!fremd)throw Error('Nur im Feld verschieden, bitte einen anders formulieren: '+t);x[4]=vlGenau(w,t)}
 const seen=new Set
 return out.map(([w,a,t,k,id])=>[id||vlKey(w,t),w,a,id?t:vlNorm(t),t,k]).filter(x=>!seen.has(x[0])&&seen.add(x[0]))
}
// Regieanweisungen: erst die Figur, dann die Art des Satzes
const TON={win:'cheerfully',lose:'sighs',lost:'surprised',check:'excited',capture:'amused',checked:'surprised'}
const FIGUR={lotte:{win:'excited',capture:'giggles',start:'excited'},ben:{start:'proudly',win:'proudly',castle:'proudly'},mira:{'*':'calmly'},kai:{'*':'coolly',win:'excited',check:'excited'},vera:{'*':'warmly'},turmalin:{'*':'quietly'},
 frostine:{'*':'coolly'},paul:{'*':'calmly'},kasimir:{'*':'playfully'},krummbein:{start:'proudly',win:'laughing',capture:'laughing'},
 gustav:{'*':'warmly'},erna:{'*':'warmly'},theo:{'*':'calmly'},fridolin:{'*':'dryly'},irina:{'*':'coolly'}}
// Die Minispiele sind mit diesen Trainern aufgenommen.
const MINISPIELE=['erna','gustav','theo','fridolin','irina'],COACH_NEU=['gustav','theo','fridolin','irina']
// Felder spricht die Stimme als Buchstabe und Zahlwort (Fridolin sagte bei H7 und H8 „Hä“, dort steht das H ausgeschrieben), die Figur mit offener Stimme, weil das Feld folgt.
const ZAHL=['','eins','zwei','drei','vier','fünf','sechs','sieben','acht'],HA=['fridolin H7','fridolin H8'],teil=(t,who)=>/^[A-H][1-8]$/.test(t)?(HA.includes(who+' '+t)?'Ha':t[0])+' '+ZAHL[t[1]]+'.':/^(Schach|Matt|Kurze|Lange|wird)/.test(t)?t+'.':t+','
// Züge und Felder in ganzen Texten: „Lxc6“ → „Läufer schlägt C sechs“, „d1–h5“ → „D eins bis H fünf“, „6. Reihe“ → „sechste Reihe“
const PC={K:'König',D:'Dame',T:'Turm',L:'Läufer',S:'Springer'}
// Wo das gesprochen holpert, eigene Worte
const GLATT=[['nach Txa6 auf a6 zurückschlagen','auf a6 zurückschlagen'],['Auf Txa6 folgt bxa6.','Auf den Schlag auf a6 folgt der Rückschlag.'],['Sofortiges Lxc6 und Sxe5 gewinnt aber noch keinen Bauern','Gleich auf c6 und e5 zu schlagen gewinnt aber noch keinen Bauern'],['droht wirklich Lxc6 nebst Sxe5 –','droht wirklich der Schlag auf c6 und danach auf e5.'],
 ['bereitet …b5 (Gegenangriff am Damenflügel) vor','bereitet den eigenen Vorstoß b5 vor'],['mit g4–g5 die Bauern','mit g4 und g5 die Bauern'],['Sturm g4–g5–h4','Sturm mit g4, g5 und h4'],['(Weiß kann nicht e5 vorstoßen) ',''],[' (Auf f5 würde er einfach geschlagen.)',' Auf f5 würde er einfach geschlagen.'],
 ['nicht nach c3 (da steht der Bauer)','nicht nach c3, da steht der Bauer'],[' (h7)',', genauer auf h7'],[' (d2–f1–g3)',', über d2 und f1 nach g3'],['verhindert …Sg4 (Angriff auf den Läufer e3)','verhindert den Springer auf g4'],['für …b5 und …Tc8','für den Vorstoß b5 und den Turm auf c8'],[' (»Giuoco Pianissimo« – das ganz ruhige Spiel)','. Das nennt man Giuoco Pianissimo, das ganz ruhige Spiel'],['verhindert …Lg4, das den Springer','verhindert den Läufer auf g4, der den Springer'],['mit Lh6 Druck','mit dem Läufer auf h6 Druck']]
function sprich(t,who){
 for(const [a,b] of GLATT)t=t.replace(a,b)
 const feld=f=>(f[0]==='h'&&who==='fridolin'?'Ha':f[0].toUpperCase())+' '+ZAHL[f[1]]
 return t.replace(/»|«/g,'').replace(/ ?\(([cd])\)/g,'').replace(/(auf der|steht auf der) 6\. Reihe/g,'$1 sechsten Reihe').replace(/6\. Reihe/g,'sechste Reihe').replace(/4\. Reihe/g,'vierte Reihe')
  .replace(/(\bDiagonale[n]? |\(|, )?([a-h][1-8])–([a-h][1-8])–([a-h][1-8])/g,(_,v='',a,b,c)=>v+feld(a)+', '+feld(b)+', '+feld(c))
  .replace(/([a-h])([1-8])–([a-h])([1-8])/g,(_,a,b,c,d)=>feld(a+b)+(a===c?', ':' bis ')+feld(c+d))
  .replace(/…?\b([KDTLS])(x?)([a-h][1-8])\b/g,(_,p,x,f)=>PC[p]+(x?' schlägt ':' ')+feld(f)).replace(/…(?=[a-h][1-8])/g,'').replace(/\b[a-h][1-8]\b/g,feld)
  .replace(/\b([a-h])-(?=[A-Z])/g,(_,a)=>a.toUpperCase()+'-').replace(/JETZT/g,'Jetzt').replace(/NICHT/g,'nicht')
}
// Fridolins Sie-Form gilt auch für Sprechfassungen. Dieselbe Liste wie in der App.
const LEHR_SIE=(()=>{const q=fs.readFileSync(path.join(__dirname,'../src/app/13b-endspiel-wege.js'),'utf8'),a=q.search(/const LEHR_SIE ?=/);return Function(q.slice(a,q.indexOf('const lehrSie'))+';return LEHR_SIE')()})()
const sieForm=t=>LEHR_SIE.reduce((s,[a,b])=>s.replaceAll(a,b),t)
// Geschichten zu den Namen nennen Zugnummern und Jahreszahlen. Gesprochen reicht der Zug.
const NAMEN=[[/\d\.?…?(?=[KDTLS]?x?[a-h][1-8]|dxc4)/g,''],[/…(?=[KDTLS]?[a-h][1-8])/g,''],['2dxc4','dem Schlagen auf c4'],['mit dxc4','mit dem Schlagen auf c4'],['nach 1.e4 e5','nach e4 und e5'],['nach e4 e5','nach e4 und e5'],['Der Aufbau Le3, f3, Dd2, lange Rochade','Der Aufbau mit Le3, f3, Dd2 und langer Rochade'],[/ \((\d{4})–(\d{4})\)/g,', $1 bis $2,'],[' bzw. ',' oder '],['16. und 17. Jahrhunderts','sechzehnten und siebzehnten Jahrhunderts'],['19. Jahrhunderts','neunzehnten Jahrhunderts'],['1980ern','achtziger Jahren'],['1920er-Jahre','zwanziger Jahre'],[/[„“]/g,''],[' (Zeit, Zentrum, Angriff)',', zum Beispiel Zeit, Zentrum oder Angriff'],[' nicht (2…e6)',' nicht, sondern zieht e6'],[' nicht (e6)',' nicht, sondern zieht e6'],[/ \((c4|f4)\)/g,', auf $1'],[/,,/g,',']]
const name=(t,who)=>sprich(NAMEN.reduce((s,[a,b])=>s.replace(a,b),t),who)
const spricht=(who,art)=>stimmen().includes(who)&&(art!=='mini'||MINISPIELE.includes(who))
// Erklärtexte brauchen keine Regieanweisung, die Zeichen kosten nur Guthaben
const ton=(who,art)=>{const f=FIGUR[who]||{};return art==='teil'||art==='lehre'||art==='mini'&&COACH_NEU.includes(who)?'':f[art]||f['*']||TON[art]}
function liste(saetze){
 const out=['# Trainer und Gegner am Brett. Erzeugt von: node tests/brettsaetze.cjs --schreiben','# „zeigt“ ist der Text auf dem Bildschirm, wenn er Felder, Züge, Zahlen oder Namen enthält (#). Der Name der Aufnahme folgt aus Figur und Text.']
 for(const [id,who,art,,t,k] of saetze){
  if(!spricht(who,art))continue
  const say=(who==='fridolin'&&GESPROCHEN[k]?sieForm(GESPROCHEN[k]):GESPROCHEN[k])||(k[0]==='@'?k.slice(k.indexOf('=')+1):k==='~name'?name(t,who):k==='~zug'?sprich(t,who):k[0]==='~'?teil(t,who):t),tag=ton(who,art)
  if(say.includes('#'))throw Error('Lücke ohne Sprechtext: '+k+' '+t)
  out.push('','['+id+']',...(say===t?[]:['zeigt: '+t]),who+': '+(tag?'['+tag+'] ':'')+say)
 }
 return out.join('\n')+'\n'
}
let STIMMEN
const stimmen=()=>{const R=path.join(__dirname,'../inhalte/figuren');return STIMMEN??=fs.readdirSync(R).filter(n=>{try{return JSON.parse(fs.readFileSync(path.join(R,n,'figur.json'),'utf8')).stimme}catch(e){return false}})}
module.exports={sammeln,liste,stimmen,spricht,ton,GESPROCHEN,ZIEL}
if(require.main===module){
 const {chromium}=require('playwright-core'),{server,seed}=require('./browser-fixture.cjs')
 server.listen(0,'127.0.0.1',async()=>{
  seed({state:{lm:{},endg:{}},hero:{pro:true}});const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH}),p=await b.newPage({locale:'de-DE'})
  await p.addInitScript(()=>localStorage.setItem('ot-lang','de'));await p.goto('http://127.0.0.1:'+server.address().port+'/frame');await p.waitForFunction(()=>typeof vlKey==='function'&&HJ.synced)
  const t=liste(await p.evaluate(sammeln),stimmen());if(process.argv.includes('--schreiben'))fs.writeFileSync(ZIEL,t);console.log(t.split('\n[').length-1,'Sätze');await b.close();process.exit()
 })
}
