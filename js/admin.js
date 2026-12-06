/* Schachtrainer – Verwaltungsseite */
document.addEventListener('DOMContentLoaded', () => {
	const $ = id => document.getElementById(id)
	const btn = $('st-save')
	if (!btn) return
	btn.addEventListener('click', async () => {
		$('st-msg').textContent = 'Speichere …'
		const body = { engine_url: $('st-engine-url').value.trim(), engine_key: $('st-engine-key').value.trim(),
			ai: $('st-ai').checked ? 'on' : 'off', ai_daily_limit: parseInt($('st-ai-limit').value || '100', 10) }
		try {
			const r = await fetch(OC.generateUrl('/apps/schachtrainer/api/admin/settings'), {
				method: 'PUT', headers: { 'Content-Type': 'application/json', requesttoken: OC.requestToken }, body: JSON.stringify(body) })
			const j = await r.json()
			if (!r.ok) throw new Error(j.detail || ('Fehler ' + r.status))
			$('st-engine-key').value = ''
			const e = j.engine || {}
			$('st-msg').textContent = !body.engine_url ? (e.remote ? `Gespeichert ✓ – die Engine dieser Nextcloud wird genutzt (Maia: ${e.maia ? 'ja' : 'nein'})` : 'Gespeichert ✓ (ohne Engine)')
				: e.remote ? `Gespeichert ✓ – Engine erreichbar (Maia: ${e.maia ? 'ja' : 'nein'}, Limit: ${e.limits ? e.limits.moves + ' Züge / ' + e.limits.builds + ' Bots pro Tag' : '?'})`
					: 'Gespeichert – Engine NICHT erreichbar: ' + (e.error || 'unbekannt')
		} catch (err) { $('st-msg').textContent = 'Fehler: ' + err.message }
	})
})
