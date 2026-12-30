<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Controller;

use OCA\Schachtrainer\AppInfo\Application;
use OCA\Schachtrainer\Service\Rounds;
use OCP\AppFramework\Controller;
use OCP\AppFramework\Http\Attribute\FrontpageRoute;
use OCP\AppFramework\Http\Attribute\NoAdminRequired;
use OCP\AppFramework\Http\Attribute\UserRateLimit;
use OCP\AppFramework\Http\JSONResponse;
use OCP\IRequest;
use OCP\IUserSession;

/** Klassenrunde, Seite des Dozenten. Wer mitübt, erfährt sein Brett über /api/tasks und /api/live. */
class RoundController extends Controller {
	public function __construct(IRequest $request, private IUserSession $session, private Rounds $rounds) {
		parent::__construct(Application::APP_ID, $request);
	}

	private function uid(): string {
		return $this->session->getUser()?->getUID() ?? '';
	}

	private function round(?array $round): JSONResponse {
		return $round ? new JSONResponse($round) : new JSONResponse(['detail' => 'Runde nicht gefunden'], 404);
	}

	#[NoAdminRequired]
	#[UserRateLimit(limit: 60, period: 3600)]
	#[FrontpageRoute(verb: 'POST', url: '/api/groups/rounds')]
	public function start(string $group = '', array $boards = [], array $openings = [], int $turns = 0, int $minutes = 0): JSONResponse {
		$round = $this->rounds->start($this->uid(), $group, $boards, $openings, $turns, $minutes, time());
		return $round ? new JSONResponse($round) : new JSONResponse(['detail' => 'Das geht nur mit Leuten aus der eigenen Gruppe'], 400);
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'GET', url: '/api/groups/rounds/{id}', requirements: ['id' => '\d{1,18}'])]
	public function look(int $id): JSONResponse {
		return $this->round($this->rounds->look($this->uid(), $id, time()));
	}

	#[NoAdminRequired]
	#[UserRateLimit(limit: 300, period: 3600)]
	#[FrontpageRoute(verb: 'POST', url: '/api/groups/rounds/{id}/next', requirements: ['id' => '\d{1,18}'])]
	public function next(int $id, int $turn = -1): JSONResponse {
		return $this->round($this->rounds->next($this->uid(), $id, $turn, time()));
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'DELETE', url: '/api/groups/rounds/{id}', requirements: ['id' => '\d{1,18}'])]
	public function end(int $id): JSONResponse {
		return $this->round($this->rounds->end($this->uid(), $id, time()) ? ['ok' => true] : null);
	}
}
