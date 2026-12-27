/* ================= Elektronische Bretter: eine Schnittstelle für alle Marken =================
   Die App kennt nur BG. Was ein Brett besonders macht, steht in seinem Treiber (BG_TREIBER), sonst nirgends.
   Eine Stellung ist immer dieselbe Zeile aus 64 Zeichen, a8 bis h1: Figurenbuchstabe wie in FEN, „.“ leer,
   „?“ besetzt. Mit „?“ passen auch Bretter hinein, die nur Belegung melden und nicht, welche Figur wo steht.

   Ein Treiber beschreibt nur Bytes und redet nie selbst mit Bluetooth:
     id, marke         Kennung und Name
     modelle           was in der Auswahl darunter steht, falls die Marke nicht genügt
     weg               'ble' (Bluetooth). Kabel ('serial') kommt mit dem ersten Brett, das es braucht.
     namen, dienst     womit der Browser das Brett findet
     hersteller        Kennung in der Funkmeldung. Manche Bretter senden ihren Namen nicht immer mit.
     funkt             Dienste in der Funkmeldung, die nur diese Marke hat
     geprueft          Es lief schon an einem echten Brett. Fehlt das, nennt die App es ungeprüft.
     passt(name)       ist es dieses Modell? Der erste Treiber, der zustimmt, gewinnt.
     hoert, sendet     Merkmale zum Zuhören und zum Senden
     start             Befehle nach dem Verbinden
     wieder            Befehle nach einer Unterbrechung, falls andere als start
     pause             so viele Millisekunden braucht das Brett nach jedem Befehl
     lesen(bytes, merk)  Meldung des Bretts → { stellung } | { taste } | { akku, laedt } | null oder eine Liste davon.
                       merk gehört dem Treiber, solange die Verbindung steht. roh ist die Zeile für das Protokoll.
     licht(felder)     Befehl, der genau diese Felder leuchten lässt, leere Liste schaltet aus */
const bgFeld = i => 'abcdefgh'[i % 8] + (8 - (i >> 3));
const bgFen = s =>
  s
    .match(/.{8}/g)
    .map(r => r.replace(/\.+/g, x => x.length))
    .join('/');
const BG_START = 'rnbqkbnrpppppppp' + '.'.repeat(32) + 'PPPPPPPPRNBQKBNR',
  BG_VOLL = BG_START.replace(/[^.]/g, '?');

/* Chessnut: github.com/chessnutech/Chessnut_eBoards und chess_move_api. Zwei Felder je Byte, h8 zuerst, unteres Halbbyte zuerst. */
const cnUuid = n => `1b7e${n}-2877-41c3-b46e-cf057c562023`,
  CN_FIGUR = '.qkbpnRPrBNQK';
