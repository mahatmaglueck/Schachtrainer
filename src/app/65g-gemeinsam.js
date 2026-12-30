/* ================= Gemeinsam lösen =================
   In der Stunde zeigt der Dozent eine Stellung groß am Beamer, alle ziehen am eigenen Gerät, dann löst er auf.
   Wer was gezogen hat, gibt der Server niemandem heraus, auch dem Dozenten nicht (Live.php). Die Lösung kommt erst mit dem Auflösen.
   r beim Dozenten: {id, group, fen, last, shown, n}, bei den Lernenden: {id, fen, last, shown, mine, from:{uid, name}}
   Nach dem Auflösen kommen line (die Lösung) und moves:[[Zug, wie oft]] dazu.
   Nachgefragt wird nur, solange die Seite offen und zu sehen ist. */
const GL_ALLE = { dozent: 3000, zug: 4000, heute: 15000 },
  GL_ZEILEN = 7;
const GL = { wahl: null, voll: false, offen: 0 };
WACH.gruende.stunde = () => GL.offen > 0;
function glSeite(id, body, zu) {
  GL.offen++;
  wachJetzt();
  return hjPage(id, esc(T('gl.t')), body, () => {
    GL.offen--;
    bdPromoEnd();
    zu?.();
  });
}
// Beim nächsten Öffnen ist es dasselbe Element, aber eine neue Seite. Was noch zur alten gehört, darf dort nichts mehr tun.
function glOffen(s) {
  const da = s.__done;
  return () => s.isConnected && s.__done === da;
}
function glTakt(offen, ms, f) {
  const t = setInterval(() => {
    if (!offen()) return clearInterval(t);
    if (!document.hidden) f();
  }, ms);
}
const glSchwarz = r => r.fen.split(' ')[1] === 'b';
const glSan = (fen, u) => de(mvUci(new Chess(fen), u)?.san || u);
function glLinie(fen, line) {
  const g = new Chess(fen);
  return line
    .split(' ')
    .filter(Boolean)
    .map(u => de(mvUci(g, u)?.san || u));
}

/* ---------- Brett und Verteilung, für beide Seiten gleich ---------- */
const glTafel = id =>
  `<div class="glB"><div class="board" id="${id}"></div><svg class="ov" viewBox="0 0 8 8" aria-hidden="true"></svg></div>`;
function glMal(id, r, o = {}) {
  const flip = glSchwarz(r),
    el = $(id),
    xy = s => {
      const x = s.charCodeAt(0) - 97,
        y = 8 - s[1];
      return [(flip ? 7 - x : x) + 0.5, (flip ? 7 - y : y) + 0.5];
    };
  cgRender(el, { fen: o.fen || r.fen, last: o.last || r.last || null, flip, sel: o.sel, onTap: o.tap });
  let h = '';
  if (o.pfeil) {
    const [x1, y1] = xy(o.pfeil.slice(0, 2)),
      [x2, y2] = xy(o.pfeil.slice(2, 4)),
      l = Math.hypot(x2 - x1, y2 - y1),
      weg = d => d * (1 - 0.3 / l);
    h = `<defs><marker id="glSp" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3" markerHeight="3" orient="auto"><path d="M0 0L10 5L0 10z"/></marker></defs><line x1="${x1}" y1="${y1}" x2="${x1 + weg(x2 - x1)}" y2="${y1 + weg(y2 - y1)}" marker-end="url(#glSp)"/>`;
  }
  el.nextElementSibling.innerHTML = h;
}
// Richtig ist die Lösung und jeder andere Zug, der sofort matt setzt.
const glGut = (r, u) => u === r.line.split(' ')[0] || /#$/.test(glSan(r.fen, u));
// Die häufigsten Züge. Die Lösung und der eigene Zug stehen immer dabei, der Rest in einer Zeile.
function glBalken(r, mein = '') {
  const erst = r.line.split(' ')[0],
    alle = [...r.moves, ...(r.moves.some(([u]) => u === erst) ? [] : [[erst, 0]])],
    zeig = alle.filter(([u], i) => i < GL_ZEILEN || u === erst || u === mein),
    rest = alle.filter(x => !zeig.includes(x)).reduce((a, [, n]) => a + n, 0),
    max = Math.max(1, rest, ...alle.map(([, n]) => n)),
    zeile = (t, n, gut, dazu) =>
      `<li${gut ? ' class="ok"' : ''}><b>${esc(t)}</b><span class="glBar"><i data-ui="width" style="--ui-width:${(100 * n) / max}%"></i></span><span>${n}</span>${dazu ? `<small>${esc(dazu)}</small>` : ''}</li>`;
  return `<ul class="glL">${zeig
    .map(([u, n]) =>
      zeile(
        glSan(r.fen, u),
        n,
        glGut(r, u),
        [u === erst && mein ? T('dz.sol') : '', u === mein ? T('gl.mine') : ''].filter(Boolean).join(' · '),
      ),
    )
    .join('')}${rest ? zeile(T('gl.rest'), rest) : ''}</ul>`;
}
function glLoesung(r) {
  const L = glLinie(r.fen, r.line),
    matt = /#$/.test(L[0]);
  return `<h3 tabindex="-1">${esc(T(matt ? 'gl.mate' : 'tl.sol', { m: L[0] }))}</h3>${L.length > 1 ? `<p class="glWeg">${esc(L.join(' '))}</p>` : ''}`;
}

