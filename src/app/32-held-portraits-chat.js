/* ---------- Porträts und Freischaltung über die Reise ---------- */
const HJ_PORT = ['held', 'gustav', 'erna', 'theo', 'fridolin', 'irina', 'lotte', 'ben', 'mira', 'kai', 'vera', 'turm'];
const HJ_GATE = {
  erna: 'dorf2',
  ben: 'dorf4',
  theo: 'bru2',
  mira: 'bru2',
  kai: 'fes2',
  fridolin: 'gew2',
  vera: 'hoe2',
  irina: 'weg2',
  turm: 'weg2',
};
function hjGateOn() {
  return ls.get('ot-hjlock', '1') != '0';
}
function hjLocked(id) {
  try {
    if (!hjGateOn()) return false;
    const k = HJ_GATE[id];
    return !!k && !HJ.s.done[k];
  } catch (e) {
    return false;
  }
}
function hjLockTx(id) {
  try {
    const s = hjStep(HJ_GATE[id]),
      c = HCH.find(x => x.id == s.ch),
      i = HCH.indexOf(c) + 1,
      last = c.steps[c.steps.length - 1] === s,
      nm = `${HJT('chapter')} ${i} · ${HL(c, 't')}`;
    return HJT('lockedby', { w: last ? HJT('after', { c: nm }) : nm });
  } catch (e) {
    return HJT('lockedby', { w: HJT('later') });
  }
}
/* Porträt nur zeigen, wenn es geladen werden kann – sonst bleibt das Emoji */
/* Porträts liegen der App bei: ein Bild prüfen statt alle beim Start zu laden – die Bilder selbst lädt der Browser erst, wenn sie zu sehen sind */
{
  const i = new Image();
  i.onload = () => HJ_PORT.forEach(id => document.documentElement.classList.add('av-' + id));
  i.src = HJ_IMG + 'p-held.jpg';
}
// Weltmeister haben kein eigenes Porträt. Ihr Gesicht ist ein Ausschnitt aus ihrem Bild (reise.css).
const hjWcPic = id => (/^wc:/.test(id) && BILD_WM.includes(id.slice(3)) ? hjKlein('wm-' + id.slice(3)) : '');
function hjAvEl(el, id) {
  const p = id == 'schatten' ? 'held' : id,
    wc = hjWcPic(id);
  if (el && wc) {
    el.dataset.av = id;
    el.style.backgroundImage = `url(${wc})`;
    el.style.filter = '';
    return;
  }
  if (el && HJ_PORT.includes(p)) {
    el.dataset.av = p;
    el.style.backgroundImage = `url(${hjPic('p-' + p)})`;
    el.style.filter = id == 'schatten' ? 'grayscale(1) brightness(.4) contrast(1.2)' : '';
  } else if (el) {
    delete el.dataset.av;
    el.style.backgroundImage = '';
    el.style.filter = '';
  }
}
/* Mentor der aktuellen Szene berät auch im Training und im Duell */
function hjUseMentor(s) {
  // Die Kapitelstimme bleibt Teil der Geschichte. Keine Änderung der Trainerwahl.
  if (s?.m) {
    coMenu();
    coUi();
  }
}
function hjAv(id) {
  const p = id == 'schatten' ? 'held' : id,
    cp = ` data-cp="${esc(String(id))}"`;
  const wc = hjWcPic(id);
  if (wc) return cp + ` data-av="${esc(id)}" data-ui="background-image" style="--ui-background-image:url(${wc})"`;
  if (!HJ_PORT.includes(p)) return cp;
  return cp + ` data-av="${p}" data-ui="background-image" style="--ui-background-image:url(${hjPic('p-' + p)})"`;
}
{
  const st = document.createElement('style');
  st.textContent = HJ_PORT.map(
    id =>
      `html:not(.av-${id}) [data-av="${id}"]{background-image:none!important;color:inherit!important;font-size:revert!important}`,
  ).join('');
  document.head.appendChild(st);
}
{
  const c = $('zhjlock');
  if (c) {
    c.checked = hjGateOn();
    c.onchange = () => {
      ls.set('ot-hjlock', c.checked ? '1' : '0');
      try {
        renderChars();
        coMenu();
        coUi();
      } catch (e) {
        stErr(e);
      }
    };
  }
}
[
  ['lotte', 'Eine Runde am Fenstertisch? Ich bin heute unschlagbar!'],
  ['ben', 'Willkommen an der Gambit-Brücke. Hier wird angegriffen!'],
  ['mira', 'Meine Festung ist noch nie gefallen. Versuch es ruhig.'],
  ['kai', 'Zehn Minuten. Wer zuerst blinzelt, verliert.'],
  ['vera', 'Der lange Weg belohnt die Geduldigen.'],
  ['turm', 'Du musst nicht gewinnen. Zeig mir nur, was du gelernt hast.'],
].forEach(([k, t]) => {
  try {
    const o = SAY_CHAR[k];
    if (o && HJ_DE()) {
      (o.start = o.start || []).unshift(t);
    }
  } catch (e) {
    stErr(e);
  }
});

