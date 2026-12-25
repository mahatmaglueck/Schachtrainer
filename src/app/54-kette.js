/* Vom Partiefehler zur nächsten Anwendung (1.70.0).
   Eine belegte eigene Fehlentscheidung wird mit vier Schritten verbunden:
   Originalstellung, passende Vergleichsstellung, spätere Wiederholung und eine nachweisbare Gelegenheit in einer weiteren Partie.
   Quelle sind dieselben Partien wie beim Tagesplan (ST_LEARNING.gameSample/tacticFocus, gleicher Rücksetzpunkt).
   Gespeichert wird nur in HJ.s.chain; bestehende Felder werden nicht umgedeutet.
   Ohne Analyse (kein summary.mot/summary.occ) gibt es keine Fortschrittsaussage. */
const CHAIN_THEME = { hang: 'save', mate: 'mate', mated: 'defend' };
const CHAIN_CMP = { hang: 'o-save', mate: 'o-mate', mated: 'o-defend' };
const CHAIN = { busy: false };
// Gleiche Stellung, gleicher gegnerischer Zug, gleicher eigener Zug: dieselbe Fehlentscheidung, auch nach erneutem Import.
function chainSig(x) {
  return x.fen.split(' ').slice(0, 4).join(' ') + '|' + x.pre + '|' + x.mine;
}
// Originalzug und Alternative müssen sich legal nachspielen lassen, und die eigene Farbe muss am Zug sein.
function chainCheck(x, color) {
  if (!x || !CHAIN_THEME[x.t] || !['w', 'b'].includes(color) || typeof x.fen !== 'string') return null;
  const g = new Chess();
  if (!g.validate_fen(x.fen).valid || !g.load(x.fen)) return null;
  if (!/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(x.pre || '') || !mvUci(g, x.pre) || g.turn() !== color) return null;
  if (!x.best || !x.mine || x.best === x.mine) return null;
  const a = new Chess(g.fen()),
    b = new Chess(g.fen());
  if (!mvUci(a, x.best) || !mvUci(b, x.mine)) return null;
  return g;
}
// Stellung mit dem Gegner am Zug („was droht?“). Im Schach gibt es keine Drohung zu prüfen.
function chainNull(g) {
  if (g.in_check()) return null;
  const f = g.fen().split(' ');
  f[1] = f[1] === 'w' ? 'b' : 'w';
  f[3] = '-';
  const n = new Chess();
  return n.load(f.join(' ')) ? n : null;
}
/* Regelprüfung je eigenem Zug, ohne Engine-Tiefe. Ergebnis je Fehlerart: true = genutzt, false = verpasst.
   mate: Matt in einem Zug war möglich. mated: Gegner drohte Matt in einem Zug. hang: eine Figur stand mit Materialverlust ungeschützt. */
