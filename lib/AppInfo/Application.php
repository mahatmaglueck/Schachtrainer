<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\AppInfo;

use OCP\AppFramework\App;
use OCP\AppFramework\Bootstrap\IBootContext;
use OCP\AppFramework\Bootstrap\IBootstrap;
use OCP\AppFramework\Bootstrap\IRegistrationContext;

class Application extends App implements IBootstrap {
	public const APP_ID = 'schachtrainer';

	public function __construct() {
		parent::__construct(self::APP_ID);
	}

	public function register(IRegistrationContext $context): void {
		$context->registerEventListener(\OCA\Files\Event\LoadAdditionalScriptsEvent::class, \OCA\Schachtrainer\Listener\PgnListener::class);
		$context->registerPreviewProvider(\OCA\Schachtrainer\Service\PgnPreview::class, \OCA\Schachtrainer\Service\PgnPreview::MIME);
		$context->registerNotifierService(\OCA\Schachtrainer\Notification\Notifier::class);
		$context->registerReferenceProvider(\OCA\Schachtrainer\Reference\MatchReferenceProvider::class);
		$context->registerEventListener(\OCP\Collaboration\Reference\RenderReferenceEvent::class, \OCA\Schachtrainer\Listener\ReferenceListener::class);
		$context->registerEventListener(\OCP\User\Events\UserDeletedEvent::class, \OCA\Schachtrainer\Listener\UserDeletedListener::class);
	}

	public function boot(IBootContext $context): void {
		$context->injectFn(static function (\OCP\Files\IMimeTypeDetector $detector): void {
			// Erst Standardzuordnungen laden. Bestehende Admin-Zuordnungen respektieren.
			if (method_exists($detector, 'registerType') && !isset($detector->getAllMappings()['pgn'])) {
				$detector->registerType('pgn', 'application/x-chess-pgn');
			}
		});
	}
}
