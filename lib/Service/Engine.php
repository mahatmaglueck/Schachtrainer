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

	/**
	 * $uid: für wen gerechnet wird. Hintergrundaufgaben müssen ihn nennen, denn dort ist niemand angemeldet, und ohne Benutzer lehnt die
	 * Engine auf derselben Nextcloud ab.
	 * @return array{0:int,1:array} Statuscode und Antwort
	 */
	public function call(string $method, string $path, ?array $body = null, int $timeout = 30, ?string $uid = null): array {
		if (!$this->configured()) {
			return [503, ['detail' => 'Keine Engine eingerichtet']];
		}
		if ($this->url() === '') {
			try {
				$r = \OCP\Server::get(\OCA\AppAPI\PublicFunctions::class)
					->exAppRequest(self::LOCAL_APP, $path, $uid ?? $this->session->getUser()?->getUID(), $method, $body ?? [], ['timeout' => $timeout, 'http_errors' => false]);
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

	/**
	 * Verbindungstest für die Einstellungen: erkennt die typischen Fehler und erklärt sie in einem Satz.
	 * @return array{ok:bool,kind:string,msg:string}
	 */
	public function diagnose(string $url, string $key): array {
		$url = rtrim(trim($url), '/');
		if ($url === '') {
			return $this->local()
				? ['ok' => true, 'kind' => 'local', 'msg' => 'Die Schachtrainer Engine ist auf dieser Nextcloud installiert und wird automatisch genutzt.']
				: ['ok' => false, 'kind' => 'none', 'msg' => 'Keine Engine eingetragen. Alles außer „Spieler nachbauen“ funktioniert trotzdem.'];
		}
		$client = $this->clients->newClient();
		$get = function (string $u, array $h = []) use ($client) {
			try {
				$r = $client->get($u, ['headers' => $h + ['Accept' => 'application/json'], 'timeout' => 8, 'http_errors' => false, 'nextcloud' => ['allow_local_address' => true]]);
				return [$r->getStatusCode(), (string)$r->getBody()];
			} catch (\Throwable $e) {
				return [0, $e->getMessage()];
			}
		};
		[$code, $body] = $get($url . '/engine/v1/info', $key !== '' ? ['X-Engine-Key' => $key] : []);
		$j = json_decode($body, true);
		if ($code === 200 && is_array($j) && isset($j['engines'])) {
			$maia = !empty($j['engines']['maia']);
			return ['ok' => true, 'kind' => 'ok', 'msg' => 'Engine gefunden und Schlüssel gültig' . ($maia ? ' – menschlich spielende Gegner (Maia) verfügbar.' : '.')];
		}
		if (in_array($code, [401, 403], true) && is_array($j)) {
			return ['ok' => false, 'kind' => 'key', 'msg' => $key === ''
				? 'Engine gefunden, aber es fehlt der Zugangsschlüssel (ste_…). Er wird auf dem Engine-Server mit „python3 engine_keys.py add Name“ erzeugt.'
				: 'Engine gefunden, aber der Zugangsschlüssel ist ungültig oder gesperrt.'];
		}
		if ($code === 0) {
			return ['ok' => false, 'kind' => 'down', 'msg' => 'Unter dieser Adresse antwortet niemand. Läuft der Engine-Server, und stimmen Adresse und Port (meist :8000)?'];
		}
		// Häufige Verwechslung: die Adresse eines KI-Servers (Ollama, LocalAI, OpenAI-kompatibel)
		$base = preg_replace('#/v1$#', '', $url);
		[$c2, $b2] = $get($base . '/api/tags');
		$j2 = json_decode($b2, true);
		[$c3, $b3] = $c2 === 200 ? [0, ''] : $get($url . (str_ends_with($url, '/v1') ? '' : '/v1') . '/models');
		$j3 = json_decode($b3, true);
		if (($c2 === 200 && is_array($j2) && isset($j2['models'])) || str_contains($body, 'Ollama is running')) {
			return ['ok' => false, 'kind' => 'ollama', 'msg' => 'Unter dieser Adresse läuft Ollama (eine KI), nicht die Schachtrainer Engine. Die KI gehört in die Nextcloud-Einstellungen unter „Künstliche Intelligenz“; hier die Adresse der Engine eintragen (meist Port 8000).'];
		}
		if ($c3 === 200 && is_array($j3) && isset($j3['data'])) {
			return ['ok' => false, 'kind' => 'ai', 'msg' => 'Unter dieser Adresse läuft ein KI-Dienst (OpenAI-kompatibel), nicht die Schachtrainer Engine. Die KI gehört in die Nextcloud-Einstellungen unter „Künstliche Intelligenz“.'];
		}
		return ['ok' => false, 'kind' => 'other', 'msg' => 'Unter dieser Adresse antwortet ein anderer Dienst (HTTP ' . $code . '), nicht die Schachtrainer Engine. Bitte die Adresse prüfen – ohne „/engine/v1“ am Ende.'];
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
		// Die Antwort hat gedauert, inzwischen kann ein anderer Aufruf geschrieben haben.
		$this->config->clearCache();
		$this->config->setValueString('schachtrainer', 'engine_status', json_encode(['t' => time(), 's' => $s]));
		return $s;
	}
}
