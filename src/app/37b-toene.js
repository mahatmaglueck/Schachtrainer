/* ================= Töne am Brett =================
   Alles entsteht im Browser aus Rauschen und Schwingungen: keine Klangdateien, keine Ladezeit.
   Jeder Ton gehört zu einem Bild. Er startet dort, wo das Bild startet, und trifft dort, wo es trifft.
   Eigener Schalter (ot-sound), unabhängig von „Effekte im Spiel“. */
const TON = { ctx: null, out: null, noise: null };
const tonOn = () => ls.get('ot-sound', '1') !== '0';
function tonWake() {
  if (!tonOn()) return;
  const A = window.AudioContext || window.webkitAudioContext;
  if (!A) return;
  try {
    if (!TON.ctx) tonUse(new A());
    if (TON.ctx.state !== 'running') TON.ctx.resume?.().catch(() => {});
  } catch (e) {
    stErr(e, 'Töne');
  }
}
// Ausgang mit Begrenzer: Viele Effekte auf einmal werden dichter, aber nicht lauter.
function tonUse(ctx) {
  const limit = ctx.createDynamicsCompressor(),
    out = ctx.createGain();
  limit.threshold.value = -14;
  limit.ratio.value = 12;
  limit.attack.value = 0.002;
  limit.release.value = 0.12;
  out.connect(limit);
  limit.connect(ctx.destination);
  const n = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate),
    d = n.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  Object.assign(TON, { ctx, out, noise: n });
}
// Lautstärke: schnell da (oder bei peak am stärksten), dann weich weg
function tonEnv(t, dur, vol, peak = 0.004) {
  const g = TON.ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + peak);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  g.connect(TON.out);
  return g;
}
function tonNoise(t, dur, vol, type, from, to = from, q = 0.8, peak) {
  const s = TON.ctx.createBufferSource(),
    f = TON.ctx.createBiquadFilter();
  s.buffer = TON.noise;
  s.loop = true;
  f.type = type;
  f.Q.value = q;
  f.frequency.setValueAtTime(from, t);
  f.frequency.exponentialRampToValueAtTime(to, t + dur);
  s.connect(f);
  f.connect(tonEnv(t, dur, vol, peak));
  s.start(t, (t * 7) % 0.9);
  s.stop(t + dur + 0.02);
}
function tonWave(t, dur, vol, from, to = from, type = 'sine', peak) {
  const o = TON.ctx.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(from, t);
  o.frequency.exponentialRampToValueAtTime(to, t + dur);
  o.connect(tonEnv(t, dur, vol, peak));
  o.start(t);
  o.stop(t + dur + 0.02);
}
const TONE = {
  // Holz auf Holz: die Figur setzt auf
  // Auch kleine Handylautsprecher sollen es hören, deshalb liegt der Klopfer in der Mitte.
  zug(t) {
    tonNoise(t, 0.06, 1.7, 'bandpass', 1900, 1000, 0.9);
    tonWave(t, 0.1, 0.6, 430, 235, 'triangle');
  },
  // Treffer: Blitz und Risse (fxDie). Schwere Figuren klingen tiefer.
  schlag(t, { val = 1, g = 1 }) {
    tonNoise(t, 0.12, 0.95 * g, 'lowpass', 4200, 600);
    tonNoise(t + 0.012, 0.05, 0.4 * g, 'highpass', 3600);
    tonWave(t, 0.19, 0.75 * g, 300 - val * 14, 80, 'triangle');
  },
  // Läufer: Der Schnitt zieht auf und ist nach gut einem Drittel ganz da. Groß: danach rutschen die Hälften.
  schnitt(t, { full }) {
    const d = full ? 0.9 : 0.5,
      hit = d * 0.35;
    tonNoise(t, hit + 0.16, 0.85, 'bandpass', 800, 7200, 2, hit);
    tonWave(t + hit, 0.32, 0.05, 3150, 2900, 'triangle');
    if (full) tonNoise(t + 0.18 + 0.9 * 0.45, 0.22, 0.3, 'lowpass', 700, 160);
  },
  // Bauern: Die Reihe steht nacheinander auf, von der Mitte nach außen, je zwei Schritte
  bauern(t, { full, col = 3 }) {
    if (!full) return tonNoise(t, 0.1, 1.3, 'lowpass', 1300, 400);
    for (let x = 0; x < 8; x++)
      if (x !== col) {
        const s = t + Math.abs(x - col) * 0.06 + 0.12;
        for (const k of [0, 0.17]) {
          tonNoise(s + k, 0.06, 0.22, 'lowpass', 620 - x * 20, 180);
          tonWave(s + k, 0.07, 0.16, 118 + x * 5, 70);
        }
      }
  },
  // Turm: vier Druckstöße im Takt der Pfeile, groß mit wehender Fahne
  turm(t, { full }) {
    for (let i = 0; i < 4; i++)
      tonNoise(t + i * 0.06, full ? 0.42 : 0.26, 0.5, 'lowpass', 420, 1500, 1, full ? 0.3 : 0.18);
    if (full) for (const k of [0.92, 1.2, 1.55]) tonNoise(t + k, 0.13, 0.3, 'bandpass', 900, 500, 1.2, 0.04);
  },
  // Springer: ein Hufschlag je Feld im L
  springer(t, { full }) {
    for (let i = 0; i < (full ? 5 : 2); i++) {
      tonWave(t + i * 0.1, 0.07, 0.34, i % 2 ? 620 : 480, i % 2 ? 380 : 290, 'triangle');
      tonNoise(t + i * 0.1, 0.03, 0.14, 'bandpass', 2100, 1500, 2);
    }
  },
  // Dame: Strahlen gehen auf
  dame(t, { full }) {
    [784, 1175, 1568, 2349].forEach((f, i) =>
      tonWave(t + i * 0.035, full ? 0.9 : 0.5, 0.12, f, f * 1.01, 'triangle', full ? 0.3 : 0.18),
    );
  },
  // König: Schockwelle rollt nach außen, groß verbeugt sich danach das Heer
  koenig(t, { full }) {
    tonWave(t, full ? 0.9 : 0.5, 0.6, 105, 36);
    tonNoise(t, full ? 0.8 : 0.45, 0.24, 'lowpass', 500, 80);
    if (full) tonNoise(t + 0.35, 0.3, 0.16, 'lowpass', 500, 220, 1, 0.12);
  },
  // Explosion: Splitter fliegen, das Brett wackelt
  explosion(t, { full, g = 1 }) {
    tonNoise(t, full ? 0.75 : 0.36, 0.6 * g, 'lowpass', full ? 1900 : 1300, 80);
    tonWave(t, full ? 0.6 : 0.3, 0.75 * g, full ? 95 : 120, 32);
    for (let i = 0; i < (full ? 7 : 4); i++)
      tonNoise(t + 0.05 + i * 0.055, 0.03, 0.12 * g * (1 - i / 9), 'highpass', 3000 + (i % 3) * 900);
  },
  // Kais Gewitter
  donner(t) {
    tonNoise(t, 0.09, 0.6, 'highpass', 2600, 1800);
    tonNoise(t + 0.06, 1.1, 0.42, 'lowpass', 900, 70);
    tonWave(t + 0.08, 0.8, 0.3, 70, 34);
  },
  // Drama-Leiste: Der Herzmonitor schlägt zweimal, dann die Linie (900 ms)
  herz(t) {
    for (const k of [0.05, 0.48]) tonWave(t + k, 0.09, 0.1, 880);
    tonWave(t + 0.9, 1.1, 0.05, 880, 880, 'sine', 0.03);
  },
  richtig(t) {
    tonWave(t, 0.16, 0.16, 659, 659, 'triangle');
    tonWave(t + 0.07, 0.24, 0.16, 880, 880, 'triangle');
  },
  falsch(t) {
    tonWave(t, 0.13, 0.3, 311, 294, 'triangle');
    tonWave(t + 0.12, 0.24, 0.3, 233, 220, 'triangle');
  },
  // Allein gelöst: Sterne
  stern(t) {
    [659, 880, 1109, 1319].forEach((f, i) => tonWave(t + i * 0.075, 0.34, 0.15, f, f, 'triangle'));
  },
  // Matt: Das Bild des Gegners wirbelt herein und schlägt nach drei Vierteln auf
  matt(t, { full }) {
    if (full) {
      tonNoise(t, 1.05, 0.2, 'bandpass', 300, 1900, 1.4, 0.85);
      tonNoise(t + 0.975, 0.18, 0.5, 'lowpass', 900, 120);
      tonWave(t + 0.975, 0.25, 0.6, 110, 45);
    }
    TONE.stern(t + (full ? 1.2 : 0.1));
  },
  // Niederlage: Der Gegner hüpft vor Freude, zwei ruhige Töne für dich
  jubel(t, { full }) {
    const s = t + (full ? 0.4 : 0.1);
    tonWave(s, 0.26, 0.15, 392, 392, 'triangle');
    tonWave(s + 0.18, 0.4, 0.15, 311, 311, 'triangle');
  },
};
const TON_FIG = { b: 'schnitt', p: 'bauern', r: 'turm', n: 'springer', q: 'dame', k: 'koenig' };
// Der Boom gehört zu den Druckwellen. Beim Schnitt, bei Hufen und Schritten bleibt er im Hintergrund.
const TON_BOOM = { r: 1, k: 0.8, q: 0.65, n: 0.35, b: 0.3, p: 0.3 };
/* after: Millisekunden bis zum Bild */
function ton(name, o = {}) {
  if (!tonOn() || document.hidden || !TON.ctx || !TONE[name]) return;
  if (TON.ctx.state !== 'running') {
    // Am Handy kann eine Stimme den Tonausgang anhalten. Ist er gleich wieder da, kommt der Ton noch zum Bild.
    const t = performance.now();
    if (!o.spaet)
      TON.ctx
        .resume?.()
        .then(() => performance.now() - t < 200 && ton(name, { ...o, spaet: true }))
        .catch(() => {});
    return;
  }
  try {
    // Auch wenn gerade jemand spricht: Züge und Schläge bleiben gleich laut (René, 27.12.2026).
    TON.out.gain.setValueAtTime(fxLevel() === 'voll' ? 0.55 : 0.34, TON.ctx.currentTime);
    TONE[name](TON.ctx.currentTime + 0.005 + (o.after || 0) / 1000, o);
  } catch (e) {
    stErr(e, 'Töne');
  }
}
/* Aufsetzen: gezogene Figuren sofort, angetippte und die des Gegners am Ende des Gleitens.
   Ohne Schlag-Effekte ersetzt der Treffer das Aufsetzen, sonst folgt er mit dem Bild. */
