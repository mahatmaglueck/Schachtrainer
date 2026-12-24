<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\BackgroundJob;

use OCA\Schachtrainer\AppInfo\Application;
use OCA\Schachtrainer\Service\Voices;
use OCP\AppFramework\Utility\ITimeFactory;
use OCP\BackgroundJob\TimedJob;
use OCP\IAppConfig;
use OCP\IConfig;
use Psr\Log\LoggerInterface;

/**
 * Stimmen gehören zur App, passen aber nicht ins Paket des App Stores. Deshalb holt der Server sie nach der Installation und nach
 * jedem Update von selbst, von derselben Stelle wie das Paket. Niemand muss etwas anklicken.
 */
class LoadVoices extends TimedJob {
	private const PAUSE = 6 * 3600;

	public function __construct(
		ITimeFactory $time,
		private Voices $voices,
		private IConfig $system,
		private IAppConfig $config,
		private LoggerInterface $logger,
	) {
		parent::__construct($time);
		$this->setInterval(300);
		$this->setAllowParallelRuns(false);
	}

	protected function run($argument): void {
		// Server ohne Internet (Einstellung der Verwaltung) versuchen es gar nicht erst.
		if (!$this->system->getSystemValueBool('has_internet_connection', true) || !in_array($this->voices->status()['state'], ['missing', 'old'], true)
			|| $this->time->getTime() < $this->config->getValueInt(Application::APP_ID, 'voices_retry', 0)) {
			return;
		}
		@set_time_limit(700);
		try {
			$this->voices->load();
			$this->config->deleteKey(Application::APP_ID, 'voices_retry');
		} catch (\Throwable $e) {
			$this->config->setValueInt(Application::APP_ID, 'voices_retry', $this->time->getTime() + self::PAUSE);
			$this->logger->warning('Schachtrainer: Stimmen nicht geladen, nächster Versuch in sechs Stunden', ['app' => Application::APP_ID, 'exception' => $e]);
		}
	}
}
