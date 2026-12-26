/* Schachtrainer – persönliche Einstellungen: Benachrichtigungen gesammelt speichern */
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
	const $ = id => document.getElementById(id)
	const language = $('stp-lang').value || document.documentElement.lang || 'de'
	const lang = language.toLowerCase().split(/[-_]/)[0]
	const T = (key, vars = {}) => {
		const row = window.ST_L10N.t[key] || {}
		return (row[lang] || row.en || row.de || key).replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? _)
	}
	const esc = value => {
		const span = document.createElement('span')
		span.textContent = value
		return span.innerHTML.replace(/"/g, '&quot;')
	}
	const api = async (path, options = {}) => {
		const response = await fetch(OC.generateUrl('/apps/schachtrainer' + path), {
			...options, headers: { 'Content-Type': 'application/json', requesttoken: OC.requestToken }
		})
		if (!response.ok) throw new Error(String(response.status))
		return response.json()
	}
	const minutes = $('stp-minutes')
	if (minutes) {
		minutes.labels[0].textContent = T('lp.time')
		minutes.options[0].textContent = T('class.off')
		let previous = minutes.dataset.saved
		if (!previous) {
			try {
				const raw = localStorage.getItem('ot-lp:' + OC.currentUser) ?? localStorage.getItem('ot-lp')
				previous = String(JSON.parse(raw)?.minutes ?? 0)
			} catch { previous = '0' }
		}
		minutes.value = ['0', '5', '10', '20'].includes(previous) ? previous : '0'
	}
	// Geschichten zum Vorlesen: Stand zeigen, einmal für alle anfordern, bis zum Ende nachsehen
	const storyText = {
		ready: () => '✓ Geladen.', old: () => '✓ Geladen. Neue Aufnahmen kommen in den nächsten Minuten von selbst.',
		loading: () => 'Wird im Hintergrund geladen. Das dauert ein paar Minuten, du kannst die Seite schließen.',
		failed: () => 'Das Laden hat nicht geklappt. Versuche es noch einmal.', missing: () => '', offline: () => 'Dieser Server darf nicht ins Internet. Deshalb gibt es hier keine Aufnahmen.',
		none: () => 'Für diese Version gibt es keine Aufnahmen.' }
	let storyTimer = 0
	const storyShow = j => {
		const b = $('stp-stories-load')
		b.hidden = !['missing', 'failed'].includes(j.state)
		b.disabled = false
		b.textContent = `Laden (${j.mb} MB)`
		$('stp-stories-state').textContent = (storyText[j.state] || storyText.none)()
		clearTimeout(storyTimer)
		if (j.state === 'loading') storyTimer = setTimeout(storyLoad, 15000)
	}
	const storyLoad = async (options) => {
		try { storyShow(await api('/api/voices/stories?lang=' + lang, options)) } catch (e) {
			$('stp-stories-load').disabled = false
			$('stp-stories-state').textContent = 'Der Stand lässt sich gerade nicht abrufen.'
		}
	}
	if ($('stp-stories')) {
		$('stp-stories-load').onclick = () => { $('stp-stories-load').disabled = true; storyLoad({ method: 'POST' }) }
		storyLoad()
	}
	// Neue Geschichten: zeigen, was es gibt, einzeln laden
	const packDay = date => new Date(2023, date.slice(0, 2) - 1, +date.slice(3)).toLocaleDateString('de-DE', { day: 'numeric', month: 'long' })
	const packShow = j => {
		const list = $('stp-packs-list')
		list.replaceChildren(...j.stories.map(s => {
			const li = document.createElement('li'), text = document.createElement('span'), name = document.createElement('b')
			name.textContent = s.title
			text.append(name, ` ab ${packDay(s.date)}`)
			li.append(text)
			if (['missing', 'old'].includes(s.state) && !j.offline) {
				const b = document.createElement('button')
				b.type = 'button'
				b.textContent = `${s.state === 'old' ? 'Aktualisieren' : 'Laden'} (${s.mb.toLocaleString('de-DE')} MB)`
				b.setAttribute('aria-label', `${s.title}: ${b.textContent}`)
				b.onclick = () => packLoad(s, list)
				li.append(b)
			} else {
				const state = document.createElement('span')
				state.textContent = { ready: '✓ Geladen', app: 'Braucht ein Update der App', old: '✓ Geladen' }[s.state] || 'Nicht geladen'
				li.append(state)
			}
			return li
		}))
		$('stp-packs-state').textContent = j.error ? 'Das Laden hat nicht geklappt. Versuche es noch einmal.'
			: j.offline ? 'Dieser Server darf nicht ins Internet. Deshalb gibt es hier keine neuen Geschichten.'
				: j.failed ? 'Neue Geschichten lassen sich gerade nicht abrufen. Versuche es später noch einmal.'
					: j.stories.length ? '' : 'Im Moment gibt es keine neuen Geschichten.'
	}
	const packAsk = async (path, options) => {
		try { const j = await api(path, options); packShow(j); return j } catch (e) {
			$('stp-packs-state').textContent = 'Der Stand lässt sich gerade nicht abrufen.'
			$('stp-packs-list').querySelectorAll('button').forEach(b => { b.disabled = false })
		}
	}
	const packLoad = async (s, list) => {
		list.querySelectorAll('button').forEach(b => { b.disabled = true })
		$('stp-packs-state').textContent = `„${s.title}“ wird geladen …`
		const j = await packAsk('/api/stories/' + s.id, { method: 'POST' })
		if (j && !j.error) $('stp-packs-state').textContent = `„${s.title}“ ist da. Du findest die Geschichte ab dem ${packDay(s.date)} in Gustavs Narrenkalender.`
	}
	if ($('stp-packs')) packAsk('/api/stories')
	const motion = $('stp-motion')
	motion.labels[0].textContent = T('journey.motion')
	$('stp-zen').labels[0].textContent = T('menu.zen')
	$('stp-sound').labels[0].textContent = T('sound.board')
	$('stp-lookt').textContent = T('look.title')
	// Hilfe in zwei Stufen: erst nachlesen, dann fragen. Die häufigen Fragen gibt es auf Deutsch und Englisch.
	const help = $('stp-help')
	help.querySelector('h3').textContent = T('help.title')
	help.querySelectorAll('li').forEach((li, i) => {
		li.firstElementChild.textContent = T(i ? 'help.ask' : 'help.faq')
		li.lastElementChild.textContent = T(i ? 'help.ask.about' : 'help.faq.about')
	})
	if (lang !== 'de') help.querySelector('a').href = 'https://github.com/mahatmaglueck/Schachtrainer/wiki/Frequently-asked-questions'
	root.querySelectorAll('[name=stp-look]').forEach(r => {
		const name = r.parentElement.querySelector('.stp-name')
		name.firstElementChild.textContent = T('look.' + r.value)
		name.lastElementChild.textContent = T('look.' + r.value + '.about')
	})
	// Ohne eigene Wahl folgen die Stimmen den Tönen, so wie in der App
	const sound = $('stp-sound'), voices = $('stp-voices')
	voices.labels[0].textContent = T('voice.coach')
	voices.addEventListener('change', () => { voices.dataset.own = '1' })
	sound.addEventListener('change', () => { if (!voices.dataset.own) voices.checked = sound.checked })
	try {
		motion.checked = localStorage.getItem('ot-journey-motion') !== '0'
		motion.disabled = false
		motion.onchange = () => {
			try {
				localStorage.setItem('ot-journey-motion', motion.checked ? '1' : '0')
				msg.textContent = T('bell.saved')
			} catch {
				motion.checked = !motion.checked
				msg.textContent = T('rn.fail')
			}
		}
	} catch { motion.disabled = true }
	const box = $('bellSettings')
	box.querySelector('summary').textContent = T('bell.title')
	box.ontoggle = () => { if (box.open && !box.dataset.loaded) return bellLoad(box) }
	const mentorName = id => Array.from($('stp-coach').options).find(o => o.value === id)?.textContent.split(' · ')[0] || ''
	const icons = {
		map:'<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14"/>',
		swords:'<path d="M14.5 17.5 3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4M19 21l2-2M9.5 6.5 18 15M14 4l1-1h3v3l-1 1M5 19l3-3M3 21l2-2"/>',
		target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
	}
	const icon = key => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">${icons[key]}</svg>`
	function mentorCue(id){
	 return T(id==='fridolin'?'think.fridolin':'lesson.'+id)
	}
	function bellExample(key,mentor){
	 const name=mentorName(mentor)+' · '
	 switch(key){
	  case 'rival':return T('mentor.rival',{n:'Ben'})+' '+mentorCue(mentor)
	  case 'coach':return mentorName('theo')+' · '+T('mentor.coach')+'. '+mentorCue('theo')
	  case 'event':return T('mentor.event')
	  case 'goal':return name+T('skill.hold')+' · '+T('mentor.transfer')
	  case 'pause':return name+T('lp.due')+'. '+mentorCue(mentor)
	  default:return T('bell.msg.'+key)
	 }
	}
	async function bellLoad(box){
	 const panel=$('bellPanel')
	 box.dataset.loaded='1'
	 panel.textContent='…'
	 try{
	  const {settings}=await api('/api/alerts')
	  const s=settings||{types:[],from:22,until:8,zone:Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC'}
	  const labels={rival:'bell.rival',event:'bell.event',end:'bell.end',coach:'mentor.coach',review:'rn.title',pause:'lp.due',goal:'mentor.progress'}
	  const hours=k=>'<label class="row"><span>'+esc(T(k==='from'?'bell.quiet':'bell.until'))+'</span><select id="bell-'+k+'">'+Array.from({length:24},(_,i)=>'<option value="'+i+'"'+(s[k]===i?' selected':'')+'>'+String(i).padStart(2,'0')+':00</option>').join('')+'</select></label>'
	  const groups=[['tab.hero','map',['event','end']],['tab.play','swords',['rival','review']],['tab.train','target',['coach','goal','pause']]]
	  const option=k=>'<div class="bellOption"><label class="trow"><input type="checkbox" value="'+k+'"'+(s.types.includes(k)?' checked':'')+'><span>'+esc(T(labels[k]))+'</span></label>'+
	   '<details class="bellExample"><summary>'+esc(T('mentor.preview'))+'</summary><p class="settings-hint">'+esc(bellExample(k,$('stp-coach').value))+'</p></details></div>'
	  const group=([title,ic,keys])=>'<details class="bellGroup"><summary>'+icon(ic)+' '+esc(T(title))+' <small></small></summary><fieldset aria-label="'+esc(T(title))+'">'+keys.map(option).join('')+'</fieldset></details>'
	  panel.innerHTML='<p class="settings-hint">'+esc(T('mentor.rules'))+'</p><div class="bellGroups">'+groups.map(group).join('')+'</div>'+
	   '<div class="row">'+hours('from')+hours('until')+'<small>'+esc(s.zone)+'</small></div><p class="settings-hint">'+esc(T('mentor.hours'))+'</p>'+
	   '<div class="row"><button id="bellSave" type="button" class="primary">'+esc(T('tour.save'))+'</button><span role="status" id="bellStatus"></span></div>'
	  const counts=()=>panel.querySelectorAll('.bellGroup').forEach(el=>{
	   el.querySelector('summary small').textContent=el.querySelectorAll('input:checked').length+' / '+el.querySelectorAll('input').length
	  })
	  counts()
	  panel.onchange=()=>{counts();$('bellStatus').textContent=T('rn.draft')}
	  $('bellSave').onclick=async()=>{
	   const inputs=Array.from(panel.querySelectorAll('input,select,button'))
	   const types=inputs.filter(x=>x.checked).map(x=>x.value)
	   const data={types,zone:s.zone,from:Number($('bell-from').value),until:Number($('bell-until').value)}
	   inputs.forEach(x=>x.disabled=true)
	   try{
	    const reply=await api('/api/alerts',{method:'PUT',body:JSON.stringify(data)})
	    $('bellStatus').textContent=T(reply.ok?'bell.saved':'rn.fail')
	   }catch(e){$('bellStatus').textContent=T('rn.fail')}
	   finally{inputs.forEach(x=>x.disabled=false)}
	  }
	 }catch(e){
	  panel.innerHTML='<button class="button" type="button">'+esc(T('skill.retry'))+'</button>'
	  panel.firstChild.onclick=()=>bellLoad(box)
	 }
	}
})()
