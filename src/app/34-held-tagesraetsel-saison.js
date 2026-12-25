/* ================= Tagesrätsel, „Löse meine Stellung“, Saison-Kapitel ================= */
const SO = { daily: null, inbox: null };
async function soLoad() {
  if (!window.__SERVER || typeof api != 'function') return;
  await Promise.all([
    api('/api/daily')
      .then(j => (SO.daily = j))
      .catch(() => {}),
    api('/api/inbox')
      .then(j => (SO.inbox = j))
      .catch(() => {}),
  ]);
  if (view === 'heute') tdListPaint();
}
function soFmt(ms) {
  const s = Math.round(ms / 1000);
  return s < 60 ? s + ' s' : Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') + ' min';
}
/* Rätsel im Taktik-Bildschirm starten */
function soPlay(p) {
  TC.own = null;
  TC.inject = p;
  ls.set('ot-lsub', 'taktik');
  if (view == 'taktik') tacNext();
  else guard(() => setView('taktik'));
}
function soReview() {
  const D = SO.daily;
  if (!D || !D.p) return;
  soPlay(
    Object.assign({}, D.p, {
      review: 1,
      themes_de: [HJ_DE() ? 'Tagesrätsel – nochmal ansehen' : 'Daily puzzle – review', ...(D.p.themes_de || [])],
    }),
  );
}
function soDaily() {
  const D = SO.daily;
  if (!D || !D.p) return;
  soPlay(
    Object.assign({}, D.p, {
      daily: D.date,
      themes_de: [HJ_DE() ? 'Tagesrätsel' : 'Daily puzzle', ...(D.p.themes_de || [])],
    }),
  );
}
/* Nach dem Lösen: Ergebnis melden */
async function soDone(ok) {
  const p = TC.p;
  if (!p || p.sent || p.review) return;
  p.sent = 1;
  if (p.daily) {
    const ms = TC.t0 ? Date.now() - TC.t0 : 0;
    try {
      const r = await api('/api/daily', {
        method: 'POST',
        body: JSON.stringify({ ok, ms, help: !!(TC.help || TC.hinted) }),
      });
      if (!r.already)
        hjToast(
          ok
            ? (HJ_DE() ? `Tagesrätsel gelöst in ${soFmt(ms)}!` : `Daily puzzle solved in ${soFmt(ms)}!`) +
                (r.streak > 1 ? ' 🔥 ' + r.streak : '')
            : HJ_DE()
              ? 'Tagesrätsel nicht gelöst – morgen gibt’s ein neues.'
              : 'Daily puzzle missed – a new one tomorrow.',
          ok ? 15 : 0,
        );
      if (ok) {
        HJ.s.xp += 15;
        try {
          if (!r.already) hjAcc('daily');
        } catch (x) {}
      }
      hjSave();
    } catch (e) {
      stErr(e);
    }
    soLoad();
  }
  if (p.share) {
    try {
      await api('/api/inbox/' + p.share + '/result', { method: 'POST', body: JSON.stringify({ ok }) });
    } catch (e) {
      stErr(e);
    }
    soLoad();
  }
}
/* Rangliste und Rätsel von Freunden stehen auf „Heute“ in der aufgeklappten Zeile (40b-heute-liste.js). */
function soBoardHTML(L) {
  return `<ol class="hjrank">${L.map((r, i) => `<li class="${r.me ? 'me' : ''}"><div class="hjrl"><span class="hjrk">${i + 1}</span><span class="hjrn"><b>${esc(r.name)}</b>${r.streak ? `<small>${icon('flame')} ${r.streak}</small>` : ''}</span><span class="hjrx">${r.ok ? soFmt(r.ms) : icon('x')}${r.help ? `<small>${esc(T('today.help'))}</small>` : ''}</span></div></li>`).join('')}</ol><p class="hint">${esc(stT(['Gewertet wird der erste Versuch des Tages. Schneller ist besser, ohne Hilfe vor mit Hilfe.', 'Only the first attempt counts. Faster is better; without help ranks above with help.']))}</p>`;
}
function soInboxHTML() {
  const I = SO.inbox || {},
    d = ts => new Date(ts * 1000).toLocaleDateString(LANG || 'de'),
    head = t => `<h4>${esc(t)}</h4>`;
  const mine = (I.in || [])
    .map(
      x =>
        `<div class="opg">${icon(x.res == null ? 'puzzle' : x.res ? 'check' : 'x')}<span>${esc(x.fromName)}${x.note ? ` – „${esc(x.note)}“` : ''}</span><small>${esc(d(x.ts))}</small>${x.res == null ? `<button type="button" class="btn" data-sop="${esc(x.id)}">${esc(stT(['Lösen', 'Solve']))}</button>` : ''}</div>`,
    )
    .join('');
  const sent = (I.sent || [])
    .map(x => {
      const r = x.res || {};
      return `<div class="opg">${icon('mail')}<span>${(x.toNames || []).map(n => esc(n) + (r[n] === true ? ' ✓' : r[n] === false ? ' ✗' : ' …')).join(', ')}</span><small>${esc(d(x.ts))}</small></div>`;
    })
    .join('');
  return (
    head(stT(['Für dich', 'For you'])) +
    (mine || `<p class="hint">${esc(stT(['Noch keine Rätsel für dich.', 'No puzzles for you yet.']))}</p>`) +
    (sent ? head(stT(['Von dir verschickt', 'Sent by you'])) + sent : '') +
    `<p class="hint">${esc(T('today.sendhint'))}</p>`
  );
}
function soInboxBind(el) {
  el.querySelectorAll('[data-sop]').forEach(
    b =>
      (b.onclick = () => {
        const x = (SO.inbox?.in || []).find(y => String(y.id) === b.dataset.sop);
        if (x)
          tdRun(() =>
            soPlay({
              id: null,
              fen: x.fen,
              moves: x.moves,
              rating: '',
              themes_de: [(HJ_DE() ? 'Von ' : 'From ') + x.fromName],
              share: x.id,
            }),
          );
      }),
  );
}
/* Aus der Analyse: aktuelle Stellung als Rätsel verschicken */
async function soShareOpen() {
  const de = HJ_DE();
  if (!window.__SERVER) {
    hjToast(de ? 'Das geht nur in der Nextcloud.' : 'Only available in Nextcloud.', '');
    return;
  }
  if (!Z.open && mode == 'tactic' && TC.p && TC.p.fen && TC.p.moves) return soShareTac();
  const puzzle = Z.mode === 'puzzle',
    hidden = puzzle ? P.state === 'try' : Z.st === 'try';
  // Für die Aufgabe immer die Stellung vor der Entscheidung verwenden.
  const i = puzzle ? P.k : hidden ? Z.k : Z.i;
  const fen = ZV ? ZV.g.fen() : puzzle ? GV.fens[i] : zFen();
  const w = shareBox(trRaw('Teilen'), '<p class="hint">' + esc(T('mx.start')) + '</p>');
  const base = GV.fens[i - 1],
    pre = GV.uci[i - 1];
  const copy = () => {
    const area = document.createElement('textarea'),
      b = document.createElement('button');
    area.readOnly = true;
    area.value = mtPGN({ created: 0 }, {}, fen);
    area.ariaLabel = 'PGN';
    b.type = 'button';
    b.className = 'btn';
    b.textContent = trRaw('PGN kopieren');
    b.onclick = async () => {
      try {
        await navigator.clipboard.writeText(area.value);
        b.textContent = T('mx.copied');
      } catch (e) {
        area.focus();
        area.select();
      }
    };
    w.querySelector('.ced-b').append(area, b);
  };
  try {
    if (!base || !pre || fen !== GV.fens[i] || new Chess(fen).game_over()) {
      w.querySelector('.ced-b').replaceChildren();
      copy();
      return;
    }
    const known = puzzle ? (isBook(i) ? GV.op.line.uci.slice(i) : GV.an[i]?.pv) : GV.an[i]?.pv;
    w.querySelector('.ced-b').textContent = trRaw('Stockfish analysiert …');
    const e = known?.length ? GV.an[i] : await evalPos(fen, 1500);
    const pv = known?.length ? known : e.pv || [];
    const sol = pv.slice(0, puzzle && isBook(i) ? 1 : e.mate > 0 && e.mate <= 3 ? 2 * e.mate - 1 : 1);
    const sg = new Chess(fen),
      sans = sol.map(u => mvUci(sg, u).san);
    if (!sol.length) throw Error('PGN');
    soShareDlg(w, base, [pre, ...sol], hidden ? null : sans);
  } catch (e) {
    w.querySelector('.ced-b').textContent = T('rn.unavailable');
    copy();
  }
}
function soShareDlg(w, base, moves, sans) {
  const de = HJ_DE();
  const sel = new Map();
  w.querySelector('.ced-b').innerHTML =
    (sans ? `<p>${de ? 'Lösung' : 'Solution'}: <b>${esc(sans.join(' '))}</b></p>` : '') +
    `<label>${de ? 'An wen?' : 'To whom?'}<input id="soq" placeholder="${de ? 'Name suchen …' : 'Search name …'}" autocomplete="off"></label><div id="sores" class="chips"></div><div id="sosel" class="chips"></div><label>${de ? 'Nachricht (optional)' : 'Message (optional)'}<input id="sonote" maxlength="200" placeholder="${de ? 'Findest du den Zug, den ich übersehen habe?' : 'Can you find the move I missed?'}"></label><div class="cobtns opbtns"><button class="btn pri" id="sogo" disabled>${de ? 'Verschicken' : 'Send'}</button></div><p class="hint" id="somsg"></p>`;
  const draw2 = () => {
    $('sosel').innerHTML = [...sel]
      .map(([id, n]) => `<button class="chip on" data-rm="${esc(id)}">${esc(n)} ${icon('x')}</button>`)
      .join('');
    $('sosel')
      .querySelectorAll('[data-rm]')
      .forEach(
        b =>
          (b.onclick = () => {
            sel.delete(b.dataset.rm);
            draw2();
          }),
      );
    $('sogo').disabled = !sel.size;
  };
  let qt = 0;
  $('soq').oninput = () => {
    clearTimeout(qt);
    qt = setTimeout(async () => {
      const q = $('soq').value.trim();
      if (q.length < 2) {
        $('sores').innerHTML = '';
        return;
      }
      let L = [];
      try {
        L = await api('/api/players?q=' + encodeURIComponent(q));
      } catch (x) {}
      $('sores').innerHTML = L.map(
        u => `<button class="chip" data-u="${esc(u.id)}" data-n="${esc(u.name)}">+ ${esc(u.name)}</button>`,
      ).join('');
      $('sores')
        .querySelectorAll('[data-u]')
        .forEach(
          b =>
            (b.onclick = () => {
              sel.set(b.dataset.u, b.dataset.n);
              $('soq').value = '';
              $('sores').innerHTML = '';
              draw2();
            }),
        );
    }, 300);
  };
  $('sogo').onclick = async () => {
    $('sogo').disabled = true;
    try {
      await api('/api/share', {
        method: 'POST',
        body: JSON.stringify({ to: [...sel.keys()], fen: base, moves: moves.join(' '), note: $('sonote').value }),
      });
      try {
        hjAcc('share');
      } catch (x) {}
      $('somsg').textContent = de ? 'Verschickt ✓ – du bekommst Bescheid, wenn es gelöst ist.' : 'Sent ✓';
      soLoad();
      setTimeout(() => {
        const x = w.querySelector('[data-x]');
        if (x) x.click();
      }, 1200);
    } catch (x) {
      $('somsg').textContent = x.message;
      $('sogo').disabled = false;
    }
  };
}

