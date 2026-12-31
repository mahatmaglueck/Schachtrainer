/* ================= Endspiele: der Lösungsweg =================
   Jedes Endspiel hat eine Leitfrage (end.<id>.q) und drei Schritte (end.<id>.1 bis .3). END_STEP erkennt am Brett, welcher dran ist.
   Der erste Tipp nennt den Schritt, der zweite die Figur, der dritte den Zug. Mattführung und Umwandlung spielt immer Weiß, Remis hält Schwarz.
   Alle Stellungen und ersten Züge sind mit der Endspieldatenbank geprüft, der Durchbruch mit acht Steinen mit Stockfish (docs/didaktik.md, „Endspiele“). */
const endFile = s => s.charCodeAt(0) - 97,
  endRank = s => +s[1] - 1,
  endDist = (a, b) => Math.max(Math.abs(endFile(a) - endFile(b)), Math.abs(endRank(a) - endRank(b)));
const END_STEP = {
  kqk: ({ K, k }) => (![endFile(k), endRank(k)].some(x => x === 0 || x === 7) ? 0 : endDist(K, k) <= 2 ? 2 : 1),
  krk({ K, k, R: [r] }) {
    if (!r) return null;
    const facing = (a, b) => a(k) === a(K) && Math.abs(b(k) - b(K)) === 2 && 2 * b(r) === b(k) + b(K);
    if (facing(endFile, endRank) || facing(endRank, endFile)) return 2;
    const cut = at => Math.abs(at(k) - at(r)) === 1 && (at(K) - at(r)) * (at(k) - at(r)) <= 0;
    return endDist(k, r) > 1 && (cut(endRank) || cut(endFile)) ? 1 : 0;
  },
  krrk({ K, k, R }) {
    if (R.length < 2) return null;
    if (R.some(r => endDist(k, r) === 1 && endDist(K, r) > 1)) return 2;
    return R.some(r => Math.abs(endRank(k) - endRank(r)) === 1 || Math.abs(endFile(k) - endFile(r)) === 1) ? 1 : 0;
  },
  kpk: ({ K, P: [p] }) => (!p ? null : endRank(p) >= 5 ? 2 : endRank(K) <= endRank(p) ? 0 : endRank(K) >= 5 ? 2 : 1),
  kpkd: ({ K, k, P: [p] }) =>
    !p ? null : endRank(K) > endRank(p) ? 2 : endFile(k) === endFile(p) && endRank(k) === endRank(p) + 1 ? 1 : 0,
  lucena: ({ k, P: [p], R: [r], r: [foe] }) =>
    !p || !r || !foe ? null : Math.abs(endFile(k) - endFile(p)) <= 2 ? 0 : endRank(r) !== 3 ? 1 : 2,
  philidor: ({ P: [p], r: [r], R: [foe] }) =>
    !p || !r || !foe ? null : endRank(p) >= 5 ? 2 : endRank(r) === 5 ? 1 : 0,
  // Steht der eigene Bauer direkt vor dem vorderen, hält er beide fest.
  zwei: ({ P, p }) =>
    P.length < 2 || !p.length
      ? 2
      : P.some(x => endFile(x) === endFile(p[0]) && endRank(p[0]) === endRank(x) + 1)
        ? 1
        : 0,
  ecke: ({ k, P: [p] }) =>
    !p ? null : endRank(p) >= 5 ? 2 : Math.max(Math.abs(endFile(k) - endFile(p)), 7 - endRank(k)) <= 1 ? 1 : 0,
  lauf: ({ P, p }) =>
    P.some(x => endFrei(x, p)) ? 2 : P.length < 2 || P.every(x => endRank(x) === endRank(P[0])) ? 1 : 0,
  bruch: ({ P, p }) =>
    P.some(x => endFrei(x, p)) ? 2 : P.length > 2 && P.every(x => endRank(x) === endRank(P[0])) ? 0 : 1,
  // Wer dem Bauern deutlich näher ist, holt ihn sich. Vorher entscheidet der Abstand der Könige.
  fern: ({ K, k, P, p }) =>
    p.length < 2 || P.length < 2 || p.some(x => endDist(K, x) + 2 <= endDist(k, x)) ? 2 : endDist(K, k) > 2 ? 0 : 1,
  tempo: ({ P, p }) =>
    !P.length ? null : P.some(x => endFrei(x, p) || endRank(x) >= 5) ? 2 : P.some(x => endRank(x) === 1) ? 0 : 1,
  halt: ({ K, k, P, p }) => (P.length < 2 || !p.length ? 2 : endDist(K, k) > 2 ? 0 : 1),
};
// Freibauer von Weiß: Vor ihm steht auf seiner und den Nachbarlinien kein schwarzer Bauer.
const endFrei = (x, p) => !p.some(y => Math.abs(endFile(x) - endFile(y)) <= 1 && endRank(y) > endRank(x));
// Figuren als Felder: Könige K und k, sonst Listen. Großbuchstaben sind Weiß.
function endMen(g) {
  const men = { Q: [], q: [], R: [], r: [], P: [], p: [] };
  for (const s of STUDY_SQ) {
    const x = g.get(s);
    if (!x) continue;
    const key = x.color === 'w' ? x.type.toUpperCase() : x.type;
    if (x.type === 'k') men[key] = s;
    else (men[key] ||= []).push(s);
  }
  return men;
}
function endStep(id, g) {
  try {
    return END_STEP[id]?.(endMen(g)) ?? null;
  } catch (e) {
    stErr(e);
    return null;
  }
}
// Fridolin siezt. Die Texte stehen fest, deshalb genügt eine Liste der Stellen, an denen sie jemanden ansprechen.
// Erst Lernkarten, Minispiele und Prüfung, als Zeilen „du|Sie“
const LEHR_SIE = [
  ...`Beachte: |Beachten Sie: 
Du nimmst|Sie nehmen
Dazu gibst du|Dazu geben Sie
Deine Figur war|Ihre Figur war
deinen Bauern|Ihren Bauern
deinen Springer|Ihren Springer
deinen Läufer|Ihren Läufer
deinen Turm|Ihren Turm
Unterm Strich hast du|Unterm Strich haben Sie
hattest du|hatten Sie
verlierst du nichts|verlieren Sie nichts
So stehst du|So stehen Sie
behältst du deinen Gewinn|behalten Sie Ihren Gewinn
wenn er deine Figur|wenn er Ihre Figur
für deinen Gegner|für Ihren Gegner
Schau bei jedem|Schauen Sie bei jedem
Such erst nach|Suchen Sie erst nach
Frag dich vor|Fragen Sie sich vor
was dein Gegner|was Ihr Gegner
lässt deinem Gegner|lässt Ihrem Gegner
Zähl vor dem|Zählen Sie vor dem
verbessere die|verbessern Sie die
bevor du ziehst|bevor Sie ziehen
Rechne nach dem|Rechnen Sie nach dem
Zieh für|Ziehen Sie für
Ich zeige dir|Ich zeige Ihnen
Darauf spielst du|Darauf spielen Sie
Dein Zug aus|Ihr Zug aus
in deiner Partie|in Ihrer Partie
wird deine Figur|wird Ihre Figur
Schau mal, du könntest|Schauen Sie mal, Sie könnten
Achte auf die|Achten Sie auf die
Achte auf deinen|Achten Sie auf Ihren
Achte auf Ihren|Achten Sie auf Ihren
Soll ich dir|Soll ich Ihnen
Zähl nach, w|Zählen Sie nach, w
Figur deines Gegners|Figur Ihres Gegners
Figuren deines Gegners kannst du|Figuren Ihres Gegners können Sie
Welche deiner Figuren|Welche Ihrer Figuren
auf das dein Gegner|auf das Ihr Gegner
Such für jede|Suchen Sie für jede
braucht dein Bauer|braucht Ihr Bauer
Kennst du den nächsten Zug? Spiel einfach|Kennen Sie den nächsten Zug? Spielen Sie einfach
Willst du eine Figur nur zurechtrücken, sag das|Wollen Sie eine Figur nur zurechtrücken, sagen Sie das
Kannst du sofort etwas gewinnen, tu es|Können Sie sofort etwas gewinnen, tun Sie es
Schau vorher, ob deine Rochadeseite|Schauen Sie vorher, ob Ihre Rochadeseite
achte auf Matt|achten Sie auf Matt
Achte vor dem|Achten Sie vor dem
Achte darauf, wer|Achten Sie darauf, wer
Achte auf das|Achten Sie auf das
Droht dein Läufer|Droht Ihr Läufer
Droht dein Gegner|Droht Ihr Gegner
Tausche nicht in|Tauschen Sie nicht in
Zähl vorher nach, ob dein Gegner|Zählen Sie vorher nach, ob Ihr Gegner
Entscheide dich zuerst im Kopf. Welche Leichtfigur entwickelst du|Entscheiden Sie sich zuerst im Kopf. Welche Leichtfigur entwickeln Sie
Deine Figur ist im Spiel. Am Turnierbrett musst du|Ihre Figur ist im Spiel. Am Turnierbrett müssen Sie
Decke den Bauern oder greif e4 an, ohne deinen König|Decken Sie den Bauern oder greifen Sie e4 an, ohne Ihren König
Du hast die Drohung gegen e5 erkannt. Dein Zug|Sie haben die Drohung gegen e5 erkannt. Ihr Zug
Deine Dame|Ihre Dame
Rechne noch einen Zug weiter|Rechnen Sie noch einen Zug weiter
Was kannst du schlagen, wenn|Was können Sie schlagen, wenn
Ab jetzt brauchst du bis zum Gewinn|Ab jetzt brauchen Sie bis zum Gewinn
Du kannst auf verschiedene Arten schlagen. Entscheide dich|Sie können auf verschiedene Arten schlagen. Entscheiden Sie sich
Dein Gegner hat gerade gezogen. Was droht er jetzt? Verhindere es|Ihr Gegner hat gerade gezogen. Was droht er jetzt? Verhindern Sie es
Finde sie und hol sie dir|Finden Sie sie und holen Sie sie sich
Zieh einen Bauern in|Ziehen Sie einen Bauern in
Bring einen Springer oder Läufer|Bringen Sie einen Springer oder Läufer
Lass stehen, was schon im Spiel ist. Entwickle|Lassen Sie stehen, was schon im Spiel ist. Entwickeln Sie
Zieh sie dorthin|Ziehen Sie sie dorthin
Stell einen Springer in|Stellen Sie einen Springer in
Zieh deinen König Richtung|Ziehen Sie Ihren König Richtung
Rechne zu Ende: Womit schlägst du|Rechnen Sie zu Ende: Womit schlagen Sie
Zieh jetzt keinen Bauern. Entwickle|Ziehen Sie jetzt keinen Bauern. Entwickeln Sie
Gib einer Figur von der Grundreihe einen besseren Platz. Die drei Bauern vor deinem|Geben Sie einer Figur von der Grundreihe einen besseren Platz. Die drei Bauern vor Ihrem
Du hast mehr Material. Tausche eine|Sie haben mehr Material. Tauschen Sie eine
Stell einen Springer so|Stellen Sie einen Springer so
Du hast einen Freibauern. Schieb ihn|Sie haben einen Freibauern. Schieben Sie ihn
Mit welchem Königszug holst du|Mit welchem Königszug holen Sie
Am Turnierbrett musst du eine|Am Turnierbrett müssen Sie eine
Du hast gesehen, was dein Gegner|Sie haben gesehen, was Ihr Gegner
Du gewinnst sie, ohne|Sie gewinnen sie, ohne
Dein Bauer macht Druck auf die Mitte. Von dort erreichen deine|Ihr Bauer macht Druck auf die Mitte. Von dort erreichen Ihre
So verlierst du keine|So verlieren Sie keine
und du bist matt|und Sie sind matt
dein Turm ist weg|Ihr Turm ist weg
dein Läufer ist weg|Ihr Läufer ist weg
Schau mal auf die|Schauen Sie mal auf die
Siehst du schon|Sehen Sie schon
hat dein Gegner noch|hat Ihr Gegner noch
hat dein Gegner nur noch eine Antwort|hat Ihr Gegner nur noch eine Antwort
hat dein Gegner keine Antwort|hat Ihr Gegner keine Antwort
Zähl nach.|Zählen Sie nach.
Dein Gegner hat aber eine|Ihr Gegner hat aber eine
Merke dir das Ziel|Merken Sie sich das Ziel
wirkt dein Springer|wirkt Ihr Springer
Im Endspiel ist dein König|Im Endspiel ist Ihr König
Auf ein Schach muss dein Gegner|Auf ein Schach muss Ihr Gegner
Du hast bis zum letzten Schlag|Sie haben bis zum letzten Schlag
Dein Vorsprung bleibt, und dein Gegner|Ihr Vorsprung bleibt, und Ihr Gegner
Von dort deckt dein Springer|Von dort deckt Ihr Springer
Umwandlung. Dein Gegner muss|Umwandlung. Ihr Gegner muss
Dein König steht jetzt im Quadrat des Bauern. Läuft der Bauer los, holst du|Ihr König steht jetzt im Quadrat des Bauern. Läuft der Bauer los, holen Sie
Was ziehst du?|Was ziehen Sie?
deine Dame|Ihre Dame
Greif den Bauern|Greifen Sie den Bauern
Dein Bauer|Ihr Bauer
Bring eine|Bringen Sie eine
Zwei deiner Figuren|Zwei Ihrer Figuren
Dein Springer|Ihr Springer
dein Springer|Ihr Springer
Entwickle eine|Entwickeln Sie eine
Entwickle jetzt|Entwickeln Sie jetzt
hätte dich diesen|hätte Sie diesen
würde dir ein|würde Ihnen ein
Stell einen|Stellen Sie einen
Setze ihn in|Setzen Sie ihn in
Prüfe zuerst alle|Prüfen Sie zuerst alle
Hol dir den Bauern|Holen Sie sich den Bauern
Rechne weiter|Rechnen Sie weiter
Welchen Springer entwickelst du|Welchen Springer entwickeln Sie
vor deinem König|vor Ihrem König
Zwischen deinen Türmen|Zwischen Ihren Türmen
Zieh sie von|Ziehen Sie sie von
sich deine Türme|sich Ihre Türme
Du hast einen Springer mehr. Tausche jetzt|Sie haben einen Springer mehr. Tauschen Sie jetzt
Deinem Freibauern|Ihrem Freibauern
Bring ihn ans|Bringen Sie ihn ans
Tritt mit Ihrem König|Treten Sie mit Ihrem König
Tritt mit deinem König|Treten Sie mit Ihrem König
holst du ihn|holen Sie ihn
Prüfe die letzte|Prüfen Sie die letzte
Prüfe ungedeckte|Prüfen Sie ungedeckte
Kontrolliere das|Kontrollieren Sie das
Bringe den König früh|Bringen Sie den König früh
Aktiviere den|Aktivieren Sie den
Dränge beim|Drängen Sie beim
Prüfe Schachs|Prüfen Sie Schachs
Rechne den|Rechnen Sie den
Bewahre den|Bewahren Sie den
Besetze offene|Besetzen Sie offene
Vereinfache mit|Vereinfachen Sie mit
Nutze den|Nutzen Sie den
Prüfe das Quadrat|Prüfen Sie das Quadrat
Schlage den|Schlagen Sie den
Schlage mit|Schlagen Sie mit
Halte remis. Erreiche das|Halten Sie remis. Erreichen Sie das
Eine deiner Figuren ist angegriffen. Bring sie|Eine Ihrer Figuren ist angegriffen. Bringen Sie sie
Entwickle einen|Entwickeln Sie einen
deinem d-Bauern|Ihrem d-Bauern
Such ein besseres|Suchen Sie ein besseres
greift deinen Turm|greift Ihren Turm
Wohin ziehst du ihn? Prüfe, wie|Wohin ziehen Sie ihn? Prüfen Sie, wie
Gewinne Material oder rette den|Gewinnen Sie Material oder retten Sie den
Du gewinnst den Springer|Sie gewinnen den Springer
Prüfe vor jedem|Prüfen Sie vor jedem
würde deinen Turm|würde Ihren Turm
Lass die Figur|Lassen Sie die Figur
aber du gewinnst mehr, als du hergibst|aber Sie gewinnen mehr, als Sie hergeben
probier eine andere Idee oder hol dir Hilfe|probieren Sie eine andere Idee oder holen Sie sich Hilfe
Ich prüfe deinen Zug|Ich prüfe Ihren Zug
hattest du|hatten Sie
So verhinderst du|So verhindern Sie
kontrollierst du nun|kontrollieren Sie nun
Vergleiche |Vergleichen Sie 
antwortet dein Gegner|antwortet Ihr Gegner
nach deinem Schlag|nach Ihrem Schlag
Öffne eine Partie und lass sie|Öffnen Sie eine Partie und lassen Sie sie
bringt deinen König|bringt Ihren König
Bringen Sie deinen König|Bringen Sie Ihren König
Bring deinen König|Bringen Sie Ihren König
Stell deinen Turm|Stellen Sie Ihren Turm
schützt er dort deinen|schützt er dort Ihren
Zähle die|Zählen Sie die
Zähle: Bei welchem Stück bist du|Zählen Sie: Bei welchem Stück sind Sie
Zähle, wer|Zählen Sie, wer
Opfere einen|Opfern Sie einen
Halte deine Bauern|Halten Sie Ihre Bauern
Du ziehst mit dieser Figur. Geht das nicht, setzt du aus. Im Schach darfst du|Sie ziehen mit dieser Figur. Geht das nicht, setzen Sie aus. Im Schach dürfen Sie
Mach früh Platz für Läufer und Dame. Dann kannst du|Machen Sie früh Platz für Läufer und Dame. Dann können Sie
Öffne früh|Öffnen Sie früh
Lass keine|Lassen Sie keine
aber du gewinnst auch, wenn dein König|aber Sie gewinnen auch, wenn Ihr König
Prüfe zuerst, welche|Prüfen Sie zuerst, welche
Lass deine Figuren|Lassen Sie Ihre Figuren
Besetze das|Besetzen Sie das
Behalte den|Behalten Sie den
Du hast einen Springer mehr. Gewinn die|Sie haben einen Springer mehr. Gewinnen Sie die
Tausche gleichwertige|Tauschen Sie gleichwertige
wenn dein Vorteil|wenn Ihr Vorteil
Achte am Ende|Achten Sie am Ende
Tausche Figuren|Tauschen Sie Figuren
zählt deine Mehrfigur|zählt Ihre Mehrfigur
Lass nichts hängen – mit einer Figur mehr musst du|Lassen Sie nichts hängen – mit einer Figur mehr müssen Sie
Bring alle|Bringen Sie alle
Dir fehlt ein Springer. Halte |Ihnen fehlt ein Springer. Halten Sie 
dann hast du bestanden|dann haben Sie bestanden
wo dein Schatten|wo Ihr Schatten
Tausche, wo|Tauschen Sie, wo
Frag dich|Fragen Sie sich
Hol alle|Holen Sie alle
Nimm den|Nehmen Sie den
Such zuerst|Suchen Sie zuerst
von dem aus du gleich das nächste erreichst|von dem aus Sie gleich das nächste erreichen
Plan vom|Planen Sie vom
So siehst du|So sehen Sie
einen deiner acht|einen Ihrer acht
dein Gegner hat|Ihr Gegner hat
Du wurdest|Sie wurden
Stell dich so|Stellen Sie sich so
Du sammelst nur|Sie sammeln nur
versperren dir|versperren Ihnen
bevor du losgehst|bevor Sie losgehen
Such den|Suchen Sie den
Pass auf, ihr dürft euch schlagen|Passen Sie auf, beide dürfen schlagen
Schau vor jedem|Schauen Sie vor jedem
Steh nie dort, wo die andere dich|Stehen Sie nie dort, wo die andere Sie
Vergiss die|Vergessen Sie die
Deine zwei Türme|Ihre zwei Türme
Deck einen|Decken Sie einen
Überleg zuerst, was dein Gegner|Überlegen Sie zuerst, was Ihr Gegner
Sperre den König mit deiner|Sperren Sie den König mit Ihrer
Nimm ihm zuerst eine ganze Reihe weg und komm ihm|Nehmen Sie ihm zuerst eine ganze Reihe weg und kommen Sie ihm
Bring einen deiner|Bringen Sie einen Ihrer
Deine Bauern sind|Ihre Bauern sind
Sperre ihn|Sperren Sie ihn
Halte die Schafe|Halten Sie die Schafe
Bring jede|Bringen Sie jede
Brauch so|Brauchen Sie so
Halte mit deinen|Halten Sie mit Ihren
hast du verloren|haben Sie verloren
Greif von der Seite oder von hinten an und bring keinen|Greifen Sie von der Seite oder von hinten an und bringen Sie keinen
Du ziehst beide|Sie ziehen beide
Lass alle|Lassen Sie alle
Geh zuerst|Gehen Sie zuerst
Fang am Rand an und lass in|Fangen Sie am Rand an und lassen Sie in
Tippe ein|Tippen Sie ein
Finde alle|Finden Sie alle
Zieh mit dem Springer über das Feld und betritt|Ziehen Sie mit dem Springer über das Feld und betreten Sie
Wo du warst, darfst du|Wo Sie waren, dürfen Sie
dich schlagen|Sie schlagen
hat dich geschlagen|hat Sie geschlagen
Findest du den|Finden Sie den
Du hast deine Bärchen|Sie haben Ihre Bärchen
Du hast alle besiegt|Sie haben alle besiegt
Versuch es noch einmal|Versuchen Sie es noch einmal
Halte mehr|Halten Sie mehr
hat deine Bauern gestoppt. Lass sie|hat Ihre Bauern gestoppt. Lassen Sie sie
Deine Türme|Ihre Türme
Achte zuerst|Achten Sie zuerst
Du bist Weiß und beginnst|Sie sind Weiß und beginnen
Du bist Weiß – würfle für deinen|Sie sind Weiß – würfeln Sie für Ihren
du setzt aus|Sie setzen aus
Du stehst im Schach: Diesmal darfst du|Sie stehen im Schach: Diesmal dürfen Sie
Halte ihn auf – oder sei schneller|Halten Sie ihn auf – oder seien Sie schneller
Schieb ihn|Schieben Sie ihn
Versperre ihm|Versperren Sie ihm
Denk an deine Partie|Denken Sie an Ihre Partie
Siehst du es|Sehen Sie es
hatte dein Gegner|hatte Ihr Gegner
Deine Figur|Ihre Figur
hast du dieselbe|haben Sie dieselbe
wurde deine Dame|wurde Ihre Dame
stand dein König|stand Ihr König
wartete dein König|wartete Ihr König
hast du etwas|haben Sie etwas
hat dich Material|hat Sie Material
hast du deinen König|haben Sie Ihren König
ging dein Springer|ging Ihr Springer
konnte dein Gegner deine|konnte Ihr Gegner Ihre
konnte dein Gegner|konnte Ihr Gegner
hätte dein Freibauer|hätte Ihr Freibauer
holt dein König|holt Ihr König
Achte noch einmal|Achten Sie noch einmal
Lass nur keine|Lassen Sie nur keine
Geh zu Erna|Gehen Sie zu Erna
Den Teil hast du gemeistert|Den Teil haben Sie gemeistert
Den Aspekt hast du erfüllt|Den Aspekt haben Sie erfüllt
Schau dir die Partie an und versuch es|Schauen Sie sich die Partie an und versuchen Sie es
Gewinn gegen|Gewinnen Sie gegen
Gewinn ohne|Gewinnen Sie ohne
soll dich weiter|soll Sie weiter
schaut dir ab jetzt|schaut Ihnen ab jetzt`
    .split('\n')
    .map(z => z.split('|')),
  ['nach deinem Zug', 'nach Ihrem Zug'],
  ['deinem König', 'Ihrem König'],
  ['deinen König', 'Ihren König'],
  ['Dein König', 'Ihr König'],
  ['dein König', 'Ihr König'],
  ['dein Turm', 'Ihr Turm'],
  ['deinen Turm', 'Ihren Turm'],
  ['Stell dich ihm', 'Stellen Sie sich ihm'],
  ['Stell de', 'Stellen Sie de'],
  ['Stell Ihren', 'Stellen Sie Ihren'],
  ['Stell die', 'Stellen Sie die'],
  ['Lass die', 'Lassen Sie die'],
  ['und hol Ihren', 'und holen Sie Ihren'],
  ['Setz mit', 'Setzen Sie mit'],
  ['Bring Ihren', 'Bringen Sie Ihren'],
  ['zieh ihn', 'ziehen Sie ihn'],
  ['Zieh ihn', 'Ziehen Sie ihn'],
  ['Geh mit', 'Gehen Sie mit'],
  ['Nimm die', 'Nehmen Sie die'],
  ['Fehlt dir', 'Fehlt Ihnen'],
  ['geh zur', 'gehen Sie zur'],
  ['mach dem', 'machen Sie dem'],
  ['Kannst du dich', 'Können Sie sich'],
  ['kannst du dich', 'können Sie sich'],
  ['Bleib auf', 'Bleiben Sie auf'],
  ['Musst du', 'Müssen Sie'],
  ['geh gerade', 'gehen Sie gerade'],
  ['Vertreib den', 'Vertreiben Sie den'],
  ['Bau die', 'Bauen Sie die'],
  ['geh auf', 'gehen Sie auf'],
  ['stell Ihren', 'stellen Sie Ihren'],
  ['Sperr den', 'Sperren Sie den'],
  ['und gib von', 'und geben Sie von'],
  ['Du bist matt', 'Sie sind matt'],
  ['Merke dir', 'Merken Sie sich'],
  ['Schau dir den', 'Schauen Sie sich den'],
  ['Schau dir die', 'Schauen Sie sich die'],
  [': Tippe auf', ': Tippen Sie auf'],
  ['Du spielst', 'Sie spielen'],
  ['Zieh den', 'Ziehen Sie den'],
  ['dann bist du dran', 'dann sind Sie dran'],
  ['jetzt du', 'jetzt Sie'],
  ['Stell ', 'Stellen Sie '],
  ['Versuch es', 'Versuchen Sie es'],
  ['sage ich dir', 'sage ich Ihnen'],
  ['ziehst du selbst', 'ziehen Sie selbst'],
  ['probierst du es', 'probieren Sie es'],
  ['Nachweis versuche', 'Nachweis versuchen Sie'],
  ['dein Fortschritt', 'Ihr Fortschritt'],
  ['Hast du', 'Haben Sie'],
  ['hast du hier', 'haben Sie hier'],
  ['dein Bauer hängt', 'Ihr Bauer hängt'],
  ['dein Läufer hängt', 'Ihr Läufer hängt'],
  ['dein Turm hängt', 'Ihr Turm hängt'],
  // Die sieben Endspiele aus docs/schachwissen.md. Hier steht schon, was die Zeilen davor geändert haben.
  ...`Halte den vorderen|Halten Sie den vorderen
Oder hol Ihren|Oder holen Sie Ihren
Stellen Sie deinen direkt|Stellen Sie Ihren direkt
Lass den anderen|Lassen Sie den anderen
Schlag ihn, oder stellen Sie|Schlagen Sie ihn, oder stellen Sie
Lauf in|Laufen Sie in
kann dich dieser|kann Sie dieser
Du bist rechtzeitig|Sie sind rechtzeitig
Bleib in der|Bleiben Sie in der
und zieh nur|und ziehen Sie nur
dicht vor dir. Schlag ihn|dicht vor Ihnen. Schlagen Sie ihn
bleib in der|bleiben Sie in der
notfalls bist du|notfalls sind Sie
Hol zuerst deinen|Holen Sie zuerst Ihren
Schlag nicht, stoß|Schlagen Sie nicht, stoßen Sie
trifft deine neue|trifft Ihre neue
Lauf durch und schau|Laufen Sie durch und schauen Sie
einer deiner Bauern|einer Ihrer Bauern
Opfere den|Opfern Sie den
Schau, von|Schauen Sie, von
Lauf los|Laufen Sie los
Zähl die Felder|Zählen Sie die Felder
Nach deinem Zug|Nach Ihrem Zug
Stellen Sie dich|Stellen Sie sich
und du gehst auf|und Sie gehen auf
Du bist vorbei|Sie sind vorbei
und bring dann deinen|und bringen Sie dann Ihren
wenn dein Bauer ankommt|wenn Ihr Bauer ankommt
Kommt dein Bauer|Kommt Ihr Bauer
schlag zurück|schlagen Sie zurück
läuft dein letzter|läuft Ihr letzter
kannst du dich dann|können Sie sich dann
Lauf nicht|Laufen Sie nicht
Halte Abstand|Halten Sie Abstand
an deinen Bauern|an Ihren Bauern
Bleib vor|Bleiben Sie vor
und stell dich dem|und stellen Sie sich dem`
    .split('\n')
    .map(z => z.split('|')),
];
const lehrSie = (t, id = coach().id) =>
  HJ_DE() && id === 'fridolin' ? LEHR_SIE.reduce((s, [a, b]) => s.replaceAll(a, b), String(t || '')) : t;
