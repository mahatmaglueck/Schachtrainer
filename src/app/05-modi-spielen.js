/* ---------- Modi ---------- */
function setMode(m, keepSide, practice) {
  vgRestore();
  if (OTRAIN) {
    if (OTRAIN.name !== line.name || OTRAIN.side !== side || m !== (OTRAIN.stage === 'see' ? 'learn' : 'drill'))
      OTRAIN = null;
    else {
      OTRAIN.done = false;
      OTRAIN.passed = false;
      OTRAIN.feedback = '';
      OTRAIN.visited = new Set();
      OTRAIN.solved = new Set();
      OTRAIN.hinted = new Set();
      OTRAIN.mistakes = {};
      OTRAIN.frei = null;
    }
  }
  openingHints = 0;
  drillWort = '';
  PG.over = null;
  PG.drawAt = -99;
  ckReset();
  const prevMode = mode;
  mode = m;
  reqId++;
  $('tacrate').classList.add('hide');
  thinking = false;
  busy = false;
  ply = 0;
  boardClear();
  errs = 0;
  pendingPromo = null;
  msg('');
  trace('');
  $('promo').classList.add('hide');
  $('confirm').classList.add('hide');
  $('mode')
    .querySelectorAll('button')
    .forEach(b => b.classList.toggle('on', b.dataset.m == m));
  VW.k = null;
  $('drillrow').classList.toggle('hide', m != 'drill');
  $('playrow').classList.toggle('hide', m != 'play');
  $('rnd').classList.toggle('hide', view != 'auto');
  $('col')
    .querySelectorAll('button')
    .forEach(b => b.classList.toggle('on', b.dataset.c == side));
  // Eine Drehung gilt nur innerhalb einer Übung: beim Wechsel aus einem anderen Modus steht die eigene Seite unten.
  if (m != 'learn' || prevMode != 'learn') flip = side == 'b';
  game = null;
  book = true;
  if (m == 'drill') {
    msg(side == 'w' ? 'Du bist Weiß – mach den ersten Zug.' : 'Du bist Schwarz – Weiß zieht zuerst.');
    draw();
    if (side == 'b') {
      busy = true;
      const id = reqId;
      setTimeout(() => {
        if (reqId !== id) return;
        busy = false;
        autoDrill();
      }, 600);
    }
    return;
  }
  if (m == 'play') {
    if (!HAS_CHESS) {
      msg('Spielmodus nicht verfügbar: Schachregeln konnten nicht geladen werden.', 'bad');
      setMode('learn');
      return;
    }
    game = new Chess();
    if (view == 'spiel') {
      try {
        coReset();
      } catch (e) {
        stErr(e);
      }
      book = false;
      SP.said = {};
      SP.react = '';
      (SP.startMoves || []).forEach(u => game.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || 'q' }));
      SP.startMoves = null;
      const c0 = curChar();
      SP.say = fillSay(pickOne(sayList(c0, 'start')), c0, null);
      if (practice || SP.resume?.practice) vgApply(SP.resume?.practice || practice, c0);
      if (SP.resume) {
        const R = SP.resume;
        SP.resume = null;
        try {
          R.m.forEach(u => {
            if (!game.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || 'q' })) throw 0;
          });
          if (R.notes && R.owner === (window.__NC?.uid || ''))
            game.__notes = botValidNotes(R.notes, game.history().length);
          if (R.owner === (window.__NC?.uid || '')) game.__live = R.live && lzLesen(R.live);
          if (R.owner === (window.__NC?.uid || '')) game.__alt = svLesen(R.alt);
          if (R.ck && CK.tc == R.tc) {
            if (Array.isArray(R.times)) game.__times = R.times.slice(0, R.m.length);
            CK.t = R.ck;
            CK.n = game.history().length;
            if (ckOn() && CK.n) {
              CK.run = game.turn();
              CK.last = performance.now();
            }
          }
          SP.say = '';
          /* Fortsetzen: kein erneuter Begrüßungssatz */ SP.resumed = 1;
        } catch (e) {
          game = new Chess();
          SP.resumed = 0;
        }
      } else ls.set('ot-spsave', '');
    }
    msg(view == 'spiel' ? '' : side == 'w' ? 'Du bist Weiß – du ziehst.' : 'Du bist Schwarz – der Computer beginnt.');
    try {
      fxClear();
    } catch (e) {
      stErr(e);
    }
    if (view == 'spiel' && SP.resumed) {
      SP.resumed = 0;
      msg(
        `Partie fortgesetzt – Zug ${Math.ceil(game.history().length / 2)}. Du bist ${side == 'w' ? 'Weiß' : 'Schwarz'}.`,
        'ok',
      );
    }
    if (view == 'spiel' && !chosen()) {
      SP.say = '';
      msg('Wähle oben deinen Gegner – dann kann es losgehen.');
    }
    draw();
    if (game.turn() != side && !(view == 'spiel' && !chosen())) computer();
    else {
      try {
        coPrefetch();
      } catch (e) {
        stErr(e);
      }
    }
    return;
  }
  draw();
}
function msg(t, c) {
  $('msg').textContent = t;
  $('msg').className = 'msg ' + (c || '');
}

