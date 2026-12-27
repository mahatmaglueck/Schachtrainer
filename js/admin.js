/* Schachtrainer – Verwaltungsseite */
document.addEventListener('DOMContentLoaded', () => {
	const $ = id => document.getElementById(id)
	const btn = $('st-save')
	if (!btn) return
	btn.addEventListener('click', async () => {
		$('st-msg').textContent = 'Speichere …'
		const body = { engine_url: $('st-engine-url').value.trim(), engine_key: $('st-engine-key').value.trim(),
			ai: $('st-ai').checked ? 'on' : 'off', ai_daily_limit: parseInt($('st-ai-limit').value || '100', 10),
			analysis: $('st-an').checked ? 'on' : 'off', tablebase: $('st-tb').checked ? 'on' : 'off', sf_path: $('st-sf').value.trim(), analysis_ms: parseInt($('st-ms').value || '120', 10), analysis_budget: parseInt($('st-budget').value || '240', 10) }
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
	// --- Großmeisterpartien: Bestand anzeigen, Laden starten ---
	let gmTimer
	const gmShow = async start => {
		const el = $('st-gm-res'); if (!el) return
		clearTimeout(gmTimer)
		try {
			const j = start ? await post('/api/admin/gm', { players: start === 'players' ? 1 : 0 })
				: await (await fetch(OC.generateUrl('/apps/schachtrainer/api/admin/gm'), { headers: { requesttoken: OC.requestToken } })).json()
			const have = `${(j.games || 0).toLocaleString('de-DE')} Partien von ${(j.players || 0).toLocaleString('de-DE')} Großmeistern`
			// Ohne FIDE-Liste nennt die Engine den Grund, damit fehlende Länder nicht wie ein Fehler wirken.
			const note = j.note === 'titel' ? '. Die FIDE antwortet gerade nicht. Die Großmeister stammen deshalb aus den Partien, Land und Jahrgang folgen später.'
				: j.note === 'alt' ? '. Die FIDE antwortet gerade nicht. Die bisherige Spielerliste bleibt.' : ''
			$('st-gm-load').disabled = $('st-gm-players').disabled = !!(j.unavailable || j.running)
			el.textContent = j.unavailable === 'old' ? '✗ Diese Engine ist zu alt. Bitte die Schachtrainer Engine aktualisieren.'
				: j.unavailable ? '✗ Keine Engine erreichbar.'
					: j.running ? `${j.msg || 'Wird geladen …'} (${j.progress || 0} %) · ${have}${note}`
						: j.error ? `✗ ${j.error} · ${have}. Ein neuer Start macht dort weiter.`
							: j.games || j.players ? `✓ ${have}${note}` : 'Noch nicht geladen.'
			if (j.running) gmTimer = setTimeout(() => gmShow(false), 5000)
		} catch (err) { el.textContent = '✗ ' + err.message }
	}
	if ($('st-gm-load')) $('st-gm-load').addEventListener('click', () => gmShow('all'))
	if ($('st-gm-players')) $('st-gm-players').addEventListener('click', () => gmShow('players'))
	gmShow(false)
	// --- Weltmeisterschaften: Der Server holt je Aufruf ein paar Dateien, die Seite fragt weiter, bis alles da ist ---
	const wmLoad = async start => {
		const el = $('st-wm-res'), b = $('st-wm-load'); if (!el || !b) return
		const say = (j, busy) => {
			b.hidden = j.have >= j.total
			b.disabled = busy
			el.textContent = j.have >= j.total ? `✓ ${j.have} Weltmeisterschaften`
				: busy ? `Wird geladen … ${j.have} von ${j.total}`
					: j.offline ? '✗ Dieser Server darf nicht ins Internet.'
						: start ? `✗ ${j.have} von ${j.total} geladen. PGN Mentor antwortet gerade nicht. Ein neuer Start macht dort weiter.`
							: j.have ? `${j.have} von ${j.total} geladen.` : 'Noch nicht geladen.'
		}
		const ask = async o => {
			const r = await fetch(OC.generateUrl('/apps/schachtrainer/api/' + (o ? 'admin/wm' : 'wm')), { ...o, headers: { requesttoken: OC.requestToken } })
			if (!r.ok) throw new Error('Fehler ' + r.status)
			return r.json()
		}
		try {
			let j = await ask()
			while (start && j.have < j.total) {
				say(j, true)
				j = await ask({ method: 'POST' })
				if (!j.loaded) break
			}
			say(j, false)
		} catch (err) { b.disabled = false; el.textContent = '✗ ' + err.message }
	}
	if ($('st-wm-load')) $('st-wm-load').addEventListener('click', () => wmLoad(true))
	wmLoad(false)

	// --- Stimmen: Stand beider Teile, auf Wunsch sofort laden ---
	const voicePart = (name, j, later) => {
		const n = (j.count || 0).toLocaleString('de-DE')
		return `${name}: ` + (j.state === 'ready' ? `✓ ${n} Aufnahmen`
			: j.state === 'old' ? `${n} Aufnahmen, neue kommen von selbst` : j.state === 'missing' ? later : 'keine Aufnahmen in diesem Paket')
	}
	const voiceShow = j => {
		const b = $('st-voice-load'), open = [j.board, j.stories].filter(x => ['missing', 'old'].includes(x.state))
		b.hidden = !open.length
		b.disabled = false
		b.textContent = `Jetzt alles laden (${open.reduce((n, x) => n + x.mb, 0)} MB)`
		$('st-voice-res').textContent = (j.error ? `✗ Laden fehlgeschlagen: ${j.error}. ` : '')
			+ voicePart('Brett', j.board, 'kommt in den nächsten Minuten von selbst') + ' · ' + voicePart('Vorlesen', j.stories, 'noch nicht geladen')
	}
	const voiceStatus = async () => {
		const r = await fetch(OC.generateUrl('/apps/schachtrainer/api/admin/voices'), { headers: { requesttoken: OC.requestToken } })
		if (!r.ok) throw new Error('Fehler ' + r.status)
		return r.json()
	}
	if ($('st-voice-load')) {
		voiceStatus().then(voiceShow).catch(err => { $('st-voice-res').textContent = '✗ ' + err.message })
		$('st-voice-load').addEventListener('click', async () => {
			$('st-voice-load').disabled = true
			$('st-voice-res').textContent = 'Lade … das kann ein paar Minuten dauern.'
			try { voiceShow(await post('/api/admin/voices')) } catch (err) {
				// Manche Server beenden lange Anfragen früher, laden aber weiter. Dann entscheidet der Stand.
				try { const j = await voiceStatus(); voiceShow([j.board, j.stories].some(x => x.state === 'missing') ? { ...j, error: 'keine Antwort, lade die Seite in ein paar Minuten neu' } : j) } catch (e) { $('st-voice-res').textContent = '✗ ' + e.message }
			}
		})
	}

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
		let h = `<colgroup><col data-st="key-col"><col data-st="source-col"><col data-st="source-col"><col data-st="edit-col"></colgroup><tr><th data-st="column-heading">Schlüssel</th><th data-st="column-heading">Deutsch</th><th data-st="column-heading">English</th><th data-st="column-heading">${esc(name(lang))}</th></tr>`
		for (const [k, r] of Object.entries(L.t)) {
			const base = r[lang] || '', mine = cur(lang, k)
			if (only && base && !mine) continue
			if (q && ![k, r.de, r.en, base, mine].some(x => (x || '').toLowerCase().includes(q))) continue
			h += `<tr data-st="entry"><td data-st="key-text">${esc(k)}</td><td data-st="translation">${esc(r.de || '')}</td><td data-st="translation">${esc(r.en || '')}</td>`
				+ `<td data-st="editor"><textarea data-k="${esc(k)}" rows="2" data-st="edit-text" data-edited="${!!mine}" placeholder="${esc(base || '— fehlt —')}">${esc(mine)}</textarea></td></tr>`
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
