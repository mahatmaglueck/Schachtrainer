/* ================= Lernen → Taktik ================= */
async function tacOpen() {
  extEnter('tactic');
  extRow('Tipp', 'Nächste Aufgabe');
  flip = TC.me == 'b';
  draw();
  if (TC.inject?.lp) {
    clearTimeout(TC.poll);
    $('tacbody').replaceChildren();
    tacNext();
    return;
  }
  if (!window.__SERVER || typeof api != 'function') {
    TC.state = 'off';
    draw();
    renderTac();
    return;
  }
  if (TC.own || epRun) {
    renderTac();
    tacNext();
    tacStatus();
    return;
  }
  if (TC.busy) TC.state = 'idle';
  await tacStatus();
  if (TC.info && TC.info.count && TC.state != 'try' && !TC.p?.lp) tacNext();
}
async function tacStatus() {
  try {
    TC.info = await api('/api/tactics/status');
  } catch (e) {
    TC.info = null;
  }
  renderTac();
  if (mode === 'tactic') tacRate();
  if (TC.info && TC.info.job.running) {
    clearTimeout(TC.poll);
    TC.poll = setTimeout(async () => {
      await tacStatus();
      if (
        mode === 'tactic' &&
        !TC.own &&
        !TC.p?.lp &&
        TC.info &&
        TC.info.count &&
        !TC.info.job.running &&
        TC.state != 'try'
      )
        tacNext();
    }, 2500);
  }
}
function ownFilter(k) {
  return T(k === 'hang' ? 'own.material' : 'tv.l.mot.' + k);
}
// Feld „Deine Fehler“ am Band (71g-seitenkreise.js): Art wählen oder zurück zu allen Aufgaben
function ownHTML() {
  const o = TC.own,
    lab = ownFilter(o.t);
  return `<p class="tstat">${esc(o.list ? T('own.panel', { n: o.list.length, t: lab }) : lab)}</p><div class="chips pchips" id="town">${['hang', 'mated', 'mate', 'other'].map(k => `<button type="button" class="chip pch${k == o.t ? ' on' : ''}" data-o="${k}">${esc(ownFilter(k))}</button>`).join('')}</div><p><button type="button" class="btn" id="townx">${T('own.exit')}</button></p>`;
}
function ownBind(w) {
  w.querySelectorAll('[data-o]').forEach(
    b =>
      (b.onclick = () => {
        ksZu();
        TC.own = { t: b.dataset.o, list: null, i: 0 };
        renderTac();
        tacNext();
      }),
  );
  w.querySelector('#townx').onclick = () => {
    ksZu();
    TC.own = null;
    renderTac();
    tacStatus();
    tacNext();
  };
}
function renderTac() {
  if (TC.p?.lp || epRun || TC.own) {
    $('tacbody').replaceChildren();
    ksNeu('arten');
    krPaint();
    return;
  }
  const I = TC.info;
  let h = '';
  if (!window.__SERVER) {
    h =
      '<p class="hint">Taktik-Aufgaben gibt es in deiner Nextcloud. Dort lädt die App die freie Sammlung von Lichess.</p>';
  } else if (!I) {
    h = '<p class="hint">Die Taktik-Aufgaben sind gerade nicht erreichbar.</p>';
  } else {
    if (!I.count) {
      h +=
        `<p>Noch keine Aufgaben da. Die freie Sammlung von Lichess (ca. 250 MB) wird einmal geladen. Behalten werden einige tausend gute Aufgaben, sortiert nach Thema und Stufe.</p>` +
        (I.job.running
          ? `<div class="bprog"><i data-ui="width" style="--ui-width:${I.job.progress}%"></i></div><p class="hint">${esc(I.job.msg)}</p>`
          : I.job.error
            ? `<p class="msg bad">${esc(I.job.msg)}: ${esc(I.job.error)}</p>`
            : '');
    } else {
      // Wie gewertet wird, steht nur bei den ersten Aufgaben da.
      if ((I.me?.n ?? 0) < 3) h += `<p class="hint">${esc(T('tac.rule'))}</p>`;
    }
  }
  $('tacbody').innerHTML = h;
  krPaint();
}
async function tacLoad() {
  try {
    await api('/api/tactics/load', { method: 'POST' });
  } catch (e) {
    stErr(e);
  }
  tacStatus();
}
async function tacNext() {
  try {
    cofCancel();
  } catch (e) {
    stErr(e);
  }
  if (!window.__SERVER && !TC.inject?.lp) return;
  const serial = (TC.request = (TC.request || 0) + 1);
  TC.state = 'load';
  TC.busy = false;
  TC.alt = false;
  if (TC.own || epRun) {
    TC.mt = null;
    TC.done = false;
    TC.p = null;
    TC.g = new Chess();
  }
  TC.msg = 'Lade Aufgabe …';
  TC.arrow = null;
  TC.reply = null;
  TC.mark = null;
  tacVClear();
  boardClear();
  draw();
  TC.focus = null;
  if (TC.inject) {
    TC.p = TC.inject;
    TC.inject = null;
  } else if (TC.own) {
    const o = TC.own;
    if (!o.list) {
      const active = () => serial === TC.request && mode === 'tactic' && TC.own === o;
      let list;
      try {
        list = await api('/api/mistakes?type=' + o.t + '&limit=60');
      } catch (e) {
        list = null;
      }
      if (!active()) return;
      if (!Array.isArray(list)) {
        TC.p = null;
        TC.state = 'ownError';
        TC.msg = T('own.unavailable');
        draw();
        return;
      }
      o.list = mistSort(list.map(x => mistLine({ ...x, t: o.t })).filter(x => !mistState().nix[mistKey(x)]));
      renderTac();
    }
    ubNaechste(o.list, o.i, x => x.fen);
    const x = o.list[o.i];
    if (x && o.plan && o.t !== x.t) {
      o.t = x.t;
      renderTac();
    }
    if (!x) {
      TC.p = null;
      // Blieb nach dem Nachrechnen nichts übrig, geht es genauso weiter wie nach getaner Arbeit.
      const fertig = o.list.length ? 'own.done' : o.raus ? 'own.gut' : '';
      TC.state = fertig ? 'ownDone' : 'ownEmpty';
      TC.msg = fertig ? T(fertig) + (TDL.run ? ' ' + trainingLeft() : '') : T('own.empty');
      if (fertig && o.ut) utFertig(o.ut);
      draw();
      return;
    }
    o.i++;
    // Erst nachrechnen, dann zeigen. Hält die Lösung nicht, fällt die Aufgabe weg.
    if (!(await mistBereit(x))) {
      if (serial !== TC.request || mode !== 'tactic' || TC.own !== o) return;
      o.list.splice(--o.i, 1);
      o.raus = true;
      // Im Tagesplan rückt eine andere nach, damit die versprochene Zahl stimmt.
      if (o.plan) {
        const da = new Set(o.list.map(mistKey)),
          neu = mistDue().find(y => !da.has(mistKey(y)));
        if (neu) o.list.push(neu);
      }
      return tacNext();
    }
    if (serial !== TC.request || mode !== 'tactic' || TC.own !== o) return;
    TC.p = { id: null, fen: x.fen, moves: x.pre + ' ' + x.best, rating: '', own: x };
    // Die nächste schon prüfen, solange an dieser gearbeitet wird.
    const nx = o.list[o.i];
    if (nx && !nx.ok) setTimeout(() => TC.own === o && !nx.ok && mistLauf(nx), 1500);
  } else {
    const len = epRun ? 0 : TC.len;
    let mt = null;
    try {
      mt = epRun || len ? null : ixThema() || hjMisTheme();
    } catch (e) {
      stErr(e);
    }
    TC.mt = mt?.startsWith('bs-') ? null : mt;
    TC.focus = len ? '' : mt || TC.theme;
    try {
      const p = await ubHol(
        len
          ? '/api/tactics/next?moves=' + len
          : `/api/tactics/next?theme=${encodeURIComponent(mt || TC.theme)}&level=${mt ? 'auto' : TC.level}`,
      );
      if (serial !== TC.request || mode !== 'tactic') return;
      TC.p = p;
    } catch (e) {
      if (serial !== TC.request || mode !== 'tactic') return;
      if (mt) {
        try {
          TC.mt = null;
          TC.focus = null;
          const p = await api(`/api/tactics/next?theme=&level=auto`);
          if (serial !== TC.request || mode !== 'tactic') return;
          TC.p = p;
        } catch (e2) {
          if (serial !== TC.request || mode !== 'tactic') return;
          TC.state = 'err';
          TC.msg = e2.message;
          draw();
          return;
        }
      } else {
        TC.state = 'err';
        TC.msg = e.message;
        draw();
        return;
      }
    }
  }
  TC.g = new Chess(TC.p.fen);
  TC.sol = TC.p.moves.split(' ');
  TC.step = 0;
  TC.pieceShown = false;
  TC.hintStage = 0;
  TC.tipp = 0;
  TC.weg = TC.probe = TC.line = TC.rt = TC.ln = null;
  TC.hinted = false;
  TC.help = false;
  TC.done = false;
  TC.me = TC.g.turn() == 'w' ? 'b' : 'w';
  flip = TC.me == 'b';
  TC.state = 'intro';
  TC.msg = '';
  draw();
  setTimeout(() => {
    if (mode != 'tactic' || TC.request !== serial || !TC.p) return;
    mvUci(TC.g, TC.sol[0]);
    TC.startFen = TC.g.fen();
    TC.step = 1;
    if (TC.p.lp?.travel) {
      const state = lpLoad();
      state.familiar ||= {};
      state.familiar[TC.p.id] = true;
      lpStore(state);
    }
    if (TC.p.lp?.demo) return lpDemo(serial);
    TC.state = 'try';
    TC.t0 = Date.now();
    TC.msg = TC.ask = tacAsk();
    TC.askBy = coach().id;
    draw();
  }, 700);
}
function ownHang(before, after, reply) {
  if (!ownLoose(after, reply)) return false;
  // Bei einem vorherigen eigenen Materialgewinn kann es ein Abtausch sein.
  const g = new Chess(before),
    h = new Chess(after),
    color = h.turn();
  return studyFind(g, p => p.color === color).length === studyFind(h, p => p.color === color).length;
}
// Neues Thema: erst der erklärende Satz, dann die Aufgabe. Die Probe, freie Aufgaben und Aufgaben auf Zeit bleiben ohne.
// data-still: Dafür gibt es noch keine Aufnahmen. data-auf: Die Blase zeigt ihn ganz (coClamp).
function tacTeach() {
  const c = TC.p?.lp;
  return !c?.id ||
    c.probe ||
    c.pace ||
    c.travel ||
    c.capture ||
    c.strategy ||
    c.privateCard ||
    c.rule != null ||
    !lpNew(c.id)
    ? ''
    : `<span data-still data-auf>${esc(lpMeaning(c.id))}</span><br>`;
}
// Bei freien Aufgaben steht am Anfang nur, wer am Zug ist. Die Frage kommt mit dem ersten Fehlversuch oder mit „Tipp“ (10c-loesungsweg.js).
const tacAsk = () => (tacFree() ? (TC.tipp ? esc(tippText(TC.tipp)) : tippStart()) : tacTeach() + tacPrompt());
function tacPrompt() {
  const c = T(TC.g.turn() === 'w' ? 'own.white' : 'own.black');
  const card = TC.p?.lp;
  if (card?.probe) return T('own.find', { c });
  if (card?.pair <= 1) return T('class.ask') + (tdMethod().id === 'fridolin' ? ' ' + T('think.fridolin') : '');
  if (card?.capture) return T('class.rook') + ' ' + T('think.' + tdMethod().id);
  if (card?.strategy) return esc(card.question);
  if (card?.privateCard && card.question) return `<span data-still>${esc(card.source)} · </span>${esc(card.question)}`;
  if (card?.privateCard)
    return `<span data-still>${T('own.title')} · ${esc(card.source)} · </span>` + T('own.find', { c });
  if (card?.pace) return T('own.find', { c }) + ' · ' + (card.pace === 30 ? T('lp.pace') : card.pace + ' s');
  if (card?.directed)
    return T('lp.destination', { p: T(LP_SKILLS[card.id - 1].label), t: TC.sol[TC.step].slice(2, 4) });
  if (card?.rule != null) return lpRuleText(TC.p, 'g');
  if (card) {
    const goal = T(LP_SKILLS[card.id - 1].label);
    if (card.kind === 'take') return goal + ' · ' + T('lp.take');
    if (card.kind === 'isolated') return T('lp.isolated');
    if (card.kind === 'hold') return T('lp.hold');
    if (card.kind === 'save') return T('lp.save');
    if (card.kind === 'plan' || card.kind === 'develop') return T('lp.central');
    if (card.id === 10 || TC.p.id.startsWith('drill-')) return goal;
    if (card.id === 43) return T('think.theo2') + ' · ' + T('think.q5');
    const method = coOnL() ? coach().id : null;
    const cue = {
      miss: 'think.q3',
      calc: 'think.q5',
      rule: 'think.q1',
      rush: 'think.q2',
      plan: 'think.irina',
      wert: 'think.irina.x',
      nach: 'think.q1',
    }[card.cause];
    const question = T(cue || (method ? 'think.' + method : 'think.q4'));
    // Zu schnell gezogen: zwei Fragen vor jedem Zug, immer dieselben
    return goal + ' · ' + question + (card.cause === 'rush' ? ' ' + T('think.q5') : '');
  }
  return tippStart();
}
function lpRuleOpen() {
  return TC.p?.lp?.rule != null && !TC.p.lp.pace;
}
// Verliert der Zug wirklich Material? Ein gedeckter Bauer auf a3 ist keine Warnung wert.
function lpRuleLoss(g, u) {
  const x = errExplain(g, u);
  if (!x) return '';
  const a = new Chess(g.fen()),
    m = mvUci(a, u),
    r = mvUci(a, x.line[1]);
  const back = a.moves({ verbose: true }).some(n => n.to === m.to);
  const won = (m.captured ? THINK_VAL[m.captured] : 0) + (back ? THINK_VAL[r.piece] : 0);
  return THINK_VAL[m.promotion || m.piece] > won ? x.text : '';
}
// Ein Fehlversuch nennt zuerst einen konkreten Verlust. Die Frage zur Regel bleibt sichtbar.
function lpRuleMiss(r) {
  let loss = '',
    hit = null;
  try {
    hit = replyExplain(TC.g.fen(), r.u);
    loss = hit?.text || lpRuleLoss(TC.g, r.u);
  } catch (e) {
    stErr(e);
  }
  TC.help = true;
  TC.reply = hit && { fen: TC.g.fen(), line: hit.line };
  // Entwickelt, aber vor den eigenen d-Bauern gestellt: Der Grund ist wichtiger als „noch nicht“.
  boardNo($('board'), r.u.slice(2, 4));
  const block =
    r.mv.piece === 'b' &&
    TC.g.get('d' + (r.mv.color === 'w' ? 2 : 7))?.type === 'p' &&
    r.mv.to === 'd' + (r.mv.color === 'w' ? 3 : 6);
  TC.msg = esc(loss || T(block ? 'lp.blockd' : 'lp.notyet', { m: de(r.mv.san) })) + '<br>' + esc(tacPrompt());
  draw();
}
// Den Lösungszug nur auf einer Kopie prüfen. Die Aufgabe bleibt unverändert.
function tacClue(want) {
  return coOnL() ? mentorClue(TC.g, want, coach().id) : '';
}
// Was der gesuchte Zug tut, ohne Figur und Feld zu nennen. Beim Matt: Wie viele Fluchtfelder hat der König noch?
function tacNudge(g, want) {
  const copy = new Chess(g.fen()),
    move = mvUci(copy, want);
  if (!move) return '';
  if (copy.in_checkmate()) {
    const n = thinkTurn(g, copy.turn())
      ?.moves({ verbose: true })
      .filter(m => m.piece === 'k').length;
    return n ? T(n === 1 ? 'tip.mate1' : 'tip.mate', { n }) : T('tip.mate0');
  }
  return T(copy.in_check() ? 'lesson.check' : move.captured ? 'lesson.take' : 'lesson.quiet');
}
function mentorClue(g, want, id) {
  const copy = new Chess(g.fen()),
    move = mvUci(copy, want);
  if (!move) return '';
  if (id === 'erna') return thinkText(g, id);
  if (id === 'gustav') return T('lesson.file', { file: move.to[0] });
  if (id === 'theo') return T(copy.in_check() ? 'lesson.check' : move.captured ? 'lesson.take' : 'lesson.quiet');
  if (id === 'fridolin') {
    const alternatives = g.moves({ verbose: true }).filter(m => m.from === move.from);
    return T(alternatives.length === 1 ? 'lesson.options1' : 'lesson.options', { n: alternatives.length });
  }
  if (id === 'irina') {
    const n = copy.moves().length;
    return T(n === 0 ? 'lesson.answers0' : n === 1 ? 'lesson.answers1' : 'lesson.answers', { n });
  }
  return '';
}
function tacChips() {
  let h = [],
    mc = '';
  try {
    h = JSON.parse(ls.get('ot-tdh', '[]')) || [];
  } catch (e) {
    stErr(e);
  }
  try {
    mc = hjMisChip(TC.own ? 'own' : 'tac');
  } catch (e) {}
  return `<span class="tdh">${mc ? `<span class="tdc mis">${icon('book')} ${esc(mc)}</span>` : ''}${h
    .filter(d => d)
    .reverse()
    .map(d => `<span class="tdc ${d > 0 ? 'up' : 'dn'}">${d > 0 ? '+' : ''}${d}</span>`)
    .join('')}</span>`;
}
// Gestrichelt der versuchte Zug, rot die Antwort. Nur solange dieselbe Stellung offen ist.
function tacReplyMarks() {
  if (TC.state !== 'try' || !TC.reply || TC.reply.fen !== TC.g.fen()) return [];
  const [mine, theirs] = TC.reply.line;
  return [
    ['l', mine.slice(0, 4)],
    ['x', theirs.slice(0, 4)],
  ];
}
function tacArrows() {
  return [...(TC.arrow ? [['b', TC.arrow.slice(0, 4)]] : []), ...tacReplyMarks(), ...strategyMarks()];
}
function tacCard() {
  // Trainer mitten in der Aufgabe gewechselt: Der neue stellt seine eigene Frage, statt die des alten vorzutragen.
  if (TC.state === 'idle' && !TC.p) TC.msg = '';
  if (TC.state === 'try' && !TC.busy && TC.p && TC.askBy && TC.askBy !== coach().id) {
    TC.msg = TC.ask = tacAsk();
    TC.askBy = coach().id;
  }
  const p = TC.p;
  $('otitle').textContent = p?.lp
    ? lessonTitle(p)
    : TC.own
      ? T('own.title')
      : TC.len
        ? T('tm.t', { n: TC.len })
        : 'Taktik';
  $('oprogtx').textContent = p?.lp
    ? p.lp.number + '/' + p.lp.total
    : TC.own
      ? TC.own.list?.length
        ? `${TC.own.i}/${TC.own.list.length}`
        : ''
      : p
        ? `Stufe ${p.rating}` +
          (TC.len ? ' · ' + T('tm.at', { i: Math.min(TC.len, (TC.step + 1) >> 1 || 1), n: TC.len }) : '')
        : '';
  $('otrack').innerHTML = '';
  let lb = 'Taktik',
    tx = TC.msg || '';
  if (TC.state == 'off') tx = 'Taktik-Aufgaben gibt es in deiner Nextcloud.';
  if (p && (TC.state == 'solved' || TC.state == 'show' || TC.theme))
    lb = (p.themes_de || []).slice(0, 3).join(' · ') || 'Taktik';
  if (p?.own) lb = TC.weg?.on ? T('weg.why') : T('own.goal');
  if (TC.state == 'solved' && !(p?.own && TC.weg?.on)) lb = '✓ ' + lb;
  $('onum').textContent = '';
  $('olabel').innerHTML = p?.lp
    ? esc(T(TC.done ? 'audit.result.' + TC.lpOutcome : 'learn.unrated'))
    : TC.own
      ? esc(lb)
      : TC.done
        ? tacChips()
        : esc(TC.focus ? tvTheme(TC.focus) : '');
  $('oside').textContent = TC.state == 'try' ? (TC.g.turn() == 'w' ? 'Weiß' : 'Schwarz') : '';
  const st = tacStep();
  if (st) tx = st.x;
  else if (TC.state === 'try' && !tx && TC.g)
    try {
      tx = thinkHTML(TC.g, coOnL() ? coach().id : '');
    } catch (e) {
      stErr(e);
    }
  if (coOnL()) tx = lehrSie(tx);
  $('otext').innerHTML =
    coOnL() && tx
      ? coBubHTML(tx, TC.state == 'solved' ? 'praise' : / ist es nicht/.test(tx) ? 'crit' : '', st ? st.h : '')
      : tx + (st ? st.h : '');
  if (st) {
    st.bind($('otext'));
  }
  if (p?.lp) {
    const c = p.lp;
    $('olabel').textContent =
      tdMethod().n +
      ' · ' +
      (c.travel ? T('learn.unrated') : TC.done ? T('audit.result.' + TC.lpOutcome) : T('class.play'));
    $('oside').textContent = T(TC.me === 'w' ? 'own.white' : 'own.black');
    if (c.pace && TC.state === 'try') lessonTimer(c);
  }
  tacRate();
  if (TC.own && (['ownError', 'ownEmpty', 'ownDone'].includes(TC.state) || (TC.state === 'off' && hjMis('own')))) {
    const action =
      TC.state === 'ownError'
        ? stT(['Erneut versuchen', 'Try again'])
        : TC.state === 'ownEmpty'
          ? stT(['Meine Partien', 'My games'])
          : TDL.run
            ? trainingEnd().t
            : T('train.back');
    if (hjMis('own')?.k === 'hoe1') {
      extRow(T('learn.examples'), action, 'a');
      if (TC.state === 'off') $('prepb').classList.add('hide');
      $('prepa').disabled = $('prepb').disabled = false;
      $('prepshare')?.classList.add('hide');
      return;
    }
    extRow('', action);
    $('prepa').classList.add('hide');
    $('prepshare')?.classList.add('hide');
    $('prepb').disabled = false;
    return;
  }
  const active = TC.state === 'try',
    label =
      active && TC.hintStage === 2
        ? trRaw('Lösung')
        : active && TC.hintStage === 1 && (!tacFree() || TC.tipp === 3)
          ? T(lpRuleOpen() ? 'lp.target' : 'lesson.piece')
          : trRaw('Tipp');
  const next =
    active && p?.lp
      ? trRaw('Überspringen')
      : p?.lp && TC.state === 'show'
        ? T('skill.retry')
        : p?.lp?.capture || p?.lp?.travel
          ? lessonNextLabel(p.lp)
          : epRun?.done
            ? T('tab.hero')
            : (TC.done && tacEnd()?.t) || trRaw('Weiter');
  extRow(label, next, active ? null : 'b');
  $('prepa').disabled = !active || TC.busy;
  $('prepb').disabled = (!window.__SERVER && !p?.lp) || TC.state === 'load' || TC.busy;
  if (!TC.p || !['try', 'show', 'solved'].includes(TC.state)) {
    $('prepshare').classList.add('hide');
    return;
  }
  if (!$('tacChat')) {
    const chat = document.createElement('button');
    chat.type = 'button';
    chat.id = 'tacChat';
    chat.onclick = tacticDialog;
    $('preprow').append(chat);
    for (const [id, go] of [
      ['tacProbe', probeAuf],
      ['tacZweifel', mistZweifel],
    ]) {
      const b = document.createElement('button');
      b.type = 'button';
      b.id = id;
      b.onclick = go;
      $('preprow').append(b);
    }
  }
  boardTools($('preprow'), 'tactic');
  const warum = !active && !!TC.weg && (!TC.weg.on || !!TC.probe);
  toolCaption('prepa', 'bulb', TC.probe ? T('probe.end') : warum ? T('weg.why') : label);
  $('tacChat').onclick = p?.lp ? lessonNote : tacticDialog;
  if (p?.lp) toolCaption('tacChat', 'book', T('mx.notes'));
  else toolCaption('tacChat', 'message', T('mx.chat'), trRaw('Trainer fragen'));
  toolCaption('prepshare', 'link', trRaw('Teilen'));
  toolCaption(
    'prepb',
    active ? 'skip' : 'forward',
    next,
    active && !p?.lp ? next + ' · ' + trRaw('Überspringen') : next,
  );
  toolCaption('tacProbe', 'wechsel', T('probe.t'));
  toolCaption('tacZweifel', 'search', T('zwei.t'));
  $('tacProbe').classList.toggle('hide', active || !TC.weg || !!TC.probe || TC.weg.L.gs[1].game_over());
  $('tacZweifel').classList.toggle('hide', active || !p?.own);
  $('tacProbe').disabled = $('tacZweifel').disabled = !!TC.busy;
  $('tacChat').disabled = $('prepshare').disabled = !!TC.busy;
  // Fertig: „Nächste Aufgabe“ steht schon groß unter dem Brett, ein Tipp hilft nicht mehr.
  if (!active) {
    $('prepa').classList.toggle('hide', !warum);
    $('prepa').disabled = !warum || TC.busy;
    krKnopf('prepb', !TC.probe && wegOffen() ? trRaw('Weiter') : tacNavNext() ? tacWeiter() : next, true);
    $('prepb').classList.add('pri');
  }
  if (p?.lp?.privateCard) $('prepshare').classList.add('hide');
  $('prepshare').onclick = () => {
    if (!TC.p?.lp?.privateCard) soShareTac();
  };
}
// Nur die sichtbare Stellung übermitteln. Keine Namen, privaten Kommentare oder Lösungszüge.
function tacticDialog() {
  if (bdToggle('tacDialog')) return;
  const g = TC.vg || TC.g,
    fen = g.fen(),
    p = TC.p,
    c = coach(),
    open = TC.state === 'try';
  const tip = thinkText(g, c.id) || T('think.q4'),
    service = SAMPLE;
  const controller = new AbortController();
  const w = bdPanel(
    'tacDialog',
    icon('message') + ' ' + esc(c.n),
    `<p>${esc(tip)}</p><div class="tacReply" aria-live="polite"></div>` +
      (service
        ? `<form class="tacAsk"><input maxlength="600" required aria-label="${esc(trRaw('Trainer fragen'))}" autocomplete="off"><button type="submit" class="btn pri">${esc(trRaw('Fragen'))}</button></form>`
        : `<p class="hint">${esc(trRaw('Für Fragen brauche ich die KI der Nextcloud – die ist hier nicht eingerichtet.'))}</p>`),
    () => controller.abort(),
    bdBoard,
  );
  const form = w.querySelector('form');
  if (!form) {
    w.querySelector('p').remove();
    mentorPractice(
      w.querySelector('.tacReply'),
      fen,
      open
        ? () => {
            if (TC.p === p && TC.state === 'try') {
              TC.hinted = true;
              TC.help = true;
            }
          }
        : null,
    );
    return;
  }
  const input = form.querySelector('input'),
    send = form.querySelector('button'),
    log = w.querySelector('.tacReply'),
    history = [];
  input.focus();
  form.onsubmit = async e => {
    e.preventDefault();
    const q = input.value.trim();
    if (!q || send.disabled || TC.p !== p || mode !== 'tactic' || (TC.vg || TC.g).fen() !== fen) return;
    input.value = '';
    send.disabled = true;
    const prompt = document.createElement('b'),
      reply = document.createElement('p');
    prompt.textContent = q;
    reply.textContent = trRaw('Denke nach …');
    log.append(prompt, reply);
    const context =
      aiLang(
        'Antworte auf Deutsch als Schachtrainer in zwei kurzen Sätzen. Stelle eine Denkfrage. Verrate keine Lösung und erfinde keine Züge.',
      ) + coPersona();
    history.push({ role: 'user', content: (history.length ? '' : context + '\nFEN: ' + fen + '\n') + q });
    try {
      const r = await service(history, { signal: controller.signal, cache: false, modelTier: 'default' });
      if (controller.signal.aborted || TC.p !== p || mode !== 'tactic' || (TC.vg || TC.g).fen() !== fen) return;
      if (!r.text?.trim()) throw new Error('Empty reply');
      reply.textContent = r.text;
      bdShow();
      if (open && TC.state === 'try') {
        TC.hinted = true;
        TC.help = true;
      }
      history.push({ role: 'assistant', content: r.text });
    } catch (err) {
      history.pop();
      reply.textContent = T('rn.unavailable');
    }
    if (history.length >= 6) {
      form.hidden = true;
      return;
    }
    send.disabled = false;
    if (!controller.signal.aborted) input.focus();
  };
}
function tacTap(n) {
  if (TC.probe) return probeTap(n);
  if (TC.state != 'try' || TC.busy) return;
  if (strategyField()) return strategySquare(n);
  // Neue Zughilfe-Stufe: einmal sagen, sobald man eine Figur nimmt und in der Blase noch nichts steht.
  const neu = tacFree() && !TC.msg && !TC.tipp && TC.g.get(n)?.color === TC.g.turn() ? zhAnsage() : '';
  if (neu) TC.msg = esc(neu);
  const r = extSel(n);
  if (!r) return;
  tacAttempt(r);
}
function tacAttempt(r) {
  const want = TC.sol[TC.step];
  const t = new Chess(TC.g.fen());
  const m = mvUci(t, r.u);
  const mate = m && t.in_checkmate();
  const card = TC.p?.lp;
  if (card?.capture) return lessonTry(r.u, m, t, card);
  if (card?.answers && TC.step === 1 && card.answers.includes(r.u)) {
    TC.sol[TC.step] = r.u;
    mvUci(TC.g, r.u);
    TC.step++;
    if (card.kind === 'plan') {
      draw();
      lpCentre(m.to);
      return;
    }
    tacDone(true);
    return;
  }
  if (card?.id <= 6 && !card.privateCard) {
    const valid = m && m.piece === 'rbnpqk'[TC.p.lp.id - 1] && m.to === want.slice(2, 4);
    if (!valid) {
      TC.help = true;
      boardNo($('board'), r.u.slice(2, 4));
      TC.msg = tacTeach() + esc(T('skill.retry')) + ' · ' + tacPrompt();
      draw();
      return;
    }
    TC.sol[TC.step] = r.u;
    mvUci(TC.g, r.u);
    TC.step++;
    tacDone(true);
    return;
  }
  if (r.u === want || (mate && !card?.answers)) {
    TC.mark = null;
    mvUci(TC.g, mate ? r.u : want);
    TC.step++;
    TC.arrow = null;
    boardClear();
    if (TC.step >= TC.sol.length || mate) {
      tacDone(true);
      return;
    }
    boardYes($('board'), want.slice(2, 4));
    TC.msg = 'Richtig! Weiter …';
    TC.busy = true;
    draw();
    const serial = TC.request;
    setTimeout(() => {
      if (mode != 'tactic' || TC.request !== serial) return;
      TC.busy = false;
      mvUci(TC.g, TC.sol[TC.step]);
      TC.step++;
      TC.hintStage = 0;
      TC.tipp = 0;
      TC.msg = coOnL() ? esc(tnT('tn.und')) : 'Und jetzt?';
      draw();
    }, 500);
    return;
  }
  // Der erste falsche Zug dieser Aufgabe, für den Index (58e-uebungen.js)
  if (TC.falsch?.p !== TC.p)
    TC.falsch = {
      p: TC.p,
      fen: TC.g.fen(),
      u: r.u,
      line: TC.sol.slice(TC.step),
      t: TC.step === 1 && TC.t0 ? Math.round((Date.now() - TC.t0) / 1000) : null,
    };
  if (card?.strategy) return strategyMiss();
  if (card?.rule != null && !card.pace) return lpRuleMiss(r);
  if (card?.privateCard) {
    boardNo($('board'), r.u.slice(2, 4));
    TC.help = true;
    TC.msg = esc(T('open.unclear') + ' · ' + T('think.' + tdMethod().id));
    draw();
    return;
  }
  if (TC.p && TC.p.own) {
    TC.busy = true;
    TC.msg = T('own.check');
    draw();
    const serial = TC.request,
      fen = TC.g.fen(),
      me = TC.g.turn(),
      a = new Chess(fen),
      b = new Chess(fen);
    mvUci(a, r.u);
    mvUci(b, want);
    Promise.all([evalPos(a.fen(), 500), evalPos(b.fen(), 500)]).then(([ea, eb]) => {
      if (TC.request !== serial) return;
      TC.busy = false;
      if (mode != 'tactic' || !TC.p || !TC.p.own) return;
      if (ea && eb && ea.src != 'keine' && pov(eb, me) - pov(ea, me) < WEG_GLEICH) {
        mvUci(TC.g, r.u);
        TC.step = TC.sol.length;
        TC.alt = true;
        TC.line = [r.u, ...(ea.pv || [])];
        tacDone(true);
        return;
      }
      tacMiss({ ...r, dann: ea?.pv?.[0] });
    });
    return;
  }
  if (tacFree() && rtRechnen(TC.g.fen(), r.u, wegLinie())) {
    const serial = TC.request,
      a = new Chess(TC.g.fen());
    mvUci(a, r.u);
    TC.help = TC.busy = true;
    evalPos(a.fen(), 300)
      .catch(() => null)
      .then(e => {
        if (TC.request !== serial) return;
        TC.busy = false;
        if (mode === 'tactic') tacMiss({ ...r, dann: e?.pv?.[0] });
      });
    return;
  }
  tacMiss(r);
}
// Gelöst: Häkchen am Feld des eigenen letzten Zuges, Sterne nur ohne Hilfe und ohne Fehlversuch.
function tacMark() {
  const m = TC.vh.filter(m => m.c === TC.me).at(-1);
  if (m) boardYes($('board'), m.u.slice(2, 4), TC.help || TC.hinted ? 'done' : 'star');
}
// Fehlversuch: zuerst die Antwort des Gegners nennen und am Brett zeigen. Die Frage der Lehrperson folgt nur, wenn es keine gibt.
function tacMiss(r) {
  if (tacFree()) return tippMiss(r);
  const fen = TC.g.fen(),
    coached = coOnL();
  let hit = null,
    near = null;
  try {
    hit = coached && mateMissed(fen, r.u) ? null : replyExplain(fen, r.u);
    near = hit ? null : errExplain(TC.g, r.u);
  } catch (e) {
    stErr(e);
  }
  TC.help = true;
  TC.reply = hit && { fen, line: hit.line };
  const lead = coached ? (near && coach().id !== 'fridolin' ? near.text : '') : (hit || near)?.text || '';
  TC.msg =
    (lead ? esc(lead) + ' ' : '') + (coached ? mentorRetry(fen, r.u, coach().id) : T('own.wrong', { m: de(r.mv.san) }));
  draw();
  boardNo($('board'), r.u.slice(2, 4));
  // Das Trainerbild läge sonst auf dem Pfeil der Antwort.
  if (hit) return cofCancel();
  coFly('nachdenklich', r.u.slice(2, 4), { noText: true });
}
// TC.help schließt Fehlversuche ein. Nur TC.hinted belegt eine angeforderte Hilfe.
function tacOutcome(ok, state = TC) {
  return !ok ? 'shown' : state.pieceShown ? 'piece' : state.hinted ? 'clue' : state.help ? 'retry' : 'clean';
}
function tacRecord(ok, from) {
  // Weiter ohne Lösungsanzeige ist kein Beleg für eine Schwierigkeit.
  const p = TC.p;
  if (!p || (!ok && (from == null || p.own))) return;
  if (!p.own && (!ok || TC.help || TC.hinted)) {
    try {
      studyRemember(p);
      hjSave();
    } catch (e) {
      stErr(e);
    }
  }
  const result = tacOutcome(ok);
  tdEvent(ok ? 'tac' : 'tacShown', {
    puzzle: p.id,
    themes: p.themes ? String(p.themes).split(' ') : [],
    own: !!p.own,
    focus: TC.focus,
    result,
  });
}
/* Das Schlusswort im Ton des Trainers: glatt gelöst, nach einem Fehlversuch, mit Tipp oder gezeigt.
   Solange es davon keine Aufnahme gibt, steht es nur da. Sonst bliebe auch die Erklärung danach stumm. */
