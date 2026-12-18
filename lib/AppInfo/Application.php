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
		$context->registerNotifierService(\OCA\Schachtrainer\Notification\Notifier::class);
		$context->registerReferenceProvider(\OCA\Schachtrainer\Reference\MatchReferenceProvider::class);
		$context->registerEventListener(\OCP\Collaboration\Reference\RenderReferenceEvent::class, \OCA\Schachtrainer\Listener\ReferenceListener::class);
	}

	public function boot(IBootContext $context): void {
	}
}
