<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\BackgroundJob;

use OCA\Schachtrainer\Service\Analyser;
use OCA\Schachtrainer\Service\Humanness;
use OCP\AppFramework\Utility\ITimeFactory;
use OCP\BackgroundJob\TimedJob;

/** Wertet im Hintergrund (Cron) importierte Partien mit Stockfish aus – höchstens ca. 4 Minuten pro Lauf. */
class AnalyseGames extends TimedJob {
	public function __construct(
		ITimeFactory $time,
		private Analyser $analyser,
		private \OCA\Schachtrainer\Service\PgnSync $pgnSync,
		private Humanness $humanness,
	) {
		parent::__construct($time);
		$this->setInterval(300);
	}

	protected function run($argument): void {
		$this->pgnSync->backfill();
		if (in_array($this->analyser->backend(), ['off', 'none'], true)) {
			return;
		}
		$end = microtime(true) + $this->analyser->budget();
		// Alle kommen dran: Die Zeit teilen sich die Benutzer, in jedem Lauf in anderer Reihenfolge.
		$users = $this->analyser->usersWithWork();
		shuffle($users);
		foreach ($users as $i => $uid) {
			$left = $end - microtime(true);
			if ($left < 10) {
				break;
			}
			if ($this->analyser->step((string)$uid, 100, max(10, $left / (count($users) - $i)))['error'] !== null) {
				return;
			}
		}
		$this->analyser->seen();
		// Ältere Partien bekommen nach und nach jede Stellung bewertet, damit das Analysebrett ihre Fehler sofort zeigt.
		$left = $end - microtime(true);
		if ($left > 20) {
			$this->analyser->details($left / 2);
		}
		// Danach werden gespeicherte Fehler nachgeprüft, mit höchstens der Hälfte der übrigen Zeit.
		$left = $end - microtime(true);
		if ($left > 20) {
			$this->analyser->checkStored($left / 2);
		}
		// Was an Zeit übrig bleibt, gehört der Menschlichkeit. Neue Partien gehen immer vor.
		$left = $end - microtime(true);
		if ($left > 20) {
			$this->humanness->step($left);
		}
	}
}
