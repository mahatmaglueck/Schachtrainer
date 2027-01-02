/* ================= Heldenreise ================= */
const HJ_IMG = (window.__NC && window.__NC.img) || 'img/hero/';
// Bilder nachgeladener Geschichten: Name → Adresse (34b-geschichtenpakete.js). Alle übrigen liegen der App bei.
const HJ_PICS = {};
const hjPic = n => HJ_PICS[n] || HJ_IMG + n + '.jpg';
// Für kleine Kacheln: die Vorschau, wenn es eine gibt (tools/vorschau.cjs)
const hjKlein = n => (!HJ_PICS[n] && BILD_KLEIN.includes(n) ? HJ_IMG + 'klein/' + n + '.jpg' : hjPic(n));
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
    tc: 'Bedenkzeit {t} – vom Mentor festgelegt.',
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
    tc: 'Time control {t} – set by your mentor.',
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
      await hjSend();
      if (hjSaveT === pending) hjSaveT = 0;
    }, 700);
    hjSaveT = pending;
  }
}
// ot-hero-offen merkt sich auch über ein Neuladen, dass hier noch etwas liegt, das der Server nicht kennt (32c-nachreichen.js).
async function hjSend() {
  const sent = JSON.stringify(HJ.s);
  ls.set('ot-hero-offen', '1');
  try {
    const r = await api('/api/hero', { method: 'PUT', body: JSON.stringify({ ...HJ.s, was: HJ.srv }) });
    // Vor hjTake: Das gleicht unter Umständen neu ab und soll dann nicht noch einmal schicken.
    ls.set('ot-hero-offen', '0');
    hjTake(r, sent);
  } catch (e) {
    if (nrNetz(e)) nrWarte();
    else ls.set('ot-hero-offen', '0');
    stErr(e);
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
  'wc',
  'zh',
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
      if (h.ixe || HJ.s.ixe) {
        h.ixe = HJ.s.ixe = ixVereint(HJ.s.ixe, h.ixe);
        ls.set('ot-hero', JSON.stringify(HJ.s));
      }
      // Heute Geschafftes von beiden Geräten
      if (h.tl || HJ.s.tl) {
        const l = tdFertig(),
          dort = h.tl?.d === hjToday() ? h.tl.l : [];
        h.tl = HJ.s.tl = { d: hjToday(), l: [...l, ...dort.filter(x => !l.some(y => y.i === x.i))] };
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
    const reset = h && (h.rst || 0) > (HJ.s.rst || 0);
    // Zurückgesetzt wird überall, sonst brächte dieses Gerät die alten Eröffnungen und Endspiele wieder mit.
    if (reset) {
      ls.set('ot-lm', '{}');
      ls.set('ot-endg', '{}');
      ls.set('ot-hero-offen', '0');
    }
    // Hier liegt noch Ungesendetes: erst abschicken, der Server führt beides zusammen.
    if (h && !hjSaveT && (h.rst || 0) === (HJ.s.rst || 0) && ls.get('ot-hero-offen', '0') === '1')
      return await hjSend();
    if (h && typeof h == 'object' && (reset || sx(h) > sx(HJ.s) || fresher)) {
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
/* Alle Geschichten stehen in inhalte/geschichten/, je Ordner eine. src/build.py macht daraus GESCHICHTEN (tools/inhalte.py). */
const hjKapitel = c => ({ ...c, g: c.g.map(x => ART[x]) });
const HCH = GESCHICHTEN.hauptgeschichte.map(hjKapitel);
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
  // Am Brett steht gleich darunter, was die Aufgabe gebracht hat (tzPaint in 40-heute.js).
  HJ.tz = D.n <= HJ_GOAL ? { n: D.n, wo: tzWo() } : null;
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
    const d = HJ.s.duel,
      n = 150 * (HJ.s.ngp || 0);
    if (d && d.bot == id) return n + (d.rev ? 100 : 0);
    // In einer neuen Reise zeigt schon die Auswahl die Stärke, mit der die Partie der Geschichte beginnt (spStep).
    return n && !(view === 'spiel' && mode === 'play' && !SPV.sel) && spStep(id) ? n : 0;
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
// Beginnt sofort mit der zuletzt gewählten Farbe. Eine Bedenkzeit gibt die Geschichte vor. Sie läuft erst mit dem ersten Zug.
function hjDuel(s, again) {
  const c = allOpp().find(x => x.id == s.task.bot) || CHARS.find(x => x.id == s.task.bot);
  if (!c) return;
  const prev = CK.tc,
    tc = s.task.tc || 'off';
  spGuard(() => {
    CK.tc = tc;
    HJ.s.duel = { k: s.k, bot: c.id, prevTc: prev, again: !!again };
    hjSave();
    hjUseMentor(s);
    SP.c = c.id;
    ls.set('ot-char', c.id);
    side = ngSeite(ngFarbe());
    if (view != 'spiel') setView('spiel');
    setMode('play', true);
    hjCoachStart();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (tc !== 'off') hjToast(hjUhr(s), '', true);
  });
}
const hjUhr = s => HJT('tc', { t: s.task.tc.replace('+', ' + ') });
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
// nur: eine Meldung, die nichts mit der Reise zu tun hat, bietet sie auch nicht an.
function hjToast(t, b, nur) {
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
  HJ.tq.push({ t, b, nur });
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
    )}</span>${view != 'held' && HJ.tq.some(x => !x.nur) ? `<button class="btn pri" id="hjtgo">${esc(HJT('toj'))}</button>` : ''}<button class="btn" id="hjtx" aria-label="${esc(HJT('close'))}">${icon('x')}</button>`;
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
function hjEloOwn() {
  return (HJ.s.eloN || 0) > 0 || HJ.s.eloH?.length > 0 ? HJ.s.elo || null : null;
}
/* Deine Elo ist der Mittelwert aller Quellen mit Wertung (Wunsch von René, 26.12.2026). Jede zählt gleich viel und bringt einen Wert mit:
   Schnellschach, sonst Blitz, sonst klassisch, ab zehn Partien. Eine neue Plattform kommt hier als Zeile dazu.
   Partien gegen Bots ändern nur HJ.s.elo, den Anteil des Schachtrainers. */
const ELO_QUELLEN = [
  ['Lichess', () => eloWert(typeof TV != 'undefined' && TV.rt?.li)],
  ['Chess.com', () => eloWert(typeof TV != 'undefined' && TV.rt?.cc)],
  ['Schachtrainer', hjEloOwn],
];
const eloWert = x => ['rapid', 'blitz', 'classical'].map(k => x?.[k]).find(w => w?.r && w.n >= 10)?.r || null;
const hjEloTeile = () => ELO_QUELLEN.map(([n, f]) => [n, f()]).filter(x => x[1]);
function hjEloShown() {
  const L = hjEloTeile();
  return L.length ? Math.round(L.reduce((s, x) => s + x[1], 0) / L.length) : null;
}
// Woraus der Mittelwert besteht. Bei einer einzigen Quelle gibt es nichts zu erklären.
function hjEloMix() {
  const L = hjEloTeile();
  return L.length > 1 ? T('pr.mix', { l: L.map(([n, r]) => n + ' ' + Math.round(r)).join(' · ') }) : '';
}
function hjEloText() {
  return String(hjEloOwn() ?? '–');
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
  const txt =
    (d >= 0 ? '+' : '−') + Math.abs(d) + (hjEloTeile().length > 1 ? ' Elo (Schachtrainer) → ' : ' Elo → ') + HJ.s.elo;
  HJ.eloT = { s: txt, ts: Date.now() };
  hjSave();
  return { d, won, draw, n: c.n, txt, lesson };
}
function hjGameEnd() {
  const dl = HJ.s.duel;
  let e = null;
  try {
    e = hjEloGame();
    if (e) zhMessen();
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
