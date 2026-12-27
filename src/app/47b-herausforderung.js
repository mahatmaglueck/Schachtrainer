/* ================= Die Weltmeister fordern dich heraus =================
   Wunsch von René, 27.12.2026: Wer die Geschichte zu Ende gespielt hat, trifft die Weltmeister der Reihe nach, von Steinitz bis Sindarov.
   Etwa einmal pro Woche meldet sich der Nächste in „Heute“, als allerletzte Karte. „Jetzt nicht“ kostet nichts. Unter „Spielen → Bots“ wartet er immer.
   Er ist nur etwas stärker als du, eröffnet aber wie sein Vorbild. Sind alle besiegt, beginnt die nächste Runde, etwas stärker.
   Zustand: HJ.s.wc = {won: {tal: Siege}, next: ab wann der Nächste fragt}. WCD.run hält die Stärke der laufenden Partie fest. */
/* Kennung, Name, Jahr des ersten Titels wie in lib/Service/Champions.php (tests/inhalte_test.py vergleicht beides), dann
   Eröffnungen mit Weiß und Schwarz. Sie gelten nur, solange seine echten Partien nicht geladen sind (wcBook). */
const WC_ALL = [
  ['steinitz', 'Wilhelm Steinitz', 1886, 'Wiener Partie|Königsgambit', 'Offene Spiele (1…e5)|Damengambit abgelehnt'],
  ['lasker', 'Emanuel Lasker', 1894, 'Spanisch', 'Offene Spiele (1…e5)|Damengambit abgelehnt'],
  ['capablanca', 'José Raúl Capablanca', 1921, 'Damengambit|Spanisch', 'Offene Spiele (1…e5)|Damengambit abgelehnt'],
  ['alekhine', 'Alexander Alekhine', 1927, 'Damengambit|Spanisch', 'Aljechin|Damengambit abgelehnt'],
  ['euwe', 'Max Euwe', 1935, 'Damengambit', 'Offene Spiele (1…e5)|Slawisch'],
  ['botvinnik', 'Mikhail Botvinnik', 1948, 'Damengambit|Englisch (1.c4)', 'Französisch|Caro-Kann|Slawisch'],
  ['smyslov', 'Vasily Smyslov', 1957, 'Spanisch|Englisch (1.c4)', 'Offene Spiele (1…e5)|Grünfeld|Slawisch'],
  ['tal', 'Mikhail Tal', 1960, 'Königsbauer (1.e4) allgemein', 'Sizilianisch|Benoni|Nimzo-Indisch'],
  ['petrosian', 'Tigran Petrosian', 1963, 'Damengambit|Englisch (1.c4)', 'Französisch|Caro-Kann|Damengambit abgelehnt'],
  ['spassky', 'Boris Spassky', 1969, 'Königsgambit|Spanisch', 'Offene Spiele (1…e5)|Damengambit abgelehnt'],
  ['fischer', 'Bobby Fischer', 1972, 'Spanisch|Königsbauer (1.e4) allgemein', 'Sizilianisch|Königsindisch|Grünfeld'],
  ['karpov', 'Anatoly Karpov', 1975, 'Spanisch|Damengambit', 'Caro-Kann|Damenindisch|Nimzo-Indisch'],
  ['kasparov', 'Garry Kasparov', 1985, 'Damengambit|Schottisch', 'Sizilianisch|Königsindisch|Grünfeld'],
  [
    'khalifman',
    'Alexander Khalifman',
    1999,
    'Königsbauer (1.e4) allgemein|Réti (1.Sf3)',
    'Sizilianisch|Damengambit abgelehnt',
  ],
  ['kramnik', 'Vladimir Kramnik', 2000, 'Réti (1.Sf3)|Katalanisch', 'Russisch (Petrow)|Slawisch'],
  ['anand', 'Viswanathan Anand', 2000, 'Spanisch|Königsbauer (1.e4) allgemein', 'Sizilianisch|Slawisch'],
  ['ponomariov', 'Ruslan Ponomariov', 2002, 'Königsbauer (1.e4) allgemein', 'Offene Spiele (1…e5)|Damenindisch'],
  ['kasimdzhanov', 'Rustam Kasimdzhanov', 2004, 'Königsbauer (1.e4) allgemein|Damengambit', 'Sizilianisch|Slawisch'],
  ['topalov', 'Veselin Topalov', 2005, 'Damengambit|Katalanisch', 'Sizilianisch|Slawisch'],
  ['carlsen', 'Magnus Carlsen', 2013, 'Spanisch|Damengambit', 'Offene Spiele (1…e5)|Damengambit abgelehnt'],
  ['ding', 'Ding Liren', 2023, 'Damengambit|London-System', 'Offene Spiele (1…e5)|Nimzo-Indisch'],
  ['gukesh', 'Gukesh Dommaraju', 2024, 'Damengambit|Katalanisch', 'Offene Spiele (1…e5)|Grünfeld'],
  [
    'sindarov',
    'Javokhir Sindarov',
    2026,
    'Königsbauer (1.e4) allgemein|Damenbauer (1.d4) allgemein',
    'Offene Spiele (1…e5)|Damengambit abgelehnt',
  ],
].map(([id, n, y, w, b]) => ({ id, n, y, ow: w.split('|'), ob: b.split('|') }));
const WCD = { run: null, games: new Map() },
  WC_WAIT = 7 * 864e5;