function tacSchluss(art) {
  const id = coach().id,
    t = tnWahl('fin.' + id + '.' + art, TC.startFen);
  return vlFind(vlWho(id), t).length ? esc(t) : `<span data-still>${esc(t)}</span>`;
}
async function tacDone(ok, from) {
  TC.nach = '';
  if (TC.p?.lp) {
    if (TC.done) return;
    TC.state = ok ? 'solved' : 'show';
    TC.done = true;
    ixTaktik(ok, from);
    tacVInit(from);
    if (ok) tacMark();
    TC.lpOutcome = lpRecord(
      TC.p,
      !ok || TC.help ? 1 : TC.hinted ? 2 : 3,
      !ok ? 'shown' : TC.hinted ? 'help' : TC.help ? 'retry' : 'ok',
    );
    if (TC.lpOutcome === 'shown') TC.lpOutcome = 'seen';
    TC.msg =
      TC.p.lp.rule != null
        ? esc(lpRuleText(TC.p, 'w'))
        : `<span data-still>${esc(T(LP_SKILLS[TC.p.lp.id - 1].label))}</span>`;
    if (TC.p.lp.pace) {
      const seconds = Math.round((Date.now() - TC.t0) / 1000);
      TC.msg = esc(T(LP_SKILLS[TC.p.lp.id - 1].label)) + ' · ' + seconds + ' s / ' + TC.p.lp.pace + ' s';
      if (seconds > TC.p.lp.pace) TC.msg += ' · ' + esc(T('lp.rush'));
      if (TC.help) TC.msg += '<br>' + esc(T('lp.why') + ' ' + T('think.' + tdMethod().id));
    }
    const c = TC.p.lp;
    if (c.capture) {
      const reason =
        c.capture === 'pin'
          ? T('learn.pin')
          : c.capture === 'hold'
            ? T('learn.hold')
            : T(c.capture === 'trade' ? 'learn.trade' : 'learn.take');
      const why = c.pair === 0 ? T('class.b5') : c.pair === 1 ? T('class.b7') : reason;
      TC.msg = esc([c.tryLine, ok && c.played, why, T('class.check')].filter(Boolean).join(' · '));
    } else if (c.privateCard && c.chain) {
      if (ok && HJ.s.chain?.cur === c.chain.sig && chainNext(chainCur()) === c.chain.step) {
        chainDone({
          chain: c.chain,
          help: TC.lpOutcome !== 'ok',
          wrong: !!TC.help,
          chainFirst: TC.help ? 'bad' : 'good',
        });
      }
      TC.msg = esc(c.source + ' · ' + c.mine + ' → ' + TC.sol[1] + ' · ' + T('think.' + tdMethod().id));
    } else if (c.strategy) TC.msg = strategyDone();
    else if (c.privateCard && c.explanation) TC.msg = esc(c.explanation);
    else if (c.privateCard)
      TC.msg = esc(
        T('own.title') + ' · ' + c.source + ' · ' + c.mine + ' → ' + TC.sol[1] + ' · ' + T('think.' + tdMethod().id),
      );
    else if (c.rule != null && !c.pace) {
      if (c.row?.[0] !== 'x') TC.msg += '<br>' + esc(lpEigen('mind', c.rule));
      if (ok) {
        const s = lpLoad(),
          rules = (s.rules ||= {});
        rules[c.rule] = lpRuleNext(rules[c.rule], c.row, !TC.help && !TC.hinted);
        s.ruleIndex = ((s.ruleIndex || 0) + 1) % 22;
        lpStore(s);
      }
    } else if (!c.pace) {
      // Hat das Thema keinen Grundsatz, steht hier, was es bedeutet. Bei Taktikmotiven sagt das schon tacStep.
      const rule = lpIntroduction(c.id) || (tacMotif(TC.p) ? '' : lpMeaning(c.id));
      if (rule) TC.msg += '<br>' + esc(rule);
    }
    // Eine Stufe höher oder zurück (59b-zugtiefe.js): Das steht vorn, damit man es ohne Aufklappen liest.
    if (TC.ztSatz) TC.msg = esc(TC.ztSatz) + '<br>' + TC.msg;
    if (TC.p.lp.kind === 'plan' || TC.p.lp.kind === 'develop') {
      const t = TC.sol[1].slice(2, 4);
      const [a, b] = ['c3', 'f6'].includes(t) ? ['e4', 'd5'] : ['d4', 'e5'];
      TC.msg += '<br>' + esc(T('lp.aims', { s: t, a, b }));
    }
    draw();
    if (TDL.due) trainingResult();
    return;
  }
  tacRecord(ok, from);
  ixTaktik(ok, from);
  if (TC.p?.own)
    try {
      mistDone(TC.p.own, tacOutcome(ok));
    } catch (e) {
      stErr(e);
    }
  const special = epRun,
    serial = TC.request;
  if (special) epProgress(special, ok);
  try {
    if (!TC.hinted) thinkCount(ok && !TC.help, thinkKey(), TC.startFen);
    if (ok) rtGeloest();
    hjSave();
  } catch (e) {
    stErr(e);
  }
  TC.state = ok ? 'solved' : 'show';
  TC.done = true;
  tacVInit(from);
  if (ok) tacMark();
  try {
    soDone(ok);
  } catch (e) {
    stErr(e);
  }
  if (ok)
    try {
      hjCount(TC.p?.own ? 'own' : 'tac', {
        id: TC.p?.own ? TC.p.own.fen + '|' + TC.p.own.pre : TC.p?.id,
        help: !!(TC.help || TC.hinted),
        focus: TC.focus,
        themes: String(TC.p?.themes || '')
          .split(/\s+/)
          .filter(Boolean),
      });
    } catch (e) {
      stErr(e);
    }
  if (TC.p?.own) {
    wegNeu(!ok);
    // Allein gefunden: kurz sagen, was es bringt. Den ganzen Weg gibt es auf „Warum?“.
    const kern = TC.weg?.steps.findLast(s => s.k != null)?.x;
    TC.msg = ok ? [tnT(TC.alt ? 'own.alt' : 'own.ok', TC.startFen), ...(kern || [])].map(esc).join(' ') : '';
    if (ok)
      try {
        wmPuzzle(true, TC.own && TC.own.t);
      } catch (e) {
        stErr(e);
      }
    TC.alt = false;
    draw();
    cofCancel();
    return;
  }
  let rr = null;
  try {
    const b = { id: TC.p.id, ok, help: TC.help || TC.hinted, outcome: tacOutcome(ok), miss: !!TC.help };
    rr = await nrPost('/api/tactics/result', b);
  } catch (e) {
    stErr(e);
  }
  if (serial !== TC.request || (special && epRun !== special)) return;
  if (ok && !TC.help && !TC.hinted)
    try {
      hjTh(TC.p.themes);
    } catch (e) {
      stErr(e);
    }
  TC.delta = rr ? rr.delta || 0 : null;
  if (rr && !TC.own)
    try {
      const h = JSON.parse(ls.get('ot-tdh', '[]')) || [];
      h.push(TC.delta);
      ls.set('ot-tdh', JSON.stringify(h.slice(-30)));
    } catch (e) {
      stErr(e);
    }
  wegNeu(!ok, from);
  TC.msg = tacSchluss(ok ? (TC.hinted ? 'tipp' : TC.help ? 'miss' : 'glatt') : 'zu');
  cofCancel();
  if (ok)
    try {
      wmPuzzle(false, null, TC.p && TC.p.themes);
    } catch (e) {
      stErr(e);
    }
  // Was mit der Wertung passiert, steht nach der Erklärung.
  if (rr && (TC.help || TC.hinted || !ok) && TC.delta)
    try {
      TC.nach =
        ' <span data-still>' +
        (ok && TC.hinted
          ? stT([
              'Mit Tipp zählt die Aufgabe nicht als gelöst: Wertung {d}.',
              'With a hint the puzzle does not count as solved: rating {d}.',
            ])
          : stT(['Wertung {d}.', 'Rating {d}.'])
        ).replace('{d}', (TC.delta > 0 ? '+' : '') + TC.delta) +
        '</span>';
    } catch (e) {
      stErr(e);
    }
  if (ok && TC.mt && (TC.help || TC.hinted))
    try {
      TC.msg += ' <span data-still>' + (HJ_DE() ? 'Merk dir: ' : 'Remember: ') + hjMisHint(TC.mt) + '</span>';
    } catch (e) {
      stErr(e);
    }
  if (special?.story) TC.msg += '<br>' + esc(special.story);
  else if (ok) {
    const hs = hjTrainSay('tac');
    if (hs) TC.msg += ' <span data-still>' + hs + '</span>';
  }
  draw();
  tacStatus();
  if (TDL.due) trainingResult();
}
function tacA() {
  if (TC.own && ['off', 'ownError', 'ownEmpty', 'ownDone'].includes(TC.state) && hjMis('own')?.k === 'hoe1')
    return studyStart('hoe1');
  if (TC.done && tacFree() && TC.weg && !TC.busy) return TC.probe ? probeZu() : wegGeh(0);
  if (TC.state !== 'try' || TC.busy) return;
  const want = TC.sol[TC.step];
  if (!want) return;
  if (TC.p?.lp?.strategy && TC.hintStage !== 2) return strategyHint();
  if (!TC.hinted && !TC.p?.lp?.travel) thinkOn();
  TC.reply = null;
  TC.hinted = true;
  if (tacFree() && (TC.tipp || 0) < 4) {
    TC.msg = tippWeiter();
    if (TC.tipp === 4) TC.pieceShown = true;
    draw();
    return;
  }
  if (!TC.hintStage) {
    // Ein Tipp sagt immer etwas Neues. Was schon als Frage in der Aufgabe steht, zählt nicht.
    const plain = x => {
        const d = document.createElement('div');
        d.innerHTML = x;
        return d.textContent.trim();
      },
      asked = plain(tacPrompt());
    const clue =
      TC.p?.lp?.pair <= 1
        ? T('class.look')
        : [
            TC.mt && TC.step === 1 && hjMisHint(TC.mt),
            tacClue(want),
            thinkText(TC.g, coach().id),
            tacNudge(TC.g, want),
          ].find(x => x && !asked.includes(plain(x))) || T('think.q4');
    if (clue) {
      TC.hintStage = 1;
      TC.msg = lpRuleOpen() ? esc(tacPrompt()) + '<br>' + clue : clue;
      draw();
      return;
    }
  }
  if (TC.hintStage !== 2) {
    TC.pieceShown = true;
    TC.hintStage = 2;
    if (lpRuleOpen()) {
      // Bei Regeln ist das Zielfeld die zweite Hilfe. Die Frage bleibt stehen.
      hintSq = want.slice(2, 4);
      TC.msg = esc(T('lp.destination', { p: tacPrompt(), t: hintSq }));
      draw();
      return;
    }
    hintSq = want.slice(0, 2);
    TC.msg =
      TC.p?.lp?.pair <= 1
        ? T('class.count')
        : coOnL()
          ? T('lesson.square', { sq: hintSq })
          : 'Tipp: Diese Figur zieht.';
    draw();
    return;
  }
  boardClear();
  TC.arrow = null;
  const s0 = TC.g.history().length;
  const rest = TC.sol.slice(TC.step);
  const t = new Chess(TC.g.fen());
  const sans = rest.map(u => {
    const m = mvUci(t, u);
    return m ? de(m.san) : u;
  });
  TC.sol.slice(TC.step).forEach(u => mvUci(TC.g, u));
  if (TC.p?.lp?.capture === 'trade') mvUci(TC.g, TC.p.lp.reply);
  TC.step = TC.sol.length;
  const serial = TC.request;
  tacDone(false, s0).then(() => {
    // Inzwischen kann eine andere Aufgabe da sein.
    if (TC.request !== serial) return;
    draw();
    // Mit Erklärung geht es Zug für Zug, ohne spielt sich die Lösung von selbst ab.
    if (!TC.weg?.on) tacPlay(s0);
  });
}
// Steht „Nächste Aufgabe“ in der Zugleiste unter dem Brett?
// Womit der Hauptknopf nach der letzten Karte oder der letzten Aufgabe des Plans weitergeht, sonst null
function tacEnd() {
  const c = TC.p?.lp;
  // Mitten in einer Gruppe aus „Wiederholen“ geht es mit ihrer nächsten Stellung weiter.
  if (TDL.due && (TC.own || (c && c.number < c.total))) return null;
  const on = trainingOn();
  if (on || !c) return on;
  if (c.free && lpFreeRound?.way) return null;
  if (c.free || c.rule != null ? !(c.number < c.total) : tdPlan().P.tasks.find(t => t.action === 'lp')?.done)
    return trainingHome();
  return null;
}
// Der goldene Knopf nach der Lösung sagt, was kommt.
function tacWeiter() {
  const end = TC.p?.lp?.travel || TC.p?.lp?.capture || TC.own || epRun?.done ? null : tacEnd();
  if (TC.p?.lp?.demo) return T('lp.du');
  return TC.p?.lp && TC.state === 'show'
    ? T('skill.retry')
    : TC.p?.lp?.travel || TC.p?.lp?.capture
      ? lessonNextLabel(TC.p.lp)
      : epRun?.done
        ? T('tab.hero')
        : TC.own
          ? trRaw('Nächster Fehler')
          : end?.t || trRaw('Nächste Aufgabe');
}
const tacNavNext = () =>
  mode == 'tactic' && !!TC.done && !!window.__SERVER && !(TC.own && TC.own.list && TC.own.i >= TC.own.list.length);
