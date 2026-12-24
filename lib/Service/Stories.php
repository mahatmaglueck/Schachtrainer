<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Service;

use OCA\Schachtrainer\AppInfo\Application;
use OCP\AppFramework\Utility\ITimeFactory;
use OCP\Files\NotFoundException;
use OCP\Http\Client\IClientService;
use OCP\IAppConfig;
use OCP\IConfig;

/**
 * Neue Geschichten ohne App-Update. Das Verzeichnis liegt beim Release „geschichten“ auf GitHub und ist unterschrieben
 * (.github/workflows/geschichten.yml, derselbe Schlüssel wie beim App-Paket). Ohne gültige Unterschrift gilt es nicht.
 * Nachgesehen wird nur, wenn jemand die persönlichen Einstellungen öffnet, geladen nur auf Knopfdruck, einmal für alle auf dieser Nextcloud.
 */
class Stories {
	public const INDEX = Depot::SOURCE . 'geschichten/verzeichnis.json';
	private const FOLDER = 'stories';
	private const LIST = 'verzeichnis.json';
	private const PAUSE = 6 * 3600;
	public string $root = __DIR__ . '/../..';

	public function __construct(
		private Depot $depot,
		private IClientService $clients,
		private IAppConfig $config,
		private IConfig $system,
		private ITimeFactory $time,
	) {
	}

	/** Umschlag öffnen: {data: Text, sig: Unterschrift}. Erst prüfen, dann lesen. */
	private function open(string $raw): ?array {
		$e = strlen($raw) < 2000000 ? json_decode($raw, true) : null;
		$key = openssl_pkey_get_public((string)@file_get_contents($this->root . '/data/geschichten.pem'));
		if (!is_array($e) || !is_string($e['data'] ?? null) || !is_string($e['sig'] ?? null) || !$key
			|| openssl_verify($e['data'], (string)base64_decode($e['sig'], true), $key, OPENSSL_ALGO_SHA512) !== 1) {
			return null;
		}
		$d = json_decode($e['data'], true);
		if (!is_array($d) || !is_int($d['serial'] ?? null) || !is_array($d['stories'] ?? null)) {
			return null;
		}
		$stories = [];
		foreach ($d['stories'] as $s) {
			if (!is_array($s) || !preg_match('/^[a-z]{3,10}$/D', (string)($s['id'] ?? '')) || !is_string($s['title'] ?? null) || !is_int($s['needs'] ?? null) || !is_string($s['date'] ?? null)) {
				continue;
			}
			// Geschichten für neuere Apps nur nennen, ihr Aufbau ist hier unbekannt.
			if ($s['needs'] > StoryFormat::LEVEL || Depot::valid($s)) {
				$stories[$s['id']] = $s;
			}
		}
		return ['serial' => $d['serial'], 'stories' => $stories];
	}

	private function index(): ?array {
		try {
			return $this->open($this->depot->folder(self::FOLDER)->getFile(self::LIST)->getContent());
		} catch (NotFoundException $e) {
			return null;
		}
	}

	private function online(): bool {
		return $this->system->getSystemValueBool('has_internet_connection', true);
	}

	/** Bei GitHub nachsehen, höchstens alle sechs Stunden. Ein älteres Verzeichnis ersetzt nie ein neueres. */
	private function refresh(): void {
		$key = 'stories_next';
		if (!$this->online() || $this->time->getTime() < $this->config->getValueInt(Application::APP_ID, $key, 0)) {
			return;
		}
		$this->config->setValueInt(Application::APP_ID, $key, $this->time->getTime() + self::PAUSE);
		try {
			$raw = (string)$this->clients->newClient()->get(self::INDEX, ['timeout' => 20])->getBody();
			$new = $this->open($raw);
			if (!$new) {
				throw new \RuntimeException('Das Verzeichnis der Geschichten ist nicht gültig unterschrieben');
			}
			if ($new['serial'] >= ($this->index()['serial'] ?? 0)) {
				$this->depot->write(self::FOLDER, self::LIST, $raw);
			}
		} catch (\Throwable $e) {
			// In einer Viertelstunde wieder, damit ein kurzer Ausfall nicht einen halben Tag kostet.
			$this->config->setValueInt(Application::APP_ID, $key, $this->time->getTime() + 900);
			throw $e;
		}
	}

