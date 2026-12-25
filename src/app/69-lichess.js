/* ===== Mit Lichess verbinden =====
   OAuth mit PKCE (https://lichess.org/api#tag/OAuth). Das Passwort gibt man nur auf lichess.org ein.
   Die Freigabe liegt verschlüsselt in der Nextcloud (LichessController.php): einmal anmelden, auf allen Geräten verbunden.
   Im Browser steht sie nur im Arbeitsspeicher, nie in localStorage, Protokoll oder Adresse. Sie geht nur an lichess.org.
   LI_SCOPE nennt nur Rechte, die die App wirklich nutzt. */
const LI_URL = 'https://lichess.org',
  LI_WAIT = 'ot-lichess-wait',
  LI_SCOPE = 'board:play';
const LI = { acc: null, known: null, msg: '', link: false, busy: false };
const liUid = () => String(window.__NC?.uid || '');
const liAcc = () => (LI.acc && LI.acc.exp * 1000 > Date.now() ? LI.acc : null);
// Erst wenn eine Ansicht die Verbindung braucht, einmal je Sitzung. Nach einem Fehler gilt der nächste Versuch.
function liLoad() {
  return (LI.known ||= liNc('api/lichess')
    .then(j => {
      LI.acc = j?.access || null;
      return liAcc();
    })
    .catch(e => {
      LI.known = null;
      throw e;
    }));
}
// Woran es liegt: Deine Nextcloud kennt die Adresse nach einem Update noch nicht, sie speichert nicht, oder Lichess antwortet nicht.
const liWhy = e => (e?.nc ? (e.status === 404 ? 'li.nc404' : 'li.nc') : 'li.fail');
const liNc = (path, opt) =>
  api(path, opt).catch(e => {
    throw Object.assign(e, { nc: true });
  });
