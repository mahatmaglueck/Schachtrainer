/* ================= Stufen: schrittweise Heranführung neuer Spieler =================
   Nichts Gespieltes wird gesperrt – nur Zusatzbereiche erscheinen nach und nach, jeweils mit einer kurzen Szene.
   Stufe steigt durch Partien oder Reise-Fortschritt; nach 5 Partien ohne Fortschritt gibt es die nächste Stufe trotzdem. */
const STG = [
  null,
  {
    m: 'gustav',
    k: 'dorf1',
    g: 1,
    go: () => {
      if (view == 'spiel' && game && !thinking && game.history().length >= 4) {
        $('playan').click();
        return;
      }
      ls.set('ot-usub', 'game');
      goTab('ueben');
    },
    t: [
      'Lass uns ansehen, was eben passiert ist. Unter „Trainieren“ analysierst du jetzt Partien und suchst den besseren Zug. Deine gespeicherten Partien findest du im Profil unter „Meine Partien“.',
      'Let’s look at what just happened. Under “Train” you can now analyse games and hunt for the better move. Your saved games are in your profile under “My games”.',
    ],
    f: [
      ['🔍', 'Analyse deiner Partien', 'Analysis of your games'],
      ['🎯', 'Finde den besseren Zug', 'Find the better move'],
    ],
    l: [
      'Kommt nach deiner ersten Partie – Gustav zeigt es dir.',
      'Unlocks after your first game – Gustav will show you.',
    ],
  },
  {
    m: 'erna',
    k: 'dorf4',
    g: 3,
    go: () => {
      ls.set('ot-lsub', 'taktik');
      goTab('lernen');
    },
    t: [
      'Du spielst fleißig, Kind. Jetzt kommen kleine Rätsel dazu – und ein Tagesziel, damit du dranbleibst.',
      'You play diligently, child. Now come little puzzles – and a daily goal to keep you going.',
    ],
    f: [
      ['🧩', 'Taktik-Aufgaben', 'Tactics puzzles'],
      ['🔥', 'Tagesziel und Serie', 'Daily goal and streak'],
    ],
    l: [
      'Kommt nach drei Partien oder Kapitel 1 – Erna zeigt es dir.',
      'Unlocks after three games or chapter 1 – Erna will show you.',
    ],
  },
  {
    m: 'ben',
    k: 'bru1',
    go: () => goTab('trainer'),
    t: [
      'Du willst über meine Brücke? Dann such dir einen Trainer aus – und sammle Erfolge, damit alle sehen, was du draufhast!',
      'You want to cross my bridge? Then pick a coach – and collect achievements so everyone sees what you can do!',
    ],
    f: [
      ['👵', 'Trainer-Auswahl', 'Choice of coach'],
      ['🏅', 'Erfolge', 'Achievements'],
    ],
    l: ['Kommt in Kapitel 2 – Ben zeigt es dir.', 'Unlocks in chapter 2 – Ben will show you.'],
  },
  {
    m: 'theo',
    k: 'bru2',
    go: () => {
      ls.set('ot-lsub', 'endspiel');
      goTab('lernen');
    },
    t: [
      'Partien entscheiden sich im Endspiel. Ab jetzt trainieren wir das – und jede Woche gibt es eine Mission für dich.',
      'Games are decided in the endgame. From now on we train that – and every week there is a mission for you.',
    ],
    f: [
      ['♟️', 'Endspiele', 'Endgames'],
      ['🛡️', 'Wochenmission', 'Weekly mission'],
    ],
    l: ['Kommt mit Kapitel 3 – Theo zeigt es dir.', 'Unlocks with chapter 3 – Theo will show you.'],
  },
  {
    m: 'fridolin',
    k: 'gew2',
    go: () => {
      try {
        goPartien();
      } catch (e) {
        stErr(e);
      }
    },
    t: [
      'Ihre eigenen Partien verraten am meisten. Importieren Sie sie – Ihr Schatten wartet schon.',
      'Your own games reveal the most. Import them – your shadow is already waiting.',
    ],
    f: [['👤', 'Dein Schatten als Gegner', 'Your shadow as an opponent']],
    l: ['Kommt mit Kapitel 5 – Fridolin zeigt es dir.', 'Unlocks with chapter 5 – Fridolin will show you.'],
  },
  {
    m: 'vera',
    k: 'hoe2',
    go: () => {
      ls.set('ot-usub', 'gegner');
      goTab('ueben');
    },
    t: [
      'Gute Vorbereitung ist der halbe Weg. Bereite dich auf echte Spieler vor – und schick Freunden Rätsel.',
      'Good preparation is half the way. Prepare for real players – and send puzzles to friends.',
    ],
    f: [
      ['🎯', 'Gegner-Vorbereitung und Spieler nachbauen', 'Opponent preparation and rebuilding players'],
      ['✉️', 'Freunde und Rätsel verschicken', 'Friends and sending puzzles'],
      ['🧩', 'Tagesrätsel', 'Daily puzzle'],
    ],
    l: ['Kommt mit Kapitel 6 – Vera zeigt es dir.', 'Unlocks with chapter 6 – Vera will show you.'],
  },
];
/* Welche Bedienelemente zu welcher Stufe gehören */
const STG_EL = {
  '.tsub [data-u="game"]': 1,
  '.tsub [data-l="taktik"]': 2,
  '#tvc-cloud': 3,
  '#tdcoachname': 3,
  '#tvc-ach': 3,
  '#tvc-crest': 3,
  '#tvc-learning': 3,
  '#tvc-nar': 2,
  '.tsub [data-l="endspiel"]': 4,
  '.tsub [data-u="gegner"]': 6,
};
const stT = a => (HJ_DE() ? a[0] : trRaw(a[1]));
HJ_GATE.schatten = 'gew2';
function stgInit() {
  const S = HJ.s;
  if (!S || S.stgV != null) return;
  S.stgV = 1;
  const old = !!(S.pro || Object.keys(S.done || {}).length || (S.xp || 0) > 0 || (S.eloN || 0) > 0);
  S.stg = old ? 6 : 0;
  S.stgG = S.eloN || 0;
  S.stgQ = [];
  ls.set('ot-hero', JSON.stringify(S));
}
function stgAllOn() {
  return ls.get('ot-stgall', '0') == '1';
}
function stgAllSet(v) {
  ls.set('ot-stgall', v ? '1' : '0');
  if (v && HJ.s) HJ.s.stgQ = [];
}
function stgCur() {
  const S = HJ.s;
  if (!S || S.stgV == null || stgAllOn()) return 6;
  let r = 0;
  try {
    r = hjRating() || 0;
  } catch (e) {}
  return r >= 1400 ? 6 : Math.max(0, Math.min(6, S.stg || 0));
}
function stgCalc() {
  const S = HJ.s;
  if (!S || S.stgV == null || (S.stg || 0) >= 6) return;
  const g = S.eloN || 0,
    s0 = S.stg || 0;
  let s = s0;
  while (s < 6) {
    const n = STG[s + 1];
    if ((S.done || {})[n.k] || (n.g && g >= n.g)) s++;
    else break;
  }
  if (S.stgG == null) S.stgG = g;
  if (s == s0 && g - S.stgG >= 5) s++;
  if (s > s0) {
    S.stg = s;
    S.stgG = g;
    if (!stgAllOn()) {
      const nw = S.stgNew || [];
      for (const q in STG_EL) if (STG_EL[q] > s0 && STG_EL[q] <= s && !nw.includes(q)) nw.push(q);
      S.stgNew = nw;
    }
    if (!stgAllOn()) {
      const q = S.stgQ || [];
      for (let i = s0 + 1; i <= s; i++) if (!q.includes(i)) q.push(i);
      S.stgQ = q;
    }
    setTimeout(() => {
      stgApply();
      stgTick();
    }, 300);
  }
}
function stgMark() {
  for (const q in STG_EL)
    document.querySelectorAll(q).forEach(el => {
      if (el.dataset.stg != String(STG_EL[q])) {
        el.dataset.stg = STG_EL[q];
        el.dataset.stgk = q;
      }
    });
}
function stgApply() {
  stgMark();
  const s = stgCur();
  document.querySelectorAll('[data-stg]').forEach(el => {
    const lk = +el.dataset.stg > s;
    if (el.classList.contains('stgl') != lk) el.classList.toggle('stgl', lk);
    const nw = !lk && !stgAllOn() && (HJ.s.stgNew || []).includes(el.dataset.stgk);
    if (el.classList.contains('stgnew') != nw) el.classList.toggle('stgnew', nw);
  });
  const z = $('zstgall');
  if (z) z.checked = stgAllOn();
}
/* Freischaltungen stehen auf „Heute“ (tdNewsHTML). Unterwegs sagt nur ein kurzer Hinweis Bescheid, je Stufe einmal. */
let stgT = 0,
  stgSaid = 0;