function cnLesen(b) {
  if (b[0] === 0x01 && b.length >= 34) {
    let s = '';
    for (let i = 0; i < 64; i++) {
      const k = (i & ~7) + 7 - (i % 8);
      s += CN_FIGUR[(b[2 + (k >> 1)] >> (k % 2 ? 4 : 0)) & 15] || '?';
    }
    return { stellung: s };
  }
  if (b[0] === 0x2a && b.length > 2) return { akku: Math.min(100, b[2] & 127), laedt: !!(b[2] & 128) };
  if (b[0] === 0x41 && b[2] === 0x0c && b.length > 4) return { akku: Math.min(100, b[4]), laedt: !!b[3] };
  if (b[0] === 0x0f) return { taste: b[2] };
  return null;
}
// Nummer eines Felds beim Hersteller: h8 = 0, g8 = 1 … a1 = 63
const cnNr = f => (8 - +f[1]) * 8 + 7 - 'abcdefgh'.indexOf(f[0]);
const CN = {
  marke: 'Chessnut',
  weg: 'ble',
  // Der Browser unterscheidet Groß und klein. Die Kennung 0x4450 „CS“ nutzt auch die App des Herstellers (ChessnutNext).
  namen: ['Chessnut', 'chessnut', 'CHESSNUT', 'Chess Air', 'chess air', 'CHESS AIR', 'Smart Chess', 'smart chess'],
  hersteller: { companyIdentifier: 0x4450, dataPrefix: new Uint8Array([0x43, 0x53]) },
  dienst: [cnUuid(8261), cnUuid(8271)],
  hoert: [
    [cnUuid(8261), cnUuid(8262)],
    [cnUuid(8271), cnUuid(8273)],
  ],
  sendet: [cnUuid(8271), cnUuid(8272)],
  lesen: cnLesen,
};
const CN_KLEIN = {
  start: [
    [0x21, 1, 0],
    [0x29, 1, 0],
  ],
  licht: felder => {
    const b = [0x0a, 8, ...Array(8).fill(0)];
    for (const f of felder) b[2 + (cnNr(f) >> 3)] |= 1 << (cnNr(f) % 8);
    return b;
  },
};
// Weitere Marken stehen in 71a-brettmarken.js.
const BG_TREIBER = [
  {
    ...CN,
    id: 'chessnut-move',
    marke: 'Chessnut Move',
    passt: n => /chessnut\s*move/i.test(n),
    start: [
      [0x21, 1, 0],
      [0x41, 1, 0x0c],
    ],
    licht: felder => {
      const b = [0x43, 32, ...Array(32).fill(0)];
      for (const f of felder) b[2 + (cnNr(f) >> 1)] |= 2 << (cnNr(f) % 2 ? 4 : 0);
      return b;
    },
  },
  {
    // Sprechen laut Hersteller wie das Go. Ausprobiert ist nur das Go.
    ...CN,
    ...CN_KLEIN,
    id: 'chessnut-air',
    modelle: 'Air, Air+, Pro',
    passt: n => /chessnut\s*(air|pro)|chess air|smart chess/i.test(n),
  },
  {
    ...CN,
    ...CN_KLEIN,
    id: 'chessnut',
    marke: 'Chessnut Go',
    geprueft: true,
    passt: n => /chessnut/i.test(n),
  },
];

