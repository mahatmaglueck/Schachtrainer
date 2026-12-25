/* ================= Heldenreise ================= */
const HJ_IMG = (window.__NC && window.__NC.img) || 'img/hero/';
// Bilder nachgeladener Geschichten: Name → Adresse (34b-geschichtenpakete.js). Alle übrigen liegen der App bei.
const HJ_PICS = {};
const hjPic = n => HJ_PICS[n] || HJ_IMG + n + '.jpg';
const HJ = { s: null, me: null, open: null, board: null, read: null, det: null, mgIntro: null };
const HJ_XP = { tac: 5, own: 8, end: 10, line: 5 };
const HJ_GOAL = 3,
  HJ_DAY = 864e5;
const HJ_DE = () => LANG == 'de';
const HL = (o, f) => (HJ_DE() ? o[f] : trRaw(o[f + '_en'] != null ? o[f + '_en'] : o[f]));
/* Oberflächentexte der Reise: Deutsch, sonst Englisch */
const HJT_ = {
  de: {
    elo: 'Elo',
    elobest: 'Bestwert {n}',
    elolast: 'letzte Partie {d}',
    elostart: 'Startwert – spiel eine Partie',
    elowin: 'Sieg gegen {n}',
    eloloss: 'Niederlage gegen {n}',
    elodraw: 'Remis gegen {n}',
    hero: 'Held',
    appr: 'Lehrling aus Bauernhain',
    lvl: 'Stufe',
    xp: 'EP',
    tonext: 'noch {n} bis Stufe {l}',
    next: 'Weiter: {t}',
    figs: 'Die Figuren deiner Reise',
    chapter: 'Kapitel',
    done: 'geschafft',
    skipped: 'übersprungen',
    here: 'du bist hier',
    open: 'offen',
    locked: 'noch verschlossen',
    canskip: 'Dein Rating ist hoch genug: Du kannst „{t}“ überspringen.',
    skip: 'Kapitel überspringen',
    board: 'Die Helden der Cloud',
    pub: 'Meine Reise in der Rangliste zeigen',
    back: '← Zur Karte',
    duel: '⚔️ Duell gegen {n}',
    nextch: 'Weiter: {t} →',
    fin: 'Die Reise ist geschafft. Eine neue, schwerere Reise wartet.',
    trained: '{t}: Training geschafft!',
    win: 'Sieg gegen {n}!',
    faced: 'Du hast dich dem Meister gestellt.',
    played: 'Partie gespielt – die Reise beginnt.',
    drawm: 'Remis – fast! Versuch es noch einmal.',
    lost: 'Verloren – aber jeder Meister hat mal verloren.',
    toj: 'Zur Reise',
    close: 'Schließen',
    duelto: 'Zum Duell',
    tc: 'Bedenkzeit {t} – vom Mentor festgelegt.',
    notc: 'Ohne Uhr.',
    rlonly: 'Die Rangliste gibt es in der Nextcloud-App.',
    load: 'Lade …',
    alone: 'Noch bist du allein unterwegs. Sobald jemand aus deiner Cloud die Heldenreise startet, erscheint er hier.',
    appr2: 'Lehrling',
    finished: 'Reise beendet',
    goal: 'Tagesziel',
    goalx: 'heute {n} von {g} Übungen',
    streak: '🔥 {n} Tag',
    streaks: '🔥 {n} Tage',
    goaldone: 'Tagesziel geschafft!',
    streakmsg: 'Serie: {n} Tage',
    req: '{m} rät: erst {l} – sonst gibt es höchstens zwei Sterne.',
    reqok: 'Werte erfüllt.',
    requnk: 'Deine Werte sind noch unbekannt – analysierte Partien machen sie sichtbar.',
    rev: 'Revanche!',
    revtx: '{n} hat geübt und fordert dich heraus.',
    revgo: 'Revanche annehmen',
    revwin: 'Revanche gewonnen!',
    ngp: 'Neue Reise beginnen ✦{n}',
    ngpq: 'Die alten Gegner sind stärker geworden. Deine Erfahrung und dein Titel bleiben, die Kapitel beginnen von vorn.',
    ngpgo: 'Neue Reise starten',
    ngpx: 'Abbrechen',
    ngptag: 'Reise ✦{n}',
    now: 'Gerade',
    last: 'Zuletzt aktiv',
    today: 'heute',
    yday: 'gestern',
    daysago: 'vor {n} Tagen',
    stats: 'Puzzles {t} · eigene Fehler {o} · Endspiele {e} · Eröffnungen {l}',
    lockedby: '🔒 Begegnest du in der Heldenreise – {w}',
    after: 'nach {c}',
    later: 'später',
  },
  en: {
    elo: 'Elo',
    elobest: 'Best {n}',
    elolast: 'last game {d}',
    elostart: 'Starting value – play a game',
    elowin: 'Win against {n}',
    eloloss: 'Loss against {n}',
    elodraw: 'Draw against {n}',
    hero: 'Hero',
    appr: 'Apprentice from Pawnhollow',
    lvl: 'Level',
    xp: 'XP',
    tonext: '{n} to level {l}',
    next: 'Next: {t}',
    figs: 'The characters of your journey',
    chapter: 'Chapter',
    done: 'completed',
    skipped: 'skipped',
    here: 'you are here',
    open: 'open',
    locked: 'still locked',
    canskip: 'Your rating is high enough: you may skip “{t}”.',
    skip: 'Skip chapter',
    board: 'Heroes of the cloud',
    pub: 'Show my journey on the leaderboard',
    back: '← Back to the map',
    duel: '⚔️ Duel {n}',
    nextch: 'Next: {t} →',
    fin: 'The journey is complete. A new, harder journey awaits.',
    trained: '{t}: training complete!',
    win: 'Victory over {n}!',
    faced: 'You faced the master.',
    played: 'Game played – the journey begins.',
    drawm: 'A draw – so close! Try again.',
    lost: 'Lost – but every master has lost before.',
    toj: 'To the journey',
    close: 'Close',
    duelto: 'Start duel',
    tc: 'Time control {t} – set by your mentor.',
    notc: 'No clock.',
    rlonly: 'The leaderboard is available in the Nextcloud app.',
    load: 'Loading …',
    alone: 'You are travelling alone so far. As soon as someone in your cloud starts the journey, they appear here.',
    appr2: 'Apprentice',
    finished: 'Journey complete',
    goal: 'Daily goal',
    goalx: 'today {n} of {g} exercises',
    streak: '🔥 {n} day',
    streaks: '🔥 {n} days',
    goaldone: 'Daily goal reached!',
    streakmsg: 'Streak: {n} days',
    req: '{m} advises: first {l} – otherwise you can earn at most two stars.',
    reqok: 'Requirements met.',
    requnk: 'Your ratings are still unknown – analysed games make them visible.',
    rev: 'Rematch!',
    revtx: '{n} has been practising and challenges you.',
    revgo: 'Accept the rematch',
    revwin: 'Rematch won!',
    ngp: 'Begin a new journey ✦{n}',
    ngpq: 'Your old opponents have grown stronger. Your experience and title stay; the chapters start over.',
    ngpgo: 'Start new journey',
    ngpx: 'Cancel',
    ngptag: 'Journey ✦{n}',
    now: 'Now',
    last: 'Last active',
    today: 'today',
    yday: 'yesterday',
    daysago: '{n} days ago',
    stats: 'Puzzles {t} · own mistakes {o} · endgames {e} · openings {l}',
    lockedby: '🔒 You meet them on the hero’s journey – {w}',
    after: 'after {c}',
    later: 'later',
  },
};
function HJT(k, v) {
  const d = HJ_DE() ? HJT_.de : HJT_.en;
  let s = d[k] != null ? d[k] : HJT_.de[k] || k;
  if (!HJ_DE()) s = trRaw(s);
  if (v) s = s.replace(/\{(\w+)\}/g, (m, x) => (v[x] != null ? v[x] : m));
  return s;
}
function hjDef() {
  return {
    v: 2,
    xp: 0,
    title: '',
    done: {},
    stars: {},
    cnt: { tac: 0, own: 0, end: 0, line: 0 },
    base: {},
    res: {},
    duel: null,
    pub: true,
    prof: false,
    q: '',
    skip: {},
    ngp: 0,
    rev: {},
    day: { d: '', n: 0 },
    streak: { n: 0, last: '' },
  };
}
function hjNorm(o) {
  const s = Object.assign(hjDef(), o || {});
  s.cnt = Object.assign({ tac: 0, own: 0, end: 0, line: 0 }, s.cnt || {});
  s.day = s.day || { d: '', n: 0 };
  s.streak = s.streak || { n: 0, last: '' };
  s.rev = s.rev || {};
  // Ältere Serverstände enthalten statt {} manchmal []. Einträge darin gingen beim Speichern verloren.
  for (const k of HJ_MAPS) if (Array.isArray(s[k])) s[k] = { ...s[k] };
  return s;
}
const HJ_MAPS = [
  'done',
  'stars',
  'cnt',
  'base',
  'res',
  'skip',
  'rev',
  'opp',
  'mg',
  'th',
  'way',
  'tries',
  'riv',
  'gt',
  'nar',
  'study',
  'lw',
  'bs',
  'lq',
  'proofs',
  'learningCrests',
  'trainDays',
  'mist',
  'gr',
];
try {
  HJ.s = hjNorm(JSON.parse(ls.get('ot-hero', 'null')));
} catch (e) {
  HJ.s = hjDef();
}
let hjSaveT = 0;
function hjSave() {
  try {
    if (typeof RV_IDS !== 'undefined') {
      rvDue();
      for (const id of RV_IDS) if (HJ.s.riv[id]) HJ.s.riv[id].locked = !!hjLocked(id);
    }
  } catch (e) {
    stErr(e);
  }
  try {
    stgCalc();
  } catch (e) {}
  try {
    HJ.s.ch = HCH.filter(hjChDone).length;
    HJ.s.st = Object.values(HJ.s.stars).reduce((a, b) => a + b, 0);
    const a = hjActive();
    HJ.s.cur = a ? a.k : '';
    HJ.s.last = Date.now();
  } catch (e) {
    stErr(e);
  }
  ls.set('ot-hero', JSON.stringify(HJ.s));
  if (window.__SERVER && typeof api == 'function') {
    clearTimeout(hjSaveT);
    const pending = setTimeout(async () => {
      try {
        const sent = JSON.stringify(HJ.s);
        hjTake(await api('/api/hero', { method: 'PUT', body: JSON.stringify({ ...HJ.s, was: HJ.srv }) }), sent);
      } catch (e) {
        stErr(e);
      } finally {
        if (hjSaveT === pending) hjSaveT = 0;
      }
    }, 700);
    hjSaveT = pending;
  }
}
/* HJ.srv: Serverstand, auf dem dieses Fenster aufbaut. Hat inzwischen ein anderes Gerät gespeichert, führt der Server zusammen (Progress.php)
   und schickt das Ergebnis. Übernommen wird nur, was sich ansammelt. Laufendes wie ein Duell bleibt, wie es hier ist. */
