<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Listener;

use OCA\Schachtrainer\AppInfo\Application;
use OCP\Collaboration\Reference\RenderReferenceEvent;
use OCP\EventDispatcher\Event;
use OCP\EventDispatcher\IEventListener;
use OCP\Util;

/**
 * 1.77.0: Lädt die Auswahl „Schachpartie“ für den Smart Picker überall dort, wo Nextcloud Verweise darstellt (z. B. Talk).
 *
 * @template-implements IEventListener<RenderReferenceEvent>
 */
class ReferenceListener implements IEventListener {
	public function handle(Event $event): void {
		if (!$event instanceof RenderReferenceEvent) {
			return;
		}
		Util::addScript(Application::APP_ID, 'st-reference');
		Util::addStyle(Application::APP_ID, 'st-reference');
	}
}