/* ---------- Das verbundene Brett ---------- */
const BG = {
  zustand: 'aus', // aus | sucht | an | weg
  name: '',
  stellung: '',
  akku: null,
  laedt: false,
  protokoll: [],
  hoerer: new Set(),
  // fn(art, wert) mit art 'zustand' | 'stellung' | 'akku' | 'taste'. Gibt die Abmeldung zurück.
  hoeren(fn) {
    BG.hoerer.add(fn);
    return () => BG.hoerer.delete(fn);
  },
  licht: (...felder) => (BG.treiber && BG.senden ? BG.senden(BG.treiber.licht(felder)) : Promise.resolve()),
  trennen() {
    BG.zuletzt = null;
    BG.wecken?.();
    if (BG.ende) BG.ende('aus');
    else if (BG.zustand === 'weg') bgZustand('aus');
  },
  // Nach einer Unterbrechung läuft noch ein Versuch, das Brett wieder zu erreichen.
  versucht: () => BG.zustand !== 'an' && !!BG.zuletzt,
};
function bgSagen(art, wert) {
  for (const fn of [...BG.hoerer])
    try {
      fn(art, wert);
    } catch (e) {
      stErr(e);
    }
}
function bgNotiz(richtung, b) {
  const x = typeof b === 'string' ? b : [...b].map(v => v.toString(16).padStart(2, '0')).join(' ');
  BG.protokoll.push(new Date().toISOString().slice(11, 23) + ' ' + richtung + ' ' + x);
  if (BG.protokoll.length > 120) BG.protokoll.splice(0, 40);
}
function bgZustand(z) {
  BG.zustand = z;
  bgNotiz('·', z);
  bgSagen('zustand', z);
}
function bgMeldung(bytes) {
  const r = BG.treiber.lesen(bytes, BG.merk);
  for (const m of Array.isArray(r) ? r : [r]) bgSatz(m, m?.roh || bytes);
}
function bgSatz(m, b) {
  if (m?.stellung) {
    // Das Brett wiederholt sich zehnmal in der Sekunde. Weiter geht nur, was sich geändert hat.
    if (m.stellung === BG.stellung) return;
    const vorher = BG.stellung;
    BG.stellung = m.stellung;
    bgNotiz('<', b);
    return bgSagen('stellung', { neu: m.stellung, vorher });
  }
  bgNotiz('<', b);
  if (m?.akku != null) {
    BG.akku = m.akku;
    BG.laedt = m.laedt;
    bgSagen('akku', m.akku);
  } else if (m?.taste != null) bgSagen('taste', m.taste);
}
// Opera am Android bietet die Funktion an, lehnt sie aber erst beim Tippen ab (Protokoll von René, 26.12.2026). BG.unfaehig merkt sich das.
const bgKann = () => !BG.unfaehig && !!navigator.bluetooth?.requestDevice;
// Was der Browser zur Auswahl stellt: Bretter nach Name oder Herstellerkennung, auf Wunsch alles in der Nähe.
async function bgAuswahl(ble, alle) {
  const optionalServices = [...new Set(ble.flatMap(t => t.dienst))],
    namen = [...new Set(ble.flatMap(t => t.namen))].map(namePrefix => ({ namePrefix })),
    dienste = ble.flatMap(t => t.funkt || []).map(s => ({ services: [s] })),
    kennung = [...new Set(ble.map(t => t.hersteller).filter(Boolean))].map(h => ({ manufacturerData: [h] }));
  if (alle) return navigator.bluetooth.requestDevice({ acceptAllDevices: true, optionalServices });
  try {
    return await navigator.bluetooth.requestDevice({ filters: [...namen, ...dienste, ...kennung], optionalServices });
  } catch (e) {
    // Ein Browser vor 2021 kennt die Herstellerkennung nicht. Dann bleibt der Name.
    if (e.name !== 'TypeError') throw e;
    return navigator.bluetooth.requestDevice({ filters: [...namen, ...dienste], optionalServices });
  }
}
const BG_BLITZ = 900;
// Muss direkt aus einem Tipp kommen, sonst zeigt der Browser keine Auswahl. Wirft mit e.bg = Textschlüssel.
// wahl: angetippte Marke, zählt für ein Brett ohne bekannten Namen. alle: ohne Filter suchen.
async function bgVerbinden(wahl = 'chessnut', alle = false) {
  if (BG.zustand === 'sucht' || BG.wahl) return;
  BG.trennen();
  let d;
  const ble = BG_TREIBER.filter(t => t.weg === 'ble');
  bgNotiz('·', 'Suche: ' + (alle ? 'alle Geräte' : 'Name oder Kennung') + ' · ' + navigator.userAgent);
  // Solange das Fenster des Browsers offen ist, bleibt die Seite unberührt. Neuzeichnen oder ein neuer Fokus schließt es in manchen Browsern.
  const auf = performance.now();
  BG.wahl = true;
  try {
    d = await bgAuswahl(ble, alle);
  } catch (e) {
    const ms = Math.round(performance.now() - auf);
    bgNotiz('·', 'Auswahl zu nach ' + ms + ' ms');
    bgNotiz('!', e.name + ': ' + e.message);
    if (/not supported/i.test(e.message)) BG.unfaehig = true;
    // So schnell bricht niemand ab: Der Browser hat das Fenster selbst geschlossen, meist fehlt ihm eine Berechtigung.
    const bg = BG.unfaehig
      ? 'bg.nobt'
      : e.name !== 'NotFoundError'
        ? 'bg.fail'
        : ms < BG_BLITZ
          ? 'bg.flash'
          : 'bg.none';
    bgZustand('aus');
    throw Object.assign(e, { bg });
  } finally {
    BG.wahl = false;
  }
  const name = String(d.name || '').trim();
  bgNotiz('·', 'Gerät: ' + (name || 'ohne Namen'));
  // Ohne bekannten Namen gilt die angetippte Marke. Ob es wirklich so ein Brett ist, zeigen gleich seine Dienste.
  const t = ble.find(x => x.passt(name)) || ble.find(x => x.id === wahl) || ble[ble.length - 1];
  BG.name = name || t.marke;
  await bgAnschliessen(d, t);
  BG.zuletzt = { d, t };
}
// Verbindet ein schon ausgesuchtes Brett. Das geht auch ohne Tipp, also nach einer Unterbrechung von selbst (bgWieder).
async function bgAnschliessen(d, t) {
  let fertig = false;
  const ende = z => {
    if (fertig) return;
    fertig = true;
    d.removeEventListener('gattserverdisconnected', fort);
    BG.senden = BG.ende = BG.treiber = null;
    BG.stellung = '';
    BG.akku = null;
    try {
      d.gatt.disconnect();
    } catch (e) {
      stErr(e);
    }
    // Von Hand getrennt bleibt getrennt.
    if (z === 'aus') BG.zuletzt = null;
    bgZustand(z);
    if (z === 'weg') bgWieder();
  };
  const fort = () => ende('weg');
  bgZustand('sucht');
  try {
    BG.treiber = t;
    BG.merk = {};
    BG.ende = ende;
    d.addEventListener('gattserverdisconnected', fort);
    const gatt = await d.gatt.connect(),
      merkmal = async ([dienst, m]) => (await gatt.getPrimaryService(dienst)).getCharacteristic(m);
    await gatt.getPrimaryService(t.hoert[0][0]).catch(e => {
      throw e.name === 'NotFoundError'
        ? Object.assign(new Error('Unbekanntes Brett: ' + BG.name), { bg: 'bg.foreign' })
        : e;
    });
    for (const x of t.hoert) {
      const c = await merkmal(x);
      c.addEventListener('characteristicvaluechanged', e => {
        const v = e.target.value;
        if (!fertig) bgMeldung(new Uint8Array(v.buffer, v.byteOffset, v.byteLength));
      });
      await c.startNotifications();
    }
    const aus = await merkmal(t.sendet);
    // Bluetooth verträgt nur einen Auftrag zur Zeit, deshalb eine Schlange.
    let schlange = Promise.resolve();
    BG.senden = b =>
      (schlange = schlange
        .catch(() => {})
        .then(() => {
          if (fertig) return;
          bgNotiz('>', b);
          return aus.writeValueWithResponse(new Uint8Array(b));
        })
        .then(() => t.pause && new Promise(r => setTimeout(r, t.pause))));
    for (const b of (BG.laeuft && t.wieder) || t.start) await BG.senden(b);
    // Während des Verbindens kann das Brett schon wieder ausgegangen sein.
    if (fertig) throw new Error('Verbindung verloren');
    bgZustand('an');
  } catch (e) {
    bgNotiz('!', e.name + ': ' + e.message);
    // Beim neuen Versuch nach einer Unterbrechung bleibt das Brett gemerkt.
    ende(BG.laeuft ? 'weg' : 'aus');
    throw e.bg ? e : Object.assign(e, { bg: 'bg.fail' });
  }
}
/* Nach einer Unterbrechung verbindet sich das Brett von selbst neu: gleich, dann in wachsenden Abständen. Ist das Display aus, schläft
   die Seite. Sobald sie wieder zu sehen ist, geht es sofort weiter (Fehlermeldung von René, 26.12.2026). */