/* ---------- Üben ---------- */
// Was der Trainer zum letzten eigenen Zug sagt. Bis zum nächsten steht es in seiner Blase (pop).
let drillWort = '';
// Lob gibt es nur, wo die Erklärung fehlt: beim selbstständigen Spielen. Nach dem letzten Zug kommt sie gleich.
function drillGut() {
  const o = olActive();
  drillWort = coOnL() && o?.stage === 'recall' && ply < olLimit() ? vlPick(coach(), 'pr') : '';
}
// Nennt den gezogenen Zug, nicht den gesuchten. Kommt er später noch, sagt der Trainer das.
function drillFalsch(von, nach) {
  const m = HAS_CHESS && new Chess(lineFullFen(line, ply)).move({ from: von, to: nach, promotion: 'q' });
  drillWort =
    m && olSpaeter(line, ply, von + nach)
      ? T('ol.later', { m: de(m.san) })
      : lehrSie(`${m ? de(m.san) : nach} ist nicht der Theoriezug. Versuch es nochmal.`);
  // Auch derselbe Fehler gleich noch einmal ist zu hören.
  VLB.seen = { ...VLB.seen, coach: '' };
}
const myDrill = () => mode == 'drill' && ply < olEnde() && (ply % 2 == 0) == (side == 'w');
function autoDrill() {
  if (mode != 'drill') return;
  const o = olActive(),
    end = olEnde();
  if (ply < end && !myDrill()) {
    ply++;
    draw();
  }
  if (ply < end) return;
  if (o) {
    olFinish();
    return;
  }
  if (!autoDrill.k || autoDrill.k != line.name + ply + errs) {
    autoDrill.k = line.name + ply + errs;
    coFly(errs == 0 && !openingHints ? 'begeistert' : 'stolz', (line.uci[ply - 1] || '').slice(2, 4), {
      text: errs == 0 && !openingHints ? L2('Fehlerfrei durch!', 'Flawless!') : L2('Geschafft!', 'Done!'),
    });
  }
  lineDone(errs == 0 && !openingHints);
  let hs = '';
  try {
    hs = hjTrainSay('line');
  } catch (e) {
    stErr(e);
  }
  msg(
    (errs == 0 && !openingHints
      ? olT('Perfekt – ohne Fehler und Hinweise.', 'Perfect — without mistakes or hints.')
      : olT('Geschafft – Fehler: {e}, Hinweise: {h}.', 'Completed — mistakes: {e}, hints: {h}.')
          .replace('{e}', errs)
          .replace('{h}', openingHints)) + (hs ? ' ' + coach().n + ': „' + hs + '“' : ''),
    'ok',
  );
}

