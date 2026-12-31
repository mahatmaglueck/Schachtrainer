/* ================= Gemeinsam üben, jeder am eigenen Gerät (Wunsch von René, 28.12.2026) =================
   Dieselbe Lektion wie in 73b-zuzweitlernen.js, nur zieht hier jeder seine Farbe am eigenen Gerät. Beide müssen zugesagt haben.
   Den gemeinsamen Stand hält der Server (Pairs.php): Züge und Stufe sehen beide, Fehler und Tipps nur die Person selbst.
   Wer hinausgeht, macht eine Pause. Es ist eine Übung und keine Partie: keine Wertung, nichts unter „Partien“.
   In Partien gegen Menschen (Modus „match“) bleibt der Trainer still, daran ändert sich nichts.
   Wie viel Hilfe jemand möchte (help: [meine, deine]), sehen beide.
   SO.pairs: {id, status, own, with:{uid, name}, my, line, half, stage, moves, turn, note:{f, t, s}, run, rev, since, updated}, bei „Als Team“ dazu team
   ZZ.fern: {id, run, offen, notiz, …}. offen ist der eigene Zug, bis der Server ihn hat, notiz ein Fehler oder Tipp dazu. */
const ZF_TAKT = 2500,
  ZF_RUHE = 10000,
  // Wer am selben Brett sitzt, aber nicht verbunden ist, soll dem Brett nicht hinterherhinken.
  ZF_TISCH = 1200;
const zfRuf = (id, p, body, method = 'POST') =>
  api('/api/pairs/' + id + p, {
    method,
    ...(body ? { body: JSON.stringify(body) } : {}),
    signal: AbortSignal.timeout?.(20000),
  });
const zfDran = () => !ZZ.fern.zu && ZZ.g.turn() === ZZ.ich;
const zfZuege = () => ZZ.g.history({ verbose: true }).map(m => m.from + m.to + (m.promotion || ''));
const zfName = d => dzVor(d.with.name);
// Statt einer Variante kann es auch eine Stellung sein, die beide ausspielen (73d-gegner.js).
const zfFen = d => (d.line.startsWith('fen|') ? d.line.slice(4) + ' 0 1' : '');
const zfTitel = d =>
  mzIst(d.line)
    ? mzKennt(d.line)
      ? mgT(MG[mzId(d.line)].t)
      : T('gg.t')
    : zfFen(d)
      ? T('gg.stellung')
      : faIst(d.line)
        ? T('zw.trap')
        : d.game
          ? dzfTitel(d.game)
          : tdKurz(trRaw(zlLinie(d.line).name));
// Eine Variante, die es in dieser Fassung der App nicht mehr gibt, lässt sich nur noch beenden.
const zfKennt = d => !!zfFen(d) || (zlSchluessel(zlLinie(d.line)) === d.line && zlLinie(d.line).uci.length >= d.half);
const zfNotiz = () => ({
  f: ZZ.lern?.fehl || {},
  t: [...(ZZ.lern?.tipps || [])],
  h: ZZ.lern?.hilfe.ich,
  c: zcEigen(),
  w: gaWunsch(ZZ.lern),
  ...(ZZ.lern?.l.meister ? { g: ZZ.lern.raten } : {}),
  ...(ZZ.lern?.st === 'tell' ? { e: ZZ.lern.em.ich } : {}),
});
// Was am gemeinsamen Brett bei der anderen Person danebenging (73g-gleichesbrett.js)
const zfGast = F => (F.gast.m || Object.keys(F.gast.g).length ? { beside: F.gast } : {});
const zfHilfe = d => ({ ich: d.help?.[0] || zlHilfeLesen().ich, gast: d.help?.[1] || 'wenig' });

function zfMerk(d) {
  const L = (SO.pairs || []).filter(x => x.id !== d.id);
  SO.pairs = ['ask', 'on'].includes(d.status) || (d.status === 'no' && d.own) ? [d, ...L] : L;
  if (mode !== 'duo') cpMalen();
}