const HJ_SUM = [
  'xp',
  'cnt',
  'done',
  'skip',
  'stars',
  'badges',
  'nar',
  'th',
  'opp',
  'mg',
  'gt',
  'lw',
  'bs',
  'lq',
  'study',
  'learningCrests',
  'trainDays',
  'elo',
  'eloN',
  'eloBest',
  'eloH',
  'streak',
  'day',
  'bestStreak',
  'pro',
  'pro0',
];
function hjTake(r, sent) {
  const m = r?.merged;
  if (!m) {
    if (r?.last) HJ.srv = r.last;
    return;
  }
  if ((m.rst || 0) !== (HJ.s.rst || 0) || (m.ngp || 0) !== (HJ.s.ngp || 0)) return hjSync();
  // Inzwischen weitergespielt: Das nächste Speichern führt wieder zusammen.
  if (JSON.stringify(HJ.s) !== sent) return;
  const n = hjNorm(m);
  for (const k of HJ_SUM) if (n[k] !== undefined) HJ.s[k] = n[k];
  HJ.s.last = HJ.srv = r.last;
  ls.set('ot-hero', JSON.stringify(HJ.s));
}
async function hjSync() {
  if (!window.__SERVER || typeof api != 'function') return;
  try {
    const j = await api('/api/hero');
    HJ.synced = true;
    HJ.me = j.me || null;
    if (HJ.me && HJ.me.name) ls.set('ot-hjname', HJ.me.name);
    const h = j.hero;
    // Bei gleichem Spielstand dürfen spätere Analysefenster keine Wappen zurückstufen.
    if (h && typeof h === 'object' && (h.rst || 0) === (HJ.s.rst || 0)) {
      if (h.trainDays || HJ.s.trainDays) {
        const days = trainingCounts(trainingDay(Date.now()), h.trainDays, HJ.s.trainDays);
        h.trainDays = HJ.s.trainDays = days;
        ls.set('ot-hero', JSON.stringify(HJ.s));
      }
      const levels = { ...HJ.s.learningCrests };
      for (const [key, n] of Object.entries(h.learningCrests || {})) {
        if (Number.isInteger(n) && n >= 1 && n <= 3) levels[key] = Math.max(n, levels[key] || 0);
      }
      if (h.lw || HJ.s.lw || h.bs || HJ.s.bs || h.lq || HJ.s.lq) {
        lwMerge(HJ.s, h);
        ls.set('ot-hero', JSON.stringify(HJ.s));
      }
      if (h.gr || HJ.s.gr) {
        h.gr = HJ.s.gr = grMerge(HJ.s.gr, h.gr);
        ls.set('ot-hero', JSON.stringify(HJ.s));
      }
      if (h.mist || HJ.s.mist) {
        h.mist = HJ.s.mist = mistMerge(HJ.s.mist, h.mist);
        ls.set('ot-hero', JSON.stringify(HJ.s));
      }
      if (Object.keys(levels).length) {
        h.learningCrests = HJ.s.learningCrests = levels;
        ls.set('ot-hero', JSON.stringify(HJ.s));
      }
    }
    // Der Prolog gibt keine Punkte. Gesehen ist er trotzdem auf jedem Gerät.
    if (h && (h.rst || 0) === (HJ.s.rst || 0))
      for (const k of ['pro', 'pro0'])
        if (h[k] && !HJ.s[k]) {
          HJ.s[k] = h[k];
          ls.set('ot-hero', JSON.stringify(HJ.s));
        }
    const sx = s => (s.ngp || 0) * 1e9 + (s.xp || 0) + (s.eloN || 0);
    // Gleich viele Punkte, aber der Server ist neuer: Dort steckt schon, was andere Geräte dazugelernt haben.
    const fresher =
      h && (h.rst || 0) === (HJ.s.rst || 0) && sx(h) === sx(HJ.s) && !hjSaveT && (h.last || 0) > (HJ.s.last || 0);
    if (h && typeof h == 'object' && ((h.rst || 0) > (HJ.s.rst || 0) || sx(h) > sx(HJ.s) || fresher)) {
      HJ.s = hjNorm(h);
      hjFix();
      ls.set('ot-hero', JSON.stringify(HJ.s));
      try {
        stgInit();
        stgCalc();
        stgApply();
      } catch (e) {
        stErr(e);
      }
    } else if (
      h &&
      typeof h === 'object' &&
      !hjSaveT &&
      ['prof', 'pub'].some(k => typeof h[k] === 'boolean' && h[k] !== HJ.s[k])
    ) {
      for (const k of ['prof', 'pub']) if (typeof h[k] === 'boolean') HJ.s[k] = h[k];
      ls.set('ot-hero', JSON.stringify(HJ.s));
    }
    if (h?.last && h.last === HJ.s.last) HJ.srv = h.last;
    if (sx(HJ.s) > (h ? sx(h) : -1) && (HJ.s.rst || 0) >= ((h && h.rst) || 0)) hjSave();
  } catch (e) {
    stErr(e);
  }
}
const hjName = () =>
  (HJ.me && HJ.me.name) || (window.__NC && window.__NC.name) || ls.get('ot-hjname', '') || HJT('hero');
const hjNm = t => String(t).replace(/\{n\}/g, esc(hjName()));
const hjMentor = id => COACHES.find(c => c.id == id) || COACHES[0];
const hjToday = o => {
  const d = new Date(Date.now() - (o || 0) * HJ_DAY);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
};

