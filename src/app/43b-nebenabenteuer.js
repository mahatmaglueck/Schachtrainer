/* ================= Reise: Reihen unter der Karte =================
   Aufgaben des gewählten Trainers (43e-trainerreihe.js) · Hauptgeschichte (Kapitel, am Ende das Tagebuch) · Trainer (wer schon da ist, die nächste Mission, wer noch fehlt) · Saison (alles, was nur eine Zeit lang da ist) · Minispiele.
   Karten und Reihen wie auf „Heute“ (tdGroup, 40b-heute-liste.js). Ein geöffnetes Kapitel zeigt nur seine eigenen Minispiele.
   Reihenfolge der Saison: Episode des Tages → Quest der Woche → Nur kurz (kürzeste Restzeit) → Jahreszeit → Bald verfügbar → Gustavs Narrenkalender.
   Fortschritt bleibt, wo er war: HJ.s.done, HJ.s.mg (Sterne, Lesestatus seen). Kein zweiter Speicher. */
// Rivalen warten unter Spielen → Bots (47-rivalen.js), nicht in der Reise.
const NB_ORDER = ['short', 'season', 'mini', 'soon'];
function nbItems(chId, now) {
  now = now || new Date();
  const out = [];
  if (!chId) {
    HNAR.forEach((c, i) => {
      if (narOpenAt(c, now)) out.push({ kind: 'short', c, sort: narLeft(c, now), i });
      else {
        const s = narSoon(c, now);
        if (s) out.push({ kind: 'soon', c, start: s, sort: s.getTime(), i });
      }
    });
    HSIDE.forEach((c, i) => {
      if (!c.nar && HJ_SEASON()) out.push({ kind: 'season', c, sort: 0, i });
    });
  }
  MG_IDS.forEach((id, i) => {
    if (mgOpen(id) && (!chId || MG[id].ch === chId)) out.push({ kind: 'mini', id, sort: mgChIdx(id), i });
  });
  return out.sort((a, b) => NB_ORDER.indexOf(a.kind) - NB_ORDER.indexOf(b.kind) || a.sort - b.sort || a.i - b.i);
}
function nbDate(d) {
  try {
    return d.toLocaleDateString(LANG || 'de', { day: 'numeric', month: 'short' });
  } catch (e) {
    return d.getDate() + '.' + (d.getMonth() + 1) + '.';
  }
}
function nbSeen(id) {
  return !!(HJ.s.mg && HJ.s.mg[id]);
}
function nbCard(e) {
  if (e.kind === 'mini') {
    const d = MG[e.id];
    return {
      id: 'mini-' + e.id,
      art: d.na ? naArt(e.id) : spArt({ id: d.opp }),
      t: mgT(d.t),
      r: nbSeen(e.id) ? stT(['{n} von 3 Sternen', '{n} of 3 stars']).replace('{n}', mgStars(e.id)) : T('mini.' + e.id),
      k: nbSeen(e.id) ? '' : T('kz.mini.' + e.id),
      go: () => nbMini(e.id),
    };
  }
  const c = e.c,
    t = HL(c, 't');
  if (e.kind === 'soon')
    return {
      id: 'soon-' + c.id,
      art: { scene: c.steps[0].k, lock: true },
      off: true,
      t,
      r: stT(['Gesperrt · ab {d}', 'Locked · from {d}']).replace('{d}', nbDate(e.start)),
      k: T('kz.from', { d: nbDate(e.start) }),
    };
  const base = { id: 'ev-' + c.id, art: { scene: c.steps[0].k }, done: hjChDone(c), t, go: () => jrOpen(c.id) };
  return e.kind === 'short'
    ? { ...base, r: base.done ? '' : tdLeft(narLeft(c)), hot: true }
    : { ...base, r: base.done ? '' : jrOf(c) };
}
const jrOf = c => T('today.of', { n: c.steps.filter(s => HJ.s.done[s.k]).length, m: c.steps.length });
function jrOpen(id) {
  HJ.open = id;
  HJ.read = null;
  hjRender();
  window.scrollTo(0, 0);
}

