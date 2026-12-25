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
function hjAvEl(el, id) {
  const p = id == 'schatten' ? 'held' : id;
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
  stPushT[k] = setTimeout(() => {
    if (k === 'lp') return lpSend().catch(stErr);
    let v = {};
    try {
      v = JSON.parse(ls.get(k == 'lm' ? 'ot-lm' : 'ot-endg', '{}')) || {};
    } catch (e) {
      stErr(e);
    }
    api('/api/state', { method: 'PUT', body: JSON.stringify({ k, v }) }).catch(() => {});
  }, 800);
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
  const lm = lmGet(),
    sl = j.lm || {};
  let chg = false,
    up = false;
  for (const k of new Set([...Object.keys(lm), ...Object.keys(sl)])) {
    const merged = ST_LEARNING.merge(lm[k], sl[k]);
    if (JSON.stringify(merged) !== JSON.stringify(lm[k])) {
      lm[k] = merged;
      chg = true;
    }
    if (JSON.stringify(merged) !== JSON.stringify(sl[k])) up = true;
  }
  if (chg) {
    ls.set('ot-lm', JSON.stringify(lm));
    try {
      renderRepList();
    } catch (e) {
      stErr(e);
    }
  }
  if (up) stPush('lm');
  const R = egRes(),
    sr = j.endg || {};
  let ch2 = false,
    up2 = false;
  for (const k of new Set([...Object.keys(R), ...Object.keys(sr)])) {
    const x = JSON.stringify(ST_LEARNING.endgameMerge(R[k], sr[k]));
    if (x !== JSON.stringify(R[k])) {
      R[k] = JSON.parse(x);
      ch2 = true;
    }
    if (x !== JSON.stringify(sr[k])) up2 = true;
  }
  if (ch2) {
    ls.set('ot-endg', JSON.stringify(R));
    try {
      if (view == 'endspiel') renderEnd();
    } catch (e) {
      stErr(e);
    }
  }
  if (up2) stPush('endg');
}
setTimeout(stPull, 1500);

/* ---------- Geschichte im Spielchat: Gegner und Trainer beziehen sich auf die Reise ---------- */
const HJ_PLACE = {
  dorf: ['das Wirtshaus', 'the inn'],
  bruecke: ['die Brücke', 'the bridge'],
  festung: ['die Festung', 'the fortress'],
  gewitter: ['der Donnerpass', 'Thunder Pass'],
  hoehle: ['die Höhle', 'the cave'],
  weg: ['der lange Weg', 'the long road'],
  turm: ['der Turm', 'the tower'],
  heim: ['Bauernhain', 'Pawnhollow'],
};
const HJ_DS = {
  dorf1: {
    start: ['Na, {n}? Eine Runde am Fenstertisch? Ich bin heute unschlagbar!'],
    win: ['Ha! Das ganze Wirtshaus hat’s gesehen!'],
    lose: ['Huch. Hat Gustav dir was eingeflüstert?'],
    start_en: ['Well, {n}? A game at the window table? I’m unbeatable today!'],
    win_en: ['Ha! The whole inn saw that!'],
    lose_en: ['Whoa. Did Gustav whisper something to you?'],
  },
  dorf4: {
    start: ['Du willst also zum Turm? Dann zeig mal, was Oma Erna dir beigebracht hat.'],
    win: ['Das Tor ist offen. Komm gut über die Brücke!'],
    lose: ['Okay … du darfst gehen. Grüß den Meister von mir!'],
    start_en: ['So you want to go to the tower? Show me what Granny Erna taught you.'],
    win_en: ['The gate is open. Cross the bridge safely!'],
    lose_en: ['Okay … you may go. Say hello to the master for me!'],
  },
  bru2: {
    start: ['Halt! Über meine Brücke kommt nur, wer meinen Angriff übersteht!'],
    win: ['Und runter von der Brücke! Nächstes Mal vielleicht.'],
    lose: ['Du hast meinen Angriff einfach ausgehalten?! Na gut – geh rüber.'],
    start_en: ['Halt! Only those who survive my attack may cross my bridge!'],
    win_en: ['And off the bridge you go! Maybe next time.'],
    lose_en: ['You just withstood my attack?! Fine – cross.'],
  },
  fes2: {
    start: ['Ich habe keine Eile. Du?'],
    win: ['Geduld schlägt Eile. Die Festung bleibt zu.'],
    lose: ['Du warst geduldiger als ich. Das Tor ist offen.'],
    start_en: ['I’m in no hurry. Are you?'],
    win_en: ['Patience beats haste. The fortress stays shut.'],
    lose_en: ['You were more patient than me. The gate is open.'],
  },
  gew2: {
    start: ['Zehn Minuten. Wer zuerst blinzelt, verliert.'],
    win: ['Der Blitz schlägt zu, wenn du nicht hinsiehst.'],
    lose: ['Ich hab dich unterschätzt. Der Pass gehört dir.'],
    start_en: ['Ten minutes. Whoever blinks first loses.'],
    win_en: ['Lightning strikes when you’re not looking.'],
    lose_en: ['I underestimated you. The pass is yours.'],
  },
  hoe2: {
    start: ['(Der Schatten sagt nichts. Er wartet auf deinen Fehler.)'],
    win: ['(Der Schatten flüstert: Diesen Fehler kanntest du doch.)'],
    lose: ['(Der Schatten zerfällt zu Rauch.)'],
    start_en: ['(The shadow says nothing. It waits for your mistake.)'],
    win_en: ['(The shadow whispers: you knew that mistake.)'],
    lose_en: ['(The shadow dissolves into smoke.)'],
  },
  weg2: {
    start: ['Ich spiele nicht auf Fallen. Ich spiele auf gute Felder.'],
    win: ['Hundert kleine Schritte – und du hattest keine guten Felder mehr.'],
    lose: ['Du findest deinen Weg. Nimm meinen Kompass trotzdem.'],
    start_en: ['I don’t play for traps. I play for good squares.'],
    win_en: ['A hundred small steps – and you had no good squares left.'],
    lose_en: ['You find your way. Take my compass anyway.'],
  },
  turm2: {
    start: ['Du bist weit gekommen, {n}. Zeig mir alles, was du gelernt hast.'],
    win: ['Du hast gekämpft. Komm wieder – die Tür bleibt offen.'],
    lose: ['Der Turm gehört jetzt auch dir.'],
    start_en: ['You have come far, {n}. Show me everything you have learned.'],
    win_en: ['You fought. Come back – the door stays open.'],
    lose_en: ['The tower belongs to you now as well.'],
  },
};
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
      if (hjDuelCtx() === s && !game.history().length) {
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
