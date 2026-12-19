<?php
declare(strict_types=1);

namespace OCA\Schachtrainer\Listener;

use OCA\Files\Event\LoadAdditionalScriptsEvent;
use OCA\Schachtrainer\AppInfo\Application;
use OCP\EventDispatcher\Event;
use OCP\EventDispatcher\IEventListener;
use OCP\Util;

/** @implements IEventListener<LoadAdditionalScriptsEvent> */
final class PgnListener implements IEventListener {
	public function handle(Event $event): void {
		if ($event instanceof LoadAdditionalScriptsEvent && \OCP\Server::get(\OCP\IUserSession::class)->isLoggedIn()) {
			Util::addInitScript(Application::APP_ID, 'st-pgn');
		}
	}
}