/* ---------- Die Geschichte ---------- */
// Eine Zeile je Szene, als JSON lesbar (tests/stimmen_test.py)
// prettier-ignore
const HCH=[
 {"id":"dorf","act":"Akt I","act_en":"Act I","t":"Aufbruch","t_en":"Departure","ico":"🏡","boss":"lotte","g":[ART.amber74,ART.amber43],"steps":[
  {"k":"dorf1","t":"Die gewohnte Welt","t_en":"The ordinary world","m":"gustav","story":["In Bauernhain gehen die Uhren langsamer. Abends, wenn die Laternen angehen, klappern im Wirtshaus „Zum Schwarzen Springer“ die Figuren auf den Holztischen. Man spielt hier, wie man Suppe isst: schnell, laut und ohne viel nachzudenken.","Auch {n} sitzt fast jeden Abend hier. Und fast jeden Abend wartet Lotte am Fenstertisch – das schnellste Mädchen im Dorf, berühmt dafür, ihre Dame schon im dritten Zug auf Reisen zu schicken.","In der Ecke, wo das Licht nicht hinreicht, sitzt der blinde Gustav. Er spielt nie mehr. Er hört nur zu. Manche sagen, früher sei er der Beste weit und breit gewesen. Gefragt hat ihn nie jemand.","„Na, {n}? Eine Runde?“ Lotte stellt die Figuren auf, noch bevor du geantwortet hast. „Ich bin heute unschlagbar!“"],"story_en":["In Pawnhollow the clocks tick slower. In the evening, when the lanterns are lit, pieces clatter on the wooden tables of the “Black Knight” inn. People here play the way they eat soup: fast, loud and without much thought.","{n} sits here almost every evening. And almost every evening Lotte is waiting at the window table – the fastest girl in the village, famous for sending her queen on a trip by move three.","In the corner where the light does not reach sits blind Gustav. He never plays any more. He only listens. Some say he was once the best for miles around. Nobody ever asked him.","“Well, {n}? One game?” Lotte sets up the pieces before you have even answered. “I’m unbeatable today!”"],"task":{"type":"duel","bot":"lotte","need":"play","tc":"off","say":"Spiel einfach drauflos. Ich hör zu – das Ergebnis ist heute egal.","say_en":"Just play. I’m listening – the result doesn’t matter today."},"out":"Die Figuren fallen um, die Partie ist vorbei. Lotte zählt schon die nächste. Aber in der dunklen Ecke hat jemand den Kopf gehoben – als hätte er einen Zug gehört, den er lange nicht mehr gehört hat.","out_en":"The pieces topple, the game is over. Lotte is already setting up the next one. But in the dark corner someone has raised his head – as if he had heard a move he had not heard in a long time."},
  {"k":"dorf2","t":"Der Ruf","t_en":"The call","m":"gustav","story":["Als die meisten gegangen sind, klopft Gustav mit dem Stock zweimal auf den Boden. Das heißt: Komm her. Du setzt dich zu ihm. Seine runde dunkle Brille spiegelt die Kerze.","„Dein elfter Zug vorhin“, sagt er leise. „Der war kein Zufall. Du hast etwas gesehen, das hier sonst keiner sieht.“","Dann erzählt er, was er noch nie erzählt hat. Von Turmalin, dem Meister im schwarzen Turm hinter den Nebelbergen, den niemand besiegt. Und davon, dass er selbst einmal oben war. Vor vierzig Jahren. Und mit leeren Händen zurückkam.","Er legt dir etwas in die Hand: einen kleinen Holzbauern mit einer Kerbe am Kopf. „Den hatte ich damals in der Tasche. Bring ihn zu Ende, was ich nicht zu Ende gebracht habe.“","{n} lacht unsicher. Der Turm? Man hat ja nicht einmal Lotte sicher im Griff. Gustav lächelt nur. „Jeder Meister hat einmal verloren. Komm. Ich bring dich zu jemandem, der dir zeigt, wie man es seltener tut.“"],"story_en":["When most people have left, Gustav taps his cane twice on the floor. It means: come here. You sit down next to him. The candle flickers in his round dark glasses.","“Your eleventh move earlier,” he says quietly. “That was no accident. You saw something nobody else here sees.”","Then he tells you what he has never told anyone. About Turmalin, the master in the black tower beyond the Misty Mountains, whom nobody beats. And that he was up there himself. Forty years ago. And came back empty-handed.","He presses something into your hand: a small wooden pawn with a notch on its head. “I had this in my pocket back then. Finish what I didn’t.”","{n} laughs nervously. The tower? You can’t even beat Lotte reliably. Gustav just smiles. “Every master has lost. Come. I’ll take you to someone who will teach you to lose less often.”"],"task":{"type":"read","btn":"Ich mache mich auf den Weg","btn_en":"I’m on my way","say":"Ich hatte damals Angst, als es darauf ankam. Du wirst keine haben.","say_en":"I was afraid back then, when it mattered. You won't be."}},
  {"k":"dorf3","t":"Die Mentorin","t_en":"The mentor","m":"erna","story":["Gustav hakt sich bei dir unter. Er braucht keinen Weg – er zählt die Schritte. Zweiundvierzig bis zum Brunnen, links am Bäcker vorbei, dann das Kopfsteinpflaster hinauf bis zum letzten Haus, wo es nach Apfelkuchen riecht.","Er klopft dreimal. Die Tür geht auf, bevor er die Hand gesenkt hat. „Du bringst mir um diese Zeit Besuch, Bruder?“ Oma Erna mustert dich über ihre Brille hinweg. Dann sieht sie den Holzbauern in deiner Hand – und wird ganz still.","„Er hat ihn dir gegeben“, sagt sie. Kein Fragen. „Dann komm rein, Kind. Und setz dich.“ Gustav bleibt in der Tür stehen. „Sie ist strenger als ich“, sagt er zum Abschied. „Darum ist sie besser.“","Auf dem Küchentisch steht ein Brett mit abgegriffenen Holzfiguren. Erna tippt dreimal darauf: „Drei Regeln. Erstens: Hol deine Figuren raus, bevor du angreifst. Zweitens: Bring deinen König in Sicherheit. Drittens –“ sie hebt den Zeigefinger – „lass nie, niemals eine Figur hängen.“","„Das klingt einfach“, sagst du. „Ist es auch“, sagt Erna. „Darum vergessen es alle. Auch mein Bruder hat es einmal vergessen. Ganz oben im Turm.“"],"story_en":["Gustav takes your arm. He needs no path – he counts the steps. Forty-two to the well, left past the bakery, then up the cobbles to the last house, the one that smells of apple cake.","He knocks three times. The door opens before he has lowered his hand. “Bringing me a visitor at this hour, brother?” Grandma Erna studies you over her glasses. Then she sees the wooden pawn in your hand – and goes very quiet.","“He gave it to you,” she says. Not a question. “Then come in, child. Sit down.” Gustav stays in the doorway. “She’s stricter than me,” he says as he leaves. “That’s why she’s better.”","On the kitchen table stands a board with worn wooden pieces. Erna taps it three times: “Three rules. First: bring your pieces out before you attack. Second: get your king to safety. Third –” she raises a finger – “never, ever leave a piece hanging.”","“That sounds easy,” you say. “It is,” says Erna. “That’s why everyone forgets. Even my brother forgot once. At the very top of the tower.”"],"task":{"type":"count","m":"line","n":1,"rep":0,"mode":"learn","go":"open","goT":"Zur Italienischen Partie","goT_en":"To the Italian Game","say":"Schau dir die Italienische Partie einmal an, mein Schatz – Zug für Zug, ich erkläre dir alles. Auswendig lernen musst du nichts. Merk dir nur drei Regeln: Mitte besetzen, Figuren raus, König in Sicherheit.","say_en":"Have a look at the Italian Game once, dear – move by move, I’ll explain everything. You don’t have to memorise anything. Just remember three rules: take the centre, develop, king to safety."},"out":"Erna nickt zufrieden und schiebt dir ein Stück Kuchen hin. „Morgen gehst du ins Wirtshaus und spielst gegen Lotte. Nicht, um zu gewinnen. Um zu sehen, ob die Regeln halten.“","out_en":"Erna nods, satisfied, and pushes a piece of cake towards you. “Tomorrow you go to the inn and play Lotte. Not to win. To see whether the rules hold.”"},
  {"k":"dorf4","t":"Die Schwelle","t_en":"The threshold","m":"erna","story":["Als du ins Wirtshaus kommst, wird es still. Es hat sich herumgesprochen: {n} war bei Gustav. Und bei Erna. Und trägt seitdem etwas in der Tasche, das niemand sehen darf.","Lotte sitzt am Fenstertisch, die Arme verschränkt. „Du willst also zum Turm.“ Sie stellt die Figuren auf, diesmal langsam. „Dann musst du erst an mir vorbei. Ich lass dich nicht gehen, nur weil der Alte dich mag.“","Das halbe Dorf drängt sich um den Tisch. Gustav sitzt in seiner Ecke und hat die Augen geschlossen, als würde er schlafen. Er schläft nicht.","Erste Regel, denkst du. Figuren raus."],"story_en":["When you walk into the inn, it goes quiet. Word has spread: {n} was at Gustav’s. And at Erna’s. And has carried something in a pocket ever since that nobody may see.","Lotte sits at the window table, arms folded. “So you want to go to the tower.” She sets up the pieces, slowly this time. “Then you have to get past me first. I won’t let you go just because the old man likes you.”","Half the village crowds around the table. Gustav sits in his corner with his eyes closed as if asleep. He is not asleep.","First rule, you think. Pieces out."],"task":{"type":"duel","bot":"lotte","need":"play","tc":"off","say":"Spiel die Partie zu Ende, Kind. Das Dorftor öffnet sich bei jedem Ergebnis.","say_en":"Finish the game, dear. The village gate opens whatever the result."},"reward":"Wanderer","reward_en":"Wanderer","outOther":"Lotte räumt die Figuren ein. „Versprich mir eine Revanche, wenn du zurück bist!“ Gemeinsam geht ihr zum offenen Dorftor.","outOther_en":"Lotte puts the pieces away. “Promise me a rematch when you get back!” Together you walk to the open village gate.","out":"Lotte starrt aufs Brett. Dann grinst sie und reicht dir die Hand. „Okay. Du darfst gehen. Aber du schreibst mir, wie der Turm von innen aussieht.“ Am nächsten Morgen bringt dich Erna bis zum Waldrand. Dort bleibt sie stehen. „Ab hier gehst du allein, Kind.“","out_en":"Lotte stares at the board. Then she grins and holds out her hand. “Okay. You can go. But you write and tell me what the tower looks like inside.” Next morning Erna walks you to the edge of the forest. There she stops. “From here you go alone, child.”"}]},
 {"id":"bruecke","act":"Akt II","act_en":"Act II","t":"Die Gambit-Brücke","t_en":"The Gambit Bridge","ico":"🌉","boss":"ben","g":[ART.amber60,ART.amber26],"steps":[
  {"k":"bru1","t":"Der Wächter der Brücke","t_en":"The keeper of the bridge","m":"erna","story":["Der Wald ist dichter, als er vom Dorf aus aussah. Nach einem halben Tag endet der Weg abrupt an einer Schlucht. Eine alte Holzbrücke schwankt im Wind. Davor steht ein Junge mit struppigen blonden Haaren, roter Weste und einem Holzschwert über der Schulter.","„Halt!“, ruft er. „Ich bin Ben, und das ist meine Brücke. Wer rüber will, muss meinen Angriff überstehen.“ Er grinst. „Bisher hat das keiner.“","Du greifst in die Tasche. Neben Gustavs Bauern knistert ein Zettel, den Erna dir heimlich eingesteckt hat: „Wer stürmisch angreift, lässt hinten die Tür offen. Erst verteidigen, Kind. Dann zurückschlagen.“","Ben hat dich beobachtet. „Was hast du da? Einen Glücksbringer?“ Du steckst den Bauern schnell weg. „Nur einen Bauern.“ – „Bauern“, sagt Ben verächtlich, „opfere ich zum Frühstück.“"],"story_en":["The forest is thicker than it looked from the village. After half a day the path ends abruptly at a gorge. An old wooden bridge sways in the wind. In front of it stands a boy with tousled blond hair, a red waistcoat and a wooden sword over his shoulder.","“Halt!” he shouts. “I’m Ben, and this is my bridge. Whoever wants to cross must survive my attack.” He grins. “So far nobody has.”","You reach into your pocket. Next to Gustav’s pawn rustles a note that Erna slipped in secretly: “Whoever attacks wildly leaves the back door open. Defend first, child. Then strike back.”","Ben has been watching you. “What’s that? A lucky charm?” You quickly put the pawn away. “Just a pawn.” – “Pawns,” Ben says scornfully, “I sacrifice for breakfast.”"],"task":{"type":"count","m":"tac","n":2,"th":["defensiveMove","hangingPiece"],"go":"taktik","goT":"Zwei Rätsel lösen","goT_en":"Solve two puzzles","say":"Zwei Rätsel, mein Schatz. Ben droht gern – und er verschenkt gern. Wer beides sieht, fällt nicht von der Brücke.","say_en":"Two puzzles, dear. Ben loves threats – and he loves giving things away. See both and you won’t fall off the bridge."},"out":"Ben wirbelt sein Holzschwert herum. „Du hast geübt? Gut. Dann wird’s wenigstens spannend.“","out_en":"Ben twirls his wooden sword. “You’ve been practising? Good. At least it’ll be exciting.”"},
  {"k":"bru2","t":"Sturm auf die Brücke","t_en":"Storming the bridge","m":"erna","story":["Ben stellt ein Brett mitten auf die Planken. Unter euch rauscht der Fluss. „Ich opfere, was ich will“, sagt er. „Bauern, Springer, egal. Hauptsache, dein König wackelt.“","Die Brücke schaukelt bei jedem seiner Züge ein wenig mehr. Du spürst den Holzbauern durch den Stoff an deinem Bein. Erste Regel: Figuren raus. Zweite Regel: König in Sicherheit."],"story_en":["Ben sets a board down in the middle of the planks. The river roars below you. “I sacrifice whatever I like,” he says. “Pawns, knights, whatever. As long as your king wobbles.”","The bridge sways a little more with each of his moves. You feel the wooden pawn through the cloth against your leg. First rule: pieces out. Second rule: king to safety."],"task":{"type":"duel","bot":"ben","need":"win","tc":"off","req":{"safe":4},"say":"Nimm seine Geschenke an, wenn sie nichts kosten – und dann mach die Tür zu.","say_en":"Accept his gifts if they cost nothing – and then shut the door."},"reward":"Brückengänger","reward_en":"Bridge Crosser","out":"Ben sitzt auf den Planken und lacht. „Du hast meinen Angriff einfach ausgehalten! Respekt.“ Er pfeift durch die Finger, und von der anderen Seite der Schlucht antwortet ein Pfiff. „Das war Theo, unten im Tal. Er trainiert alle, die zu Miras Festung wollen. Sag ihm, Ben schickt dich – dann musst du nicht erst beweisen, dass du was kannst.“","out_en":"Ben sits on the planks and laughs. “You just withstood my attack! Respect.” He whistles through his fingers, and a whistle answers from the other side of the gorge. “That was Theo, down in the valley. He trains everyone who wants to reach Mira’s fortress. Tell him Ben sent you – then you won’t have to prove yourself first.”"}]},
 {"id":"festung","act":"Akt II","act_en":"Act II","t":"Die geduldige Festung","t_en":"The patient fortress","ico":"🛡️","boss":"mira","g":[ART.grey63,ART.grey26],"steps":[
  {"k":"fes1","t":"Der Coach im Tal","t_en":"The coach in the valley","m":"theo","story":["Der Pfad hinter der Brücke führt steil hinab ins Tal, wo der Nebel liegt wie Milch in einer Schüssel. Am Ende des Pfads, vor einer grauen Steinfestung, sitzt ein Mann im senfgelben Pullover auf einem Klappstuhl, den Bleistift hinterm Ohr, ein Notizbuch auf den Knien.","„Du bist der von der Brücke“, sagt er, ohne aufzusehen. „Ben pfeift nur, wenn jemand durchgekommen ist. Ich bin Theo.“ Er blättert eine Seite um. „Mira tauscht alles ab, bis kaum noch etwas auf dem Brett steht. Dann wartet sie. Und irgendwann machst du einen Fehler, weil dir langweilig ist.“","Er zeigt auf zwei Bretter, auf denen fast nichts steht: zwei Könige, ein paar Bauern. „Hier wird entschieden, wer gewinnt. Nicht oben im Getümmel.“","Du denkst an Ernas Worte, an Gustavs Turm. Theo bemerkt den Blick. „Du willst ganz nach oben, was? Dann lern zuerst, unten nicht auszurutschen.“"],"story_en":["The path beyond the bridge leads steeply down into the valley, where the mist lies like milk in a bowl. At its end, in front of a grey stone fortress, a man in a mustard-yellow jumper sits on a folding chair, pencil behind his ear, notebook on his knees.","“You’re the one from the bridge,” he says without looking up. “Ben only whistles when someone gets through. I’m Theo.” He turns a page. “Mira trades everything off until hardly anything is left on the board. Then she waits. And sooner or later you blunder because you’re bored.”","He points at two boards with almost nothing on them: two kings, a few pawns. “This is where games are decided. Not up there in the scramble.”","You think of Erna’s words, of Gustav’s tower. Theo notices your look. “You want to go all the way up, eh? Then first learn not to slip down here.”"],"task":{"type":"count","m":"end","n":1,"eg":"kpk","go":"endspiel","goT":"Zum Bauernendspiel","goT_en":"To the pawn endgame","say":"Ein Endspiel: Bring den Bauern durch. Mira tauscht alles ab – am Ende entscheidet genau so eine Stellung. Dann klopfen wir an.","say_en":"One endgame: get the pawn through. Mira trades everything – in the end exactly this kind of position decides. Then we knock."},"out":"Theo klappt sein Notizbuch zu. „Gut. Und denk dran: Langeweile ist ihre stärkste Figur.“","out_en":"Theo snaps his notebook shut. “Good. And remember: boredom is her strongest piece.”"},
  {"k":"fes2","t":"Vor dem Tor","t_en":"At the gate","m":"theo","story":["Das Tor öffnet sich knarrend. Mira steht dahinter, ein großer runder Holzschild an ihrem Arm, der braune Zopf über der Schulter. „Ich habe keine Eile“, sagt sie ruhig. „Du?“","Ihr spielt im Innenhof. Sie tauscht Springer gegen Springer, Läufer gegen Läufer. Der Nebel kriecht über die Mauern. Theo sitzt am Rand und schreibt nicht mit. Das ist das erste Mal."],"story_en":["The gate creaks open. Mira stands behind it, a large round wooden shield on her arm, her brown braid over her shoulder. “I’m in no hurry,” she says calmly. “Are you?”","You play in the courtyard. She trades knight for knight, bishop for bishop. The mist creeps over the walls. Theo sits at the edge and is not taking notes. That is a first."],"task":{"type":"duel","bot":"mira","need":"win","tc":"off","req":{"end":4},"say":"Nicht nervös werden. Jeder Tausch ist eine Frage: Wer steht danach besser?","say_en":"Don’t get nervous. Every trade is a question: who stands better afterwards?"},"reward":"Festungsknacker","reward_en":"Fortress Breaker","out":"Mira senkt ihren Schild. „Du warst geduldiger als ich. Das passiert selten.“ Sie zeigt auf die Berge. „Am Donnerpass wartet Kai. Und Kai ist alles, nur nicht geduldig.“ Theo steht auf und klappt den Stuhl zusammen. „Ich komm mit. Den Pass geht man nicht allein.“","out_en":"Mira lowers her shield. “You were more patient than me. That rarely happens.” She points to the mountains. “Kai waits at Thunder Pass. And Kai is anything but patient.” Theo gets up and folds his chair. “I’m coming with you. Nobody crosses the pass alone.”"}]},
 {"id":"gewitter","act":"Akt II","act_en":"Act II","t":"Das Gewitter","t_en":"The storm","ico":"⚡","boss":"kai","g":[ART.sky60,ART.blue24],"steps":[
  {"k":"gew1","t":"Die Hütte am Pass","t_en":"The hut on the pass","m":"theo","story":["Drei Tage wandert ihr bergauf, Theo voraus, du hinterher. Abends am Feuer erzählt er von Schülern, die es weit geschafft haben – und von einem, den er nie vergessen hat: einem jungen Mann aus einem Dorf namens Bauernhain, der vor vierzig Jahren hier oben übernachtet hat. Du sagst nichts. Der Holzbauer in deiner Tasche wird plötzlich schwer.","Am Donnerpass steht eine Holzhütte, über der Tür ein verwittertes Schild: „Schachverein Gipfelsturm“. Drinnen riecht es nach Kaffee und Kreide. Theo hängt eine Tafel voller Pfeile und Diagramme an die Wand.","„Kai“, sagt er, „ist der Blitz vom Donnerpass. Er gewinnt nicht durch Geduld. Er gewinnt in einem einzigen Moment – mit einer Gabel, einer Fesselung, einem Schlag, den du nicht kommen siehst.“","Er dreht die Tafel um. „Wir trainieren genau diesen Moment. Bis du ihn siehst, bevor er kommt.“"],"story_en":["For three days you climb, Theo ahead, you behind. In the evenings by the fire he tells of pupils who went far – and of one he never forgot: a young man from a village called Pawnhollow who spent a night up here forty years ago. You say nothing. The wooden pawn in your pocket suddenly feels heavy.","At Thunder Pass stands a wooden hut with a weathered sign above the door: “Summit Storm Chess Club”. Inside it smells of coffee and chalk. Theo hangs a board full of arrows and diagrams on the wall.","“Kai,” he says, “is the lightning of Thunder Pass. He doesn’t win by patience. He wins in a single moment – with a fork, a pin, a blow you don’t see coming.”","He turns the board round. “We train exactly that moment. Until you see it before it comes.”"],"task":{"type":"count","m":"tac","n":2,"th":["fork","pin"],"go":"taktik","goT":"Zwei Rätsel lösen","goT_en":"Solve two puzzles","say":"Zwei schnelle Rätsel. Kai lebt von Gabeln und Fesselungen – finde sie vor ihm. Nicht raten: erst Schachs, Schläge, Drohungen.","say_en":"Two quick puzzles. Kai lives on forks and pins – find them before he does. Don’t guess: checks, captures, threats first."},"out":"Theo klappt sein Notizbuch zu. „Gut. Morgen zieht ein Gewitter auf. Kai liebt Gewitter.“","out_en":"Theo snaps his notebook shut. “Good. A storm is coming tomorrow. Kai loves storms.”"},
  {"k":"gew2","t":"Der Blitz vom Donnerpass","t_en":"The lightning of Thunder Pass","m":"theo","story":["Der Himmel ist schwarz, als du die Passhöhe erreichst. Auf einem flachen Felsen steht ein Brett, daneben eine Schachuhr. Kai lehnt dagegen, den sturmgrauen Umhang um die Schultern.","„Du bist also der aus dem Dorf.“ Ein Blitz zuckt über den Grat. „Zehn Minuten. Wer zuerst blinzelt, verliert.“","Der Donner rollt. Kai drückt die Uhr."],"story_en":["The sky is black when you reach the top of the pass. On a flat rock stands a board, next to it a chess clock. Kai leans against it, his storm-grey cloak around his shoulders.","“So you’re the one from the village.” Lightning flickers across the ridge. “Ten minutes. Whoever blinks first loses.”","Thunder rolls. Kai presses the clock."],"task":{"type":"duel","bot":"kai","need":"win","tc":"10+5","req":{"tac":5},"say":"Prüf bei jedem seiner Züge: Was droht er? Erst dann ziehst du.","say_en":"With each of his moves, check: what is he threatening? Only then do you move."},"reward":"Herausforderer","reward_en":"Challenger","out":"Als der Regen nachlässt, kippt Kai seinen König um. „Ich hab dich unterschätzt“, murmelt er. Dann zeigt er nach Westen. „Der Weg zum Turm führt unter dem Berg hindurch.“ Theo bleibt an der Hütte stehen. „Weiter gehe ich nicht. Da unten brauchst du jemanden, der genauer hinsieht als ich. Frag in der alten Bibliothek nach Fridolin. Und erschrick nicht – er ist so freundlich, wie er aussieht.“","out_en":"When the rain eases, Kai tips over his king. “I underestimated you,” he mutters. Then he points west. “The way to the tower runs under the mountain.” Theo stops at the hut. “I won’t go further. Down there you need someone who looks more closely than I do. Ask for Fridolin in the old library. And don’t be startled – he’s exactly as friendly as he looks.”"}]},
 {"id":"hoehle","act":"Akt II","act_en":"Act II","t":"Die tiefste Höhle","t_en":"The deepest cave","ico":"🕯️","boss":"schatten","g":[ART.blue38,ART.blue12],"steps":[
  {"k":"hoe1","t":"Der Prüfer","t_en":"The examiner","m":"fridolin","story":["Am Fuß der Nebelberge steht eine alte Bibliothek, halb in den Fels gebaut. Zwischen den Regalen wartet ein hagerer Herr mit Monokel und dunkelgrüner Weste: der spitzfindige Fridolin.","„Theo schickt Sie“, sagt er, ohne aufzusehen. „Er schickt mir alle, die er mag und nicht mehr weiterbringt. Sie haben Kai geschlagen. Und dennoch verlieren Sie Partien. Nicht wegen Ihrer Gegner, sondern wegen jemandem, den Sie sehr gut kennen.“","Er nimmt eine Laterne und führt dich durch eine Tür hinter dem letzten Regal. Eine Treppe, dann eine Höhle. An den Wänden schimmern Bretter – und auf jedem steht eine Stellung aus deinen eigenen Partien. Jede einzelne ein Fehler.","„Ihre Fehler“, sagt Fridolin. „Bitte sehr. Korrigieren Sie sie. Wer zum Turm will, muss zuerst an sich selbst vorbei.“"],"story_en":["At the foot of the Misty Mountains stands an old library, half built into the rock. Among the shelves waits a gaunt gentleman with a monocle and a dark green waistcoat: sharp-witted Fridolin.","“Theo sent you,” he says without looking up. “He sends me everyone he likes and can’t take any further. You beat Kai. And yet you lose games. Not because of your opponents, but because of someone you know very well.”","He takes a lantern and leads you through a door behind the last shelf. A staircase, then a cave. Boards shimmer on the walls – and on each one is a position from your own games. Every single one a mistake.","“Your mistakes,” says Fridolin. “There you are. Correct them. Whoever wants to reach the tower must first get past themselves.”"],"task":{"type":"count","m":"own","n":2,"go":"mist","goT":"Zwei eigene Fehler","goT_en":"Two of your mistakes","say":"Zwei Stellungen aus Ihren eigenen Partien – genau die, auf die Ihr Schatten wartet. Finden Sie den Zug, den Sie damals übersehen haben.","say_en":"Two positions from your own games – exactly the ones your shadow is waiting for. Find the move you missed back then.","hint":"Dafür braucht die App deine eigenen Partien: unter „Profil → Meine Partien“ holen und analysieren.","hint_en":"This needs your own games: fetch and analyse them under “Profile → My games”."},"out":"Die Bretter an den Wänden werden dunkel, eins nach dem anderen. Nur im hintersten Winkel der Höhle bewegt sich noch etwas.","out_en":"The boards on the walls go dark, one after another. Only in the farthest corner of the cave does something still move."},
  {"k":"hoe2","t":"Der Schatten","t_en":"The shadow","m":"fridolin","story":["Aus dem Dunkel tritt eine Gestalt. Sie hat deine Größe, deinen Umhang, deinen Gang – nur ihr Gesicht ist aus Rauch, und die Augen leuchten weiß.","„Dein Schatten“, sagt Fridolin leise. „Er spielt wie Sie an Ihrem schlechtesten Tag. Er kennt jede Figur, die Sie je haben hängen lassen.“","Der Schatten setzt sich ans Brett. Er sagt nichts. Er wartet nur auf deinen Fehler."],"story_en":["A figure steps out of the dark. It has your height, your cloak, your walk – only its face is made of smoke, and its eyes glow white.","“Your shadow,” Fridolin says quietly. “It plays like you on your worst day. It knows every piece you have ever left hanging.”","The shadow sits down at the board. It says nothing. It just waits for your mistake."],"task":{"type":"duel","bot":"schatten","need":"win","tc":"10+5","say":"Er wartet auf Ihre alten Fehler. Machen Sie keinen davon. Das ist alles.","say_en":"It is waiting for your old mistakes. Make none of them. That is all."},"reward":"Höhlenbezwinger","reward_en":"Cave Conqueror","out":"Der Schatten zerfällt zu Rauch, und durch einen Spalt in der Decke fällt Mondlicht. Fridolin putzt sein Monokel. „Nun. Das war – akzeptabel.“ Aus seinem Mund ist das ein Orden. Dann, nach einer Pause: „Ich begleite Sie noch ein Stück. Ich möchte sehen, wie das ausgeht.“","out_en":"The shadow crumbles into smoke, and moonlight falls through a crack in the ceiling. Fridolin polishes his monocle. “Well. That was – acceptable.” From him, that is a medal. Then, after a pause: “I shall accompany you a little further. I should like to see how this ends.”"}]},
 {"id":"weg","act":"Akt II","act_en":"Act II","t":"Der lange Weg","t_en":"The long road","ico":"🧭","boss":"vera","g":[ART.amber63b,ART.gold32],"steps":[
  {"k":"weg1","t":"Die Wanderin","t_en":"The wanderer","m":"fridolin","story":["Hinter der Höhle beginnt eine endlose Allee aus Pappeln. Ganz am Ende, winzig klein, siehst du zum ersten Mal den Turm. Er ist schwärzer, als Gustav ihn beschrieben hat.","Auf einem Meilenstein sitzt eine junge Frau mit dunklem Bob und olivgrüner Wanderjacke, eine Karte auf den Knien, einen Kompass an einer Kette. „Ich bin Vera“, sagt sie. „Den Weg zum Turm gehe ich jeden Tag. Ich bin noch nie gerannt.“","Fridolin räuspert sich. „Vera gewinnt nicht mit einem Schlag, sondern mit hundert kleinen Schritten. Kennen Sie Ihre Eröffnungen wirklich? Oder nur ungefähr?“"],"story_en":["Beyond the cave begins an endless avenue of poplars. At its very end, tiny, you see the tower for the first time. It is blacker than Gustav described.","On a milestone sits a young woman with a dark bob and an olive hiking jacket, a map on her knees, a compass on a chain. “I’m Vera,” she says. “I walk the road to the tower every day. I have never run.”","Fridolin clears his throat. “Vera does not win with one blow but with a hundred small steps. Do you really know your openings? Or only roughly?”"],"task":{"type":"count","m":"line","n":1,"rep":3,"count":3,"go":"open","goT":"Zum Damengambit","goT_en":"To the Queen’s Gambit","say":"Vera eröffnet mit dem Damengambit. Spielen Sie die ersten drei Züge mit Schwarz ohne Hilfe.","say_en":"Vera opens with the Queen’s Gambit. Play your first three moves as Black without help."},"out":"Vera faltet ihre Karte zusammen. „Gut vorbereitet. Dann lass uns ein Stück gemeinsam gehen.“","out_en":"Vera folds her map. “Well prepared. Then let’s walk a little way together.”"},
  {"k":"weg2","t":"Hundert kleine Schritte","t_en":"A hundred small steps","m":"fridolin","story":["Unter der letzten Pappel stellt Vera ein Brett auf einen Baumstumpf. Die Abendsonne wirft lange Schatten. „Ich spiele nicht auf Fallen“, sagt sie. „Ich spiele auf gute Felder. Am Ende hast du einfach keine mehr.“","Neben euch tickt ihre Uhr. Hinter ihr, so nah wie nie, ragt der schwarze Turm in den Himmel."],"story_en":["Under the last poplar Vera sets a board on a tree stump. The evening sun casts long shadows. “I don’t play for traps,” she says. “I play for good squares. In the end you simply have none left.”","Her clock ticks beside you. Behind her, closer than ever, the black tower rises into the sky."],"task":{"type":"duel","bot":"vera","need":"win","tc":"10+5","req":{"open":5,"mid":5},"say":"Machen Sie einen Plan. Und dann noch einen. Wer keinen Plan hat, gehört Vera.","say_en":"Make a plan. And then another. Whoever has no plan belongs to Vera."},"reward":"Wegfinder","reward_en":"Pathfinder","out":"Vera lächelt und legt dir ihren Kompass in die Hand. „Du brauchst ihn nicht mehr – aber nimm ihn trotzdem.“ Fridolin verabschiedet sich mit einer knappen Verbeugung. „Ab hier zählt nur noch, was Sie gelernt haben.“ Am Tor des Turms wartet jemand in einem dunkelblauen Mantel – mit einem Brief in der Hand.","out_en":"Vera smiles and places her compass in your hand. “You don’t need it any more – but take it anyway.” Fridolin takes his leave with a curt bow. “From here on, only what you have learned counts.” At the gate of the tower someone in a dark blue coat is waiting – with a letter in her hand."}]},
 {"id":"turm","act":"Akt III","act_en":"Act III","t":"Der Turm","t_en":"The tower","ico":"🏰","boss":"turm","g":[ART.sky32,ART.sky9],"steps":[
  {"k":"turm1","t":"Die eiserne Irina","t_en":"Iron Irina","m":"irina","story":["Der Turm ist höher, als Gustav erzählt hat. Schwarzer Stein, kein Fenster auf den ersten hundert Metern. Vor dem Tor steht eine Frau im dunkelblauen Mantel, silberne Brosche am Kragen.","„Irina“, sagt sie. Sie hält dir den Brief hin. Die Schrift ist krakelig, wie von jemandem, der nicht sieht, was er schreibt. „Von Gustav“, sagt Irina. „Er kam vor einer Woche an. Er schreibt, ein Kind aus Bauernhain trägt seinen Bauern. Und dass ich es diesmal besser machen soll als damals bei ihm.“","Du starrst sie an. Irina verzieht keine Miene. „Schau nicht so. Hier oben gehen die Uhren anders. Gustav ist alt geworden. Ich nicht. Ich war seine Trainerin. Er war gut. Er hat im Endspiel gegen Turmalin einen einzigen Bauern hängen lassen – und ist nie wieder hier heraufgekommen.“","„Turmalin verliert nicht im Mittelspiel. Er verliert, wenn überhaupt, im Endspiel. Also lernst du Endspiele.“ Sie dreht sich um und geht die Treppe hinauf. Auf jedem Absatz steht ein Brett mit nur wenigen Figuren."],"story_en":["The tower is taller than Gustav said. Black stone, no window for the first hundred metres. At the gate stands a woman in a dark blue coat, a silver brooch at her collar.","“Irina,” she says. She holds out the letter. The handwriting is scrawly, like someone who cannot see what they write. “From Gustav,” says Irina. “It arrived a week ago. He writes that a child from Pawnhollow carries his pawn. And that this time I should do better than I did with him.”","You stare at her. Irina doesn’t move a muscle. “Don’t look at me like that. Clocks run differently up here. Gustav has grown old. I have not. I was his coach. He was good. In the endgame against Turmalin he left a single pawn hanging – and never came up here again.”","“Turmalin does not lose in the middlegame. He loses, if ever, in the endgame. So you learn endgames.” She turns and climbs the stairs. On every landing stands a board with only a few pieces."],"task":{"type":"count","m":"end","n":1,"eg":"lucena","go":"endspiel","goT":"Zur Lucena-Stellung","goT_en":"To the Lucena position","say":"Lucena. Einmal. Sauber. Wer die Brücke nicht bauen kann, kommt nicht nach oben.","say_en":"Lucena. Once. Clean. Whoever cannot build the bridge will not reach the top."},"out":"Irina sieht auf das letzte Brett. Für einen Moment glaubst du, sie lächelt. „Morgen“, sagt sie. „Schlaf. Und nimm den Bauern mit nach oben.“","out_en":"Irina looks at the last board. For a moment you think she smiles. “Tomorrow,” she says. “Sleep. And take the pawn with you upstairs.”"},
  {"k":"turm2","t":"Die entscheidende Prüfung","t_en":"The final trial","m":"irina","story":["Ganz oben im Turm ist es still. Ein einziger Raum, ein einziges Brett, und dahinter eine Gestalt in nachtblauer Kapuzenrobe. Am Finger ein Ring mit dunkelrotem Stein.","Du stellst Gustavs Holzbauern neben das Brett. Turmalin sieht ihn lange an. „Die Kerbe“, sagt er leise. „Die hat er sich damals mit dem Fingernagel gemacht, während er nachgedacht hat. Vierzig Jahre.“","„Du bist weit gekommen, {n}“, sagt Turmalin. Seine Stimme ist ruhig, fast freundlich. „Von Bauernhain bis hierher. Das haben nicht viele geschafft.“ Irina stellt die Uhr auf den Tisch. Fünfzehn Minuten.","Alles um dich herum wird dunkel und still – nur das Brett bleibt. „Du musst nicht gewinnen“, sagt Turmalin. „Du musst nur alles zeigen, was du gelernt hast. Und keinen Bauern hängen lassen.“"],"story_en":["At the very top of the tower it is silent. A single room, a single board, and behind it a figure in a midnight-blue hooded robe. On one finger, a ring with a dark red stone.","You place Gustav’s wooden pawn beside the board. Turmalin looks at it for a long time. “The notch,” he says quietly. “He made it with his thumbnail back then, while he was thinking. Forty years.”","“You have come a long way, {n},” says Turmalin. His voice is calm, almost kind. “From Pawnhollow to here. Not many have made it.” Irina sets the clock on the table. Fifteen minutes.","Everything around you grows dark and still – only the board remains. “You don’t have to win,” says Turmalin. “You only have to show everything you have learned. And leave no pawn hanging.”"],"task":{"type":"duel","bot":"turm","need":"face","tc":"15+10","req":{"open":6,"mid":6,"end":6,"tac":6,"safe":6},"say":"Spiel. Jeder Zug zählt.","say_en":"Play. Every move counts."},"reward":"Meister","reward_en":"Master","out":"Turmalin legt den König sanft aufs Brett. Lange sagt niemand etwas. Dann nimmt er Gustavs Bauern, dreht ihn zwischen den Fingern und gibt ihn dir zurück. „Bring ihn heim. Sag ihm, es ist zu Ende gespielt.“ Den Ring legt er daneben. „Der Turm gehört jetzt auch dir.“","out_en":"Turmalin gently lays his king on the board. For a long time nobody speaks. Then he picks up Gustav’s pawn, turns it between his fingers and hands it back to you. “Take it home. Tell him it has been played to the end.” He lays the ring beside it. “The tower belongs to you now, too.”","outLose":"Turmalin setzt matt, ruhig wie immer. Aber er steht auf und verbeugt sich – vor dir und vor dem kleinen Holzbauern. „Du hast keinen hängen lassen, den man nicht verteidigen konnte. Komm wieder, wann immer du willst – die Tür bleibt offen.“ Irina legt dir die Hand auf die Schulter. „Gut gespielt“, sagt sie. Es ist das erste Mal.","outLose_en":"Turmalin delivers mate, calm as ever. But he rises and bows – to you and to the little wooden pawn. “You left nothing hanging that could have been defended. Come back whenever you like – the door stays open.” Irina puts her hand on your shoulder. “Well played,” she says. It is the first time."}]},
 {"id":"heim","act":"Akt III","act_en":"Act III","t":"Heimkehr","t_en":"Homecoming","ico":"🌅","boss":null,"g":[ART.amber71,ART.amber43b],"steps":[
  {"k":"heim1","t":"Die Rückkehr","t_en":"The return","m":"gustav","story":["Als du über den letzten Hügel kommst, läuten in Bauernhain die Glocken. Lotte rennt dir entgegen und fragt schon von Weitem, wie der Turm von innen aussieht. Erna wischt sich die Hände an der Schürze ab.","Gustav steht vor dem Wirtshaus, als hätte er die ganze Zeit dort gewartet. „Ich hab dich schon am Schritt erkannt“, sagt er. „Du gehst jetzt anders.“","Du legst ihm den Holzbauern in die Hand. Seine Finger finden die Kerbe sofort. Er sagt nichts. Aber am Abend, zum ersten Mal seit vierzig Jahren, setzt sich Gustav an einen der Holztische und sagt: „Wer spielt gegen mich?“","Und neben dir sitzen die Kinder des Dorfes und fragen, wie man eine Gabel sieht, bevor sie kommt. Jetzt bist du der Mentor. Fordere andere aus deiner Cloud heraus – und gib weiter, was du gelernt hast."],"story_en":["As you crest the last hill, the bells ring in Pawnhollow. Lotte runs to meet you, already shouting from afar to ask what the tower looks like inside. Erna wipes her hands on her apron.","Gustav stands in front of the inn as if he had been waiting there all along. “I knew you by your step,” he says. “You walk differently now.”","You place the wooden pawn in his hand. His fingers find the notch at once. He says nothing. But that evening, for the first time in forty years, Gustav sits down at one of the wooden tables and says: “Who’ll play me?”","And beside you sit the village children, asking how to see a fork before it comes. Now you are the mentor. Challenge others in your cloud – and pass on what you have learned."],"task":{"type":"read","btn":"Jemanden herausfordern","btn_en":"Challenge someone","go":"friends","say":"Jeder Meister war mal Schüler. Und jeder gute Meister hat einen Schüler.","say_en":"Every master was once a student. And every good master has a student."},"out":"Die Reise ist zu Ende – vorerst. Man erzählt sich, dass die alten Gegner geübt haben und stärker geworden sind. Und dass Gustav seitdem jeden Abend spielt. Sie alle warten auf eine zweite Reise …","out_en":"The journey is over – for now. People say your old opponents have practised and grown stronger. And that Gustav has played every evening since. They are all waiting for a second journey …"}]}
];
const HSTEPS = HCH.flatMap(c => c.steps.map(s => Object.assign(s, { ch: c.id })));
const hjStep = k => HSTEPS.find(s => s.k == k);
const hjChDone = c => c.steps.every(s => HJ.s.done[s.k]);
function hjActive() {
  for (const c of HCH) {
    for (const s of c.steps) if (!HJ.s.done[s.k]) return s;
  }
  return null;
}
const hjChOpen = c => {
  const i = HCH.indexOf(c);
  return i == 0 || hjChDone(HCH[i - 1]);
};
/* Neue Kapitel: wer schon weiter war, bekommt frühere Schritte als übersprungen angerechnet */
function hjFix() {
  let later = false;
  const M = HCH.flatMap(c => c.steps);
  for (let i = M.length - 1; i >= 0; i--) {
    const s = M[i];
    if (HJ.s.done[s.k]) later = true;
    else if (later) {
      HJ.s.done[s.k] = Date.now();
      HJ.s.skip[s.k] = 1;
    }
  }
}
hjFix();

