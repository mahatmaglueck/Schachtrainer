/* Bildschirm bleibt an. Beim Nachdenken tippt niemand, und das Gerät schaltet sonst von selbst ab (Wunsch von René, 28.12.2026).
   Eine Stelle für alle: Wer das Display braucht, trägt hier seinen Grund ein. Solange einer gilt, bleibt es an. Danach gilt wieder die Einstellung des Geräts.
   Verlässt man die Seite, gibt der Browser die Sperre selbst zurück. Kann er das alles nicht, läuft die App normal weiter. */
const WACH = { gruende: {}, sperre: null, wartet: false, tipp: Date.now(), notiz: null };
const WACH_PAUSE = 15 * 60e3;
function wachSoll() {
  if (document.hidden) return false;
  return Object.values(WACH.gruende).some(f => {
    try {
      return !!f();
    } catch (e) {
      stErr(e, 'Display');
      return false;
    }
  });
}
async function wachJetzt() {
  if (!navigator.wakeLock || WACH.wartet || !!WACH.sperre === wachSoll()) return;
  WACH.wartet = true;
  const alt = WACH.sperre;
  WACH.sperre = null;
  try {
    if (alt) await alt.release();
    else {
      const neu = (WACH.sperre = await navigator.wakeLock.request('screen'));
      neu.addEventListener('release', () => {
        if (WACH.sperre === neu) WACH.sperre = null;
      });
      WACH.notiz?.('·', 'Display bleibt an');
    }
  } catch (e) {
    // Etwa im Energiesparmodus. Gespielt und vorgelesen wird trotzdem, der nächste Blick versucht es wieder.
    WACH.notiz?.('!', 'Display: ' + e.message);
    WACH.wartet = false;
    return;
  }
  WACH.wartet = false;
  // Inzwischen kann sich geändert haben, ob es jemand braucht.
  wachJetzt();
}
/* Man denkt selbst: Ein Brett ist zu sehen, und die Partie oder Aufgabe läuft noch. Wer in einer Fernpartie auf den Gegner wartet, denkt nicht.
   Ohne Uhr endet das nach 15 Minuten ohne Berührung, damit ein vergessenes Handy nicht leer läuft. */
function wachBrett() {
  return [...document.querySelectorAll('cg-board')].some(b => {
    const r = b.getBoundingClientRect();
    return r.width > 180 && r.height > 180;
  });
}
function wachDenken() {
  if (!CK.run && Date.now() - WACH.tipp > WACH_PAUSE) return false;
  if (!MEHR.da || !wachBrett()) return false;
  if (view === 'spiel') {
    if (SPV.sel) return false;
    if (mode === 'play') return !!game && !PG.over && !game.game_over();
    if (mode === 'match') return MT.d?.status === 'active' && !!MT.d.myTurn;
    if (mode === 'lichess') return lgLive();
    if (mode === 'duo') return ZZ.fern ? zzDarf() : zzLive();
  }
  if (view === 'game') return !!GV.loaded && !Z.summary;
  if (mode === 'tactic') return TC.done ? !!TC.weg?.on || !!TC.probe : !['off', 'idle', 'err'].includes(TC.state);
  if (mode === 'endg') return !['win', 'lost'].includes(EG.state);
  if (mode === 'mini') return !MGS.res;
  if (mode === 'study') return !STUDY.done;
  return true;
}
WACH.gruende.denken = wachDenken;
for (const ev of ['pointerdown', 'keydown'])
  document.addEventListener(
    ev,
    () => {
      WACH.tipp = Date.now();
      setTimeout(wachJetzt, 300);
    },
    { capture: true, passive: true },
  );
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) WACH.tipp = Date.now();
  wachJetzt();
});
setInterval(wachJetzt, 4000);
