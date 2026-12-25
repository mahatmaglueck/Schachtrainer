<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Service;

use OCP\AppFramework\Utility\ITimeFactory;
use OCP\Http\Client\IClientService;
use OCP\IAppConfig;
use OCP\IConfig;

/**
 * Neue Geschichten ohne App-Update. Das Verzeichnis liegt beim Release „geschichten“ auf GitHub und ist unterschrieben
 * (.github/workflows/geschichten.yml, derselbe Schlüssel wie beim App-Paket). Ohne gültige Unterschrift gilt es nicht.
 * Nachgesehen wird einmal am Tag im Hintergrund (BackgroundJob/LoadNews) und wenn jemand die persönlichen Einstellungen öffnet.
 * Geladen wird nur auf Knopfdruck, einmal für alle auf dieser Nextcloud. Ist eine Geschichte schon da, kommen Berichtigungen von selbst.
 */
class Stories {
	use SignedIndex;

	public const INDEX = Depot::SOURCE . 'geschichten/verzeichnis.json';
	private const FOLDER = 'stories';
	private const LIST = 'verzeichnis.json';
	private const PAUSE = 6 * 3600;

	public function __construct(
		private Depot $depot,
		private IClientService $clients,
		private IAppConfig $config,
		private IConfig $system,
		private ITimeFactory $time,
	) {
	}

	private function open(string $raw): ?array {
		$d = $this->unseal($raw);
		if (!is_array($d['stories'] ?? null)) {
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

	/** Einmal am Tag: nachsehen, was es gibt, und Geladenes berichtigen. Neues lädt weiterhin nur ein Mensch. */
	public function check(): void {
		$this->refresh();
		$all = $this->index()['stories'] ?? [];
		$this->firstSeen(array_keys($all));
		foreach ($all as $id => $s) {
			if ($this->state($s) === 'old') {
				$this->load($id);
			}
		}
	}

	/** Was in den letzten 30 Tagen dazukam, ohne bei GitHub zu fragen. title ist der Name in $lang, soweit er hier schon bekannt ist. */
	public function news(string $lang = 'de'): array {
		$out = [];
		$all = $this->index()['stories'] ?? [];
		foreach ($all ? $this->firstSeen(array_keys($all)) : [] as $id => $at) {
			$state = $this->state($all[$id]);
			if ($at < $this->time->getTime() - 30 * 86400 || $state === 'app') {
				continue;
			}
			$have = $state === 'missing' ? null : $this->depot->stored(self::FOLDER, $id);
			$title = $have ? $this->story($id, $have)['title'] ?? [] : [];
			$out[] = ['id' => $id, 'title' => $title[$lang] ?? $title['en'] ?? $all[$id]['title'], 'date' => $all[$id]['date'], 'ready' => (bool)$have, 'at' => $at];
		}
		return $out;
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