function chainOcc(fen, u) {
  const out = {},
    g = new Chess();
  if (!g.load(fen)) return out;
  const a = new Chess(fen),
    m = mvUci(a, u);
  if (!m) return out;
  const mate = a.in_checkmate();
  if (openMate(g)) out.mate = mate;
  const n = chainNull(g);
  if (n) {
    const danger = !!openMate(n),
      hanging = openWorst(n).loss >= 2;
    // Eine gerettete Figur ist kein Erfolg, wenn die Antwort sofort mattsetzt.
    const safe = mate || !(danger || hanging) || !openMate(a);
    if (danger) out.mated = safe;
    if (hanging) out.hang = mate || (safe && (m.captured ? OPEN_VAL[m.captured] : 0) - openWorst(a).loss >= 0);
  }
  return out;
}
// Für srvMotifs: zählt Gelegenheiten und genutzte Gelegenheiten je Fehlerart über die eigenen, sicher bewerteten Züge.
function chainCount(moves) {
  const occ = { hang: [0, 0], mate: [0, 0], mated: [0, 0] };
  for (const [fen, u] of moves) {
    const o = chainOcc(fen, u);
    for (const k of Object.keys(o)) {
      occ[k][0]++;
      if (o[k]) occ[k][1]++;
    }
  }
  return occ;
}
// Dieselbe Auswahl wie der Tagesplan: letzte analysierte Partien seit dem Rücksetzpunkt, Fehlerart aus tacticFocus.
function chainPick(now = Date.now(), blocked = new Set()) {
  const games = TV.data?.games || [],
    reset = HJ.s.rst || 0;
  const sample = ST_LEARNING.gameSample(games, now, reset);
  if (!sample.length) return null;
  let motif = null;
  try {
    const r = ST_LEARNING.tacticFocus(tdEvents().items, now, games, tvPuzzleRating(), reset);
    if (CHAIN_THEME[r?.motif] && !blocked.has(r.motif)) motif = r.motif;
  } catch (e) {
    stErr(e);
  }
  if (!motif) {
    const sum = k => sample.reduce((n, g) => n + (g.summary.mot[k] > 0 ? 1 : 0), 0);
    motif =
      Object.keys(CHAIN_THEME)
        .filter(k => !blocked.has(k) && sum(k) > 0)
        .sort((a, b) => sum(b) - sum(a))[0] || null;
  }
  if (!motif) return null;
  return { motif, games: sample.filter(g => g.summary.mot[motif] > 0) };
}
function chainLog() {
  return (HJ.s.chain ||= { items: {} });
}
function chainCur() {
  const log = HJ.s.chain;
  return (log?.cur && log.items?.[log.cur]) || null;
}
function chainMake(x, g) {
  return {
    t: x.t,
    fen: x.fen,
    pre: x.pre,
    best: x.best,
    mine: x.mine,
    color: g.my_color,
    game: g.id,
    at: g.played_at,
    day: hjToday(),
  };
}
// Nur die zuletzt aktive Kette und explizit geparkte Stellungen einplanen.
// Frühere, bereits archivierte Einträge bleiben unangetastet.
function chainQueue(log) {
  return [...new Set([log.cur, ...(log.waiting || [])])].filter(sig => sig && log.items[sig]);
}
function chainSelect(log, sig) {
  const waiting = chainQueue(log).filter(k => k !== sig && chainNext(log.items[k]) !== 'done');
  log.cur = sig;
  if (waiting.length) log.waiting = waiting;
  else delete log.waiting;
}
function chainSchedule(log) {
  const keys = chainQueue(log);
  if (!keys.length) return;
  // Angefangenen Vergleich beenden, dann fällige Wiederholungen vor neuen Aufgaben.
  const rank = { cmp: 0, rep: 1, again: 2, orig: 3, game: 4, wait: 5, done: 6 };
  const priority = k => {
    const item = log.items[k],
      step = chainNext(item);
    return step === 'game' && chainFresh(item) ? 3.5 : rank[step];
  };
  keys.sort(
    (a, b) =>
      priority(a) - priority(b) || String(log.items[a].rep?.due || '').localeCompare(log.items[b].rep?.due || ''),
  );
  chainSelect(log, keys[0]);
}
async function chainSync() {
  if (!window.__SERVER || !TV.data || CHAIN.busy || !HJ.s) return false;
  const log = chainLog(),
    before = JSON.stringify(log),
    data = TV.data;
  chainApply(log);
  chainSchedule(log);
  const moved = JSON.stringify(log) !== before;
  if (moved) hjSave();
  const cur = chainCur();
  if (cur && !['wait', 'game', 'done'].includes(chainNext(cur))) return moved;
  const blocked = new Set(
    chainQueue(log)
      .map(k => log.items[k])
      .filter(i => chainNext(i) !== 'done')
      .map(i => i.t),
  );
  const used = new Set(Object.values(log.items).map(i => i.game));
  CHAIN.busy = true;
  try {
    for (let pick; (pick = chainPick(Date.now(), blocked));) {
      blocked.add(pick.motif);
      const games = new Map(pick.games.filter(g => !used.has(g.id)).map(g => [g.id, g]));
      if (!games.size) continue;
      let list;
      try {
        list = await api('/api/mistakes?type=' + pick.motif + '&limit=60');
      } catch (e) {
        continue;
      }
      if (
        HJ.s?.chain !== log ||
        TV.data !== data ||
        chainCur() !== cur ||
        (view === 'study' && STUDY?.kind === 'chain' && !STUDY.done)
      )
        return moved;
      if (!Array.isArray(list)) continue;
      const cand = list
        .filter(x => x && games.has(x.game) && x.t === pick.motif)
        .sort((a, b) => games.get(b.game).played_at - games.get(a.game).played_at || (b.loss || 0) - (a.loss || 0));
      for (const x of cand) {
        const g = games.get(x.game);
        if (!chainCheck(x, g.my_color)) continue;
        const sig = chainSig(x);
        if (log.items[sig]) continue;
        log.items[sig] = chainMake(x, g);
        chainSelect(log, sig);
        hjSave();
        return true;
      }
    }
    return moved;
  } finally {
    CHAIN.busy = false;
  }
}
/* Anwendung: nur weitere Partien nach dem Lösen der Originalstellung, mit Farbe und Analyse.
   Eine erneut importierte Partie (gleicher Zeitpunkt wie die Quelle oder eine schon gezählte) zählt nicht.
   Jede Beobachtung bleibt erhalten (item.apps); item.app bleibt die erste Beobachtung wie in 1.70.0. */