/* Lösung Schritt für Schritt nachspielen */
function tacVClear() {
  clearTimeout(TC.pt);
  TC.playing = false;
  TC.vh = null;
  TC.vg = TC.ln = null;
  TC.vi = 0;
  TC.v0 = 0;
}
function tacVInit(from) {
  TC.ln = null;
  TC.eigen = [];
  TC.vh = TC.g
    .history({ verbose: true })
    .map(m => ({ u: m.from + m.to + (m.promotion || ''), san: m.san, c: m.color }));
  TC.v0 = from == null ? 0 : from;
  TC.vi = TC.vh.length;
  TC.vg = null;
}
function tacView(i) {
  const h = tacZuege();
  if (!h || !TC.p) return;
  i = Math.max(0, Math.min(h.length, i));
  TC.vi = i;
  TC.probe = null;
  wegBlatt(i);
  if (i < h.length) {
    const g = new Chess(TC.p.fen);
    for (let k = 0; k < i; k++) mvUci(g, h[k].u);
    TC.vg = g;
    TC.arrow = h[i].u;
  } else if (TC.ln) {
    const g = new Chess(TC.p.fen);
    h.forEach(m => mvUci(g, m.u));
    TC.vg = g;
    TC.arrow = null;
  } else {
    TC.vg = null;
    TC.arrow = null;
  }
  boardClear();
  draw();
}
function tacStop() {
  clearTimeout(TC.pt);
  TC.playing = false;
}
function tacPlay(from) {
  const h = TC.vh;
  if (!h) return;
  TC.ln = null;
  tacStop();
  TC.playing = true;
  tacView(from != null ? from : TC.vi >= h.length ? 0 : TC.vi);
  const tk = () => {
    if (mode != 'tactic' || TC.vh !== h || !TC.playing) return;
    if (TC.vi >= h.length) {
      TC.playing = false;
      draw();
      return;
    }
    tacView(TC.vi + 1);
    TC.pt = setTimeout(tk, 1300);
  };
  TC.pt = setTimeout(tk, 900);
}
/* Das eine Motiv, das nach der Aufgabe benannt und erklärt wird. Das Besondere geht vor dem Allgemeinen:
   Eine Gabel im Endspiel heißt Gabel. Ein reines Matt erklärt schon mateExplanation. */