/* ---------- Am Brett ---------- */
function zfAuf(d) {
  // Ein Minispiel hat sein eigenes Brett (73o-minizuzweit.js).
  if (mzIst(d.line)) return mzFernAuf(d);
  zfMerk(d);
  if (d.game?.moves) msBau(d.line, d.game);
  if (!zfKennt(d)) return zfEnde(d);
  const wechsel = klWechsel(d);
  const frei = d.stage === 'free',
    falle = d.stage === 'trap',
    alt = ZZ.fern?.id === d.id && ZZ.lern?.k === d.line ? ZZ.lern : null,
    l = zlLinie(d.line),
    g = new Chess(),
    letzter = d.half - 1 - ((d.half - 1 - (d.my === 'b' ? 1 : 0)) % 2);
  if (zfFen(d)) g.load(zfFen(d));
  for (const u of d.moves) mvUci(g, u);
  zzAuf({
    fen: zfFen(d),
    n: d.with.name,
    ich: d.my,
    tc: 'off',
    g,
    t: { w: 0, b: 0 },
    uhr: [],
    // letzter: der eigene letzte Zug der Variante. Hat der Server ihn, zählt der Durchgang, genau einmal.
    fern: {
      id: d.id,
      d,
      run: d.run,
      rev: d.rev,
      seit: Date.now(),
      letzter,
      gezaehlt: frei || falle || /secret|master/.test(d.stage) || d.moves.length > letzter,
      gast: { f: {}, m: '', g: {} },
      rek: d.team?.[2] || 0,
      schlange: [],
      // Beim Hineingehen steht einmal da, dass beide am selben Brett sitzen.
      brett: !(ZZ.fern?.id === d.id) && !!d.table?.every(Boolean),
    },
    lern: frei
      ? null
      : {
          ...msLeer({ ...d.guess?.[0], ...d.guess?.[1] }),
          k: d.line,
          z: Math.ceil(d.half / 2),
          st: d.stage,
          l,
          halb: d.half,
          fehl: { ...d.note.f },
          tipps: new Set(d.note.t),
          versuch: 0,
          wort: d.moves.length
            ? ''
            : falle
              ? T(faFarbe(d.line) === d.my ? 'ga.psst' : 'fa.s.du', { n: d.with.name })
              : wechsel + T(d.stage === 'secret' ? 'ga.s' : 'zw.s.' + d.stage),
          start: T(d.stage === 'secret' ? 'ga.s' : 'zw.s.' + d.stage),
          // Haben beide schon einmal die Rollen getauscht?
          zweite: !!alt && alt.zweite !== (ZZ.ich !== d.my),
          pfeil: '',
          fertig: false,
          em: emNeu(d),
          hilfe: zfHilfe(d),
        },
  });
  if (mode !== 'duo') return;
  // Nur wer den Auftrag hat, bekommt eine Losnummer.
  if (d.stage === 'secret' && d.note.s) {
    ZZ.lern.ga = gaWahl(ZZ.lern, d.my, d.note.s);
    if (ZZ.lern.ga && d.moves.length <= ZZ.lern.ga.i) ZZ.lern.wort = gaEigen();
  }
  if (!zfZiel()) draw();
  if (falle) faMerken(d.line);
  if (falle && !d.moves.length && faHat(ZZ.lern)) faSeite();
  zfTakt(ZF_TAKT);
  // Die eigene Wahl vom letzten Mal gilt auch hier, sobald die andere Person sie sehen kann.
  // Dazu gehören auch die Wünsche fürs Los, wenn etwas Bestimmtes fehlt.
  if (ZZ.lern && (!d.help?.[0] || (d.coach && d.coach[0] !== zcEigen()) || (!alt && zfWunsch(d).w.length))) zlNotiz();
}
// Was nach einem Zug gilt: der Pfeil für den nächsten eigenen, das Ende der Variante oder der Partie danach
function zfZiel() {
  const L = ZZ.lern;
  if (!L) return zzVorbei();
  if (!gaStand(L) && zzZahl() < L.halb) {
    L.pfeil = zlPfeil(L);
    if (L.l.falle && zzZahl()) L.wort = faSagt(L);
  } else if (!L.fertig) zlFertig(L);
  if (L.l.meister) msNach(L);
  zlHilf();
  return false;
}
function zfFrei(u) {
  if (!mvUci(ZZ.g, u)) return;
  VW.k = null;
  zfSenden(u);
  if (!zzVorbei()) draw();
}
function zfSenden(u) {
  const F = ZZ.fern;
  const z = { move: u, run: F.run, n: zzZahl() - 1 };
  F.brett = false;
  // Am gemeinsamen Brett kommt der nächste Zug manchmal, bevor der letzte beim Server ist.
  if (F.offen) F.schlange.push(z);
  else F.offen = z;
  F.seit = Date.now();
  zfTakt(0);
}
function zfTakt(ms) {
  const F = ZZ.fern;
  clearTimeout(F.tm);
  F.tm = setTimeout(() => zfRunde(F), ms);
}
// Immer eines nach dem anderen: der eigene Zug, dann ein Fehler oder Tipp, sonst der Stand der anderen Person.
async function zfRunde(F) {
  const da = () => ZZ.on && ZZ.fern === F && !F.zu;
  if (!da()) return;
  if (F.laeuft) return void (F.gleich = true);
  if (F.wahl || (document.hidden && !F.offen && !F.notiz)) return zfTakt(ZF_TAKT);
  const zug = F.offen,
    notiz = !zug && F.notiz;
  let aus = false,
    gleich = false;
  F.laeuft = true;
  F.gleich = F.notiz = false;
  try {
    const d = zug
      ? await zfRuf(F.id, '/move', { ...zug, note: zfNotiz(), ...zfGast(F) })
      : notiz
        ? await zfRuf(F.id, '/note', { run: F.run, note: zfNotiz(), ...zfGast(F) })
        : await zfRuf(F.id, '', null, 'GET');
    F.laeuft = false;
    if (!da()) return;
    if (zug) F.offen = F.schlange.shift() || null;
    if (F.offen) gleich = true;
    if (!notiz && !F.offen && !F.wahl) zfStand(d);
  } catch (e) {
    stErr(e);
    F.laeuft = false;
    if (!da()) return;
    if (zug && e.status === 409) {
      // Der Stand ist ein anderer, vielleicht vom zweiten Gerät. Es gilt, was der Server hat.
      F.offen = null;
      F.schlange = [];
      gleich = true;
    } else if (e.status === 404 && !notiz) return zfZu();
    else if (!e.status || e.status >= 500) {
      aus = true;
      if (notiz) F.notiz = true;
    }
  }
  if (!da()) return;
  if (!!F.aus !== aus) {
    F.aus = aus;
    draw();
  }
  zfTakt(gleich || F.gleich ? 0 : Date.now() - F.seit > 300000 ? ZF_RUHE : gbDa() && !gbMeldet() ? ZF_TISCH : ZF_TAKT);
}
function zfStand(d) {
  const F = ZZ.fern,
    H = zfZuege(),
    neu = d.moves.slice(H.length);
  // Eine Antwort, die unterwegs überholt wurde
  if (d.rev < F.rev) return zfTakt(0);
  if (d.status !== 'on') return zfZu();
  F.rev = d.rev;
  if (d.run !== F.run || d.stage !== (ZZ.lern?.st || 'free') || H.some((u, i) => u !== d.moves[i])) return zfAuf(d);
  zfMerk(d);
  const trainer = F.d.coach?.[1] !== d.coach?.[1],
    brett = gbNeu(F, d),
    daneben = gbGemeldet(d) || msGemeldet(d);
  const team = String(F.d.team) !== String(d.team);
  F.d = d;
  for (const u of neu) mvUci(ZZ.g, u);
  if (!F.gezaehlt && d.moves.length > F.letzter) {
    F.gezaehlt = true;
    zlMerken(ZZ.lern);
  }
  if (ZZ.lern && !F.notiz) {
    const h = zfHilfe(d),
      anders = trainer || h.gast !== ZZ.lern.hilfe.gast;
    ZZ.lern.hilfe.gast = h.gast;
    if (anders && !neu.length) return draw();
  }
  if (emGemeldet(d) && !neu.length) return draw();
  if (team && !neu.length) {
    if (ZZ.lern.fertig) ZZ.lern.wort = tmEnde(ZZ.lern);
    return draw();
  }
  if (!neu.length) return brett || daneben ? undefined : krPaint();
  F.brett = false;
  F.seit = Date.now();
  hintSq = null;
  if (ZZ.lern) Object.assign(ZZ.lern, { versuch: 0, wort: '' });
  if (!zfZiel()) draw();
}
// Die andere Person hat die Übung beendet.
function zfZu() {
  const { fern: F, lern: L } = ZZ;
  F.zu = true;
  zfMerk({ id: F.id });
  // War es die Klassenrunde, ist vielleicht sie vorbei.
  if (ZZ.runde) glHolen().catch(stErr);
  hintSq = null;
  if (L) L.pfeil = '';
  boardClear();
  draw();
}
// Die nächste Stufe gilt für beide. Drücken beide zugleich, zählt nur einer.
async function zfWeiter(stage, swap = false, mehr = {}) {
  const F = ZZ.fern;
  if (F.wahl) return;
  F.wahl = true;
  try {
    const d = await zfRuf(F.id, '/next', { stage, swap, rev: F.rev, ...mehr });
    if (ZZ.fern === F) zfAuf(d);
  } catch (e) {
    stErr(e);
  }
  F.wahl = false;
  if (ZZ.fern === F) zfTakt(0);
}
function zfEnde(d) {
  askBox(T('zf.ende'), {
    danger: true,
    yes: T('zz.ende'),
    text: T('zf.ende.t', { n: zfName(d) }),
    run: async () => {
      const F = [ZZ.fern, MGS.zwei?.fern].find(F => F?.id === d.id) || {};
      // Solange es läuft, fragt niemand nach dem Stand. Sonst hieße es, die andere Person habe beendet.
      F.wahl = true;
      try {
        await zfRuf(d.id, '', null, 'DELETE');
      } catch (e) {
        F.wahl = false;
        if (e.status !== 404) throw e;
      }
    },
    done: () => {
      if (MGS.zwei?.fern?.id === d.id) mzHeim();
      else if (ZZ.fern?.id === d.id) spSelEnter();
      zfMerk({ id: d.id });
    },
  });
}
const zfTatEnde = () => ({ k: 'ende', ic: 'flag', t: T('zf.ende'), f: () => zfEnde(ZZ.fern.d) });
// Womit es von vorn losgeht
const zfAnfang = () => (ZZ.fen ? 'free' : msIst(ZZ.fern.d.line) ? 'master' : faIst(ZZ.fern.d.line) ? 'trap' : 'see');
const zfTaten = () =>
  ZZ.fern.zu
    ? [{ k: 'raus', gold: true, t: trRaw('Zur Spielauswahl'), f: () => spSelEnter() }]
    : [
        ...gbTaten(),
        // Mitten im Spiel steht es unter „Mehr“: Es fängt für beide neu an.
        {
          k: 'nochmal',
          gold: !!ZZ.res && !gbFragt(),
          ic: ZZ.res ? 'neustart' : 'route',
          t: msIst(ZZ.fern.d.line) ? T('ms.zurueck') : stT(['Nochmal', 'Again']),
          f: () => zfWeiter(zfAnfang()),
        },
        !msIst(ZZ.fern.d.line) && {
          k: 'tausch',
          ic: 'wechsel',
          t: T('zw.tausch'),
          f: () => zfWeiter(zfAnfang(), true),
        },
        zfTatEnde(),
      ];