function chainApply(log = HJ.s.chain) {
  for (const item of Object.values(log?.items || {})) {
    if (!item.orig?.t || chainEvidence(item).done) continue;
    const apps = (item.apps ||= item.app ? [{ ...item.app }] : []);
    const games = (TV.data?.games || [])
      .filter(
        g =>
          g &&
          g.id !== item.game &&
          !g.bad &&
          ['w', 'b'].includes(g.my_color) &&
          g.played_at > item.at &&
          g.played_at * 1000 > item.orig.t,
      )
      .sort((a, b) => a.played_at - b.played_at || a.id - b.id);
    // Frühere Einstufungen bleiben, solange die Partie nicht neu geliefert wird (die Liste ist begrenzt).
    const ids = new Set(games.map(g => g.id)),
      keep = x => (item[x] || []).filter(id => !ids.has(id));
    const seen = new Set(apps.map(x => x.at)),
      none = keep('none'),
      raw = keep('raw'),
      when = { ...item.when };
    for (const id of [...none, ...raw]) if (when[id]) seen.add(when[id]);
    for (const g of games) {
      if (seen.has(g.played_at)) continue;
      seen.add(g.played_at);
      const occ = !g.summary?.err && g.summary?.mot && g.summary.occ?.[item.t];
      if (
        !Array.isArray(occ) ||
        occ.length !== 2 ||
        !occ.every(Number.isSafeInteger) ||
        occ[1] < 0 ||
        occ[1] > occ[0]
      ) {
        raw.push(g.id);
        when[g.id] = g.played_at;
        continue;
      }
      if (occ[0] > 0) {
        apps.push({ game: g.id, at: g.played_at, n: occ[0], ok: Math.min(occ[0], occ[1]) });
        continue;
      }
      none.push(g.id);
      when[g.id] = g.played_at;
    }
    apps.sort((a, b) => a.at - b.at);
    item.app ||= apps[0];
    if (!item.app) delete item.app;
    Object.assign(item, { none, raw, when });
  }
}
// Ab wann eine Anwendung zählt: nach der selbstständigen Wiederholung bzw. nach dem letzten erneuten Üben.
function chainFrom(item) {
  if (!item.rep?.solo || item.again?.due) return null;
  const [y, m, d] = (item.rep.day || '1970-01-01').split('-').map(Number);
  return Math.max(item.rep.t || new Date(y, m - 1, d).getTime(), item.again?.t || 0);
}
// Ein Nachweis braucht Erfolge in zwei Partien und mindestens zwei Drittel
// der Gelegenheiten. Die erste vollständige Serie bleibt als Meilenstein erhalten.
function chainEvidence(item) {
  const from = chainFrom(item),
    times = new Set(),
    games = new Set();
  const e = { n: 0, ok: 0, wins: 0, count: 0, last: null, done: false };
  if (from == null) return e;
  for (const x of item.apps || []) {
    if (!(x.at * 1000 > from) || x.game === item.game || x.at === item.at || times.has(x.at) || games.has(x.game))
      continue;
    if (!Number.isSafeInteger(x.n) || !Number.isSafeInteger(x.ok) || x.n < 1 || x.ok < 0 || x.ok > x.n) continue;
    times.add(x.at);
    games.add(x.game);
    e.last = x;
    e.count++;
    e.n += x.n;
    e.ok += x.ok;
    if (x.ok > 0) e.wins++;
    if (e.n >= 3 && e.wins >= 2 && 3 * e.ok >= 2 * e.n) {
      e.done = true;
      break;
    }
  }
  return e;
}
function chainEarly(item) {
  const t = chainFrom(item);
  return (item.apps || []).filter(x => t == null || x.at * 1000 <= t);
}
function chainNext(item, today = hjToday()) {
  if (!item.orig) return 'orig';
  if (!item.cmp) return 'cmp';
  if (!item.rep?.solo) return item.rep && today >= item.rep.due ? 'rep' : 'wait';
  if (item.again?.due) return today >= item.again.due ? 'again' : 'wait';
  const e = chainEvidence(item);
  if (e.done) return 'done';
  if (e.last && (!e.last.ok || (e.n >= 3 && 3 * e.ok < 2 * e.n))) return 'again';
  return 'game';
}
// Originalstellung als offene Aufgabe: nur der Analysezug gilt sicher als gut, der eigene Partiezug als Fehler.
function chainOpen(item) {
  const g = chainCheck(item, item.color);
  if (!g) return null;
  OPEN['c-orig'] = {
    id: 'c-orig',
    theme: CHAIN_THEME[item.t],
    pre: item.fen,
    last: item.pre,
    good: null,
    chain: { best: item.best, mine: item.mine, mate1: !!openMate(g) },
  };
  return 'c-orig';
}
// Zusätzlicher Transfer nach der Wiederholung. Eine bekannte Stellung liefert keinen neuen Nachweis.
function chainFresh(item, now = Date.now()) {
  if (!item?.rep?.solo || item.again?.due || item.transfer || !item.cmp?.t || now - item.cmp.t < 48 * 3600000)
    return null;
  const log = HJ.s.study || {},
    original = chainCheck(item, item.color);
  if (!original) return null;
  const before = thinkFen(original.fen());
  return (
    OPEN_MORE.filter(x => x.theme === CHAIN_THEME[item.t] && OPEN[x.id] && x.fen.split(' ')[1] === item.color)
      .sort((a, b) => a.lvl - b.lvl)
      .find(x => {
        const pos = thinkFen(x.fen);
        return pos !== before && !studySeen(log, pos) && !log.mixed?.[x.id];
      })?.id || null
  );
}
function chainProgress(item) {
  if (item.transfer?.solo) return T('proof.fresh');
  if (item.transfer) return chainOutcome(item.transfer);
  if (item.rep?.solo) return T('proof.repeat');
  if (item.cmp?.solo) return T('proof.compare');
  if (item.cmp) return chainOutcome(item.cmp);
  if (item.orig) return item.orig.solo ? T('proof.original') : chainOutcome(item.orig);
  return '';
}
function chainRun(step) {
  const item = chainCur();
  if (!item || (step === 'again' && chainNext(item) !== 'again')) return;
  const id =
    step === 'transfer'
      ? chainFresh(item)
      : step === 'cmp'
        ? CHAIN_CMP[item.t] + '-' + item.color
        : ['orig', 'rep', 'again'].includes(step)
          ? chainOpen(item)
          : null;
  if (!id || !OPEN[id]) return;
  studyStart('chain', null, id);
  STUDY.chain = { sig: HJ.s.chain.cur, step };
}
/* Bewertung der Originalstellung. Der belegte Analysezug gilt immer, der eigene Partiezug nie.
   Andere Züge gelten nur, wenn sie das Ziel nachweislich erreichen: Matt; oder bei „Figur retten“/„Matt verhindern“
   kein zugelassenes Matt und kein Materialverlust nach vollständigem Schlagabtausch. Sonst neutral (unclear). */
