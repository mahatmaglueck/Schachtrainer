<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Controller;

use OCA\Schachtrainer\AppInfo\Application;
use OCA\Schachtrainer\Service\Champions;
use OCP\AppFramework\Controller;
use OCP\AppFramework\Http\Attribute\FrontpageRoute;
use OCP\AppFramework\Http\Attribute\NoAdminRequired;
use OCP\AppFramework\Http\JSONResponse;
use OCP\IRequest;
use OCP\IUserSession;

/** Alle Weltmeister, ihre Partien und „Du spielst wie …“. */
class ChampionController extends Controller {
	public function __construct(
		IRequest $request,
		private IUserSession $session,
		private Champions $champions,
	) {
		parent::__construct(Application::APP_ID, $request);
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'GET', url: '/api/champions')]
	public function list(): JSONResponse {
		return new JSONResponse(['need' => Champions::NEED, 'list' => $this->champions->list(), 'me' => $this->champions->like($this->session->getUser()?->getUID() ?? '')]);
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'GET', url: '/api/champions/{id}', requirements: ['id' => '[a-z]{3,14}'])]
	public function games(string $id): JSONResponse {
		$games = $this->champions->games($id);
		return $games === null ? new JSONResponse(['detail' => 'Nicht bekannt'], 404) : new JSONResponse(['games' => $games, 'matches' => $this->champions->matches($id)]);
	}
}