/* ---------- Spielen ---------- */
function bookMatches() {
  const h = game.history({ verbose: true });
  return h.every((m, i) => i < line.uci.length && line.uci[i].slice(0, 4) == m.from + m.to);
}
function spSave() {
  try {
    if (view != 'spiel' || SPV.sel || mode != 'play' || !game || !chosen()) return;
    const h = game.history({ verbose: true });
    if (!h.length || game.game_over() || PG.over) {
      ls.set('ot-spsave', '');
      return;
    }
    ls.set(
      'ot-spsave',
      JSON.stringify({
        c: SP.c,
        side,
        notes: game.__notes,
        live: game.__live,
        times: game.__times,
        owner: window.__NC?.uid || '',
        practice: game.__odds || (game.__learn ? 'learn' : undefined),
        m: h.map(x => x.from + x.to + (x.promotion || '')),
        ck: { w: ckLeft('w'), b: ckLeft('b') },
        tc: CK.tc,
        say: SP.say || '',
        alt: svSichern(),
        rv: typeof RV != 'undefined' && RV.active == SP.c ? 1 : 0,
        rvb: typeof RV != 'undefined' && RV.id == SP.c ? RV.b : 0,
        wce: WCD.run?.e,
        ts: Date.now(),
      }),
    );
  } catch (e) {
    stErr(e);
  }
}
window.addEventListener('pagehide', () => {
  try {
    spSave();
  } catch (e) {
    stErr(e);
  }
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden)
    try {
      spSave();
    } catch (e) {
      stErr(e);
    }
});
function spLoad() {
  try {
    const R = JSON.parse(ls.get('ot-spsave', '') || 'null');
    if (!R || !R.m || !R.m.length || Date.now() - R.ts > 14 * 864e5) return null;
    if (!allOpp().some(c => c.id == R.c)) return null;
    return R;
  } catch (e) {
    return null;
  }
}
function afterMove() {
  setTimeout(spSave, 0);
  const wasBook = book;
  book = book && bookMatches();
  if (wasBook && !book) msg('Hauptvariante verlassen – ab jetzt spielt der Computer frei.');
  if (game.game_over()) {
    thinking = false;
    try {
      ls.set('ot-spsave', '');
    } catch (e) {
      stErr(e);
    }
    if (view == 'spiel') SP.say = endSay(curChar());
    draw();
    if (view == 'spiel' && game.in_checkmate())
      try {
        fxScene(game.turn() == side ? 'jubel' : 'matt');
      } catch (e) {
        stErr(e);
      }
    endMsg();
    if (view == 'spiel') finishTrainerGame();
    if (view == 'spiel' && SP.c == 'schatten') shDebrief();
    return true;
  }
  return false;
}
function endMsg() {
  setTimeout(() => {
    if (mode == 'play' && view != 'spiel' && game && game.game_over())
      $('msg').textContent += ' Tipp: „Analysieren“ zeigt deine Fehler in dieser Eröffnung.';
  }, 0);
  if (game.in_checkmate())
    msg(
      game.turn() == side ? `Matt – ${view == 'spiel' ? curChar().n : 'der Computer'} gewinnt.` : 'Matt – du gewinnst!',
      game.turn() == side ? 'bad' : 'ok',
    );
  else if (game.in_stalemate()) msg('Patt – remis.');
  else if (game.in_threefold_repetition()) msg('Dreifache Wiederholung – remis.');
  else if (game.insufficient_material()) msg('Zu wenig Material – remis.');
  else msg('Remis.');
}
function computer() {
  if (!game || game.game_over() || PG.over) return;
  thinking = true;
  draw();
  if (view == 'spiel') {
    charMove();
    return;
  }
  const n = game.history().length;
  if (book && n < line.uci.length) {
    const u = line.uci[n],
      t0 = performance.now(),
      g0 = game;
    setTimeout(() => {
      if (mode != 'play' || game !== g0) return;
      game.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
      trace(`Computer: Buchzug aus der Hauptvariante · ${Math.round(performance.now() - t0)} ms`);
      thinking = false;
      if (!afterMove()) draw();
    }, 450);
    return;
  }
  if (book && n >= line.uci.length) {
    book = false;
    msg('Ende der Hauptvariante – ab jetzt spielt der Computer frei.');
  }
  think(game.fen(), 1100, mv => {
    if (mode != 'play' || !game) return;
    game.move({ from: mv.from, to: mv.to, promotion: mv.promotion || 'q' });
    thinking = false;
    if (!afterMove()) draw();
  });
}
/* ---------- Spiel gegen Charaktere ---------- */
const CHARS = [
  {
    id: 'lotte',
    e: '🐣',
    n: 'Lotte',
    elo: 600,
    d: 'Das schnellste Mädchen von Bauernhain. Holt gern früh die Dame raus und übersieht hängende Figuren.',
    ow: ['Italienisch', 'Wiener Partie'],
    ob: ['Philidor', 'Skandinavisch', 'Englund-Gambit'],
    bl: 0.35,
    ms: 150,
  },
  {
    id: 'ben',
    e: '🗡️',
    n: 'Ben',
    elo: 900,
    d: 'Der Ritter von der Gambit-Brücke. Liebt Gambits und den schnellen Angriff auf den König.',
    ow: ['Königsgambit', 'Schottisch', 'Italienisch'],
    ob: ['Albin-Gegengambit', 'Benko-Gambit', 'From-Gambit', 'Skandinavisch'],
    bl: 0.2,
    ms: 300,
  },
  {
    id: 'mira',
    e: '🛡️',
    n: 'Mira',
    elo: 1200,
    d: 'Hüterin der geduldigen Festung. Tauscht gern ab und wartet auf deine Fehler.',
    ow: ['London-System', 'Damengambit'],
    ob: ['Französisch', 'Caro-Kann', 'Slawisch'],
    bl: 0.1,
    ms: 600,
  },
  {
    id: 'kai',
    e: '⚡',
    n: 'Kai',
    elo: 1500,
    d: 'Der Blitz vom Donnerpass. Sucht scharfe Stellungen und schlägt in einem einzigen Moment zu.',
    ow: ['Spanisch', 'Schottisch', 'Vierspringerspiel'],
    ob: ['Sizilianisch', 'Königsindisch', 'Grünfeld'],
    bl: 0.04,
    ms: 1000,
  },
  {
    id: 'vera',
    e: '♟️',
    n: 'Vera',
    elo: 1900,
    d: 'Die Wanderin auf dem langen Weg. Sammelt kleine Vorteile und spielt sauber zu Ende.',
    ow: ['Damengambit', 'Katalanisch', 'Englisch (1.c4)', 'Réti (1.Sf3)'],
    ob: ['Nimzo-Indisch', 'Damenindisch', 'Caro-Kann', 'Russisch (Petrow)'],
    sf: 6,
    ms: 800,
  },
  {
    id: 'turm',
    e: '🏰',
    n: 'Turmalin',
    elo: 2400,
    d: 'Der Meister im Turm hinter den Nebelbergen. Spielt fast immer den stärksten Zug.',
    ow: ['Spanisch', 'Katalanisch'],
    ob: ['Sizilianisch', 'Nimzo-Indisch', 'Grünfeld'],
    sf: 20,
    ms: 1500,
  },
  {
    id: 'schatten',
    e: '👤',
    n: 'Dein Schatten',
    elo: 1300,
    d: 'Spielt wie du an deinem schlechtesten Tag.',
    ow: ['Italienisch', 'Schottisch'],
    ob: ['Sizilianisch', 'Französisch'],
    bl: 0.08,
    ms: 700,
    hid: true,
  },
];
const SP = { c: ls.get('ot-char', ''), say: '', said: {}, bots: [], res: {}, poll: null };
/* Lösungsquote: grün = ohne Hilfe, gelb = mit Hilfe, rot = nicht gelöst (Durchschnitt) */
function pzScore(s) {
  if (!s || !s.pz) return null;
  const done = (s.ok || 0) + (s.retry || 0) + (s.fail || 0);
  if (done < s.pz) return { done, pz: s.pz, partial: true };
  const avg = (2 * (s.ok || 0) + (s.retry || 0)) / s.pz;
  return { done, pz: s.pz, col: avg >= 1.5 ? ART.success : avg >= 0.75 ? ART.gold : ART.error };
}
function chkDot(s) {
  const r = pzScore(s);
  if (!r) return `<span class="chkd" data-ui="muted-status" title="noch nicht gelöst">·</span>`;
  if (r.partial) return `<span class="chkd" data-ui="muted-status" title="${r.done}/${r.pz}">…</span>`;
  return `<span class="chkd" data-ui="background" style="--ui-background:${r.col}">${icon('check')}</span>`;
}
const markRead = key => {
  try {
    const a = JSON.parse(ls.get(key, '[]'));
    return new Set(Array.isArray(a) ? a : []);
  } catch (e) {
    return new Set();
  }
};
const FAVS = markRead('ot-favs'),
  ARCH = markRead('ot-arch');
