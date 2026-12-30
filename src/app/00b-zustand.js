/* ================= Zustand, nach dem der erste Teil fragt =================
   Diese Seiten lädt der Browser erst nach „Heute“ (SPAET in src/build.py). Der Kern fragt aber schon vorher, ob dort gerade
   etwas läuft, zum Beispiel beim Wechsel der Ansicht. Deshalb steht ihr Zustand hier und alles Übrige in ihrer eigenen Datei. */
// Gegner vorbereiten (08) und Trainergespräch
const PR = { c: null, data: null, g: new Chess(), redo: [], mode: 'explore', drill: null, q: null };
const TS = { msgs: [], busy: false, mode: 'prep', max: 45000, stop: null };
// Taktik und Lernkarten (10)
const TC = {
  p: null,
  g: new Chess(),
  sol: [],
  step: 0,
  state: 'idle',
  hinted: false,
  help: false,
  msg: '',
  theme: ls.get('ot-tth', ''),
  level: 'auto',
  len: 0,
  info: null,
  arrow: null,
};
// Die Aufgabe weglegen, bevor eine andere kommt. Die neue Nummer entwertet alles, was für die alte noch unterwegs ist.
function tacLeer() {
  TC.request = (TC.request || 0) + 1;
  TC.p = null;
  TC.state = 'idle';
  TC.busy = TC.done = false;
}
// Meine Partien (18b)
const PV = { on: false, open: false, sel: null, y: 0, back: null };
// Reihen der Reise (43b)
const JR = { at: {}, shelf: {}, drawn: '', lehre: false };
// Nachbesprechung (55)
let RN = null,
  rnEpoch = 0;
// Endspiel gegen die Uhr (62)
let timedEnd = null;
// Großmeisterpartien (64)
let GMR = null,
  gmEpoch = 0;
// Sprechverlauf (71f)
const SV = { key: null, L: [], jetzt: {}, co: null, flug: '', n: 0, bild: '' };