const endStepText = (id, step) => (step == null ? '' : lehrSie(T('end.' + id + '.' + (step + 1))));
// Bewertung im Endspiel: ausgerechnet, wo es geht (13a-endspiel-tabelle.js), sonst Stockfish. mate zählt die Züge von Weiß bis zum Ziel.
async function endEval(fen, ms) {
  const x = etLook(fen);
  return x ? { src: 'exakt', cp: 0, mate: x.n, best: null } : evalPos(fen, ms);
}
// Der Gegner wehrt sich so lange wie möglich. Bei gleich guten Zügen entscheidet der Zufall, damit nicht jede Partie gleich läuft.
function endDefend(fen) {
  const g = new Chess(fen),
    out = [];
  for (const m of g.moves({ verbose: true })) {
    const h = new Chess(fen);
    h.move(m);
    const n = etLook(h.fen())?.n;
    if (n != null) out.push([m.from + m.to + (m.promotion || ''), n]);
  }
  const best = out.filter(x => x[1] === Math.max(...out.map(y => y[1])));
  return best.length ? best[Math.floor(Math.random() * best.length)][0] : null;
}
/* Hat der letzte Zug das Ziel verschenkt? a ist die Bewertung danach aus Sicht von Weiß.
   Gemessen an 183 Zügen: Erhaltene Gewinne ab +3,9, verschenkte bis +0,4. Erhaltenes Remis ab -0,6, verschenktes bis -3,3. */
