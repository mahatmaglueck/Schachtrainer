/* ================= Der Schachtrainer ohne Server =================
   In der Nextcloud beantwortet der Server die Anfragen unter api/… In der eigenständigen App tut das diese Datei, im Gerät selbst.
   Sie sitzt vor window.fetch, deshalb merkt die App keinen Unterschied und bleibt in beiden Fassungen dieselbe.
   Vorbild für jede Antwort ist der gleichnamige Weg in lib/Controller. Gespeichert wird in IndexedDB.

   Was es ohne Nextcloud nicht gibt (Freunde, Turniere, KI-Trainer, nachgebaute Spieler), antwortet leer oder mit 503, genau wie ein
   Server, auf dem es nicht eingerichtet ist. Damit kann die App schon umgehen. */
(() => {
  'use strict';
  const QUELLEN = ['lichess', 'chesscom', 'pgn', 'trainer'],
    ZUEGE = /^([a-h][1-8][a-h][1-8][qrbn]?)( [a-h][1-8][a-h][1-8][qrbn]?)*$/,
    HOECHSTENS = 5000,
    TAG = 86400;
  /* ---------- Speicher ---------- */
  const db = new Promise((ja, nein) => {
    const r = indexedDB.open('schachtrainer', 1);
    r.onupgradeneeded = () => {
      const d = r.result;
      d.createObjectStore('werte');
      const p = d.createObjectStore('partien', { keyPath: 'id', autoIncrement: true });
      p.createIndex('ext_id', 'ext_id', { unique: true });
      d.createObjectStore('taktik', { keyPath: 'pid' });
    };
    r.onsuccess = () => ja(r.result);
    r.onerror = () => nein(r.error);
  });
  // Ein Vorgang ist erst fertig, wenn er wirklich gespeichert ist.
  async function lager(name, art, fn) {
    const t = (await db).transaction(name, art);
    let wert;
    const fertig = new Promise((ja, nein) => {
      t.oncomplete = () => ja(wert);
      t.onerror = t.onabort = () => nein(t.error || new Error('Speichern hat nicht geklappt'));
    });
    const r = fn(t.objectStore(name));
    if (r) r.onsuccess = () => (wert = r.result);
    return fertig;
  }
  const lies = async (k, sonst = null) => (await lager('werte', 'readonly', s => s.get(k))) ?? sonst,
    merke = (k, v) => lager('werte', 'readwrite', s => s.put(v, k)),
    alle = name => lager(name, 'readonly', s => s.getAll());
  // Android und iOS dürfen den Speicher einer Webseite leeren, wenn der Platz knapp wird. Darum bitten wir, es nicht zu tun.
  navigator.storage?.persist?.().catch(() => {});

  /* ---------- Antworten ---------- */
  class Nein extends Error {
    constructor(status, text) {
      super(text);
      this.status = status;
    }
  }
  const jetzt = () => Math.floor(Date.now() / 1000),
    datum = (t = Date.now()) => {
      const d = new Date(t);
      return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(x => String(x).padStart(2, '0')).join('-');
    },
    objekt = x => !!x && typeof x === 'object' && !Array.isArray(x),
    ohneServer = () => {
      throw new Nein(503, 'Dafür braucht der Schachtrainer eine Nextcloud.');
    };

  /* ---------- Partien ---------- */
  const partien = async () =>
    (await alle('partien')).sort((a, b) => (b.played_at || 0) - (a.played_at || 0) || b.id - a.id);
  const LISTE = [
    'id',
    'source',
    'white',
    'black',
    'white_elo',
    'black_elo',
    'result',
    'time_control',
    'opening',
    'played_at',
    'my_color',
    'thumb',
    'summary',
  ];
  const nur = (g, felder) => Object.fromEntries(felder.map(k => [k, g[k] ?? null]));
  async function partieSichern(r, namen) {
    const text = (k, n) => (r[k] == null || r[k] === '' ? null : String(r[k]).slice(0, n)),
      ext = text('ext_id', 160);
    if (!r.pgn || r.pgn.length > 60000 || !ext) return [null, 'bad'];
    const alt = await lager('partien', 'readonly', s => s.index('ext_id').get(ext));
    if (alt) {
      if (!objekt(r.summary) || alt.summary) return [alt.id, 'dup'];
      await lager('partien', 'readwrite', s => s.put({ ...alt, summary: r.summary }));
      return [alt.id, 'upd'];
    }
    if ((await lager('partien', 'readonly', s => s.count())) >= HOECHSTENS) return [null, 'full'];
    const white = text('white', 200),
      black = text('black', 200),
      ich = n => !!n && namen.includes(n.toLowerCase());
    const id = await lager('partien', 'readwrite', s =>
      s.add({
        source: QUELLEN.includes(r.source) ? r.source : 'pgn',
        ext_id: ext,
        pgn: r.pgn,
        white,
        black,
        white_elo: text('white_elo', 32),
        black_elo: text('black_elo', 32),
        result: text('result', 32),
        time_control: text('time_control', 32),
        opening: text('opening', 200),
        played_at: Math.trunc(r.played_at) || jetzt(),
        my_color: ['w', 'b'].includes(r.my_color) ? r.my_color : ich(white) ? 'w' : ich(black) ? 'b' : null,
        thumb: text('thumb', 120),
        summary: objekt(r.summary) ? r.summary : null,
        uci: typeof r.uci === 'string' && r.uci.length <= 3000 && ZUEGE.test(r.uci) ? r.uci : null,
        analysis: null,
        comments: null,
        puzzles: null,
        created: jetzt(),
      }),
    );
    return [id, 'new'];
  }
  const meineNamen = async () => {
    const k = await lies('konten', {});
    return [k.lichess, k.chesscom, 'ich'].filter(Boolean).map(x => x.toLowerCase());
  };
  const voll = `Speicher voll (${HOECHSTENS} Partien). Bitte alte Partien löschen.`;

  /* ---------- Taktik: dieselbe Auswahl und Wertung wie lib/Service/Puzzles.php ---------- */
  const THEMEN = {
      fork: 'Gabel',
      pin: 'Fesselung',
      skewer: 'Spieß',
      discoveredAttack: 'Abzugsangriff',
      mateIn1: 'Matt in 1',
      mateIn2: 'Matt in 2',
      mateIn3: 'Matt in 3',
      backRankMate: 'Grundreihenmatt',
      sacrifice: 'Opfer',
      hangingPiece: 'Hängende Figur',
      trappedPiece: 'Gefangene Figur',
      deflection: 'Ablenkung',
      attraction: 'Hinlenkung',
      doubleCheck: 'Doppelschach',
      endgame: 'Endspiel',
      opening: 'Eröffnung',
      promotion: 'Umwandlung',
      defensiveMove: 'Verteidigung',
    },
    STUFEN = { leicht: [400, 1200], mittel: [1200, 1700], stark: [1700, 2200], profi: [2200, 3500] },
    LAENGEN = [2, 3, 5, 8];
  let geladen = null;
  // [Kennung, FEN, Züge, Wertung, Themen]. Die gesperrten Prüfstellungen nimmt schon bauen.py heraus.
  const aufgaben = () =>
    (geladen ||= Promise.all(['puzzles.json', 'puzzles-lang.json'].map(f => netz('data/' + f).then(r => r.json())))
      .then(L => [...new Map(L.flat().map(x => [x[0], x])).values()])
      .catch(e => {
        geladen = null;
        throw e;
      }));
  const laenge = z => z.trim().split(' ').length >> 1,
    alsAufgabe = x => ({ id: x[0], fen: x[1], moves: x[2], rating: x[3], themes: x[4] }),
    irgendeine = L => (L.length ? L[Math.floor(Math.random() * L.length)] : null),
    wertung = async () => ({ rating: 1200, n: 0, hist: {}, ...(await lies('taktik')) });
  async function naechste(q) {
    const thema = q.get('theme') || '',
      stufe = STUFEN[q.get('level')],
      zuege = +(q.get('moves') || 0);
    if (thema && !THEMEN[thema]) throw new Nein(400, 'Unbekanntes Thema');
    if (zuege && !LAENGEN.includes(zuege)) throw new Nein(400, 'Unbekannte Zugzahl');
    const [L, geloest, w] = await Promise.all([aufgaben(), alle('taktik'), wertung()]),
      schon = new Set(geloest.map(x => x.pid)),
      offen = (lo, hi, f) => L.filter(x => x[3] >= lo && x[3] <= hi && !schon.has(x[0]) && f(x)),
      passt = x => !thema || x[4].split(' ').includes(thema);
    // Eine Serie ohne Hilfe macht die nächste Aufgabe schwerer, ein Fehler etwas leichter.
    const letzte = geloest.sort((a, b) => b.ts - a.ts).slice(0, 12),
      sauber = x => x.ok && !x.help,
      bruch = letzte.findIndex(x => !sauber(x)),
      serie = bruch < 0 ? letzte.length : bruch,
      ziel = Math.trunc(w.rating) + (letzte.length && !sauber(letzte[0]) ? -60 : Math.min(300, 30 + serie * 40));
    let p = null;
    if (zuege)
      for (const weit of [150, 400, 4000]) {
        const M = offen(ziel - weit, ziel + weit, x => laenge(x[2]) === zuege).sort(
          (a, b) => Math.abs(a[3] - ziel) - Math.abs(b[3] - ziel),
        );
        if (M.length >= 6 || (M.length && weit === 4000)) {
          p = irgendeine(weit > 150 ? M.slice(0, 12) : M);
          break;
        }
      }
    else if (stufe) p = irgendeine(offen(...stufe, passt));
    else p = irgendeine(offen(ziel - 100, ziel + 150, passt)) || irgendeine(offen(ziel - 500, ziel + 550, passt));
    if (!p) throw new Nein(404, 'Keine passende Aufgabe mehr – anderes Thema oder andere Stufe wählen.');
    return {
      ...alsAufgabe(p),
      themes_de: p[4]
        .split(' ')
        .map(t => THEMEN[t])
        .filter(Boolean),
    };
  }
  async function gewertet(b) {
    const p = (await aufgaben()).find(x => x[0] === String(b.id || '')),
      w = await wertung();
    if (!p) throw new Nein(404, 'Aufgabe unbekannt');
    const ok = !!b.ok,
      help = !!b.help,
      outcome = !ok ? 'shown' : !help ? 'clean' : ['retry', 'clue', 'piece'].includes(b.outcome) ? b.outcome : null;
    if (await lager('taktik', 'readonly', s => s.get(p[0]))) return { rating: Math.round(w.rating), delta: 0 };
    const punkte = !ok ? 0 : !help ? 1 : outcome === 'clue' && !b.miss ? 0.5 : 0.25,
      neu = Math.max(400, w.rating + (w.n < 30 ? 40 : 20) * (punkte - 1 / (1 + 10 ** ((p[3] - w.rating) / 400))));
    await lager('taktik', 'readwrite', s =>
      s.add({ pid: p[0], ok, help, outcome, ts: jetzt(), themes: p[4], len: laenge(p[2]) }),
    );
    const hist = Object.fromEntries(
      Object.entries({ ...w.hist, [datum()]: Math.round(neu) })
        .sort()
        .slice(-180),
    );
    await merke('taktik', { rating: neu, n: w.n + 1, hist });
    return { rating: Math.round(neu), delta: Math.round(neu - w.rating) };
  }
  // Dieselbe Prüfzahl wie crc32() in PHP: Alle Geräte haben am selben Tag dasselbe Rätsel.
  function crc32(s) {
    let c = -1;
    for (const b of new TextEncoder().encode(s)) {
      c ^= b;
      for (let i = 0; i < 8; i++) c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1;
    }
    return ~c >>> 0;
  }

  /* ---------- Reisekalender: zusammenführen wie lib/Service/Calendar.php ---------- */
  function kalender(a, b) {
    const leer = { v: 1, rst: 0, base: false, seen: {}, days: {}, by: {} },
      o = { ...leer, ...a },
      n = { ...leer, ...b };
    if (o.rst !== n.rst) return o.rst > n.rst ? o : n;
    const hoch = (x, y) => {
      const z = { ...x };
      for (const [k, v] of Object.entries(y || {})) z[k] = Math.max(v, z[k] ?? 0);
      return z;
    };
    const tage = { ...o.days };
    for (const [t, x] of Object.entries(n.days || {})) tage[t] = hoch(tage[t], x);
    return {
      ...o,
      base: o.base || n.base,
      seen: hoch(o.seen, n.seen),
      days: Object.fromEntries(
        Object.entries(tage)
          .sort(([x], [y]) => (x < y ? -1 : 1))
          .slice(-3700),
      ),
      by: { ...n.by, ...o.by },
    };
  }

  /* ---------- Die Wege. Schlüssel: „METHODE pfad“, # steht für eine Zahl oder Kennung ---------- */
  const WEGE = {
    'GET me': async () => {
      const k = await lies('konten', {});
      return {
        user: { name: 'ich', lichess: k.lichess || null, chesscom: k.chesscom || null },
        games: await lager('partien', 'readonly', s => s.count()),
        claude: { enabled: false, provider: '', limit: 0, used: 0, tokens_in: 0, tokens_out: 0 },
        engine: { remote: false },
        nc: false,
      };
    },
    'PUT settings': async (_, b) => {
      const k = await lies('konten', {});
      for (const x of ['lichess', 'chesscom'])
        if (x in b) {
          const v = String(b[x] || '').trim();
          if (v && !/^[A-Za-z0-9_-]{2,30}$/.test(v)) throw new Nein(400, 'Ungültiger Benutzername für ' + x);
          k[x] = v;
        }
      await merke('konten', k);
      return { ok: true };
    },
    'GET imports': async () => ({ lichess: 0, chesscom: 0, ...(await lies('importe')) }),
    'PUT ui': async (_, b) => {
      const ui = { ...uiLesen(), t: jetzt() };
      for (const [k, v] of Object.entries(b)) {
        if (k === 'lichess' || k === 'chesscom') await WEGE['PUT settings'](null, { [k]: v });
        else if (k === 'prof' || k === 'pub') {
          const h = await lies('hero');
          if (h) await merke('hero', { ...h, [k]: k === 'prof' ? v === '1' : v !== '0' });
        } else ui[k] = String(v);
      }
      uiMerken(ui);
      return { ok: true };
    },

    'GET hero': async () => ({ me: { id: 'ich', name: uiLesen().name || '' }, hero: await lies('hero') }),
    'PUT hero': async (_, b) => {
      if (!objekt(b) || !Number.isFinite(+b.xp)) throw new Nein(400, 'Ungültige Daten');
      // was: Damit führt der Server die Stände mehrerer Geräte zusammen. Hier gibt es nur eines.
      const { was, ...h } = b,
        alt = await lies('hero');
      for (const k of ['pub', 'prof']) if (typeof alt?.[k] === 'boolean') h[k] = alt[k];
      await merke('hero', h);
      return { ok: true, last: h.last || 0 };
    },
    'GET hero/board': () => ({ list: [] }),
    'GET state': async () => {
      const o = {};
      for (const k of ['lm', 'endg', 'imp', 'lp']) o[k] = await lies('st_' + k, {});
      return o;
    },
    'PUT state': async (_, b) => {
      if (!['lm', 'endg', 'imp', 'lp'].includes(b.k) || !objekt(b.v)) throw new Nein(400, 'Ungültige Daten');
      await merke('st_' + b.k, b.v);
      return { ok: true, at: b.v.at || 0 };
    },
    'GET calendar': async () => ({ cal: await lies('kalender') }),
    'PUT calendar': async (_, b) => {
      if (!objekt(b)) throw new Nein(400, 'Ungültige Daten');
      await merke('kalender', kalender(await lies('kalender', {}), b));
      return { ok: true };
    },
    'GET chars': () => lies('figuren', {}),
    'PUT chars': async (_, b) => {
      await merke('figuren', b);
      return { ok: true };
    },

    'GET games': async q => {
      const von = Math.max(0, +(q.get('offset') || 0)),
        n = Math.min(100, Math.max(1, +(q.get('limit') || 30))),
        quelle = q.get('source'),
        L = (await partien()).filter(g => !QUELLEN.includes(quelle) || g.source === quelle);
      return { total: L.length, games: L.slice(von, von + n).map(g => nur(g, LISTE)) };
    },
    'POST games': async (_, b) => {
      if (!objekt(b.record)) throw new Nein(400, 'Partie fehlt');
      const [id, wie] = await partieSichern(b.record, await meineNamen());
      if (wie === 'full') throw new Nein(409, voll);
      if (wie === 'bad') throw new Nein(400, 'Das PGN enthält keine gültige Partie.');
      return { id, new: wie === 'new' };
    },
    'POST games/bulk': async (_, b) => {
      const c = { new: 0, dup: 0, upd: 0, skipped: Math.trunc(b.skipped) || 0 },
        namen = await meineNamen();
      for (const r of (Array.isArray(b.records) ? b.records : []).slice(0, 1000)) {
        const [, wie] = objekt(r) ? await partieSichern(r, namen) : [null, 'bad'];
        if (wie === 'full') throw new Nein(409, voll);
        c[wie === 'bad' ? 'skipped' : wie]++;
      }
      if (['lichess', 'chesscom'].includes(b.import?.source) && b.import.last_ts > 0)
        await merke('importe', { ...(await lies('importe', {})), [b.import.source]: Math.trunc(b.import.last_ts) });
      return c;
    },
    'GET games/pending': async q =>
      (await alle('partien'))
        .filter(g => !g.summary && g.my_color && !g.uci)
        .slice(0, Math.min(200, +(q.get('limit') || 100)))
        .map(g => nur(g, ['id', 'pgn'])),
    'POST games/uci': async (_, b) => {
      let saved = 0;
      for (const x of (b.items || []).slice(0, 200)) {
        const g = ZUEGE.test(x.uci || '') && (await lager('partien', 'readonly', s => s.get(+x.id)));
        if (!g) continue;
        await lager('partien', 'readwrite', s => s.put({ ...g, uci: x.uci }));
        saved++;
      }
      return { saved };
    },
    'GET games/#': async (q, b, id) => {
      const g = await lager('partien', 'readonly', s => s.get(+id));
      if (!g) throw new Nein(404, 'Partie nicht gefunden');
      return g;
    },
    'PUT games/#': async (q, b, id) => {
      const g = await WEGE['GET games/#'](q, b, id);
      for (const k of ['analysis', 'comments', 'puzzles', 'summary']) if (k in b) g[k] = b[k];
      if (['w', 'b'].includes(b.my_color)) g.my_color = b.my_color;
      if (typeof b.thumb === 'string' && b.thumb.length < 120) g.thumb = b.thumb;
      await lager('partien', 'readwrite', s => s.put(g));
      return { ok: true };
    },
    'DELETE games/#': async (q, b, id) => {
      await lager('partien', 'readwrite', s => s.delete(+id));
      return { ok: true };
    },

    'GET insights': async () => {
      const P = await partien(),
        T = await alle('taktik'),
        w = await wertung(),
        zahl = f => P.filter(g => !g.summary && f(g)).length,
        seit = jetzt() - 14 * TAG,
        recent = { n: 0, ok: 0 },
        older = { n: 0, ok: 0 },
        lengths = Object.fromEntries(LAENGEN.map(n => [n, 0])),
        themes = {};
      for (const r of T) {
        const ok = r.ok && !r.help ? 1 : 0,
          x = r.ts >= seit ? recent : older;
        x.n++;
        x.ok += ok;
        if (r.len in lengths) lengths[r.len] += ok;
        for (const t of (r.themes || '').split(' ').filter(t => THEMEN[t])) {
          themes[t] ||= { name: THEMEN[t], n: 0, ok: 0 };
          themes[t].n++;
          themes[t].ok += ok;
        }
      }
      return {
        // backend none: Es gibt keinen Server, der im Hintergrund auswertet. Das macht die App selbst.
        srv: {
          backend: 'none',
          sf: false,
          open: zahl(g => g.my_color),
          needUci: zahl(g => g.my_color && !g.uci),
          noColor: P.filter(g => !g.my_color).length,
          cron: '',
        },
        games: P.slice(0, 300).map(g => {
          const x = nur(g, [
            'id',
            'source',
            'white',
            'black',
            'result',
            'my_color',
            'played_at',
            'opening',
            'summary',
            'time_control',
          ]);
          if (!x.summary) return x;
          if ('err' in x.summary) return { ...x, summary: null, bad: true };
          const { ex, ...rest } = x.summary;
          return { ...x, summary: rest };
        }),
        tac: { rating: Math.round(w.rating), n: T.length, themes, lengths, recent, older, hist: w.hist },
      };
    },
    'GET mistakes': async q => {
      const art = q.get('type');
      if (!['hang', 'mated', 'mate', 'other'].includes(art)) throw new Nein(400, 'Unbekannte Fehlerart');
      return (await partien())
        .slice(0, 200)
        .flatMap(g =>
          (g.summary?.ex || [])
            .filter(e => e.t === art && e.fen && e.best)
            .map(e => ({ ...e, game: g.id, at: g.played_at, opp: g.my_color === 'w' ? g.black : g.white })),
        )
        .slice(0, Math.min(100, Math.max(1, +(q.get('limit') || 40))));
    },
    'GET shadow': async () => ({
      games: (await partien())
        .filter(g => g.my_color && g.uci && g.uci.split(' ').length >= 6)
        .slice(0, 300)
        .map(g => ({
          c: g.my_color,
          u: g.uci.split(' ').slice(0, 30).join(' '),
          r: g.result || '',
          ...(g.summary && !('err' in g.summary)
            ? {
                ph: g.summary.ph ?? null,
                mot: g.summary.mot ?? null,
                ex: (g.summary.ex || []).map(e => ({ fen: e.fen || '', pre: e.pre || '', t: e.t || '' })),
              }
            : {}),
        })),
    }),

    'GET tactics/status': async () => {
      const T = await alle('taktik'),
        outcomes = { clean: 0, retry: 0, clue: 0, piece: 0, shown: 0, legacy: 0 };
      for (const r of T) outcomes[r.outcome || (r.ok ? 'legacy' : 'shown')]++;
      return {
        count: (await aufgaben()).length,
        job: { running: false, progress: 100, msg: '', error: null },
        themes: THEMEN,
        levels: Object.keys(STUFEN),
        me: {
          rating: Math.round((await wertung()).rating),
          n: T.length,
          ok: T.filter(r => r.ok && !r.help).length,
          help: outcomes.clue + outcomes.piece,
          outcomes,
        },
      };
    },
    'POST tactics/load': () => ({ ok: true }),
    'GET tactics/next': naechste,
    'POST tactics/result': (_, b) => gewertet(b),

    'GET daily': async () => {
      const tag = datum(),
        ich = await lies('tagesraetsel', {}),
        L = (await aufgaben()).filter(x => x[3] >= 1150 && x[3] <= 1650).sort((a, b) => (a[0] < b[0] ? -1 : 1)),
        frisch = ich.d === tag || ich.d === datum(Date.now() - TAG * 1000);
      return {
        date: tag,
        p: L.length ? alsAufgabe(L[crc32('schachtrainer-' + tag) % L.length]) : null,
        me: ich.d === tag ? ich : null,
        streak: frisch ? ich.streak || 0 : 0,
        board: [],
      };
    },
    'POST daily': async (_, b) => {
      const tag = datum(),
        alt = await lies('tagesraetsel', {});
      if (alt.d === tag) return { ok: true, already: true };
      const streak = b.ok ? (alt.d === datum(Date.now() - TAG * 1000) && alt.ok ? alt.streak + 1 : 1) : 0;
      await merke('tagesraetsel', {
        d: tag,
        ok: !!b.ok,
        help: !!b.help,
        ms: Math.min(3600000, Math.max(0, Math.trunc(b.ms) || 0)),
        streak,
        best: Math.max(streak, alt.best || 0),
      });
      return { ok: true, streak };
    },

    // Gibt es nur mit Nextcloud oder mit Engine auf dem Server
    'GET inbox': () => ({ in: [], sent: [] }),
    'GET matches': () => [],
    'GET players': () => [],
    'GET bots': () => ({ bots: [], engines: {} }),
    'GET engines': () => ({}),
    'GET alerts': () => ({}),
    'GET lichess': () => ({}),
    'GET l10n': () => ({}),
    'GET content': () => ({ groups: [], items: [] }),
    'GET gm': () => ({ players: [], ready: false, state: 'none' }),
    'GET gm/line': () => ({ ready: false, plies: [], games: {} }),
    'GET gm/struct/#': () => ({ n: 0, games: [] }),
  };

  /* ---------- Einstellungen: Die App braucht sie schon beim Start, deshalb liegen sie griffbereit in localStorage ---------- */
  function uiLesen() {
    try {
      return JSON.parse(localStorage.getItem('st-ui')) || {};
    } catch (e) {
      return {};
    }
  }
  const uiMerken = ui => localStorage.setItem('st-ui', JSON.stringify(ui));

  /* ---------- Vor window.fetch ---------- */
  const netz = window.fetch.bind(window),
    json = (x, status = 200) =>
      new Response(JSON.stringify(x), { status, headers: { 'Content-Type': 'application/json' } });
  function weg(m, pfad) {
    if (Object.hasOwn(WEGE, m + ' ' + pfad)) return [WEGE[m + ' ' + pfad]];
    const i = pfad.lastIndexOf('/'),
      fn = i > 0 && Object.hasOwn(WEGE, m + ' ' + pfad.slice(0, i) + '/#') && WEGE[m + ' ' + pfad.slice(0, i) + '/#'];
    return fn ? [fn, decodeURIComponent(pfad.slice(i + 1))] : null;
  }
  window.fetch = async (u, o) => {
    const url = new URL(typeof u === 'string' ? u : u.url || String(u), document.baseURI),
      wo = new URL('.', document.baseURI).pathname;
    if (url.origin !== location.origin || !url.pathname.startsWith(wo + 'api/')) return netz(u, o);
    const m = (o?.method || 'GET').toUpperCase(),
      w = weg(m, url.pathname.slice(wo.length + 4));
    try {
      if (!w) ohneServer();
      let b = {};
      if (o?.body)
        try {
          b = JSON.parse(o.body);
        } catch (e) {
          throw new Nein(400, 'Ungültige Daten');
        }
      return json(await w[0](url.searchParams, b, w[1]));
    } catch (e) {
      if (!(e instanceof Nein)) console.error(e);
      return json({ detail: e.message }, e instanceof Nein ? e.status : 500);
    }
  };

  /* ---------- Was in der Nextcloud PageController.php mitgibt ---------- */
  const ui = uiLesen(),
    sprache = (ui.lang || navigator.language || 'de').slice(0, 2).toLowerCase();
  window.__GERAET = true;
  window.__NC = {
    rt: '',
    sf: 'js/stockfish-19-lite-single.js',
    // Mit ganzem Pfad: In einer CSS-Variable gälte er sonst ab dem Ordner der CSS-Datei.
    img: new URL('img/hero/', document.baseURI).pathname,
    audio: '',
    voices: {},
    voiceLang: sprache,
    stories: 'none',
    packs: [],
    news: null,
    pack: '',
    name: ui.name || '',
    ui: { planMinutes: '10', ...ui },
    settings: '',
    manage: '',
    lang: sprache,
    uid: '',
    talk: false,
    webroot: '',
    tb: true,
  };
})();
