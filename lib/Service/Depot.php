<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Service;

use OCP\Files\IAppData;
use OCP\Files\NotFoundException;
use OCP\Files\SimpleFS\ISimpleFolder;
use OCP\Http\Client\IClientService;
use OCP\ITempManager;

/**
 * Nachgeladene Dateien in den App-Daten dieser Nextcloud. Eine Datei ist nichts als viele kleine Dateien hintereinander, ihr Eintrag sagt,
 * wo jede beginnt und wie lang sie ist. Gelesen wird direkt daraus, entpackt wird nie.
 * Geladen wird nur von den Releases dieser App, und nur, was in Größe und Prüfsumme zum Eintrag passt.
 */
class Depot {
	public const SOURCE = 'https://github.com/mahatmaglueck/Schachtrainer/releases/download/';

	public function __construct(
		private IAppData $data,
		private IClientService $clients,
		private ITempManager $temp,
	) {
	}

	/** Eintrag prüfen: url, bytes, sha256 und index (Name → [Beginn, Länge, Prüfsumme des Inhalts]). */
	public static function valid(mixed $d): ?array {
		if (!is_array($d) || !is_string($d['url'] ?? null) || !str_starts_with($d['url'], self::SOURCE) || !is_int($d['bytes'] ?? null) || $d['bytes'] < 1
			|| !preg_match('/^[0-9a-f]{64}$/D', (string)($d['sha256'] ?? '')) || !is_array($d['index'] ?? null) || !$d['index']) {
			return null;
		}
		foreach ($d['index'] as $id => $e) {
			if (!preg_match('/^[a-z0-9-]{3,40}(\.[a-z0-9]{2,4})?$/D', (string)$id) || !is_array($e) || !is_int($e[0] ?? null) || !is_int($e[1] ?? null) || !is_string($e[2] ?? null)
				|| $e[0] < 0 || $e[1] < 1 || $e[0] + $e[1] > $d['bytes']) {
				return null;
			}
		}
		return $d;
	}

	public function folder(string $folder): ISimpleFolder {
		try {
			return $this->data->getFolder($folder);
		} catch (NotFoundException $e) {
			return $this->data->newFolder($folder);
		}
	}

	/** Text ablegen oder ersetzen. */
	public function write(string $folder, string $name, string $content): void {
		$dir = $this->folder($folder);
		$dir->fileExists($name) ? $dir->getFile($name)->putContent($content) : $dir->newFile($name, $content);
	}

	/** Eintrag eines geladenen Pakets, sofern seine Datei vollständig da ist. */
	public function stored(string $folder, string $name): ?array {
		try {
			$dir = $this->folder($folder);
			$d = self::valid(json_decode($dir->getFile($name . '.json')->getContent(), true));
			return $d && (int)$dir->getFile($d['sha256'] . '.bin')->getSize() === $d['bytes'] ? $d : null;
		} catch (NotFoundException $e) {
			return null;
		}
	}

	/** Laden. Erst wenn Größe und Prüfsumme stimmen und $check nichts einwendet, ersetzt die neue Datei die alte. */
	public function load(string $folder, string $name, array $want, int $timeout = 600, ?callable $check = null): void {
		$path = $this->temp->getTemporaryFile('.bin');
		if (!is_string($path)) {
			throw new \RuntimeException('Kein Platz für eine Zwischendatei');
		}
		try {
			$this->clients->newClient()->get($want['url'], ['sink' => $path, 'timeout' => $timeout]);
			clearstatcache(true, $path);
			if (filesize($path) !== $want['bytes'] || hash_file('sha256', $path) !== $want['sha256']) {
				throw new \RuntimeException('Die Datei kam unvollständig an');
			}
			if ($check) {
				$check($path);
			}
			$dir = $this->folder($folder);
			$file = $want['sha256'] . '.bin';
			$before = $this->stored($folder, $name);
			$from = fopen($path, 'rb');
			$dir->fileExists($file) ? $dir->getFile($file)->putContent($from) : $dir->newFile($file, $from);
			if (is_resource($from)) {
				fclose($from);
			}
			$this->write($folder, $name . '.json', json_encode($want));
			if ($before && $before['sha256'] !== $want['sha256']) {
				$dir->getFile($before['sha256'] . '.bin')->delete();
			}
		} finally {
			@unlink($path);
		}
	}

	/** Eine kleine Datei aus dem geladenen Paket, null, wenn es sie nicht gibt. */
	public function read(string $folder, ?array $entry, string $id): ?string {
		$e = $entry['index'][$id] ?? null;
		if (!$e) {
			return null;
		}
		$f = $this->folder($folder)->getFile($entry['sha256'] . '.bin')->read();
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
