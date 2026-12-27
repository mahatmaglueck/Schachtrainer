<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Controller;

use OCA\Schachtrainer\AppInfo\Application;
use OCA\Schachtrainer\Service\WorldMatches;
use OCP\AppFramework\Controller;
use OCP\AppFramework\Http\Attribute\FrontpageRoute;
use OCP\AppFramework\Http\Attribute\NoAdminRequired;
use OCP\AppFramework\Http\JSONResponse;
use OCP\IRequest;

/** Partien der Weltmeisterschaften: ansehen dürfen alle, laden nur die Verwaltung. */
class WorldController extends Controller {
	public function __construct(IRequest $request, private WorldMatches $matches) {
		parent::__construct(Application::APP_ID, $request);
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'GET', url: '/api/wm')]
	public function overview(): JSONResponse {
		return new JSONResponse($this->matches->overview());
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'GET', url: '/api/wm/{id}', requirements: ['id' => '[a-z]{8,10}\d{4}[ab]?'])]
	public function games(string $id): JSONResponse {
		$games = $this->matches->games($id);
		return $games ? new JSONResponse(['games' => $games]) : new JSONResponse(['detail' => 'Nicht geladen'], 404);
	}

	/** Die nächsten Dateien holen. Ohne NoAdminRequired lehnt Nextcloud alle anderen ab. */
	#[FrontpageRoute(verb: 'POST', url: '/api/admin/wm')]
	public function load(): JSONResponse {
		@set_time_limit(180);
		return new JSONResponse($this->matches->load());
	}
}