/* ---------- Dozent: am Beamer ----------
   Der Pfeil zurück beendet nichts: Die Kachel im Dozenten-Bereich führt wieder hierher. */
const glAndere = g => g.members.filter(m => m.uid !== window.__NC?.uid).length;
const glKachel = (g, i) => ({
  id: 'gl',
  t: T('gl.t'),
  r: T(g.live ? 'gl.on' : 'gl.sub'),
  art: g.live
    ? { fen: g.live.fen, last: g.live.last, flip: glSchwarz(g.live) }
    : { fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4', last: 'g8f6' },
  attr: `data-dzgl="${i}"`,
});
const glAuf = (g, w) => (g.live ? glBeamer(g, g.live, w) : glNeu(g, w));
function glVoll(an) {
  const el = document.documentElement;
  if (an && !document.fullscreenElement)
    el.requestFullscreen?.({ navigationUI: 'hide' })
      .then(() => (GL.voll = true))
      .catch(() => {});
  if (an || !GL.voll) return;
  GL.voll = false;
  if (document.fullscreenElement === el) document.exitFullscreen().catch(() => {});
}
function glBeamer(g, r, w) {
  let weiter = false,
    busy = false;
  const s = glSeite(
      'glbw',
      `<div class="glBeam">${glTafel('glBb')}<div id="glR"></div></div><p class="hint" id="glBm" role="alert"></p>`,
      () => {
        if (!weiter) glVoll(false);
        dzPaint(w, `[data-dzgl="${DZ.groups.findIndex(x => x.id === g.id)}"]`);
      },
    ),
    offen = glOffen(s),
    zahl = () => {
      const m = glAndere(g);
      return `<b>${r.n}</b> ${esc(T(r.n === 1 ? 'gl.of1' : 'gl.of', { m: g.more ? m + '+' : m }))}`;
    },
    mal = fokus => {
      const box = $('glR');
      glMal('glBb', r, { pfeil: r.shown && r.line.split(' ')[0] });
      box.innerHTML = r.weg
        ? `<h3>${esc(T('gl.over'))}</h3>`
        : r.shown
          ? glLoesung(r) + glBalken(r)
          : `<h3>${esc(T(glSchwarz(r) ? 'gl.b' : 'gl.w'))}</h3><p class="glZahl" role="status">${zahl()}</p>`;
      box.innerHTML +=
        r.shown || r.weg
          ? `<button type="button" class="btn pri" id="glNext">${esc(T('gl.next'))}</button>${r.weg ? '' : `<button type="button" class="btn" id="glEnd">${esc(T('gl.end'))}</button>`}`
          : `<button type="button" class="btn pri" id="glShow">${esc(T('gl.show'))}</button>`;
      if ($('glShow')) $('glShow').onclick = () => tu('/show', 'POST');
      if ($('glEnd')) $('glEnd').onclick = () => tu('', 'DELETE');
      if ($('glNext'))
        $('glNext').onclick = () => {
          weiter = true;
          s.__close();
          glNeu(g, w);
        };
      if (fokus) box.querySelector('h3')?.focus({ preventScroll: true });
    },
    vorbei = () => {
      g.live = null;
      r = { ...r, shown: false, weg: true };
      mal();
    },
    tu = async (pfad, method) => {
      if (busy) return;
      busy = true;
      $('glBm').textContent = '';
      try {
        const x = await api('/api/groups/live/' + r.id + pfad, { method });
        if (!offen()) return;
        if (method === 'DELETE') {
          g.live = null;
          s.__close();
        } else {
          g.live = r = x;
          mal(true);
        }
      } catch (e) {
        stErr(e);
        if (!offen()) return;
        if (e.status === 404) vorbei();
        else $('glBm').textContent = T('rn.fail');
      } finally {
        busy = false;
      }
    };
  mal();
  glVoll(true);
  glTakt(offen, GL_ALLE.dozent, async () => {
    if (r.shown || r.weg || busy) return;
    try {
      const x = await api('/api/groups/live/' + r.id);
      // Eine Antwort von vor dem Auflösen kommt zu spät.
      if (!offen() || busy || r.shown || r.weg) return;
      const neu = x.shown;
      g.live = r = x;
      if (neu) mal();
      else if (s.querySelector('.glZahl').innerHTML !== zahl()) s.querySelector('.glZahl').innerHTML = zahl();
    } catch (e) {
      if (e.status === 404 && offen() && !busy) vorbei();
    }
  });
}

/* ---------- Dozent: eine Stellung wählen ----------
   Aus der Taktik, aus einer gezeigten Partie oder eine eigene. Die Seite kann schon am Beamer zu sehen sein:
   Die Lösung steht deshalb erst da, wenn man sie aufklappt. */
const GL_STUFEN = [
  ['leicht', 'gl.lv1'],
  ['mittel', 'gl.lv2'],
  ['stark', 'gl.lv3'],
];
// mit: was aus einer Analyse schon mitkommt (65k-analyseseite.js)
function glNeu(g, w, mit) {
  const talks = g.talks || [],
    D = (GL.wahl ||= { art: 'tac', thema: 'fork', stufe: 'mittel', mehr: false, partie: 0, at: 0, text: '', war: [] }),
    arten = [
      ['tac', 'sub.tactics', 'gl.tac', 'puzzle'],
      ...(talks.length ? [['game', 'gl.game', 'gl.game.sub', 'archive']] : []),
      ['pos', 'dz.pos', 'dz.own', 'edit'],
    ];
  Object.assign(D, mit);
  if (!arten.some(([a]) => a === D.art)) D.art = 'tac';
  let lauf = 0,
    weiter = false,
    // Was gezeigt wird. fen fehlt, solange es keine gültige Stellung gibt.
    P = {};
  const s = glSeite(
      'glnw',
      `${tdGroup(
        'glArt',
        T('gl.from'),
        arten.map(([a, t, r, ic]) => ({
          id: a,
          t: T(t),
          r: T(r),
          art: { ic },
          attr: `data-glart="${a}" aria-pressed="${a === D.art}"`,
        })),
        true,
      )}<div class="glWahl"><div id="glWas"></div><div id="glVor"></div></div>
<button type="button" class="btn" id="glAuf" aria-expanded="false" aria-controls="glBox">${esc(T('learn.showsol'))}</button><div id="glBox" class="hide"><label for="glSol">${esc(T('dz.sol'))}</label><input type="text" id="glSol" autocomplete="off" autocapitalize="off" spellcheck="false"></div>
<p class="hint" id="glMsg" role="status"></p><button type="button" class="btn pri" id="glZeig">${esc(T('gl.go'))}</button>`,
      () => weiter || glVoll(false),
    ),
    offen = glOffen(s),
    an = (sel, f) => s.querySelectorAll(sel).forEach(b => b.setAttribute('aria-pressed', String(f(b)))),
    sag = k => ($('glMsg').textContent = k ? T(k) : ''),
    auf = ja => {
      $('glBox').classList.toggle('hide', !ja);
      $('glAuf').classList.toggle('hide', ja || !P.fen);
      $('glAuf').setAttribute('aria-expanded', String(ja));
    },
    // Den letzten Zug macht immer, wer am Zug ist.
    lies = () => {
      const L = P.fen ? dzZuege(P.fen, $('glSol').value) : [],
        z = (L || []).slice(0, 15);
      if (z.length % 2 === 0) z.pop();
      P.line = L ? z.map(m => m.from + m.to + (m.promotion || '')).join(' ') : '';
      $('glZeig').disabled = !P.line;
      sag(!L ? 'dz.sol.bad' : P.fen && !P.line ? 'gl.need' : '');
    },
    setz = (fen, last, line) => {
      P = { fen, last };
      $('glSol').value = line ? glLinie(fen, line).join(' ') : '';
      auf(false);
      lies();
    },
    leer = k => {
      setz('', '', '');
      sag(k);
    },
    // Ein Vorschlag, den man überschreiben kann
    such = async (fen, last) => {
      const n = ++lauf,
        g = new Chess();
      if (!g.load(fen) || g.game_over()) return leer('dz.fen.bad');
      setz(fen, last, '');
      sag('dz.sol.wait');
      // Wer schnell durch die Partie blättert, löst nicht für jede Stelle eine Rechnung aus.
      await new Promise(ja => setTimeout(ja, 350));
      if (n !== lauf || !offen()) return;
      const r = await evalPos(fen, 1200).catch(() => null);
      if (n !== lauf || !offen() || $('glSol').value.trim()) return;
      const matt = Math.abs(r?.mate || 0);
      setz(fen, last, (r?.pv || []).slice(0, matt && matt <= 3 ? 2 * matt - 1 : 1).join(' '));
      if (!P.line) auf(true);
    },
    vor = () =>
      ($('glVor').innerHTML = P.fen && D.art !== 'game' ? tdArt({ fen: P.fen, last: P.last, flip: glSchwarz(P) }) : ''),
    holen = async () => {
      const n = ++lauf;
      leer('gl.load');
      try {
        let p;
        // Was heute schon dran war, kommt nach Möglichkeit nicht noch einmal.
        for (let i = 0; i < 4 && (!p || D.war.includes(p.id)); i++)
          p = await api(`/api/tactics/next?theme=${encodeURIComponent(D.thema)}&level=${D.stufe}`);
        if (n !== lauf || !offen()) return;
        const [last, ...line] = p.moves.split(' ');
        setz(tdFen(p.fen, [last]), last, line.join(' '));
        P.id = p.id;
        vor();
      } catch (e) {
        stErr(e);
        if (n === lauf && offen()) leer(e.status === 404 ? 'gl.none' : 'rn.fail');
      }
    },
    was = () => {
      const box = $('glWas');
      $('glVor').innerHTML = '';
      if (D.art === 'tac') {
        const alle = dzWahl('tac'),
          kurz = D.mehr ? alle : alle.slice(0, DZ_KURZ);
        box.innerHTML = `<h3 class="gl-h">${esc(T('dz.topic'))}</h3>${dzKnoepfe('glthema', [...kurz.map(x => [x, T('theme.' + x)]), ...(D.mehr ? [] : [['+', T('dz.more')]])], D.thema)}${dzKnoepfe(
          'glstufe',
          GL_STUFEN.map(([v, k]) => [v, T(k)]),
          D.stufe,
        )}<button type="button" class="btn" id="glAnders">${esc(T('gl.other'))}</button>`;
        $('glAnders').onclick = () => {
          if (P.id) D.war.push(P.id);
          holen();
        };
        box.querySelectorAll('[data-glthema]').forEach(
          b =>
            (b.onclick = () => {
              if (b.dataset.glthema === '+') {
                D.mehr = true;
                was();
                return box.querySelectorAll('[data-glthema]')[DZ_KURZ].focus();
              }
              D.thema = b.dataset.glthema;
              an('[data-glthema]', x => x === b);
              holen();
            }),
        );
        box.querySelectorAll('[data-glstufe]').forEach(
          b =>
            (b.onclick = () => {
              D.stufe = b.dataset.glstufe;
              an('[data-glstufe]', x => x === b);
              holen();
            }),
        );
        if (P.id) vor();
        else holen();
      } else if (D.art === 'game') {
        const x = talks.find(t => t.id === D.partie) || talks[0],
          N = dzfNamen(x);
        if (D.partie !== x.id) {
          D.partie = x.id;
          D.at = x.notes.find(([k]) => k)?.[0] || 0;
        }
        box.innerHTML = `${
          talks.length > 1
            ? dzKnoepfe(
                'glpartie',
                talks.map(t => [String(t.id), pbKurz(t)]),
                String(x.id),
              )
            : ''
        }${dzfTafel('')}`;
        box.querySelectorAll('[data-glpartie]').forEach(
          b =>
            (b.onclick = () => {
              D.partie = +b.dataset.glpartie;
              D.at = talks.find(t => t.id === D.partie).notes.find(([k]) => k)?.[0] || 0;
              was();
              box.querySelector(`[data-glpartie="${D.partie}"]`).focus({ preventScroll: true });
            }),
        );
        const geh = (i, fokus) => {
          D.at = Math.max(0, Math.min(N.length, i));
          dzfTafelMal(x, N, D.at);
          if (fokus) s.querySelector(fokus)?.focus({ preventScroll: true });
          such(dzfFen(x, D.at), x.moves.split(' ')[D.at - 1] || '');
        };
        dzfTafelAn(x, N, () => D.at, geh);
        geh(D.at);
      } else {
        box.innerHTML = `<label for="glFen">${esc(T('dz.fen'))}</label><input type="text" id="glFen" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(D.text)}">`;
        const lies = () => {
          const fen = (D.text = $('glFen').value).trim();
          lauf++;
          if (fen && new Chess().validate_fen(fen).valid) such(fen, '');
          else leer(fen ? 'dz.fen.bad' : '');
          vor();
        };
        $('glFen').oninput = lies;
        lies();
      }
    };
  s.querySelectorAll('[data-glart]').forEach(
    b =>
      (b.onclick = () => {
        if (D.art === b.dataset.glart) return;
        D.art = b.dataset.glart;
        an('[data-glart]', x => x === b);
        was();
      }),
  );
  $('glAuf').onclick = () => {
    auf(true);
    $('glSol').focus();
  };
  $('glSol').oninput = () => {
    // Der eigene Eintrag gilt, ein Vorschlag käme zu spät.
    lauf++;
    lies();
  };
  $('glZeig').onclick = async e => {
    const b = e.currentTarget;
    b.disabled = true;
    try {
      const r = await api('/api/groups/live', {
        method: 'POST',
        body: JSON.stringify({ group: g.id, fen: P.fen, last: P.last || '', line: P.line }),
      });
      if (P.id) D.war.push(P.id);
      g.live = r;
      if (!offen()) return;
      weiter = true;
      s.__close();
      glBeamer(g, r, w);
    } catch (err) {
      stErr(err);
      if (!offen()) return;
      b.disabled = false;
      sag('rn.fail');
    }
  };
  was();
}

/* ---------- Lernende ---------- */
const glCards = () =>
  (SO.live || []).map(r => ({
    id: 'gl-' + r.from.uid,
    dz: true,
    nc: r.from,
    ic: 'users',
    // Das läuft gerade jetzt, also vor allem anderen.
    rang: 0.3,
    pic: 'dorf3',
    art: { fen: r.fen, last: r.last, flip: glSchwarz(r) },
    line: r.from.name,
    t: T('gl.t'),
    p: T('gl.now', { n: dzVor(r.from.name) }),
    main: T('dz.start'),
    go: () => glZug(r),
  }));
async function glHolen() {
  const bild = () => JSON.stringify([SO.live || [], (SO.rounds || []).map(r => ({ ...r, left: 0 }))]),
    alt = bild(),
    j = await api('/api/live');
  SO.live = j.live;
  klStand(j.rounds || []);
  if (view === 'heute' && alt !== bild()) tdListPaint();
  return SO.live;
}
function glZug(x) {
  let r = x,
    mein = x.mine,
    sel = null,
    lauf = 0,
    da = !!x.mine;
  const von = x.from,
    s = glSeite(
      'glzw',
      `${glTafel('glZb')}<div id="glS" aria-live="polite"></div><div id="glTun"></div><p class="hint" id="glZm" role="alert"></p>`,
    ),
    offen = glOffen(s),
    sagt = t => pbSagt(von, t),
    mal = () => {
      const zieht = mein && !r.weg && (!r.shown || glGut(r, mein));
      glMal('glZb', r, {
        ...(zieht ? { fen: tdFen(r.fen, [mein]), last: mein.slice(0, 4) } : {}),
        pfeil: r.shown && !zieht && r.line.split(' ')[0],
        sel,
        tap: r.shown || r.weg || mein ? null : tipp,
      });
      const h = r.weg
        ? sagt(T('gl.over'))
        : r.shown
          ? (zieht ? '' : glLoesung(r)) + glBalken(r, mein || '-')
          : sagt(
              mein
                ? T(da ? 'gl.sent' : 'gl.wait', { m: glSan(r.fen, mein) })
                : T(glSchwarz(r) ? 'gl.ask.b' : 'gl.ask.w'),
            );
      if ($('glS').__h !== h) $('glS').innerHTML = $('glS').__h = h;
      $('glTun').innerHTML =
        mein && da && !r.shown && !r.weg
          ? `<button type="button" class="btn" id="glAnd">${esc(T('gl.change'))}</button>`
          : '';
      if ($('glAnd'))
        $('glAnd').onclick = () => {
          mein = '';
          mal();
          $('glZb').focus({ preventScroll: true });
        };
    },
    tipp = n => {
      const g = new Chess(r.fen);
      bdPromoEnd();
      if (g.get(n)?.color === g.turn()) {
        sel = sel === n ? null : n;
        return mal();
      }
      if (!sel) return;
      const ab = sel,
        L = g.moves({ square: ab, verbose: true }).filter(m => m.to === n);
      if (L[0]?.promotion) return void bdPromo(n, g.turn(), k => gib(ab + n + k), $('glZb'));
      sel = null;
      if (L.length) gib(ab + n);
      else mal();
    },
    gib = async u => {
      const id = r.id;
      sel = null;
      mein = u;
      da = false;
      lauf++;
      $('glZm').textContent = '';
      mal();
      try {
        await api('/api/live/' + id, { method: 'POST', body: JSON.stringify({ move: u }) });
        const y = SO.live?.find(y => y.id === id);
        if (y) y.mine = u;
        if (!offen() || r.id !== id || mein !== u) return;
        da = true;
        mal();
      } catch (e) {
        stErr(e);
        if (!offen() || r.id !== id || mein !== u) return;
        // Nicht angekommen. Vielleicht ist inzwischen aufgelöst.
        mein = '';
        lauf++;
        mal();
        if (e.status === 404) frag();
        else $('glZm').textContent = T('rn.fail');
      }
    },
    frag = async () => {
      const n = lauf;
      try {
        const L = await glHolen(),
          y = L.find(y => y.id === r.id) || L.find(y => y.from.uid === von.uid);
        // Eine Antwort von vor dem letzten Zug sagt nichts mehr.
        if (!offen() || n !== lauf) return;
        if (!y ? r.weg : y.id === r.id && y.shown === r.shown && !r.weg) return;
        bdPromoEnd();
        r = y || { ...r, shown: false, weg: true };
        mein = y ? y.mine : '';
        da = !!mein;
        sel = null;
        $('glZm').textContent = '';
        mal();
      } catch (e) {
        stErr(e);
      }
    };
  mal();
  // Seit „Heute“ geladen hat, kann es weitergegangen sein.
  frag();
  glTakt(offen, GL_ALLE.zug, frag);
}
// „Heute“ merkt von selbst, wenn es losgeht. Nur wer einen Dozenten hat, fragt nach.
setInterval(() => {
  if (!document.hidden && view === 'heute' && SO.teachers?.length && !GL.offen) glHolen().catch(() => {});
}, GL_ALLE.heute);
// War „Heute“ schneller als dieser Teil, fehlen dort noch diese Karten und neue Anmerkungen.
mehrDanach(() => view === 'heute' && (SO.live?.length || SO.rounds?.length || SO.talks?.length) && tdListPaint());
