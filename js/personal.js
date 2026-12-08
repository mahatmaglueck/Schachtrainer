/* Schachtrainer – persönliche Einstellungen: jede Änderung wird sofort gespeichert */
(function () {
	const root = document.getElementById('schachtrainer-personal')
	if (!root) return
	const msg = document.getElementById('stp-msg')
	let t = 0
	const save = async (el) => {
		const k = el.dataset.k
		const v = el.type === 'checkbox' ? (el.checked ? '1' : '0') : el.value.trim()
		msg.textContent = 'Speichere …'
		try {
			const r = await fetch(OC.generateUrl('/apps/schachtrainer/api/ui'), {
				method: 'PUT', headers: { 'Content-Type': 'application/json', requesttoken: OC.requestToken }, body: JSON.stringify({ [k]: v }) })
			const j = await r.json()
			if (!r.ok) throw new Error(j.detail || ('Fehler ' + r.status))
			msg.textContent = 'Gespeichert ✓'
		} catch (e) { msg.textContent = 'Nicht gespeichert: ' + e.message }
	}
	root.querySelectorAll('[data-k]').forEach(el => {
		if (el.type === 'text') el.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => save(el), 700) })
		else el.addEventListener('change', () => save(el))
	})
})()
