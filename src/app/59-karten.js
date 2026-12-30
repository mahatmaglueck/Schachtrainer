/* FSRS-6, Standardgewichte. Tagesgenaue Wiederholung bei Zielabruf 90 %. */
function lpSchedule(old, grade, day) {
  const w = [
    0.212, 1.2931, 2.3065, 8.2956, 6.4133, 0.8334, 3.0194, 0.001, 1.8722, 0.1666, 0.796, 1.4835, 0.0614, 0.2629, 1.6483,
    0.6014, 1.8729, 0.5425, 0.0912, 0.0658, 0.1542,
  ];
  const clamp = x => Math.min(10, Math.max(1, x)),
    init = g => w[4] - Math.exp(w[5] * (g - 1)) + 1;
  let s = w[grade - 1],
    d = clamp(init(grade));
  if (old) {
    const S = old.s,
      D = old.d,
      t = Math.max(0, (Date.parse(day) - Date.parse(old.day)) / 86400000);
    const r = (1 + ((Math.pow(0.9, -1 / w[20]) - 1) * t) / S) ** -w[20];
    d = clamp(w[7] * init(4) + (1 - w[7]) * (D - (w[6] * (grade - 3) * (10 - D)) / 9));
    if (t === 0) s = S * Math.max(grade >= 3 ? 1 : 0, Math.exp(w[17] * (grade - 3 + w[18])) * S ** -w[19]);
    else if (grade === 1)
      s = Math.min(
        S / Math.exp(w[17] * w[18]),
        w[11] * D ** -w[12] * ((S + 1) ** w[13] - 1) * Math.exp(w[14] * (1 - r)),
      );
    else
      s =
        S *
        (1 +
          Math.exp(w[8]) *
            (11 - D) *
            S ** -w[9] *
            (Math.exp(w[10] * (1 - r)) - 1) *
            (grade === 2 ? w[15] : 1) *
            (grade === 4 ? w[16] : 1));
  }
  s = Math.min(36500, Math.max(0.001, s));
  return { s: +s.toFixed(6), d: +d.toFixed(6), day, next: studyAddDay(day, Math.max(1, Math.round(s))) };
}
// Glicko-2, eine neue Stellung pro Periode, konstante Aufgaben-RD 60.
function lpRating({ r = 1200, rd = 350, sigma = 0.06 } = {}, rating, result) {
  const scale = 173.7178,
    phi = rd / scale,
    g = 1 / Math.sqrt(1 + (3 * (60 / scale) ** 2) / Math.PI ** 2);
  const E = 1 / (1 + Math.exp((g * (rating - r)) / scale)),
    v = 1 / (g * g * E * (1 - E)),
    delta = v * g * (result - E);
  const a = Math.log(sigma * sigma),
    q = phi * phi + v;
  const f = x => (Math.exp(x) * (delta ** 2 - q - Math.exp(x))) / (2 * (q + Math.exp(x)) ** 2) - (x - a) / 0.25;
  let lo = a - 10,
    hi = a + 10;
  for (let i = 0; i < 40; i++) {
    const m = (lo + hi) / 2;
    if (f(m) > 0) lo = m;
    else hi = m;
  }
  sigma = Math.exp((lo + hi) / 4);
  const p = 1 / Math.sqrt(1 / (phi * phi + sigma * sigma) + 1 / v);
  return { r: r + scale * p * p * g * (result - E), rd: scale * p, sigma };
}
function lpStorageKey() {
  return typeof window !== 'undefined' && window.__NC?.uid ? 'ot-lp:' + window.__NC.uid : 'ot-lp';
}
function lpLoad() {
  try {
    const raw = ls.get(lpStorageKey(), null);
    const x = JSON.parse(raw ?? ls.get('ot-lp', 'null'));
    if (x?.v === 1 && x.cards && x.skills) {
      // Stand vor 1.86 ohne private Inhalte übernehmen.
      if (raw === null && lpStorageKey() !== 'ot-lp') {
        delete x.notes;
        delete x.personal;
        delete x.cursor;
      }
      // Ältere Serverstände enthalten statt {} manchmal [].
      for (const k of ['cards', 'skills', 'notes', 'strategy', 'lessons', 'rules', 'familiar'])
        if (Array.isArray(x[k])) x[k] = { ...x[k] };
      return x;
    }
  } catch (e) {
    stErr(e);
  }
  return {
    v: 1,
    minutes: 0,
    cards: {},
    skills: {},
    ...(typeof HJ !== 'undefined' && HJ.s?.rst ? { rst: HJ.s.rst } : {}),
  };
}
function lpStore(s) {
  s.at = Date.now();
  ls.set(lpStorageKey(), JSON.stringify(s));
  stPush('lp');
}
function lpReady(rec) {
  if (rec?.qualified) return true;
  const a = rec?.attempts || [];
  return (
    a.length === 5 &&
    a.filter(x => x.ok).length >= 4 &&
    new Set(a.map(x => x.day)).size >= 3 &&
    a.at(-1).time - a[0].time >= 172800000
  );
}
// Der Zugang bleibt, auch wenn zuletzt eine Auffrischung nötig wurde.
function lpRefresh(r) {
  const a = r?.recent || [];
  return a.length >= 2 && a.slice(-3).filter(x => !x).length >= 2;
}
function lpStatus(r) {
  if (lpRefresh(r)) return 'lp.refresh';
  if (lpReady(r)) return 'lp.solid';
  return r?.placed ? 'lp.provisional' : 'lp.practice';
}
function lpActive(id, row) {
  return ![1, 2, 3, 4, 5, 6, 15, 39, 45].includes(id) || !!row[4];
}
function lpPause(s) {
  const days = Object.values(s.cards)
    .map(x => x.day)
    .filter(Boolean)
    .sort();
  return days.length ? Math.floor((Date.parse(hjToday()) - Date.parse(days.at(-1))) / 86400000) : 0;
}
// Belegte Spielstärke aus Spielkonten oder ab fünf Partien, sonst das Ergebnis der Lernprobe. Was sie voraussetzt, ist kein neuer Stoff mehr.
// Zeigen eigene Fehler dort eine Lücke, kommt es trotzdem (focus in lpPlan).
function lpKnown(s, id) {
  return ST_LEARNING.skillKnown(
    LP_SKILLS[id - 1],
    (typeof strategyElo === 'function' ? strategyElo() : null) ?? s.probe?.level,
  );
}
function lpAvailable(s, id) {
  // Wer es in der Probe schon konnte, darf es üben, auch wenn eine Voraussetzung noch wackelt.
  if (s.skills[id]?.placed) return true;
  return LP_SKILLS[id - 1].requires.every(k => {
    const n = 1 + LP_SKILLS.findIndex(x => x.id === k);
    return lpKnown(s, n) || lpReady(s.skills[n]) || s.skills[n]?.placed || s.skills[n]?.reviewed;
  });
}
// Womit eine neue Fähigkeit anfängt: im Schnitt der schon gewerteten, sobald es drei sind. Davor zählt die belegte Spielstärke, dann die
// höchste in der Probe gelöste Stufe, ohne beides 1100. Vorher galten die 1100 für alle, und wer bei 600 stand, bekam fast nur Unlösbares.
function lpStart(s) {
  const rated = Object.values(s.skills)
    .map(x => x.rating?.r)
    .filter(Boolean);
  if (rated.length >= 3) return rated.reduce((a, r) => a + r, 0) / rated.length;
  const elo = (typeof strategyElo === 'function' ? strategyElo() : null) ?? s.probe?.level;
  return elo ?? (s.probe?.finished ? (s.probe.top ?? LP_PLACE[0][1]) : 1100);
}
// Neue Karten liegen etwas unter der eigenen Stärke, dann gelingen etwa zwei von drei. Was darüber liegt, wartet, solange es Leichteres gibt.
// Bis LP_EASY gilt eine Karte immer als passend, sonst stünde ganz unten nichts mehr zur Wahl.
const LP_AIM = 150,
  LP_EASY = 600;
