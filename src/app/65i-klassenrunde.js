/* ================= Klassenrunde (#252) =================
   An jedem Brett liegt eine andere Eröffnung, nach einigen Minuten wechseln alle zugleich. Der Dozent setzt die Leute seiner Gruppe zusammen und startet.
   Die Uhr und die Reihenfolge führt der Server (Rounds.php). Kein Brett bekommt eine Eröffnung zweimal.
   Geübt wird wie sonst zu zweit: jeder am eigenen Gerät (73c-zuzweitfern.js) oder beide an einem, auch am elektronischen Brett (73b-zuzweitlernen.js).
   Der Dozent sieht, wer wo sitzt und was dort dran ist, aber keine Züge, Fehler und Tipps.
   g.round beim Dozenten: {id, group, turn, turns, minutes, left, boards:[{a, b, one, line, next}]}
   SO.rounds bei den Lernenden: {id, from, board, turn, turns, left, line, half, my, one, pair, with}. left sind Sekunden, seit wann, steht in SO.roundsAt. */
const KL_TAKT = { dozent: 5000, brett: 15000 },
  KL_MINUTEN = [5, 10, 15],
  KL_WECHSEL = [1, 2, 3, 4, 5],
  KL_ZUEGE = 6,
  KL_BRETTER = 40,
  KL_LINIEN = 20;
const KL = { tm: null };
const klTitel = k => tdKurz(trRaw(zlLinie(k).name));
// Der Dozent verteilt auch zwei Varianten derselben Eröffnung, bei ihm steht deshalb der ganze Name.
const klName = k => trRaw(zlLinie(k).name);
const klHalb = k => Math.min(zlLinie(k).uci.length, 2 * KL_ZUEGE);
const klUhr = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
// Erst die Eröffnungen vom Lernweg, dann alle anderen in ihrer Reihenfolge
const klAlle = () => [
  ...new Set([...REP.map(r => zlSchluessel(r.line)), ...DATA.flatMap(d => d.lines.map(l => zlName(d, l)))]),
];

