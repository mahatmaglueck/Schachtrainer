/* ================= 1.77.0: Chat mit dem Gegner neben der Freundespartie (Nextcloud Talk) =================
   Derselbe private Talk-Chat wie in Talk selbst (roomType 1). Nur über die Talk-API des eigenen Servers.
   Ohne Talk oder ohne echten Gegner (offene Herausforderung, Bot) erscheint keine Chat-Spalte. */
const TCH = {
  opp: null,
  token: null,
  msgs: [],
  last: 0,
  open: null,
  unread: 0,
  ctl: null,
  err: '',
  busy: false,
  run: 0,
  draft: '',
  auf: new Set(),
};
function tchOn() {
  const N = window.__NC || {};
  return !!window.__SERVER && !!N.talk && !!N.uid;
}
function tchBase() {
  return ((window.__NC || {}).webroot || '') + '/ocs/v2.php/apps/spreed/api/';
}
async function tchApi(path, opt) {
  const r = await fetch(
    tchBase() + path,
    Object.assign(
      {
        credentials: 'same-origin',
        headers: { 'OCS-APIRequest': 'true', Accept: 'application/json', 'Content-Type': 'application/json' },
      },
      opt || {},
    ),
  );
  if (r.status === 304) return null;
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(j?.ocs?.meta?.message || 'Talk ' + r.status), { status: r.status });
  return j && j.ocs ? j.ocs.data : j;
}
// Platzhalter wie {mention-user1} durch den Anzeigenamen ersetzen; alles bleibt Text.
function tchText(m) {
  return String(m.message || '').replace(/\{([\w-]+)\}/g, (x, k) =>
    m.messageParameters && m.messageParameters[k] ? m.messageParameters[k].name || x : x,
  );
}
function tchAdd(list) {
  for (const m of list || []) {
    if (!m || m.systemMessage || TCH.msgs.some(x => x.id === m.id)) continue;
    TCH.msgs.push({
      id: m.id,
      me: m.actorType === 'users' && m.actorId === (window.__NC || {}).uid,
      name: m.actorDisplayName || m.actorId,
      text: tchText(m),
      ts: m.timestamp,
    });
    if (!TCH.msgs[TCH.msgs.length - 1].me && TCH.open === false && TCH.loaded) TCH.unread++;
  }
  TCH.msgs.sort((a, b) => a.id - b.id);
  TCH.msgs = TCH.msgs.slice(-100);
  for (const m of list || []) if (m && m.id > TCH.last) TCH.last = m.id;
}
const tchDrafts = new Map();
function tchKey(opp) {
  return JSON.stringify([window.__NC.uid, opp]);
}
function tchReset() {
  if (TCH.key) tchDrafts.set(TCH.key, TCH.draft);
  tchStop();
  Object.assign(TCH, {
    opp: null,
    key: null,
    token: null,
    open: false,
    msgs: [],
    busy: false,
    connecting: false,
    last: 0,
    unread: 0,
    err: '',
    loaded: false,
    draft: '',
    auf: new Set(),
  });
  $('mtchat')?.replaceChildren();
}
function tchStop() {
  TCH.run++;
  if (TCH.ctl)
    try {
      TCH.ctl.abort();
    } catch (e) {}
  TCH.ctl = null;
}
// Startet oder hält den Chat für den aktuellen Gegner. Wird bei jedem Kartenaufbau der Freundespartie aufgerufen.
function tchSync() {
  const d = MT.d,
    el = $('mtchat');
  if (!el) return;
  const opp = mode === 'match' && d && d.opp && d.opp !== '*' && d.status !== 'open' ? d.opp : null;
  if (!opp || !tchOn()) {
    el.classList.add('hide');
    if (TCH.opp) tchReset();
    return;
  }
  el.classList.remove('hide');
  const key = tchKey(opp);
  if (TCH.key !== key) {
    tchReset();
    Object.assign(TCH, {
      opp,
      key,
      draft: tchDrafts.get(key) || '',
      open: !tchSmall() && ls.get('ot-talk-open', '') === key,
    });
    if (TCH.open) tchConnect(opp);
  }
  tchRender();
}
function tchSmall() {
  return !!(window.matchMedia && window.matchMedia('(max-width:780px)').matches);
}
async function tchConnect(opp) {
  TCH.connecting = true;
  const run = ++TCH.run;
  try {
    const room = await tchApi('v4/room', { method: 'POST', body: JSON.stringify({ roomType: 1, invite: opp }) });
    if (run !== TCH.run) return;
    TCH.token = room && room.token;
    if (!TCH.token) throw new Error('Talk');
    const hist = await tchApi(
      'v1/chat/' + encodeURIComponent(TCH.token) + '?lookIntoFuture=0&limit=30&setReadMarker=0',
    );
    if (run !== TCH.run) return;
    tchAdd(hist || []);
    TCH.loaded = true;
    TCH.err = '';
    tchRender();
    if (TCH.open && tchSmall()) $('mtchatf').scrollIntoView?.({ block: 'nearest' });
    tchPoll(run);
  } catch (e) {
    if (run !== TCH.run) return;
    TCH.token = null;
    TCH.err = T('chat.unavailable');
    tchRender();
  } finally {
    if (run === TCH.run) TCH.connecting = false;
  }
}
async function tchPoll(run) {
  let wait = 0;
  while (run === TCH.run) {
    if (wait) await new Promise(r => setTimeout(r, wait));
    if (run !== TCH.run) return;
    if (mode !== 'match') {
      tchLeave();
      return;
    }
    TCH.ctl = typeof AbortController == 'function' ? new AbortController() : null;
    try {
      const got = await tchApi(
        'v1/chat/' +
          encodeURIComponent(TCH.token) +
          '?lookIntoFuture=1&timeout=30&limit=50&setReadMarker=' +
          (TCH.open ? 1 : 0) +
          '&lastKnownMessageId=' +
          TCH.last,
        TCH.ctl ? { signal: TCH.ctl.signal } : {},
      );
      if (run !== TCH.run) return;
      if (got && got.length) {
        tchAdd(got);
        tchRender(true);
      }
      wait = 0;
      if (TCH.err) {
        TCH.err = '';
        tchRender();
      }
    } catch (e) {
      if (run !== TCH.run || e.name === 'AbortError') return;
      wait = Math.min((wait || 2000) * 2, 30000);
    }
  }
}
async function tchSend() {
  const ta = $('mtchatin');
  if (!ta || TCH.busy || !TCH.token) return;
  const body = ta.value.trim();
  if (!body) return;
  const ref = $('mtRef')?.checked ? Number($('mtRef').value) : null;
  const text = ref == null ? body : `[♟ ${MT.id}/${ref} · ${mtReplay().labels[ref]}] ${body}`;
  const run = TCH.run,
    raw = ta.value;
  TCH.draft = raw;
  TCH.busy = true;
  tchRender();
  try {
    const m = await tchApi('v1/chat/' + encodeURIComponent(TCH.token), {
      method: 'POST',
      body: JSON.stringify({ message: text.slice(0, 32000) }),
    });
    if (run !== TCH.run) return;
    if (TCH.draft === raw) {
      TCH.draft = '';
      if ($('mtRef')) $('mtRef').checked = false;
    }
    tchAdd(m ? [m] : []);
    TCH.err = '';
  } catch (e) {
    if (run !== TCH.run) return;
    TCH.err = T('chat.failed');
  }
  TCH.busy = false;
  tchRender(true);
}
// Profilbild aus der Nextcloud über dem Zeichen: Lädt es nicht, bleibt das Zeichen stehen.
const tchBild = (uid, me) =>
  `<span class="${me ? 'coav' : 'obav'} tchAv" aria-hidden="true">${icon('user')}${uid ? `<span class="krBild" data-ui="background-image" style="--ui-background-image:url('${esc(cpBase() + '/index.php/avatar/' + encodeURIComponent(uid).replace(/'/g, '%27') + '/64')}')"></span>` : ''}</span>`;
