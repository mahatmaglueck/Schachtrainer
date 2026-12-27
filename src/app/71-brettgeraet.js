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
    // Danach kann ein anderes Brett kommen. Ohne Namen fragt bgErkennen dann wieder.
    ls.set('ot-brett', '');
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
// alle: ohne Filter suchen.
async function bgVerbinden(alle = false) {
  const wer = ls.get('ot-brett', '');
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
  let t = ble.find(x => x.passt(name)),
    gatt;
  if (!t) [t, gatt] = await bgErkennen(d, ble, wer);
  BG.name = name || t.marke;
  await bgAnschliessen(d, t, gatt);
  BG.zuletzt = { d, t };
  ls.set('ot-brett', t.id);
}
/* Manche Bretter senden ihren Namen nicht mit. Dann sagen ihre Dienste, von wem sie sind. Haben zwei Arten denselben Dienst, aber
   andere Lichter (Chessnut Move und die übrigen), hilft nur eine Frage. Die Antwort gilt, bis man das Brett von Hand trennt. */
async function bgErkennen(d, ble, wer) {
  bgZustand('sucht');
  try {
    const gatt = await d.gatt.connect(),
      da = [];
    for (const t of [...ble].reverse())
      try {
        await gatt.getPrimaryService(t.hoert[0][0]);
        da.push(t);
      } catch (e) {
        if (e.name !== 'NotFoundError') throw e;
      }
    if (!da.length) throw Object.assign(new Error('Unbekanntes Brett: ' + d.name), { bg: 'bg.foreign' });
    const andere = da.find(t => t.licht !== da[0].licht),
      gemerkt = da.find(t => t.id === wer),
      art = t =>
        da
          .filter(x => x.licht === t.licht)
          .map(x => x.modelle || x.marke)
          .join(', ');
    if (!andere || gemerkt) return [gemerkt || da[0], gatt];
    return [(await askBox(T('bg.pick'), { yes: art(andere), no: art(da[0]) })) ? andere : da[0], gatt];
  } catch (e) {
    bgNotiz('!', e.name + ': ' + e.message);
    d.gatt.disconnect();
    bgZustand('aus');
    throw e.bg ? e : Object.assign(e, { bg: 'bg.fail' });
  }
}
// Verbindet ein schon ausgesuchtes Brett. Das geht auch ohne Tipp, also nach einer Unterbrechung von selbst (bgWieder).
async function bgAnschliessen(d, t, da) {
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
    const gatt = da || (await d.gatt.connect()),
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
/* ---------- Der Bluetooth-Kreis ist alles, was es zum Brett gibt (René, 27.12.2026) ----------
   Eine eigene Seite hat das Brett nicht mehr. Ohne Brett verbindet der Kreis sofort, mit Brett klappt er daneben auf: Lichter testen,
   Protokoll kopieren, trennen. Nur wenn etwas nicht klappt, erklärt ein Fenster, was hilft. Kann der Browser kein Bluetooth, fehlt er. */
const bgWort = () =>
    BG.zustand === 'an' ? T('bg.ok', { n: BG.name }) : T(BG.zustand === 'sucht' ? 'bg.wait' : 'bg.on'),
  bgOffen = () => !!BG.auf && BG.zustand === 'an',
  bgAkku = () => (BG.akku == null ? '' : T('bg.akku', { n: BG.akku }) + (BG.laedt ? ' · ' + T('bg.laedt') : '')),
  bgTaten = () =>
    bgOffen()
      ? [
          ['licht', 'sun', 'bg.leds'],
          ['kopie', 'file', 'bg.copy'],
          ['aus', 'x', 'bg.off'],
        ]
          .map(
            ([k, ic, t]) =>
              `<button type="button" class="btn kr" data-bgtat="${k}" aria-label="${esc(T(t))}" title="${esc(T(t))}">${icon(ic)}</button>`,
          )
          .join('')
      : '',
  bgKnopf = () =>
    bgKann()
      ? `<button type="button" class="btn bgBtn kr${BG.zustand === 'an' ? ' on' : ''}" data-bgan aria-expanded="${bgOffen()}" aria-label="${esc(bgWort())}" title="${esc(bgWort())}">${icon('bluetooth')}<span class="bgOk" aria-hidden="true">${icon('check')}</span></button>${bgTaten()}`
      : '';
// Alle Reihen, die gerade da sind, zeigen denselben Stand.
function bgReihen() {
  const f = document.activeElement?.dataset?.bgtat;
  document.querySelectorAll('[data-bgan]').forEach(b => {
    const dabei = f && b.parentElement.contains(document.activeElement);
    b.classList.toggle('on', BG.zustand === 'an');
    b.setAttribute('aria-busy', String(BG.zustand === 'sucht'));
    b.setAttribute('aria-expanded', String(bgOffen()));
    b.ariaLabel = b.title = bgWort();
    b.parentElement.querySelectorAll('[data-bgtat]').forEach(x => x.remove());
    b.insertAdjacentHTML('afterend', bgTaten());
    if (dabei) (b.parentElement.querySelector(`[data-bgtat="${f}"]`) || b).focus({ preventScroll: true });
  });
}
BG.hoeren(art => {
  if (art !== 'zustand') return;
  if (BG.zustand !== 'an') BG.auf = false;
  bgReihen();
  if ($('spside')) spSide();
});
document.addEventListener('click', e => {
  const tat = e.target.closest?.('[data-bgtat]')?.dataset.bgtat;
  if (tat) return { licht: bgLeuchten, kopie: bgKopie, aus: BG.trennen }[tat]();
  if (!e.target.closest?.('[data-bgan]')) return;
  if (BG.zustand !== 'an') return bgStart();
  BG.auf = !BG.auf;
  bgReihen();
  if (BG.auf) hjToast([bgWort(), bgAkku()].filter(Boolean).join(' · '), '', true);
});
// danach: was nach dem Verbinden geschieht. Ohne Angabe bleibt man, wo man ist.
async function bgStart(danach = () => hjToast(T('bg.ok', { n: BG.name }), '', true)) {
  if (BG.zustand === 'sucht' || BG.wahl) return;
  if (!bgKann()) return bgHilfe('bg.nobt');
  const alle = !!BG.alle;
  try {
    await bgVerbinden(alle);
    BG.alle = false;
    danach();
    if (!BG.treiber?.geprueft) hjToast(T('bg.newkind'), '', true);
  } catch (e) {
    if (e.bg === 'bg.fail') stErr(e);
    if (BG.unfaehig) krPaint();
    if (e.bg !== 'bg.none') return bgHilfe(e.bg);
    // Zugemacht oder nicht gefunden, das sagt der Browser nicht. Der nächste Tipp zeigt alle Geräte, erst danach kommt die Erklärung.
    if (alle) return bgHilfe('bg.how', 'bg.empty');
    BG.alle = true;
    hjToast(T('bg.none') + ' ' + T('bg.all'), '', true);
  }
}
function bgHilfe(...k) {
  askBox(T('bg.on'), {
    text: k.map(x => T(x)).join(' '),
    no: T('tour.back'),
    yes: !!BG.protokoll.length && T('bg.copy'),
    done: bgKopie,
  });
}
async function bgKopie() {
  try {
    await navigator.clipboard.writeText(BG.protokoll.join('\n'));
    hjToast(T('bg.copied'), '', true);
  } catch (e) {
    stErr(e);
    hjToast(T('bg.nocopy'), '', true);
  }
}
// Nach sechs Sekunden leuchtet in einer Partie wieder, was dort zu tun ist (71c-brettspiel.js).
function bgLeuchten() {
  clearTimeout(BG.leuchtet);
  BG.leuchtet = setTimeout(() => {
    BG.licht().catch(stErr);
    ebPruefen();
  }, 6000);
  BG.licht('e2', 'e4').then(
    () => hjToast(T('bg.ledsay'), '', true),
    e => {
      stErr(e);
      hjToast(T('bg.fail'), '', true);
    },
  );
}
// Nach dem Verbinden über die Kachel: oben auf „Spielen“, wo die Gegner stehen
function bgGegner() {
  goTab('spielen');
  window.scrollTo(0, 0);
  hjToast(T('bg.choose', { n: BG.name }), '', true);
}