/* JR.at merkt sich je Ebene (Übersicht oder Kapitel) die angetippte Karte. Der Rückweg vom Brett führt genau dorthin. */
// drawn: zuletzt gezeichneter Stand. Nur beim Nachladen derselben Ansicht bleibt die Seite stehen.
const jrKey = () => HJ.open || (HJ.diary ? 'diary' : '');
// Alle offenen Kapitel in ihrer Folge und das nächste verschlossene. Weiter voraus verrät die Reise nichts.
function jrChapters() {
  const a = hjActive(),
    open = HCH.filter(hjChOpen),
    next = HCH[open.length];
  const out = open.map(c => {
    const done = hjChDone(c),
      cur = a?.ch === c.id;
    return {
      id: 'ch-' + c.id,
      art: { scene: cur ? a.k : c.steps[0].k },
      done,
      t: HL(c, 't'),
      r: done ? HJT(c.steps.some(s => HJ.s.skip[s.k]) ? 'skipped' : 'done') : jrOf(c),
      hot: cur,
      go: () => jrOpen(c.id),
    };
  });
  if (next)
    out.push({
      id: 'ch-' + next.id,
      art: { scene: next.steps[0].k, lock: true },
      off: true,
      t: HL(next, 't'),
      r: HJT('locked'),
    });
  // Das Tagebuch zeigt die letzte Szene, vor der ersten den Brief.
  const last = HCH.flatMap(c => c.steps)
    .filter(s => hjEntries()[s.k])
    .at(-1);
  return out.concat({
    id: 'diary',
    art: { scene: last?.k || 'prolog' },
    t: T('journey.diary'),
    r: T('jr.look'),
    go: () => {
      HJ.diary = true;
      hjRender();
      window.scrollTo(0, 0);
    },
  });
}
// Kurzer Name, damit die Mission darunter Platz hat und die Überschrift seiner Reihe in eine Zeile passt
const jrKurz = id =>
  ({ gustav: T('kz.co.gustav'), fridolin: T('kz.co.fridolin'), irina: T('kz.co.irina') })[id] || exCo(id).n;
/* Jeder Trainer eine Karte. Wer da ist, zeigt sich und lässt sich dort wählen. Wer fehlt, zeigt den nächsten Schritt:
   erst die Szene der Hauptgeschichte, dann die Trainerprüfung (45-trainerpruefung.js). Liegt sein Kapitel noch vor dir, steht nur das da. */
function jrTrainer() {
  return COACHES.map(({ id }) => {
    const c = exCo(id),
      card = { id: 'co-' + id, art: { face: id }, t: c.n, tk: jrKurz(id) };
    if (!hjLocked(id))
      return {
        ...card,
        r: CO.on && coach().id === id ? trRaw('Dein Trainer') : trRaw(c.lv),
        hot: CO.on && coach().id === id,
        go: () => cpOpen(id, 'over', { td: card.id }),
      };
    if (exReady(id)) return { ...card, r: T('exam.title'), hot: true, go: () => openCoaches(id) };
    const s = hjStep(HJ_GATE[id]),
      ch = HCH.find(x => x.id === s.ch),
      bot = s.task.type === 'duel' && CHARS.find(x => x.id === s.task.bot);
    return hjChOpen(ch)
      ? {
          ...card,
          r: bot ? T('jr.beat', { n: trRaw(bot.n) }) : T('jr.read', { t: HL(s, 't') }),
          hot: true,
          go: () => hjStory(ch.id),
        }
      : {
          ...card,
          art: { scene: 'p-' + id, lock: true },
          off: true,
          r: HJT('chapter') + ' ' + (HCH.indexOf(ch) + 1),
        };
  });
}
function jrSeason() {
  const out =
    stgCur() >= 2
      ? epTasks().map(e => ({
          id: 'ep-' + e.kind,
          art: { face: e.who },
          done: e.done,
          t: e.t,
          tk: e.tk,
          r: e.done ? '' : T('today.of', { n: Math.min(e.solved, epSize(e)), m: epSize(e) }),
          go: () => epRead(e),
        }))
      : [];
  // Am Ende immer der ganze Kalender mit allen Tagen und gesammelten Stickern, so wie das Tagebuch am Ende der Hauptgeschichte
  const album = {
    id: 'calendar',
    art: { face: 'gustav' },
    t: stT(['Gustavs Narrenkalender', 'Gustav’s fool’s calendar']),
    tk: T('kz.fool'),
    r: T('today.of', { n: HNAR.filter(narHave).length, m: HNAR.length }),
    // Nur angesehen und zurück: nichts zu merken. Wer ein Blatt öffnet, kommt später wieder zu dieser Karte.
    go: () =>
      narAlbum(() =>
        setTimeout(() => {
          if (view === 'held' && !HJ.open) delete JR.at[''];
        }, 0),
      ),
  };
  return out.concat(
    nbItems()
      .filter(e => e.kind !== 'mini')
      .map(nbCard),
    album,
  );
}
const jrMinis = chId =>
  nbItems(chId)
    .filter(e => e.kind === 'mini')
    .map(nbCard);