function endSpoiled(goal, my, a) {
  if (!a || !['Stockfish', 'exakt'].includes(a.src) || a.over) return false;
  const sign = my === 'w' ? 1 : -1,
    mine = a.mate ? sign * Math.sign(a.mate) * 1e4 : sign * (a.cp || 0);
  return goal === 'draw' ? mine <= -200 : mine < 200;
}
// Nur Figuren und Zugrecht, ohne Zugzähler
const endPlace = g => g.fen().split(' ').slice(0, 2).join(' ');
function endSeen(g) {
  const seen = new Set(),
    h = g.history({ verbose: true }),
    start = h.length ? g.header?.().FEN : null;
  if (!start) return seen;
  const x = new Chess(start);
  seen.add(endPlace(x));
  for (const m of h) {
    x.move(m);
    seen.add(endPlace(x));
  }
  return seen;
}
// Züge, die zum laufenden Schritt passen, auch wenn sie ihn noch nicht abschließen. Beim letzten Schritt und auf der Treppe ist der beste Zug der Plan.
const END_FITS = {
  kqk: { 1: (m, a, b) => m.piece === 'k' && endDist(b.K, b.k) < endDist(a.K, a.k) },
  krk: { 1: (m, a, b) => m.piece === 'k' && endDist(b.K, b.k) < endDist(a.K, a.k) },
  lucena: {
    0: (m, a) => m.piece === 'r' && m.san.includes('+') && endFile(m.to) === endFile(a.k) && endRank(m.to) <= 1,
  },
  philidor: {
    1: m => m.piece === 'r' && endRank(m.to) === 5,
    2: m => m.piece === 'r' && (endRank(m.from) > 1 ? endRank(m.to) <= 1 : m.san.includes('+')),
  },
};
/* Derselbe Tipp, wenn alles ausgerechnet ist. Ein Zug, der zum Schritt passt, darf einen Umweg von einem Zug machen,
   aber nur solange das Zuglimit trotzdem sicher reicht. null: Hier hilft die Tabelle nicht weiter. */
