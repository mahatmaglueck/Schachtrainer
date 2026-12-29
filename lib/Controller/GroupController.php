<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Controller;

use OCA\Schachtrainer\AppInfo\Application;
use OCA\Schachtrainer\Service\Groups;
use OCP\AppFramework\Controller;
use OCP\AppFramework\Http\Attribute\FrontpageRoute;
use OCP\AppFramework\Http\Attribute\NoAdminRequired;
use OCP\AppFramework\Http\JSONResponse;
use OCP\IRequest;
use OCP\IUserSession;

/** Dozenten-Bereich. Wer keine Gruppe verwaltet, bekommt hier nichts, auch wenn er die Adresse kennt. */
class GroupController extends Controller {
	public function __construct(IRequest $request, private IUserSession $session, private Groups $groups) {
		parent::__construct(Application::APP_ID, $request);
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'GET', url: '/api/groups')]
	public function index(): JSONResponse {
		$list = $this->groups->list($this->session->getUser()?->getUID() ?? '');
		return $list ? new JSONResponse(['groups' => $list]) : new JSONResponse(['detail' => 'Nur für Gruppenadministration'], 403);
	}
}
