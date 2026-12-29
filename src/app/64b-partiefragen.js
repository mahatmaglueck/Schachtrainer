/* ================= Partie mit Fragen, für die Lernenden =================
   Der Dozent gibt eine Partie auf (65e-partie-aufgeben.js). Hier läuft sie am Hauptbrett ab, wie jede andere Partie zum Nachspielen
   (gmPlay), und hält an jeder Frage an. Was danach kommt, ist erst nach der Antwort zu sehen. Unterbrechen geht jederzeit.
   Auswahl und Zug prüft die App, eigene Worte liest der Dozent. Eine gegebene Antwort bleibt, denn danach steht die Lösung da.
   GMR.quiz: die Aufgabe, GMR.k: die wievielte Frage dran ist. Zustände: qstart, run, qask, qtold, qend */
const dzfPlay = t =>
  gmPlay(
    { ...t.quiz, san: t.quiz.moves.split(' '), eval: [], plain: 'PGN', url: '' },
    { side: dzfSeite(t.quiz), label: T('today.back'), back: () => goTab('heute'), quiz: t },
  ).catch(e => {
    stErr(e);
    hjToast(T('find.err'), '');
  });
const dzfStimmt = (f, a) =>
  f.k === 'pick' ? f.o.every(([, ok], i) => ok === a.includes(i)) : f.k === 'move' ? f.m.some(m => m === a) : null;
// Angefangenes steht noch da, wenn man zurückkommt.
const dzfKey = () => 'ot-dzf:' + encodeURIComponent(window.__NC?.uid || '');
function dzfNotiz(t) {
  try {
    const x = JSON.parse(ls.get(dzfKey(), 'null'));
    return x?.id === t.id && x.k === t.answers.length ? String(x.text) : '';
  } catch (e) {
    return '';
  }
}

// Bis zur nächsten Frage ziehen, hinter der letzten bis zum Ende. gleich: ohne zuzusehen
function dzfRun(gleich) {
  const r = GMR,
    q = r.quiz.quiz.q[r.k],
    to = q ? q.at : r.uci.length,
    da = () => {
      r.state = q ? 'qask' : 'qend';
      r.wahl = [];
      gmGo(r.max);
      // Im Vollbild wäre die Frage nicht zu sehen.
      zenOff();
      gmFocus();
    },
    step = () => {
      if (GMR !== r || r.state !== 'run') return;
      if (r.max >= to) return da();
      gmGo(++r.max);
      r.timer = setTimeout(step, GM_STEP);
    };
  clearTimeout(r.timer);
  r.state = 'run';
  if (gleich) r.max = to;
  step();
}
function dzfTap(n) {
  const r = GMR;
  if (r.state !== 'qask' || r.i !== r.max || r.quiz.quiz.q[r.k].k !== 'move') return;
  const pick = extSel(n);
  if (pick) dzfAntwort(pick.u);
}
function dzfAntwort(a) {
  const r = GMR,
    t = r.quiz,
    q = t.quiz.q[r.k];
  if (r.state !== 'qask') return;
  t.answers = [...t.answers, a];
  t.n = t.answers.length;
  // „Heute“ kann seine Liste inzwischen neu geladen haben.
  const liste = (SO.tasks || []).find(x => x.id === t.id);
  if (liste) Object.assign(liste, { answers: t.answers, n: t.n });
  ls.set(dzfKey(), 'null');
  nrPost('/api/tasks/' + t.id, { n: t.n, answers: t.answers }).catch(e => {
    stErr(e);
    if (e.status === 404) hjToast(T('dzf.gone'), '');
  });
  r.k++;
  if (q.k === 'text') return dzfRun();
  r.told = { q, a, ok: dzfStimmt(q, a) };
  r.state = 'qtold';
  zenOff();
  gmGo(r.max);
  if (r.told.ok && q.k === 'move') boardOk($('board'), a.slice(2, 4));
  gmFocus();
}
const dzfPfeile = r =>
  r.state === 'qtold' && r.told.q.k === 'move' && r.i === r.max ? r.told.q.m.map(m => ['b', m.slice(0, 4)]) : [];

