/* Schachtrainer – Verwaltungsseite */
document.addEventListener('DOMContentLoaded', () => {
	const $ = id => document.getElementById(id)
	const btn = $('st-save')
	if (!btn) return
	btn.addEventListener('click', async () => {
		$('st-msg').textContent = 'Speichere …'
		const body = { engine_url: $('st-engine-url').value.trim(), engine_key: $('st-engine-key').value.trim(),
			ai: $('st-ai').checked ? 'on' : 'off', ai_daily_limit: parseInt($('st-ai-limit').value || '100', 10),
			analysis: $('st-an').checked ? 'on' : 'off', sf_path: $('st-sf').value.trim(), analysis_ms: parseInt($('st-ms').value || '120', 10), analysis_budget: parseInt($('st-budget').value || '240', 10) }
		try {
			const r = await fetch(OC.generateUrl('/apps/schachtrainer/api/admin/settings'), {
				method: 'PUT', headers: { 'Content-Type': 'application/json', requesttoken: OC.requestToken }, body: JSON.stringify(body) })
			const j = await r.json()
			if (!r.ok) throw new Error(j.detail || ('Fehler ' + r.status))
			$('st-engine-key').value = ''
			const a = j.analysis || {}
			$('st-an-status').innerHTML = '<strong></strong>'
			$('st-an-status').firstChild.textContent = a.backend === 'local' ? `✓ Stockfish auf diesem Server: ${a.name || 'gefunden'} (${a.path})`
				: a.backend === 'engine' ? '✓ Kein lokales Stockfish – die Schachtrainer Engine wertet aus.'
					: a.backend === 'off' ? 'Ausgeschaltet.' : '✗ Kein Stockfish gefunden und keine Engine eingerichtet.'
			const e = j.engine || {}
			if (j.diag) { $('st-engine-res').textContent = (j.diag.ok ? '✓ ' : '✗ ') + j.diag.msg }
			$('st-msg').textContent = !body.engine_url ? (e.remote ? `Gespeichert ✓ – die Engine dieser Nextcloud wird genutzt (Maia: ${e.maia ? 'ja' : 'nein'})` : 'Gespeichert ✓ (ohne Engine)')
				: e.remote ? `Gespeichert ✓ – Engine erreichbar (Maia: ${e.maia ? 'ja' : 'nein'}, Limit: ${e.limits ? e.limits.moves + ' Züge / ' + e.limits.builds + ' Bots pro Tag' : '?'})`
					: 'Gespeichert – Engine NICHT erreichbar: ' + (e.error || 'unbekannt')
		} catch (err) { $('st-msg').textContent = 'Fehler: ' + err.message }
	})

	// --- Verbindungstest Engine ---
	const post = (u, b) => fetch(OC.generateUrl('/apps/schachtrainer' + u), { method: 'POST', headers: { 'Content-Type': 'application/json', requesttoken: OC.requestToken }, body: JSON.stringify(b || {}) }).then(r => r.json())
	const et = $('st-engine-test')
	if (et) et.addEventListener('click', async () => {
		$('st-engine-res').textContent = 'Teste …'
		try {
			const j = await post('/api/admin/test-engine', { engine_url: $('st-engine-url').value.trim(), engine_key: $('st-engine-key').value.trim() })
			$('st-engine-res').textContent = (j.ok ? '✓ ' : '✗ ') + (j.msg || 'Unbekannt')
		} catch (err) { $('st-engine-res').textContent = '✗ ' + err.message }
	})
	// --- KI-Status und Test ---
	const aiS = async () => {
		const el = $('st-ai-status'); if (!el) return
		try {
			const r = await fetch(OC.generateUrl('/apps/schachtrainer/api/admin/ai-status'), { headers: { requesttoken: OC.requestToken } })
			const j = await r.json()
			const link = OC.generateUrl('/settings/admin/ai')
			el.innerHTML = '<strong></strong>'
			el.firstChild.textContent = !j.on ? 'KI-Trainer ist hier ausgeschaltet.'
				: j.available ? `✓ KI verbunden: ${j.provider}${j.model ? ' (Modell ' + j.model + ')' : ''}`
					: '✗ In dieser Nextcloud ist keine KI für Text eingerichtet. '
			if (j.on && !j.available) { const a = document.createElement('a'); a.href = link; a.textContent = 'Jetzt einrichten (Künstliche Intelligenz) →'; a.style.textDecoration = 'underline'; el.appendChild(a) }
		} catch (err) { el.textContent = 'KI-Status unbekannt: ' + err.message }
	}
	aiS()
	const at = $('st-ai-test')
	if (at) at.addEventListener('click', async () => {
		$('st-ai-res').textContent = 'Frage die KI … (das erste Mal kann es dauern)'
		try {
			const j = await post('/api/admin/test-ai')
			$('st-ai-res').textContent = j.ok ? `✓ Antwort nach ${j.seconds} s: „${j.reply}“` : `✗ Keine Antwort (${j.seconds} s): ${j.reply || 'leer'}`
		} catch (err) { $('st-ai-res').textContent = '✗ ' + err.message }
	})

	// --- Übersetzungstabelle ---
	const L = window.ST_L10N
	const tab = $('st-l10n')
	if (!L || !tab) return
	let over = {}
	try { over = JSON.parse($('st-l10n-over').textContent || '{}') || {} } catch (e) {}
	const sel = $('st-l10n-lang')
	const name = l => (L.t['lang.name'] || {})[l] || l
	sel.innerHTML = L.langs.filter(l => l !== 'de').map(l => `<option value="${l}">${name(l)}</option>`).join('')
	const userLang = (document.documentElement.lang || 'en').slice(0, 2)
	if (L.langs.includes(userLang) && userLang !== 'de') sel.value = userLang
	const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
	const edits = {}
	const cur = (lang, k) => (edits[lang] && k in edits[lang]) ? edits[lang][k] : ((over[lang] || {})[k] ?? '')
	function render() {
		const lang = sel.value, q = $('st-l10n-q').value.trim().toLowerCase(), only = $('st-l10n-only').checked
		let h = `<colgroup><col style="width:14%"><col style="width:27%"><col style="width:27%"><col style="width:32%"></colgroup><tr><th style="text-align:left;padding:6px">Schlüssel</th><th style="text-align:left;padding:6px">Deutsch</th><th style="text-align:left;padding:6px">English</th><th style="text-align:left;padding:6px">${esc(name(lang))}</th></tr>`
		for (const [k, r] of Object.entries(L.t)) {
			const base = r[lang] || '', mine = cur(lang, k)
			if (only && base && !mine) continue
			if (q && ![k, r.de, r.en, base, mine].some(x => (x || '').toLowerCase().includes(q))) continue
			h += `<tr style="border-top:1px solid var(--color-border)"><td style="padding:6px;font-size:12px;color:var(--color-text-maxcontrast);white-space:normal;word-break:break-all;vertical-align:top">${esc(k)}</td><td style="padding:6px;white-space:normal;vertical-align:top">${esc(r.de || '')}</td><td style="padding:6px;white-space:normal;vertical-align:top">${esc(r.en || '')}</td>`
				+ `<td style="padding:4px;vertical-align:top"><textarea data-k="${esc(k)}" rows="2" style="width:100%;${mine ? 'border-color:var(--color-primary-element)' : ''}" placeholder="${esc(base || '— fehlt —')}">${esc(mine)}</textarea></td></tr>`
		}
		tab.innerHTML = h
		tab.querySelectorAll('textarea').forEach(t => t.addEventListener('input', () => { (edits[sel.value] ||= {})[t.dataset.k] = t.value }))
	}
	sel.addEventListener('change', render)
	$('st-l10n-q').addEventListener('input', render)
	$('st-l10n-only').addEventListener('change', render)
	render()
	const changes = lang => { const m = { ...(over[lang] || {}), ...(edits[lang] || {}) }; return Object.entries(m).filter(([k, v]) => v && v.trim()) }
	$('st-l10n-save').addEventListener('click', async () => {
		const lang = sel.value
		$('st-l10n-msg').textContent = 'Speichere …'
		try {
			const r = await fetch(OC.generateUrl('/apps/schachtrainer/api/admin/l10n'), { method: 'PUT', headers: { 'Content-Type': 'application/json', requesttoken: OC.requestToken }, body: JSON.stringify({ lang, items: edits[lang] || {} }) })
			const j = await r.json()
			if (!r.ok) throw new Error(j.detail || ('Fehler ' + r.status))
			over[lang] = Object.fromEntries(changes(lang)); edits[lang] = {}
			$('st-l10n-msg').textContent = `Gespeichert ✓ – ${j.count} eigene Übersetzung(en) für ${name(lang)}. Gilt nach dem Neuladen der App.`
			render()
		} catch (e) { $('st-l10n-msg').textContent = 'Fehler: ' + e.message }
	})
	const csvq = v => '"' + String(v).replace(/"/g, '""') + '"'
	$('st-l10n-csv').addEventListener('click', () => {
		const lang = sel.value, rows = changes(lang)
		if (!rows.length) { $('st-l10n-msg').textContent = 'Noch keine Änderungen für diese Sprache.'; return }
		const csv = 'key,' + lang + '\n' + rows.map(([k, v]) => csvq(k) + ',' + csvq(v)).join('\n') + '\n'
		const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'schachtrainer-' + lang + '.csv'; a.click()
	})
	$('st-l10n-gh').addEventListener('click', e => {
		const lang = sel.value, rows = changes(lang)
		const body = `Verbesserte Übersetzung (${name(lang)}):\n\n| key | ${lang} |\n|---|---|\n` + rows.slice(0, 60).map(([k, v]) => `| ${k} | ${v.replace(/\|/g, '\\|').replace(/\n/g, ' ')} |`).join('\n') + (rows.length > 60 ? `\n\n(+${rows.length - 60} weitere – bitte die CSV anhängen)` : '')
		e.currentTarget.href = 'https://github.com/mahatmaglueck/Schachtrainer/issues/new?title=' + encodeURIComponent('Übersetzung: ' + name(lang)) + '&body=' + encodeURIComponent(body)
	})
})
