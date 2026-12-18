/* SPDX-License-Identifier: AGPL-3.0-or-later
   1.77.0: Smart Picker „Schachpartie“ (z. B. „/“ in Talk). Ohne Vue und ohne Bundler:
   Nextcloud liest eigene Auswahlen aus window._vue_richtext_custom_picker_elements.
   Ergebnis ist der Partie-Link; daraus wird in Talk die Brett-Karte (MatchReferenceProvider). */
(function () {
	'use strict'
	const ID = 'schachtrainer-match'
	const TX = /*TEXTS*/
	const lang = (document.documentElement.lang || 'de').slice(0, 2).toLowerCase()
	const t = (k, v) => {
		const e = TX[k] || {}
		let s = e[lang] || e.en || e.de || k
		for (const [a, b] of Object.entries(v || {})) s = s.split('{' + a + '}').join(b)
		return s
	}
	const root = () => (window.OC && OC.webroot) || ''
	const url = p => (window.OC && OC.generateUrl ? OC.generateUrl(p) : root() + '/index.php' + p)
	const token = () => (window.OC && OC.requestToken) || document.head.dataset.requesttoken || ''
	async function call(path, opt) {
		const r = await fetch(url('/apps/schachtrainer' + path), Object.assign({ credentials: 'same-origin', headers: { 'Content-Type': 'application/json', requesttoken: token() } }, opt || {}))
		const j = await r.json().catch(() => ({}))
		if (!r.ok) throw Object.assign(new Error(j.detail || t('pick.failed')), { status: r.status })
		return j
	}
	const h = (tag, attrs, ...kids) => {
		const e = document.createElement(tag)
		for (const [k, v] of Object.entries(attrs || {})) {
			if (k === 'text') e.textContent = v
			else if (k.startsWith('on')) e.addEventListener(k.slice(2), v)
			else if (v !== false && v != null) e.setAttribute(k, v === true ? '' : v)
		}
		kids.flat().forEach(c => c && e.appendChild(c))
		return e
	}
	// Die Auswahl: offene Herausforderung oder Gegner aus der Namensliste, dazu die Farbe.
	function render(el) {
		const S = { mode: 'pick', pick: null, color: 'r', busy: false, res: [] }
		// Bewusst kein <form>: ein natives „submit“ würde bis zu Nextcloud durchlaufen und dort einen leeren Link einfügen.
		const box = h('div', { class: 'stpick', role: 'group', 'aria-label': t('pick.title') })
		const msg = h('p', { class: 'stpick-msg', role: 'status', 'aria-live': 'polite' })
		const list = h('div', { class: 'stpick-res', role: 'listbox', 'aria-label': t('pick.people') })
		const q = h('input', { type: 'search', class: 'stpick-q', placeholder: t('pick.search'), 'aria-label': t('pick.search'), autocomplete: 'off' })
		const who = h('div', { class: 'stpick-who', hidden: false }, q, list)
		const go = h('button', { type: 'button', class: 'stpick-go', text: t('pick.create'), onclick: () => create() })
		const modeRadio = (v, label, hint) => h('label', { class: 'stpick-opt' },
			h('input', { type: 'radio', name: 'stpick-mode', value: v, checked: v === 'pick', onchange: () => { S.mode = v; who.hidden = v !== 'pick'; sync(); if (v === 'pick') q.focus() } }),
			h('span', {}, h('b', { text: label }), h('small', { text: hint })))
		const colorSel = h('select', { class: 'stpick-col', 'aria-label': t('pick.color'), onchange: e => { S.color = e.target.value } },
			...[['r', t('pick.random')], ['w', t('pick.white')], ['b', t('pick.black')]].map(([v, l]) => h('option', { value: v, text: l })))
		box.append(
			h('h3', { text: t('pick.title') }),
			h('fieldset', { class: 'stpick-set' }, h('legend', { text: t('pick.who') }), modeRadio('open', t('pick.open'), t('pick.week')), modeRadio('pick', t('pick.choose'), t('pick.chooseHint')), who),
			h('label', { class: 'stpick-row' }, h('span', { text: t('pick.color') }), colorSel),
			msg,
			h('div', { class: 'stpick-btns' }, h('button', { type: 'button', class: 'stpick-cancel', text: t('pick.cancel'), onclick: () => box.dispatchEvent(new CustomEvent('cancel')) }), go))
		function sync() { go.textContent = S.mode === 'open' ? t('pick.open') : t('pick.create') + (S.pick ? ' · ' + S.pick.name : '')
   go.disabled = S.busy || (S.mode === 'pick' && !S.pick) }
		function show() {
			list.replaceChildren(...S.res.map(u => h('button', { type: 'button', role: 'option', class: 'stpick-u' + (S.pick && S.pick.id === u.id ? ' on' : ''), 'aria-selected': String(!!(S.pick && S.pick.id === u.id)), text: u.name, onclick: () => { S.pick = u; show(); sync() } })))
			if (!S.res.length && q.value.trim().length >= 2) list.append(h('small', { text: t('pick.nobody') }))
		}
		let tm = null, seq = 0
		q.addEventListener('input', () => {
			clearTimeout(tm)
   const n = ++seq
   S.pick = null; S.res = []; list.replaceChildren(); msg.textContent = ''; sync()
			tm = setTimeout(async () => {
				const v = q.value.trim()
				if (v.length < 2) { S.res = []; show(); return }
				try { const r = await call('/api/players?q=' + encodeURIComponent(v)); if (n === seq) { S.res = Array.isArray(r) ? r : []; show() } } catch (e) { if (n === seq) { S.res = []; list.replaceChildren(); msg.textContent = t('pick.searchError') } }
			}, 250)
		})
		async function create() {
			if (S.busy || (S.mode === 'pick' && !S.pick)) return
			S.busy = true; sync(); msg.textContent = t('pick.sending')
			try {
				const d = await call('/api/matches', { method: 'POST', body: JSON.stringify({ opponent: S.mode === 'pick' ? S.pick.id : '', color: S.color }) })
				msg.textContent = ''
				box.dispatchEvent(new CustomEvent('submit', { detail: d.link }))
			} catch (err) {
				msg.textContent = err.status === 404 ? t('pick.missing') : (err.message || t('pick.failed'))
				S.busy = false; sync()
			}
		}
		sync()
		el.replaceChildren(box)
		setTimeout(() => { const r = box.querySelector('input[type=radio]:checked'); if (r) r.focus() }, 0)
		return { element: box, object: null }
	}
	const reg = window._vue_richtext_custom_picker_elements = window._vue_richtext_custom_picker_elements || {}
	if (!reg[ID]) reg[ID] = { id: ID, callback: render, onDestroy: () => {}, size: 'normal' }
	window.__stPickRender = render
})()
