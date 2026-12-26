<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Settings;

use OCA\Schachtrainer\Service\Analyser;
use OCA\Schachtrainer\Service\Engine;
use OCA\Schachtrainer\Service\Stockfish;
use OCP\AppFramework\Http\TemplateResponse;
use OCP\IAppConfig;
use OCP\Settings\ISettings;
use OCP\Util;

class Admin implements ISettings {
	public function __construct(
		private IAppConfig $config,
		private Engine $engine,
		private Analyser $analyser,
	) {
	}

	public function getForm(): TemplateResponse {
		Util::addScript('schachtrainer', 'l10n-texts');
		Util::addScript('schachtrainer', 'packs');
		Util::addScript('schachtrainer', 'admin');
		return new TemplateResponse('schachtrainer', 'admin', [
			'engine_url' => $this->config->getValueString('schachtrainer', 'engine_url', ''),
			'local' => $this->engine->local(),
			'has_key' => $this->config->getValueString('schachtrainer', 'engine_key', '') !== '',
			'ai' => $this->config->getValueString('schachtrainer', 'ai', 'on'),
			'ai_daily_limit' => $this->config->getValueInt('schachtrainer', 'ai_daily_limit', 100),
			'analysis' => $this->config->getValueString('schachtrainer', 'analysis', 'on'),
			'sf_path' => $this->analyser->sfPath(),
			'tablebase' => $this->config->getValueString('schachtrainer', 'tablebase', 'on'),
			'analysis_ms' => $this->analyser->movetime(),
			'analysis_budget' => $this->analyser->budget(),
			'an_status' => self::status($this->analyser),
			'puzzles' => self::puzzles(),
			'cron' => $this->config->getValueString('core', 'backgroundjobs_mode', 'ajax'),
			'l10n_overrides' => $this->config->getValueString('schachtrainer', 'l10n_overrides', '{}'),
		], '');
	}

	/** Nachgeladene Rätsel. Lässt sich das nicht lesen, bleibt die Seite trotzdem benutzbar. */
	private static function puzzles(): ?array {
		try {
			return \OCP\Server::get(\OCA\Schachtrainer\Service\PuzzlePack::class)->info();
		} catch (\Throwable $e) {
			\OCP\Server::get(\Psr\Log\LoggerInterface::class)->warning('Schachtrainer: Stand der Rätsel nicht lesbar', ['app' => 'schachtrainer', 'exception' => $e]);
			return null;
		}
	}

	/** Kurzbeschreibung, womit die Server-Auswertung gerade läuft. */
	public static function status(Analyser $a): array {
		$be = $a->backend();
		$name = '';
		$path = Stockfish::binary($a->sfPath()) ?? '';
		if ($be === 'local') {
			$sf = new Stockfish($a->sfPath());
			if ($sf->open()) {
				$name = $sf->name;
			}
			$sf->close();
		}
		return ['backend' => $be, 'name' => $name, 'path' => $path, 'proc_open' => function_exists('proc_open')];
	}

	public function getSection(): string {
		return 'schachtrainer';
	}

	public function getPriority(): int {
		return 10;
	}
}