/* ---------- Saison-Kapitel: Winter ---------- */
const HJ_SEASON = () => [11, 0, 1].includes(new Date().getMonth());
const HJ_WLBL = () => {
  const d = new Date(),
    y = d.getMonth() == 11 ? d.getFullYear() : d.getFullYear() - 1;
  return 'Winter ' + y + '/' + String((y + 1) % 100).padStart(2, '0');
};
CHARS.push({
  id: 'frost',
  e: '❄️',
  n: 'Frostine',
  elo: 1100,
  d: 'Die Eisläuferin vom gefrorenen See. Spielt kühl, geduldig und verzeiht keinen Fehler.',
  ow: ['Damengambit', 'London-System'],
  ob: ['Caro-Kann', 'Slawisch'],
  bl: 0.08,
  ms: 600,
  hid: true,
});
HJ_PORT.push('frost');
{
  const st = document.createElement('style');
  st.textContent =
    'html:not(.av-frost) [data-av="frost"]{background-image:none!important;color:inherit!important;font-size:revert!important}';
  document.head.appendChild(st);
}
WM_T.winter = {
  ico: '❄️',
  col: [ART.sky88, ART.sky40],
  de: ['Eisläufer', 'Frostine auf dem gefrorenen See besiegt.', ''],
  en: ['Ice Skater', 'Beat Frostine on the frozen lake.', ''],
};
HJ_PLACE.winter = ['der gefrorene See', 'the frozen lake'];
HJ_DS.win2 = {
  start: ['Wer auf dem Eis einen Fehler macht, rutscht bis ans Ufer!'],
  win: ['Ausgerutscht! Komm wieder, wenn du festen Stand hast.'],
  lose: ['Du stehst sicher auf dem Eis. Nächsten Winter komme ich wieder – stärker!'],
  start_en: ['Whoever makes a mistake on the ice slides all the way to the shore!'],
  win_en: ['Slipped! Come back when you have a firm footing.'],
  lose_en: ['You stand firm on the ice. Next winter I’ll be back – stronger!'],
};
const HSIDE = [
  {
    id: 'winter',
    side: true,
    act: 'Saison',
    act_en: 'Season',
    t: 'Der gefrorene See',
    t_en: 'The frozen lake',
    ico: '❄️',
    boss: 'frost',
    g: [ART.sky90, ART.sky45],
    steps: [
      {
        k: 'win1',
        t: 'Eis auf dem See',
        t_en: 'Ice on the lake',
        m: 'gustav',
        story: [
          'Der Winter ist über Bauernhain gekommen. Die Dächer tragen dicke Schneemützen, und der See am Dorfrand ist so fest gefroren, dass die Kinder darauf Schlittschuh laufen.',
          'Eines Abends steht mitten auf dem Eis ein Schachbrett – ganz aus Eis geschnitzt, mit Figuren, die im Laternenlicht funkeln. Daneben eine junge Frau im hellblauen Mantel, Eiskristalle im Haar. „Ich bin Frostine“, ruft sie. „Ich komme nur, wenn der See zufriert. Und ich spiele nur gegen die Besten.“',
          'Gustav zieht seinen Schal fester. „Auf Eis rutscht man leicht aus, {n}. Frostine wartet nur darauf. Wärm dich auf – mit Taktik.“',
        ],
        story_en: [
          'Winter has come to Pawnhollow. The roofs wear thick caps of snow, and the lake at the edge of the village is frozen so hard that the children skate on it.',
          'One evening a chessboard stands in the middle of the ice – carved entirely from ice, its pieces sparkling in the lantern light. Beside it a young woman in a pale blue coat, ice crystals in her hair. “I’m Frostine,” she calls. “I only come when the lake freezes. And I only play the best.”',
          'Gustav pulls his scarf tighter. “It’s easy to slip on ice, {n}. Frostine is waiting for exactly that. Warm up – with tactics.”',
        ],
        task: {
          type: 'count',
          m: 'tac',
          n: 2,
          th: ['hangingPiece', 'defensiveMove'],
          go: 'taktik',
          goT: 'Zwei Rätsel lösen',
          goT_en: 'Solve two puzzles',
          say: 'Zwei Rätsel zum Aufwärmen. Frostine verzeiht keinen ungedeckten Stein – auf dem Eis zählt jeder Schritt.',
          say_en: 'Two puzzles to warm up. Frostine forgives no undefended piece – on the ice every step counts.',
        },
        out: 'Deine Finger sind warm, dein Blick ist klar. Frostine winkt dich aufs Eis.',
        out_en: 'Your fingers are warm, your eyes are clear. Frostine waves you onto the ice.',
      },
      {
        k: 'win2',
        t: 'Das Eisschach',
        t_en: 'Ice chess',
        m: 'gustav',
        story: [
          'Das Eis knackt leise unter deinen Füßen. Frostine stellt die letzte Figur auf, ihr Atem bildet kleine Wolken. „Wer auf dem Eis einen Fehler macht“, sagt sie, „der rutscht bis ans Ufer.“',
          'Das halbe Dorf steht am Ufer, eingewickelt in Decken. Gustav hält die Laterne hoch.',
        ],
        story_en: [
          'The ice creaks softly under your feet. Frostine places the last piece, her breath forming little clouds. “Whoever makes a mistake on the ice,” she says, “slides all the way to the shore.”',
          'Half the village stands on the shore, wrapped in blankets. Gustav holds the lantern high.',
        ],
        task: {
          type: 'duel',
          bot: 'frost',
          need: 'win',
          tc: '10+5',
          say: 'Langsam und sicher, {n}. Nicht rutschen – erst schauen, dann ziehen.',
          say_en: 'Slow and steady, {n}. Don’t slip – look first, then move.',
        },
        badge: 'winter',
        out: 'Frostine lacht, und ihre Figuren schmelzen zu kleinen Pfützen. „Du stehst sicher auf dem Eis. Nächsten Winter komme ich wieder – stärker.“ Sie schenkt dir einen Eiskristall, der nicht schmilzt.',
        out_en:
          'Frostine laughs, and her pieces melt into little puddles. “You stand firm on the ice. Next winter I’ll be back – stronger.” She gives you an ice crystal that never melts.',
      },
    ],
  },
];
HSIDE.forEach(c =>
  c.steps.forEach(s => {
    s.ch = c.id;
    HSTEPS.push(s);
  }),
);
function hjSideActive(c) {
  const L = c ? [c] : hjSideOpen();
  for (const x of L) {
    if (x.nar ? !narOpen(x) : !HJ_SEASON()) continue;
    for (const s of x.steps) if (!HJ.s.done[s.k]) return s;
  }
  return null;
}
function hjSideAll() {
  return hjSideOpen()
    .map(c => hjSideActive(c))
    .filter(Boolean);
}