KS_BAND.unshift([() => mode === 'duo' && ZZ.fern && (ZZ.fern.zu || !ZZ.lern), zfTaten]);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && ZZ.on && ZZ.fern) zfTakt(0);
});

/* ---------- Einladen ---------- */
// Auf der Startseite (zzSeite): An zwei Geräten sucht man die andere Person in der Nextcloud.
const zfFelder = () =>
  `<label class="lgName">${esc(T('zz.wer'))}<input type="search" id="zfQ" autocomplete="off" placeholder="${esc(T('mt.search'))}"></label><div class="dzLeute" id="zfF"></div><div class="dzLeute" id="zfL"></div><p class="hint" id="zfM" role="status"></p>`;
function zfWahl(p, w, malen) {
  const leute = new Map(),
    offen = glOffen(p),
    zeig = () => {
      $('zfL').innerHTML = [...leute]
        .map(([uid, name]) => dzKopf({ uid, name }, `data-zfto="${esc(uid)}"`, w.to?.uid === uid))
        .join('');
    },
    nimm = (uid, name) => {
      leute.set(uid, name);
      w.to = { uid, name };
      zeig();
      malen();
    },
    bekannt = L => {
      for (const d of Array.isArray(L) ? L : [])
        if (d.opp && !/^[*?]$/.test(d.opp) && leute.size < 8 && !leute.has(d.opp)) leute.set(d.opp, d.oppName);
      zeig();
    };
  $('zfL').onclick = e => {
    const u = e.target.closest('[data-zfto]')?.dataset.zfto;
    if (u) nimm(u, leute.get(u));
  };
  cpSuche('zfQ', 'zfF', 'zfM', offen, x => x.id === window.__NC?.uid || x.id === w.to?.uid, nimm);
  bekannt(MT.list);
  if (!Array.isArray(MT.list))
    api('/api/matches')
      .then(L => offen() && bekannt(L))
      .catch(stErr);
}
// Beginnt es gleich mit dem Geheimauftrag, gehen die Wünsche schon mit der Einladung oder der Zusage hinaus.
const zfWunsch = d => gaWunsch({ l: zlLinie(d.line), halb: d.half }) || { w: [], b: [] };
const zfLaden = (w, ich) =>
  api('/api/pairs', {
    method: 'POST',
    body: JSON.stringify({
      to: w.to.uid,
      ...(w.meister
        ? { stage: 'master', game: { ...w.meister, moves: w.meister.moves.join(' ') } }
        : w.mini
          ? { line: mzLine(w.mini), half: 0, stage: 'free' }
          : w.fen
            ? { line: 'fen|' + w.fen.split(' ').slice(0, 4).join(' '), half: 0, stage: 'free' }
            : {
                line: w.k,
                half: Math.min(zlLinie(w.k).uci.length, 2 * w.z, 40),
                stage: w.st,
                ...(w.st === 'secret'
                  ? { wish: zfWunsch({ line: w.k, half: Math.min(zlLinie(w.k).uci.length, 2 * w.z, 40) }) }
                  : {}),
              }),
      side: ich,
    }),
  });

