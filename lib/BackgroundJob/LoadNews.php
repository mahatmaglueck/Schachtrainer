<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\BackgroundJob;

use OCA\Schachtrainer\AppInfo\Application;
use OCA\Schachtrainer\Service\BotLive;
use OCA\Schachtrainer\Service\Cups;
use OCA\Schachtrainer\Service\Live;
use OCA\Schachtrainer\Service\Pairs;
use OCA\Schachtrainer\Service\PuzzlePack;
use OCA\Schachtrainer\Service\Puzzles;
use OCA\Schachtrainer\Service\Rounds;
use OCA\Schachtrainer\Service\Sheets;
use OCA\Schachtrainer\Service\Stories;
use OCA\Schachtrainer\Service\Talks;
use OCA\Schachtrainer\Service\Tasks;
use OCP\AppFramework\Utility\ITimeFactory;
use OCP\BackgroundJob\TimedJob;
use Psr\Log\LoggerInterface;

/** Einmal am Tag: Gibt es neue Geschichten oder Rätsel? Rätsel kommen von selbst, Geschichten werden nur gemeldet. Danach wird bei den Aufgaben vom Dozenten, den Turnieren und den Übungen zu zweit aufgeräumt. */
class LoadNews extends TimedJob {
	public function __construct(ITimeFactory $time, private Stories $stories, private PuzzlePack $pack, private Puzzles $puzzles, private Tasks $tasks, private Talks $talks, private Live $live, private BotLive $botLive, private Cups $cups, private Pairs $pairs, private Rounds $rounds, private Sheets $sheets, private LoggerInterface $logger) {
		parent::__construct($time);
		$this->setInterval(86400);
		$this->setAllowParallelRuns(false);
	}

	protected function run($argument): void {
		@set_time_limit(700);
		// Klappt das eine nicht, kommt das andere trotzdem. Morgen ist der nächste Versuch.
		foreach (['Geschichten' => fn () => $this->stories->check(), 'Rätsel' => fn () => $this->pack->update() && $this->puzzles->ensureLoaded(), 'Aufgaben' => fn () => $this->tasks->clean(time()), 'Besprechungen' => fn () => $this->talks->clean(), 'Analysen' => fn () => $this->sheets->clean(), 'Stunden' => fn () => $this->live->clean(time()), 'Geteilte Partien' => fn () => $this->botLive->clean(time()), 'Turniere' => fn () => $this->cups->clean(time()), 'Klassenrunden' => fn () => $this->rounds->clean(time()), 'Übungen zu zweit' => fn () => $this->pairs->clean(time())] as $what => $do) {
			try {
				$do();
			} catch (\Throwable $e) {
				$this->logger->warning('Schachtrainer: ' . $what . ' nicht erledigt, nächster Versuch morgen', ['app' => Application::APP_ID, 'exception' => $e]);
			}
		}
	}
}