/* ---------- Spielerstärke, Werte-Schwellen ---------- */
function hjRating() {
  const R = (typeof TV != 'undefined' && TV.rt) || {},
    v = [];
  [R.li && R.li.rapid, R.li && R.li.blitz, R.li && R.li.classical, R.cc && R.cc.rapid, R.cc && R.cc.blitz].forEach(
    x => {
      if (x && x.r && x.n >= 10) v.push(x.r);
    },
  );
  return v.length ? Math.max(...v) : null;
}
function hjCanSkip(c) {
  if (!c.boss || hjChDone(c) || !hjChOpen(c) || HJ.s.ngp) return false;
  const b = CHARS.find(x => x.id == c.boss),
    r = Math.max(hjRating() || 0, (HJ.s.eloN || 0) >= 5 ? HJ.s.elo || 0 : 0);
  return !!(b && r && r >= b.elo + 150);
}
function hjSk() {
  try {
    if (!TV.data) return null;
    return TV.sk || tvSkills();
  } catch (e) {
    return null;
  }
}
function hjReq(s) {
  const q = s.task.req;
  if (!q) return null;
  const sk = hjSk(),
    miss = [];
  let unk = 0;
  Object.entries(q).forEach(([k, need]) => {
    const o = sk && sk[k];
    if (!o || o.v == null || o.n < 3) {
      unk++;
      return;
    }
    if (o.v < need) miss.push(`${o.l} ≥ ${need} (${NF(o.v)})`);
  });
  return { miss, unk, all: Object.keys(q).length };
}