function chainJudge(g, o, u) {
  const c = o.chain,
    j = openJudge(g, { theme: o.theme }, u);
  if (!j) return null;
  if (u === c.best) return { r: 'good', why: 'best', reply: j.reply };
  if (u === c.mine) return { r: 'bad', why: 'mine', reply: j.reply };
  if (j.r === 'good' && j.why === 'mate') return j;
  if (j.r === 'bad') return j;
  if (o.theme === 'save' || o.theme === 'defend') {
    const a = new Chess(g.fen());
    mvUci(a, u);
    if (!openMate(a) && openWorst(a).loss === 0) return { r: 'good', why: o.theme, reply: j.reply };
  }
  return { r: 'unclear', reply: j.reply };
}
// Als Lernkarte im Tagesplan geht es mit der nächsten Karte weiter, sonst zurück zum Profil.
function chainEnd(s) {
  if (s.chain?.lp && TDL.run) {
    const next = tdPlan().tasks.find(t => t.action === 'lp' && !t.done);
    return next ? { t: T('train.next'), go: () => trainingLaunch(next) } : trainingEnd();
  }
  return { t: T('chain.back'), go: () => goTab('trainer') };
}
// Abschluss eines Schritts. Ein Abbruch vor dem Lösen speichert nichts.
function chainDone(s) {
  if (s.chain?.lp) tdEvent('lp', { key: s.chain.lp });
  const item = HJ.s.chain?.items?.[s.chain?.sig];
  if (!item) return;
  const today = hjToday(),
    rec = {
      mentor: studyCoach().id,
      first: s.chainFirst || null,
      day: today,
      solo: !s.help && !s.wrong,
      help: !!s.help,
      corrected: !!s.wrong && !s.help,
      t: Date.now(),
    };
  if (s.chain.step === 'transfer') {
    if (!s.firstView || !item.rep?.solo || !item.cmp?.t || rec.t - item.cmp.t < 48 * 3600000) return;
    item.transfer ||= { ...rec, id: s.id, solo: rec.solo && rec.first === 'good' };
  } else if (s.chain.step === 'orig') item.orig ||= rec;
  else if (s.chain.step === 'cmp') item.cmp ||= rec;
  else if (s.chain.step === 'rep' && item.rep && today >= item.rep.due && !item.rep.solo) {
    if (rec.solo) Object.assign(item.rep, { day: today, solo: true, t: rec.t });
    else Object.assign(item.rep, { last: rec, due: studyAddDay(today, 1), tries: (item.rep.tries || 0) + 1 });
  } else if (s.chain.step === 'again' && chainNext(item, today) === 'again')
    item.again = {
      ...rec,
      n: (item.again?.n || 0) + 1,
      ...(rec.solo ? {} : { due: studyAddDay(today, STUDY_GAPS[1]) }),
    };
  if (item.orig && item.cmp && !item.rep)
    item.rep = { due: studyAddDay(item.orig.day > item.cmp.day ? item.orig.day : item.cmp.day, STUDY_GAPS[1]) };
  chainApply();
  chainSchedule(HJ.s.chain);
  CHAIN.data = null;
  hjSave();
}
function chainDate(at) {
  try {
    return new Date(at * 1000).toLocaleDateString(LANG || 'de', { day: 'numeric', month: 'short' });
  } catch (e) {
    return '';
  }
}
function chainDay(day) {
  const [y, m, d] = day.split('-').map(Number);
  try {
    return new Date(y, m - 1, d).toLocaleDateString(LANG || 'de', { day: 'numeric', month: 'short' });
  } catch (e) {
    return day;
  }
}
function chainOutcome(r) {
  if (r.solo) return T('chain.solo');
  if (r.help) return T('chain.help');
  if (r.corrected) return T('proof.corrected');
  return T('proof.assisted');
}
function chainStepText(r) {
  return r ? chainOutcome(r) + ' · ' + chainDay(r.day) : T('chain.open');
}
// „Passende nächste Übung“ im Profil. Ohne Kette nichts, ohne Analyse keine Aussage zur Anwendung.
function chainAppText(r) {
  return T(r.ok === r.n ? 'chain.app.ok' : r.ok ? 'chain.app.part' : 'chain.app.miss', {
    d: chainDate(r.at),
    n: r.n,
    m: r.ok,
  });
}
function chainTopic(item) {
  return T(item.t === 'mate' ? 'skill.mate' : 'proof.' + item.t);
}
function chainHTML() {
  const item = chainCur();
  if (!item) return '';
  const today = hjToday(),
    next = chainNext(item, today),
    from = chainFrom(item),
    e = chainEvidence(item),
    r = e.last;
  const after = id => from != null && (item.when?.[id] || 0) * 1000 > from;
  let app;
  if (r) app = chainAppText(r) + (e.count > 1 ? ' · ' + chainNumbers(e) : '');
  else if (!item.orig) app = T('chain.app.after');
  else if (!item.rep?.solo || item.again?.due) app = T('chain.app.later');
  else if ((item.none || []).some(after)) app = T('chain.app.none', { n: item.none.filter(after).length });
  else app = T('chain.app.wait');
  const rawN = (item.raw || []).filter(id => from == null || after(id)).length;
  const extra = [
    ...chainEarly(item)
      .slice(-2)
      .map(x => T('chain.app.early', { t: chainAppText(x) })),
    ...(next === 'game' && item.again && !r ? [T('chain.again.done', { d: chainDay(item.again.day) })] : []),
    ...(rawN ? [T('chain.app.raw', { n: rawN })] : []),
  ];
  const rep = item.again?.due
    ? T('chain.rep.due', { d: chainDay(item.again.due) })
    : item.rep?.solo
      ? chainStepText({ solo: true, day: item.rep.day })
      : item.rep
        ? T('chain.rep.due', { d: chainDay(item.again?.due || item.rep.due) })
        : T('chain.open');
  const rows = [
    ['orig', chainStepText(item.orig)],
    ['cmp', chainStepText(item.cmp)],
    ['rep', rep],
    ['app', app],
  ];
  const cur = ['game', 'again'].includes(next) ? 'app' : next === 'wait' ? 'rep' : next;
  const fresh = next === 'game' && chainFresh(item);
  const progress =
    next === 'done'
      ? T('proof.earned')
      : next === 'again'
        ? T('proof.review')
        : item.again?.due
          ? chainOutcome(item.again)
          : next === 'wait' && item.rep.last
            ? chainOutcome(item.rep.last)
            : chainProgress(item);
  const title =
    next === 'wait'
      ? T('proof.due', { d: chainDay(item.again?.due || item.rep.due) })
      : next === 'game' || next === 'done'
        ? chainTopic(item)
        : T('prof.nextFrom', { d: chainDate(item.at) });
  const other = next === 'wait' || next === 'done' ? 'train.preview' : next === 'game' && !fresh ? 'tab.play' : null;
  const go = ['orig', 'cmp', 'rep', 'again'].includes(next)
    ? `<button type="button" class="btn" id="chainGo" data-step="${next}">${esc(T('chain.go.' + next))} ${icon('chevron', 'devGo')}</button>`
    : '';
  // 1.76.0 (07): konkrete Aufforderung mit Datum der Partie, Fehlerart darunter
  return `<div class="tvChain" data-next="${next}"><p class="tvChainGo"><b>${esc(title)}</b></p>${next === 'done' ? '' : `<small>${esc(T('chain.title.' + item.t))}</small>`}
 ${next === 'done' ? `<small>${esc(T('chain.source', { d: chainDate(item.at) }))}</small>` : ''}
 ${progress ? `<p class="tvChainNote">${esc(progress)}</p>` : ''}
 ${go}${other ? `<button type="button" class="btn" id="chainOther" data-target="${other}">${esc(T(other))}</button>` : ''}${fresh ? `<button type="button" class="btn" id="chainGo" data-step="transfer">${esc(T('proof.go'))} ${icon('chevron', 'devGo')}</button>` : ''}<ol class="tvChainSteps">${rows.map(([k, v]) => `<li data-step="${k}"${k === cur ? ' aria-current="step"' : ''}><span>${esc(T('chain.step.' + k))}</span><small>${esc(v)}</small></li>`).join('')}</ol>${from != null ? `<small class="tvChainNote">${esc(T('proof.rule'))}</small>` : ''}${extra.map(x => `<small class="tvChainNote">${esc(x)}</small>`).join('')}</div>`;
}

