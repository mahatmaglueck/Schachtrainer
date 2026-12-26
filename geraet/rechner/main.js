/* Hülle für Windows, Mac und Steam. Sie zeigt geraet/www in einem Fenster und tut sonst so wenig wie möglich.
   Die Seite hat keinen Zugriff auf Node und auf Dateien. Fremde Seiten öffnen sich im normalen Browser, nie im Fenster der App. */
const { app, BrowserWindow, dialog, net, protocol, session, shell } = require('electron'),
  path = require('node:path'),
  { pathToFileURL } = require('node:url');
const WWW = path.join(__dirname, 'www'),
  START = 'app://schachtrainer/index.html',
  PROBE = process.argv.includes('--probe');

// Eine eigene Adresse statt file://, sonst gäbe es keinen dauerhaften Speicher.
protocol.registerSchemesAsPrivileged([
  { scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } },
]);

function datei(anfrage) {
  const u = new URL(anfrage.url),
    f = path.join(WWW, path.normalize(decodeURIComponent(u.pathname)));
  if (u.host !== 'schachtrainer' || !f.startsWith(WWW + path.sep)) return new Response('', { status: 404 });
  return net.fetch(pathToFileURL(f).href).catch(() => new Response('', { status: 404 }));
}

/* Chrome bringt für Bluetooth ein eigenes Auswahlfenster mit, Electron nicht. Ein Brett wird gleich verbunden, bei mehreren wird gefragt. */
function brettAuswahl(fenster) {
  let offen = null;
  fenster.webContents.on('select-bluetooth-device', (e, geraete, waehlen) => {
    e.preventDefault();
    if (!offen) {
      const sucht = (offen = { geraete, waehlen });
      const fertig = id => {
        if (offen !== sucht) return;
        clearInterval(sucht.takt);
        offen = null;
        sucht.waehlen(id);
      };
      let sekunden = 0;
      sucht.takt = setInterval(async () => {
        const L = sucht.geraete;
        if (++sekunden > 30) return fertig('');
        if (sekunden < 3 || !L.length || sucht.fragt) return;
        if (L.length === 1) return fertig(L[0].deviceId);
        sucht.fragt = true;
        const wahl = L.slice(0, 8),
          { response } = await dialog.showMessageBox(fenster, {
            message: 'Schachtrainer',
            detail: 'Bluetooth',
            buttons: [...wahl.map(g => g.deviceName || g.deviceId), '✕'],
            cancelId: wahl.length,
            noLink: true,
          });
        fertig(wahl[response]?.deviceId || '');
      }, 1000);
    } else Object.assign(offen, { geraete, waehlen });
  });
}

const ERLAUBT = ['fullscreen', 'screen-wake-lock', 'clipboard-sanitized-write', 'persistent-storage'];
function fenster() {
  const w = new BrowserWindow({
    width: 1280,
    height: 860,
    minWidth: 360,
    minHeight: 560,
    show: !PROBE,
    autoHideMenuBar: true,
    title: 'Schachtrainer',
    backgroundColor: '#f7f6f2',
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true },
  });
  const draussen = url => /^https:\/\//.test(url) && shell.openExternal(url);
  w.webContents.setWindowOpenHandler(({ url }) => {
    draussen(url);
    return { action: 'deny' };
  });
  w.webContents.on('will-navigate', (e, url) => {
    if (url.startsWith('app://schachtrainer/')) return;
    e.preventDefault();
    draussen(url);
  });
  brettAuswahl(w);
  w.loadURL(START);
  return w;
}

/* Starttest beim Bauen: Öffnet sich die fertige App, antwortet ein Bot, und bleibt der Stand gespeichert? */
async function probe(w) {
  const tu = js => w.webContents.executeJavaScript(js);
  try {
    await new Promise((ja, nein) => {
      w.webContents.once('did-finish-load', ja);
      setTimeout(() => nein(new Error('Die Seite lädt nicht')), 40000);
    });
    const r = await tu(`(async () => {
      const bis = async (f, was) => { for (let i = 0; i < 150; i++) { if (await f()) return; await new Promise(r => setTimeout(r, 200)); } throw new Error(was); };
      await bis(() => typeof HJ !== 'undefined' && HJ.synced, 'Start');
      spStart(spOpp('lotte'), 'w', 'off');
      doHuman({ from: 'e2', to: 'e4' });
      await bis(() => game.history().length === 2, 'Der Bot antwortet nicht');
      HJ.s.xp = 7; hjSave();
      await bis(async () => (await (await fetch('api/hero')).json()).hero?.xp === 7, 'Speichern');
      const e = await evalPos('r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4', 300);
      if (e.src !== 'Stockfish' || e.best !== 'h5f7') throw new Error('Stockfish rechnet nicht: ' + e.src + ' ' + e.best);
      return { zug: game.history()[1], engine: e.src + ', Tiefe ' + e.depth, bluetooth: !!navigator.bluetooth?.requestDevice, dauerhaft: await navigator.storage.persisted() };
    })()`);
    console.log('PROBE PASS ' + JSON.stringify(r));
    app.exit(0);
  } catch (e) {
    console.log('PROBE ROT ' + e.message);
    app.exit(1);
  }
}

if (!PROBE && !app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => {
    const w = BrowserWindow.getAllWindows()[0];
    if (w?.isMinimized()) w.restore();
    w?.focus();
  });
  app.whenReady().then(() => {
    protocol.handle('app', datei);
    session.defaultSession.setPermissionRequestHandler((_, was, antwort) => antwort(ERLAUBT.includes(was)));
    const w = fenster();
    if (PROBE) probe(w);
    app.on('activate', () => BrowserWindow.getAllWindows().length || fenster());
  });
  app.on('window-all-closed', () => process.platform === 'darwin' || app.quit());
}