/* ---------- Fortschritt, Tagesziel ---------- */
function hjDone(s, xp, note) {
  if (HJ.s.done[s.k]) return;
  HJ.s.done[s.k] = Date.now();
  if (s.nar) {
    (HJ.s.nar = HJ.s.nar || {})[s.nar] = Date.now();
  }
  if (s.badge) {
    (HJ.s.badges = HJ.s.badges || []).unshift({ wk: 'season', lbl: HJ_WLBL(), type: s.badge, ts: Date.now() });
  }
  HJ.s.xp = (HJ.s.xp || 0) + (xp || 0);
  if (s.reward && s.task.need != 'face') HJ.s.title = HL(s, 'reward');
  hjArm();
  hjSave();
  if (note) hjToast(note, xp);
}
function hjArm() {
  [hjActive(), ...(typeof hjSideAll == 'function' ? hjSideAll() : [])].forEach(a => {
    if (a && a.task.type == 'count' && HJ.s.base[a.k] == null) {
      HJ.s.base[a.k] = HJ.s.cnt[a.task.m] || 0;
    }
  });
}
function hjEvidence(s) {
  return s.task.eg || s.task.th?.length || s.task.m === 'own';
}
function hjHits(s) {
  const saved = HJ.s.proofs?.[s.k];
  if (saved) return saved;
  // Preserve partial progress from pre-1.61 saves once, before the next counter change.
  const n = hjLegacyProgress(s);
  return Array.from({ length: n }, (_, i) => ({ id: 'legacy-' + i, theme: s.task.th?.[i % s.task.th.length] || null }));
}
function hjProg(s) {
  if (s.task.type !== 'count') return null;
  if (HJ.s.done[s.k]) return s.task.n;
  return hjEvidence(s) ? hjHits(s).length : hjLegacyProgress(s);
}
function hjLegacyProgress(s) {
  if (s.task.type != 'count') return null;
  const b = HJ.s.base[s.k];
  return Math.max(0, Math.min(s.task.n, (HJ.s.cnt[s.task.m] || 0) - (b == null ? HJ.s.cnt[s.task.m] || 0 : b)));
}
function hjTick() {
  const t = hjToday(),
    D = HJ.s.day;
  if (D.d != t) {
    D.d = t;
    D.n = 0;
  }
  D.n++;
  if (D.n == HJ_GOAL) {
    const S = HJ.s.streak;
    if (S.last == t) return;
    S.n = S.last == hjToday(1) ? S.n + 1 : 1;
    S.last = t;
    try {
      hjBest();
    } catch (e) {
      stErr(e);
    }
    HJ.s.xp += 25;
    setTimeout(() => hjToast(HJT('goaldone') + ' ' + HJT(S.n == 1 ? 'streak' : 'streaks', { n: S.n }), 25), 1200);
  }
}
function hjStreak() {
  const S = HJ.s.streak;
  return S.last == hjToday() || S.last == hjToday(1) ? S.n : 0;
}
function hjCount(k, event) {
  hjArm();
  const targets = [hjActive(), ...(typeof hjSideAll == 'function' ? hjSideAll() : [])].filter(
    a => a && a.task.type === 'count' && a.task.m === k,
  );
  for (const a of targets) {
    // 1.70.0: Schritte ohne Einzelnachweis merken sich nur, ob Hilfe im Spiel war.
    if (!hjEvidence(a)) {
      if (typeof event?.help === 'boolean') {
        const h = (HJ.s.stepHelp ||= {});
        h[a.k] = !!(h[a.k] || event.help);
      }
      continue;
    }
    const hits = hjHits(a);
    HJ.s.proofs = HJ.s.proofs || {};
    HJ.s.proofs[a.k] = HJ.train && HJ.train !== a.k ? hits : ST_LEARNING.missionHits(a.task, hits, event);
  }
  // Opening missions must match the requested line, side and exercise.
  if (k === 'line') {
    const active = hjActive(),
      tk = active && active.task;
    if (tk && tk.m === 'line' && tk.rep != null) {
      const r = REP[tk.rep],
        o = olActive();
      if (line !== r.line || side !== r.side || mode !== (tk.mode || 'drill')) return;
      if (
        mode === 'drill' &&
        (errs ||
          openingHints ||
          (o && (o.stage !== 'recall' || o.count < (tk.count || ST_LEARNING.ownCount(line, side)))))
      )
        return;
    }
  }
  try {
    if (k == 'end' && HJ.s.wm && HJ.s.wm.type == 'endg') wmAdd(1, 'endgame');
  } catch (e) {
    stErr(e);
  }
  HJ.s.cnt[k] = (HJ.s.cnt[k] || 0) + 1;
  HJ.s.xp = (HJ.s.xp || 0) + (HJ_XP[k] || 0);
  hjTick();
  hjArm();
  let fin = [];
  [hjActive(), ...(typeof hjSideAll == 'function' ? hjSideAll() : [])].forEach(a => {
    if (a && a.task.type == 'count' && a.task.m == k && hjProg(a) >= a.task.n && (!HJ.train || a.k == HJ.train)) {
      hjDone(a, 20);
      fin.push(a);
    }
  });
  if (fin.length) hjBackShow(fin.find(a => a.k == HJ.train) || fin[0]);
  hjSave();
  if (view == 'held') hjRender();
}
function hjSkip(c) {
  if (!hjCanSkip(c)) return;
  c.steps.forEach(s => {
    if (!HJ.s.done[s.k]) {
      HJ.s.done[s.k] = Date.now();
      HJ.s.skip[s.k] = 1;
      if (s.reward && s.task.need != 'face') HJ.s.title = HL(s, 'reward');
    }
  });
  HJ.s.xp += 50;
  hjArm();
  hjSave();
  hjRender();
}