/* ---------- Dozent: zusammensetzen ---------- */
const klKachel = (g, i) => {
  const k = g.round?.boards[0].line || klAlle()[0];
  return {
    id: 'kl',
    t: T('kl.t'),
    r: T(g.round ? 'gl.on' : 'kl.sub'),
    art: { fen: tdFen('', zlLinie(k).uci.slice(0, klHalb(k))) },
    attr: `data-dzkl="${i}"`,
  };
};
const klZu = (g, w) => () => dzPaint(w, `[data-dzkl="${DZ.groups.findIndex(x => x.id === g.id)}"]`);
const klAuf = (g, w) => (g.round ? klLauf(g, g.round, w) : klNeu(g, w));
function klMischen(L) {
  const A = [...L];
  for (let i = A.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [A[i], A[j]] = [A[j], A[i]];
  }
  return A;
}
function klNeu(g, w) {
  const leute = new Map(g.members.filter(m => m.uid !== window.__NC?.uid).map(m => [m.uid, m])),
    K = {
      folge: klMischen(leute.keys()),
      da: new Set([...leute.keys()].slice(0, 2 * KL_BRETTER)),
      // Wer an einem Gerät sitzt, gemerkt an der Person, die vorn steht
      eins: new Set(),
      linien: klAlle().slice(0, KL_LINIEN),
      wechsel: 3,
      min: 10,
      sel: null,
    };
  let laeuft = false;
  const s = hjPage(
      'klnw',
      esc(T('kl.t')),
      `<h3 class="gl-h">${esc(T('kl.da'))}</h3><div class="dzLeute" id="klDa">${[...leute.values()].map(m => dzKopf(m, `data-klda="${esc(m.uid)}"`, K.da.has(m.uid))).join('')}</div>
<div class="tdGroupH klH"><h3>${esc(T('kl.bretter'))}</h3><button type="button" class="btn" id="klMisch">${esc(T('kl.neu'))}</button></div><ul class="klB" id="klB"></ul>
<h3 class="gl-h">${esc(T('kl.oft'))}</h3><div id="klOft"></div><h3 class="gl-h">${esc(T('kl.lang'))}</h3><div id="klMin"></div>
<p class="hint" id="klSumme" role="status"></p><button type="button" class="btn pri" id="klLos">${esc(T('kl.los'))}</button><p class="hint" id="klM" role="alert"></p>`,
      klZu(g, w),
    ),
    offen = glOffen(s),
    bretter = () => {
      const L = K.folge.filter(u => K.da.has(u)),
        B = [];
      for (let i = 0; i < L.length; i += 2) B.push({ a: L[i], b: L[i + 1] || '', one: !L[i + 1] || K.eins.has(L[i]) });
      return B;
    },
    // So viele Eröffnungen braucht es: für jedes Brett eine andere, und für jeden Wechsel eine neue
    noetig = B => Math.min(KL_LINIEN, Math.max(B.length, K.wechsel + 1)),
    wahl = (i, was) =>
      `<select data-kllinie="${i}" aria-label="${esc(was)}">${DATA.map(d => `<optgroup label="${esc(d.label + ' · ' + trRaw(d.name))}">${d.lines.map(l => `<option value="${esc(zlName(d, l))}"${zlName(d, l) === K.linien[i] ? ' selected' : ''}>${esc(trRaw(l.name))}</option>`).join('')}</optgroup>`).join('')}</select>`,
    kopf = u =>
      u
        ? dzKopf(leute.get(u), `data-kltausch="${esc(u)}"`, K.sel === u)
        : `<span class="klGast">${esc(T('zz.gast'))}</span>`,
    mal = fokus => {
      const B = bretter(),
        n = noetig(B);
      $('klB').innerHTML =
        B.map((b, i) => {
          const name = T('kl.brett', { n: i + 1 });
          return `<li><b>${esc(name)}</b><div class="dzLeute klZwei">${kopf(b.a)}${kopf(b.b)}</div>${i < n ? wahl(i, name) : `<small>${esc(klName(K.linien[i % n]))}</small>`}${
            b.b
              ? `<div class="dzWahl"><button type="button" data-kleins="${esc(b.a)}" aria-pressed="${b.one}">${esc(T('zf.hier'))}</button></div>`
              : `<small>${esc(T('zf.hier'))}</small>`
          }</li>`;
        }).join('') +
        Array.from({ length: Math.max(0, n - B.length) }, (_, i) => {
          const name = T('kl.dazu');
          return `<li><b>${esc(name)}</b>${wahl(B.length + i, name)}</li>`;
        }).join('');
      $('klOft').innerHTML = dzKnoepfe(
        'kloft',
        KL_WECHSEL.map(n => [n, String(n)]),
        K.wechsel,
      );
      $('klMin').innerHTML = dzKnoepfe(
        'klmin',
        KL_MINUTEN.map(n => [n, T('kl.min', { n })]),
        K.min,
      );
      $('klSumme').textContent = T('kl.summe', { n: (K.wechsel + 1) * K.min });
      $('klLos').disabled = laeuft || !B.length || B.length > KL_BRETTER;
      if (fokus) s.querySelector(fokus)?.focus({ preventScroll: true });
    };
  s.addEventListener('change', e => {
    const i = e.target.dataset?.kllinie;
    if (i == null) return;
    // Liegt sie schon an einem anderen Brett, tauschen die beiden.
    const alt = K.linien.indexOf(e.target.value);
    if (alt >= 0) K.linien[alt] = K.linien[i];
    K.linien[i] = e.target.value;
    mal(`[data-kllinie="${i}"]`);
  });
  s.querySelector('.ced-b').onclick = async e => {
    const b = e.target.closest('button'),
      d = b?.dataset;
    if (!b || laeuft) return;
    if (d.klda) {
      if (!K.da.delete(d.klda)) K.da.add(d.klda);
      K.sel = null;
      b.setAttribute('aria-pressed', String(K.da.has(d.klda)));
      return mal();
    }
    if (b.id === 'klMisch') {
      K.folge = klMischen(K.folge);
      K.eins.clear();
      K.sel = null;
      return mal('#klMisch');
    }
    if (d.kltausch) {
      // Zwei nacheinander antippen: Sie tauschen den Platz.
      const u = d.kltausch;
      if (K.sel && K.sel !== u) {
        const [x, y] = [K.sel, u].map(v => K.folge.indexOf(v));
        [K.folge[x], K.folge[y]] = [K.folge[y], K.folge[x]];
        K.sel = null;
      } else K.sel = K.sel ? null : u;
      return mal(`[data-kltausch="${CSS.escape(u)}"]`);
    }
    if (d.kleins) {
      if (!K.eins.delete(d.kleins)) K.eins.add(d.kleins);
      return mal(`[data-kleins="${CSS.escape(d.kleins)}"]`);
    }
    if (d.kloft) {
      K.wechsel = +d.kloft;
      return mal(`[data-kloft="${d.kloft}"]`);
    }
    if (d.klmin) {
      K.min = +d.klmin;
      return mal(`[data-klmin="${d.klmin}"]`);
    }
    if (b.id !== 'klLos') return;
    const B = bretter();
    laeuft = true;
    $('klM').textContent = '';
    mal();
    try {
      const r = await api('/api/groups/rounds', {
        method: 'POST',
        body: JSON.stringify({
          group: g.id,
          boards: B,
          openings: K.linien.slice(0, noetig(B)).map(k => [k, klHalb(k)]),
          turns: K.wechsel + 1,
          minutes: K.min,
        }),
      });
      if (!offen()) return;
      s.__close();
      klLauf(g, r, w);
    } catch (e) {
      stErr(e);
      laeuft = false;
      if (!offen()) return;
      $('klM').textContent = T('rn.fail');
      mal('#klLos');
    }
  };
  mal();
}

