/* ================= Nach der Partie =================
   Eine Karte unter dem Brett statt vieler Stimmen: Ergebnis mit dem Gesicht des Gegners, ein Wort vom Trainer,
   ein goldener Knopf mit dem nächsten Schritt. Meldungen dieses Moments (Elo, Revanche, Reise) stehen in der Karte. */
const GE = { notes: null };
const GE_MOOD = ['ben', 'frost', 'kai', 'lotte', 'mira', 'turm', 'vera'];
function geArt(c, won, draw) {
  const id = String(c.id).replace(/^ex_/, '');
  if (!draw && GE_MOOD.includes(id)) return { scene: 'p-' + id + (won ? '-matt' : '-jubel') };
  return id !== c.id ? { face: id } : spArt(c);
}
// Was der Trainer in dieser Partie gesehen hat. Zu wenige bewertete Züge ergeben keine Aussage.
function geFact() {
  const s = coachOn() && CO.stats;
  if (!s || s.acc.length < 5) return '';
  return s.blun ? T('ge.blun', { n: s.blun }) : s.mist ? T('ge.mist', { n: s.mist }) : T('ge.clean');
}
function geNote(t, b) {
  const elo = typeof b === 'string' ? b : HJ.eloT && Date.now() - HJ.eloT.ts < 5000 ? HJ.eloT.s : '';
  HJ.eloT = null;
  const n = curChar().n,
    said = ['elowin', 'eloloss', 'elodraw', 'win', 'lost', 'drawm'].some(k => HJT(k, { n }) === t);
  GE.notes.push({ t: said ? '' : t, elo });
}
{
  const h0 = hjToast;
  hjToast = function (t, b) {
    return GE.notes ? geNote(t, b) : h0.apply(this, arguments);
  };
}
{
  const ce = coEnd;
  coEnd = function () {
    const g = game,
      exam = EX.on;
    if (view !== 'spiel' || mode !== 'play' || !g || !hjEloRes()) return ce.apply(this, arguments);
    GE.notes = [];
    try {
      return ce.apply(this, arguments);
    } finally {
      const notes = GE.notes,
        me = side === 'w' ? '1-0' : '0-1',
        res = hjEloRes();
      GE.notes = null;
      if (!g.__start && !exam)
        try {
          g.__bs = bsCount(g, res === me);
        } catch (e) {
          stErr(e);
        }
      let gr = { top: [], kept: null };
      if (!exam && coachOn() && !g.__start)
        try {
          gr = grEnd(g);
        } catch (e) {
          stErr(e);
        }
      g.__end = {
        c: curChar(),
        won: res === me,
        draw: res === '1/2-1/2',
        exam,
        gr: gr.top,
        fact: gr.top.length ? '' : geFact(),
        notes: [
          ...notes.map(x => x.t).filter(Boolean),
          ...(gr.kept != null ? [T('gr.kept', { r: grText(gr.kept) })] : []),
        ],
        elo: notes.map(x => x.elo).find(Boolean) || '',
        why: PG.over?.why || (g.in_checkmate() ? 'mate' : ''),
      };
      // In der Prüfung spricht der Prüfer weiter in seiner Sprechblase.
      if (!exam) coSay('');
      vbLoad(g, side);
      draw();
      spSay([T('today.game', { n: g.__end.c.n }), geResult(g.__end)].join(': '));
    }
  };
}
const geResult = e => T(e.won ? 'mt.won' : e.draw ? 'mt.draw' : 'mt.lost');
// Gold ist immer genau ein Schritt. Ein erfüllter Schritt der Reise geht in der Geschichte weiter, sonst lernt man aus der Partie.
function geSteps(g) {
  const e = g.__end,
    out = [],
    step = hjStep(g.__step),
    done = step && !!HJ.s.done[step.k];
  const look = g.history().length >= 4 && { t: T('ge.look'), go: () => $('playan').click() };
  // Nennt der Trainer einen Grundsatz, führt Gold genau dorthin: erst die eigene Stellung, dann die neue Aufgabe.
  const top = e.gr?.[0],
    step2 = top && grSteps(top.i).find(s => !s.done);
  const rule = step2 && {
    t: T(step2.x ? 'gr.own' : 'gr.train'),
    go: () => {
      const back = vbBack(g, '[data-ge]');
      TR.game = back;
      grStart(top.i, step2.x);
    },
  };
  const again = {
    t: T('ge.again'),
    go: () =>
      step ? hjDuel(step) : spStart(e.c, ls.get('ot-ngcol', 'w'), CK.tc, g.__odds || (g.__learn ? 'learn' : undefined)),
  };
  if (e.exam) return { gold: null, more: look ? [look] : [], rest: [] };
  if (g.__story && done)
    return { gold: { t: T('ge.story'), go: () => hjStory(g.__story) }, more: [rule, look].filter(Boolean), rest: [] };
  // Wer noch am Anfang steht, übt den Grundsatz lieber im Spiel als in der Analyse.
  const play = rule && NA_EASY() && naFor(top.i);
  if (play)
    out.push({
      t: T('na.play', { t: mgT(MG[play].t) }),
      go: () => naPlay(play, { t: T('gmv.back'), go: vbBack(g, '[data-ge]') }),
    });
  if (rule && look) out.push(look);
  // Woher die Partie kam: zurück zur Geschichte oder zum Tagesplan
  const from = g.__story ? { t: T('today.tostory'), go: () => hjStory(g.__story) } : TDL.run ? trainingHome() : null;
  if (rule && from) out.push(from);
  if (look) out.push(again);
  if (!rule && from) out.push(from);
  if (!e.won && !g.__start && e.c.id !== 'schatten')
    out.push({ t: stT(['Gegen {n} trainieren', 'Train against {n}']).replace('{n}', e.c.n), go: () => gtOpenFor(e.c) });
  // Neben Gold höchstens zwei Schritte, der Rest steht unter „Mehr zu dieser Partie“.
  return { gold: rule || look || again, more: out.slice(0, 2), rest: out.slice(2) };
}
function gePaint() {
  const g = game,
    e = view === 'spiel' && mode === 'play' && !SPV.sel && g?.__end;
  document.body.classList.toggle('gameEnd', !!e);
  if (!e) return;
  const { gold, more, rest } = geSteps(g),
    list = [...(gold ? [gold] : []), ...more, ...rest],
    shown = list.length - rest.length,
    n = Math.ceil(g.history().length / 2);
  const why = {
    mate: trRaw('Matt'),
    resign: trRaw('Partie aufgegeben'),
    agreed: trRaw('Remis vereinbart'),
    time: T('ge.time'),
  }[e.why];
  // Ein Gedanke genügt: Der teuerste Grundsatz ersetzt Frage und Spruch, der zweite steht unter „Mehr“.
  const said = e.gr?.[0],
    second = e.gr?.[1],
    btn = (x, i) => `<button type="button" class="btn${gold && !i ? ' pri' : ''}" data-ge="${i}">${esc(x.t)}</button>`;
  const ask =
    !said && gold && !(g.__story && gold.t === T('ge.story')) && g.history().length >= 4
      ? T(e.won ? 'ge.q.won' : e.draw ? 'ge.q.draw' : 'ge.q.lost')
      : '';
  const word = [e.fact, ask].filter(Boolean).join(' '),
    co = coach();
  const extra = [
    second
      ? `<div class="geGm"><span aria-hidden="true">${icon('bulb')}</span><div><p><b>${esc(grText(second.i))}</b> ${esc(second.say)}</p><button type="button" class="pvlink" id="geRule2">${esc(T('gr.train'))} ${icon('chevron', 'tdRight')}</button></div></div>`
      : '',
    vbHTML(g),
    g.__bs
      ? `<div class="geGm"><span aria-hidden="true">${icon('pawn')}</span><div><p>${esc(T('bs.end', { s: T('bs.' + g.__bs.k) }))}</p><button type="button" class="pvlink" id="geBs">${esc(T('bs.plan'))} ${icon('chevron', 'tdRight')}</button></div></div>`
      : '',
    rest.length ? `<div class="geGo">${rest.map((x, i) => btn(x, shown + i)).join('')}</div>` : '',
    SAMPLE
      ? `<button type="button" class="pvlink geChat">${icon('message')} ${esc(trRaw('Trainer fragen'))}</button>`
      : '',
  ].join('');
  $('otext').innerHTML =
    `<section class="geCard" aria-labelledby="geH"><div class="geTop">${tdArt(geArt(e.c, e.won, e.draw))}<div><small>${esc(T('today.game', { n: e.c.n }))}</small><h3 id="geH">${esc(geResult(e))}</h3>
 <p class="geSub">${[why, T('ge.moves', { n }), e.elo.replace(/ /g, '\u00a0')].filter(Boolean).map(esc).join(' · ')}</p>${SP.say && !said ? `<q data-voice="${esc(e.c.id)}">${esc(SP.say)}</q>` : ''}</div></div>
 ${
   e.notes.length
     ? `<ul class="geNotes">${e.notes
         .map(t => {
           const L = icLead(t);
           return `<li>${L.ic || icon('check')} <span>${esc(L.t)}</span></li>`;
         })
         .join('')}</ul>`
     : ''
 }
 ${said ? `<div class="geCo geRule"><span class="geFace" role="img" aria-label="${esc(co.n)}"${hjAv(co.id)}></span><p><b>${esc(grText(said.i))}</b><small>${esc(said.say)}</small></p></div>` : e.exam || !(g.__say || word) ? '' : `<div class="geCo">${g.__say || coachOn() ? `<span class="geFace" role="img" aria-label="${esc(co.n)}"${hjAv(co.id)}></span>` : ''}<p>${g.__say ? esc(g.__say) + ' ' : ''}${word ? `<b>${esc(word)}</b>` : ''}</p></div>`}
 <div class="geGo">${list.slice(0, shown).map(btn).join('')}</div>
 ${extra ? `<button type="button" class="geMore" id="geMore" aria-expanded="${!!g.__open}" aria-controls="geExtra"><span>${esc(T('ge.more'))}</span>${icon('chevron', 'tdDown')}</button><div id="geExtra"${g.__open ? '' : ' hidden'}>${extra}</div>` : ''}</section>`;
  if ($('geMore'))
    $('geMore').onclick = () => {
      g.__open = !g.__open;
      draw();
      $('geMore')?.focus({ preventScroll: true });
    };
  if ($('geRule2')) $('geRule2').onclick = () => grPage(second.i, T('gmv.back'));
  $('otext')
    .querySelectorAll('[data-ge]')
    .forEach(b => (b.onclick = () => list[+b.dataset.ge].go()));
  if ($('geBs')) $('geBs').onclick = () => bsOpen(g.__bs.k, { back: T('gmv.back'), home: vbBack(g, '#geBs') });
  if ($('vbGame')) $('vbGame').onclick = () => vbOpen(g);
  const chat = $('otext').querySelector('.geChat');
  if (chat) chat.onclick = () => coChat();
}
{
  const d0 = draw;
  draw = function () {
    const r = d0.apply(this, arguments);
    try {
      gePaint();
    } catch (e) {
      stErr(e);
    }
    return r;
  };
}