BG.pausen = [400, 1500, 4000, 8000, 15000, 30000];
async function bgWieder() {
  const wen = BG.zuletzt;
  if (!wen || BG.laeuft) return;
  BG.laeuft = true;
  try {
    for (const ms of BG.pausen) {
      await new Promise(r => {
        BG.wecken = r;
        setTimeout(r, ms);
      });
      if (BG.zuletzt !== wen) return;
      if (document.hidden) {
        await new Promise(r => (BG.wecken = r));
        if (BG.zuletzt !== wen) return;
      }
      bgNotiz('·', 'neuer Versuch');
      try {
        return await bgAnschliessen(wen.d, wen.t);
      } catch (e) {
        if (BG.zuletzt !== wen) return;
      }
    }
    BG.zuletzt = null;
    bgZustand('weg');
  } finally {
    BG.laeuft = false;
  }
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) return;
  BG.wecken?.();
  if (BG.zustand === 'weg') bgWieder();
});
/* ---------- Bluetooth-Knopf rechts neben „Spielen“ (Wunsch von René, 26.12.2026) ----------
   Ohne Brett verbindet er sofort, mit Brett zeigt er dessen Seite. Kann der Browser kein Bluetooth, fehlt er. */
const bgWort = () =>
  BG.zustand === 'an' ? T('bg.ok', { n: BG.name }) : T(BG.zustand === 'sucht' ? 'bg.wait' : 'bg.on');
// menue: öffnet immer die Seite des Bretts mit der Auswahl, statt sofort zu verbinden (Kreis unter dem Brett).
const bgKnopf = (cls = '', art = '') =>
  bgKann()
    ? `<button type="button" class="btn bgBtn ${cls}${BG.zustand === 'an' ? ' on' : ''}" data-bgan="${art}" aria-label="${esc(bgWort())}" title="${esc(bgWort())}">${icon('bluetooth')}<span class="bgOk" aria-hidden="true">${icon('check')}</span></button>`
    : '';