function endExactMove(id, g, goal, top) {
  const fen = g.fen(),
    here = etLook(fen),
    now = endStep(id, g),
    men = endMen(g),
    used = Math.ceil(g.history().length / 2),
    lim = ENDG.find(e => e.id === id).lim;
  if (!here || (goal !== 'draw' && here.n == null) || (goal === 'draw' && here.n != null)) return null;
  const seen = endSeen(g),
    all = [];
  for (const m of g.moves({ verbose: true })) {
    const h = new Chess(fen),
      u = m.from + m.to + (m.promotion || '');
    h.move(m);
    if (h.in_checkmate()) return { u, plan: true };
    // Umwandeln ist das Ziel. Die Dame zuerst, der Turm nur, wenn sie patt setzen würde.
    if (m.promotion) {
      if (here.n === 1 && 'qr'.includes(m.promotion) && !h.in_stalemate())
        all.push({ u, n: m.promotion === 'q' ? 0 : 0.5, step: 2, fit: true });
      continue;
    }
    const n = etLook(h.fen())?.n,
      step = endStep(id, h);
    if (goal === 'draw' ? n != null : n == null) continue;
    const fit =
      now != null && ((step > now && (goal === 'draw' || step > top)) || !!END_FITS[id]?.[now]?.(m, men, endMen(h)));
    all.push({ u, n: n || 0, step, fit, seen: seen.has(endPlace(h)) });
  }
  if (!all.length) return null;
  const least = Math.min(...all.map(x => x.n)),
    near = (a, b) => a.n - b.n || (b.step ?? -1) - (a.step ?? -1);
  const fits = all
    .filter(x => x.fit && (goal === 'draw' || (!x.seen && x.n <= least + 1 && used + 1 + x.n <= lim)))
    .sort(near);
  const pick = fits[0] || all.sort(near)[0];
  return { u: pick.u, plan: pick.fit || now === 2 || (id === 'krrk' && now === 1) };
}
/* Ein Freibauer, den niemand mehr einholt, läuft. Sonst spaziert der König herum, weil jeder Zug gewinnt.
   Weiß ist am Zug: Nach n Schritten steht die Dame, der schwarze König hatte bis dahin n Züge, der schnellste schwarze Bauer n - 1. */
