<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Service;

use OCA\Schachtrainer\AppInfo\Application;
use OCP\AppFramework\Utility\ITimeFactory;
use OCP\IAppConfig;
use OCP\IConfig;

/**
 * Was der Server an Aufnahmen holen soll. Die Stimmen am Brett gehören zur App und kommen von selbst. Die Geschichten kommen erst,
 * wenn die Verwaltung sie lädt. Einmal angefordert gelten sie für alle und bleiben auch nach Updates aktuell.
 * Geholt werden nur Sprachen, in denen hier in den letzten drei Monaten jemand die App geöffnet hat.
 */
class VoiceOrder {
	private const PAUSE = 6 * 3600;
	private const DAY = 86400;
	private const KEEP = 90 * self::DAY;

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

	private function seenLanguages(): array {
		$l = json_decode($this->config->getValueString(Application::APP_ID, 'voices_langs', '{}'), true);
		return is_array($l) ? $l : [];
	}

	/** Jemand hat die App in dieser Sprache geöffnet. Geschrieben wird höchstens einmal am Tag. */
	public function seen(string $lang): void {
		$now = $this->time->getTime();
		$due = fn (array $l) => !isset($l[$lang]) || $now - (int)$l[$lang] >= self::DAY;
		if (!preg_match('/^[a-z]{2}$/D', $lang) || !$due($this->seenLanguages())) {
			return;
		}
		// Nextcloud merkt sich Einstellungen einige Sekunden. Vor dem Schreiben zählt der frische Stand.
		$this->config->clearCache();
		$l = $this->seenLanguages();
		if ($due($l)) {
			$l = array_filter($l, fn ($t) => $now - (int)$t < self::KEEP);
			$this->config->setValueString(Application::APP_ID, 'voices_langs', (string)json_encode([$lang => $now] + $l));
		}
	}

	/** Sprachen, die hier benutzt werden. Vor dem ersten Öffnen Deutsch, damit die Stimmen schon da sind. */
	public function languages(): array {
		$now = $this->time->getTime();
		return array_map('strval', array_keys(array_filter($this->seenLanguages(), fn ($t) => $now - (int)$t < self::KEEP))) ?: ['de'];
	}

	/** Alle Teile aller benutzten Sprachen. */
	public function parts(): array {
		return array_merge(...array_map(fn (string $l) => Voices::parts($l), $this->languages()));
	}

	/** Teile, die jetzt zu laden sind. */
	public function due(): array {
		if (!$this->online()) {
			return [];
		}
		return array_values(array_filter($this->parts(), fn (string $p) => (!str_starts_with($p, Voices::STORIES) || $this->wantsStories())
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
			$this->config->clearCache();
			$this->config->setValueInt(Application::APP_ID, $key, $this->time->getTime() + self::PAUSE);
			throw $e;
		}
	}

	/** Geschichten anfordern. Ein neuer Wunsch beendet auch die Pause nach einem Fehler. */
	public function askStories(string $lang = 'de'): void {
		$this->config->clearCache();
		$this->config->setValueInt(Application::APP_ID, 'voices_stories', 1);
		$this->config->deleteKey(Application::APP_ID, 'voices_retry_' . Voices::parts($lang)[1]);
	}

	/** Für die persönlichen Einstellungen und die App: zusätzlich loading (unterwegs), failed (Pause nach einem Fehler) und offline. */
	public function stories(string $lang = 'de'): array {
		$part = Voices::parts($lang)[1];
		$s = $this->voices->status($part);
		if ($s['state'] === 'missing') {
			$s['state'] = !$this->online() ? 'offline' : (!$this->wantsStories() ? 'missing' : ($this->paused($part) ? 'failed' : 'loading'));
		}
		return ['state' => $s['state'], 'mb' => $s['mb']];
	}

	/** Für die Verwaltung: ein Teil über alle benutzten Sprachen. Fehlt er in einer, gilt er als offen. */
	public function overview(string $part): array {
		$all = array_map(fn (string $l) => $this->voices->status(Voices::parts($l)[$part === Voices::BOARD ? 0 : 1]), $this->languages());
		$states = array_column($all, 'state');
		foreach (['missing', 'old', 'ready', 'none'] as $state) {
			if (in_array($state, $states, true)) {
				break;
			}
		}
		return ['state' => $state, 'count' => array_sum(array_column($all, 'count')), 'mb' => array_sum(array_column($all, 'mb'))];
	}
}