/* ---------- Dozent: während der Runde ----------
   Der Pfeil zurück beendet nichts, die Kachel führt wieder hierher. */
function klLauf(g, r, w) {
  let um = Date.now(),
    busy = false,
    weg = false;
  const s = hjPage(
      'klw',
      esc(T('kl.t')),
      '<div class="klKopf"><b id="klStand"></b><span id="klZeit" role="timer"></span></div><ul class="klB" id="klL"></ul><div class="cupTun" id="klTun"></div><p class="hint" id="klE" role="alert"></p>',
      klZu(g, w),
    ),
    offen = glOffen(s),
    rest = () => Math.max(0, Math.ceil(r.left - (Date.now() - um) / 1000)),
    zeit = () => ($('klZeit').textContent = weg ? '' : klUhr(rest())),
    mal = () => {
      const letzte = r.turn + 1 >= r.turns;
      $('klStand').textContent = weg ? T('gl.over') : T('kl.stand', { n: r.turn + 1, m: r.turns });
      $('klL').innerHTML = weg
        ? ''
        : r.boards
            .map(
              (b, i) =>
                `<li><b>${esc(T('kl.brett', { n: i + 1 }))}</b><div class="dzLeute klZwei">${[b.a, b.b].map(p => (p ? `<span class="klWer"><span class="cprav">${ncBild(p.uid, p.name, 64)}</span><span>${esc(p.name)}</span></span>` : `<span class="klGast">${esc(T('zz.gast'))}</span>`)).join('')}</div><span class="klWas"><b>${esc(klName(b.line))}</b>${b.next ? `<small>${esc(T('kl.danach', { o: klName(b.next) }))}</small>` : ''}</span></li>`,
            )
            .join('');
      $('klTun').innerHTML = weg
        ? `<button type="button" class="btn pri" id="klNoch">${esc(T('kl.noch'))}</button>`
        : `${letzte ? '' : `<button type="button" class="btn pri" id="klJetzt">${esc(T('kl.jetzt'))}</button>`}<button type="button" class="btn" id="klEnde">${esc(T('gl.end'))}</button>`;
      if ($('klJetzt')) $('klJetzt').onclick = () => tu('/next', 'POST', { turn: r.turn });
      if ($('klEnde')) $('klEnde').onclick = () => tu('', 'DELETE');
      if ($('klNoch'))
        $('klNoch').onclick = () => {
          s.__close();
          klNeu(g, w);
        };
      zeit();
    },
    neu = x => {
      const anders = x.turn !== r.turn;
      r = x;
      um = Date.now();
      if (anders) mal();
      else zeit();
    },
    vorbei = () => {
      weg = true;
      mal();
    },
    tu = async (p, method, body) => {
      if (busy) return;
      busy = true;
      $('klE').textContent = '';
      try {
        const x = await api('/api/groups/rounds/' + r.id + p, {
          method,
          ...(body ? { body: JSON.stringify(body) } : {}),
        });
        if (offen()) method === 'DELETE' ? s.__close() : neu(x);
      } catch (e) {
        stErr(e);
        if (offen()) e.status === 404 ? vorbei() : ($('klE').textContent = T('rn.fail'));
      }
      busy = false;
    },
    frag = async () => {
      if (busy || weg) return;
      const id = r.id;
      try {
        const x = await api('/api/groups/rounds/' + id);
        if (offen() && !busy && !weg) neu(x);
      } catch (e) {
        stErr(e);
        if (offen() && !busy && e.status === 404) vorbei();
      }
    };
  mal();
  glTakt(offen, 1000, zeit);
  glTakt(offen, KL_TAKT.dozent, frag);
}