function botChar(b) {
  const p = b.profile || {},
    fw = (p.fav_w || []).map(x => x[0]),
    fb = (p.fav_b || []).map(x => x[0]);
  return {
    id: 'b' + b.id,
    bot: b.id,
    e: '👤',
    n: b.name,
    elo: p.elo || 0,
    status: b.status,
    progress: b.progress,
    msg: b.msg,
    site: b.site,
    d: p.analysis ? prepEvidence(p) : '',
    sub: p.elo ? `${spSite(b.site)}${p.speed ? ' ' + p.speed : ''} · ${p.games} Partien (${p.span || ''})` : '',
    fav: [
      ...fw.slice(0, 2).map(x => T('pick.white') + ' · ' + x),
      ...fb.slice(0, 2).map(x => T('pick.black') + ' · ' + x),
    ],
    ow: [],
    ob: [],
  };
}
// Weitere Gegner, zum Beispiel die Weltmeister nach der Geschichte (47b-herausforderung.js)
const OPP_MORE = [];
const allOpp = () => [
  ...SP.bots.map(botChar).map(mergeChar),
  ...customChars().map(mergeChar),
  ...CHARS.map(mergeChar),
  ...OPP_MORE.flatMap(f => f()),
];
const chosen = () => !!SP.c && allOpp().some(c => c.id == SP.c && (!c.bot || c.status == 'ready') && !hjLocked(c.id));
const curChar = () =>
  allOpp().find(c => c.id == SP.c && (!c.bot || c.status == 'ready') && !hjLocked(c.id)) ||
  mergeChar(CHARS.find(c => !hjLocked(c.id)) || CHARS[0]);