const TAC_MOTIFS = [
  'doubleCheck',
  'fork',
  'skewer',
  'pin',
  'discoveredAttack',
  'trappedPiece',
  'backRankMate',
  'deflection',
  'attraction',
  'hangingPiece',
  'promotion',
  'sacrifice',
  'defensiveMove',
  'endgame',
  'opening',
];
function tacMotif(p) {
  if (p?.lp) return TAC_CARD[LP_SKILLS[p.lp.id - 1]?.label] || '';
  const t = String(p?.themes || '').split(' '),
    k = TAC_MOTIFS.find(k => t.includes(k)) || '';
  return ['endgame', 'opening'].includes(k) && t.some(x => x.startsWith('mateIn')) ? '' : k;
}
function tacStep() {
  const h = tacZuege();
  if (mode != 'tactic' || !TC.p || !h || !h.length || !(TC.state == 'solved' || TC.state == 'show')) return null;
  const i = TC.vi,
    N = h.length,
    bl = TC.p.fen.split(' ')[1] == 'b',
    col = c => T(c == 'w' ? 'own.white' : 'own.black');
  const num = k => zlZahl(TC.p.fen, k),
    neben = TC.ln && tacZeilenText(i);
  let x;
  if (TC.probe) x = TC.msg;
  else if (neben) x = neben;
  else if (TC.weg?.on && !TC.ln) x = wegStep();
  else if (i == 0) x = T('tac.st.start', { c: col(bl ? 'b' : 'w') });
  else {
    const m = h[i - 1],
      sm = `<strong>${esc(num(i - 1) + ' ' + de(m.san))}</strong>`;
    x = T(m.c == TC.me ? (i - 1 >= TC.v0 && TC.state == 'show' ? 'tac.st.sol' : 'tac.st.me') : 'tac.st.opp', { m: sm });
    x += /#/.test(m.san)
      ? ' · ' + T('tac.st.mate')
      : /\+/.test(m.san)
        ? ' · ' + T('tac.st.check')
        : /x/.test(m.san)
          ? ' · ' + T('tac.st.cap')
          : '';
    if (i >= N && !TC.ln) {
      // Den letzten Zug zeigen schon Zugleiste und Zugkette. So ist die Erklärung zu sehen, ohne aufzuklappen.
      x = TC.msg + (/#/.test(m.san) ? ` <span data-still>${esc(T('tac.st.mate'))}</span>` : '');
      const motif = TC.own ? '' : tacMotif(TC.p),
        nm = TC.own ? '' : nmAufgabe();
      if (nm && nmDa(nm)) x += ' ' + esc(nmSagt(nm));
      else if (motif)
        x += ` <strong>${esc(T('motif.t', { m: T('theme.' + motif) }))}</strong> ${esc(T('motif.' + motif))}`;
      if (nm && !nmDa(nm) && nmSagt(nm)) x += ' ' + esc(nmSagt(nm));
      if (m.san.endsWith('#')) x += ' ' + esc(mateExplanation(TC.g.fen()));
      x += TC.nach || '';
    }
  }
  // Blättern geht über die eine Zugleiste unter dem Brett. Hier stehen nur die Züge zum Antippen.
  const versuch = TC.eigen.indexOf(TC.probe),
    an = TC.probe
      ? { id: versuch < 0 ? 'weg' : 'eigen' + versuch, i: TC.probe.us.length + 1 }
      : { id: TC.ln?.id || 'weg', i };
  return { x, h: zlHtml(TC.p.fen, tacZeilen(), an), bind: el => zlBind(el, tacZu) };
}
function tacRate() {
  const el = $('tacrate'),
    I = TC.info;
  if (mode != 'tactic' || TC.p?.lp || TC.own || !I || !I.me || !I.count) {
    el.classList.add('hide');
    return;
  }
  const d =
    TC.done && TC.delta
      ? ` <span class="${TC.delta > 0 ? 'up' : 'dn'}">${TC.delta > 0 ? '+' : ''}${TC.delta}</span>`
      : '';
  // Vor dem ersten gewerteten Versuch nur die Wertung – keine leere Statistik „0 von 0“.
  el.innerHTML = `${esc(T('tac.rate'))} <b>${I.me.rating}</b>${d}${(I.me.n ?? 0) > 0 ? ' · ' + esc(T('tac.solved', { n: I.me.ok ?? 0, m: I.me.n })) : ''}`;
  const o = I.me.outcomes;
  if (o) {
    const labels = {
      retry: 'proof.corrected',
      clue: 'grade.clue',
      piece: 'grade.piece',
      shown: 'audit.result.seen',
      legacy: 'proof.assisted',
    };
    const parts = Object.entries(labels)
      .filter(([k]) => o[k] > 0)
      .map(([k, label]) => T(label) + ' · ' + o[k]);
    if (parts.length) el.append(document.createElement('br'), parts.join(' / '));
  }
  el.classList.toggle('hide', ['try', 'intro', 'load'].includes(TC.state));
}
document.addEventListener('keydown', e => {
  if (mode != 'tactic' || !TC.vh || !tacStep() || /TEXTAREA|INPUT|SELECT/.test(e.target.tagName)) return;
  if (e.key == 'ArrowRight') {
    tacStop();
    tacView(TC.vi + 1);
    e.preventDefault();
  }
  if (e.key == 'ArrowLeft') {
    tacStop();
    tacView(TC.vi - 1);
    e.preventDefault();
  }
});
function tacB() {
  if (TC.busy) return;
  if (TC.done && !TC.probe && wegOffen()) return wegGeh(TC.weg.i + 1);
  if (TC.p?.lp) {
    tacStop();
    const c = TC.p.lp;
    // Nach dem Beispiel und nach einer angesehenen Lösung geht es mit einer anderen Stellung zum selben Grundsatz weiter.
    if (c.rule != null && !c.pace && TC.done && (c.demo || TC.state === 'show')) return lpExample(c.rule);
    if (TC.state === 'show' && (c.travel || c.capture || c.rule != null || c.privateCard)) return lessonStart(TC.p);
    if (c.travel) return goTab('train');
    if (c.capture) {
      if (!TC.done) return goTab('train');
      if (c.number < c.total) return lessonCapture(c.number);
      if (TDL.run) return trainingEnd().go();
      if (c.mixed) return trainingLaunch({ action: 'study', go: () => studyStart('open') });
      return goTab('train');
    }
    if (c.strategy && TC.done && c.number < c.total && strategyStart(c.number + 1, c.total, c.skip)) return;
    if (c.privateCard) return TDL.run ? trainingEnd().go() : goTab('train');
    if (TC.p.lp.free && lpFreeRound?.way && TC.done) return wayNext();
    if (TC.p.lp.free && lpFreeRound && TC.done) {
      if (TC.state !== 'show') lpFreeRound.solved++;
      if (lpFreeRound.solved < lpFreeRound.target) return lpLaunch(lpFreeRound);
      if (lpFreeRound.ut) utFertig(lpFreeRound.ut);
    }
    if (TC.p.lp.free || TC.p.lp.rule != null) return (TC.done ? trainingEnd() : trainingHome()).go();
    const task = tdPlan().tasks.find(t => t.action === 'lp');
    // Nach der Lernprobe steht der Plan auf „Heute“.
    if (TC.done && c.probe && task?.done) return goTab('heute');
    if (!TC.done || !task || task.done) return (TC.done ? trainingEnd() : trainingHome()).go();
    return lpLaunch(task);
  }
  if (epRun?.done) return epBack();
  if (TC.own && TC.state === 'ownEmpty') return goPartien();
  if (TC.own && TC.state === 'ownDone')
    return TDL.run ? trainingEnd().go() : JR.lehre ? trainingHome().go() : goTab('train');
  const on = TC.done && tacEnd();
  if (on) return on.go();
  // Überspringen einer offenen Standardaufgabe wird nicht gewertet: keine Meldung an den Server, kein Tagesziel, keine Serie.
  tacNext();
}