// Mehr als LP_FAR darüber kommt nur als eine Streckaufgabe am Tag dran (reach), bis LP_MAX (für Anfänger kleiner) und nicht, wenn das Thema gerade wackelt. Sonst lieber ein sicheres Thema an neuen Stellungen vertiefen (deep) oder eine Karte,
// die mindestens LP_AGAIN Tage ruht, früher wiederholen (early). Vorher füllte Unlösbares den Plan, sobald das Passende verbraucht war.
const LP_FAR = 100,
  LP_MAX = r => (r < 1000 ? 250 : 350),
  LP_AGAIN = 3;
// Alles Passende eines Themas gesehen: Dann öffnen drei gelungene Wiederholungen den Weg zum nächsten, auch wenn Schwereres übrig ist.
const lpFits = (s, rec, level) => level <= Math.max(LP_EASY, rec?.rating?.r || lpStart(s)) + LP_FAR;
const lpSeen = (s, id) => LP_DECK[id].filter(row => s.cards[row[0]]).length;
// Sitzt ein Thema, genügt davon eine fällige Karte am Tag, die älteste zuerst. Sonst wiederholt man immer dieselben Stellungen,
// der Stapel wächst jeden Tag, und für neue bleibt keine Zeit. Wackelt es wieder (lpRefresh), kommen alle zurück.
function lpDueTrim(s, due) {
  const n = {};
  due.sort((a, b) => a.next.localeCompare(b.next));
  due.splice(
    0,
    due.length,
    ...due.filter(c => !lpReady(s.skills[c.id]) || lpRefresh(s.skills[c.id]) || (n[c.id] = (n[c.id] || 0) + 1) <= 1),
  );
}
function lpPlan(s, today, needs) {
  const available = Object.keys(LP_DECK)
    .map(Number)
    .filter(id => lpAvailable(s, id));
  // Zuweisungen enthalten nur lokale Karten-IDs, keine Namen oder fremden Spielstände.
  const priority = new Map();
  for (const a of s.assignments || []) {
    if (!/^(assigned|tournament):[^:]{1,128}$/.test(a.source) || a.until < today || a.from > today) continue;
    if (!priority.has(a.source) || a.loss > priority.get(a.source).loss) priority.set(a.source, a);
  }
  const assigned = [],
    due = [],
    focus = [],
    fresh = [],
    deep = [],
    early = [],
    reach = [],
    done = new Set(),
    counts = {},
    start = lpStart(s),
    soon = studyAddDay(today, -LP_AGAIN);
  const blocked = new Set(s.blocked || []);
  for (const x of Object.values(s.cards)) if (x.first === today) counts[x.id] = (counts[x.id] || 0) + 1;
  for (const id of available) {
    const skill = s.skills[id],
      history = skill?.recent || skill?.attempts?.map(x => x.ok) || [];
    const rate = history.length ? history.filter(Boolean).length / history.length : 0.7;
    const rating =
      (skill?.rating?.r || start) -
      LP_AIM +
      (rate < 0.6 ? -180 : rate > 0.85 ? 80 : 0) -
      (s.cause === 'rush' ? 120 : 0);
    for (const [i, [key, , , level]] of LP_DECK[id].entries()) {
      if (blocked.has(key) && !s.cards[key]) continue;
      const old = s.cards[key],
        // Themen mit Leiter (59b-zugtiefe.js): Karten der eigenen Stufe zuerst. Eine erarbeitete Stufe darf etwas schwerer sein.
        stufe = lpStufe(s, id),
        weit = stufe ? Math.abs(+LP_TIEFEN[id][i] - stufe) : 0,
        mehr = skill?.stufe && !weit ? 100 : 0,
        card = {
          id,
          i,
          key,
          diff: Math.abs(rating - level) + 150 * weit,
          over: level - Math.max(LP_EASY, rating + LP_AIM) - mehr,
          next: old?.next,
        };
      if (old?.day === today || (old && old.id !== id)) continue;
      // In der Probe allein gelöst und nach Spielstärke bekannt: keine Wiederholung nötig.
      if (old) {
        if (old.next <= today) {
          if (!(skill?.placed && !lpRefresh(skill) && lpKnown(s, id))) due.push(card);
        } else if (old.day <= soon) early.push(card);
        continue;
      }
      if (!lpActive(id, LP_DECK[id][i]) || (counts[id] || 0) >= 3) continue;
      const item = [...priority.values()].find(x => x.skill === LP_SKILLS[id - 1].id && (!x.key || x.key === key));
      if (item) {
        assigned.push({ ...card, source: item.source });
        priority.delete(item.source);
      } else if (card.over > LP_FAR) {
        if (card.over + mehr <= LP_MAX(start) && rate >= 0.4 && !lpReady(skill) && !lpKnown(s, id)) reach.push(card);
      } else if (
        lpRefresh(skill) ||
        needs.some(x => x.id === id) ||
        {
          miss: [8, 13],
          calc: [14, 43],
          rule: [10, 11, 12],
          rush: [7, 8, 9],
          plan: [30, 38, 45, 39],
          wert: [14],
          nach: [13, 42],
        }[s.cause]?.includes(id)
      )
        focus.push(card);
      else (!lpReady(skill) && !lpKnown(s, id) ? fresh : deep).push(card);
    }
  }
  lpDueTrim(s, due);
  // Eine fällige Karte bekommt nach Möglichkeit eine andere Stellung derselben Stufe.
  const vergeben = new Set(blocked);
  for (const c of due) {
    const j = lpAndere(s, c.id, c.key, vergeben);
    if (j < 0) continue;
    Object.assign(c, { statt: c.key, i: j, key: LP_DECK[c.id][j][0] });
    vergeben.add(c.key);
  }
  if (s.returning && due.length) due.sort((a, b) => a.diff - b.diff);
  const shown = c => (s.skills[c.id]?.placed ? 1 : 0);
  // Zuerst Passendes. Danach lieber etwas zu Schweres als Grundzüge, die die Probe schon gezeigt hat.
  const tier = c => (c.over > 0 ? 2 : !shown(c) ? 0 : c.id > 6 ? 1 : 3);
  for (const group of [focus, fresh])
    group.sort((a, b) => tier(a) - tier(b) || LP_SKILLS[a.id - 1].stage - LP_SKILLS[b.id - 1].stage || a.diff - b.diff);
  deep.sort((a, b) => (a.over > 0) - (b.over > 0) || a.diff - b.diff);
  reach.sort((a, b) => a.over - b.over);
  early.sort((a, b) => a.next.localeCompare(b.next));
  // Ein offenes Thema ohne passende neue Karte: seine alten zuerst, sie öffnen den Weg zur nächsten Streckaufgabe.
  const going = new Set([...focus, ...fresh].map(c => c.id)),
    stuck = [...due, ...early].filter(c => !lpReady(s.skills[c.id]) && !lpKnown(s, c.id) && !going.has(c.id));
  // Gezeigte Grundzüge brauchen noch ihren Nachweis: einer am Tag, der Rest erst, wenn sonst nichts Neues bleibt.
  const later = fresh.splice(fresh.findIndex(c => tier(c) > 1) >>> 0),
    basic = later.filter(c => tier(c) === 3);
  const selected = [],
    limit = Math.min(60, Math.max(1, Math.round((s.minutes * 60) / (s.seconds || 60))));
  const take = group => {
    const eligible = c => !done.has(c.key) && (c.next || (counts[c.id] || 0) < 3);
    const c = group.find(x => eligible(x) && x.id !== selected.at(-1)?.id) || group.find(eligible);
    if (c && !c.next) counts[c.id] = (counts[c.id] || 0) + 1;
    if (c) {
      selected.push({
        id: c.id,
        i: c.i,
        key: c.key,
        source: c.source,
        once: group,
        ...(c.statt && { statt: c.statt }),
      });
      done.add(c.key);
    }
  };
  for (let i = 0; i < limit; i++) {
    // Was weiterführt: Neues, sonst ein Nachweis, eine Streckaufgabe oder das offene Thema
    const once = g => (selected.some(c => c.once === g) ? [] : g),
      on = [assigned, fresh, once(basic), once(reach), stuck];
    for (const g of [...[[due], [focus], [due], on][i % 4], due, focus, ...on, deep, later, early]) {
      take(g);
      if (selected.length > i) break;
    }
    if (selected.length === i) break;
  }
  return selected.map(({ once, ...c }) => c);
}
function lpCause() {
  try {
    const cause = JSON.parse(ls.get('ot-lp-cause', 'null'));
    if (cause && Date.now() - cause.at < 7 * 86400000 && ['rush', 'miss', 'calc', 'rule'].includes(cause.k))
      return cause.k;
    // Sonst zählt, was die letzten Partien zeigen (58b-ursache.js).
    if (typeof uwThema === 'function') return uwThema();
  } catch (e) {
    stErr(e);
  }
  return '';
}
function lpTask() {
  const s = lpLoad();
  if (s.probe?.active) return lpProbeTask(s.probe);
  if (!s.minutes) return null;
  const cause = lpCause();
  s.cause = cause;
  s.blocked = tdEvents()
    .items.filter(e => e.kind === 'tac' && e.puzzle)
    .map(e => e.puzzle);
  s.returning = lpPause(s) >= 14;
  // Bei längeren Einheiten Zeit für die praktische Anwendung freihalten.
  // Fällige Fehler und der Schwerpunkt des Tages gehen neuen Karten vor.
  const game = tdGameDue() ? 10 : 0,
    free = s.minutes - game;
  const must = 2 * Math.min(3, studyAgainDue().length) + (tdLead()?.min || 0);
  const reserve = game + Math.min(free, Math.max(must, s.minutes >= 10 ? Math.floor(free * 0.4) : 0));
  const cards = s.minutes > reserve ? lpPlan({ ...s, minutes: s.minutes - reserve }, hjToday(), lpNeeds()) : [];
  const own = chainCur(),
    step = own && chainNext(own);
  if (['orig', 'cmp', 'rep', 'again'].includes(step)) {
    cards.unshift({ own: HJ.s.chain.cur, step, key: 'own:' + own.game + ':' + step });
    if (cards.length > Math.min(60, Math.max(1, Math.round(((s.minutes - reserve) * 60) / (s.seconds || 60)))))
      cards.pop();
  }
  return cards.length
    ? {
        id: 'lp',
        ic: 'tac',
        action: 'lp',
        cards,
        target: cards.length,
        min: Math.min(Math.max(1, s.minutes - reserve), Math.ceil((cards.length * (s.seconds || 60)) / 60)),
        solved: 0,
      }
    : null;
}
function lpLaunch(t) {
  const c = t.cards[t.solved];
  if (!c) return trainingHome().go();
  if (c.own) {
    if (HJ.s.chain?.cur === c.own && chainCur() && chainNext(chainCur()) === c.step) {
      chainRun(c.step);
      if (STUDY?.chain) STUDY.chain.lp = c.key;
    } else {
      tdEvent('lp', { key: c.key });
      trainingHome().go();
    }
    return;
  }
  const row = LP_DECK[c.id]?.find(r => r[0] === c.key);
  if (!row) return trainingHome().go();
  const [id, fen, moves, rating, kind, answers] = row;
  const state = lpLoad(),
    rec = state.skills[c.id];
  // Im Lernweg der Reise zählt nur, was man allein löst. Eine Karte mit verratenem Zielfeld könnte man dort nicht bestehen.
  const scaffold =
    !c.probe &&
    !lpFreeRound?.way &&
    lpRefresh(rec) &&
    !rec.scaffold &&
    (!state.cards[id] || state.cards[id].day !== hjToday());
  const directed = scaffold || (c.id <= 6 && !kind);
  const cause = c.cause || lpCause();
  const pace = !c.probe && !c.free && cause === 'rush' && t.cards.slice(0, t.solved).some(x => x.id === c.id) ? 30 : 0;
  TC.mt = null;
  tacLeer();
  soPlay({
    id,
    fen,
    moves,
    rating,
    lp: { ...c, directed, kind, answers, scaffold, cause, pace, number: t.solved + 1, total: t.target },
    review: 1,
    themes_de: [lpTitel(c)],
  });
}
function lpRecord(p, grade, outcome) {
  TC.ztSatz = '';
  if (p.lp.travel || p.lp.rule != null) return outcome;
  if (outcome !== 'shown' && !p.lp.probe && !p.lp.strategy) dzTat(t => t.kind === 'card' && +t.item === p.lp.id);
  if (p.lp.strategy) {
    const s = lpLoad(),
      day = hjToday(),
      c = p.lp.strategy,
      all = (s.strategy ||= {});
    all[c.archetype_id] = ST_LEARNING.strategyRecord(all[c.archetype_id], c, grade, day);
    if (outcome !== 'shown') {
      if (s.summary?.day !== day) s.summary = { day, n: 0, ok: 0 };
      s.summary.n++;
      if (grade === 3) s.summary.ok++;
    }
    lpStore(s);
    return outcome;
  }
  if (p.lp.capture || p.lp.privateCard) {
    const s = lpLoad(),
      day = hjToday(),
      history = (s.lessons ||= {}),
      old = history[p.id];
    if (old?.day === day && old.assisted && outcome === 'ok') outcome = 'help';
    const assisted = outcome !== 'ok';
    if (outcome !== 'shown') {
      if (s.summary?.day !== day) s.summary = { day, n: 0, ok: 0 };
      s.summary.n++;
      if (!assisted) s.summary.ok++;
    }
    history[p.id] = {
      ...lpSchedule(old, assisted ? 1 : 3, day),
      assisted,
      outcome,
      seen: (old?.seen || 0) + Number(outcome === 'shown'),
      help: (old?.help || 0) + Number(assisted && outcome !== 'shown'),
      clean: (old?.clean || 0) + Number(!assisted),
    };
    lpStore(s);
    return outcome;
  }
  // Eine Vorführung beendet keinen Planpunkt. Eine spätere eigene Lösung bleibt unterstützt.
  const s = lpLoad(),
    id = p.lp.id,
    day = hjToday(),
    time = Date.now(),
    old = s.cards[p.id];
  if (p.lp.free && old && old.id !== id) return outcome;
  const elapsed = (time - TC.t0) / 1000;
  if (!p.lp.free && !p.lp.probe && elapsed >= 3 && elapsed <= 300)
    s.seconds = 0.8 * (s.seconds || 60) + 0.2 * Math.min(180, Math.max(20, elapsed));
  const rec = (s.skills[id] ||= { attempts: [] });
  const shown = outcome === 'shown',
    replay = old?.shown === day || !!s.familiar?.[p.id];
  if (s.familiar?.[p.id]) delete s.familiar[p.id];
  if (p.lp.directed || replay) {
    grade = 1;
    if (!shown) outcome = 'help';
  }
  if (!p.lp.probe && old?.day !== day) {
    rec.recent = [...(rec.recent || []), grade === 3].slice(-5);
    rec.scaffold = !!p.lp.scaffold;
  }
  if (p.lp.probe) {
    rec.probe = true;
    if (!shown) {
      rec.placed = rec.placed || (grade === 3 && !old);
      if (rec.placed) for (const k of LP_INFER[id] || []) (s.skills[k] ||= { attempts: [] }).placed = true;
      if (s.probe?.cards[s.probe.solved]?.key === p.id) {
        s.probe.solved++;
        s.probe.miss = grade === 3 ? 0 : (s.probe.miss || 0) + 1;
        s.probe.right = (s.probe.right || 0) + (grade === 3);
        if (grade === 3) s.probe.top = [...LP_PLACE, ...LP_HARD][s.probe.solved - 1]?.[1] ?? s.probe.top;
        if (s.probe.miss > (s.probe.up ? 0 : 1)) s.probe.cards = s.probe.cards.slice(0, s.probe.solved);
        // Alles richtig: Die Probe geht weiter, bis es zum ersten Mal nicht klappt. So bekommt ein starker Spieler keinen Anfängerstoff.
        if (s.probe.right === s.probe.solved && s.probe.solved >= LP_PLACE.length) {
          s.probe.level = [...LP_PLACE, ...LP_HARD][s.probe.solved - 1][1];
          if (!s.probe.up) {
            s.probe.up = true;
            s.probe.cards = s.probe.cards.concat(lpPlacement(s, LP_HARD)?.cards || []);
          }
        }
        if (s.probe.solved >= s.probe.cards.length) {
          s.probe.active = false;
          s.probe.finished = day;
        }
      }
    }
  } else {
    rec.start ||= time;
    rec.last = outcome;
    // Bei älteren, ausgeschöpften Kartenbeständen nur den Zugang öffnen.
    // Wiederholungen sind kein Nachweis für neue Stellungen.
    if (
      old &&
      !p.lp.directed &&
      !rec.reviewed &&
      !lpReady(rec) &&
      LP_DECK[id].every(row => !lpActive(id, row) || s.cards[row[0]] || !lpFits(s, rec, row[3]))
    ) {
      if (grade !== 3) rec.reviews = [];
      else if (!rec.reviews?.some(x => x.day === day || (x.key === p.id && lpSeen(s, id) > rec.reviews.length))) {
        // Drei verschiedene Karten, soweit es sie gibt. Passt nur eine oder zwei, zählt dieselbe an einem anderen Tag noch einmal,
        // sonst bliebe das Thema mit allem, was darauf aufbaut, für immer gesperrt.
        (rec.reviews ||= []).push({ day, key: p.id });
        if (rec.reviews.length >= 3) rec.reviewed = day;
      }
    }
    if (!old && !p.lp.directed) {
      // Maximal zwei Belege je Kalendertag. Der erste Versuch bleibt erhalten.
      if (rec.attempts.filter(x => x.day === day).length < 2) {
        rec.attempts.push({ day, time, ok: grade === 3 });
        rec.attempts = rec.attempts.slice(-5);
        if (lpReady(rec)) rec.qualified ||= day;
      }
      if (id > 6 && id !== 10 && !p.lp.kind && !p.id.startsWith('drill-'))
        rec.rating = lpRating(rec.rating || { r: lpStart(s) }, p.rating, [0, 0, 0.5, 1][grade]);
    }
  }
  if (!p.lp.probe) TC.ztSatz = lpStufeNeu(s, id, p.id, outcome);
  // Kam die Karte für eine fällige (statt), übernimmt sie deren Termin. Die alte ruht ein Jahr.
  const vorher = old || s.cards[p.lp.statt],
    schedule = old?.day === day ? old : lpSchedule(vorher, grade, day);
  s.cards[p.id] = {
    ...schedule,
    id,
    first: vorher?.first || vorher?.day || day,
    ...(shown ? { shown: day } : {}),
  };
  if (!old && vorher) vorher.next = studyAddDay(day, 365);
  if (!shown && !p.lp.probe && (!p.lp.free || old?.day !== day || replay)) {
    if (s.summary?.day !== day) s.summary = { day, n: 0, ok: 0 };
    s.summary.n++;
    if (grade === 3) s.summary.ok++;
  }
  lpStore(s);
  if (p.lp.free) {
    if (!shown && s.summary?.n === 1) trainingRecord();
    return outcome;
  }
  if (!shown) {
    tdEvent('lp', { key: p.id, grade, outcome });
    if (tdEvents().items.filter(e => e.kind === 'lp' && hjDayOf(e.t) === day).length === 1) trainingRecord();
  }
  return outcome;
}
function lpProbeTask(probe) {
  return {
    id: 'lp',
    ic: 'tac',
    action: 'lp',
    cards: probe.cards,
    target: probe.cards.length,
    min: probe.cards.length,
    solved: probe.solved,
    probe: true,
  };
}
// Dieselbe Auswahl für Heute und Training. Aufgaben außerhalb der Zeit bleiben im gespeicherten Plan.
function lpBudget(tasks, first) {
  const s = lpLoad(),
    probe = tasks.find(t => t.probe);
  if (probe && !probe.done) return [probe];
  // Der allererste Tag endet nicht mit der Probe: Danach wartet das erste Kapitel, unabhängig von der Lernzeit.
  const story = first && probe && tasks.find(t => t.action === 'reise');
  if (story) return [probe, story];
  if (!s.minutes) return tasks;
  let left = s.minutes;
  // Ist eine Partie dran, bekommt sie ihre Zeit zuerst. Gespielt wird sie zuletzt.
  const play = tasks.find(t => (t.action === 'game' || t.action === 'reise') && t.due && t.min <= left);
  if (play) left -= play.min;
  // Die Zeit vergeben: zuerst fällige Fehler, dann der Schwerpunkt des Tages, Karten und der Rest. Gezeigt wird in der gewohnten Reihenfolge.
  const lead = tasks.some(t => t.focus) ? 'focus' : 'practice',
    rank = t => (t.action === 'probe' ? -1 : t.action === 'again' ? 0 : t[lead] ? 1 : t.action === 'lp' ? 2 : 3),
    taken = new Set([play]);
  for (const t of tasks.slice().sort((a, b) => rank(a) - rank(b)))
    if (t !== play && t.min > 0 && t.min <= left) {
      taken.add(t);
      left -= t.min;
    }
  const result = tasks
    .filter(t => taken.has(t))
    .sort(
      (a, b) =>
        Number(b.action === 'again') - Number(a.action === 'again') ||
        Number(b.action === 'lp') - Number(a.action === 'lp'),
    );
  return result.length ? result : tasks.filter(t => t.done);
}
// Die Karten eines Themas, in der Reihenfolge, in der sie drankommen. fit: Aufgaben nahe der belegten Spielstärke statt der leichtesten zuerst
function lpFreeRows(id, fit) {
  const s = lpLoad(),
    day = hjToday();
  const excluded = new Set(
    [
      ...(s.probe?.finished ? [] : s.probe?.cards || []),
      ...(tdPlan().P.tasks.find(t => t.action === 'lp')?.cards || []),
    ].map(c => c.key),
  );
  const pool = LP_DECK[id].filter(r => lpActive(id, r) && !excluded.has(r[0]));
  const rows = pool.filter(r => !s.cards[r[0]] || s.cards[r[0]].id === id);
  // Ein bereits in einem anderen Thema belegtes Motiv nur frei wiederholen.
  if (!rows.length) rows.push(...pool);
  const priority = r =>
    s.cards[r[0]]?.day === day ? 3 : s.familiar?.[r[0]] ? 2 : s.cards[r[0]]?.next <= day ? 0 : s.cards[r[0]] ? 2 : 1;
  const elo = fit && ((typeof strategyElo === 'function' ? strategyElo() : null) ?? s.probe?.level),
    far = r => (elo ? Math.abs(r[3] - elo) : r[3]);
  // In Themen mit Leiter zählt zuerst die eigene Stufe, danach was neu oder fällig ist.
  const stufe = lpStufe(s, id),
    weit = r => (stufe ? Math.abs(lpTiefe(id, r[0]) - stufe) : 0);
  return rows.sort((a, b) => weit(a) - weit(b) || priority(a) - priority(b) || far(a) - far(b));
}
function lpFree(id, fit) {
  const cards = lpFreeRows(id, fit)
    .slice(0, tdMethod().id === 'erna' ? 1 : 3)
    .map(r => ({ id, key: r[0], free: true }));
  if (!cards.length) {
    const task = tdPlan().tasks.find(t => t.action === 'lp' && !t.done);
    return task ? trainingLaunch(task) : goTab('train');
  }
  lpFreeRound = { cards, target: cards.length, solved: 0 };
  trainingLaunch({ action: 'lp', go: () => lpLaunch(lpFreeRound) });
}
let lpFreeRound = null;
// Fällige Lernkarten, am längsten Überfälliges zuerst. Karten, die es nicht mehr gibt, zählen nicht.
function lpFaellig() {
  const s = lpLoad(),
    heute = hjToday();
  return Object.entries(s.cards)
    .filter(([k, c]) => c.next <= heute && LP_DECK[c.id]?.some(r => r[0] === k && lpActive(c.id, r)))
    .sort((a, b) => a[1].next.localeCompare(b[1].next))
    .map(([key, c]) => ({ id: c.id, key, free: true }));
}
function lpFaelligGo(cards) {
  lpFreeRound = { cards: cards.slice(0, 10), target: Math.min(10, cards.length), solved: 0 };
  trainingLaunch({ action: 'lp', go: () => lpLaunch(lpFreeRound) });
}
// Was ein Thema bedeutet, in ein bis zwei Sätzen. Für die Taktikmotive gilt derselbe Satz wie nach der Lösung (motif.*).
function lpMeaning(id) {
  const k = LP_SKILLS[id - 1],
    m = !k.id.startsWith('pin.') && TAC_CARD[k.label];
  return T(m ? 'motif.' + m : 'lern.' + k.id);
}
// Erst erklären, dann üben: Der Satz steht über der Aufgabe, bis eine Karte des Themas allein gelungen ist.
// Gelingen die letzten fünf neuen Karten nicht, kommt er wieder.
function lpNew(id) {
  const r = lpLoad().skills[id];
  return !r?.placed && !lpReady(r) && ![...(r?.attempts || []).map(x => x.ok), ...(r?.recent || [])].some(Boolean);
}
function lpIntroduction(id) {
  const rule = {
    7: 1,
    8: 2,
    9: 11,
    10: 7,
    13: 1,
    14: 12,
    15: 8,
    19: 15,
    21: 15,
    22: 9,
    23: 21,
    24: 10,
    30: 17,
    32: 20,
    38: 15,
    39: 3,
    40: 20,
    43: 11,
    45: 2,
    46: 18,
    48: 18,
  }[id];
  return rule == null ? '' : T('lp.rule' + rule) + ' · ' + T('lp.limit' + rule);
}
function lpSetBudget(n, plan) {
  if (![0, 5, 10, 12, 20].includes(n)) return;
  const P = plan || tdPlan().P,
    s = lpLoad();
  const prev = P.tasks.find(t => t.action === 'lp');
  if (!s.probe && prev?.cards[0]?.probe)
    s.probe = { cards: prev.cards, solved: prev.solved, finished: prev.done ? hjToday() : null };
  if (n === 12) {
    if (!s.probe || s.probe.finished) {
      const t = lpPlacement(s);
      if (!t) return;
      s.probe = { cards: t.cards, solved: 0 };
    }
    s.probe.active = true;
  } else {
    if (s.probe) s.probe.active = false;
    s.minutes = n;
  }
  lpStore(s);
  // Neulinge zeigen zuerst, was sie können. Die Karten richten sich danach.
  const first = lpFirst();
  P.tasks = P.tasks.filter(t => t.action !== 'lp' && (first || t.action !== 'probe'));
  if (prev && !prev.cards[0]?.probe) P.lpSaved = prev;
  let task = first ? null : lpTask();
  if (n !== 12 && n && P.lpSaved) {
    const old = P.lpSaved,
      prefix = old.cards.slice(0, old.solved);
    const queue = (task?.cards || [])
      .filter(c => !prefix.some(x => x.key === c.key))
      .slice(0, Math.max(0, Math.round((n * 60) / (s.seconds || 60)) - prefix.length));
    if (prefix.length || queue.length)
      task = {
        ...old,
        cards: prefix.concat(queue),
        target: prefix.length + queue.length,
        done: !queue.length,
        min: Math.min(n, Math.ceil(((prefix.length + queue.length) * (s.seconds || 60)) / 60)),
      };
  }
  if (task) P.tasks.unshift(task);
  if (!n) {
    for (const t of tdCands()) if (P.tasks.length < 3 && !P.tasks.some(x => x.id === t.id)) P.tasks.push(t);
  }
  if (plan) return;
  ls.set('ot-today', JSON.stringify(P));
  tdRender();
}
/* Kurze Probe, von leicht nach schwer: Springerzug, hängende Figur, Matt in 1, Schach, Springergabel, Matt in 2. Die zweite Zahl ist
   die Schwierigkeit: Es kommt die unbekannte Karte, die ihr am nächsten liegt, mit höchstens zwei eigenen Zügen. Wer den Springer sicher zieht,
   kann vorläufig auch die übrigen Figuren, wer die Gabel findet, auch die Umwandlung. Neues kommt vor dem, was die Probe schon zeigte. */
