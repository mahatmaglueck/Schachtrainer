<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Service;

/**
 * Aufnahmen zum Vorlesen und für die Stimmen am Brett.
 * Aus dem Quellcode installiert liegen sie als Dateien in audio/de/. Das Paket aus dem App Store kommt ohne sie, weil es sonst zu groß wäre.
 * Dann gibt es sie in zwei Teilen beim Release (tools/stimmen/paket.py): Die Stimmen am Brett holt der Server von selbst, die Geschichten,
 * sobald jemand sie in den persönlichen Einstellungen anfordert (BackgroundJob/LoadVoices). Beide bleiben in den App-Daten dieser Nextcloud,
 * die Browser sprechen nur mit ihr. Angeboten wird ein Satz nur, wenn seine Aufnahme zum heutigen Text passt.
 */
class Voices {
	public const BOARD = 'brett';
	public const STORIES = 'geschichten';
	public const PARTS = [self::BOARD, self::STORIES];
	private const FOLDER = 'voices';
	public string $root = __DIR__ . '/../..';

	public function __construct(private Depot $depot) {
	}

	/** Liegen die Aufnahmen als Dateien bei der App? */
	public function bundled(): bool {
		return is_file($this->root . '/audio/de/aufnahmen.json');
	}

	private function wanted(string $part): ?array {
		$all = json_decode((string)@file_get_contents($this->root . '/data/stimmen.json'), true);
		return Depot::valid(is_array($all) ? ($all[$part] ?? null) : null);
	}

	/** Verzeichnis des geladenen Teils, sofern seine Datei vollständig da ist. */
	private function stored(string $part): ?array {
		return $this->depot->stored(self::FOLDER, $part);
	}

	/** Absatz → Prüfsumme für alles, was heute abgespielt werden darf. */
	public function list(): array {
		if ($this->bundled()) {
			$l = json_decode((string)file_get_contents($this->root . '/audio/de/aufnahmen.json'), true);
			return is_array($l) ? $l : [];
		}
		$out = [];
		foreach (self::PARTS as $part) {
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
		if ($this->bundled()) {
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
		$want = $this->bundled() ? null : $this->wanted($part);
		if (!$want || $this->status($part)['state'] === 'ready') {
			return $this->status($part);
		}
		$this->depot->load(self::FOLDER, $part, $want);
		return $this->status($part);
	}

	/** Eine Aufnahme aus der geladenen Datei, null, wenn es sie nicht gibt. */
	public function sound(string $id): ?string {
		foreach (self::PARTS as $part) {
			$d = $this->stored($part);
			if (isset($d['index'][$id])) {
				return $this->depot->read(self::FOLDER, $d, $id);
			}
		}
		return null;
	}
}
