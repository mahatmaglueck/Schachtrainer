<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Service;

use OCA\Schachtrainer\AppInfo\Application;
use OCP\Files\NotFoundException;

/**
 * Unterschriebenes Verzeichnis bei einem Release auf GitHub, für Geschichten und Rätsel. Unterschrieben wird mit demselben Schlüssel
 * wie das App-Paket. Ohne gültige Unterschrift gilt nichts. Braucht $depot, $clients, $config, $system und $time,
 * dazu die Konstanten INDEX, FOLDER, LIST und PAUSE (in der Klasse, PHP 8.1 kennt sie im Trait nicht).
 */
trait SignedIndex {
	public string $root = __DIR__ . '/../..';

	/** Unterschriebenen Inhalt prüfen und lesen. */
	abstract private function open(string $raw): ?array;

	/** Umschlag öffnen: {data: Text, sig: Unterschrift}. Erst prüfen, dann lesen. */
	private function unseal(string $raw): ?array {
		$e = strlen($raw) < 2000000 ? json_decode($raw, true) : null;
		$key = openssl_pkey_get_public((string)@file_get_contents($this->root . '/data/geschichten.pem'));
		if (!is_array($e) || !is_string($e['data'] ?? null) || !is_string($e['sig'] ?? null) || !$key
			|| openssl_verify($e['data'], (string)base64_decode($e['sig'], true), $key, OPENSSL_ALGO_SHA512) !== 1) {
			return null;
		}
		$d = json_decode($e['data'], true);
		return is_array($d) && is_int($d['serial'] ?? null) ? $d : null;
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
		$key = self::FOLDER . '_next';
		$waits = fn (): bool => $this->time->getTime() < $this->config->getValueInt(Application::APP_ID, $key, 0);
		if (!$this->online() || $waits()) {
			return;
		}
		// Nextcloud merkt sich Einstellungen einige Sekunden. War gerade ein anderer Aufruf schneller, fragt der schon.
		$this->config->clearCache();
		if ($waits()) {
			return;
		}
		$this->config->setValueInt(Application::APP_ID, $key, $this->time->getTime() + self::PAUSE);
		try {
			$raw = (string)$this->clients->newClient()->get(self::INDEX, ['timeout' => 20])->getBody();
			$new = $this->open($raw);
			if (!$new) {
				throw new \RuntimeException('Das Verzeichnis ist nicht gültig unterschrieben: ' . self::FOLDER);
			}
			if ($new['serial'] >= ($this->index()['serial'] ?? 0)) {
				$this->depot->write(self::FOLDER, self::LIST, $raw);
			}
		} catch (\Throwable $e) {
			// In einer Viertelstunde wieder, damit ein kurzer Ausfall nicht einen halben Tag kostet.
			$this->config->clearCache();
			$this->config->setValueInt(Application::APP_ID, $key, $this->time->getTime() + 900);
			throw $e;
		}
	}

	/** Wann diese Nextcloud etwas zum ersten Mal gesehen hat: Kennung → Zeitpunkt. */
	private function firstSeen(array $ids): array {
		$key = self::FOLDER . '_seen';
		$read = fn (): array => json_decode($this->config->getValueString(Application::APP_ID, $key, '{}'), true) ?: [];
		$merge = fn (array $seen): array => array_intersect_key($seen, array_flip($ids)) + array_fill_keys($ids, $this->time->getTime());
		$seen = $read();
		$now = $merge($seen);
		if ($now != $seen) {
			// Vor dem Schreiben zählt der frische Stand: Ein anderer Aufruf kann es gerade eingetragen haben.
			$this->config->clearCache();
			$seen = $read();
			$now = $merge($seen);
		}
		if ($now != $seen) {
			$this->config->setValueString(Application::APP_ID, $key, (string)json_encode($now ?: new \stdClass()));
		}
		return $now;
	}
}