const LP_PLACE = [
    [3, 500],
    [8, 500],
    [9, 600],
    [7, 800],
    [16, 900],
    [20, 1000],
  ],
  LP_HARD = [
    [26, 1200],
    [27, 1400],
    [33, 1600],
    [34, 1800],
  ],
  LP_INFER = { 3: [1, 2, 4, 5, 6], 16: [12] };
// Gespeicherte Partien verraten alte Bekannte. Nach „Fortschritt zurücksetzen“ (HJ.s.rst) bleiben sie liegen, zählen dafür aber nicht mehr.
const lpFirst = () => {
  const s = lpLoad();
  return (
    !s.probe &&
    !Object.keys(s.cards).length &&
    !tdEvents().items.length &&
    (!!HJ.s?.rst || !TV.data?.games?.length) &&
    !!lpPlacement(s)
  );
};
function lpProbeGo() {
  lpSetBudget(12);
  const task = tdPlan().tasks.find(t => t.probe && !t.done);
  if (task) trainingLaunch(task);
}
function lpPlacement(s, list = LP_PLACE) {
  const cards = [],
    seen = new Set([...Object.keys(s.cards), ...Object.keys(s.familiar || {}), ...tdEvents().items.map(e => e.puzzle)]);
  for (const [id, level] of list) {
    let i = -1;
    LP_DECK[id].forEach((x, k) => {
      if (
        lpActive(id, x) &&
        !seen.has(x[0]) &&
        x[2].split(' ').length < 5 &&
        (i < 0 || Math.abs(x[3] - level) < Math.abs(LP_DECK[id][i][3] - level))
      )
        i = k;
    });
    if (i < 0) return null;
    const key = LP_DECK[id][i][0];
    seen.add(key);
    cards.push({ id, i, key, probe: true });
  }
  return { id: 'lp', ic: 'tac', action: 'lp', cards, target: cards.length, min: cards.length, solved: 0 };
}
// Unbewertete Brettbeispiele. Jede Zeile enthält Vorgeschichte, Musterzug und weitere
// gleichwertige Antworten auf die Frage lp.ask. Die Erklärung lp.why gilt für alle davon.
const LP_RULES = [
  ['d4 d5', 'Nf3', 'Nc3 Nd2 Bf4 Bg5 Bd2 Be3'],
  ['e4 e5 Nf3', 'Nc6', 'Nf6 d6 d5 Qe7 Qf6'],
  ['e4 e5 Qh5 a6', 'Qxe5+'],
  ['d4 d5', 'c4', 'e4'],
  ['e4 e5 Nf3 Nc6', 'Bc4', 'Bb5 Be2 Nc3'],
  ['e4 e5 Nf3 Nc6', 'Nc3', 'Bc4 Bb5 Be2'],
  ['e4 d5 exd5 Qxd5 Nc3', 'Qa5', 'Qd6 Qd8'],
  ['e4 e5 Nf3 Nc6 Bc4 Bc5', 'O-O'],
  ['e4 c5', 'Nf3', 'Nc3'],
  ['h6', 'Ke2', 'Kd2 Kf2', '7k/7p/8/8/8/8/P7/4K3 b - - 0 1'],
  ['a6', 'Re8#', '', '7k/p7/6K1/8/8/8/8/4R3 b - - 0 1'],
  ['e4 e5 Bc4 Nc6 Qh5 Nf6', 'Qxf7#'],
  ['e4 d5 exd5', 'Qxd5'],
  ['e4 e5', 'Nf3', 'Nc3 Ne2'],
  ['e4 c5', 'Nc3', 'Nf3 Ne2 Na3 Nh3 Bc4 Bb5 Be2'],
  ['e4 e5 Nf3 Nc6 Bc4 Bc5 O-O d6', 'Nc3', 'Na3 Re1 Qe2 Qe1'],
  ['e4 e5 Nf3 Nc6 Bc4 Bc5 O-O d6 d3 Nf6 Nc3 O-O Be3 Bb6', 'Qd2', 'Qe2'],
  ['h6', 'Re1', 'Rc1 Rd1 Rf1', '7k/pp4pp/8/8/8/8/PP4PP/R5K1 b - - 0 1'],
  ['h6', 'Rxd8+', '', '3rk3/pp4pp/8/8/8/2N5/PP4PP/3R2K1 b - - 0 1'],
  ['e4 e5', 'Nf3'],
  ['Kg5', 'b8=Q', 'b8=R', '8/1P6/6k1/8/8/8/6K1/8 b - - 0 1'],
  ['b4', 'Ke2', 'Ke1 Ke3', '7k/8/8/1p6/8/8/5K2/8 b - - 0 1'],
];
function lpRuleTask(i) {
  const [line, best, more, start] = LP_RULES[i],
    g = start ? new Chess(start) : new Chess();
  const uci = san => {
    const m = g.move(san);
    return m.from + m.to + (m.promotion || '');
  };
  const history = line.split(' ');
  for (const san of history.slice(0, -1)) g.move(san);
  const fen = g.fen(),
    pre = uci(history.at(-1));
  const answers = [best, ...(more ? more.split(' ') : [])].map(san => {
    const u = uci(san);
    g.undo();
    return u;
  });
  return { fen, moves: pre + ' ' + answers[0], answers };
}
/* Zu jedem Grundsatz gibt es viele Stellungen: die aus LP_RULES als Beispiel, dazu die gesammelten aus data/grundsaetze.json.
   Zeile: [Kennung, Stellung, Zug des Gegners und bester Zug, alle guten Antworten]. Die Kennung beginnt mit der Art:
   o Eröffnung, m Mittelspiel, e Endspiel, x Ausnahme (hier gilt der Grundsatz nicht). Klare Stellungen stehen vorn. */