function endLaeufer(g) {
  const men = endMen(g);
  if (g.turn() !== 'w' || g.in_check() || Object.keys(men).some(t => /[qrbn]/.test(t) && men[t].length)) return null;
  const rivale = Math.min(9, ...men.p.map(y => endRank(y) - (endRank(y) === 6 ? 1 : 0))),
    frei = men.P.map(x => {
      const r = endRank(x),
        n = 7 - r - (r === 1 ? 1 : 0),
        weg = Array.from({ length: 7 - r }, (_, i) => x[0] + (r + 2 + i));
      return {
        x,
        n,
        weg,
        ok: endFrei(x, men.p) && weg.every(s => !g.get(s)) && endDist(men.k, weg.at(-1)) > n && rivale >= n,
      };
    })
      .filter(b => b.ok)
      .sort((a, b) => a.n - b.n)[0];
  return frei ? frei.x + frei.weg[endRank(frei.x) === 1 ? 1 : 0] + (frei.n === 1 ? 'q' : '') : null;
}
/* Der Zug für den dritten Tipp. Lieber einer, der zum Schritt passt (plan), aber nur, wenn er genauso vorankommt wie der beste Zug.
   Ein Matt darf höchstens einen Zug länger dauern. Beim Gewinnen führt kein Tipp in eine Stellung zurück, die schon da war. Ein Schritt, der schon einmal erreicht war (top), wird nicht neu angesteuert, sonst dreht man sich im Kreis. */
