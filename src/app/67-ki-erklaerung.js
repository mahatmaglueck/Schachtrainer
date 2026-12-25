/* ================= KI-Erklärung zum Kopieren und Einfügen =================
   Die App rechnet mit Stockfish und schreibt daraus eine Anleitung für Claude, Gemini oder eine andere KI. Nichts wird von hier verschickt.
   Die Antwort kommt als PGN zurück. Geprüft werden Partie und Züge, nicht der Text. Er trägt deshalb immer den Hinweis „KI-Text, nicht geprüft“. */
const AI = { run: 0, lines: new Map() },
  AI_STORE = 'ot-aistudies',
  AI_KEEP = 6,
  AI_MS = { 3: 200, 5: 350, 8: 600 };
const aiKey = G => G.uci.join('');
const aiEval = e =>
  !e
    ? '?'
    : e.mate === 0
      ? '#'
      : e.mate != null
        ? '#' + e.mate
        : e.cp == null
          ? '?'
          : (e.cp > 0 ? '+' : '') + (e.cp / 100).toFixed(2);
// Englische Notation, damit jede KI und jede Lichess-Studie sie versteht.
function aiSan(fen, sans) {
  const f = fen.split(' ');
  let n = +f[5],
    w = f[1] === 'w';
  return sans
    .map((s, i) => {
      const t = (w ? n + '. ' : i ? '' : n + '... ') + s;
      if (!w) n++;
      w = !w;
      return t;
    })
    .join(' ');
}
function aiFromGm(r) {
  const d = r.d;
  return {
    san: r.san,
    uci: r.uci,
    fens: r.fens,
    ev: r.ev.slice(),
    side: r.side,
    keys: r.keys.map(k => k.i),
    white: gmName(d.white),
    black: gmName(d.black),
    names: !d.own,
    result: d.result,
    date: d.date || '',
    event: d.event || '',
    opening: d.opening || '',
    url: d.url || '',
  };
}
function aiFromGame() {
  const h = GV.headers || {},
    an = GV.an.length === GV.fens.length ? GV.an : [];
  return {
    san: GV.san.slice(),
    uci: GV.uci.slice(),
    fens: GV.fens.slice(),
    ev: an.slice(),
    side: GV.my || 'w',
    keys: [],
    white: h.White || '?',
    black: h.Black || '?',
    names: false,
    result: h.Result || '*',
    date: h.Date || '',
    event: h.Event || '',
    opening: h.Opening || '',
    url: h.Site || '',
    own: true,
  };
}
const aiCan = () => GV.loaded && !GV.busy && GV.san.length > 1 && GV.fens[0] === START_FEN;
function aiButton() {
  const b = $('zai');
  if (!b) return;
  b.classList.toggle('hide', !aiCan() || Z.mode === 'puzzle');
  b.onclick = () => {
    sheet(null);
    aiOpen(aiFromGame());
  };
}

