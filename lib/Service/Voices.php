<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Service;

use OCP\Files\IAppData;
use OCP\Files\NotFoundException;
use OCP\Files\SimpleFS\ISimpleFolder;
use OCP\Http\Client\IClientService;
use OCP\ITempManager;

/**
 * Aufnahmen zum Vorlesen und für die Stimmen am Brett.
 * Aus dem Quellcode installiert liegen sie als Dateien in audio/de/. Das Paket aus dem App Store kommt ohne sie, weil es sonst zu groß wäre:
 * Dann holt der Server einmal von selbst eine einzige Datei vom Release (BackgroundJob/LoadVoices, tools/stimmen/paket.py). Sie bleibt in den App-Daten dieser Nextcloud,
 * die Browser sprechen nur mit dieser Nextcloud. Angeboten wird ein Satz nur, wenn seine Aufnahme zum heutigen Text passt.
 */
class Voices {
	public const SOURCE = 'https://github.com/mahatmaglueck/Schachtrainer/releases/download/';
	private const FOLDER = 'voices';
	private const LIST = 'de.json';
	public string $root = __DIR__ . '/../..';

	public function __construct(
		private IAppData $data,
		private IClientService $clients,
		private ITempManager $temp,
	) {
	}

	/** Verzeichnis prüfen: [Beginn, Länge, Prüfsumme des Texts] je Aufnahme. */
	public static function valid(mixed $d): ?array {
		if (!is_array($d) || !is_string($d['url'] ?? null) || !str_starts_with($d['url'], self::SOURCE) || !is_int($d['bytes'] ?? null) || $d['bytes'] < 1
			|| !preg_match('/^[0-9a-f]{64}$/', (string)($d['sha256'] ?? '')) || !is_array($d['index'] ?? null) || !$d['index']) {
			return null;
		}
		foreach ($d['index'] as $id => $e) {
			if (!preg_match('/^[a-z0-9-]{3,40}$/', (string)$id) || !is_array($e) || !is_int($e[0] ?? null) || !is_int($e[1] ?? null) || !is_string($e[2] ?? null)
				|| $e[0] < 0 || $e[1] < 1 || $e[0] + $e[1] > $d['bytes']) {
				return null;
			}
		}
		return $d;
	}

	/** Teil einer Datei, wie ihn iPhones beim Abspielen verlangen. Ohne Angabe alles, unerfüllbar: null. */
	public static function range(string $header, int $size): ?array {
		if (!preg_match('/^bytes=(\d*)-(\d*)$/', trim($header), $m) || $m[1] === '' && $m[2] === '') {
			return [0, $size - 1, false];
		}
		if ($m[1] === '') {
			return (int)$m[2] > 0 ? [max(0, $size - (int)$m[2]), $size - 1, true] : null;
		}
		$from = (int)$m[1];
		$to = $m[2] === '' ? $size - 1 : min((int)$m[2], $size - 1);
		return $from > $to ? null : [$from, $to, true];
	}

	/** Liegen die Aufnahmen als Dateien bei der App? */
	public function bundled(): bool {
		return is_file($this->root . '/audio/de/aufnahmen.json');
	}

	private function wanted(): ?array {
		return self::valid(json_decode((string)@file_get_contents($this->root . '/data/stimmen.json'), true));
	}

	private function folder(): ISimpleFolder {
		try {
			return $this->data->getFolder(self::FOLDER);
		} catch (NotFoundException $e) {
			return $this->data->newFolder(self::FOLDER);
		}
	}

	/** Verzeichnis der geladenen Datei, sofern sie vollständig da ist. */
	private function stored(): ?array {
		try {
			$dir = $this->folder();
			$d = self::valid(json_decode($dir->getFile(self::LIST)->getContent(), true));
			return $d && (int)$dir->getFile($d['sha256'] . '.bin')->getSize() === $d['bytes'] ? $d : null;
		} catch (NotFoundException $e) {
			return null;
		}
	}

	/** Absatz → Prüfsumme für alles, was heute abgespielt werden darf. */
	public function list(): array {
		if ($this->bundled()) {
			$l = json_decode((string)file_get_contents($this->root . '/audio/de/aufnahmen.json'), true);
			return is_array($l) ? $l : [];
		}
		$want = $this->wanted();
		$have = $want ? $this->stored() : null;
		if (!$have) {
			return [];
		}
		$out = [];
		foreach ($want['index'] as $id => $e) {
			if (($have['index'][$id][2] ?? null) === $e[2]) {
				$out[$id] = $e[2];
			}
		}
		return $out;
	}

	/** Für die Verwaltung: bundled, none (dieses Paket kennt keine), missing, old oder ready. */
	public function status(): array {
		if ($this->bundled()) {
			return ['state' => 'bundled', 'count' => count($this->list()), 'mb' => 0];
		}
		$want = $this->wanted();
		if (!$want) {
			return ['state' => 'none', 'count' => 0, 'mb' => 0];
		}
		$have = $this->stored();
		return ['state' => !$have ? 'missing' : ($have['sha256'] === $want['sha256'] ? 'ready' : 'old'), 'count' => count($this->list()), 'mb' => (int)round($want['bytes'] / 1048576)];
	}

	/** Einmal laden. Erst wenn Größe und Prüfsumme stimmen, ersetzt die neue Datei die alte. */
	public function load(): array {
		$want = $this->bundled() ? null : $this->wanted();
		if (!$want || $this->status()['state'] === 'ready') {
			return $this->status();
		}
		$path = $this->temp->getTemporaryFile('.bin');
		if (!is_string($path)) {
			throw new \RuntimeException('Kein Platz für eine Zwischendatei');
		}
		try {
			$this->clients->newClient()->get($want['url'], ['sink' => $path, 'timeout' => 600]);
			clearstatcache(true, $path);
			if (filesize($path) !== $want['bytes'] || hash_file('sha256', $path) !== $want['sha256']) {
				throw new \RuntimeException('Die Datei kam unvollständig an');
			}
			$dir = $this->folder();
			$name = $want['sha256'] . '.bin';
			$from = fopen($path, 'rb');
			$dir->fileExists($name) ? $dir->getFile($name)->putContent($from) : $dir->newFile($name, $from);
			if (is_resource($from)) {
				fclose($from);
			}
			$list = json_encode($want);
			$dir->fileExists(self::LIST) ? $dir->getFile(self::LIST)->putContent($list) : $dir->newFile(self::LIST, $list);
			foreach ($dir->getDirectoryListing() as $f) {
				if (str_ends_with($f->getName(), '.bin') && $f->getName() !== $name) {
					$f->delete();
				}
			}
		} finally {
			@unlink($path);
		}
		return $this->status();
	}

	/** Eine Aufnahme aus der geladenen Datei, null, wenn es sie nicht gibt. */
	public function sound(string $id): ?string {
		$d = $this->stored();
		$e = $d['index'][$id] ?? null;
		if (!$e) {
			return null;
		}
		$f = $this->folder()->getFile($d['sha256'] . '.bin')->read();
		if (!is_resource($f)) {
			return null;
		}
		try {
			if (fseek($f, $e[0]) !== 0) {
				return null;
			}
			$s = stream_get_contents($f, $e[1]);
			return is_string($s) && strlen($s) === $e[1] ? $s : null;
		} finally {
			fclose($f);
		}
	}
}
