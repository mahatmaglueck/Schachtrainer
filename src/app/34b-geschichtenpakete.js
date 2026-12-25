/* ================= Nachgeladene Geschichten =================
   Der Server liefert sie geprüft in __NC.packs (lib/Service/StoryFormat.php), geladen werden sie in den persönlichen
   Einstellungen. Hier werden daraus Blätter für Gustavs Narrenkalender, genau wie die eingebauten. Aufbau: inhalte/ANLEITUNG.txt */
const hjPackT = x => ({ de: x.de, en: x[LANG] || x.en });
function hjPackTask(t, x) {
  const say = hjPackT(x.say),
    go = x.button ? hjPackT(x.button) : {};
  const o = { say: say.de, say_en: say.en };
  if (t.type === 'duel') {
    Object.assign(o, { type: 'duel', bot: t.bot, need: t.need });
    if (Object.keys(t.cond || {}).length) o.cond = { ...t.cond };
    if (x.rule) {
      const r = hjPackT(x.rule);
      o.cf = r.de;
      o.cf_en = r.en;
    }
    return o;
  }
  return Object.assign(
    o,
    { type: 'count', n: t.n, goT: go.de, goT_en: go.en },
    t.type === 'tactics'
      ? { m: 'tac', th: t.themes, go: 'taktik' }
      : t.type === 'opening'
        ? { m: 'line', go: 'open', rep: 0 }
        : { m: 'end', go: 'endspiel', eg: t.ending },
  );
}
function hjPackChapter(p) {
  const title = hjPackT(p.title),
    steps = p.steps.map((x, i) => {
      const t = hjPackT(x.title),
        story = hjPackT(x.story),
        s = {
          k: p.id + (i + 1),
          pack: p.id,
          t: t.de,
          t_en: t.en,
          m: x.mentor,
          story: story.de,
          story_en: story.en,
          task: hjPackTask(x.task, x),
        };
      for (const f of ['out', 'outLose', 'outOther'])
        if (x[f]) {
          const o = hjPackT(x[f]);
          s[f] = o.de;
          s[f + '_en'] = o.en;
        }
      if (x.task.type === 'duel') s.nar = p.id;
      return s;
    });
  const [m, d] = p.date.split('-').map(Number);
  return {
    id: p.id,
    pack: true,
    big: !!p.figure,
    d: y => new Date(y, m - 1, d),
    days: p.days,
    ico: esc(p.icon),
    g: p.colors.map(c => ART[c] || ART.gold74),
    t: title.de,
    t_en: title.en,
    steps,
  };
}
function hjPackFigure(f) {
  const say = x => (HJ_DE() ? x.de : x[LANG] || x.en);
  CHARS.push({
    id: f.id,
    e: esc(f.icon),
    n: say(f.name),
    elo: f.elo,
    d: say(f.about),
    ow: f.white,
    ob: f.black,
    bl: Math.max(0.02, Math.min(0.2, 0.3 - f.elo / 5000)),
    ms: 500,
    hid: true,
  });
  HJ_PORT.push(f.id);
}
function hjPacks() {
  const out = [];
  for (const p of window.__NC?.packs || [])
    try {
      const c = hjPackChapter(p),
        bot = p.steps.at(-1).task.bot;
      // Kommt eine Geschichte später fest in die App, gilt die eingebaute. Unbekannte Gegner hießen: nicht spielbar.
      if (
        [...HNAR, ...out].some(x => x.id === c.id) ||
        c.steps.some(s => hjStep(s.k)) ||
        (p.figure && CHARS.some(x => x.id === p.figure.id)) ||
        (p.figure?.id !== bot && !CHARS.some(x => x.id === bot))
      )
        continue;
      if (p.figure) hjPackFigure(p.figure);
      const dir = window.__NC.pack + p.id + '/';
      for (const [f, sum] of Object.entries(p.files)) {
        const [name, type] = f.split('.');
        if (type === 'jpg') HJ_PICS[name] = `${dir}${f}?v=${sum}`;
        // Diese Geschichten sind bisher nur auf Deutsch gesprochen.
        else if (type === 'mp3' && LANG === 'de') {
          VL_FILES[name] = sum;
          VL_DIR[name] = dir;
        }
      }
      p.steps.forEach((x, i) => {
        if (!x.talk) return;
        const say = (HJ_DS[p.id + (i + 1)] = {});
        for (const f of ['start', 'win', 'lose']) {
          const v = hjPackT(x.talk[f]);
          say[f] = [v.de];
          say[f + '_en'] = [v.en];
        }
      });
      out.push(c);
    } catch (e) {
      stErr(e, 'Geschichte ' + p?.id);
    }
  return out;
}