const TON_GLEIT = REDUCED ? 0 : 190;
const tonCap = (B, from, to) => !!B[to] || (/p/i.test(B[from] || '') && from[0] !== to[0]);
function tonLand(el, B, from, to, wait) {
  const cap = (el.__tonCap = tonCap(B, from, to));
  // Kuchen und Bärchen sind keine Figuren: Das Naschen klingt wie ein leichter Schlag, ohne Effekt.
  ton((cap && fxLevel() === 'aus') || (mode === 'mini' && naBite(from, to)) ? 'schlag' : 'zug', {
    after: wait,
    val: FX_V[(B[to] || 'p').toLowerCase()] || 1,
  });
}
// Eigener Zug auf dem Brett. Derselbe Zug klingt nicht noch einmal, wenn das Programm ihn übernimmt.
function tonUser(el, from, to, dragged) {
  el.__tonDid = from + to;
  tonLand(el, el.__cgB || {}, from, to, dragged ? 0 : TON_GLEIT);
}
// Jeder andere Zug vorwärts. Sprünge zu einer anderen Stellung und Schritte zurück bleiben still.
function tonBoard(el, old) {
  const [from, to] = el.__cgCfg?.lastMove || [],
    now = el.__cgB || {},
    did = el.__tonDid;
  if (!from || !old[from] || now[from] || !now[to]) return;
  const side = p => p === p.toUpperCase();
  if (side(old[from]) !== side(now[to])) return;
  if ([...new Set([...Object.keys(old), ...Object.keys(now)])].filter(k => old[k] !== now[k]).length > 4) return;
  el.__tonDid = '';
  if (did !== from + to) tonLand(el, old, from, to, TON_GLEIT);
}
// Schlag-Effekt: derselbe Zeitpunkt, dieselbe Stufe und dieselbe Figur wie im Bild
function tonCapture(r, tier, val, col, storm) {
  const full = tier === 3;
  ton('schlag', { val, g: tier === 1 ? 0.75 : 1 });
  if (tier < 2) return;
  ton(TON_FIG[r.piece], { full, col });
  ton('explosion', { full, g: TON_BOOM[r.piece] });
  if (storm) ton('donner');
}
// Browser geben den Ton erst nach einer Berührung oder Taste frei.
for (const ev of ['pointerdown', 'keydown'])
  document.addEventListener(
    ev,
    () => {
      if (TON.ctx?.state !== 'running') tonWake();
    },
    { capture: true, passive: true },
  );