BG.hoeren(art => {
  if (art !== 'zustand') return;
  document.querySelectorAll('[data-bgan]').forEach(b => {
    b.classList.toggle('on', BG.zustand === 'an');
    b.setAttribute('aria-busy', String(BG.zustand === 'sucht'));
    b.ariaLabel = b.title = bgWort();
  });
  if ($('spside')) spSide();
});
document.addEventListener('click', e => {
  const b = e.target.closest?.('[data-bgan]');
  if (!b) return;
  if (BG.zustand === 'an' || b.dataset.bgan) return bgPage();
  if (BG.zustand === 'sucht') return;
  bgVerbinden()
    .then(() => hjToast(T('bg.ok', { n: BG.name }), '', true))
    .catch(x => {
      if (x.bg === 'bg.fail') stErr(x);
      // Wer die Auswahl selbst schließt, braucht keine Erklärung. Sonst hilft die Seite weiter.
      if (x.bg !== 'bg.none') bgPage(x.bg === 'bg.nobt' ? '' : T(x.bg));
      if (BG.unfaehig) krPaint();
    });
});

/* ---------- Seite „Elektronisches Brett“ ---------- */
// Nach dem Verbinden über die Kachel: oben auf „Spielen“, wo die Gegner stehen
function bgGegner() {
  goTab('spielen');
  window.scrollTo(0, 0);
  hjToast(T('bg.choose', { n: BG.name }), '', true);
}
// danach: wohin es nach dem Verbinden geht. Ohne Angabe zurück zur Seite darunter, etwa zur Karte des Gegners.
function bgPage(note = '', danach = () => hjToast(T('bg.ok', { n: BG.name }), '', true)) {
  const w = hjPage('bgw', esc(T('bg.t')), '<div id="bgBody"></div>', () => ab()),
    el = w.querySelector('#bgBody');
  let letzte = [],
    leuchtet = 0,
    marke = 'chessnut';
  const lage = () => {
    const s = BG.stellung,
      n = s.replace(/\./g, '').length;
    return s === BG_START || s === BG_VOLL ? T('bg.start') : T('bg.count', { n });
  };
  const live = () => {
    if (!BG.stellung) return;
    $('bgBrett').innerHTML = miniBoard(
      bgFen(BG.stellung === BG_VOLL ? BG_START : BG.stellung.replace(/\?/g, 'P')),
      false,
      leuchtet ? 'e2e4' : '',
    );
    $('bgLage').textContent = lage();
    $('bgLetzte').textContent = letzte.length ? T('bg.last', { f: letzte.join(', ') }) : '';
  };
  const akku = () => {
    $('bgAkku').textContent =
      BG.akku == null ? '' : T('bg.akku', { n: BG.akku }) + (BG.laedt ? ' · ' + T('bg.laedt') : '');
  };
  const paint = () => {
    const f = el.contains(document.activeElement) ? document.activeElement.id : '',
      an = BG.zustand === 'an',
      // Ohne laufende Partie zeigt das Brett nur seine Stellung. Das soll hier stehen, sonst wartet man vergeblich.
      los = an && !ebSpiel();
    el.innerHTML = an
      ? `<p class="bgName"><b>${esc(T('bg.ok', { n: BG.name }))}</b><small id="bgAkku"></small></p><div id="bgBrett" aria-hidden="true"></div><p id="bgLage" role="status"></p><p class="hint" id="bgLetzte"></p>${BG.treiber.geprueft ? '' : `<p class="hint" id="bgNeu">${esc(T('bg.newkind'))}</p>`}${los ? `<p id="bgLos">${esc(T('bs.los'))}</p>` : ''}<div class="bgBtns">${los ? `<button type="button" class="btn pri" id="bgSpielen">${esc(T('tab.play'))}</button>` : ''}<button type="button" class="btn" id="bgLicht">${esc(T('bg.leds'))}</button><button type="button" class="btn" id="bgAus">${esc(T('bg.off'))}</button></div>`
      : `<p>${esc(T('bg.intro'))}</p>${
          bgKann()
            ? `<h3 id="bgWahl">${esc(T('bg.pick'))}</h3><div class="tbox" role="group" aria-labelledby="bgWahl">${[
                ...BG_TREIBER,
              ]
                .reverse()
                .map(
                  t =>
                    `<button type="button" class="trow sprow" id="bg-${t.id}" data-bgt${BG.zustand === 'sucht' ? ' disabled' : ''}><span class="tgh"><b>${esc(t.marke)}</b><small>${esc([t.modelle, T(t.geprueft ? 'bg.tested' : 'bg.untested')].filter(Boolean).join(' · '))}</small></span>${icon('bluetooth')}</button>`,
                )
                .join(
                  '',
                )}</div><p class="hint">${esc(T(BG.zustand === 'sucht' ? 'bg.wait' : 'bg.how'))}</p><p class="hint" id="bgHeisst">${esc(T('bg.meaning'))}</p><button type="button" class="btn" id="bgAlle" data-bgt="alle"${BG.zustand === 'sucht' ? ' disabled' : ''}>${esc(T('bg.all'))}</button>`
            : `<p>${esc(T('bg.nobt'))}</p>`
        }`;
    el.insertAdjacentHTML(
      'beforeend',
      `<p id="bgNote" role="status">${esc(note)}</p>${!an && [T('bg.none'), T('bg.foreign'), T('bg.fail')].includes(note) ? `<p class="hint" id="bgLeer">${esc(T('bg.empty'))}</p>` : ''}${BG.protokoll.length ? `<button type="button" class="btn" id="bgKopie">${esc(T('bg.copy'))}</button>` : ''}`,
    );
    if (an) {
      live();
      akku();
      if (los)
        $('bgSpielen').onclick = () => {
          w.__close();
          bgGegner();
        };
      $('bgLicht').onclick = () => {
        clearTimeout(leuchtet);
        leuchtet = setTimeout(() => {
          leuchtet = 0;
          BG.licht().catch(stErr);
          sag('');
          live();
        }, 6000);
        sag(T('bg.ledsay'));
        live();
        BG.licht('e2', 'e4').catch(e => {
          stErr(e);
          sag(T('bg.fail'));
        });
      };
      $('bgAus').onclick = () => {
        note = '';
        BG.trennen();
        el.querySelector('[data-bgt]')?.focus({ preventScroll: true });
      };
    } else
      el.querySelectorAll('[data-bgt]').forEach(
        b =>
          (b.onclick = () => {
            note = '';
            const alle = b.dataset.bgt === 'alle';
            if (!alle) marke = b.id.slice(3);
            bgVerbinden(marke, alle)
              .then(() => {
                if (!w.isConnected || w.classList.contains('hide')) return;
                w.__close();
                danach();
              })
              .catch(e => {
                if (e.bg === 'bg.fail') stErr(e);
                // Kann der Browser es gar nicht, sagt das schon die Seite selbst.
                note = e.bg === 'bg.nobt' ? '' : T(e.bg);
                if (el.isConnected) paint();
                $(b.id)?.focus({ preventScroll: true });
              });
          }),
      );
    if ($('bgKopie'))
      $('bgKopie').onclick = async () => {
        try {
          await navigator.clipboard.writeText(BG.protokoll.join('\n'));
          sag(T('bg.copied'));
        } catch (e) {
          stErr(e);
          sag(T('bg.nocopy'));
        }
      };
    if (f) ($(f) || $('bgLicht') || el.querySelector('[data-bgt]'))?.focus({ preventScroll: true });
  };
  const sag = t => {
    note = t;
    if ($('bgNote')) $('bgNote').textContent = t;
  };
  const weg = BG.hoeren((art, x) => {
    if (art === 'zustand') {
      if (x !== 'an') {
        clearTimeout(leuchtet);
        leuchtet = 0;
        letzte = [];
      }
      if (x === 'weg') note = T(BG.versucht() ? 'bg.again' : 'bg.gone');
      paint();
    } else if (BG.zustand !== 'an') return;
    else if (art === 'stellung') {
      if (x.vorher) letzte = [...x.neu].flatMap((p, i) => (p !== x.vorher[i] ? [bgFeld(i)] : []));
      if (letzte.length > 4) letzte = [];
      live();
    } else if (art === 'akku') akku();
  });
  // Die Seite geht, die Verbindung bleibt. Nur das Testlicht geht aus.
  const ab = () => {
    weg();
    if (leuchtet) {
      clearTimeout(leuchtet);
      BG.licht().catch(stErr);
    }
    // In einer Partie leuchtet danach wieder, was dort zu tun ist (71c-brettspiel.js).
    setTimeout(ebPruefen);
  };
  paint();
}
