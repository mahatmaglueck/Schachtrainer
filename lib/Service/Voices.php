<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Service;

/**
 * Aufnahmen zum Vorlesen und für die Stimmen am Brett.
 * Die App kommt ohne sie, weil sie sonst zu groß wäre. Sie liegen beim Release „stimmen“, je Sprache in zwei Teilen (tools/stimmen/liste.py):
 * Die Stimmen am Brett holt der Server von selbst, die Geschichten, sobald jemand sie in den persönlichen Einstellungen anfordert
 * (BackgroundJob/LoadVoices). Beide bleiben in den App-Daten dieser Nextcloud, die Browser sprechen nur mit ihr. Angeboten wird ein Satz nur,
 * wenn seine Aufnahme zum heutigen Text passt. Was es gibt, steht in stimmen/<Sprache>/brett/aufnahmen.json und stimmen/<Sprache>/reise/aufnahmen.json.
 * In den App-Daten heißen die Teile „brett“ und „geschichten“, außer auf Deutsch mit Kürzel: „brett-en“. Geladen wird eine Sprache erst,
 * wenn hier jemand die App so öffnet (VoiceOrder).
 */
class Voices {
	public const BOARD = 'brett';
	public const STORIES = 'geschichten';
	public const PARTS = [self::BOARD, self::STORIES];
	private const FOLDER = 'voices';
	/** Ordner unter stimmen/<Sprache>/ */
	private const DIRS = [self::BOARD => 'brett', self::STORIES => 'reise'];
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

	private function wanted(string $part): ?array {
		$lang = self::lang($part);
		$dir = self::DIRS[explode('-', $part)[0]] ?? null;
		if ($dir === null || !preg_match('/^[a-z]{2}$/D', $lang)) {
			return null;
		}
		return Depot::valid(json_decode((string)@file_get_contents("$this->root/stimmen/$lang/$dir/aufnahmen.json"), true));
	}

	/** Verzeichnis des geladenen Teils, sofern seine Datei vollständig da ist. */
	private function stored(string $part): ?array {
		return $this->depot->stored(self::FOLDER, $part);
	}

	/** Absatz → Prüfsumme für alles, was heute abgespielt werden darf. */
	public function list(string $lang = 'de'): array {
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

	/** Stand eines Teils: none (dieses Paket kennt keine), missing, old oder ready. */
	public function status(string $part): array {
		$want = $this->wanted($part);
		if (!$want) {
			return ['state' => 'none', 'count' => 0, 'mb' => 0];
		}
		$have = $this->stored($part);
		return ['state' => !$have ? 'missing' : ($have['sha256'] === $want['sha256'] ? 'ready' : 'old'), 'count' => count($this->usable($part)), 'mb' => (int)round($want['bytes'] / 1048576)];
	}

	/** Einen Teil laden. Erst wenn Größe und Prüfsumme stimmen, ersetzt die neue Datei die alte. */
	public function load(string $part): array {
		$want = $this->wanted($part);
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
