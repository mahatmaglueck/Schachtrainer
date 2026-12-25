/* ---------- Gustavs Narrenkalender: kuriose Tage als Mini-Kapitel ----------
   Alle Blätter liegen fertig im Code. Jedes geht an seinem Tag auf und bleibt NAR_DAYS (7) Tage offen – oder so viele,
   wie das Blatt in `days` angibt; danach wieder im nächsten Jahr. Story-Absätze dürfen ein Text oder eine Liste sein.
   Große Blätter (big) haben eine eigene Gastfigur. Duelle können eine Bedingung haben (cond), die beim Partieende geprüft wird. */
CHARS.push(
  {
    id: 'paul',
    e: '🧶',
    n: 'Pullunder-Paul',
    elo: 900,
    d: 'Holzfäller aus den Bergen im dicksten Pullover der Welt. Spielt gemütlich und solide.',
    ow: ['London-System', 'Italienisch'],
    ob: ['Caro-Kann', 'Slawisch'],
    bl: 0.12,
    ms: 500,
    hid: true,
  },
  {
    id: 'kasi',
    e: '🤹',
    n: 'Gaukler Kasimir',
    elo: 1000,
    d: 'Jongliert mit Läufern und spielt nur Eröffnungen, die in keinem Buch stehen.',
    ow: ['Grob (1.g4)', 'Polnisch (1.b4)', 'Van-Geet (1.Sc3)'],
    ob: ['Owen-Verteidigung', 'Nimzowitsch-Verteidigung', 'Albin-Gegengambit'],
    bl: 0.1,
    ms: 500,
    hid: true,
  },
  {
    id: 'kapt',
    e: '🏴‍☠️',
    n: 'Käpt’n Krummbein',
    elo: 1150,
    d: 'Pirat mit Holzbein. Entert jedes Brett mit Gambits.',
    ow: ['Königsgambit', 'Wiener Partie'],
    ob: ['Albin-Gegengambit', 'Benko-Gambit'],
    bl: 0.09,
    ms: 600,
    hid: true,
  },
);
HJ_PORT.push('paul', 'kasi', 'kapt');
{
  const st = document.createElement('style');
  st.textContent = ['paul', 'kasi', 'kapt']
    .map(
      id =>
        `html:not(.av-${id}) [data-av="${id}"]{background-image:none!important;color:inherit!important;font-size:revert!important}`,
    )
    .join('');
  document.head.appendChild(st);
}
const NAR_DAYS = 7;
const narFri2 = y => {
  const d = new Date(y, 1, 1);
  d.setDate(1 + ((5 - d.getDay() + 7) % 7) + 7);
  return d;
};
const narA = v => (Array.isArray(v) ? v : [v]);
const N_ = (k, t, t_en, m, story, story_en, task, out, out_en, x) =>
  Object.assign({ k, t, t_en, m, story: narA(story), story_en: narA(story_en), task, out, out_en }, x || {});