const wcShort = id => id[0].toUpperCase() + id.slice(1);
// Bild eines Weltmeisters: inhalte/weltmeister/. Ohne Bild bleibt die Krone.
const wcArt = (id, more) => (BILD_WM.includes(id) ? { scene: 'wm-' + id, ...more } : { ic: 'crown' });
function wcState() {
  const S = HJ.s;
  if (!S.wc || Array.isArray(S.wc)) S.wc = {};
  // Der Server macht aus einem leeren {} manchmal [].
  if (!S.wc.won || Array.isArray(S.wc.won)) S.wc.won = {};
  return S.wc;
}
const wcWins = id => HJ.s.wc?.won?.[id] || 0;
const wcBeaten = () => WC_ALL.filter(c => wcWins(c.id)).length;
// Erst nach der letzten Szene der Geschichte. In einer neuen Reise bleibt es dabei.
const wcOn = () => !!(HJ.s.done?.heim1 || HJ.s.ngp || wcBeaten());
const wcRound = () => Math.min(...WC_ALL.map(c => wcWins(c.id)));
const wcNow = () => (wcOn() ? WC_ALL.find(c => wcWins(c.id) === wcRound()) : null);
/* 100 Elo mehr als du, je weitere Runde 50 dazu. Verlierst du, sinkt deine Zahl und damit auch seine. */
function wcElo(id) {
  if (WCD.run?.id === id && view === 'spiel' && mode === 'play' && !SPV.sel) return WCD.run.e;
  const me = hjEloOwn() || hjRating() || 800;
  return Math.max(400, Math.min(2800, Math.round((me + 100 + 50 * wcRound()) / 50) * 50));
}
// Als Gegner gibt es den, der gerade dran ist, und alle, die du schon besiegt hast (für Partieende und Verlauf).
function wcChars() {
  const now = wcNow();
  if (!now) return [];
  return WC_ALL.filter(c => c === now || wcWins(c.id)).map(c => {
    const elo = wcElo(c.id);
    return {
      id: 'wc:' + c.id,
      wc: c.id,
      e: '♛',
      n: c.n,
      elo,
      sf: elo >= 1800 ? Math.max(0, Math.min(20, Math.round((elo - 1500) / 45))) : undefined,
      sub: T('chp.since', { y: c.y }),
      d: '',
      ow: c.ow,
      ob: c.ob,
      say: null,
      hid: c !== now,
    };
  });
}
OPP_MORE.push(wcChars);
/* Sein nächster Zug aus einer seiner echten WM-Partien. Der Server hat sie geladen, sonst gelten die Eröffnungen oben. */
function wcLoad(id) {
  if (WCD.games.has(id) || !window.__SERVER || typeof api !== 'function') return;
  WCD.games.set(id, []);
  api('/api/champions/' + id)
    .then(d => {
      if (Array.isArray(d?.games)) WCD.games.set(id, d.games);
    })
    .catch(e => {
      WCD.games.delete(id);
      stErr(e);
    });
}
function wcBook(id) {
  const h = game.history(),
    him = side === 'w' ? 'b' : 'w';
  if (h.length > 23 || game.__odds) return null;
  const next = (WCD.games.get(id) || [])
    .filter(g => g.me === him)
    .map(g => g.s.split(' ', h.length + 1))
    .filter(s => s.length > h.length && h.every((m, i) => m === s[i]));
  if (!next.length) return null;
  const m = new Chess(game.fen()).move(next[Math.floor(Math.random() * next.length)][h.length]);
  return m && { u: m.from + m.to + (m.promotion || ''), l: null };
}
{
  const s0 = setMode;
  setMode = function (m, fresh, practice) {
    if (m === 'play' && view === 'spiel' && fresh)
      try {
        const id = String(SP.c).startsWith('wc:') ? SP.c.slice(3) : '',
          R = SPV.res ? SP.resume : null;
        WCD.run = null;
        if (id) {
          WCD.run = { id, e: R?.wce || wcElo(id) };
          wcLoad(id);
        }
      } catch (e) {
        stErr(e);
      }
    return s0.apply(this, arguments);
  };
}
{
  const ce = coEnd;
  coEnd = function () {
    const r = ce.apply(this, arguments);
    try {
      wcAfter();
    } catch (e) {
      stErr(e);
    }
    return r;
  };
}
function wcAfter() {
  const id = curChar().wc;
  // Mit Vorgabe oder im Lernmodus gewonnen zählt nicht.
  if (!id || view !== 'spiel' || !game || game.__wc || game.__odds || game.__learn || wcNow()?.id !== id) return;
  const res = hjEloRes();
  if (!res) return;
  game.__wc = 1;
  wcState().next = Date.now() + WC_WAIT;
  hjSave();
  if (res !== (side === 'w' ? '1-0' : '0-1')) return;
  wcState().won[id] = wcWins(id) + 1;
  HJ.s.xp = (HJ.s.xp || 0) + 25;
  hjSave();
  const last = wcWins(id) === wcRound();
  hjToast(
    last ? T('wc.all', { m: WC_ALL.length }) : T('wc.won', { n: wcShort(id), k: wcBeaten(), m: WC_ALL.length }),
    25,
  );
}

