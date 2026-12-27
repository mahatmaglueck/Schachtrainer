<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Service;

use OCA\Schachtrainer\AppInfo\Application;
use OCP\IAppConfig;
use OCP\ICacheFactory;

/**
 * Nextcloud merkt sich die Adressen aller Apps bis zu eine Stunde lang (CachingRouter, lokaler Cache „route“) und erneuert sie sofort
 * nur bei einer neuen Versionsnummer. Wer dieselbe Version neu einspielt, bekäme für neue Adressen so lange „404“.
 * Deshalb beim Öffnen der App vergleichen: Haben sich die Controller geändert, wird die gemerkte Liste einmal geleert.
 */
class FreshRoutes {
	public function __construct(
		private IAppConfig $config,
		private ICacheFactory $caches,
	) {
	}

	/** @return bool ob geleert wurde */
	public function check(string $dir = __DIR__ . '/../Controller'): bool {
		$files = glob($dir . '/*.php') ?: [];
		sort($files);
		$now = hash('xxh128', implode('', array_map(fn (string $f) => basename($f) . hash_file('xxh128', $f), $files)));
		if ($this->config->getValueString(Application::APP_ID, 'routes_seen', '') === $now) {
			return false;
		}
		// Nextcloud merkt sich Einstellungen einige Sekunden. War gerade ein anderer Aufruf schneller, ist schon alles erledigt.
		$this->config->clearCache();
		if ($this->config->getValueString(Application::APP_ID, 'routes_seen', '') === $now) {
			return false;
		}
		$this->caches->createLocal('route')->clear();
		$this->config->setValueString(Application::APP_ID, 'routes_seen', $now);
		return true;
	}
}
