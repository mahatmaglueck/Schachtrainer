/* ===== Server-Modus: Claude über den eigenen Server (API-Schlüssel bleibt auf dem Server) ===== */
window.__SERVER = true;
window.__claudeUsage = {in: 0, out: 0};
async function serverSample(input, opts) {
  opts = opts || {};
  const messages = typeof input == 'string' ? [{role: 'user', content: input}] : input.map(m => ({role: m.role, content: m.content}));
  const tools = (opts.tools || []).map(t => ({name: t.name, description: t.description || '', input_schema: t.inputSchema || {type: 'object'}}));
  for (let round = 0; round < 6; round++) {
    const r = await fetch('api/claude', {method: 'POST', credentials: 'same-origin', headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({messages, tools, lang: typeof LANG == 'undefined' ? 'de' : LANG}), signal: opts.signal});
    if (!r.ok) {
      const j = await r.json().catch(() => ({}));
      const err = new Error(j.message || 'Claude-Fehler'); err.code = j.code || (r.status == 401 ? 'not_granted' : 'unavailable'); throw err;
    }
    const d = await r.json();
    if (d.usage) { window.__claudeUsage.in += d.usage.input_tokens || 0; window.__claudeUsage.out += d.usage.output_tokens || 0; }
    if (d.stop_reason == 'tool_use') {
      messages.push({role: 'assistant', content: d.content});
      const results = [];
      for (const b of d.content.filter(b => b.type == 'tool_use')) {
        const tool = (opts.tools || []).find(t => t.name == b.name);
        try {
          if (!tool) throw new Error('Unbekanntes Tool');
          const out = await tool.execute(b.input || {});
          results.push({type: 'tool_result', tool_use_id: b.id, content: JSON.stringify(out)});
        } catch (e) { results.push({type: 'tool_result', tool_use_id: b.id, content: String(e && e.message || e), is_error: true}); }
      }
      messages.push({role: 'user', content: results});
      continue;
    }
    const text = (d.content || []).filter(b => b.type == 'text').map(b => b.text).join('');
    if (opts.onText) opts.onText({text, delta: text});
    return {text, truncated: d.stop_reason == 'max_tokens', modelApplied: d.model, usage: d.usage};
  }
  const err = new Error('Zu viele Tool-Runden'); err.code = 'unavailable'; throw err;
}
if (!window.claude) window.claude = {use: async n => {
  if (n != 'sample') return null;
  try { const r = await fetch('api/me', {credentials: 'same-origin'}); const j = await r.json(); return j.claude && j.claude.enabled ? serverSample : null; }
  catch (e) { return null; }
}};