async function endPlanMove(id, g, goal, my, top = -1) {
  const sure = endExactMove(id, g, goal, top);
  if (sure) return sure;
  const lauf = goal === 'promote' && endLaeufer(g);
  if (lauf) return { u: lauf, plan: true };
  const fen = g.fen(),
    now = endStep(id, g),
    men = endMen(g),
    fits = [],
    fresh = [],
    seen = goal === 'draw' ? new Set() : endSeen(g);
  for (const m of g.moves({ verbose: true })) {
    const h = new Chess(fen),
      u = m.from + m.to + (m.promotion || '');
    h.move(m);
    if (h.in_checkmate()) return { u, plan: true };
    if (h.game_over() || seen.has(endPlace(h))) continue;
    fresh.push([u, h.fen()]);
    if (now == null) continue;
    const step = endStep(id, h);
    if ((step > now && (goal === 'draw' || step > top)) || END_FITS[id]?.[now]?.(m, men, endMen(h)))
      fits.push([u, h.fen()]);
  }
  let best = await evalPos(fen, 500),
    pick = null;
  // Der beste Zug würde wiederholen: unter den neuen Stellungen das schnellste Matt suchen, sonst die beste Bewertung.
  if (best?.src === 'Stockfish' && !fresh.some(x => x[0] === best.best)) {
    let top = null;
    for (const [u, f] of fresh.slice(0, 24)) {
      const a = await endEval(f, 80),
        v = !a || endSpoiled(goal, my, a) ? null : a.mate ? 1e5 - Math.abs(a.mate) : Math.abs(a.cp || 0);
      if (v != null && (!top || v > top.v)) top = { u, v };
    }
    if (top) best = { ...best, best: top.u, mate: top.v > 5e4 ? 1e5 - top.v : null };
  }
  if (best?.src === 'Stockfish')
    for (const [u, f] of fits.slice(0, 8)) {
      const a = await endEval(f, 150);
      if (!a || endSpoiled(goal, my, a)) continue;
      const far = a.mate ? Math.abs(a.mate) : 99;
      // Ist das Matt noch zu weit weg zum Ausrechnen, genügt, dass der Gewinn bleibt.
      if (goal === 'mate' && best.mate && far > Math.abs(best.mate) + 1) continue;
      if (!pick || far < pick.far) pick = { u, far };
    }
  return pick
    ? { u: pick.u, plan: true }
    : best?.best
      ? { u: best.best, plan: now === 2 || (id === 'krrk' && now === 1) || fits.some(x => x[0] === best.best) }
      : null;
}
