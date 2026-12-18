/* SPDX-License-Identifier: AGPL-3.0-or-later
   1.77.0: Smart Picker „Schachpartie“ (z. B. „/“ in Talk). Ohne Vue und ohne Bundler:
   Nextcloud liest eigene Auswahlen aus window._vue_richtext_custom_picker_elements.
   Ergebnis ist der Partie-Link; daraus wird in Talk die Brett-Karte (MatchReferenceProvider). */
(function () {
	'use strict'
	const ID = 'schachtrainer-match'
	const TX = {"pick.title":{"de":"Schachpartie","en":"Chess game","es":"Partida de ajedrez","fr":"Partie d’échecs","pt":"Partida de xadrez","zh":"国际象棋对局","ru":"Шахматная партия","nl":"Schaakpartij","it":"Partita a scacchi","pl":"Partia szachów","ja":"チェスの対局"},"pick.who":{"de":"Wer spielt mit?","en":"Who plays?","es":"¿Quién juega?","fr":"Qui joue ?","pt":"Quem joga?","zh":"谁来下？","ru":"Кто играет?","nl":"Wie speelt mee?","it":"Chi gioca?","pl":"Kto gra?","ja":"誰と対局する？"},"pick.open":{"de":"Offene Herausforderung","en":"Open challenge","es":"Desafío abierto","fr":"Défi ouvert","pt":"Desafio aberto","zh":"公开挑战","ru":"Открытый вызов","nl":"Open uitdaging","it":"Sfida aperta","pl":"Otwarte wyzwanie","ja":"オープンな挑戦"},"pick.openHint":{"de":"Wer im Chat zuerst auf die Karte tippt, spielt mit.","en":"Whoever in the chat taps the card first plays.","es":"Juega quien primero toque la tarjeta en el chat.","fr":"La première personne du chat qui touche la carte joue.","pt":"Joga quem tocar primeiro no cartão do chat.","zh":"聊天中第一个点击卡片的人参加对局。","ru":"Играет тот, кто первым нажмёт на карточку в чате.","nl":"Wie in de chat als eerste op de kaart tikt, speelt mee.","it":"Gioca chi tocca per primo la scheda nella chat.","pl":"Gra ten, kto pierwszy dotknie karty w czacie.","ja":"チャットで最初にカードをタップした人が対局します。"},"pick.choose":{"de":"Gegner auswählen","en":"Choose opponent","es":"Elegir rival","fr":"Choisir l’adversaire","pt":"Escolher adversário","zh":"选择对手","ru":"Выбрать соперника","nl":"Tegenstander kiezen","it":"Scegli l’avversario","pl":"Wybierz przeciwnika","ja":"相手を選ぶ"},"pick.chooseHint":{"de":"Nur diese Person kann mitspielen.","en":"Only this person can play.","es":"Solo esta persona puede jugar.","fr":"Seule cette personne peut jouer.","pt":"Só esta pessoa pode jogar.","zh":"只有此人可以参加。","ru":"Играть может только этот человек.","nl":"Alleen deze persoon kan meespelen.","it":"Solo questa persona può giocare.","pl":"Tylko ta osoba może zagrać.","ja":"この人だけが対局できます。"},"pick.search":{"de":"Namen suchen …","en":"Search names …","es":"Buscar nombres…","fr":"Rechercher un nom…","pt":"Procurar nomes…","zh":"搜索姓名……","ru":"Поиск по имени…","nl":"Namen zoeken …","it":"Cerca nomi…","pl":"Szukaj nazw…","ja":"名前を検索…"},"pick.people":{"de":"Gefundene Personen","en":"People found","es":"Personas encontradas","fr":"Personnes trouvées","pt":"Pessoas encontradas","zh":"找到的人","ru":"Найденные люди","nl":"Gevonden personen","it":"Persone trovate","pl":"Znalezione osoby","ja":"見つかった人"},"pick.nobody":{"de":"Niemand gefunden.","en":"Nobody found.","es":"No se encontró a nadie.","fr":"Personne trouvé.","pt":"Ninguém encontrado.","zh":"未找到任何人。","ru":"Никого не найдено.","nl":"Niemand gevonden.","it":"Nessuno trovato.","pl":"Nikogo nie znaleziono.","ja":"見つかりませんでした。"},"pick.color":{"de":"Deine Farbe","en":"Your colour","es":"Tu color","fr":"Ta couleur","pt":"A tua cor","zh":"你的颜色","ru":"Твой цвет","nl":"Jouw kleur","it":"Il tuo colore","pl":"Twój kolor","ja":"自分の色"},"pick.random":{"de":"Zufällig","en":"Random","es":"Al azar","fr":"Au hasard","pt":"Aleatória","zh":"随机","ru":"Случайно","nl":"Willekeurig","it":"Casuale","pl":"Losowo","ja":"ランダム"},"pick.white":{"de":"Weiß","en":"White","es":"Blancas","fr":"Blancs","pt":"Brancas","zh":"白方","ru":"Белые","nl":"Wit","it":"Bianco","pl":"Białe","ja":"白"},"pick.black":{"de":"Schwarz","en":"Black","es":"Negras","fr":"Noirs","pt":"Pretas","zh":"黑方","ru":"Чёрные","nl":"Zwart","it":"Nero","pl":"Czarne","ja":"黒"},"pick.create":{"de":"Partie erstellen","en":"Create game","es":"Crear partida","fr":"Créer la partie","pt":"Criar partida","zh":"创建对局","ru":"Создать партию","nl":"Partij maken","it":"Crea partita","pl":"Utwórz partię","ja":"対局を作成"},"pick.cancel":{"de":"Abbrechen","en":"Cancel","es":"Cancelar","fr":"Annuler","pt":"Cancelar","zh":"取消","ru":"Отмена","nl":"Annuleren","it":"Annulla","pl":"Anuluj","ja":"キャンセル"},"pick.sending":{"de":"Wird erstellt …","en":"Creating …","es":"Creando…","fr":"Création…","pt":"A criar…","zh":"正在创建……","ru":"Создаётся…","nl":"Wordt gemaakt …","it":"Creazione…","pl":"Tworzenie…","ja":"作成中…"},"pick.failed":{"de":"Die Partie konnte nicht erstellt werden. Bitte versuche es erneut.","en":"The game could not be created. Please try again.","es":"No se pudo crear la partida. Inténtalo de nuevo.","fr":"La partie n’a pas pu être créée. Réessaie.","pt":"Não foi possível criar a partida. Tenta de novo.","zh":"无法创建对局。请重试。","ru":"Не удалось создать партию. Попробуй ещё раз.","nl":"De partij kon niet worden gemaakt. Probeer het opnieuw.","it":"Non è stato possibile creare la partita. Riprova.","pl":"Nie udało się utworzyć partii. Spróbuj ponownie.","ja":"対局を作成できませんでした。もう一度お試しください。"},"pick.missing":{"de":"Der Schachtrainer ist für dich nicht verfügbar.","en":"Schachtrainer is not available for you.","es":"Schachtrainer no está disponible para ti.","fr":"Schachtrainer n’est pas disponible pour toi.","pt":"O Schachtrainer não está disponível para ti.","zh":"你无法使用 Schachtrainer。","ru":"Schachtrainer для тебя недоступен.","nl":"Schachtrainer is voor jou niet beschikbaar.","it":"Schachtrainer non è disponibile per te.","pl":"Schachtrainer nie jest dla ciebie dostępny.","ja":"Schachtrainer はご利用いただけません。"},"pick.week":{"de":"Mit Link für Berechtigte 7 Tage offen.","en":"Open to eligible people with the link for 7 days.","es":"Con enlace para personas autorizadas durante 7 días.","fr":"Ouvert 7 jours aux personnes autorisées avec le lien.","pt":"Aberto por 7 dias para quem tem o link e permissão.","zh":"持链接且有权限者可在7天内加入。","ru":"По ссылке с правом доступа в течение 7 дней.","nl":"7 dagen open voor bevoegden met de link.","it":"Aperta per 7 giorni a chi ha il link e i permessi.","pl":"Przez 7 dni dla uprawnionych osób z linkiem.","ja":"リンクと権限のある人は7日間参加可能。"},"pick.searchError":{"de":"Suche fehlgeschlagen. Versuche es erneut.","en":"Search failed. Try again.","es":"Error de búsqueda. Inténtalo de nuevo.","fr":"Échec de la recherche. Réessaie.","pt":"A pesquisa falhou. Tenta novamente.","zh":"搜索失败，请重试。","ru":"Ошибка поиска. Повтори попытку.","nl":"Zoeken mislukt. Probeer opnieuw.","it":"Ricerca fallita. Riprova.","pl":"Wyszukiwanie nie powiodło się. Spróbuj ponownie.","ja":"検索に失敗しました。再試行してください。"}}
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