/* ---------- Anleitung ---------- */
async function aiLines(G, depth, step, stop) {
  G.lines ||= [];
  for (let i = 0; i < G.fens.length; i++) {
    const have = G.lines[i];
    if (!have || (have.depth < depth && !have.e.over)) {
      const old = G.ev[i],
        e = old?.pv?.length >= depth * 2 && old.src === 'Stockfish' ? old : await evalPos(G.fens[i], AI_MS[depth]);
      if (stop()) return false;
      if (e.src === 'keine') return false;
      G.lines[i] = { depth, e };
    }
    step(Math.round(((i + 1) / G.fens.length) * 100));
  }
  return true;
}
/* Wendepunkte: Schlüsselstellen der App und alle Züge, die deutlich etwas verschenken. */
function aiMoments(G) {
  return G.san
    .map((_, i) => i)
    .filter(i => {
      const w = G.fens[i].split(' ')[1] === 'w' ? 1 : -1;
      return G.keys.includes(i) || (WC(G.lines[i].e) - WC(G.lines[i + 1].e)) * w >= 0.1;
    });
}
function aiPrompt(G, depth, scope) {
  const de = HJ_DE(),
    lang = new Intl.DisplayNames(['en'], { type: 'language' }).of(LANG || 'de'),
    some = scope === 'key' ? aiMoments(G) : null;
  const head = [
    ['Event', G.names ? G.event : ''],
    ['Date', G.date],
    ['White', G.names ? G.white : ''],
    ['Black', G.names ? G.black : ''],
    ['Result', G.result],
    ['Opening', G.opening],
  ]
    .filter(x => x[1])
    .map(([k, v]) => '[' + k + ' "' + String(v).replace(/["\\\n]/g, '') + '"]')
    .join('\n');
  const rows = G.san
    .map((s, i) => {
      const a = G.lines[i].e,
        b = G.lines[i + 1].e,
        line = pvSan(G.fens[i], a.pv || [], depth * 2);
      return (
        (some?.includes(i) ? '* ' : '') +
        aiSan(G.fens[i], [s]) +
        ' | ' +
        aiEval(a) +
        ' -> ' +
        aiEval(b) +
        ' | ' +
        (a.best === G.uci[i] ? '= Stockfish' : '') +
        (line.length ? ' ' + aiSan(G.fens[i], line) : '')
      );
    })
    .join('\n');
  const rules = de
    ? [
        'Du bist Schachtrainer und erklärst eine Partie Zug für Zug für Vereinsspieler und Kinder. Schreibe auf Deutsch, in kurzen, klaren Sätzen.',
        '',
        'REGELN',
        '1. Antworte mit genau einem PGN in einem Codeblock und sonst nichts.',
        '2. Übernimm die Partiezüge unverändert und vollständig, in englischer Notation (K Q R B N).',
        some
          ? '3. Kommentiere jeden mit * markierten Zug direkt nach dem Zug in { }. Dazu ein Satz vor dem ersten Zug und ein Fazit nach dem letzten.'
          : '3. Kommentiere jeden Zug direkt nach dem Zug in { }: Was will der Zug, was ändert er, was sollte man sich merken?',
        '4. Höchstens drei Sätze je Kommentar. Keine geschweiften Klammern im Text.',
        '5. Bewertungen und Varianten nur aus den Stockfish-Daten unten. Rechne nichts selbst und erfinde keine Züge.',
        '6. Wo ein anderer Zug klar besser war, zeige die Stockfish-Linie als Variante in ( ) mit bis zu ' +
          depth +
          ' Zügen und erkläre die Idee dahinter.',
        '7. Behaupte nicht zu wissen, was die Spieler gedacht haben. Wenn du etwas nicht sicher sagen kannst, lass es weg.',
        '',
        'PARTIE',
      ]
    : [
        'You are a chess coach explaining a game move by move to club players and children. Write all comments in ' +
          lang +
          ', in short, clear sentences.',
        '',
        'RULES',
        '1. Reply with exactly one PGN in a code block and nothing else.',
        '2. Keep the game moves unchanged and complete, in English notation (K Q R B N).',
        some
          ? '3. Comment on every move marked with * right after the move in { }. Add one sentence before the first move and a conclusion after the last.'
          : '3. Comment on every move right after it in { }: what does it want, what does it change, what should one remember?',
        '4. At most three sentences per comment. No curly braces inside the text.',
        '5. Take evaluations and variations only from the Stockfish data below. Do not calculate yourself and do not invent moves.',
        '6. Where another move was clearly better, show the Stockfish line as a variation in ( ) with up to ' +
          depth +
          ' moves and explain its idea.',
        '7. Do not claim to know what the players were thinking. If you are not sure about something, leave it out.',
        '',
        'GAME',
      ];
  return (
    rules.join('\n') +
    '\n' +
    head +
    '\n\n' +
    aiSan(G.fens[0], G.san) +
    ' ' +
    G.result +
    '\n\n' +
    (de
      ? 'STOCKFISH\nJe Zeile: gespielter Zug | Bewertung vorher -> nachher aus Sicht von Weiß | beste Linie statt des Zuges'
      : 'STOCKFISH\nEach line: move played | evaluation before -> after from White’s point of view | best line instead of the move') +
    '\n' +
    rows +
    '\n'
  );
}

/* ---------- Antwort lesen ----------
   Die Partie muss Zug für Zug stimmen. Varianten werden am Brett geprüft und ab dem ersten unmöglichen Zug gekürzt. */
const AI_PIECE = { S: 'N', L: 'B', T: 'R', D: 'Q' };
function aiMove(g, token) {
  const s = token
    .replace(/[!?]+$/, '')
    .replace(/0-0-0/, 'O-O-O')
    .replace(/0-0/, 'O-O');
  return (
    g.move(s, { sloppy: true }) ||
    (/^[SLTD]|=[SLTD]/.test(s)
      ? g.move(
          s.replace(/^[SLTD]/, x => AI_PIECE[x]).replace(/=([SLTD])/, (_, x) => '=' + AI_PIECE[x]),
          { sloppy: true },
        )
      : null)
  );
}
function aiRead(text, G) {
  const block = [...String(text).matchAll(/```[^\n]*\n([\s\S]*?)```/g)].map(m => m[1]).find(x => /\d\s*\./.test(x));
  let body = (block || String(text)).replace(/^\s*\[\w+\s+"[^\n]*"\]\s*$/gm, '');
  // Ohne Codeblock beginnt das PGN beim ersten Zug oder beim Kommentar davor.
  if (!block) {
    const at = body.search(/(\{[^}]*\}\s*)?\b1\s*\.\s*[a-hKQRBNSLTDO0]/);
    if (at > 0) body = body.slice(at);
  }
  const out = { notes: {}, vars: [], end: 0, bad: 0 },
    stack = [],
    main = new Chess();
  const clean = t =>
    t
      .replace(/\[%[^\]]*\]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 1500);
  const add = (o, k, t) => {
    if (t) o[k] = o[k] ? o[k] + ' ' + t : t;
  };
  let cur = null;
  for (const t of body.match(/\{[^}]*\}|[()]|[^\s{}()]+/g) || []) {
    if (t[0] === '{') {
      const x = clean(t.slice(1, -1));
      if (!cur) add(out.notes, out.end, x);
      else if (cur.i !== undefined) add(cur, 'text', x);
      continue;
    }
    if (t === '(') {
      stack.push(cur);
      // Nur Varianten zum letzten Partiezug. Verschachtelte entfallen.
      cur =
        cur || !out.end
          ? { skip: true }
          : { i: out.end - 1, uci: [], san: [], text: '', g: new Chess(G.fens[out.end - 1]) };
      continue;
    }
    if (t === ')') {
      if (!stack.length) continue;
      if (cur?.uci?.length) {
        // Ohne bekannte Stockfish-Linie bleibt die Herkunft offen, statt sie der KI zuzuschreiben.
        const pv = G.pv?.[cur.i];
        out.vars.push({
          i: cur.i,
          uci: cur.uci,
          san: cur.san,
          text: cur.text,
          sf: pv?.length ? cur.uci.every((u, k) => u === pv[k]) : null,
        });
      }
      cur = stack.pop();
      continue;
    }
    const s = t.replace(/^\d+(?:\.+…?|…)|^\d+$|^\.+/, '');
    if (!s || /^\$\d+$|^[.…!?]+$|^(1-0|0-1|1\/2-1\/2|\*)$/.test(s) || /^(1-0|0-1|1\/2-1\/2|\*)$/.test(t)) continue;
    if (cur) {
      if (cur.skip || cur.stop) continue;
      const m = aiMove(cur.g, s);
      if (!m) {
        cur.stop = true;
        out.bad++;
        continue;
      }
      cur.uci.push(m.from + m.to + (m.promotion || ''));
      cur.san.push(m.san);
      continue;
    }
    if (out.end >= G.uci.length) break;
    const m = aiMove(main, s);
    if (!m || m.from + m.to + (m.promotion || '') !== G.uci[out.end])
      return { err: out.end ? 'ai.differs' : 'ai.nopgn', at: sanNum(G.fens[out.end], [G.san[out.end]]) };
    out.end++;
  }
  if (!out.end) return { err: 'ai.nopgn' };
  if (!Object.keys(out.notes).length && !out.vars.length) return { err: 'ai.empty' };
  return out;
}
function aiPgn(G, s) {
  const safe = t => String(t).replace(/[{}]/g, '').trim(),
    tag = (k, v) => (v ? '[' + k + ' "' + String(v).replace(/["\\\n]/g, '') + '"]\n' : '');
  let t = s.notes[0] ? '{ ' + safe(s.notes[0]) + ' } ' : '';
  G.san.forEach((m, i) => {
    const white = G.fens[i].split(' ')[1] === 'w',
      cut = i > 0 && (s.notes[i] || s.vars.some(v => v.i === i - 1));
    t += (white || cut || !i ? aiSan(G.fens[i], [m]) : m) + ' ';
    if (s.notes[i + 1]) t += '{ ' + safe(s.notes[i + 1]) + ' } ';
    for (const v of s.vars.filter(v => v.i === i))
      t += '( ' + aiSan(G.fens[i], v.san) + (v.text ? ' { ' + safe(v.text) + ' }' : '') + ' ) ';
  });
  return (
    tag('Event', G.event || '?') +
    tag('Date', G.date) +
    tag('White', G.white) +
    tag('Black', G.black) +
    tag('Result', G.result) +
    tag('Opening', G.opening) +
    tag('Annotator', T('ai.mark')) +
    '\n' +
    t +
    G.result +
    '\n'
  );
}

/* ---------- Ablage auf diesem Gerät ---------- */
function aiSaved() {
  try {
    const a = JSON.parse(ls.get(AI_STORE, '[]'));
    return Array.isArray(a) ? a : [];
  } catch (e) {
    return [];
  }
}
const aiEntry = G => aiSaved().find(x => x.k === aiKey(G));
/* Die Stockfish-Linien liegen mit ab: Auf dem Handy lädt die Seite oft neu, während die Anleitung in einer anderen App steckt. */
function aiStore(G, o) {
  ls.set(
    AI_STORE,
    JSON.stringify(
      [{ ...aiEntry(G), k: aiKey(G), ...o }, ...aiSaved().filter(x => x.k !== aiKey(G))].slice(0, AI_KEEP),
    ),
  );
}

/* ---------- Feld am Brett ----------
   Drei Schritte, immer nur einer sichtbar: wählen, kopieren, Antwort einfügen. Das Brett bleibt frei (33c-brettfeld.js).
   Beginnt darunter eine Aufgabe oder eine andere Partie, schließt das Feld. Gerechnete Linien bleiben erhalten. */
function aiOpen(G) {
  if (bdToggle('aiw')) return;
  const run = ++AI.run,
    entry = aiEntry(G),
    old = entry?.s,
    o = { scope: 'all', depth: 5, text: '', paste: '' };
  G.pv = entry?.pv;
  G.lines = AI.lines.get(aiKey(G)) || [];
  AI.lines.set(aiKey(G), G.lines);
  const w = bdPanel(
    'aiw',
    esc(T('ai.title')),
    '<div class="aiBar" aria-hidden="true"><i></i><i></i><i></i></div><div id="aiStep"></div><p class="hint" role="status" id="aiState"></p>',
    quiet => {
      if (AI.run === run) AI.run++;
      // Die Karte beim Nachspielen wird neu gezeichnet, der alte Knopf ist dann weg.
      if (!quiet && document.activeElement === document.body)
        ($('gmAi') || $('zchatb'))?.focus({ preventScroll: true });
    },
    () => (bdZen() ? Z.mode + GV.uci.join('') : GMR ? GMR.state + aiKey(GMR) : ''),
  );
  const off = () => AI.run !== run,
    say = t => {
      if (!off()) $('aiState').textContent = t;
    };
  const btn = (id, t, cls = '') => '<button type="button" class="btn' + cls + '" id="' + id + '">' + t + '</button>';
  const pick = (name, key, all) =>
    '<div role="group" aria-labelledby="ai-' +
    name +
    '"><p id="ai-' +
    name +
    '">' +
    esc(T(key)) +
    '</p><div class="seg">' +
    all
      .map(
        ([v, t, label]) =>
          '<button type="button" data-' +
          name +
          '="' +
          v +
          '" aria-pressed="' +
          (o[name] === v) +
          '"' +
          (label ? ' aria-label="' + esc(label) + '"' : '') +
          '>' +
          esc(t) +
          '</button>',
      )
      .join('') +
    '</div></div>';
  const body = {
    1: () =>
      '<p>' +
      esc(T('ai.intro')) +
      '</p>' +
      pick('scope', 'ai.scope', [
        ['all', T('ai.all')],
        ['key', T('ai.key')],
      ]) +
      pick(
        'depth',
        'ai.depth',
        [3, 5, 8].map(n => [n, String(n), T('ai.moves', { n })]),
      ) +
      btn('aiMake', esc(T('ai.make')), ' pri') +
      (G.pv ? btn('aiSkip', esc(T('ai.step2'))) : '') +
      (old ? btn('aiOld', icon('book') + ' ' + esc(T('ai.old'))) : ''),
    2: () =>
      '<p>' +
      esc(T('ai.ready')) +
      '</p>' +
      btn('aiCopy', esc(T('ai.copy')), ' pri') +
      btn('aiShow', esc(T('ai.show'))) +
      '<textarea id="aiText" rows="5" readonly hidden spellcheck="false" aria-label="' +
      esc(T('ai.step1')) +
      '"></textarea>' +
      btn('aiSkip', esc(T('ai.step2'))) +
      btn('aiBack', esc(T('tour.back'))),
    3: () =>
      '<label for="aiPaste">' +
      esc(T('ai.step2')) +
      '</label><textarea id="aiPaste" rows="5" spellcheck="false" placeholder="' +
      esc(T('ai.paste')) +
      '"></textarea><p class="hint" role="alert" id="aiErr"></p>' +
      btn('aiCheck', esc(T('ai.check')), ' pri') +
      btn('aiBack', esc(T('tour.back'))),
  };
  const on = (id, f) => {
    const b = $(id);
    if (b) b.onclick = f;
  };
  function step(n, msg = '') {
    if (off()) return;
    $('aiw-t').innerHTML = esc(T('ai.title')) + ' <small>' + esc(T('tac.st.pos', { i: n, n: 3 })) + '</small>';
    w.querySelectorAll('.aiBar i').forEach((x, i) => x.classList.toggle('on', i < n));
    $('aiStep').innerHTML = body[n]();
    say(msg);
    w.querySelectorAll('#aiStep .seg button').forEach(
      b =>
        (b.onclick = () => {
          if (b.dataset.scope) o.scope = b.dataset.scope;
          else o.depth = +b.dataset.depth;
          b.parentElement.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        }),
    );
    on('aiMake', make);
    on('aiSkip', () => step(3));
    on('aiBack', () => step(n === 3 && o.text ? 2 : 1));
    on('aiOld', () => {
      w.__close();
      aiShow(G, old);
    });
    on('aiShow', () => {
      const t = $('aiText');
      t.hidden = !t.hidden;
      $('aiShow').setAttribute('aria-expanded', String(!t.hidden));
      bdShow();
    });
    if (n === 2) {
      $('aiText').value = o.text;
      $('aiShow').setAttribute('aria-expanded', 'false');
      // Kopiert heißt: Der nächste Handgriff ist das Einfügen. Gesperrt heißt: Text zeigen, damit man ihn markieren kann.
      on('aiCopy', async () => {
        const ok = await aiCopy(o.text, null, say);
        if (off() || !$('aiText')) return;
        if (ok) return step(3, T('ai.copied'));
        $('aiText').hidden = false;
        $('aiShow').setAttribute('aria-expanded', 'true');
        $('aiText').focus();
        $('aiText').select();
        bdShow();
      });
      $('aiCopy').focus({ preventScroll: true });
    }
    if (n === 3) {
      $('aiPaste').value = o.paste;
      $('aiPaste').oninput = () => {
        o.paste = $('aiPaste').value;
        $('aiErr').textContent = '';
      };
      on('aiCheck', () => {
        const s = aiRead($('aiPaste').value, G);
        if (s.err) {
          say('');
          $('aiErr').textContent = T(s.err, { m: s.at || '' });
          $('aiPaste').focus({ preventScroll: true });
          bdShow();
          return;
        }
        aiStore(G, { s });
        w.__close();
        aiShow(G, s);
      });
    }
    if (n !== 2) $('aiw-t').focus({ preventScroll: true });
    bdShow();
  }
  async function make() {
    const all = [...w.querySelectorAll('#aiStep button')];
    all.forEach(x => (x.disabled = true));
    $('aiw-t').focus({ preventScroll: true });
    let ok = false;
    try {
      ok = await aiLines(G, o.depth, p => say(T('ai.calc', { p })), off);
    } catch (e) {
      stErr(e);
    }
    if (off()) return;
    all.forEach(x => (x.disabled = false));
    if (!ok) return say(T('ai.noengine'));
    G.pv = G.lines.map(x => (x.e.pv || []).slice(0, 16));
    aiStore(G, { pv: G.pv });
    o.text = aiPrompt(G, o.depth, o.scope);
    step(2);
  }
  step(1);
}
async function aiCopy(text, area, say) {
  try {
    await navigator.clipboard.writeText(text);
    say(T('ai.copied'));
    return true;
  } catch (e) {
    if (area) {
      area.focus();
      area.select();
    }
    say(T('ai.manual'));
    return false;
  }
}

/* ---------- Ansicht am Brett ---------- */
async function aiShow(G, s) {
  let r = GMR;
  if (!r || r.uci.join('') !== aiKey(G)) {
    const from = view;
    await gmPlay(
      {
        san: G.san,
        eval: G.ev.map(e => (e?.mate != null ? '#' + e.mate : (e?.cp ?? null))).slice(1),
        white: G.white,
        black: G.black,
        result: G.result,
        date: G.date,
        event: G.event,
        url: G.url,
        opening: G.opening,
        pgn: aiPgn(G, s),
        plain: 'PGN',
        own: true,
      },
      { side: G.side, label: T('ai.back'), back: () => setView(from), study: true },
    );
    r = GMR;
    if (!r) return;
  } else r.before = { state: r.state, i: r.i, max: r.max };
  r.study = s;
  r.G = G;
  r.state = 'study';
  r.max = r.uci.length;
  r.msg = '';
  const first =
    Object.keys(s.notes)
      .map(Number)
      .sort((a, b) => a - b)[0] ?? s.vars[0].i + 1;
  gmGo(first);
  gmFocus();
  window.scrollTo(0, 0);
}
function aiLeave(r) {
  aiVarEnd(r);
  const b = r.before;
  Object.assign(r, { study: null, G: null, before: null, state: b.state, max: b.max, msg: '' });
  gmGo(b.i);
  gmFocus();
}
function aiVarEnd(r) {
  if (!r.vr) return;
  for (let n = r.vr.n; n > 0; n--) r.g.undo();
  r.vr = null;
}
/* Eine Variante beginnt vor dem Partiezug, den sie ersetzt. */
function aiVarOpen(k) {
  const r = GMR,
    v = r.study.vars[k];
  gmGo(v.i);
  r.vr = { k, n: 0, at: v.i + 1 };
  aiVarGo(1);
}
function aiVarGo(d) {
  const r = GMR,
    v = r.study.vars[r.vr.k],
    to = d === 'f' ? 0 : d === 'l' ? v.uci.length : Math.min(v.uci.length, r.vr.n + d);
  if (to <= 0) {
    const at = r.vr.at;
    gmGo(at);
    gmFocus();
    return;
  }
  while (r.vr.n < to) mvUci(r.g, v.uci[r.vr.n++]);
  while (r.vr.n > to) {
    r.g.undo();
    r.vr.n--;
  }
  boardClear();
  draw();
}
const aiVarLabel = r => {
  const v = r.study.vars[r.vr.k];
  return T('ai.var') + ' · ' + sanNum(r.fens[v.i], v.san.slice(0, r.vr.n)).split(' ').slice(-2).join(' ');
};
const aiFrom = v => T(v.sf ? 'ai.sf' : v.sf === false ? 'ai.own' : 'ai.var');
function aiCard(r) {
  const s = r.study,
    h = t => '<h4 class="ngl" tabindex="-1">' + esc(t) + '</h4>',
    p = t => '<p>' + esc(t) + '</p>',
    mark = '<p class="hint aiMark">' + icon('warn') + ' ' + esc(T('ai.mark')) + '</p>';
  let body;
  if (r.vr) {
    const v = s.vars[r.vr.k];
    body =
      h(aiFrom(v)) +
      '<p><b>' +
      esc(sanNum(r.fens[v.i], v.san)) +
      '</b></p>' +
      (v.text ? p(v.text) + mark : '') +
      '<div class="rnActions">' +
      rnButton('aiVarBack', 'ai.varback', true) +
      '</div>';
  } else {
    const vars = s.vars.map((v, k) => ({ ...v, k })).filter(v => v.i === r.i - 1),
      next = [...new Set([...Object.keys(s.notes).map(Number), ...s.vars.map(v => v.i + 1)])]
        .sort((a, b) => a - b)
        .find(i => i > r.i);
    body =
      h(r.labels[r.i]) +
      (s.notes[r.i] ? p(s.notes[r.i]) : '<p class="hint">' + esc(T('ai.nonote')) + '</p>') +
      mark +
      vars
        .map(
          v =>
            '<button type="button" class="btn aiVar" data-aivar="' +
            v.k +
            '"><b>' +
            esc(sanNum(r.fens[v.i], v.san.slice(0, 4))) +
            (v.san.length > 4 ? ' …' : '') +
            '</b><small>' +
            esc(aiFrom(v)) +
            '</small></button>',
        )
        .join('') +
      '<div class="rnActions">' +
      (next !== undefined
        ? '<button type="button" class="btn pri" data-ainext="' + next + '">' + esc(T('ai.next')) + '</button>'
        : '') +
      rnButton('aiPgnCopy', 'ai.pgn') +
      (r.before ? rnButton('aiLeave', 'ai.leave') : '') +
      '</div>' +
      (s.end < r.uci.length ? '<p class="hint">' + esc(T('ai.short', { m: r.labels[s.end] })) + '</p>' : '') +
      (s.bad ? '<p class="hint">' + esc(T('ai.bad', { n: s.bad })) + '</p>' : '') +
      '<p class="hint" role="status" id="aiMsg">' +
      esc(r.msg || '') +
      '</p>';
  }
  $('otitle').textContent = T('ai.title');
  $('oprogtx').textContent = '';
  $('otext').innerHTML = '<section id="gmPanel">' + body + '</section>';
  const el = $('gmPanel');
  el.querySelectorAll('[data-aivar]').forEach(
    b =>
      (b.onclick = () => {
        aiVarOpen(+b.dataset.aivar);
        gmFocus();
      }),
  );
  el.querySelectorAll('[data-ainext]').forEach(
    b =>
      (b.onclick = () => {
        gmGo(+b.dataset.ainext);
        $('gmPanel').querySelector('[data-ainext]')?.focus({ preventScroll: true }) || gmFocus();
      }),
  );
  if ($('aiVarBack')) $('aiVarBack').onclick = () => aiVarGo('f');
  if ($('aiLeave')) $('aiLeave').onclick = () => aiLeave(r);
  if ($('aiPgnCopy'))
    $('aiPgnCopy').onclick = () =>
      aiCopy(aiPgn(r.G, s), null, t => {
        r.msg = t;
        if ($('aiMsg')) $('aiMsg').textContent = t;
      });
}