async function liForget() {
  await liNc('api/lichess', { method: 'DELETE' });
  LI.acc = null;
}
// Lichess lehnt die Freigabe ab. Vielleicht hat ein anderes Gerät inzwischen eine neue geholt, dann gilt diese.
async function liRefused(token) {
  LI.known = null;
  if ((await liLoad())?.token === token) await liForget();
}
// In der Nextcloud läuft die App in einem Rahmen. Lichess lässt sich nicht einrahmen, also wechselt die ganze Seite.
function liTop() {
  try {
    if (window.parent !== window && window.parent.location.origin === location.origin) return window.parent;
  } catch (e) {
    /* fremder Rahmen */
  }
  return window;
}
const liHome = () => location.origin + location.pathname.replace(/\/frame$/, '/');
const liB64 = b =>
  btoa(String.fromCharCode(...new Uint8Array(b)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
const liRandom = () => liB64(crypto.getRandomValues(new Uint8Array(48)));
function liSay(key, p, link) {
  LI.msg = key ? T(key, p) : '';
  LI.link = !!link;
  liPaint();
  welSay(LI.msg);
  if ($('lgBody')) {
    LG.note = lgCan() ? '' : LI.msg;
    lgPaint();
  }
}

// to: 'play' führt nach der Anmeldung zurück zur Gegnersuche, 'start' ins Willkommensfenster, sonst zu den Spielkonten.
async function liStart(to) {
  // Ohne https gibt der Browser die nötige Verschlüsselung nicht frei.
  if (!window.crypto?.subtle) return liSay('li.secure');
  // Erst nachsehen, ob sich die Freigabe überhaupt aufbewahren lässt. Sonst wäre der Weg zu Lichess umsonst.
  if (LI.busy) return;
  LI.busy = true;
  LI.known = null;
  liSay('li.wait');
  // Vor dem Wechsel wieder frei: Wer im Browser zurückgeht, findet sonst einen toten Knopf.
  try {
    await liLoad();
  } catch (e) {
    stErr(e);
    LI.busy = false;
    return liSay(liWhy(e));
  }
  LI.busy = false;
  liPaint();
  const verifier = liRandom(),
    state = 'li-' + liRandom();
  try {
    sessionStorage.setItem(
      LI_WAIT,
      JSON.stringify({ verifier, state, at: Date.now(), uid: liUid(), to: ['play', 'start'].includes(to) ? to : '' }),
    );
  } catch (e) {
    stErr(e);
    return liSay('li.fail');
  }
  const q = new URLSearchParams({
    response_type: 'code',
    client_id: 'schachtrainer',
    redirect_uri: liHome(),
    code_challenge_method: 'S256',
    code_challenge: liB64(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))),
    state,
  });
  if (LI_SCOPE) q.set('scope', LI_SCOPE);
  liTop().location.assign(LI_URL + '/oauth?' + q);
}
/* Rückkehr von Lichess. Der Einmalcode verschwindet sofort aus der Adresse, erst dann wird er eingelöst. */
async function liReturn() {
  const w = liTop(),
    q = new URLSearchParams(w.location.search),
    state = q.get('state') || '';
  if (!state.startsWith('li-')) return;
  const code = q.get('code'),
    error = q.get('error');
  let wait = null;
  try {
    wait = JSON.parse(sessionStorage.getItem(LI_WAIT));
    sessionStorage.removeItem(LI_WAIT);
  } catch (e) {
    stErr(e);
  }
  for (const k of ['code', 'state', 'error', 'error_description']) q.delete(k);
  w.history.replaceState(w.history.state, '', w.location.pathname + (q.size ? '?' + q : '') + w.location.hash);
  const play = wait?.to === 'play';
  if (wait?.to === 'start') {
    WEL.hold = true;
    goTab('heute');
    await liRedeem(wait, state, code, error);
    return welBack();
  }
  if (play) {
    goTab('spielen');
    lgPage();
  } else {
    goPartien();
    gTab('acc');
  }
  await liRedeem(wait, state, code, error);
}
async function liRedeem(wait, state, code, error) {
  // Nur die selbst begonnene Anmeldung zählt, höchstens eine Viertelstunde lang.
  if (!wait || wait.state !== state || wait.uid !== liUid() || Date.now() - wait.at > 9e5) return liSay('li.expired');
  if (error || !code) return liSay(error === 'access_denied' ? 'li.cancelled' : 'li.fail');
  LI.busy = true;
  liSay('li.wait');
  // Die Abfrage aus gTab abwarten, sonst überschriebe ihre ältere Antwort die neue Freigabe.
  await liLoad().catch(stErr);
  try {
    const r = await fetch(LI_URL + '/api/token', {
      method: 'POST',
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        code,
        code_verifier: wait.verifier,
        redirect_uri: liHome(),
        client_id: 'schachtrainer',
      }),
    });
    if (!r.ok) throw Error('Lichess ' + r.status);
    const j = await r.json(),
      t = j.access_token;
    if (typeof t !== 'string' || !t) throw Error('Lichess ohne Freigabe');
    // Eine ältere Freigabe ohne Spielrecht wird ersetzt, nicht liegen gelassen.
    const old = liAcc()?.token;
    try {
      const me = await (await liFetch('/api/account', {}, t)).json(),
        acc = {
          token: t,
          exp: Math.floor(Date.now() / 1000) + (+j.expires_in || 0),
          id: me.id,
          name: me.username,
          scope: LI_SCOPE,
        };
      await liNc('api/lichess', { method: 'PUT', body: JSON.stringify(acc) });
      LI.acc = acc;
      LI.known = Promise.resolve(acc);
      if (old && old !== t) liFetch('/api/token', { method: 'DELETE' }, old).catch(stErr);
    } catch (e) {
      // Was die Nextcloud nicht aufbewahrt, soll auch bei Lichess nicht offen bleiben.
      liFetch('/api/token', { method: 'DELETE' }, t).catch(stErr);
      throw e;
    }
    LI.busy = false;
    liSay('li.done', { n: LI.acc.name });
    await liName(LI.acc.name);
  } catch (e) {
    stErr(e);
    LI.busy = false;
    liSay(liWhy(e));
  }
}
// Name bei Lichess oder Chess.com speichern und gleich die Wertung dazu holen, sonst gälte bis zu einer Stunde die alte.
async function accSave(names) {
  await api('api/settings', { method: 'PUT', body: JSON.stringify(names) });
  L.names = { ...L.names, ...names };
  window.__MYNAMES = [L.names.lichess, L.names.chesscom].filter(Boolean);
  if ('chesscom' in names) $('gcc').value = names.chesscom;
  pvRender();
  tvRatings(true)
    .then(() => {
      const e = HJ.s.elo;
      hjEloInit();
      if (HJ.s.elo !== e && HJ.synced) hjSave();
    })
    .catch(stErr);
}
// Der Lichess-Name kommt nur noch aus der Anmeldung. Beim Trennen verschwindet er.
async function liName(name) {
  if (!window.__SERVER || typeof api !== 'function') return;
  try {
    await accSave({ lichess: name });
    $('gli').value = name;
    liPaint();
  } catch (e) {
    stErr(e);
  }
}
/* Anfrage mit Freigabe. Hat Lichess sie beendet, gilt sie auch hier nicht mehr. */
async function liFetch(path, opt = {}, token = liAcc()?.token) {
  const r = await fetch(LI_URL + path, { ...opt, headers: { ...opt.headers, Authorization: 'Bearer ' + token } });
  if (r.status === 401 && token === LI.acc?.token) await liRefused(token).catch(stErr);
  if (!r.ok) throw Object.assign(Error('Lichess ' + r.status), { status: r.status });
  return r;
}
async function liOut() {
  const t = liAcc()?.token;
  let gone = true;
  LI.busy = true;
  liPaint();
  if (t)
    try {
      await liFetch('/api/token', { method: 'DELETE' }, t);
    } catch (e) {
      gone = e.status === 401;
      stErr(e);
    }
  try {
    await liForget();
    await liName('');
    LI.busy = false;
    liSay(gone ? 'li.removed' : 'li.local', null, !gone);
  } catch (e) {
    stErr(e);
    LI.busy = false;
    liSay(liWhy(e));
  }
  $(liAcc() ? 'liOff' : 'liOn')?.focus({ preventScroll: true });
}
// „Spielkonten“ öffnen: gespeicherte Verbindung nachsehen
function liOpen() {
  if (!window.__NC) return;
  if (!LI.busy) {
    LI.msg = '';
    LI.link = false;
  }
  LI.known = null;
  liPaint();
  liLoad()
    .then(liPaint)
    .catch(e => {
      stErr(e);
      liSay(liWhy(e));
    });
}
function liPaint() {
  const el = $('liBox'),
    a = liAcc();
  if (!el || !window.__NC) return;
  el.innerHTML = a
    ? `<p><b>${esc(T('li.as', { n: a.name }))}</b></p><p class="hint">${esc(T('li.until', { d: new Date(a.exp * 1000).toLocaleDateString(LANG || 'de', { day: 'numeric', month: 'long', year: 'numeric' }) }))}</p><button type="button" class="btn" id="liOff"${LI.busy ? ' disabled' : ''}>${esc(T('li.off'))}</button>`
    : `<button type="button" class="btn" id="liOn"${LI.busy ? ' disabled' : ''}>${esc(T('li.on'))}</button><p class="hint">${esc(L.names?.lichess ? T('li.old', { n: L.names.lichess }) : T('li.why'))}</p>`;
  $('gliautoRow').classList.toggle('hide', !a && !L.names?.lichess);
  $('liMsg').textContent = LI.msg;
  $('liLink').classList.toggle('hide', !LI.link);
  if (a) $('liOff').onclick = liOut;
  else $('liOn').onclick = () => liStart();
}
