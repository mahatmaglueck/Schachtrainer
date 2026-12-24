<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\BackgroundJob;

use OCA\Schachtrainer\AppInfo\Application;
use OCA\Schachtrainer\Service\VoiceOrder;
use OCP\AppFramework\Utility\ITimeFactory;
use OCP\BackgroundJob\TimedJob;
use Psr\Log\LoggerInterface;

/** Holt Aufnahmen im Hintergrund, von derselben Stelle wie das App-Paket. Was dran ist, sagt VoiceOrder. */
class LoadVoices extends TimedJob {
	public function __construct(ITimeFactory $time, private VoiceOrder $order, private LoggerInterface $logger) {
		parent::__construct($time);
		$this->setInterval(300);
		$this->setAllowParallelRuns(false);
	}

	protected function run($argument): void {
		foreach ($this->order->due() as $part) {
			@set_time_limit(700);
			try {
				$this->order->load($part);
			} catch (\Throwable $e) {
				$this->logger->warning('Schachtrainer: Stimmen nicht geladen, nächster Versuch in sechs Stunden', ['app' => Application::APP_ID, 'part' => $part, 'exception' => $e]);
			}
		}
	}
}
