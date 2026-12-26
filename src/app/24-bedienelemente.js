/* ---------- Bedienelemente ---------- */
const gnav = f => {
  if (mode != 'game') return false;
  if (GV.sub != 'review' || !GV.loaded) return true;
  GV.i = Math.max(0, Math.min(GV.san.length, f(GV.i)));
  gRender();
  draw();
  return true;
};
$('bp').onclick = () => navGo(-1);
$('bn').onclick = () => navGo(1);
$('bf').onclick = () => navGo('f');
$('bl').onclick = () => navGo('l');
$('ntrack').onclick = e => {
  const r = $('ntrack').getBoundingClientRect(),
    n = +$('ntrack').dataset.n || 0;
  if (n) navZu(Math.max(0, Math.min(n, Math.round(((e.clientX - r.left) / r.width) * n))));
};
$('bflip').onclick = () => $('flip').click();
$('flip').onclick = () => {
  flip = !flip;
  draw();
};
$('hint').onclick = () => {
  if (!myDrill()) return;
  openingHints++;
  if (olActive()) OTRAIN.hinted.add(ply);
  const m = line.uci[ply];
  hintSq = hintSq == m.slice(0, 2) ? m.slice(2, 4) : m.slice(0, 2);
  msg('Tipp: Das blau markierte Feld.');
  draw();
};
$('restart').onclick = () => setMode('drill', true);
$('rnd').onclick = () => {
  const r = REP[Math.floor(Math.random() * REP.length)];
  $('rep').value = REP.indexOf(r);
  W = r.w;
  line = r.line;
  side = r.side;
  info();
  setMode('drill', true);
};
$('mode')
  .querySelectorAll('button')
  .forEach(
    b =>
      (b.onclick = () => {
        const m = b.dataset.m;
        if (m == mode) return;
        guard(() => setMode(m, true));
      }),
  );
$('col')
  .querySelectorAll('button')
  .forEach(
    b =>
      (b.onclick = () => {
        const c = b.dataset.c;
        if (c == side) return;
        guard(() => {
          side = c;
          setMode(mode, true);
        });
      }),
  );
const curRep = () =>
  view == 'man'
    ? 'custom'
    : String(
        Math.max(
          0,
          REP.findIndex(r => r.line === line),
        ),
      );
$('rep').onchange = () => {
  const v = $('rep').value;
  $('rep').value = curRep();
  guard(() => {
    OTRAIN = null;
    $('rep').value = v;
    if (v == 'custom') {
      setView('man');
      pickOpen(true);
      return;
    }
    ls.set('ot-rep', v);
    if (view != 'auto') {
      setView('auto');
      return;
    }
    const r = REP[+v];
    W = r.w;
    line = r.line;
    side = r.side;
    info();
    setMode(mode, true);
  });
};
$('pickedit').onclick = () => pickOpen(true);
