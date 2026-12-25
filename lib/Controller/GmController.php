<?php
declare(strict_types=1);

namespace OCA\Schachtrainer\Controller;

use OCA\Schachtrainer\AppInfo\Application;
use OCA\Schachtrainer\Service\Engine;
use OCA\Schachtrainer\Service\GmArchive;
use OCP\AppFramework\Controller;
use OCP\AppFramework\Http\Attribute\FrontpageRoute;
use OCP\AppFramework\Http\Attribute\NoAdminRequired;
use OCP\AppFramework\Http\JSONResponse;
use OCP\IRequest;
use OCP\IUserSession;

/** Großmeister aus der FIDE-Liste und ihre Turnierpartien. Die Engine hält den Bestand, diese App fragt nur ab. */
class GmController extends Controller {
	public function __construct(IRequest $request, private Engine $engine, private GmArchive $archive, private IUserSession $session) {
		parent::__construct(Application::APP_ID, $request);
	}

	private function answer(string $path, int $timeout = 20): JSONResponse {
		[$code, $j] = $this->engine->call('GET', '/engine/v1/gm' . $path, null, $timeout);
		return new JSONResponse($code === 200 ? $j : ['detail' => $j['detail'] ?? 'Nicht verfügbar'], $code === 200 || $code === 404 ? $code : 502);
	}

	/** Ohne Engine oder mit einer älteren Engine bleibt die Suche nutzbar, nur ohne FIDE-Treffer. */
	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'GET', url: '/api/gm')]
	public function search(string $q = '', string $fed = '', int $offset = 0, string $ids = ''): JSONResponse {
		// state sagt der Oberfläche, warum die FIDE-Liste fehlt: keine Engine, zu alte Engine, Liste nicht geladen.
		$none = fn (string $state) => new JSONResponse(['players' => [], 'ready' => false, 'state' => $state]);
		if (!$this->engine->configured()) {
			return $none('off');
		}
		$fed = preg_match('/^[A-Z]{3}$/', $fed) ? $fed : '';
		[$code, $j] = $this->engine->call('GET', '/engine/v1/gm?' . http_build_query(['q' => mb_substr($q, 0, 60), 'fed' => $fed, 'offset' => max(0, $offset),
			'ids' => preg_match('/^\d{1,10}(,\d{1,10}){0,299}$/', $ids) ? $ids : '']), null, 15);
		if ($code !== 200 || !isset($j['players'])) {
			return $none($code === 404 ? 'old' : 'off');
		}
		return empty($j['ready']) ? $none('empty') : new JSONResponse($j + ['state' => 'ok']);
	}

	/** Bilanz, Eröffnungen, Fehler und Endspiele für das gemeinsame Profil. */
	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'GET', url: '/api/gm/{id}/profile', requirements: ['id' => '\d{1,10}'])]
	public function profile(int $id): JSONResponse {
		return $this->answer('/' . $id . '/profile', 30);
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'GET', url: '/api/gm/{id}/games', requirements: ['id' => '\d{1,10}'])]
	public function games(int $id, int $offset = 0, string $q = '', string $result = '', string $side = '', string $opening = '',
		string $year = '', string $speed = '', string $sort = 'date', int $up = 0): JSONResponse {
		return $this->answer('/' . $id . '/games?' . http_build_query(['offset' => max(0, $offset), 'q' => mb_substr($q, 0, 60), 'result' => $result,
			'side' => $side, 'opening' => mb_substr($opening, 0, 120), 'year' => $year, 'speed' => $speed, 'sort' => $sort, 'up' => $up ? 1 : 0]));
	}

	/** Wie weit eine Eröffnung mit Partien von Großmeistern übereinstimmt. Ohne Engine oder Partien: nichts, kein Fehler. */
	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'GET', url: '/api/gm/line')]
	public function line(string $moves = ''): JSONResponse {
		$none = new JSONResponse(['ready' => false, 'plies' => [], 'games' => new \stdClass()]);
		if (!$this->engine->configured() || !preg_match('/^[a-h][1-8][a-h][1-8][qrbn]?(,[a-h][1-8][a-h][1-8][qrbn]?){0,23}$/', $moves)) {
			return $none;
		}
		[$code, $j] = $this->engine->call('GET', '/engine/v1/gm/line?' . http_build_query(['moves' => $moves]), null, 8);
		return $code === 200 && isset($j['plies']) ? new JSONResponse($j) : $none;
	}

	/** Bilanz und Vorbildpartien zu einer Bauernstruktur. Welche es gibt, weiß die Engine, eine unbekannte hat dort keine Partien. */
	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'GET', url: '/api/gm/struct/{k}', requirements: ['k' => '[a-z]{2,8}'])]
	public function struct(string $k): JSONResponse {
		return $this->engine->configured() ? $this->answer('/struct/' . $k, 8) : new JSONResponse(['n' => 0, 'games' => []]);
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'GET', url: '/api/gm/game/{gid}', requirements: ['gid' => '[A-Za-z0-9]{8}'])]
	public function game(string $gid): JSONResponse {
		return $this->answer('/game/' . $gid);
	}

	private function save(callable $write): JSONResponse {
		try {
			return new JSONResponse(['path' => $write($this->session->getUser()?->getUID() ?? '')]);
		} catch (\Throwable $e) {
			return new JSONResponse(['detail' => 'Speichern nicht möglich'], 409);
		}
	}

	/** Alle Partien eines Großmeisters als eine PGN-Datei. */
	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'POST', url: '/api/gm/{id}/save', requirements: ['id' => '\d{1,10}'])]
	public function saveAll(int $id): JSONResponse {
		[$code, $j] = $this->engine->call('GET', '/engine/v1/gm/' . $id . '/pgn', null, 60);
		if ($code !== 200 || empty($j['pgn'])) {
			return new JSONResponse(['detail' => 'Partien nicht verfügbar'], $code === 404 ? 404 : 502);
		}
		return $this->save(fn (string $uid) => $this->archive->saveAll($uid, (string)$j['player']['name'], (string)$j['pgn']));
	}

	/** Eine nachgespielte Partie mit den Erklärungen zu den Schlüsselstellen. notes: {Halbzug: Text} */
	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'POST', url: '/api/gm/game/{gid}/save', requirements: ['gid' => '[A-Za-z0-9]{8}'])]
	public function saveGame(string $gid, string $side = 'w', array $notes = []): JSONResponse {
		[$code, $j] = $this->engine->call('GET', '/engine/v1/gm/game/' . $gid, null, 20);
		if ($code !== 200 || empty($j['pgn'])) {
			return new JSONResponse(['detail' => 'Partie nicht verfügbar'], $code === 404 ? 404 : 502);
		}
		return $this->save(fn (string $uid) => $this->archive->saveGame($uid, (string)$j[$side === 'b' ? 'black' : 'white'], $j, $notes));
	}
}