/* ---------- Revanche und Neue Reise ---------- */
// d.rev: Kapitelrevanchen aus älteren Ständen zu Ende spielen. Neue Revanchen laufen über 47-rivalen.js.
function hjBoost(id) {
  try {
    const d = HJ.s.duel;
    return d && d.bot == id ? 150 * (HJ.s.ngp || 0) + (d.rev ? 100 : 0) : 0;
  } catch (e) {
    return 0;
  }
}
function hjNgp() {
  const el = $('hview');
  const n = (HJ.s.ngp || 0) + 1;
  el.querySelector('#hjngp').innerHTML =
    `<p class="hint">${esc(HJT('ngpq'))}</p><div class="cobtns"><button class="btn pri" id="hjngpy">${esc(HJT('ngpgo'))}</button><button class="btn" id="hjngpn">${esc(HJT('ngpx'))}</button></div>`;
  $('hjngpy').onclick = () => {
    HJ.s.journal = hjEntries();
    HJ.diary = false;
    Object.assign(HJ.s, {
      ngp: n,
      done: {},
      stars: {},
      base: {},
      proofs: {},
      res: {},
      skip: {},
      way: {},
      tries: {},
      rev: {},
      duel: null,
    });
    hjArm();
    hjSave();
    HJ.open = null;
    hjRender();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  $('hjngpn').onclick = () => hjRender();
}

/* ---------- Duelle ---------- */
// direct: aus „Spielen“ ohne Zwischenfenster, mit der zuletzt gewählten Farbe. Ein Duell mit Uhr kündigt seine Zeit immer an.
function hjDuel(s, again, direct) {
  const c = allOpp().find(x => x.id == s.task.bot) || CHARS.find(x => x.id == s.task.bot);
  if (!c) return;
  const prev = CK.tc,
    quick = direct && (s.task.tc || 'off') === 'off';
  const go = col =>
    spGuard(() => {
      if (quick) CK.tc = 'off';
      HJ.s.duel = { k: s.k, bot: c.id, prevTc: prev, again: !!again };
      hjSave();
      hjUseMentor(s);
      SP.c = c.id;
      ls.set('ot-char', c.id);
      side = col;
      if (view != 'spiel') setView('spiel');
      setMode('play', true);
      hjCoachStart();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  if (quick) {
    const col = ls.get('ot-ngcol', 'w');
    return go(col === 'r' ? (Math.random() < 0.5 ? 'w' : 'b') : col);
  }
  CK.tc = s.task.tc || 'off';
  ngOpen({
    title: `${HL(s, 't')} – ${c.n}`,
    noTime: true,
    btn: HJT('duelto'),
    hint: s.task.tc && s.task.tc != 'off' ? HJT('tc', { t: s.task.tc.replace('+', ' + ') }) : HJT('notc'),
    go,
  });
  CK.tc = prev;
}
function hjEnd() {
  const d = HJ.s.duel;
  if (!d || view != 'spiel' || SP.c != d.bot || !game) return;
  let res = PG.over && PG.over.res;
  if (!res) {
    if (game.in_checkmate()) res = game.turn() == 'w' ? '0-1' : '1-0';
    else if (game.game_over()) res = '1/2-1/2';
    else return;
  }
  // Das Duell gehört zur Geschichte: Von hier führt der Rückweg in sein Kapitel.
  game.__story = hjStep(d.k)?.ch;
  game.__step = d.k;
  spSync();
  HJ.s.duel = null;
  if (d.prevTc && d.prevTc != CK.tc) {
    CK.tc = d.prevTc;
    ls.set('ot-tc', CK.tc);
  }
  const s = hjStep(d.k);
  if (!s) {
    hjSave();
    return;
  }
  const won = res == (side == 'w' ? '1-0' : '0-1'),
    draw = res == '1/2-1/2',
    need = s.task.need,
    nm = curChar().n;
  hjTick();
  HJ.lastEnd = { s, won, draw };
  if (s.task.cond && !d.rev && (won || need == 'play' || need == 'face') && !narCondOk(s.task.cond)) {
    HJ.s.xp = (HJ.s.xp || 0) + 10;
    hjSave();
    hjToast(stT(['Fast!', 'Almost!']) + ' ' + HL(s.task, 'cf'), 10);
    return;
  }
  if (d.rev) {
    HJ.s.rev[s.k] = Date.now();
    const xp = won ? 60 : draw ? 30 : 15;
    HJ.s.xp += xp;
    hjSave();
    hjToast(won ? HJT('revwin') : draw ? HJT('drawm') : HJT('lost'), xp);
    return;
  }
  if (HJ.s.done[s.k] && !d.again) {
    hjSave();
    return;
  }
  let st = won
    ? 1 + ((CO.used || 0) == 0 ? 1 : 0) + (coachOn() && CO.stats && CO.stats.blun == 0 ? 1 : 0)
    : draw && need == 'face'
      ? 1
      : 0;
  {
    const R = hjReq(s);
    if (R && R.miss.length) st = Math.min(st, 2);
  }
  if (HJ.s.done[s.k]) {
    if (won && HJ.s.way?.[s.k]) {
      delete HJ.s.way[s.k];
      if (s.reward) HJ.s.title = HL(s, 'reward');
    }
    const old = HJ.s.stars[s.k] || 0,
      de = HJ_DE();
    if (st > old) {
      HJ.s.stars[s.k] = st;
      HJ.s.xp += 20 * (st - old);
      hjSave();
      hjToast(
        (de ? 'Verbessert: ' : 'Improved: ') +
          '★'.repeat(st) +
          (de ? ' (vorher ' : ' (before ') +
          '★'.repeat(old) +
          ')',
        20 * (st - old),
      );
    } else {
      HJ.s.xp += 10;
      hjSave();
      hjToast(
        (de ? 'Diesmal ' : 'This time ') +
          (st ? '★'.repeat(st) : de ? 'kein Stern' : 'no star') +
          (de ? ' – dein Bestwert bleibt ' : ' – your best stays ') +
          '★'.repeat(old),
        10,
      );
    }
    return;
  }
  if (st > (HJ.s.stars[s.k] || 0)) HJ.s.stars[s.k] = st;
  const xp = won ? 100 + 20 * st : draw ? 60 : 30;
  if (need == 'play' || (need == 'win' && won) || need == 'face') {
    if (need == 'face' || s.k == 'dorf4') HJ.s.res[s.k] = won ? 'win' : draw ? 'draw' : 'loss';
    (HJ.s.stepHelp ||= {})[s.k] = (CO.used || 0) > 0;
    if (need == 'face' && (won || draw) && s.reward) HJ.s.title = HL(s, 'reward');
    hjDone(s, xp, won ? HJT('win', { n: nm }) : need == 'face' ? HJT('faced') : HJT('played'));
  } else {
    HJ.s.xp = (HJ.s.xp || 0) + xp;
    const way = wayCount(s, game, side);
    hjSave();
    hjToast(way ? T('way.open', { n: nm }) : draw ? HJT('drawm') : HJT('lost'), xp);
  }
}
function hjToast(t, b) {
  let el = $('hjtoast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'hjtoast';
    el.className = 'hjtoast';
    document.body.appendChild(el);
  }
  if (typeof b != 'string') {
    b = HJ.eloT && Date.now() - HJ.eloT.ts < 5000 ? HJ.eloT.s : '';
    HJ.eloT = null;
  }
  if (!el.classList.contains('on')) HJ.tq = [];
  HJ.tq = (HJ.tq || []).filter(x => x.t != t);
  HJ.tq.push({ t, b });
  if (HJ.tq.length > 3) HJ.tq.shift();
  el.innerHTML = `<span>${HJ.tq
    .map(
      x =>
        `${(() => {
          const L = icLead(x.t);
          return L.ic + (L.ic ? ' ' : '') + esc(L.t);
        })()}${x.b ? ` <b class="${x.b[0] == '−' ? 'neg' : ''}">${esc(x.b)}</b>` : ''}`,
    )
    .join(
      '<br>',
    )}</span>${view != 'held' ? `<button class="btn pri" id="hjtgo">${esc(HJT('toj'))}</button>` : ''}<button class="btn" id="hjtx" aria-label="${esc(HJT('close'))}">${icon('x')}</button>`;
  const off = () => {
    el.classList.remove('on');
    HJ.tq = [];
    clearTimeout(el.t);
  };
  el.classList.add('on');
  const g = $('hjtgo');
  if (g)
    g.onclick = () => {
      off();
      try {
        zenOff();
      } catch (e) {
        stErr(e);
      }
      goTab('held');
    };
  const x = $('hjtx');
  x.onclick = e => {
    e.stopPropagation();
    off();
  };
  x.addEventListener('pointerup', e => {
    e.stopPropagation();
    off();
  });
  el.onclick = e => {
    if (!e.target.closest('#hjtgo')) off();
  };
  if (!HJ.tdoc) {
    HJ.tdoc = 1;
    document.addEventListener(
      'pointerdown',
      e => {
        const t = $('hjtoast');
        if (t && t.classList.contains('on') && !t.contains(e.target)) {
          t.classList.remove('on');
          HJ.tq = [];
          clearTimeout(t.t);
        }
      },
      true,
    );
  }
  clearTimeout(el.t);
  el.t = setTimeout(off, 7000);
}
/* ---------- Elo: jede Partie gegen einen Gegner zählt, Sieg gibt Punkte, Niederlage kostet Punkte ---------- */
// Vor der ersten gewerteten Partie ist die Elo nur ein Startwert für die Gegnerwahl.
function hjEloShown() {
  return (HJ.s.eloN || 0) > 0 || HJ.s.eloH?.length > 0 || hjRating() ? HJ.s.elo || null : null;
}
function hjEloText() {
  return String(hjEloShown() ?? '–');
}
// Solange hier keine Partie gewertet ist, gilt die Wertung vom verbundenen Konto, auch wenn man es erst später verbindet.
function hjEloInit() {
  const s = HJ.s,
    r = hjRating();
  if (s.elo && (!r || s.eloN || s.eloH?.length || s.elo === Math.round(r))) return;
  s.elo = r ? Math.round(r) : 800;
  s.eloN = 0;
  s.eloH = [];
  s.eloBest = s.elo;
}
function hjEloRes() {
  let res = PG.over && PG.over.res;
  if (!res) {
    if (game.in_checkmate()) res = game.turn() == 'w' ? '0-1' : '1-0';
    else if (game.game_over()) res = '1/2-1/2';
  }
  return res;
}
function hjEloGame() {
  if (view != 'spiel' || mode != 'play' || !game || game.__elo) return null;
  const c = curChar();
  if (!c || !c.elo) return null;
  const res = hjEloRes();
  if (!res) return null;
  game.__elo = 1;
  hjEloInit();
  const won = res == (side == 'w' ? '1-0' : '0-1'),
    draw = res == '1/2-1/2',
    sc = won ? 1 : draw ? 0.5 : 0,
    R = HJ.s.elo,
    E = 1 / (1 + Math.pow(10, (c.elo - R) / 400)),
    K = (HJ.s.eloN || 0) < 20 ? 40 : 24;
  let d = Math.round(K * (sc - E));
  if (!d && sc != E) d = sc > E ? 1 : -1;
  HJ.s.elo = Math.max(100, R + d);
  HJ.s.eloN = (HJ.s.eloN || 0) + 1;
  HJ.s.eloBest = Math.max(HJ.s.eloBest || 0, HJ.s.elo);
  if (won && !CO.used && !HJ.s.duel && !EX.on)
    try {
      studyGame(game, side);
    } catch (e) {
      stErr(e);
    }
  let lesson = '';
  if (!CO.used && !HJ.s.duel && !EX.on)
    try {
      lesson = spLearningResult(game, side, spLearningGoal());
    } catch (e) {
      stErr(e);
    }
  trainingRecord();
  (HJ.s.eloH = HJ.s.eloH || []).push({ t: Date.now(), r: HJ.s.elo, d, o: c.id, s: sc });
  if (HJ.s.eloH.length > 60) HJ.s.eloH.splice(0, HJ.s.eloH.length - 60);
  try {
    hjGameAch(won, draw, c, R);
  } catch (x) {}
  const txt = (d >= 0 ? '+' : '−') + Math.abs(d) + ' Elo → ' + HJ.s.elo;
  HJ.eloT = { s: txt, ts: Date.now() };
  hjSave();
  return { d, won, draw, n: c.n, txt, lesson };
}
function hjGameEnd() {
  const dl = HJ.s.duel;
  let e = null;
  try {
    e = hjEloGame();
  } catch (x) {}
  try {
    hjEnd();
  } catch (x) {}
  if (e && !dl) {
    HJ.eloT = null;
    hjToast(
      HJT(e.won ? 'elowin' : e.draw ? 'elodraw' : 'eloloss', { n: e.n }),
      e.txt + (e.lesson ? ' · ' + e.lesson : ''),
    );
  }
}

/* ---------- Ansicht ---------- */
function hjImg(id, ico, g, cls) {
  return `<div class="hjimg ${cls || ''}" data-ui="background" style="--ui-background:linear-gradient(160deg,${g[0]},${g[1]})"><svg class="hjmt" viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 120 L0 80 L60 40 L110 75 L170 20 L240 85 L300 45 L360 80 L400 60 L400 120Z" fill="var(--art-grey0a38)"/><path d="M0 120 L0 100 L80 70 L150 95 L230 65 L320 100 L400 85 L400 120Z" fill="var(--art-grey0a51)"/></svg><span class="hjico">${ico}</span>${id ? `<img alt="" data-src="${hjPic(id)}">` : ''}</div>`;
}
function hjImgs(root) {
  root.querySelectorAll('img[data-src]').forEach(i => {
    i.onerror = () => {
      const p = i.parentNode;
      if (p.classList.contains('hjscn')) p.remove();
      else i.remove();
    };
    i.onload = () => i.parentNode.classList.add('pic');
    i.src = i.dataset.src;
    i.removeAttribute('data-src');
  });
}
function hjStars(n, max) {
  return (
    '<span class="hjst">' + '★'.repeat(n || 0) + '<i>' + '★'.repeat(Math.max(0, (max || 3) - (n || 0))) + '</i></span>'
  );
}
async function hjOpen() {
  hjArm();
  hjRender();
  const ins = (async () => {
    try {
      if (!TV.data && window.__SERVER && typeof api == 'function') {
        TV.data = await api('/api/insights');
        TV.sk = null;
      }
    } catch (e) {
      stErr(e);
    }
  })();
  await Promise.all([hjSync(), tvRatings().catch(() => {}), ins]);
  try {
    if (TV.data) TV.sk = tvSkills();
  } catch (e) {
    stErr(e);
  }
  mistLoad();
  try {
    wmEnsure();
  } catch (e) {
    stErr(e);
  }
  hjArm();
  if (view == 'held') hjRender();
}
function hjAgo(ts) {
  if (!ts) return '–';
  const d = Math.floor((Date.now() - ts) / HJ_DAY);
  return d <= 0 ? HJT('today') : d == 1 ? HJT('yday') : HJT('daysago', { n: d });
}