/* ---------- Fortschritt geräteübergreifend: Eröffnungs-Wiederholung und Endspiele ---------- */
const stPushT = {};
/* Lernkarten: srv nennt den Serverstand, auf dem dieses Gerät aufbaut. Hat ein anderes inzwischen gespeichert, schickt der Server beide Stände zusammengeführt zurück. */
async function lpSend() {
  const key = lpStorageKey(),
    sent = ls.get(key, 'null'),
    r = await api('/api/state', { method: 'PUT', body: JSON.stringify({ k: 'lp', v: JSON.parse(sent) || {} }) });
  if (!r?.at || ls.get(key, 'null') === null) return;
  if (ls.get(key, 'null') === sent) ls.set(key, JSON.stringify({ ...(r.merged || JSON.parse(sent)), srv: r.at }));
  // Inzwischen weitergelernt: Ohne Zusammenführung passt der Stand, sonst holt es das nächste Speichern nach.
  else if (!r.merged) {
    const s = lpLoad();
    s.srv = r.at;
    ls.set(key, JSON.stringify(s));
  }
}
function lpPull(v) {
  if (v?.v !== 1 || !v.cards || !v.skills) return;
  const s = lpLoad(),
    take = () => ls.set(lpStorageKey(), JSON.stringify({ ...v, srv: v.at })),
    reset = (v.rst || 0) - (s.rst || 0);
  if (reset > 0 || !s.at) return take();
  if (v.at === s.at) {
    if (s.srv !== v.at) take();
    return;
  }
  // Hier liegt noch Ungesendetes: erst abschicken, der Server führt zusammen.
  if (reset < 0 || s.at > v.at || (s.srv && s.srv !== s.at)) return stPush('lp');
  take();
}
function stPush(k) {
  if (!window.__SERVER || typeof api != 'function') return;
  clearTimeout(stPushT[k]);
  stPushT[k] = setTimeout(() => stSend(k), 800);
}
async function stSend(k) {
  try {
    if (k === 'lp') await lpSend();
    else {
      // Erst dazunehmen, was ein anderes Gerät inzwischen gespeichert hat, dann schicken
      stJoin(k, (await api('/api/state'))?.[k]);
      const v = k === 'lm' ? lmGet() : egRes();
      await api('/api/state', { method: 'PUT', body: JSON.stringify({ k, v }) });
    }
    NR.st.delete(k);
  } catch (e) {
    if (nrNetz(e)) {
      NR.st.add(k);
      nrWarte();
    } else NR.st.delete(k);
    stErr(e);
  }
}
/* Eröffnungen (lm) und Endspiele (endg) vom Server in den eigenen Stand nehmen. true: Hier steht etwas, das der Server noch nicht hat. */
function stJoin(k, server) {
  const mine = k === 'lm' ? lmGet() : egRes(),
    theirs = server || {},
    merge = k === 'lm' ? ST_LEARNING.merge : ST_LEARNING.endgameMerge;
  let changed = false,
    ahead = false;
  for (const id of new Set([...Object.keys(mine), ...Object.keys(theirs)])) {
    const x = JSON.stringify(merge(mine[id], theirs[id]));
    if (x !== JSON.stringify(theirs[id])) ahead = true;
    if (x === JSON.stringify(mine[id])) continue;
    mine[id] = JSON.parse(x);
    changed = true;
  }
  if (changed) {
    ls.set('ot-' + k, JSON.stringify(mine));
    try {
      if (k === 'lm') olNextPaint();
      else if (view == 'endspiel') renderEnd();
    } catch (e) {
      stErr(e);
    }
  }
  return ahead;
}
async function stPull() {
  if (!window.__SERVER || typeof api != 'function') return;
  let j;
  try {
    j = await api('/api/state');
  } catch (e) {
    return;
  }
  if (!j) return;
  lpPull(j.lp);
  for (const k of ['lm', 'endg']) if (stJoin(k, j[k])) stPush(k);
}
setTimeout(stPull, 1500);