const HNAR = [
  {
    id: 'quak',
    d: y => new Date(y, 0, 13),
    ico: '🦆',
    g: [ART.gold74, ART.amber45],
    t: 'Tag des Quietscheentchens',
    t_en: 'Rubber Duck Day',
    steps: [
      N_(
        'nq1',
        'Enten im Wirtshaus',
        'Ducks in the inn',
        'erna',
        'Gustav reißt ein Blatt vom Kalender: „Tag des Quietscheentchens.“ Kaum gesagt, quietscht es am Fenstertisch. Lotte hat sämtliche Figuren gegen Gummienten getauscht – und ist mächtig stolz darauf.',
        'Gustav tears a sheet off the calendar: “Rubber Duck Day.” No sooner said than something squeaks at the window table. Lotte has swapped all her pieces for rubber ducks – and is very proud of it.',
        {
          type: 'count',
          m: 'tac',
          n: 2,
          th: ['hangingPiece'],
          go: 'taktik',
          goT: 'Zwei Rätsel lösen',
          goT_en: 'Solve two puzzles',
          say: 'Enten schwimmen gern ungeschützt herum, Kind. Such zweimal die, die keiner bewacht.',
          say_en: 'Ducks like to swim around unprotected, child. Twice, find the one nobody is guarding.',
        },
        'Erna nickt. „Jetzt weißt du, wo die Enten schwimmen.“',
        'Erna nods. “Now you know where the ducks swim.”',
      ),
      N_(
        'nq2',
        'Das Quietsch-Duell',
        'The squeak duel',
        'erna',
        'Lotte drückt auf ihre Dame-Ente. QUIETSCH. „Wer mehr Enten fängt, gewinnt!“',
        'Lotte squeezes her queen duck. SQUEAK. “Whoever catches more ducks wins!”',
        {
          type: 'duel',
          bot: 'lotte',
          need: 'win',
          cond: { caps: 4 },
          say: 'Gewinn gegen Lotte und fang dabei mindestens vier Enten – also vier Schlagzüge.',
          say_en: 'Beat Lotte and catch at least four ducks on the way – that is, four captures.',
          cf: 'Gewinnen und mindestens viermal schlagen.',
          cf_en: 'Win and capture at least four times.',
        },
        'Lotte quietscht beleidigt mit allen Enten gleichzeitig. Du bekommst den Quietsch-Sticker.',
        'Lotte squeaks all her ducks at once, offended. You get the squeak sticker.',
        { nar: 'quak' },
      ),
    ],
  },
  {
    id: 'pulli',
    big: true,
    d: narFri2,
    ico: '🧶',
    g: [ART.red77, ART.red36],
    boss: 'paul',
    t: 'Dicker-Pulli-Tag',
    t_en: 'Thick Sweater Day',
    steps: [
      N_(
        'np1',
        'Die Heizung bleibt aus',
        'The heating stays off',
        'gustav',
        'Heute bleibt die Heizung im Wirtshaus aus – Dicker-Pulli-Tag. Durch die Tür stapft ein Riese von Mann in einem Pullover, so dick wie eine Matratze: Pullunder-Paul, Holzfäller aus den Bergen. „Wer bei mir friert“, brummt er, „hat seinen König nicht warm eingepackt.“',
        'Today the heating in the inn stays off – Thick Sweater Day. A giant of a man stomps through the door in a sweater as thick as a mattress: Pullunder Paul, woodcutter from the mountains. “Whoever freezes against me,” he growls, “didn’t wrap their king up warm.”',
        {
          type: 'count',
          m: 'line',
          n: 1,
          go: 'open',
          rep: 0,
          goT: 'Eine Eröffnung spielen',
          goT_en: 'Play an opening',
          say: 'Wärm dich mit einer Eröffnung auf, {n}. Entwickeln, Rochade – dann wird dir warm.',
          say_en: 'Warm up with an opening, {n}. Develop, castle – then you’ll be warm.',
        },
        'Dir ist warm. Paul klopft auf den Stuhl gegenüber.',
        'You’re warm now. Paul pats the chair opposite him.',
      ),
      N_(
        'np2',
        'Warm eingepackt',
        'Wrapped up warm',
        'gustav',
        'Paul setzt sich, dass der Stuhl ächzt. Erna hat dir einen Schal umgelegt. „Pack ihn ein“, flüstert Gustav, „bevor der Wind kommt.“',
        'Paul sits down and the chair groans. Erna has put a scarf around you. “Wrap him up,” Gustav whispers, “before the wind comes.”',
        {
          type: 'duel',
          bot: 'paul',
          need: 'win',
          cond: { castle: 10 },
          say: 'Gewinn gegen Paul – und rochier spätestens im 10. Zug. Ein König ohne Pulli erkältet sich.',
          say_en: 'Beat Paul – and castle by move 10 at the latest. A king without a sweater catches a cold.',
          cf: 'Gewinnen und spätestens im 10. Zug rochieren.',
          cf_en: 'Win and castle by move 10 at the latest.',
        },
        'Paul zieht sich einen seiner Pullover aus und schenkt ihn dir. Er ist riesig. Du bekommst den Pulli-Sticker.',
        'Paul pulls off one of his sweaters and gives it to you. It’s enormous. You get the sweater sticker.',
        { nar: 'pulli' },
      ),
    ],
  },
  {
    id: 'putz',
    d: y => new Date(y, 2, 20),
    ico: '🌷',
    g: [ART.leaf74, ART.leaf30],
    t: 'Frühjahrsputz',
    t_en: 'Spring Cleaning Day',
    steps: [
      N_(
        'nz1',
        'Fenster auf!',
        'Open the windows!',
        'erna',
        [
          'Über Nacht ist der Frühling gekommen. Erna reißt im Wirtshaus alle Fenster auf und schlägt den Bauernhainer Boten auf, dass der Staub nur so fliegt.',
          '„Extrablatt“, liest sie. „Großer Frühjahrsputz! Zwei Läufer standen den ganzen Winter auf ihrem Feld und haben Moos angesetzt. Ein Springer wurde schlafend im Besenschrank gefunden. Alle Figuren sollen bitte sofort an die frische Luft.“',
          'Daneben steht ein Rätsel: „Mit jedem Schritt wechsle ich die Farbe, und über jeden Zaun springe ich hinweg. Wer bin ich?“ Erna zwinkert. „Erst wird geputzt, Kind. Dann wird geraten.“',
        ],
        [
          'Spring has come overnight. Erna throws open every window in the inn and opens the Pawnhollow Herald so briskly that the dust flies.',
          '“Special edition,” she reads. “Big spring clean! Two bishops stood on their squares all winter and have started growing moss. A knight was found asleep in the broom cupboard. All pieces are kindly asked to go out into the fresh air at once.”',
          'Next to it is a riddle: “With every step I change colour, and I jump over every fence. Who am I?” Erna winks. “First we clean, child. Then we guess.”',
        ],
        {
          type: 'count',
          m: 'line',
          n: 1,
          go: 'open',
          rep: 0,
          goT: 'Eine Eröffnung spielen',
          goT_en: 'Play an opening',
          say: 'Eine Eröffnung, mein Schatz. Hol jede Figur heraus, die noch im Schrank steht.',
          say_en: 'An opening, my dear. Bring out every piece that is still in the cupboard.',
        },
        'Die Fenster sind offen, die Figuren sind draußen. „Es war der Springer“, verrät Erna. „Der steht auch nie gern im Schrank.“',
        'The windows are open, the pieces are outside. “It was the knight,” Erna reveals. “He never likes standing in the cupboard either.”',
      ),
      N_(
        'nz2',
        'Alle Figuren raus',
        'Everybody out',
        'erna',
        'Mira lehnt am Zaun, den Schild frisch poliert. „Ich warte gern“, sagt sie. „Aber im Frühling warte ich draußen.“ Erna drückt dir einen Besen in die Hand.',
        'Mira leans on the fence, her shield freshly polished. “I like to wait,” she says. “But in spring I wait outside.” Erna presses a broom into your hand.',
        {
          type: 'duel',
          bot: 'mira',
          need: 'play',
          cond: { out: 12 },
          say: 'Spiel gegen Mira und hol bis zum 12. Zug beide Springer und beide Läufer heraus. Das Ergebnis ist egal, Kind.',
          say_en: 'Play Mira and bring out both knights and both bishops by move 12. The result doesn’t matter, child.',
          cf: 'Bis zum 12. Zug beide Springer und beide Läufer entwickeln.',
          cf_en: 'Develop both knights and both bishops by move 12.',
        },
        'Kein Staub mehr auf dem Brett. Mira nickt langsam. „So ist es schöner.“ Du bekommst den Frühlings-Sticker.',
        'No more dust on the board. Mira nods slowly. “It’s nicer this way.” You get the spring sticker.',
        { nar: 'putz' },
      ),
    ],
  },
  {
    id: 'narr',
    big: true,
    d: y => new Date(y, 2, 29),
    ico: '🤹',
    g: [ART.indigo77, ART.indigo36],
    boss: 'kasi',
    t: 'Einmal-am-Tag-etwas-Verrücktes-tun-Tag',
    t_en: 'Do Something Crazy Day',
    steps: [
      N_(
        'nv1',
        'Der Gaukler',
        'The juggler',
        'fridolin',
        'Am Brunnen steht ein Mann mit Schellenkappe und jongliert mit drei Läufern. „Gaukler Kasimir!“, ruft er. „Heute tut man etwas Verrücktes. Ich spiele nur Eröffnungen, die in keinem Buch stehen!“ Fridolin rückt sein Monokel zurecht: „Absurd. Aber gefährlich.“',
        'At the well stands a man in a jester’s cap, juggling three bishops. “Kasimir the juggler!” he cries. “Today you do something crazy. I only play openings that are in no book!” Fridolin adjusts his monocle: “Absurd. But dangerous.”',
        {
          type: 'count',
          m: 'tac',
          n: 2,
          th: ['mateIn1', 'fork'],
          go: 'taktik',
          goT: 'Zwei Rätsel lösen',
          goT_en: 'Solve two puzzles',
          say: 'Gegen das Unerwartete hilft nur Genauigkeit. Lösen Sie zwei kurze Aufgaben.',
          say_en: 'Only precision helps against the unexpected. Solve two short puzzles.',
        },
        'Fridolin nickt knapp. „Nun gut. Gehen wir zum Narren.“',
        'Fridolin gives a curt nod. “Very well. Let us go to the fool.”',
      ),
      N_(
        'nv2',
        'Unfug auf dem Brett',
        'Mischief on the board',
        'fridolin',
        'Kasimir zieht 1.g4 und verbeugt sich, als hätte er einen Preis gewonnen. Das halbe Dorf lacht. Fridolin lacht nicht.',
        'Kasimir plays 1.g4 and bows as if he had won a prize. Half the village laughs. Fridolin does not.',
        {
          type: 'duel',
          bot: 'kasi',
          need: 'win',
          say: 'Lassen Sie sich nicht verwirren. Zentrum, Entwicklung, Königssicherheit – dann bestrafen Sie den Unfug.',
          say_en: 'Do not be confused. Centre, development, king safety – then punish the mischief.',
        },
        'Kasimir lässt alle drei Läufer fallen und verbeugt sich trotzdem. Du bekommst den Narren-Sticker.',
        'Kasimir drops all three bishops and bows anyway. You get the fool’s sticker.',
        { nar: 'narr' },
      ),
    ],
  },
  {
    id: 'kissen',
    d: y => new Date(y, 3, 2),
    ico: '🪶',
    g: [ART.amber88, ART.amber49],
    t: 'Kissenschlacht-Tag',
    t_en: 'Pillow Fight Day',
    steps: [
      N_(
        'nk1',
        'Federn im Wirtshaus',
        'Feathers in the inn',
        'erna',
        'Ben stürmt mit zwei Kissen ins Wirtshaus. „Kissenschlacht! Heute wird geschlagen, was das Zeug hält!“ Erna seufzt und hebt eine Feder vom Brett.',
        'Ben storms into the inn with two pillows. “Pillow fight! Today we capture everything we can!” Erna sighs and picks a feather off the board.',
        {
          type: 'count',
          m: 'tac',
          n: 2,
          th: ['hangingPiece'],
          go: 'taktik',
          goT: 'Zwei Rätsel lösen',
          goT_en: 'Solve two puzzles',
          say: 'Wer gut schlagen will, muss wissen, was ungeschützt herumliegt, Kind. Zwei Rätsel.',
          say_en: 'If you want to capture well, you need to know what is lying around unprotected, child. Two puzzles.',
        },
        'Erna schüttelt die Federn aus ihrem Haar. „Jetzt du.“',
        'Erna shakes the feathers out of her hair. “Your turn.”',
      ),
      N_(
        'nk2',
        'Die große Schlacht',
        'The great battle',
        'erna',
        'Ben stellt die Figuren auf, die Kissen griffbereit. „Jeder Schlagzug ein Kissen!“',
        'Ben sets up the pieces, pillows at the ready. “One pillow for every capture!”',
        {
          type: 'duel',
          bot: 'ben',
          need: 'win',
          cond: { caps: 6 },
          say: 'Gewinn gegen Ben und schlag mindestens sechsmal. Aber nur, was sich lohnt!',
          say_en: 'Beat Ben and capture at least six times. But only what’s worth it!',
          cf: 'Gewinnen und mindestens sechsmal schlagen.',
          cf_en: 'Win and capture at least six times.',
        },
        'Ben liegt unter einem Federberg und lacht. Du bekommst den Kissen-Sticker.',
        'Ben lies under a mountain of feathers, laughing. You get the pillow sticker.',
        { nar: 'kissen' },
      ),
    ],
  },
  {
    id: 'kroete',
    d: y => new Date(y, 4, 23),
    ico: '🐢',
    g: [ART.leaf74, ART.leaf30],
    t: 'Weltschildkrötentag',
    t_en: 'World Turtle Day',
    steps: [
      N_(
        'ns1',
        'Langsam ist schnell',
        'Slow is fast',
        'theo',
        'Am Teich sonnt sich eine alte Schildkröte. Theo schaut ihr lange zu. „Weißt du, warum sie so alt wird? Sie hat es nie eilig. Genau wie Vera.“',
        'An old turtle is sunning itself by the pond. Theo watches it for a long time. “Do you know why it gets so old? It’s never in a hurry. Just like Vera.”',
        {
          type: 'count',
          m: 'end',
          n: 1,
          go: 'endspiel',
          eg: 'kpk',
          goT: 'Ein Endspiel spielen',
          goT_en: 'Play an endgame',
          say: 'Ein Endspiel in Ruhe, Zug um Zug. Wer langsam spielt, spielt genau.',
          say_en: 'An endgame, calmly, move by move. Whoever plays slowly plays precisely.',
        },
        'Die Schildkröte ist zwei Meter weitergekommen. Theo ist zufrieden.',
        'The turtle has moved two metres. Theo is satisfied.',
      ),
      N_(
        'ns2',
        'Das lange Spiel',
        'The long game',
        'theo',
        'Vera kommt den Weg entlang, ohne Eile. „Heute spielen wir lang“, sagt sie. „Wer zuerst die Geduld verliert, verliert.“',
        'Vera comes along the path, in no hurry. “Today we play long,” she says. “Whoever loses patience first, loses.”',
        {
          type: 'duel',
          bot: 'vera',
          need: 'play',
          cond: { minMoves: 40 },
          say: 'Spiel mindestens 40 Züge gegen Vera. Langsam wie die Schildkröte – das Ergebnis ist egal.',
          say_en: 'Play at least 40 moves against Vera. Slow as the turtle – the result doesn’t matter.',
          cf: 'Mindestens 40 Züge spielen.',
          cf_en: 'Play at least 40 moves.',
        },
        'Die Schildkröte ist am Ziel – und du auch. Du bekommst den Schildkröten-Sticker.',
        'The turtle has arrived – and so have you. You get the turtle sticker.',
        { nar: 'kroete' },
      ),
    ],
  },
  {
    id: 'panik',
    d: y => new Date(y, 5, 18),
    ico: '😱',
    g: [ART.sky78, ART.sky35],
    t: 'Internationaler Panik-Tag',
    t_en: 'International Panic Day',
    steps: [
      N_(
        'nn1',
        'Keine Panik',
        'Don’t panic',
        'theo',
        'Theo hängt ein Schild an die Hüttentür: „Heute ist Panik-Tag. Hier nicht.“ Drinnen wartet Kai mit der Schachuhr.',
        'Theo hangs a sign on the hut door: “Today is Panic Day. Not in here.” Inside, Kai is waiting with the chess clock.',
        {
          type: 'count',
          m: 'tac',
          n: 3,
          th: ['defensiveMove'],
          go: 'taktik',
          goT: 'Drei Rätsel lösen',
          goT_en: 'Solve three puzzles',
          say: 'Wenn es brennt: erst atmen, dann verteidigen. Drei Verteidigungsaufgaben.',
          say_en: 'When things are on fire: breathe first, then defend. Three defence puzzles.',
        },
        'Theo klopft dir auf die Schulter. „Ruhig bleiben. Jetzt kommt Kai.“',
        'Theo pats you on the shoulder. “Stay calm. Here comes Kai.”',
      ),
      N_(
        'nn2',
        'Drei Minuten',
        'Three minutes',
        'theo',
        'Kai stellt die Uhr auf drei Minuten. „Panik?“, grinst er.',
        'Kai sets the clock to three minutes. “Panicking?” he grins.',
        {
          type: 'duel',
          bot: 'kai',
          need: 'play',
          tc: '3+2',
          say: 'Eine Blitzpartie gegen Kai, 3 Minuten plus 2 Sekunden. Spiel sie einfach zu Ende – keine Panik.',
          say_en: 'A blitz game against Kai, 3 minutes plus 2 seconds. Just play it to the end – don’t panic.',
        },
        'Du hast nicht in Panik gespielt. Kai nickt anerkennend. Du bekommst den Ruhe-Sticker.',
        'You didn’t panic. Kai nods approvingly. You get the calm sticker.',
        { nar: 'panik' },
      ),
    ],
  },
  {
    id: 'schlaf',
    d: y => new Date(y, 5, 27),
    ico: '🐿️',
    g: [ART.gold74, ART.amber45],
    t: 'Siebenschläfertag',
    t_en: 'Seven Sleepers Day',
    steps: [
      N_(
        'ny1',
        'Der Gast auf dem Brett',
        'The guest on the board',
        'gustav',
        [
          'Im Garten des Wirtshauses summen die Bienen. Auf Gustavs Brett liegt ein kleines graues Tier, genau dort, wo der König stehen sollte, und schnarcht. „Ein Siebenschläfer“, flüstert Gustav.',
          '„Extrablatt“, liest Lotte vor. „Scheint heute die Sonne, bleibt es sieben Wochen schön. Regnet es heute, regnet es sieben Wochen. So sagen es die Alten. Bitte weckt den Siebenschläfer nicht, er hat das Wetter in der Pfote!“',
          'Darunter steht ein Rätsel: „Alle passen auf mich auf. Am Anfang verstecke ich mich, am Schluss werde ich gebraucht. Wer bin ich?“ Gustav schmunzelt. „Das löst du am besten mit einem Endspiel.“',
        ],
        [
          'Bees are humming in the inn’s garden. On Gustav’s board, exactly where the king should stand, lies a small grey animal, snoring. “A dormouse,” Gustav whispers.',
          '“Special edition,” Lotte reads aloud. “If the sun shines today, it will stay fine for seven weeks. If it rains today, it will rain for seven weeks. So the old folk say. Please don’t wake the dormouse, he holds the weather in his paw!”',
          'Below it is a riddle: “Everyone looks after me. At the start I hide, at the end I am needed. Who am I?” Gustav smiles. “The best way to solve that is with an endgame.”',
        ],
        {
          type: 'count',
          m: 'end',
          n: 1,
          go: 'endspiel',
          eg: 'krk',
          goT: 'Ein Endspiel spielen',
          goT_en: 'Play an endgame',
          say: 'Ein Endspiel mit dem Turm. Weck deinen König auf, denn allein schafft es der Turm nicht.',
          say_en: 'An endgame with the rook. Wake up your king, because the rook can’t do it alone.',
        },
        'Das graue Tier gähnt, streckt sich und trottet vom Brett. „Es ist der König“, sagt Gustav. „Im Endspiel muss auch er aufstehen.“',
        'The grey animal yawns, stretches and trots off the board. “It’s the king,” says Gustav. “In the endgame even he has to get up.”',
      ),
      N_(
        'ny2',
        'Sieben Wochen Sonne',
        'Seven weeks of sun',
        'gustav',
        'Der Siebenschläfer hat es sich auf Lottes Schulter bequem gemacht. „Pst“, macht sie. „Wir spielen ganz leise. Und wer einen Bauern bis ans Ende bringt, bestimmt das Wetter.“',
        'The dormouse has made himself comfortable on Lotte’s shoulder. “Shh,” she says. “We’ll play very quietly. And whoever gets a pawn to the far end decides the weather.”',
        {
          type: 'duel',
          bot: 'lotte',
          need: 'win',
          cond: { promo: 1 },
          say: 'Gewinn gegen Lotte und verwandle dabei einen Bauern. Dann scheint sieben Wochen die Sonne.',
          say_en: 'Beat Lotte and promote a pawn on the way. Then the sun will shine for seven weeks.',
          cf: 'Gewinnen und dabei einen Bauern umwandeln.',
          cf_en: 'Win and promote a pawn on the way.',
        },
        'Lotte jubelt, so leise sie kann. Der Siebenschläfer öffnet ein Auge, und die Wolke über dem Wirtshaus löst sich auf. Du bekommst den Sonnen-Sticker.',
        'Lotte cheers as quietly as she can. The dormouse opens one eye, and the cloud above the inn melts away. You get the sun sticker.',
        { nar: 'schlaf' },
      ),
    ],
  },
  {
    id: 'welt',
    big: true,
    d: y => new Date(y, 6, 20),
    ico: '♟️',
    g: [ART.amber70, ART.amber16],
    boss: 'turm',
    t: 'Weltschachtag',
    t_en: 'World Chess Day',
    steps: [
      N_(
        'nw1',
        'Besuch aus dem Turm',
        'A visit from the tower',
        'irina',
        'Am Weltschachtag hält eine Kutsche vor dem Wirtshaus. Heraus steigt Turmalin, der Meister aus dem schwarzen Turm. „Einmal im Jahr“, sagt er, „spiele ich gegen jeden, der sich traut.“ Irina steht schon neben dir.',
        'On World Chess Day a carriage stops in front of the inn. Out steps Turmalin, the master from the black tower. “Once a year,” he says, “I play anyone who dares.” Irina is already standing beside you.',
        {
          type: 'count',
          m: 'tac',
          n: 2,
          th: ['mateIn2'],
          go: 'taktik',
          goT: 'Zwei Rätsel lösen',
          goT_en: 'Solve two puzzles',
          say: 'Zwei Matt-in-zwei zum Aufwärmen. Gegen Turmalin brauchst du einen klaren Kopf.',
          say_en: 'Two mate-in-two puzzles to warm up. Against Turmalin you need a clear head.',
        },
        'Irina nickt einmal. Das reicht.',
        'Irina nods once. That is enough.',
      ),
      N_(
        'nw2',
        'Das Dorfsimultan',
        'The village simul',
        'irina',
        'Turmalin spielt an zwölf Brettern gleichzeitig. Bei dir bleibt er etwas länger stehen.',
        'Turmalin plays twelve boards at once. At yours he stays a little longer.',
        {
          type: 'duel',
          bot: 'turm',
          need: 'face',
          tc: '15+10',
          say: 'Spiel gegen Turmalin. Gewinnen musst du nicht – aber gib alles.',
          say_en: 'Play against Turmalin. You don’t have to win – but give it everything.',
        },
        'Turmalin reicht dir die Hand. „Bis nächstes Jahr.“ Du bekommst den Weltschachtag-Sticker.',
        'Turmalin shakes your hand. “Until next year.” You get the World Chess Day sticker.',
        {
          nar: 'welt',
          outLose:
            'Turmalin reicht dir trotzdem die Hand. „Du hast dich getraut. Bis nächstes Jahr.“ Du bekommst den Weltschachtag-Sticker.',
          outLose_en:
            'Turmalin shakes your hand anyway. “You dared. Until next year.” You get the World Chess Day sticker.',
        },
      ),
    ],
  },
  {
    id: 'faul',
    d: y => new Date(y, 7, 10),
    ico: '🦥',
    g: [ART.amber69b, ART.amber26b],
    t: 'Faulpelz-Tag',
    t_en: 'Lazy Day',
    steps: [
      N_(
        'nf1',
        'Die Hängematte',
        'The hammock',
        'gustav',
        'Gustav liegt in einer Hängematte vor dem Wirtshaus. „Faulpelz-Tag“, murmelt er. „Löse ein paar Matt-in-eins. Mehr Arbeit ist heute verboten.“',
        'Gustav lies in a hammock outside the inn. “Lazy Day,” he mumbles. “Solve a few mate-in-ones. Any more work is forbidden today.”',
        {
          type: 'count',
          m: 'tac',
          n: 3,
          th: ['mateIn1'],
          go: 'taktik',
          goT: 'Drei Rätsel lösen',
          goT_en: 'Solve three puzzles',
          say: 'Drei Matt-in-eins. Ein Zug, fertig, Hängematte.',
          say_en: 'Three mate-in-ones. One move, done, hammock.',
        },
        'Gustav schnarcht zufrieden.',
        'Gustav snores contentedly.',
      ),
      N_(
        'nf2',
        'Schnell fertig',
        'Done quickly',
        'gustav',
        'Mira hat einen Liegestuhl mitgebracht. „Ich will heute früh fertig sein“, sagt sie. „Du auch?“',
        'Mira has brought a deckchair. “I want to be done early today,” she says. “You too?”',
        {
          type: 'duel',
          bot: 'mira',
          need: 'win',
          cond: { maxMoves: 30 },
          say: 'Gewinn gegen Mira in höchstens 30 Zügen. Dann ab in die Hängematte.',
          say_en: 'Beat Mira in at most 30 moves. Then off to the hammock.',
          cf: 'Gewinnen in höchstens 30 Zügen.',
          cf_en: 'Win in at most 30 moves.',
        },
        'Mira gähnt. „Schon vorbei? Perfekt.“ Du bekommst den Faulpelz-Sticker.',
        'Mira yawns. “Over already? Perfect.” You get the lazybones sticker.',
        { nar: 'faul' },
      ),
    ],
  },
  {
    id: 'pirat',
    big: true,
    d: y => new Date(y, 8, 19),
    ico: '🏴‍☠️',
    g: [ART.sky64b, ART.sky20],
    boss: 'kapt',
    t: 'Sprich-wie-ein-Pirat-Tag',
    t_en: 'Talk Like a Pirate Day',
    steps: [
      N_(
        'nr1',
        'Ahoi, Landratte!',
        'Ahoy, landlubber!',
        'theo',
        'Auf dem Dorfteich schaukelt ein Floß mit Totenkopfflagge. Ein Mann mit Holzbein ruft: „Ahoi! Käpt’n Krummbein! Ich entere jedes Brett und plündere jede Figur!“ Theo seufzt: „Der spielt nur Gambits. Lern, wo die Gabeln liegen.“',
        'A raft with a skull-and-crossbones flag bobs on the village pond. A man with a wooden leg calls out: “Ahoy! Captain Crookleg! I board every board and plunder every piece!” Theo sighs: “He only plays gambits. Learn where the forks are.”',
        {
          type: 'count',
          m: 'tac',
          n: 2,
          th: ['fork'],
          go: 'taktik',
          goT: 'Zwei Rätsel lösen',
          goT_en: 'Solve two puzzles',
          say: 'Zwei Gabeln finden. Ein Pirat lässt immer etwas offen liegen.',
          say_en: 'Find two forks. A pirate always leaves something lying open.',
        },
        '„Arrr“, sagt Theo. Du schaust ihn an. Er tut so, als hätte er nichts gesagt.',
        '“Arrr,” says Theo. You look at him. He pretends he didn’t say anything.',
      ),
      N_(
        'nr2',
        'Entern!',
        'Board her!',
        'theo',
        'Krummbein stellt die Figuren auf ein Fass. „Wer verliert, schrubbt das Deck!“',
        'Crookleg sets the pieces up on a barrel. “Whoever loses scrubs the deck!”',
        {
          type: 'duel',
          bot: 'kapt',
          need: 'win',
          say: 'Gewinn gegen den Käpt’n. Nimm seine Gambit-Bauern ruhig – aber entwickle dich dabei.',
          say_en: 'Beat the captain. Feel free to take his gambit pawns – but keep developing.',
        },
        'Krummbein schrubbt fluchend das Deck. Du bekommst den Piraten-Sticker.',
        'Crookleg scrubs the deck, cursing. You get the pirate sticker.',
        { nar: 'pirat' },
      ),
    ],
  },
  {
    id: 'drachen',
    d: y => new Date(y, 9, 5),
    ico: '🪁',
    g: [ART.amber70, ART.amber16],
    t: 'Drachenfest',
    t_en: 'Kite Festival',
    steps: [
      N_(
        'nd1',
        'Die gerissene Schnur',
        'The broken string',
        'fridolin',
        [
          'Der Herbstwind fegt gelbe Blätter über den langen Weg. Fridolin hält sein Monokel fest und liest im Gehen die Zeitung.',
          '„Extrablatt“, murmelt er. „Beim Drachenfest riss eine Schnur. Der Drachen des Bürgermeisters flog über drei Dörfer und wurde zuletzt auf einer Turmspitze gesehen. Wir lernen daraus: Auf die Schnur kommt es an.“',
          '„Und hier ein Rätsel“, sagt er. „Ich gehe nur schräg und sehe mein Leben lang nur eine Farbe. Mein Bruder sieht nur die andere. Wer bin ich?“ Er faltet die Zeitung. „Die Lösung erfahren Sie nach der Arbeit.“',
        ],
        [
          'The autumn wind sweeps yellow leaves along the long road. Fridolin holds on to his monocle and reads the paper as he walks.',
          '“Special edition,” he murmurs. “At the kite festival a string snapped. The mayor’s kite flew over three villages and was last seen on top of a tower. The lesson: it all depends on the string.”',
          '“And here is a riddle,” he says. “I only walk diagonally and see only one colour all my life. My brother sees only the other. Who am I?” He folds the paper. “You will learn the answer after work.”',
        ],
        {
          type: 'count',
          m: 'tac',
          n: 2,
          th: ['pin'],
          go: 'taktik',
          goT: 'Zwei Rätsel lösen',
          goT_en: 'Solve two puzzles',
          say: 'Eine gefesselte Figur hängt wie ein Drachen an der Schnur. Finden Sie zwei Fesselungen.',
          say_en: 'A pinned piece hangs like a kite on its string. Find two pins.',
        },
        'Fridolin nickt. „Korrekt. Es ist der Läufer. Steht er auf der richtigen Schräge, hält er die Schnur.“',
        'Fridolin nods. “Correct. It is the bishop. On the right diagonal, he holds the string.”',
      ),
      N_(
        'nd2',
        'Der rote Drachen',
        'The red kite',
        'fridolin',
        'Auf dem Hügel lässt Vera einen roten Drachen steigen. Sie hat keine Eile. „Der Wind hält den ganzen Nachmittag“, sagt sie. „Spielen wir, bis er sich legt?“',
        'On the hill Vera is flying a red kite. She is in no hurry. “The wind will hold all afternoon,” she says. “Shall we play until it drops?”',
        {
          type: 'duel',
          bot: 'vera',
          need: 'play',
          cond: { minMoves: 25 },
          say: 'Spielen Sie mindestens 25 Züge gegen Vera. Halten Sie Ihre Stellung fest wie eine Drachenschnur. Das Ergebnis ist zweitrangig.',
          say_en:
            'Play at least 25 moves against Vera. Hold your position as firmly as a kite string. The result is secondary.',
          cf: 'Mindestens 25 Züge spielen.',
          cf_en: 'Play at least 25 moves.',
        },
        'Der Wind legt sich, und der rote Drachen landet sanft vor deinen Füßen. Vera schenkt ihn dir. Du bekommst den Drachen-Sticker.',
        'The wind drops, and the red kite lands gently at your feet. Vera gives it to you. You get the kite sticker.',
        { nar: 'drachen' },
      ),
    ],
  },
  {
    id: 'angst',
    d: y => new Date(y, 9, 13),
    ico: '👻',
    g: [ART.grey57, ART.blue20],
    t: 'Stell-dich-deinen-Ängsten-Tag',
    t_en: 'Face Your Fears Day',
    steps: [
      N_(
        'na1',
        'Die Höhle ruft',
        'The cave calls',
        'fridolin',
        'Fridolin steht mit der Laterne am Höhleneingang. „Heute stellen wir uns dem, was wir fürchten“, sagt er. „Bei Ihnen: der eigene Schatten.“',
        'Fridolin stands at the cave entrance with his lantern. “Today we face what we fear,” he says. “In your case: your own shadow.”',
        {
          type: 'count',
          m: 'tac',
          n: 2,
          th: ['defensiveMove', 'hangingPiece'],
          go: 'taktik',
          goT: 'Zwei Rätsel lösen',
          goT_en: 'Solve two puzzles',
          say: 'Zwei Aufgaben – genau die Art Fehler, die Ihr Schatten liebt.',
          say_en: 'Two puzzles – exactly the kind of mistake your shadow loves.',
        },
        'Die Laterne flackert. Etwas bewegt sich in der Höhle.',
        'The lantern flickers. Something moves in the cave.',
      ),
      N_(
        'na2',
        'Auge in Auge',
        'Eye to eye',
        'fridolin',
        'Der Schatten setzt sich dir gegenüber. Diesmal hast du keine Angst.',
        'The shadow sits down opposite you. This time you are not afraid.',
        {
          type: 'duel',
          bot: 'schatten',
          need: 'face',
          say: 'Spielen Sie gegen Ihren Schatten. Das Ergebnis ist zweitrangig – stellen Sie sich ihm.',
          say_en: 'Play against your shadow. The result is secondary – face it.',
        },
        'Der Schatten verbeugt sich und löst sich auf. Du bekommst den Mut-Sticker.',
        'The shadow bows and dissolves. You get the courage sticker.',
        {
          nar: 'angst',
          outLose: 'Der Schatten hat gewonnen – aber du hast dich ihm gestellt. Du bekommst den Mut-Sticker.',
          outLose_en: 'The shadow won – but you faced it. You get the courage sticker.',
        },
      ),
    ],
  },
  {
    id: 'einhorn',
    d: y => new Date(y, 10, 1),
    ico: '🦄',
    g: [ART.pink86, ART.purple45],
    t: 'Tag des Einhorns',
    t_en: 'Unicorn Day',
    steps: [
      N_(
        'ne1',
        'Pferde mit Horn',
        'Horses with horns',
        'gustav',
        'Lotte hat jedem Springer ein Papierhorn aufgeklebt. „Einhörner!“, ruft sie. Gustav lacht: „Dann zeig mal, wie Einhörner gabeln.“',
        'Lotte has stuck a paper horn on every knight. “Unicorns!” she shouts. Gustav laughs: “Then show me how unicorns fork.”',
        {
          type: 'count',
          m: 'tac',
          n: 3,
          th: ['fork'],
          go: 'taktik',
          goT: 'Drei Rätsel lösen',
          goT_en: 'Solve three puzzles',
          say: 'Drei Gabeln. Am liebsten mit dem Springer – äh, Einhorn.',
          say_en: 'Three forks. Preferably with the knight – er, unicorn.',
        },
        'Gustav hört Lotte kichern. „Bereit?“',
        'Gustav hears Lotte giggling. “Ready?”',
      ),
      N_(
        'ne2',
        'Einhorn-Jagd',
        'Unicorn hunt',
        'gustav',
        'Lotte stellt ihre Einhörner auf. „Meine sind die schönsten!“',
        'Lotte sets up her unicorns. “Mine are the prettiest!”',
        {
          type: 'duel',
          bot: 'lotte',
          need: 'win',
          cond: { ncaps: 2 },
          say: 'Gewinn gegen Lotte und schlag mindestens zweimal mit einem Einhorn – also einem Springer.',
          say_en: 'Beat Lotte and capture at least twice with a unicorn – that is, a knight.',
          cf: 'Gewinnen und mindestens zweimal mit einem Springer schlagen.',
          cf_en: 'Win and capture at least twice with a knight.',
        },
        'Lotte schenkt dir ein Papierhorn. Du bekommst den Einhorn-Sticker.',
        'Lotte gives you a paper horn. You get the unicorn sticker.',
        { nar: 'einhorn' },
      ),
    ],
  },
  {
    id: 'socke',
    d: y => new Date(y, 11, 4),
    ico: '🧦',
    g: [ART.amber71, ART.amber32b],
    t: 'Tag der Socke',
    t_en: 'Sock Day',
    steps: [
      N_(
        'no1',
        'Strickstunde',
        'Knitting hour',
        'erna',
        'Erna strickt Socken für das ganze Dorf. „Jede Masche zählt“, sagt sie, „genau wie im Endspiel.“',
        'Erna is knitting socks for the whole village. “Every stitch counts,” she says, “just like in the endgame.”',
        {
          type: 'count',
          m: 'end',
          n: 1,
          go: 'endspiel',
          eg: 'kqk',
          goT: 'Ein Endspiel spielen',
          goT_en: 'Play an endgame',
          say: 'Ein Endspiel, Kind: Dame gegen König. Masche für Masche zum Matt.',
          say_en: 'An endgame, child: queen against king. Stitch by stitch to mate.',
        },
        'Die erste Socke ist fertig. Sie passt Ben.',
        'The first sock is finished. It fits Ben.',
      ),
      N_(
        'no2',
        'Socken für Ben',
        'Socks for Ben',
        'erna',
        'Ben will die Socken – aber nur, wenn du ihn schlägst. „Sonst behalte ich meine kalten Füße!“',
        'Ben wants the socks – but only if you beat him. “Otherwise I’ll keep my cold feet!”',
        {
          type: 'duel',
          bot: 'ben',
          need: 'win',
          say: 'Gewinn gegen Ben, dann bekommt er seine Socken. Er wird sich trotzdem freuen.',
          say_en: 'Beat Ben, then he gets his socks. He’ll be happy anyway.',
        },
        'Ben trägt zwei verschiedene Socken und ist sehr glücklich. Du bekommst den Socken-Sticker.',
        'Ben is wearing two different socks and is very happy. You get the sock sticker.',
        { nar: 'socke' },
      ),
    ],
  },
  {
    id: 'bett',
    d: y => new Date(y, 11, 21),
    days: 4,
    ico: '🛏️',
    g: [ART.sky32, ART.sky9],
    t: 'Nicht-das-Bett-machen-Tag',
    t_en: 'Don’t Make Your Bed Day',
    steps: [
      N_(
        'nb1',
        'Extrablatt zur längsten Nacht',
        'Special edition for the longest night',
        'erna',
        [
          'Erna setzt die Lesebrille auf und schlägt den Bauernhainer Boten auf. Gustav sitzt neben ihr am Ofen, die Hände um eine Tasse Tee. „Lies vor“, sagt er. „Ich höre.“ Erna räuspert sich: „Extrablatt. Heute bleibt jedes Bett ungemacht!“',
          '„Mit vierundsechzig Unterschriften – eine für jedes Feld – hat Lotte vom Wirtshaus beim Bürgermeister den Nicht-das-Bett-machen-Tag erkämpft. Der Bürgermeister unterschrieb im Schlafanzug und mit nur einem offenen Auge. Ab sofort gilt: Kein Kissen wird geschüttelt, keine Decke gefaltet. Und Figuren, die keine Lust haben, müssen nicht ziehen.“',
          'Erna lässt die Zeitung sinken. „Figuren, die nicht ziehen müssen? Das gibt Ärger, mein Schatz.“ Draußen brennen die Laternen schon am Nachmittag – heute ist die längste Nacht des Jahres. Gustav legt den Kopf schief und zählt leise. „Seltsam“, murmelt er. „Die Dorfuhr tickt nicht mehr.“',
        ],
        [
          'Erna puts on her reading glasses and opens the Pawnhollow Herald. Gustav sits beside her at the stove, his hands around a cup of tea. “Read it to me,” he says. “I’m listening.” Erna clears her throat: “Special edition. Today every bed stays unmade!”',
          '“With sixty-four signatures – one for every square – Lotte from the inn has won Don’t Make Your Bed Day from the mayor. The mayor signed in his pyjamas with only one eye open. From now on: no pillow gets shaken, no blanket gets folded. And pieces that don’t feel like it don’t have to move.”',
          'Erna lowers the paper. “Pieces that don’t have to move? That means trouble, my dear.” Outside, the lanterns are already lit in the afternoon – tonight is the longest night of the year. Gustav tilts his head and counts quietly. “Strange,” he murmurs. “The village clock has stopped ticking.”',
        ],
        {
          type: 'count',
          m: 'end',
          n: 1,
          go: 'endspiel',
          eg: 'kpk',
          goT: 'Ein Endspiel spielen',
          goT_en: 'Play an endgame',
          say: 'Im Schach gibt es keinen freien Tag, Kind. Wer am Zug ist, muss ziehen – auch wenn er lieber liegen bliebe. Bring den Bauern durch: Stell dich dem König gegenüber, bis er ausweichen muss.',
          say_en:
            'There’s no day off in chess, child. Whoever is to move must move – even if they’d rather stay in bed. Get the pawn through: face the king until he has to step aside.',
        },
        'Der schwarze König wollte stehen bleiben. Er musste trotzdem ziehen. Erna faltet die Zeitung zusammen. „Das nennt man Zugzwang. Und jetzt suchen wir Lotte.“',
        'The black king wanted to stay put. He had to move anyway. Erna folds up the paper. “That’s called zugzwang. And now let’s find Lotte.”',
      ),
      N_(
        'nb2',
        'Die Nacht, die nicht enden wollte',
        'The night that wouldn’t end',
        'erna',
        [
          'Lotte liegt im Wirtshaus quer über drei Stühlen, die Bettdecke bis zur Nase, das Schachbrett auf dem Bauch. „Heute muss niemand irgendwas“, gähnt sie. „Steht in der Zeitung.“',
          'Gustav tippt mit dem Stock gegen das dunkle Fenster. „Die Nacht hört nicht auf, Lotte. Ohne Züge geht die Sonne nicht auf. Und ohne Sonne kommt das neue Jahr nicht.“ Lotte blinzelt über den Deckenrand. „Na gut. Eine Partie. Aber dein König bleibt auch im Bett – das ist jetzt Gesetz.“',
        ],
        [
          'Lotte is lying across three chairs in the inn, the blanket up to her nose, the chessboard on her tummy. “Nobody has to do anything today,” she yawns. “It says so in the paper.”',
          'Gustav taps his stick against the dark window. “The night isn’t ending, Lotte. Without moves the sun won’t rise. And without the sun the new year won’t come.” Lotte blinks over the edge of the blanket. “Fine. One game. But your king stays in bed too – that’s the law now.”',
        ],
        {
          type: 'duel',
          bot: 'lotte',
          need: 'win',
          cond: { kingRest: 15 },
          say: 'Gewinn gegen Lotte und lass deinen König im Bett: Bis zum 15. Zug bewegt er sich nicht – nur die Rochade ist erlaubt. Ein gut zugedeckter König friert nicht.',
          say_en:
            'Beat Lotte and leave your king in bed: he doesn’t move until move 15 – only castling is allowed. A well tucked-in king never gets cold.',
          cf: 'Gewinnen und den König bis zum 15. Zug nur zur Rochade bewegen.',
          cf_en: 'Win and move your king only to castle until move 15.',
        },
        'Mit deinem letzten Zug tickt die Dorfuhr wieder. Hinter den Hügeln wird der Himmel hell – ein kleines bisschen früher als gestern. Von heute an werden die Tage wieder länger. Lotte schüttelt ihr Kissen auf, ganz freiwillig. Du bekommst den Schlafmützen-Sticker.',
        'With your last move the village clock starts ticking again. Behind the hills the sky grows light – just a little earlier than yesterday. From today the days get longer again. Lotte shakes up her pillow, all by herself. You get the nightcap sticker.',
        { nar: 'bett' },
      ),
    ],
  },
  {
    id: 'neujahr',
    d: y => new Date(y, 11, 29),
    ico: '🔔',
    g: [ART.indigo77, ART.indigo36],
    t: 'Der zwölfte Schlag',
    t_en: 'The Twelfth Stroke',
    steps: [
      N_(
        'nj1',
        'Die Uhr, die sich verzählte',
        'The clock that miscounted',
        'theo',
        [
          'Theo klopft sich den Schnee von der Mütze und legt den Bauernhainer Boten auf Gustavs Tisch. „Extrablatt!“, ruft er. „Die Turmuhr hat sich verzählt.“',
          '„Bei der Probe für Silvester schlug die Dorfuhr nur elfmal. Den zwölften Schlag hat sie vergessen. Der Bürgermeister steht seit gestern mit einem Glas Apfelsaft davor und wartet. Wer hilft dem alten Jahr zu einem guten Ende?“',
          'Ganz unten steht ein Rätsel: „Ich bin der Kleinste und gehe nie zurück. Komme ich ans Ziel, werde ich plötzlich ganz groß. Wer bin ich?“ Theo grinst. „Die Antwort verrate ich dir nach dem Training.“',
        ],
        [
          'Theo knocks the snow off his cap and puts the Pawnhollow Herald on Gustav’s table. “Special edition!” he calls. “The tower clock has miscounted.”',
          '“At the rehearsal for New Year’s Eve the village clock struck only eleven times. It forgot the twelfth stroke. The mayor has been standing in front of it since yesterday with a glass of apple juice, waiting. Who will help the old year to a good ending?”',
          'Right at the bottom is a riddle: “I am the smallest and never go back. When I reach my goal, I suddenly become very big. Who am I?” Theo grins. “I’ll tell you the answer after training.”',
        ],
        {
          type: 'count',
          m: 'tac',
          n: 2,
          th: ['mateIn1', 'mateIn2'],
          go: 'taktik',
          goT: 'Zwei Rätsel lösen',
          goT_en: 'Solve two puzzles',
          say: 'Ein gutes Ende braucht einen genauen letzten Zug. Such zweimal das Matt.',
          say_en: 'A good ending needs a precise last move. Find the mate twice.',
        },
        '„Es ist der Bauer“, sagt Theo. „Er geht nie zurück, und am Ende der Reise wird er zur Dame.“ Draußen knarrt die Turmuhr.',
        '“It’s the pawn,” says Theo. “He never goes back, and at the end of his journey he becomes a queen.” Outside, the tower clock creaks.',
      ),
      N_(
        'nj2',
        'Der letzte Schlag',
        'The last stroke',
        'theo',
        'Ben steht oben im Uhrturm und hält das Glockenseil fest. „Den letzten Schlag läute ich!“, ruft er. „Es sei denn, du besiegst mich, bevor das Jahr zu Ende ist.“',
        'Ben is standing at the top of the clock tower, holding the bell rope. “I’ll ring the last stroke!” he calls. “Unless you beat me before the year is over.”',
        {
          type: 'duel',
          bot: 'ben',
          need: 'win',
          cond: { maxMoves: 35 },
          say: 'Gewinn gegen Ben in höchstens 35 Zügen. Das alte Jahr wartet nicht.',
          say_en: 'Beat Ben in at most 35 moves. The old year won’t wait.',
          cf: 'Gewinnen in höchstens 35 Zügen.',
          cf_en: 'Win in at most 35 moves.',
        },
        'Ben macht dir Platz, und ihr läutet zusammen. Zwölf! Das ganze Dorf jubelt, und der Bürgermeister trinkt endlich seinen Apfelsaft. Du bekommst den Glocken-Sticker.',
        'Ben makes room for you, and you ring together. Twelve! The whole village cheers, and the mayor finally drinks his apple juice. You get the bell sticker.',
        { nar: 'neujahr' },
      ),
    ],
  },
];
HNAR.push(...hjPacks());
HNAR.forEach(c => {
  c.side = true;
  c.nar = true;
  c.act = 'Narrenkalender';
  c.act_en = 'Fool’s calendar';
  if (!c.boss) {
    const d = c.steps.find(s => s.task.type == 'duel');
    c.boss = d && d.task.bot;
  }
  HSIDE.push(c);
  c.steps.forEach(s => {
    s.ch = c.id;
    HSTEPS.push(s);
  });
});
Object.assign(HJ_DS, {
  nz2: {
    start: ['Ich habe den ganzen Winter gewartet. Heute nicht.'],
    win: ['Deine Figuren haben noch geschlafen.'],
    lose: ['Gut gelüftet. Respekt.'],
    start_en: ['I waited all winter. Not today.'],
    win_en: ['Your pieces were still asleep.'],
    lose_en: ['Nicely aired. Respect.'],
  },
  ny2: {
    start: ['Pst! Nicht so laut ziehen, er schläft!'],
    win: ['Gewonnen! Ups, jetzt ist er wach.'],
    lose: ['Na gut. Dann bestimmst du das Wetter.'],
    start_en: ['Shh! Don’t move so loudly, he’s asleep!'],
    win_en: ['I won! Oops, now he’s awake.'],
    lose_en: ['Fine. Then you decide the weather.'],
  },
  nd2: {
    start: ['Der Wind steht gut. Fangen wir an.'],
    win: ['Deine Schnur ist gerissen. Das passiert.'],
    lose: ['Du hast die Schnur nicht losgelassen. Schön.'],
    start_en: ['The wind is good. Let’s begin.'],
    win_en: ['Your string snapped. It happens.'],
    lose_en: ['You never let go of the string. Lovely.'],
  },
  nj2: {
    start: ['Elf Schläge hat die Uhr. Den zwölften läute ich!'],
    win: ['Dong! Das war mein Schlag.'],
    lose: ['Na gut, wir läuten zusammen. Aber ich zähle!'],
    start_en: ['The clock has eleven strokes. I’ll ring the twelfth!'],
    win_en: ['Dong! That was my stroke.'],
    lose_en: ['All right, we’ll ring together. But I’m counting!'],
  },
  np2: {
    start: ['Na, gut eingepackt?'],
    win: ['Brrr – dein König hat gefroren. Nächstes Jahr Schal mitbringen!'],
    lose: ['Warm und sicher. Respekt, kleiner Holzfäller.'],
    start_en: ['Well, wrapped up warm?'],
    win_en: ['Brrr – your king froze. Bring a scarf next year!'],
    lose_en: ['Warm and safe. Respect, little woodcutter.'],
  },
  nv2: {
    start: ['Hereinspaziert! Heute wird verrückt gespielt!'],
    win: ['Ta-daa! Verrücktheit siegt!'],
    lose: ['Oh! Du bist ja noch verrückter als ich – nämlich vernünftig!'],
    start_en: ['Step right up! Today we play crazy!'],
    win_en: ['Ta-daa! Craziness wins!'],
    lose_en: ['Oh! You’re even crazier than me – you’re sensible!'],
  },
  nw2: {
    start: ['Am Weltschachtag spielt jeder gegen jeden. Auch gegen mich.'],
    win: ['Gut gespielt. Nächstes Jahr wieder?'],
    lose: ['Bemerkenswert. Wirklich bemerkenswert.'],
    start_en: ['On World Chess Day everyone plays everyone. Even me.'],
    win_en: ['Well played. Again next year?'],
    lose_en: ['Remarkable. Truly remarkable.'],
  },
  nb2: {
    start: ['Ich spiel im Schlafanzug. Das zählt doppelt!'],
    win: ['Gewonnen – und ich hab nicht mal die Decke weggelegt!'],
    lose: ['Na gut … ich mach mein Bett. Aber nur heute.'],
    start_en: ['I’m playing in my pyjamas. That counts double!'],
    win_en: ['Won – and I didn’t even put my blanket down!'],
    lose_en: ['Fine … I’ll make my bed. But only today.'],
  },
  nr2: {
    start: ['Arrr! Klar zum Entern!'],
    win: ['Ho-ho! Ab ins Beiboot mit dir, Landratte!'],
    lose: ['Bei meinem Holzbein … du bist ein echter Seebär!'],
    start_en: ['Arrr! Ready to board!'],
    win_en: ['Ho-ho! Into the dinghy with you, landlubber!'],
    lose_en: ['By my wooden leg … you’re a real old sea dog!'],
  },
});
function narDays(c) {
  return c && c.days > 0 ? c.days : NAR_DAYS;
}
/* Kalendertage statt Millisekunden: bleibt über Sommerzeit und Jahreswechsel richtig */
function narAdd(d, n) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  x.setDate(x.getDate() + n);
  return x;
}
function narStart(c, now) {
  now = now || new Date();
  const y = now.getFullYear();
  for (const yy of [y, y - 1]) {
    const s = c.d(yy);
    s.setHours(0, 0, 0, 0);
    if (now >= s && now < narAdd(s, narDays(c))) return s;
  }
  return null;
}
/* Vorschau „Bald verfügbar“: doppelte Laufzeit vor dem Start (S − 2·D bis S − 1) */
function narSoon(c, now) {
  now = now || new Date();
  const y = now.getFullYear();
  for (const yy of [y, y + 1]) {
    const s = c.d(yy);
    s.setHours(0, 0, 0, 0);
    if (now < s && now >= narAdd(s, -2 * narDays(c))) return s;
  }
  return null;
}
/* Verbleibende offene Tage einschließlich heute (1 = nur heute) */
function narLeft(c, now) {
  now = now || new Date();
  const s = narStart(c, now);
  if (!s) return narDays(c);
  const end = narAdd(s, narDays(c));
  let n = 0;
  for (let d = narAdd(now, 0); d < end; d = narAdd(d, 1)) n++;
  return n;
}
function narTest() {
  return ls.get('ot-nartest', '');
}
function narOpen(c) {
  return narOpenAt(c);
}
/* narOpen wird auch als filter-Callback benutzt (zweites Argument = Index), deshalb Datum nur hier */
function narOpenAt(c, now) {
  return narTest() == c.id || !!narStart(c, now);
}
function narNext(c) {
  const now = new Date(),
    y = now.getFullYear();
  let s = c.d(y);
  s.setHours(0, 0, 0, 0);
  if (s < now && !narStart(c)) s = c.d(y + 1);
  return narStart(c) || s;
}
function narFmt(d) {
  try {
    return d.toLocaleDateString(LANG || 'de', { day: 'numeric', month: 'long' });
  } catch (e) {
    return d.getDate() + '.' + (d.getMonth() + 1) + '.';
  }
}
function narHave(c) {
  return !!(HJ.s.nar || {})[c.id];
}
function hjSideOpen() {
  return HSIDE.filter(c => (c.nar ? narOpen(c) : HJ_SEASON()));
}
function hjSideLbl(c) {
  if (!c.nar) return HJ_WLBL();
  const s = narStart(c) || narNext(c);
  return narFmt(s);
}
function narCondOk(c) {
  try {
    const h = game.history({ verbose: true }),
      my = h.filter(m => m.color == side);
    if (c.caps && my.filter(m => m.captured).length < c.caps) return false;
    if (c.ncaps && my.filter(m => m.captured && m.piece == 'n').length < c.ncaps) return false;
    if (c.castle) {
      const i = my.findIndex(m => m.flags.includes('k') || m.flags.includes('q'));
      if (i < 0 || i >= c.castle) return false;
    }
    if (c.kingRest) {
      const i = my.findIndex(m => m.piece == 'k' && !m.flags.includes('k') && !m.flags.includes('q'));
      if (i >= 0 && i < c.kingRest) return false;
    }
    // out: bis zu diesem eigenen Zug sind beide Springer und beide Läufer unterwegs
    if (c.out) {
      const home = side == 'w' ? ['b1', 'g1', 'c1', 'f1'] : ['b8', 'g8', 'c8', 'f8'];
      if (
        home.some(q => {
          const i = my.findIndex(m => m.from == q && 'nb'.includes(m.piece));
          return i < 0 || i >= c.out;
        })
      )
        return false;
    }
    if (c.promo && my.filter(m => m.promotion).length < c.promo) return false;
    if (c.minMoves && my.length < c.minMoves) return false;
    if (c.maxMoves && my.length > c.maxMoves) return false;
    return true;
  } catch (e) {
    stErr(e);
    return true;
  }
}
/* Sticker-Album */
function narAlbum(done) {
  const tiles = HNAR.map(c => {
    const op = narOpen(c),
      hv = narHave(c),
      d = narStart(c) || narNext(c);
    return `<button class="nart${hv ? ' have' : ''}${op ? ' open' : ''}" data-narch="${c.id}"${op || hv ? '' : ' disabled'}><span class="narico" data-ui="background" style="--ui-background:linear-gradient(160deg,${c.g[0]},${c.g[1]})">${c.ico}${c.big ? '<i>★</i>' : ''}</span><b>${esc(HL(c, 't'))}</b><small>${esc(narFmt(d))}</small><small class="narst">${hv ? '✓ ' + esc(stT(['gesammelt', 'collected'])) : op ? esc(stT(['jetzt offen', 'open now'])) : '🔒'}</small></button>`;
  }).join('');
  const w = hjPage(
    'narw',
    icon('cal') + ' ' + esc(stT(['Gustavs Narrenkalender', 'Gustav’s fool’s calendar'])),
    `<p class="hint">${esc(stT(['An kuriosen Tagen reißt Gustav ein Blatt ab. Jedes Blatt ist nur ein paar Tage offen – sammle alle Sticker!', 'On curious days Gustav tears off a sheet. Each sheet is only open for a few days – collect all the stickers!']))}</p><div class="nargrid">${tiles}</div>${window.__NC?.settings ? `<p class="hint"><a href="${esc(window.__NC.settings)}" target="_top">${esc(T('story.more'))}</a></p>` : ''}`,
    typeof done === 'function' ? done : null,
  );
  w.querySelectorAll('[data-narch]').forEach(
    b =>
      (b.onclick = () => {
        if (b.disabled) return;
        w.__close();
        HJ.open = b.dataset.narch;
        HJ.read = null;
        if (view != 'held') goTab('held');
        setTimeout(() => {
          hjRender();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }, 60);
      }),
  );
}
{
  const st = document.createElement('style');
  st.textContent = `.narpad{display:flex;flex-direction:column;align-items:center;justify-content:center;background:var(--art-white)!important;color:var(--art-grey17);border:2px solid var(--art-red44);border-top-width:10px}.narday{font-size:var(--fs-xl);font-weight:var(--fw-x);line-height:1}.narmon{font-size:var(--fs-xs);text-transform:uppercase;color:var(--art-red44)}.narnow .narpad{animation:stgpulse 1.6s ease-in-out infinite}.tvmt .narpad.tvmav{border-radius:var(--r-s);border-width:2px;border-top-width:8px;width:40px;height:44px;flex:0 0 40px}.tvmt .narpad .narday{font-size:var(--fs-l)}.tvmt .narpad .narmon{font-size:var(--fs-xs)}.narev.narnow{box-shadow:0 0 0 2px var(--art-amber54) inset}
.nargrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--sp-2)}.nart{display:flex;flex-direction:column;align-items:center;gap:calc(var(--sp-1) * 0.75);padding:var(--sp-2) var(--sp-1);border-radius:var(--r-m);border:1px solid var(--line);background:var(--card);text-align:center;cursor:pointer;color:inherit}.nart b{font-size:var(--fs-xs);line-height:1.2}.nart small{font-size:var(--fs-xs);color:var(--mute)}.nart[disabled]{cursor:default}.nart:not(.have) .narico{filter:grayscale(1);opacity:.45}.nart.open .narico{filter:none;opacity:1;animation:stgpulse 1.6s ease-in-out infinite}.nart.have{border-color:var(--art-amber54)}.narico{position:relative;width:52px;height:52px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:var(--fs-2xl)}.narico i{position:absolute;right:-2px;top:-4px;font-style:normal;font-size:var(--fs-s);color:var(--art-amber54)}.nart .narst{font-weight:var(--fw-b)}`;
  document.head.appendChild(st);
}