const oppLabel = c => (c.bot ? `${c.n}-Bot (≈${c.elo})` : `${c.n} (≈${c.elo})`);
function prepEvidence(P) {
  const a = P.analysis || {};
  const facts = [T('lp.sample', { g: a.analysed || 0, n: a.moves || 0 })];
  for (const t of (P.traits || []).slice(0, 3)) {
    const key = [
      'captures',
      'checks',
      'early_queen',
      'castle_long',
      'castle_ply',
      'eroeffnung',
      'mittelspiel',
      'endspiel',
    ].indexOf(t.key);
    if (key < 0) continue;
    const fmt = x => (t.key === 'castle_ply' ? Number(x).toFixed(1) : Math.round(x * 100) + ' %');
    facts.push(
      T('lp.metrics').split(' · ')[key] +
        ' ' +
        fmt(t.value) +
        (t.z > 0 ? ' ↑ ' : ' ↓ ') +
        fmt(t.mean) +
        ' (' +
        t.band +
        ', n=' +
        t.n +
        ')',
    );
  }
  if (!P.traits?.length) facts.push(T('lp.noNorm'));
  return facts.join(' · ');
}
async function loadBots() {
  if (!window.__SERVER || typeof api != 'function') return;
  try {
    const j = await api('/api/bots');
    if (j && Array.isArray(j.bots)) SP.bots = j.bots;
    if (j && j.engines) SP.engines = j.engines;
  } catch (e) {
    $('bmsg').textContent = 'Bots nicht verfügbar: ' + e.message;
  }
  if (view == 'spiel') {
    spBotsUpdate();
  } else if (spSeite()) spBotsUpdate();
  if (view == 'gegner') {
    const w = ls.get('ot-gegner', '');
    if (w && (!PR.c || PR.c.id != w) && gegnerList().some(c => c.id == w)) openPrep(w);
    else renderGegner();
  }
  pfPaint();
  // Die Seite eines Weltmeisters zeigt den Stand beim Nachbauen (66f-champions.js, lädt erst nach „Heute“).
  if (typeof chpTick === 'function') chpTick();
  clearTimeout(SP.poll);
  if (SP.bots.some(b => b.status == 'queued' || b.status == 'running')) SP.poll = setTimeout(loadBots, 3000);
}
/* 1.76.0 (03): Auftrag senden. Fehler vor der Vergabe einer Bot-ID bleiben im Dialog (Eingabe bleibt stehen),
   gescheiterte Aufträge erscheinen an der Zeile. Doppelte Klicks lösen nur einen Auftrag aus. */