	private function state(array $s): string {
		$have = $this->depot->stored(self::FOLDER, $s['id']);
		if ($s['needs'] > StoryFormat::LEVEL) {
			return $have ? 'ready' : 'app';
		}
		return !$have ? 'missing' : ($have['sha256'] === $s['sha256'] ? 'ready' : 'old');
	}

	/** Für die persönlichen Einstellungen: jede Geschichte mit Stand missing, old, ready oder app (braucht ein App-Update). */
	public function overview(): array {
		$failed = false;
		try {
			$this->refresh();
		} catch (\Throwable $e) {
			$failed = true;
		}
		$out = [];
		foreach ($this->index()['stories'] ?? [] as $s) {
			$out[] = ['id' => $s['id'], 'title' => $s['title'], 'date' => $s['date'], 'mb' => round((is_int($s['bytes'] ?? null) ? $s['bytes'] : 0) / 1048576, 1), 'state' => $this->state($s)];
		}
		return ['stories' => $out, 'offline' => !$this->online(), 'failed' => $failed];
	}

	/** Eine Geschichte laden. Vor dem Ablegen wird auch ihr Inhalt geprüft. */
	public function load(string $id): void {
		$s = $this->index()['stories'][$id] ?? null;
		if (!$s || !$this->online()) {
			throw new \RuntimeException('Diese Geschichte gibt es hier nicht');
		}
		if (!in_array($this->state($s), ['missing', 'old'], true)) {
			return;
		}
		$this->depot->load(self::FOLDER, $id, $s, 120, function (string $path) use ($s, $id): void {
			$part = fn (string $n) => isset($s['index'][$n]) ? (string)file_get_contents($path, false, null, $s['index'][$n][0], $s['index'][$n][1]) : '';
			$story = StoryFormat::clean(json_decode($part('geschichte.json'), true), $id);
			$pictures = $story ? array_map(fn ($i) => $id . ($i + 1) . '.jpg', array_keys($story['steps'])) : [];
			if ($story && $story['figure']) {
				$pictures[] = 'p-' . $story['figure']['id'] . '.jpg';
			}
			foreach ($pictures as $p) {
				$story = str_starts_with($part($p), "\xFF\xD8\xFF") ? $story : null;
			}
			if (!$story) {
				throw new \RuntimeException('Der Inhalt der Geschichte ist nicht in Ordnung');
			}
		});
	}

	/** Einträge aller geladenen Geschichten. */
	private function entries(): array {
		$out = [];
		foreach ($this->depot->folder(self::FOLDER)->getDirectoryListing() as $f) {
			if (preg_match('/^([a-z]{3,10})\.json$/D', $f->getName(), $m) && ($d = $this->depot->stored(self::FOLDER, $m[1]))) {
				$out[$m[1]] = $d;
			}
		}
		return $out;
	}

	private function story(string $id, array $entry): ?array {
		return StoryFormat::clean(json_decode((string)$this->depot->read(self::FOLDER, $entry, 'geschichte.json'), true), $id);
	}

	/** Für die App: die geladenen Geschichten in Deutsch, Englisch und der eigenen Sprache, dazu ihre Bilder und Aufnahmen mit Prüfsumme. */
	public function list(string $lang): array {
		$out = [];
		foreach ($this->entries() as $id => $d) {
			if ($s = $this->story($id, $d)) {
				unset($d['index']['geschichte.json']);
				$out[] = StoryFormat::only($s, ['de', 'en', $lang]) + ['files' => array_map(fn (array $e) => $e[2], $d['index'])];
			}
		}
		return $out;
	}

	/** Beginn und Dauer für die Benachrichtigungen: Kennung → [MM-TT, Tage]. */
	public function dates(): array {
		$out = [];
		foreach ($this->entries() as $id => $d) {
			if ($s = $this->story($id, $d)) {
				$out[$id] = [$s['date'], $s['days']];
			}
		}
		return $out;
	}

	/** Bild oder Aufnahme einer geladenen Geschichte. */
	public function file(string $id, string $name): ?string {
		return $this->depot->read(self::FOLDER, $this->depot->stored(self::FOLDER, $id), $name);
	}
}
