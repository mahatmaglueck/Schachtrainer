<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Service;

use OCA\Schachtrainer\AppInfo\Application;
use OCP\AppFramework\Utility\ITimeFactory;
use OCP\IAppConfig;
use OCP\IConfig;

/**
 * Was der Server an Aufnahmen holen soll. Die Stimmen am Brett gehören zur App und kommen von selbst. Die Geschichten kommen erst,
 * wenn jemand sie in den persönlichen Einstellungen anfordert. Einmal angefordert gelten sie für alle und bleiben auch nach Updates aktuell.
 */
class VoiceOrder {
	private const PAUSE = 6 * 3600;

	public function __construct(private Voices $voices, private IAppConfig $config, private IConfig $system, private ITimeFactory $time) {
	}

	public function online(): bool {
		return $this->system->getSystemValueBool('has_internet_connection', true);
	}

	private function wantsStories(): bool {
		return $this->config->getValueInt(Application::APP_ID, 'voices_stories', 0) === 1;
	}

	private function paused(string $part): bool {
		return $this->time->getTime() < $this->config->getValueInt(Application::APP_ID, 'voices_retry_' . $part, 0);
	}

	/** Teile, die jetzt zu laden sind. */
	public function due(): array {
		if (!$this->online()) {
			return [];
		}
		return array_values(array_filter(Voices::PARTS, fn (string $p) => ($p !== Voices::STORIES || $this->wantsStories())
			&& in_array($this->voices->status($p)['state'], ['missing', 'old'], true) && !$this->paused($p)));
	}

	/** Laden. Nach einem Fehler sechs Stunden Ruhe, danach der nächste Versuch. */
	public function load(string $part): array {
		$key = 'voices_retry_' . $part;
		try {
			$r = $this->voices->load($part);
			$this->config->deleteKey(Application::APP_ID, $key);
			return $r;
		} catch (\Throwable $e) {
			$this->config->setValueInt(Application::APP_ID, $key, $this->time->getTime() + self::PAUSE);
			throw $e;
		}
	}

	/** Geschichten anfordern. Ein neuer Wunsch beendet auch die Pause nach einem Fehler. */
	public function askStories(): void {
		$this->config->setValueInt(Application::APP_ID, 'voices_stories', 1);
		$this->config->deleteKey(Application::APP_ID, 'voices_retry_' . Voices::STORIES);
	}

	/** Für die persönlichen Einstellungen und die App: zusätzlich loading (unterwegs), failed (Pause nach einem Fehler) und offline. */
	public function stories(): array {
		$s = $this->voices->status(Voices::STORIES);
		if ($s['state'] === 'missing') {
			$s['state'] = !$this->online() ? 'offline' : (!$this->wantsStories() ? 'missing' : ($this->paused(Voices::STORIES) ? 'failed' : 'loading'));
		}
		return ['state' => $s['state'], 'mb' => $s['mb']];
	}
}
