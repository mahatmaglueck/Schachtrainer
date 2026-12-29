function mentorCue(id) {
  return T(id === 'fridolin' ? 'think.fridolin' : 'lesson.' + id);
}
async function bellGo(g) {
  if (!/^(?:event[a-z]+|rival[a-z]+|wc[a-z]+|coach[a-z]+|goal(?:take|hold|mate)?|pause|duels|task)$/.test(g)) return;
  const before = view;
  await hjSync();
  if (view !== before || mode === 'match' || mode === 'discuss' || mode === 'gm' || lgLive()) return;
  if (g.startsWith('event')) {
    const id = g.slice(5);
    HJ.open = nbItems().some(e => ['short', 'season'].includes(e.kind) && e.c.id === id) ? id : null;
    HJ.diary = false;
    HJ.read = null;
    goTab('held');
  } else if (g.startsWith('rival') && RV_IDS.includes(g.slice(5))) {
    SPV.tab = 'list';
    goTab('spielen');
    const row = document.querySelector('#spBots [data-td="bot-' + g.slice(5) + '"]');
    // Fragt die Figur heute nicht mehr, öffnet sich ihre Karte ohne ungefragte Herausforderung.
    if (row && rvAsks(g.slice(5))) row.focus();
    else cpOpen(g.slice(5));
  } else if (g.startsWith('wc') && wcNow()?.id === g.slice(2)) {
    // Seine Frage steht auf „Heute“. Ist sie dort schon beantwortet, wartet er auf seiner Karte.
    if (wcCard()) tdShow('wc');
    else wcReady('wc:' + g.slice(2));
  } else if (g === 'task') {
    // Aufgabe oder Anmerkung vom Dozenten ist dort die oberste Karte.
    goTab('heute');
    soLoad();
  } else if (g === 'duels') {
    // Mehrere auf einmal: Alle Herausforderungen stehen unten in „Heute“.
    goTab('heute');
    const x = tdSort([...TDL.items.values()].filter(c => tdRang(c) > 3 && !c.done))[0];
    $('today')
      .querySelector(`[data-td="${CSS.escape(x?.id || '')}"]`)
      ?.scrollIntoView({ block: 'center' });
  } else if (g.startsWith('coach') && exDef(g.slice(5))) {
    goTab('trainer');
    openCoaches();
    $('colist').children[COACHES.findIndex(c => c.id === g.slice(5))]?.scrollIntoView?.({ block: 'nearest' });
  } else if (g.startsWith('goal') || g === 'pause') {
    bellPractice = bellPracticeItem(g === 'pause' ? g : g.slice(4));
    goTab('train');
    if (view === 'training') tdRender();
    if (view !== 'training') {
      bellPractice = null;
      return;
    }
    if (bellPractice) $('bellPractice').focus();
    else tdGoPlan();
  }
}