function chainNumbers(e) {
  return T('proof.total', { ok: e.ok, n: e.n, g: e.count });
}
// Der alte Meilenstein bleibt bestehen. Für die aktuelle Bilanz nur spätere
// Partien aus derselben Stichprobe wie im Profil, ohne erneuten Import.
function chainRecent(i, e, games = TV.data?.games, now = Date.now()) {
  if (!e.done || !games) return '';
  const dates = new Set(),
    ids = new Set([i.game, ...(i.apps || []).filter(a => a.at <= e.last.at).map(a => a.game)]);
  let ok = 0,
    n = 0;
  for (const g of ST_LEARNING.gameSample(games, now, HJ.s.rst || 0)) {
    const a = g.summary.occ?.[i.t];
    if (
      g.played_at <= e.last.at ||
      dates.has(g.played_at) ||
      ids.has(g.id) ||
      !Array.isArray(a) ||
      a.length !== 2 ||
      !a.every(Number.isSafeInteger) ||
      a[0] < 1 ||
      a[1] < 0 ||
      a[1] > a[0]
    )
      continue;
    dates.add(g.played_at);
    ids.add(g.id);
    n += a[0];
    ok += a[1];
  }
  return n ? T('proof.recent', { ok, n, g: dates.size }) : '';
}
// Einzelne spätere Anwendung, unabhängig von der aktuellen 28-Tage-Bilanz.
function chainRetention(i, e, games = TV.data?.games, now = Date.now()) {
  if (!e.done || !e.last) return '';
  const since = e.last.at + 30 * 86400,
    seen = new Set([i.game, ...(i.apps || []).filter(a => a.at <= e.last.at).map(a => a.game)]);
  const later = (games || []).filter(g => g?.played_at >= since && !seen.has(g.id));
  for (const g of ST_LEARNING.gameSample(later, now, HJ.s.rst || 0)) {
    const a = g.summary.occ?.[i.t];
    if (Array.isArray(a) && a.length === 2 && a.every(Number.isSafeInteger) && a[1] > 0 && a[1] <= a[0])
      return T('proof.retained', { d: chainDate(g.played_at) });
  }
  return '';
}
function chainHistory() {
  const log = HJ.s.chain;
  if (!log) return '';
  const queue = chainQueue(log).map(sig => log.items[sig]);
  const pending = queue
    .filter(i => i !== chainCur())
    .map(i => {
      const step = chainNext(i);
      const status =
        step === 'wait'
          ? T('proof.due', { d: chainDay(i.again?.due || i.rep.due) })
          : step === 'game'
            ? T('chain.app.wait')
            : T('chain.go.' + step);
      return `<p class="tvPartNote"><b>${esc(chainTopic(i))}</b> · ${esc(status)}</p>`;
    })
    .join('');
  return (
    pending +
    Object.values(log.items || {})
      .filter(i => i.rep?.solo)
      .map(i => ({ i, e: chainEvidence(i) }))
      .filter(({ i, e }) => e.last && (e.done || i === chainCur()))
      .sort((a, b) => b.e.last.at - a.e.last.at)
      .slice(0, 3)
      .map(({ i, e }) => {
        const recent = chainRecent(i, e),
          retained = chainRetention(i, e);
        return `<p class="tvPartNote"><b>${esc(chainTopic(i))}</b> · ${esc(chainDate(e.last.at))}<br>${esc(chainNumbers(e))} · ${esc(T(e.done ? 'proof.earned' : chainNext(i) === 'again' ? 'proof.review' : 'chain.app.wait'))}${recent ? '<br>' + esc(recent) : ''}${retained ? '<br>' + esc(retained) : ''}</p>`;
      })
      .join('')
  );
}
