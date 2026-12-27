/* ================= Woher kommst du? =================
   Das fünfte Fenster (Entscheidung von René, 25.12.2026). Es kommt genau einmal, vor dem Prolog, und nur für wirklich Neue (startNew).
   Lichess und Chess.com: Konto verbinden, Wertung übernehmen, Partien holen, dann die kurze Probe.
   Duolingo oder woanders: gleich die kurze Probe. Neu: Gustavs Prolog von Anfang an, ebenso wer das Fenster schließt.
   HJ.s.from merkt sich die Antwort. WEL.hold: Rückkehr von Lichess läuft noch, WEL.next: Schritt, mit dem das Fenster weitergeht. */
const WEL = { hold: false, next: null };
const welDue = () => !!window.__NC && !HJ.s.from;
const welOn = () => !!$('welw')?.__done;
function welSay(t) {
  const e = welOn() && $('welw').querySelector('[role=alert]');
  if (e) e.textContent = t;
}
// Zurück von lichess.org, mit oder ohne Freigabe
function welBack() {
  WEL.hold = false;
  WEL.next = liAcc() ? ['done', 'lichess'] : ['lichess', LI.msg];
  startCheck();
}
function welOpen(step = 'ask', arg = '') {
  WEL.next = null;
  const later = k => {
    HJ.s.from = k;
    startSeen();
    tdRender();
    if (view === 'held') hjRender();
    else tdGoPlan();
  };
  let next = () => {
    HJ.s.from = 'new';
    hjSave();
    hjProlog(0, 'start');
  };
  const w = hjModal('welw', esc(T('wel.title')), '', () => next()),
    body = w.querySelector('.ced-b');
  $('welw-t').tabIndex = -1;
  const go = f => {
    next = f;
    w.__close();
  };
  const probe = k =>
    go(() => {
      HJ.s.from = k;
      startSeen();
      lpProbeGo();
    });
  // html: Inhalt, btns: [Text, Funktion, gold]. Bei der Auswahl liegt der Fokus auf dem Titel, sonst sähe das erste Konto vorgewählt aus.
  const show = (html, btns = [], first) => {
    body.innerHTML =
      html +
      (btns.length
        ? '<div class="askBtns">' +
          btns
            .map(
              (b, i) => `<button type="button" class="btn${b[2] ? ' pri' : ''}" data-wel="${i}">${esc(b[0])}</button>`,
            )
            .join('') +
          '</div>'
        : '');
    body.querySelectorAll('[data-wel]').forEach(b => (b.onclick = () => btns[+b.dataset.wel][1]()));
    (w.querySelector(first || '.btn.pri') || body.querySelector('button')).focus({ preventScroll: true });
  };
  const note = '<p class="hint" role="alert"></p>',
    back = [T('tour.back'), () => steps.ask()];
  const steps = {
    ask() {
      const list = [
        ['lichess', 'swords', 'Lichess', T('wel.li')],
        ['chesscom', 'swords', 'Chess.com', T('wel.cc')],
        ['other', 'route', T('wel.duo'), T('wel.duo.d')],
        ['new', 'sprout', T('wel.new'), T('wel.new.d')],
      ];
      show(
        `<div class="welHi"><span class="coav"${hjAv('gustav')}></span><p>${esc(T('wel.ask'))}</p></div><div class="welList">${list.map(([k, ic, t, d]) => `<button type="button" class="btn" data-from="${k}">${icon(ic)}<span><b>${esc(t)}</b><small>${esc(d)}</small></span></button>`).join('')}</div><p class="hint">${esc(T('wel.later'))}</p>`,
        [],
        '#welw-t',
      );
      body
        .querySelectorAll('[data-from]')
        .forEach(b => (b.onclick = () => (b.dataset.from === 'new' ? w.__close() : steps[b.dataset.from]())));
    },
    lichess(msg = '') {
      // Nach dem Zurücksetzen ist das Konto noch verbunden: nicht noch einmal anmelden
      if (!msg && L.names?.lichess) return steps.done('lichess');
      show(`<p>${esc(T('li.why'))}</p>` + note, [back, [T('li.on'), () => liStart('start'), true]]);
      welSay(msg);
    },
    chesscom() {
      show(
        `<p>${esc(T('wel.cc.t'))}</p><label for="welName">Chess.com</label><input id="welName" value="${esc(L.names?.chesscom || '')}" maxlength="30" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${esc(trRaw('Benutzername'))}"><p class="hint">${esc(T('find.free'))}</p>` +
          note,
        [back, [trRaw('Weiter'), save, true]],
        '#welName',
      );
      $('welName').onkeydown = e => {
        if (e.key === 'Enter' && !e.isComposing) {
          e.preventDefault();
          save();
        }
      };
    },
    other() {
      show(`<p>${esc(T('wel.duo.t'))}</p><p class="hint">${esc(T('wel.pgn'))}</p>`, [
        back,
        [T('start.go'), () => probe('other'), true],
      ]);
    },
    async done(k) {
      next = () => later(k);
      show(`<p>${esc(T('li.wait'))}</p>`, [[trRaw('Später'), () => w.__close()]]);
      // Ohne Wertung geht es genauso weiter, das Fenster darf hier nie hängen bleiben.
      await tvRatings(true).catch(stErr);
      hjEloInit();
      if (!welOn()) return;
      const r = hjRating();
      show(
        `<p class="welRate">${icon('check')} <span>${esc(r ? T('wel.rate', { n: L.names?.[k] || '', s: SRC[k], r }) : T('wel.norate', { s: SRC[k] }))}</span></p><p id="welGames" role="status">${esc(T('wel.games'))}</p><p>${esc(T('start.calm'))}</p>`,
        [
          [trRaw('Später'), () => w.__close()],
          [T('wel.probe'), () => probe(k), true],
        ],
      );
      await pvFetch([k]).catch(stErr);
      const o = impGet()[k],
        e = welOn() && $('welGames');
      if (e) e.textContent = !o || o.err ? T('wel.nogames') : T('wel.got', { n: o.n });
    },
  };
  let busy = false;
  async function save() {
    const name = $('welName').value.trim(),
      yes = body.querySelector('.btn.pri');
    if (busy) return;
    if (!name) return $('welName').focus();
    busy = yes.disabled = true;
    welSay(T('li.wait'));
    let msg = '';
    try {
      const r = await fetch('https://api.chess.com/pub/player/' + encodeURIComponent(name.toLowerCase()));
      if (r.status === 404) msg = T('wel.none', { n: name });
      else if (!r.ok) throw Error('Chess.com ' + r.status);
      else await accSave({ chesscom: name });
    } catch (e) {
      stErr(e);
      msg = T('li.fail');
    }
    busy = false;
    if (!welOn() || !yes.isConnected) return;
    if (!msg) return steps.done('chesscom');
    yes.disabled = false;
    welSay(msg);
    $('welName').focus();
  }
  steps[step](arg);
}
