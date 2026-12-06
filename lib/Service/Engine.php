<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Service;

use OCP\Http\Client\IClientService;
use OCP\IAppConfig;
use OCP\IUserSession;

/**
 * Verbindung zur optionalen „Schachtrainer Engine“ (Docker/AppAPI) – auf diesem oder einem anderen Server.
 * Die Engine rechnet nur: Gegner-Züge (zustandslos) und Bot-Bau. Gespeichert wird alles hier.
 */
class Engine {
	public function __construct(
		private IAppConfig $config,
		private IClientService $clients,
		private IUserSession $session,
	) {
	}

	public function url(): string {
		return rtrim($this->config->getValueString('schachtrainer', 'engine_url', ''), '/');
	}

	public const LOCAL_APP = 'schachtrainer_engine';

	/** Ist die Engine als ExApp auf dieser Nextcloud installiert? Dann geht es ohne Adresse und Schlüssel. */
	public function local(): bool {
		if ($this->url() !== '' || !class_exists('\\OCA\\AppAPI\\PublicFunctions')) {
			return false;
		}
		try {
			$e = \OCP\Server::get(\OCA\AppAPI\PublicFunctions::class)->getExApp(self::LOCAL_APP);
			return is_array($e) && !empty($e['enabled']);
		} catch (\Throwable $e) {
			return false;
		}
	}

	public function configured(): bool {
		return ($this->url() !== '' && $this->config->getValueString('schachtrainer', 'engine_key', '') !== '') || $this->local();
	}

	/** @return array{0:int,1:array} Statuscode und Antwort */
	public function call(string $method, string $path, ?array $body = null, int $timeout = 30): array {
		if (!$this->configured()) {
			return [503, ['detail' => 'Keine Engine eingerichtet']];
		}
		if ($this->url() === '') {
			try {
				$r = \OCP\Server::get(\OCA\AppAPI\PublicFunctions::class)
					->exAppRequest(self::LOCAL_APP, $path, $this->session->getUser()?->getUID(), $method, $body ?? [], ['timeout' => $timeout, 'http_errors' => false]);
				if (is_array($r)) {
					return [502, ['detail' => 'Engine nicht erreichbar']];
				}
				$j = json_decode((string)$r->getBody(), true);
				return [$r->getStatusCode(), is_array($j) ? $j : ['detail' => 'Ungültige Antwort der Engine']];
			} catch (\Throwable $e) {
				return [502, ['detail' => 'Engine nicht erreichbar']];
			}
		}
		$opts = [
			'headers' => ['X-Engine-Key' => $this->config->getValueString('schachtrainer', 'engine_key', ''), 'Accept' => 'application/json'],
			'timeout' => $timeout,
			'http_errors' => false,
			'nextcloud' => ['allow_local_address' => true],
		];
		if ($body !== null) {
			$opts['json'] = $body;
		}
		try {
			$client = $this->clients->newClient();
			$r = $method === 'GET' ? $client->get($this->url() . $path, $opts) : $client->post($this->url() . $path, $opts);
			$j = json_decode((string)$r->getBody(), true);
			return [$r->getStatusCode(), is_array($j) ? $j : ['detail' => 'Ungültige Antwort der Engine']];
		} catch (\Throwable $e) {
			return [502, ['detail' => 'Engine nicht erreichbar']];
		}
	}

	/** Kurzer Status für die Oberfläche (60 s zwischengespeichert). */
	public function status(): array {
		if (!$this->configured()) {
			return ['remote' => false, 'maia' => false, 'stockfish' => false];
		}
		$cache = $this->config->getValueString('schachtrainer', 'engine_status', '');
		$c = $cache ? json_decode($cache, true) : null;
		if (is_array($c) && ($c['t'] ?? 0) > time() - 60) {
			return $c['s'];
		}
		[$code, $j] = $this->call('GET', '/engine/v1/info', null, 8);
		$s = $code === 200
			? ['remote' => true, 'mode' => $this->url() === '' ? 'local' : 'remote', 'maia' => (bool)($j['engines']['maia'] ?? false), 'stockfish' => (bool)($j['engines']['stockfish'] ?? false),
				'limits' => $j['limits'] ?? null, 'today' => $j['today'] ?? null, 'privacy' => $j['privacy'] ?? '']
			: ['remote' => false, 'maia' => false, 'stockfish' => false, 'error' => $j['detail'] ?? ('Fehler ' . $code)];
		$this->config->setValueString('schachtrainer', 'engine_status', json_encode(['t' => time(), 's' => $s]));
		return $s;
	}
}