function tchRender(scroll) {
  const el = $('mtchat');
  if (!el || el.classList.contains('hide')) return;
  const d = MT.d,
    name = (d && d.oppName) || '',
    keep = document.activeElement && document.activeElement.id === 'mtchatin';

  const talk = ((window.__NC || {}).webroot || '') + '/index.php/call/' + encodeURIComponent(TCH.token || '');
  const list = TCH.msgs
    .map(
      m =>
        `<li class="${m.me ? 'cobub me' : 'obub'}">${tchBild(m.me ? window.__NC?.uid || HJ.me?.id : TCH.opp, m.me)}<div class="${m.me ? 'cotx' : 'obtx'}"><b>${esc(m.me ? T('chat.you') : m.name)}</b><p>${mtMessage(m.text)}</p><button type="button" class="tchAuf" data-auf="${esc(m.id)}" aria-expanded="${TCH.auf.has(String(m.id))}" aria-label="${esc(T('chat.more'))}" title="${esc(T('chat.more'))}">${icon('chevron')}</button></div></li>`,
    )
    .join('');
  const chat = $('mtchatt');
  if (!chat) return;
  chat.setAttribute('aria-expanded', String(!!TCH.open));
  chat.querySelector('.mtunread')?.remove();
  if (TCH.unread && !TCH.open)
    chat.insertAdjacentHTML(
      'beforeend',
      `<em class="mtunread" aria-label="${esc(T('chat.unread', { n: TCH.unread }))}">${TCH.unread}</em>`,
    );
  const ref = $('mtRef')?.checked ? Number($('mtRef').value) : null;
  const ply = ref ?? mtPly(),
    zug = mtReplay().labels[ply] || '';
  // Wer gerade ältere Nachrichten liest, bleibt dort stehen. Sonst zeigt die Liste das Ende.
  const alt = $('mtmsgs'),
    neu = TCH.msgs[TCH.msgs.length - 1],
    liest =
      alt && alt.scrollHeight - alt.scrollTop - alt.clientHeight > 24 && !(neu?.me && neu.id !== TCH.end)
        ? alt.scrollTop
        : null;
  TCH.end = neu?.id;
  el.classList.toggle('mtClosed', !TCH.open);
  el.innerHTML = `<div class="mtchath"><b id="mtchath">${esc(T('chat.with', { n: name }))}</b>${TCH.token ? `<a class="btn mtchatx" href="${esc(talk)}" target="_top" rel="noopener" aria-label="${esc(T('chat.inTalk'))}" title="${esc(T('chat.inTalk'))}">${icon('expand')}</a>` : ''}<button type="button" class="btn mtchatx" id="mtchatzu" aria-label="${esc(trRaw('Schließen'))}" title="${esc(trRaw('Schließen'))}">${icon('x')}</button></div>
 <div class="mtchatb${TCH.open ? '' : ' hide'}" id="mtchatb">${TCH.err ? `<p class="hint" role="status">${esc(TCH.err)}</p>` : ''}
 <ol class="mtmsgs" id="mtmsgs" aria-live="polite" aria-label="${esc(T('chat.with', { n: name }))}">${list || `<li class="mtnone"><small>${esc(TCH.loaded ? T('chat.empty') : T('chat.loading'))}</small></li>`}</ol>
 <form class="mtchatf"  id="mtchatf"><label class="tchZug" title="${esc(zug)}"><input type="checkbox" id="mtRef" value="${ply}" aria-label="${esc(zug)}"${ref == null ? '' : ' checked'}>${icon('link')}</label><label class="vh" for="mtchatin">${esc(T('chat.write'))}</label><textarea id="mtchatin" rows="1" maxlength="32000" placeholder="${esc((ref == null ? '' : zug + ' · ') + T('chat.write'))}"${TCH.token ? '' : ' disabled'}></textarea><button type="submit" class="btn pri" id="mtchatgo" aria-label="${esc(T('chat.send'))}" title="${esc(T('chat.send'))}"${TCH.busy || !TCH.token ? ' disabled' : ''}>${icon('forward')}</button></form></div>`;
  const nt = $('mtchatin');
  nt.value = TCH.draft || '';
  nt.oninput = () => {
    if (nt === $('mtchatin')) TCH.draft = nt.value;
  };
  if (keep) nt.focus();
  el.querySelectorAll('[data-jump]').forEach(b => (b.onclick = () => vwSet(+b.dataset.jump)));
  $('mtchatzu').onclick = () => $('mtchatt').click();
  $('mtchatt').onclick = () => {
    mtPanel('');
    TCH.open = !TCH.open;
    if (!tchSmall()) ls.set('ot-talk-open', TCH.open ? TCH.key : '');
    if (TCH.open) {
      TCH.unread = 0;
      if (!TCH.token && !TCH.connecting) tchConnect(TCH.opp);
    }
    tchRender(true);
    // Am Handy bleibt die Tastatur zu, damit Brett, letzte Nachrichten und Eingabe zusammen zu sehen sind.
    if (TCH.open && tchSmall()) $('mtchatf').scrollIntoView?.({ block: 'nearest' });
    $(TCH.open && TCH.token && !tchSmall() ? 'mtchatin' : 'mtchatt')?.focus({ preventScroll: true });
  };
  $('mtchatf').onsubmit = e => {
    e.preventDefault();
    tchSend();
  };
  nt.onkeydown = e => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
      e.preventDefault();
      tchSend();
    }
  };
  $('mtRef').onchange = () => tchRender();
  el.querySelectorAll('.tchAuf').forEach(b => (b.onclick = () => tchAuf(b)));
  const ol = $('mtmsgs');
  tchMass();
  if (scroll || TCH.open) ol.scrollTop = liest ?? ol.scrollHeight;
}
// Jede Nachricht zeigt drei Zeilen, längere bekommen das Aufklappzeichen. Die Liste ist so hoch wie die letzten beiden, ältere scrollen unter das Menü.
function tchMass() {
  const ol = $('mtmsgs'),
    li = ol ? [...ol.querySelectorAll('li:not(.mtnone)')] : [];
  if (!li.length || !ol.clientHeight) return;
  for (const e of li) e.classList.remove('lang', 'auf');
  const lang = li.filter(e => e.querySelector('p').scrollHeight > e.querySelector('p').clientHeight + 2);
  for (const e of lang) {
    e.classList.add('lang');
    e.classList.toggle('auf', TCH.auf.has(e.querySelector('.tchAuf').dataset.auf));
  }
  const zwei = li.slice(-2),
    h = zwei[zwei.length - 1].getBoundingClientRect().bottom - zwei[0].getBoundingClientRect().top;
  ol.style.setProperty('--ui-height', Math.ceil(h) + 'px');
}
function tchAuf(b) {
  const ol = $('mtmsgs'),
    li = b.closest('li'),
    id = b.dataset.auf,
    auf = !TCH.auf.has(id);
  TCH.auf[auf ? 'add' : 'delete'](id);
  b.setAttribute('aria-expanded', String(auf));
  tchMass();
  const o = ol.getBoundingClientRect(),
    r = li.getBoundingClientRect();
  if (r.top < o.top || r.height > o.height) ol.scrollTop += r.top - o.top;
  else if (r.bottom > o.bottom) ol.scrollTop += r.bottom - o.bottom;
}
try {
  let w0 = 0;
  new ResizeObserver(() => {
    const w = $('mtchat').clientWidth;
    if (w === w0) return;
    w0 = w;
    tchMass();
    const ol = $('mtmsgs');
    if (ol) ol.scrollTop = ol.scrollHeight;
  }).observe($('mtchat'));
} catch (e) {
  stErr(e);
}
// Beim Verlassen der Freundespartie den Chat schließen (kein Abruf im Hintergrund).
function tchLeave() {
  mtToolsReset();
  tchReset();
  const el = $('mtchat');
  if (el) el.classList.add('hide');
}
{
  const e0 = extEnter;
  extEnter = function (m) {
    if (m !== 'match') tchLeave();
    return e0.apply(this, arguments);
  };
}
{
  const s0 = setMode;
  setMode = function (m) {
    if (m !== 'match') tchLeave();
    return s0.apply(this, arguments);
  };
}