function stgTick() {
  clearTimeout(stgT);
  const S = HJ.s,
    q = S && S.stgQ;
  if (!q || !q.length) return;
  if (stgCur() >= 6 && S.stg < 6) {
    S.stgQ = [];
    hjSave();
    return;
  }
  if (view === 'heute') {
    stgSaid = q[0];
    tdListPaint();
    return;
  }
  if (
    document.body.classList.contains('modal-on') ||
    $('hjpro') ||
    $('hjpspot') ||
    (view == 'spiel' && game && !game.game_over() && game.history().length)
  ) {
    stgT = setTimeout(stgTick, 3000);
    return;
  }
  if (stgSaid !== q[0]) {
    stgSaid = q[0];
    hjToast(T('today.news'), '');
  }
}
function stgToastOff() {
  const t = $('hjtoast');
  if (t) {
    t.classList.remove('on');
    HJ.tq = [];
    clearTimeout(t.t);
  }
}
/* Gesperrte Bereiche bleiben sichtbar; ein Tipp erklärt, wann sie kommen */
window.addEventListener(
  'click',
  e => {
    const nw = e.target.closest && e.target.closest('.stgnew[data-stgk]');
    if (nw) {
      HJ.s.stgNew = (HJ.s.stgNew || []).filter(k => k != nw.dataset.stgk);
      nw.classList.remove('stgnew');
      hjSave();
    }
    const el = e.target.closest && e.target.closest('.stgl[data-stg]');
    if (!el) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    const st = STG[+el.dataset.stg];
    if (st) hjToast('🔒 ' + stT(st.l), '');
  },
  true,
);
{
  let raf = 0;
  new MutationObserver(() => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      try {
        stgApply();
      } catch (e) {}
    });
  }).observe(document.body, { childList: true, subtree: true });
}
{
  const z = $('zstgall');
  if (z)
    z.onchange = () => {
      stgAllSet(z.checked);
      hjSave();
      stgApply();
    };
}
{
  const st = document.createElement('style');
  st.textContent = `.stgl{opacity:.42;filter:saturate(.3)}.stgl::after{content:'';display:inline-block;width:.8em;height:.8em;margin-left:var(--sp-1);vertical-align:-1px;background:currentColor;-webkit-mask:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2.2' stroke-linecap='round'%3E%3Crect x='5' y='11' width='14' height='10' rx='2'/%3E%3Cpath d='M8 11V8a4 4 0 0 1 8 0v3'/%3E%3C/svg%3E\") center/contain no-repeat;mask:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2.2' stroke-linecap='round'%3E%3Crect x='5' y='11' width='14' height='10' rx='2'/%3E%3Cpath d='M8 11V8a4 4 0 0 1 8 0v3'/%3E%3C/svg%3E\") center/contain no-repeat}.stgnew{animation:stgpulse 1.6s ease-in-out infinite;box-shadow:0 0 0 2px var(--art-amber54) inset;border-radius:var(--r-m)}.stgnew::after{content:' ✨';font-size:.8em}@keyframes stgpulse{0%,100%{background-color:color-mix(in srgb,var(--art-amber54) 10%,transparent)}50%{background-color:color-mix(in srgb,var(--art-amber54) 32%,transparent)}}@media (prefers-reduced-motion:reduce){.stgnew{animation:none;background-color:color-mix(in srgb,var(--art-amber54) 22%,transparent)}}.stglist{list-style:none;margin:calc(var(--sp-1) * 2.5) 0 var(--sp-3);padding:0;display:flex;flex-direction:column;gap:calc(var(--sp-1) * 1.5)}.stglist li{display:flex;gap:var(--sp-2);align-items:center;padding:var(--sp-2) calc(var(--sp-1) * 2.5);border-radius:var(--r-m);background:color-mix(in srgb,var(--mute) 10%,transparent)}.stglist li span{font-size:var(--fs-xl)}.stgallp{text-align:center;margin-top:calc(var(--sp-1) * 2.5)}`;
  document.head.appendChild(st);
}
try {
  stgInit();
  stgCalc();
  stgApply();
  setTimeout(stgTick, 2500);
} catch (e) {
  stErr(e);
}

