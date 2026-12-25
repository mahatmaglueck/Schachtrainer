<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Service;

/**
 * Aufnahmen zum Vorlesen und für die Stimmen am Brett.
 * Aus dem Quellcode installiert liegen sie als Dateien in audio/de/. Das Paket aus dem App Store kommt ohne sie, weil es sonst zu groß wäre.
 * Dann gibt es sie in zwei Teilen beim Release (tools/stimmen/paket.py): Die Stimmen am Brett holt der Server von selbst, die Geschichten,
 * sobald jemand sie in den persönlichen Einstellungen anfordert (BackgroundJob/LoadVoices). Beide bleiben in den App-Daten dieser Nextcloud,
 * die Browser sprechen nur mit ihr. Angeboten wird ein Satz nur, wenn seine Aufnahme zum heutigen Text passt.
 * Andere Sprachen haben dieselben zwei Teile, nur mit Kürzel: „brett-en“. Ihr Verzeichnis liegt in data/stimmen-en.json, die Aufnahmen beim
 * Release „stimmen“ (tools/stimmen/sprache.py). Geladen werden sie erst, wenn hier jemand die App in dieser Sprache öffnet (VoiceOrder).
 */
class Voices {
	public const BOARD = 'brett';
	public const STORIES = 'geschichten';
	public const PARTS = [self::BOARD, self::STORIES];
	private const FOLDER = 'voices';
	public string $root = __DIR__ . '/../..';

	public function __construct(private Depot $depot) {
	}

	/** Teile einer Sprache: „brett“ auf Deutsch, „brett-en“ auf Englisch. */
	public static function parts(string $lang): array {
		return $lang === 'de' ? self::PARTS : array_map(fn (string $p) => $p . '-' . $lang, self::PARTS);
	}

	private static function lang(string $part): string {
		return explode('-', $part)[1] ?? 'de';
	}

	/** Liegen die Aufnahmen als Dateien bei der App? Das gibt es nur auf Deutsch. */
	public function bundled(string $lang = 'de'): bool {
		return $lang === 'de' && is_file($this->root . '/audio/de/aufnahmen.json');
	}

	private function wanted(string $part): ?array {
		$lang = self::lang($part);
		if (!preg_match('/^[a-z]{2}$/D', $lang)) {
			return null;
		}
		$all = json_decode((string)@file_get_contents($this->root . '/data/stimmen' . ($lang === 'de' ? '' : '-' . $lang) . '.json'), true);
		return Depot::valid(is_array($all) ? ($all[explode('-', $part)[0]] ?? null) : null);
	}

	/** Verzeichnis des geladenen Teils, sofern seine Datei vollständig da ist. */
	private function stored(string $part): ?array {
		return $this->depot->stored(self::FOLDER, $part);
	}

	/** Absatz → Prüfsumme für alles, was heute abgespielt werden darf. */
	public function list(string $lang = 'de'): array {
		if ($this->bundled($lang)) {
			$l = json_decode((string)file_get_contents($this->root . '/audio/de/aufnahmen.json'), true);
			return is_array($l) ? $l : [];
		}
		$out = [];
		foreach (self::parts($lang) as $part) {
			$out += $this->usable($part);
		}
		return $out;
	}

	private function usable(string $part): array {
		$want = $this->wanted($part);
		$have = $want ? $this->stored($part) : null;
		return $have ? array_map(fn (array $e) => $e[2], array_filter($want['index'], fn (array $e, $id) => ($have['index'][$id][2] ?? null) === $e[2], ARRAY_FILTER_USE_BOTH)) : [];
	}

	/** Stand eines Teils: bundled, none (dieses Paket kennt keine), missing, old oder ready. */
	public function status(string $part): array {
		if ($this->bundled(self::lang($part))) {
			return ['state' => 'bundled', 'count' => count($this->list()), 'mb' => 0];
		}
		$want = $this->wanted($part);
		if (!$want) {
			return ['state' => 'none', 'count' => 0, 'mb' => 0];
		}
		$have = $this->stored($part);
		return ['state' => !$have ? 'missing' : ($have['sha256'] === $want['sha256'] ? 'ready' : 'old'), 'count' => count($this->usable($part)), 'mb' => (int)round($want['bytes'] / 1048576)];
	}

	/** Einen Teil laden. Erst wenn Größe und Prüfsumme stimmen, ersetzt die neue Datei die alte. */
	public function load(string $part): array {
		$want = $this->bundled(self::lang($part)) ? null : $this->wanted($part);
		if (!$want || $this->status($part)['state'] === 'ready') {
			return $this->status($part);
		}
		$this->depot->load(self::FOLDER, $part, $want);
		return $this->status($part);
	}

	/** Eine Aufnahme aus der geladenen Datei, null, wenn es sie nicht gibt. */
	public function sound(string $id, string $lang = 'de'): ?string {
		foreach (self::parts($lang) as $part) {
			$d = $this->stored($part);
			if (isset($d['index'][$id])) {
				return $this->depot->read(self::FOLDER, $d, $id);
			}
		}
		return null;
	}
}
