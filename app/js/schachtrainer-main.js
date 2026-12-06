/* SPDX-License-Identifier: AGPL-3.0-or-later
 * Schachtrainer – bettet die App (über den AppAPI-Proxy) als Seite in Nextcloud ein. */
(function () {
	function mount() {
		var host = document.querySelector('#content') || document.body
		var frame = document.createElement('iframe')
		frame.src = OC.generateUrl('/apps/app_api/proxy/schachtrainer/')
		frame.title = 'Schachtrainer'
		frame.setAttribute('allow', 'clipboard-write')
		frame.style.cssText = 'border:0;display:block;width:100%;height:calc(100vh - var(--header-height, 50px));'
		host.innerHTML = ''
		host.appendChild(frame)
	}
	if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount)
	else mount()
})()