/* Fortschritt zurücksetzen (⚙️-Menü): Reise, Elo, Erfolge, Serien, Lernfortschritt – gespeicherte Partien bleiben */
function stgResetAsk() {
  askBox(stT(['Fortschritt zurücksetzen', 'Reset progress']), {
    icon: 'warn',
    danger: true,
    yes: stT(['Zurücksetzen', 'Reset']),
    text: stT([
      'Reise, Elo, Erfolge, Serien und Lernfortschritt werden gelöscht – auf allen Geräten. Deine gespeicherten Partien bleiben. Das lässt sich nicht rückgängig machen.',
      'Journey, Elo, achievements, streaks and learning progress will be deleted – on all devices. Your saved games stay. This cannot be undone.',
    ]),
    run: async () => {
      clearTimeout(hjSaveT);
      const n = hjDef();
      n.pub = HJ.s.pub !== false;
      n.prof = HJ.s.prof === true;
      n.stgV = 1;
      n.stg = 0;
      n.stgG = 0;
      n.stgQ = [];
      n.rst = n.last = Date.now();
      HJ.s = n;
      ls.set('ot-hero', JSON.stringify(n));
      ls.set('ot-stgall', '0');
      ls.set('ot-journey-motion', '1');
      HJ.diary = false;
      ls.set('ot-lm', '{}');
      ls.set('ot-endg', '{}');
      ls.set('ot-today', 'null');
      ls.set('ot-training-events', 'null');
      clearTimeout(stPushT.lp);
      ls.set(lpStorageKey(), 'null');
      ls.set(timedKey(), 'null');
      ls.set('ot-lp-cause', 'null');
      if (window.__SERVER && typeof api == 'function') {
        try {
          await Promise.all([
            api('/api/state', {
              method: 'PUT',
              body: JSON.stringify({ k: 'lp', v: { v: 1, minutes: 0, cards: {}, skills: {}, rst: n.rst, at: n.rst } }),
            }),
            api('/api/hero', { method: 'PUT', body: JSON.stringify(n) }),
            api('/api/state', { method: 'PUT', body: JSON.stringify({ k: 'lm', v: {} }) }),
            api('/api/state', { method: 'PUT', body: JSON.stringify({ k: 'endg', v: {} }) }),
          ]);
        } catch (e) {
          stErr(e);
        }
      }
      location.reload();
    },
  });
}
{
  const b = $('zreset');
  if (b)
    b.addEventListener('click', () => {
      try {
        $('zmenu').classList.add('hide');
      } catch (e) {}
      stgResetAsk();
    });
}
{
  const st = document.createElement('style');
  st.textContent = `#zreset{color:var(--art-red44)}`;
  document.head.appendChild(st);
}