async function makeBot(site, name, o = {}) {
  const k = site + ':' + String(name).toLowerCase(),
    msg = t => {
      const m = $('bmsg');
      if (m && !o.row) m.textContent = t;
      else if (o.row) spSay(t);
    };
  if (SPV.sent[k]) return false;
  if (SPV.eng === 'off') {
    msg(T('sp.engOff'));
    return false;
  }
  SPV.sent[k] = 1;
  spEngPaint();
  msg(T('sp.sending'));
  try {
    await api('/api/bots', { method: 'POST', body: JSON.stringify({ site, name }) });
    msg(T('sp.sent', { n: name }));
    log('Bot', `Bau gestartet: ${name} (${site})`);
    await loadBots();
    // Erneut nachgebaut heißt: wieder in der Liste.
    const again = pfBot({ site, name });
    if (again && ARCH.has('b' + again.id)) {
      mkArch('b' + again.id, false);
      mkRefresh();
    }
    return true;
  } catch (e) {
    const s = e.status;
    if (s === 503) {
      SPV.eng = 'off';
      msg(T('sp.engOff'));
    } else if (s === 429) {
      const d = new Date(Date.now() + 864e5);
      msg(T('sp.limit', { d: d.toLocaleDateString(LANG || 'de', { weekday: 'long', day: 'numeric', month: 'long' }) }));
    } else if (s === 400) msg(T('sp.badName'));
    else if (s === 409) msg(T('sp.tooMany'));
    else if (!s) msg(T('sp.offline'));
    else msg(T('sp.failedNow'));
    return false;
  } finally {
    delete SPV.sent[k];
    spEngPaint();
  }
}
async function loadOppResults() {
  if (!window.__SERVER || typeof api != 'function') return;
  try {
    const j = await api('/api/games?source=trainer&limit=100');
    const m = {};
    const rec = {},
      games = {},
      last = {};
    j.games.forEach(g => {
      const nm = (g.my_color == 'w' ? g.black : g.white) || '';
      const k = nm.split(' (≈')[0];
      (m[k] = m[k] || []).push(g.summary);
      (games[k] ||= []).push(g);
      last[k] ||= { r: g.result, me: g.my_color, at: g.played_at };
      // Bilanz nur aus gespeicherten Ergebnissen. Unklare Ergebnisse zählen nicht.
      const r = g.result,
        me = g.my_color,
        x = rec[k] || (rec[k] = { w: 0, d: 0, l: 0 });
      if (r === '1/2-1/2') x.d++;
      else if (r === '1-0' || r === '0-1') x[(r === '1-0') === (me === 'w') ? 'w' : 'l']++;
    });
    SP.res = m;
    SP.gegen = games; // je Gegner, neueste zuerst
    SP.rec = rec;
    SP.last = last;
    SP.recent = [
      ...new Set(j.games.map(g => ((g.my_color == 'w' ? g.black : g.white) || '').split(' (≈')[0]).filter(Boolean)),
    ];
    if (view == 'spiel') renderChars();
  } catch (e) {
    stErr(e);
  }
}
