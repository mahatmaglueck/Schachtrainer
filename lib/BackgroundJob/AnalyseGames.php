<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\BackgroundJob;

use OCA\Schachtrainer\Service\Analyser;
use OCA\Schachtrainer\Service\Stockfish;
use OCP\AppFramework\Utility\ITimeFactory;
use OCP\BackgroundJob\TimedJob;

/** Wertet im Hintergrund (Cron) importierte Partien mit Stockfish aus – höchstens ca. 4 Minuten pro Lauf. */
class AnalyseGames extends TimedJob {
	public function __construct(
		ITimeFactory $time,
		private Analyser $analyser,
	) {
		parent::__construct($time);
		$this->setInterval(300);
	}

	protected function run($argument): void {
		if (!Stockfish::available()) {
			return;
		}
		$end = microtime(true) + 240;
		foreach ($this->analyser->usersWithWork() as $uid) {
			$left = $end - microtime(true);
			if ($left < 10) {
				break;
			}
			$this->analyser->step((string)$uid, 100, $left);
		}
	}
}
