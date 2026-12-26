/* Schachtrainer – Neue Geschichten auf beiden Einstellungsseiten. Knöpfe zum Laden gibt es nur in der Verwaltung (data-load). */
(function () {
	const box = document.getElementById('stp-packs')
	if (!box) return
	const list = document.getElementById('stp-packs-list'), note = document.getElementById('stp-packs-state')
	const manage = 'load' in box.dataset
	const day = date => new Date(2023, date.slice(0, 2) - 1, +date.slice(3)).toLocaleDateString('de-DE', { day: 'numeric', month: 'long' })
	const show = j => {
		list.replaceChildren(...j.stories.map(s => {
			const li = document.createElement('li'), text = document.createElement('span'), name = document.createElement('b')
			name.textContent = s.title
			text.append(name, ` ab ${day(s.date)}`)
			li.append(text)
			if (manage && ['missing', 'old'].includes(s.state) && !j.offline) {
				const b = document.createElement('button')
				b.type = 'button'
				b.textContent = `${s.state === 'old' ? 'Aktualisieren' : 'Laden'} (${s.mb.toLocaleString('de-DE')} MB)`
				b.setAttribute('aria-label', `${s.title}: ${b.textContent}`)
				b.onclick = () => load(s)
				li.append(b)
			} else {
				const state = document.createElement('span')
				state.textContent = { ready: '✓ Geladen', app: 'Braucht ein Update der App', old: '✓ Geladen' }[s.state] || 'Nicht geladen'
				li.append(state)
			}
			return li
		}))
		note.textContent = j.error ? 'Das Laden hat nicht geklappt. Versuche es noch einmal.'
			: j.offline ? 'Dieser Server darf nicht ins Internet. Deshalb gibt es hier keine neuen Geschichten.'
				: j.failed ? 'Neue Geschichten lassen sich gerade nicht abrufen. Versuche es später noch einmal.'
					: j.stories.length ? '' : 'Im Moment gibt es keine neuen Geschichten.'
	}
	const ask = async (path, options = {}) => {
		try {
			const r = await fetch(OC.generateUrl('/apps/schachtrainer' + path), { ...options, headers: { 'Content-Type': 'application/json', requesttoken: OC.requestToken } })
			if (!r.ok) throw new Error(String(r.status))
			const j = await r.json()
			show(j)
			return j
		} catch (e) {
			note.textContent = 'Der Stand lässt sich gerade nicht abrufen.'
			list.querySelectorAll('button').forEach(b => { b.disabled = false })
		}
	}
	const load = async s => {
		list.querySelectorAll('button').forEach(b => { b.disabled = true })
		note.textContent = `„${s.title}“ wird geladen …`
		const j = await ask('/api/admin/stories/' + s.id, { method: 'POST' })
		if (j && !j.error) note.textContent = `„${s.title}“ ist da. Alle hier finden die Geschichte ab dem ${day(s.date)} in Gustavs Narrenkalender.`
	}
	ask('/api/stories')
})()