/* ---------- Geschichte im Spielchat: Gegner und Trainer beziehen sich auf die Reise ---------- */
const HJ_PLACE = GESCHICHTEN.orte;
const HJ_DS = GESCHICHTEN.sprueche;
const HJ_MS = {
  gustav: {
    p: [
      'Gut gemacht! Noch {left}, dann geht’s weiter mit der Geschichte.',
      'Good job! {left} to go, then the story continues.',
    ],
    d: [
      'Das war’s! Zurück in die Reise – die Geschichte geht weiter.',
      'That’s it! Back to the journey – the story continues.',
    ],
    w: ['Hab ich’s doch gehört! {opp} ist geschlagen.', 'I knew it by the sound! {opp} is beaten.'],
    l: [
      'Jeder Meister hat mal verloren. {opp} läuft dir nicht weg.',
      'Every master has lost. {opp} isn’t going anywhere.',
    ],
  },
  erna: {
    p: ['Schön, Kind! Noch {left} – dann ist {opp} dran.', 'Lovely, child! {left} to go – then it’s {opp}’s turn.'],
    d: ['Fertig, mein Schatz! Jetzt zeig {opp}, was du kannst.', 'Done, dear! Now show {opp} what you can do.'],
    w: [
      'Siehst du, Kind! {opp} hat gestaunt – {place} liegt hinter dir.',
      'You see, child! {opp} was amazed – {place} is behind you.',
    ],
    l: [
      'Nicht schlimm, Kind. {opp} wartet – versuch es gleich nochmal.',
      'Never mind, child. {opp} is waiting – try again.',
    ],
  },
  theo: {
    p: ['Sauber. Noch {left}, dann bist du bereit für {opp}.', 'Clean. {left} to go, then you’re ready for {opp}.'],
    d: ['Training erledigt. {opp} kann kommen.', 'Training done. Bring on {opp}.'],
    w: ['Genau so. {place} ist geschafft.', 'Exactly like that. {place} is done.'],
    l: [
      'Schau dir die Fehler an, dann nimmst du dir {opp} nochmal vor.',
      'Look at the mistakes, then take on {opp} again.',
    ],
  },
  fridolin: {
    p: ['Akzeptabel. Noch {left}. {opp} wartet nicht ewig.', 'Acceptable. {left} to go. {opp} won’t wait forever.'],
    d: ['Bemerkenswert. Sie dürfen nun zu {opp}.', 'Remarkable. You may now face {opp}.'],
    w: ['Nun. {opp} ist besiegt. Akzeptabel.', 'Well. {opp} is beaten. Acceptable.'],
    l: [
      'Bedauerlich. {opp} hat Ihre Schwäche gefunden. Analysieren Sie sie.',
      'Regrettable. {opp} found your weakness. Analyse it.',
    ],
  },
  irina: {
    p: ['Gut. Noch {left}.', 'Good. {left} to go.'],
    d: ['Genug. Zum Duell.', 'Enough. To the duel.'],
    w: ['Gut gespielt.', 'Well played.'],
    l: ['Noch einmal.', 'Again.'],
  },
};
const hjI = a => a[HJ_DE() ? 0 : 1];
function hjDuelCtx() {
  try {
    const d = HJ.s.duel;
    if (!d || view != 'spiel' || SP.c != d.bot) return null;
    return hjStep(d.k);
  } catch (e) {
    return null;
  }
}
function hjBossOf(s) {
  const c = HCH.find(x => x.id == s.ch),
    d = c && c.steps.find(x => x.task.type == 'duel'),
    b = d && CHARS.find(x => x.id == d.task.bot);
  return b ? b.n : '';
}
function hjFillM(t, s, left) {
  const c = HCH.find(x => x.id == s.ch);
  return t
    .replace(/\{left\}/g, left)
    .replace(/\{opp\}/g, hjBossOf(s))
    .replace(/\{place\}/g, hjI(HJ_PLACE[s.ch] || ['', '']))
    .replace(/^./, x => x.toUpperCase());
}
/* Gegnersprüche zu Spielbeginn und Spielende aus der Geschichte */
function hjSay(c, k, sub) {
  if (sub || !['start', 'win', 'lose'].includes(k)) return null;
  const s = hjDuelCtx();
  if (!s) return null;
  const d = HJ_DS[s.k];
  if (!d) return null;
  if (s.k === 'dorf4' && k === 'win') return [stT([d.win[0], d.win_en[0]])];
  const v = d[HJ_DE() ? k : k + '_en'] || d[k];
  return v ? v.map(t => t.replace(/\{n\}/g, hjName())) : null;
}
/* Trainer bei Spielbeginn und Spielende */
function hjCoachStart() {
  const s = hjDuelCtx();
  if (!s) return;
  const m = hjMentor(s.m);
  setTimeout(() => {
    try {
      // Ein zurückgenommener erster Zug ist kein neuer Beginn: Der Trainer redet dann schon.
      if (hjDuelCtx() === s && !game.history().length && !CO.stats.acc.length) {
        coSay(hjNm(HL(s.task, 'say')), '', [], { force: true });
        vlSay(s.k + '-say');
      }
    } catch (e) {
      stErr(e);
    }
  }, 600);
}
function hjCoachEnd() {
  const e = HJ.lastEnd;
  HJ.lastEnd = null;
  if (!e) return '';
  if (e.s.k === 'dorf4' && !e.won)
    return stT(['Das Tor ist offen. Komm gut über die Brücke!', 'The gate is open. Cross the bridge safely!']);
  const M = HJ_MS[e.s.m];
  if (!M) return '';
  return hjFillM(hjI(e.won ? M.w : M.l), e.s, 0);
}
/* Training aus der Geschichte: Fortschritt im Ton des Mentors */
function hjTrainSay(m) {
  try {
    const k = HJ.train;
    if (!k) return '';
    const s = hjStep(k);
    if (!s || s.task.type != 'count' || s.task.m != m) return '';
    const M = HJ_MS[s.m];
    if (!M) return '';
    if (HJ.s.done[k]) {
      HJ.train = null;
      return hjFillM(hjI(M.d), s, 0);
    }
    const left = s.task.n - (hjProg(s) || 0);
    return hjFillM(hjI(M.p), s, left);
  } catch (e) {
    return '';
  }
}
/* Für die KI-Fragen an den Trainer */
function hjAiCtx() {
  try {
    const s = hjDuelCtx() || (HJ.train && hjStep(HJ.train));
    if (!s) return '';
    const c = HCH.find(x => x.id == s.ch);
    return `\n--- Heldenreise ---\nDer Spieler ist auf der Heldenreise: Kapitel „${c.t}“, Szene „${s.t}“${hjBossOf(s) ? `, Gegner ${hjBossOf(s)}` : ''}. Ort: ${HJ_PLACE[s.ch][0]}. Du bist in dieser Geschichte sein Mentor. Beziehe dich in einem kurzen Halbsatz auf die Geschichte, bleib aber sachlich beim Schach.`;
  } catch (e) {
    return '';
  }
}