/* Vor dem Beginn: eine Einladung beantworten, auf die Zusage warten oder eine Absage lesen */
function zfSeite(d) {
  let tm = null,
    busy = false;
  const s = hjPage('zfw', esc(T('zf.t')), '<div id="zfB"></div><p class="hint" id="zfE" role="alert"></p>', () =>
      clearTimeout(tm),
    ),
    offen = glOffen(s),
    warte = d.own && d.status === 'ask',
    knopf = (id, t, art = '') => `<button type="button" class="btn${art}" id="${id}">${esc(t)}</button>`,
    zu = () => {
      s.__close();
      zfMerk({ id: d.id });
    },
    tu = async (f, dann) => {
      if (busy) return;
      busy = true;
      $('zfE').textContent = '';
      try {
        const x = await f();
        if (offen()) dann(x);
      } catch (e) {
        stErr(e);
        if (!offen()) return;
        if (e.status === 404) zu();
        else $('zfE').textContent = T('rn.fail');
      }
      busy = false;
    },
    los = x => {
      if (x.status === 'on') zfAuf(x);
      else if (x.status !== 'ask') {
        s.__close();
        zfSeite(x);
      }
    },
    // Wer wartet, ist dabei, sobald die andere Person zusagt.
    lauschen = () => {
      tm = setTimeout(async () => {
        try {
          const x = !document.hidden && !busy && (await zfRuf(d.id, '', null, 'GET'));
          if (x && offen()) los(x);
        } catch (e) {
          stErr(e);
          if (e.status === 404 && offen()) zu();
        }
        if (offen()) lauschen();
      }, 5000);
    };
  $('zfB').innerHTML = `${
    d.own
      ? `<p class="hint">${esc(T(warte ? 'zf.wartet' : 'zf.nein', { n: d.with.name }))}</p>`
      : pbSagt(
          d.with,
          T(
            mzIst(d.line)
              ? 'mz.sagt'
              : zfFen(d)
                ? 'gg.sagt'
                : faIst(d.line)
                  ? 'fa.sagt'
                  : d.game
                    ? 'ms.sagt'
                    : 'zf.sagt',
          ),
        )
  }<div class="cupMein">${tdArt(zfArt(d))}<span><b>${esc(zfTitel(d))}</b><small>${esc([d.half && !faIst(d.line) && T('zw.n', { n: Math.ceil(d.half / 2) }), T(d.my === 'w' ? 'mt.youw' : 'mt.youb')].filter(Boolean).join(' · '))}</small></span></div>
<div class="cupTun">${
    d.own
      ? warte
        ? knopf('zfWeg', T('mt.open.withdraw'))
        : ''
      : knopf('zfJa', T('cup.join'), ' pri') + knopf('zfNein', T('cup.no'))
  }</div>${d.status === 'no' || zfFen(d) || mzIst(d.line) ? '' : `<p class="hint">${esc(T(d.stage === 'team' ? 'zf.nurteam' : d.game ? 'ms.nur' : 'zf.nur', { n: d.with.name }))}</p>`}`;
  if ($('zfJa'))
    $('zfJa').onclick = () =>
      tu(() => zfRuf(d.id, '/me', { join: true, ...(d.stage === 'secret' ? { wish: zfWunsch(d) } : {}) }), los);
  if ($('zfNein')) $('zfNein').onclick = () => tu(() => zfRuf(d.id, '/me', { join: false }), zu);
  if ($('zfWeg')) $('zfWeg').onclick = () => tu(() => zfRuf(d.id, '', null, 'DELETE'), zu);
  if (warte) lauschen();
  // Eine Absage ist mit dem Lesen erledigt.
  if (d.own && !warte)
    zfRuf(d.id, '', null, 'DELETE')
      .then(() => zfMerk({ id: d.id }))
      .catch(stErr);
}
async function zfGo(d) {
  if (d.status !== 'on') return zfSeite(d);
  try {
    d = await zfRuf(d.id, '', null, 'GET');
  } catch (e) {
    stErr(e);
    if (e.status === 404) return zfMerk({ id: d.id });
  }
  if (d.status === 'on') zfAuf(d);
  else zfMerk(d);
}