/* ---------- Text unter dem Brett ---------- */
function dzfCard(r) {
  const t = r.quiz,
    Q = t.quiz.q,
    s = r.state,
    n = dzVor(t.from.name),
    q = s === 'qtold' ? r.told.q : Q[r.k],
    nr = s === 'qtold' ? r.k : r.k + 1,
    h = x => `<h4 class="ngl" tabindex="-1">${esc(x)}</h4>`,
    p = x => `<p>${esc(x)}</p>`,
    hint = x => `<p class="hint">${esc(x)}</p>`,
    gold = (x, aus) => `<button type="button" class="btn pri" id="dzfGo"${aus ? ' disabled' : ''}>${esc(x)}</button>`,
    kopf = () =>
      h(
        [T('dzf.no', { n: nr, m: Q.length }), q.at ? T('dzf.after', { m: r.labels[q.at] }) : '']
          .filter(Boolean)
          .join(' · '),
      ) +
      `<div class="dzfSagt"><span class="cprav">${ncBild(t.from.uid, t.from.name, 64)}</span><p>${esc(q.t)}</p></div>`;
  let body = '';
  if (s === 'qstart')
    body =
      h([t.quiz.event, gmWhen(t.quiz.date)].filter(Boolean).join(' · ') || T('dzf.t')) +
      p(T('dzf.hi', { n })) +
      hint(T('dzf.reads', { n })) +
      gold(T(t.n ? 'dz.go' : 'gm.start'));
  else if (s === 'run') body = hint(T(q ? 'dzf.run' : 'dzf.rest')) + gold(T('dzf.skip'));
  else if (s === 'qask')
    body =
      kopf() +
      (q.k === 'pick'
        ? q.o
            .map(
              ([x], i) =>
                `<button type="button" class="dzfA" role="checkbox" data-dzfo="${i}" aria-checked="${r.wahl.includes(i)}"><i>${icon('check')}</i><span>${esc(x)}</span></button>`,
            )
            .join('') +
          hint(T('dzf.pick')) +
          gold(T('dzf.send'), !r.wahl.length)
        : q.k === 'move'
          ? hint(T('dzf.move'))
          : `<textarea id="dzfText" rows="3" maxlength="1000" aria-label="${esc(q.t)}"></textarea>` +
            hint(T('dzf.reads', { n })) +
            gold(T('dzf.send'), true));
  else if (s === 'qtold')
    body =
      kopf() +
      (q.k === 'pick' ? dzfOptionen(q, r.told.a) : '') +
      `<p role="status"><b>${esc(T(r.told.ok ? 'own.ok' : 'dzf.wrong'))}</b> ${esc(q.k === 'move' ? dzfZugWort(r, q) : '')}</p>` +
      gold(T('gm.next'));
  else
    body =
      h(T('dz.done', { n: t.from.name })) +
      (t.quiz.result ? p(t.quiz.result.replace(/1\/2/g, '½')) : '') +
      gold(T('today.back'));
  $('otitle').textContent = dzfTitel(t.quiz);
  // Der Name steht schon oben. So ist die Frage direkt unter dem Brett.
  $('olabel').textContent = '';
  $('oprogtx').textContent = Math.min(r.k, Q.length) + ' / ' + Q.length;
  gmTaten(r, [], {});
  // Neu gezeichnet wird bei jedem Blättern. Was gerade geschrieben wird, bleibt dabei stehen.
  const alt = $('gmPanel');
  if (alt?.__h === body && alt.isConnected) return;
  $('otext').innerHTML = `<section id="gmPanel" class="dzfP">${body}</section>`;
  const el = $('gmPanel'),
    go = $('dzfGo'),
    text = $('dzfText');
  el.__h = body;
  el.querySelectorAll('[data-dzfo]').forEach(
    b =>
      (b.onclick = () => {
        const i = +b.dataset.dzfo;
        r.wahl = r.wahl.includes(i) ? r.wahl.filter(x => x !== i) : [...r.wahl, i].sort((x, y) => x - y);
        dzfCard(r);
        $('gmPanel').querySelector(`[data-dzfo="${i}"]`).focus({ preventScroll: true });
      }),
  );
  if (text) {
    const bereit = () => (go.disabled = !text.value.trim());
    text.value = dzfNotiz(t);
    bereit();
    text.oninput = () => {
      bereit();
      ls.set(dzfKey(), JSON.stringify({ id: t.id, k: r.k, text: text.value }));
    };
  }
  if (go)
    go.onclick = () => {
      if (s === 'qask') return dzfAntwort(text ? text.value.trim() : r.wahl);
      if (s === 'qend') return gmLeave();
      dzfRun(s === 'run');
    };
}
// Alle Antworten zur Wahl: Haken an den richtigen, ein Rahmen um die eigenen
const dzfOptionen = (f, a) =>
  `<ul class="dzfO">${f.o.map(([x, ok], i) => `<li class="${ok ? 'ok' : ''}${a.includes(i) ? ' an' : ''}"><i>${icon(ok ? 'check' : 'x')}</i><span>${esc(x)}</span>${a.includes(i) ? `<small>${esc(T('dzf.you'))}</small>` : ''}</li>`).join('')}</ul>`;
// Die richtigen Züge, und wie es in der Partie weiterging, wenn das etwas anderes war
function dzfZugWort(r, q) {
  const zug = u => sanNum(r.fens[q.at], [mvUci(new Chess(r.fens[q.at]), u)?.san || u]),
    spiel = r.uci[q.at],
    gleich = spiel && r.told.a === spiel;
  return [
    r.told.ok ? '' : T('dzf.best', { m: q.m.map(zug).join(', ') }),
    spiel && !gleich && (r.told.ok || !q.m.includes(spiel)) ? T('dzf.game', { m: zug(spiel) }) : '',
  ]
    .filter(Boolean)
    .join(' ');
}
