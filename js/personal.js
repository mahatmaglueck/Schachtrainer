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
	// Aufnahmen zum Vorlesen gelten für alle, deshalb lädt sie nur die Verwaltung. Hier steht der Stand.
	const storyText = {
		ready: '✓ Geladen.', old: '✓ Geladen. Neue Aufnahmen kommen in den nächsten Minuten von selbst.',
		loading: 'Wird gerade im Hintergrund geladen. Das dauert ein paar Minuten.',
		missing: 'Noch nicht geladen. Das übernimmt die Administration dieser Nextcloud.',
		failed: 'Das Laden hat nicht geklappt. Die Administration dieser Nextcloud kann es noch einmal versuchen.',
		offline: 'Dieser Server darf nicht ins Internet. Deshalb gibt es hier keine Aufnahmen.', none: 'Für diese Version gibt es keine Aufnahmen.' }
	const storyLoad = async () => {
		let state
		try { state = (await api('/api/voices/stories?lang=' + lang)).state } catch (e) {
			$('stp-stories-state').textContent = 'Der Stand lässt sich gerade nicht abrufen.'
			return
		}
		$('stp-stories-state').textContent = storyText[state] || storyText.none
		if (state === 'loading') setTimeout(storyLoad, 15000)
	}
	if ($('stp-stories')) storyLoad()
	const motion = $('stp-motion')
	motion.labels[0].textContent = T('journey.motion')
	$('stp-zen').labels[0].textContent = T('menu.zen')
	$('stp-sound').labels[0].textContent = T('sound.board')
	$('stp-lookt').textContent = T('look.title')
	const hilfe = $('stp-zughilfe')
	hilfe.labels[0].textContent = T('zh.set')
	for (const o of hilfe.options) o.textContent = T('zh.' + o.value)
	hilfe.parentElement.querySelector('.settings-hint').textContent = T('zh.about')
	const tiefe = $('stp-zugtiefe')
	tiefe.labels[0].textContent = T('zt.set')
	for (const o of tiefe.options) o.textContent = T('zt.' + o.value)
	tiefe.parentElement.querySelector('.settings-hint').textContent = T('zt.about')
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
	  case 'task':return T('bell.msg.task',{n:'Jana'})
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
	  const labels={rival:'bell.rival',event:'bell.event',end:'bell.end',coach:'mentor.coach',review:'rn.title',pause:'lp.due',goal:'mentor.progress',task:'bell.task'}
	  const hours=k=>'<label class="row"><span>'+esc(T(k==='from'?'bell.quiet':'bell.until'))+'</span><select id="bell-'+k+'">'+Array.from({length:24},(_,i)=>'<option value="'+i+'"'+(s[k]===i?' selected':'')+'>'+String(i).padStart(2,'0')+':00</option>').join('')+'</select></label>'
	  const groups=[['tab.hero','map',['event','end']],['tab.play','swords',['rival','review']],['tab.train','target',['task','coach','goal','pause']]]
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