/* ---------- Karten auf „Heute“, Kacheln unter „Spielen“ ---------- */
// Vor dem Beginn die Stellung, auf die es hinausläuft, danach die, die gerade am Brett steht
const zfArt = d => {
  if (mzIst(d.line)) return { ...mzSchau(d), flip: d.my === 'b' };
  const U =
    d.status === 'on' ? d.moves : zfFen(d) || faIst(d.line) || d.game ? [] : zlLinie(d.line).uci.slice(0, d.half);
  return { fen: tdFen(zfFen(d), U), flip: d.my === 'b', last: U.at(-1) };
};
const zfFertig = d => {
  if (mzIst(d.line)) return !!mzSchau(d).res;
  // Ein Geheimauftrag ist mit der Antwort auf die Abweichung zu Ende, eine Falle mit einer sicheren Antwort. Das weiß der Server nicht.
  const i = d.stage === 'secret' ? d.moves.findIndex((u, k) => u !== zlLinie(d.line).uci[k]) : -1;
  return (
    d.stage !== 'free' &&
    (d.moves.length >= d.half ||
      (i >= 0 && d.moves.length > i + 1) ||
      (d.stage === 'trap' && faErkannt(d.moves, zlLinie(d.line))))
  );
};
const zfZug = d => d.turn && !zfFertig(d);
const zfStatus = d =>
  d.status === 'ask'
    ? T(d.own ? 'zf.ask' : 'cup.new.ask')
    : d.status === 'no'
      ? T('zf.nein', { n: zfName(d) })
      : zfZug(d)
        ? T('mt.yourturn')
        : zfFertig(d)
          ? T(mzIst(d.line) ? 'mg.again' : 'zw.' + d.stage)
          : T('mt.theirturn', { n: zfName(d) });