/* ---------- Karte in „Heute“: nach allen anderen Herausforderungen ---------- */
function wcCard() {
  const c = Date.now() >= (HJ.s.wc?.next || 0) && wcNow(),
    id = c && 'wc:' + c.id;
  if (!c || spRaw()?.c === id) return null;
  const k = wcBeaten(),
    elo = spElo(spOpp(id)),
    p = k ? T('wc.next', { k, m: WC_ALL.length }) : T('wc.first'),
    later = () => {
      wcState().next = Date.now() + WC_WAIT;
      hjSave();
    };
  return {
    id: 'wc',
    art: wcArt(c.id),
    who: id,
    ic: 'crown',
    rang: 5,
    line: T('wc.tag'),
    pic: BILD_WM.includes(c.id) ? 'wm-' + c.id : 'heim1',
    t: c.n,
    r: elo,
    p,
    body: `<section class="rvAsk" data-wc="${c.id}" aria-label="${esc(c.n)}"><p>${esc(p)}</p><p>${esc(T('chp.since', { y: c.y }))}</p>
 <div class="spbtns"><button type="button" class="btn pri" data-wcyes>${esc(T('rv.yes'))}</button><button type="button" class="btn" data-wcno>${esc(T('rv.no'))}</button></div></section>`,
    bind: el => {
      el.querySelector('[data-wcyes]').onclick = () => {
        later();
        TDL.open = null;
        wcReady(id);
      };
      el.querySelector('[data-wcno]').onclick = () => {
        later();
        tdCloseCard();
      };
    },
  };
}
// Einrichtung öffnen, der Fokus liegt auf dem Start.
function wcReady(id) {
  if (view !== 'spiel') goTab('spielen');
  SPV.ask = null;
  spSetup(id);
  setTimeout(() => $('spsetup').querySelector('[data-sp=go]')?.focus(), 0);
}

/* ---------- Sammlung im Profil ---------- */
function wcTile() {
  if (!wcOn()) return [];
  const last = WC_ALL.filter(c => wcWins(c.id)).at(-1);
  return [
    [
      'wc',
      T('chp.title'),
      '1',
      T('today.of', { n: wcBeaten(), m: WC_ALL.length }),
      last ? wcArt(last.id) : { ic: 'crown', n: '0' },
      null,
      () => wcPage(),
    ],
  ];
}
function wcPage() {
  const now = wcNow(),
    w = hjPage(
      'wcSet',
      esc(T('chp.title')),
      `<p class="hint">${esc(T('today.of', { n: wcBeaten(), m: WC_ALL.length }))}</p><ul class="tdShelf tdAll">${WC_ALL.map(
        c => {
          const won = wcWins(c.id);
          return tdCard({
            id: 'wc-' + c.id,
            attr: `data-wcset="${c.id}" translate="no"`,
            art: wcArt(c.id, { lock: !won && c !== now }),
            t: wcShort(c.id),
            r: c === now ? T('wc.tag') : won ? T('mt.won') : String(c.y),
            k: c === now ? T('wc.kurz') : '',
            done: !!won,
          });
        },
      ).join('')}</ul>`,
      null,
      T('pr.title'),
    );
  // Wer dran ist, wartet in der Einrichtung. Alle anderen öffnen ihre Seite.
  w.querySelectorAll('[data-wcset]').forEach(
    b =>
      (b.onclick = () => {
        const id = b.dataset.wcset;
        if (id !== now?.id) return cpOpen('wc:' + id);
        pgClear();
        wcReady('wc:' + id);
      }),
  );
}