const LP_GS = {};
// Ein Grundsatz sitzt nach drei verschiedenen Stellungen, die allein gelungen sind. Ältere Spielstände behalten, was sie hatten.
const lpRuleFest = r => !!r && (r.fest || (!r.ok && !!r.next));
function lpRulePick(i) {
  const r = lpLoad().rules?.[i] || {},
    last = r.last || [],
    ok = r.ok || [],
    // Wer heute eine Eröffnung geübt hat, bekommt hier keine Eröffnungsstellung.
    ohne = tdEvents().items.some(e => e.kind === 'opening' && hjDayOf(e.t) === hjToday());
  let pool = (LP_GS[i] || []).filter(x => !(ohne && /^x?o/.test(x[0])) && !(x[0][0] === 'x' && ok.length < 3));
  // Für Stärkere kommen die schweren Stellungen und die Ausnahmen zuerst.
  if (strategyElo() >= 1400) pool = pool.reverse();
  const frei = pool.filter(x => !last.includes(x[0]));
  return (
    frei.find(x => !ok.includes(x[0])) || frei[0] || pool.sort((a, b) => last.indexOf(a[0]) - last.indexOf(b[0]))[0]
  );
}
// Das Feld, um das es in der Frage geht: der Randbauer, der gegnerische Freibauer oder der letzte Schlag
function lpRuleSq(p) {
  const g = new Chess(p.fen);
  mvUci(g, p.moves.split(' ')[0]);
  const c = g.turn();
  if (p.lp.rule === 19) return c === 'w' ? 'h2' : 'h7';
  if (p.lp.rule === 21) return grPassed(g, c === 'w' ? 'b' : 'w')[0];
  return p.moves.slice(2, 4);
}
// Beispiel, Ausnahme und Merksatz sagt jeder Trainer auf seine Art (lk.<k>.<id>). i ist der Grundsatz, dessen Einschränkung dazugehört.
function lpEigen(k, i) {
  const v = i == null ? {} : { t: T('lp.limit' + i) },
    key = 'lk.' + k + '.' + coach().id,
    alt = T('lp.' + k, v);
  return T(key) === key ? alt : vlAlt(T(key, v), alt, lehrSie);
}
// Frage und Erklärung: Das Beispiel hat eigene Sätze zu seiner Stellung, die anderen teilen sich einen je Grundsatz.
function lpRuleText(p, art) {
  const { rule: i, row } = p.lp;
  if (row?.[0] === 'x') return art === 'g' ? lpEigen('aus', i) : lpEigen('ausw');
  const k = 'lp.' + art + i;
  return row && T(k) !== k ? T(k, { s: lpRuleSq(p) }) : T((art === 'g' ? 'lp.ask' : 'lp.why') + i);
}
// Nächster Termin: Bis drei Stellungen allein gelungen sind, kommt der Grundsatz spätestens nach zwei Tagen wieder.
function lpRuleNext(old, row, allein) {
  const ok = [...new Set([...(old?.ok || []), ...(allein ? [row || 'a'] : [])])].slice(-12),
    r = {
      ...lpSchedule(old?.s ? old : undefined, allein ? 3 : 1, hjToday()),
      last: old?.last || [],
      ok,
      fest: lpRuleFest(old) || ok.length >= 3,
    },
    bald = hjToday(-2);
  if (!r.fest && r.next > bald) r.next = bald;
  return r;
}
// Das Beispiel vor der ersten Aufgabe: Der Trainer stellt die Frage, zieht selbst und erklärt den Zug.
function lpDemo(serial) {
  const p = TC.p,
    i = p.lp.rule;
  TC.busy = true;
  TC.msg = esc(lpEigen('bsp') + ' ' + lpRuleText(p, 'g'));
  TC.askBy = coach().id;
  draw();
  setTimeout(() => {
    if (mode !== 'tactic' || TC.request !== serial || TC.p !== p) return;
    mvUci(TC.g, TC.sol[1]);
    TC.step = 2;
    TC.busy = false;
    TC.done = TC.hinted = true;
    TC.state = 'solved';
    TC.lpOutcome = 'seen';
    tacVInit();
    TC.msg = esc(lpRuleText(p, 'w')) + '<br>' + esc(lpEigen('mind', i));
    lpRuleNote(i, r => (r.demo = hjToday()));
    draw();
  }, 2600);
}
function lpRuleNote(i, neu) {
  const s = lpLoad(),
    r = ((s.rules ||= {})[i] ||= {});
  neu(r);
  lpStore(s);
}
function lpExample(i, pace = false) {
  // Vor der ersten eigenen Aufgabe zeigt der Trainer den Grundsatz an einem Beispiel.
  const demo = !pace && !lpLoad().rules?.[i],
    row = !pace && !demo && lpRulePick(i);
  let fen, moves, answers;
  if (pace) {
    const pool = LP_DECK[pace];
    [, fen, moves] = pool[Math.floor(Math.random() * pool.length)];
  } else if (row) [, fen, moves, answers] = row;
  else ({ fen, moves, answers } = lpRuleTask(i));
  if (row) lpRuleNote(i, r => (r.last = [...(r.last || []).filter(k => k !== row[0]), row[0]].slice(-12)));
  TC.mt = null;
  tacLeer();
  soPlay({
    id: 'example-' + i + (row ? '-' + row[0] : ''),
    fen,
    moves,
    lp: {
      rule: i,
      id: pace || 9,
      pace: pace === 9 ? 10 : pace ? 30 : 0,
      answers,
      number: 1,
      total: 1,
      ...(row && { row: row[0] }),
      ...(demo && { demo }),
    },
    review: 1,
    themes_de: [T('lp.rule' + i)],
  });
}
// Der Entwicklungszug allein genügt im zweiten Kurs nicht. Beide vom
// Springer kontrollierten Zentrumsfelder müssen erkannt werden.
function lpCentre(to) {
  const fields = ['d4', 'e4', 'd5', 'e5'];
  const right = fields.filter(t => Math.abs((t.charCodeAt(0) - to.charCodeAt(0)) * (t[1] - to[1])) === 2);
  const choices = [
    ['d4', 'e5'],
    ['e4', 'd5'],
    ['d4', 'e4'],
    ['d5', 'e5'],
  ];
  const p = TC.p;
  let answered = false;
  TC.busy = true;
  draw();
  const box = bdPanel(
    'lpCentre',
    esc(T('skill.opening.plan')),
    '<p>' +
      esc(T('learn.tip.reach', { sq: to })) +
      '</p><div class="lpTimes">' +
      choices
        .map(
          pair =>
            '<button type="button" class="btn" data-pair="' + pair.join('') + '">' + pair.join(' · ') + '</button>',
        )
        .join('') +
      '</div><p role="status"></p>',
    quiet => {
      if (TC.p !== p) return;
      TC.busy = false;
      // Weg vom Brett, ohne zu antworten: Die Karte beginnt beim nächsten Mal von vorn.
      if (quiet) {
        TC.state = 'idle';
        return;
      }
      if (!answered) TC.hinted = true;
      tacDone(true);
    },
  );
  for (const b of box.querySelectorAll('[data-pair]'))
    b.onclick = () => {
      if (b.dataset.pair !== right.join('')) {
        TC.help = true;
        box.querySelector('[role=status]').textContent = T('skill.retry') + ' · ' + T('lp.rule3');
        bdShow();
        return;
      }
      answered = true;
      box.__close();
    };
}