const zfKacheln = () =>
  (SO.pairs || []).map(d => ({
    id: 'pair-' + d.id,
    art: zfArt(d),
    t: zfName(d),
    // Zwischen den offenen Partien steht dabei, dass es eine Übung ist.
    r: T('zf.kurz') + ' · ' + zfStatus(d),
    k: T('zf.kurz'),
    hot: zfZug(d) || (d.status === 'ask' && !d.own),
    go: () => zfGo(d),
  }));
const zfCards = () =>
  (SO.pairs || [])
    // Was zur Klassenrunde gehört, hat dort schon seine Karte.
    .filter(d => !(SO.rounds || []).some(r => r.pair === d.id))
    .filter(d => zfZug(d) || (d.status === 'ask' && !d.own))
    .map(d => ({
      id: 'pair-' + d.id,
      ic: 'users',
      pic: 'dorf3',
      nc: d.with,
      art: zfArt(d),
      rang: zfZug(d) ? 1 : 0.6,
      at: d.updated * 1000,
      line: zfZug(d) ? T('mt.yourturn') : d.with.name,
      t: T('zf.mit', { n: zfName(d) }),
      r: zfTitel(d),
      p: zfZug(d) ? '' : T('cup.card.ask', { n: zfName(d) }),
      main: T(zfZug(d) ? 'today.resume' : 'today.look'),
      go: () => zfGo(d),
    }));
