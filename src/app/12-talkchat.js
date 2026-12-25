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
        `<li class="${m.me ? 'me' : ''}"><small>${esc(m.me ? T('chat.you') : m.name)}</small><span>${mtMessage(m.text)}</span></li>`,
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
  const ply = ref ?? mtPly();
  el.classList.toggle('mtClosed', !TCH.open);
  el.innerHTML = `<div class="mtchath"><b id="mtchath">${esc(T('chat.with', { n: name }))}</b>${TCH.token ? `<a class="mtchatx" href="${esc(talk)}" target="_top" rel="noopener">${esc(T('chat.inTalk'))}</a>` : ''}</div>
 <div class="mtchatb${TCH.open ? '' : ' hide'}" id="mtchatb">${TCH.err ? `<p class="hint" role="status">${esc(TCH.err)}</p>` : ''}
 <ol class="mtmsgs" id="mtmsgs" aria-live="polite" aria-label="${esc(T('chat.with', { n: name }))}">${list || `<li class="mtnone"><small>${esc(TCH.loaded ? T('chat.empty') : T('chat.loading'))}</small></li>`}</ol>
 <label class="mtCheck"><input type="checkbox" id="mtRef" value="${ply}"${ref == null ? '' : ' checked'}>${icon('link')} ${esc(mtReplay().labels[ply] || '')}</label>
 <form class="mtchatf"  id="mtchatf"><label class="vh" for="mtchatin">${esc(T('chat.write'))}</label><textarea id="mtchatin" rows="2" maxlength="32000" placeholder="${esc(T('chat.write'))}"${TCH.token ? '' : ' disabled'}></textarea><button type="submit" class="btn" id="mtchatgo"${TCH.busy || !TCH.token ? ' disabled' : ''}>${esc(T('chat.send'))}</button></form></div>`;
  const nt = $('mtchatin');
  nt.value = TCH.draft || '';
  nt.oninput = () => {
    if (nt === $('mtchatin')) TCH.draft = nt.value;
  };
  if (keep) nt.focus();
  el.querySelectorAll('[data-jump]').forEach(b => (b.onclick = () => vwSet(+b.dataset.jump)));
  $('mtchatt').onclick = () => {
    mtPanel('');
    TCH.open = !TCH.open;
    if (!tchSmall()) ls.set('ot-talk-open', TCH.open ? TCH.key : '');
    if (TCH.open) {
      TCH.unread = 0;
      if (!TCH.token && !TCH.connecting) tchConnect(TCH.opp);
    }
    tchRender(true);
    $(TCH.open && TCH.token ? 'mtchatin' : 'mtchatt')?.focus();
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
  const ol = $('mtmsgs');
  if (ol && (scroll || TCH.open)) ol.scrollTop = ol.scrollHeight;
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