/* ---------- Am eigenen Brett ---------- */
const klRunde = () => (SO.rounds || []).find(r => (ZZ.fern ? r.pair === ZZ.fern.id : r.id === ZZ.runde));
// Übt man gerade an seinem Brett der Klassenrunde?
const klMein = () => (mode === 'duo' && ZZ.on && ZZ.runde && klRunde()) || null;
function klRest() {
  const r = klMein();
  if (!r) return '';
  const min = Math.ceil((r.left - (Date.now() - SO.roundsAt) / 1000) / 60);
  return min > 0 ? ' · ' + T('kl.rest', { n: min }) : '';
}
const klNeuWort = k => T('kl.wechsel', { o: klTitel(k) }) + ' ';
// Die gemeinsame Übung hat eine neue Eröffnung bekommen.
const klWechsel = d =>
  ZZ.on && ZZ.runde && ZZ.fern?.id === d.id && ZZ.fern.d.line !== d.line ? klNeuWort(d.line) : '';
// Beim Wechsel geht es für alle weiter, die an ihrem Brett sitzen. Wer etwas anderes macht, wird nicht gestört.
function klStand(neu) {
  const alt = klMein();
  SO.rounds = neu;
  SO.roundsAt = Date.now();
  klTakt();
  if (!alt) return;
  const r = neu.find(x => x.id === alt.id);
  if (!r) {
    // An einem Gerät darf man die Eröffnung noch zu Ende spielen.
    if (!ZZ.fern) ZZ.msg = T('gl.over');
    draw();
  } else if (r.pair ? r.pair !== ZZ.fern?.id : r.turn !== alt.turn) klGo(r, true);
  else klLabel();
}
const klLabel = () => {
  if (mode === 'duo' && ZZ.on) $('olabel').textContent = zzStand() + klRest();
};
function klTakt() {
  clearTimeout(KL.tm);
  if (!SO.rounds?.length) return;
  const rest = Math.min(...SO.rounds.map(r => r.left)) * 1000 + 500;
  KL.tm = setTimeout(
    () => {
      if (document.hidden) return klTakt();
      glHolen().catch(klTakt);
    },
    Math.max(1000, Math.min(KL_TAKT.brett, rest)),
  );
}
async function klGo(r, wechsel = false) {
  if (r.pair) {
    try {
      const d = await zfRuf(r.pair, '', null, 'GET');
      if (d.status !== 'on') return;
      zfAuf(d);
    } catch (e) {
      return void stErr(e);
    }
  } else {
    zlStart(r.with?.name || T('zz.gast'), r.my, {
      k: r.line,
      z: Math.ceil(r.half / 2),
      st: 'see',
      ...(wechsel && ZZ.lern ? { hilfe: ZZ.lern.hilfe } : {}),
    });
    if (mode === 'duo' && wechsel) ZZ.lern.wort = klNeuWort(r.line) + ZZ.lern.wort;
  }
  if (mode !== 'duo') return;
  ZZ.runde = r.id;
  klTakt();
  draw();
}
const klCards = () =>
  (SO.rounds || []).map(r => ({
    id: 'kl-' + r.id,
    dz: true,
    ic: 'users',
    pic: 'dorf3',
    nc: r.from,
    art: { fen: tdFen('', zlLinie(r.line).uci.slice(0, r.half)), flip: r.my === 'b' },
    // Auch das läuft gerade jetzt.
    rang: 0.3,
    line: T('kl.t'),
    t: T('kl.dein', { n: r.board }),
    r: klTitel(r.line),
    p: r.with ? T(r.one ? 'kl.eins' : 'kl.zwei', { n: r.with.name }) : T('zf.hier'),
    main: T('today.resume'),
    go: () => klGo(r),
  }));