function jrShelves(el, groups) {
  const box = document.createElement('div'),
    go = new Map(groups.flatMap(g => g[2]).map(x => [x.id, x.go]));
  box.className = 'tdcolumns jrShelves';
  box.innerHTML = groups.map(([id, t, items, note]) => tdGroup(id, t, items, true, note)).join('');
  el.append(box);
  box.querySelectorAll('[data-td]').forEach(
    b =>
      (b.onclick = () => {
        const k = jrKey(),
          drawn = JR.drawn;
        JR.at[k] = { td: b.dataset.td, y: window.scrollY };
        JR.lehre = false;
        go.get(b.dataset.td)();
        // Nur ein Dialog darüber: Wir sind noch hier, es gibt keinen Rückweg zu merken.
        if (view === 'held' && JR.drawn === drawn && !SEITEN.stack.length) delete JR.at[k];
      }),
  );
  // Beim ersten Öffnen und nach einem Fortschritt steht das aktuelle Kapitel im Blick, nicht das erste.
  const row = box.querySelector('#jrChapters .tdShelf'),
    cur = row?.querySelector('[data-td="ch-' + (hjActive()?.ch || '') + '"]');
  if (cur && JR.shelf.at !== cur.dataset.td)
    ((JR.shelf.at = cur.dataset.td),
      (JR.shelf.jrChapters = Math.max(
        0,
        cur.getBoundingClientRect().left - row.getBoundingClientRect().left - row.clientWidth / 3,
      )));
  tdShelfOpen(box, JR.shelf);
  box.querySelectorAll('.tdGroup').forEach(g => {
    const s = g.querySelector('.tdShelf');
    s.addEventListener(
      'scroll',
      () => {
        JR.shelf[g.id] = s.scrollLeft;
      },
      { passive: true },
    );
  });
}
// Nach dem Zeichnen zurück zur gemerkten Karte. Liegt eine Seite darüber, wartet der Rückweg.
function jrRestore(el) {
  const k = jrKey(),
    b = JR.at[k];
  if (!b || SEITEN.stack.length) return false;
  delete JR.at[k];
  const card = el.querySelector(`[data-td="${CSS.escape(b.td || '')}"]`);
  if (b.y != null) window.scrollTo(0, b.y);
  card?.focus({ preventScroll: true });
  if (b.y == null) card?.scrollIntoView?.({ block: 'center' });
  return true;
}
// Vom Brett zurück. Ohne gemerkte Karte bekommt die Überschrift der Reihe den Fokus.
function jrReturn(td, group) {
  const k = jrKey();
  if (td && JR.at[k]?.td !== td) JR.at[k] = { td };
  goTab('held');
  if (!document.activeElement?.closest?.('#hview [data-td]'))
    ($(group + 'H') || document.querySelector('#hview .trHead h2,#hview #hjback'))?.focus();
}
/* Minispiel öffnen: beim ersten Mal die Geschichte, danach direkt ans Hauptbrett */
function nbMini(id) {
  if (!MG[id]) return;
  if (!mgOpen(id) || nbSeen(id)) {
    mgStart(id);
    return;
  }
  HJ.mgIntro = id;
  hjRender();
  window.scrollTo({ top: 0 });
  document.querySelector('#hview .hjtitle')?.focus({ preventScroll: true });
}
function nbIntro(el, id) {
  const d = MG[id],
    ch = HCH[mgChIdx(id)];
  el.innerHTML = `<article class="nbIntro" id="mgIntro">${pgBack('id="hjback"', HJ.open ? HJT('back') : T('tab.hero'))}
 <p class="hjact nbkind">${icon('puzzle')}<span>${esc(stT(['Minispiel', 'Mini game']))}</span> · <span>${esc(mgT(d.place))}</span></p>
 <h2 class="hjtitle" tabindex="-1">${esc(mgT(d.t))}</h2><div class="mitB">${hjImg(ch ? ch.steps[0].k : null, icon(d.ico), ch ? ch.g : [ART.sky62, ART.sky29], 'big')}</div>
 ${vlButton(id)}${d.line ? `<p class="hjp nbLineD" data-vl="${vlMini(id, 1)}">${d.opp === 'schatten' ? esc(mgT(d.line)) : `<q>${esc(mgT(d.line))}</q>`}</p>` : ''}
 ${d.story.map((p, i) => `<p class="hjp" data-vl="${vlMini(id, i + 2)}">${hjNm(esc(mgT(p)))}</p>`).join('')}
 <p class="hjp nbTask" data-vl="${id}-say"><b>${esc(stT(['Deine Aufgabe', 'Your task']))}</b><span>${hjNm(esc(mgT(d.task)))}</span></p>
 <div class="nbGo"><button type="button" class="btn" id="mgGo">${esc(stT(['Ans Brett', 'To the board']))}</button></div></article>`;
  hjImgs(el);
  vlBind(el);
  mlStart('mini-' + id, el.querySelector('.nbIntro'));
  /* Zurück vor dem Start verbraucht die Geschichte nicht */
  $('hjback').onclick = () => {
    HJ.mgIntro = null;
    JR.at[jrKey()] ||= { td: 'mini-' + id };
    hjRender();
  };
  $('mgGo').onclick = () => {
    HJ.mgIntro = null;
    mgStart(id);
    if (mode === 'mini' && MGS.id === id) {
      HJ.s.mg = HJ.s.mg || {};
      HJ.s.mg[id] = Object.assign(HJ.s.mg[id] || { w: 0, st: 0, best: 0 }, { seen: 1 });
      hjSave();
    } else hjRender();
  };
}
