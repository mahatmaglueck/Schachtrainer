<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Controller;

use OCA\Schachtrainer\AppInfo\Application;
use OCA\Schachtrainer\Service\Live;
use OCA\Schachtrainer\Service\Rounds;
use OCP\AppFramework\Controller;
use OCP\AppFramework\Http\Attribute\FrontpageRoute;
use OCP\AppFramework\Http\Attribute\NoAdminRequired;
use OCP\AppFramework\Http\Attribute\UserRateLimit;
use OCP\AppFramework\Http\JSONResponse;
use OCP\IRequest;
use OCP\IUserSession;

/** Gemeinsam lösen in der Stunde. Unter /api/groups/live der Dozent, unter /api/live die Lernenden, dort steht auch ihre Klassenrunde. Wer was darf, prüft Live bei jeder Abfrage. */
class LiveController extends Controller {
	public function __construct(IRequest $request, private IUserSession $session, private Live $live, private Rounds $rounds) {
		parent::__construct(Application::APP_ID, $request);
	}

	private function uid(): string {
		return $this->session->getUser()?->getUID() ?? '';
	}

	private function round(?array $round): JSONResponse {
		return $round ? new JSONResponse($round) : new JSONResponse(['detail' => 'Stellung nicht gefunden'], 404);
	}

	#[NoAdminRequired]
	#[UserRateLimit(limit: 300, period: 3600)]
	#[FrontpageRoute(verb: 'POST', url: '/api/groups/live')]
	public function start(string $group = '', string $fen = '', string $last = '', string $line = ''): JSONResponse {
		$round = $this->live->start($this->uid(), $group, $fen, $last, $line, time());
		return $round ? new JSONResponse($round) : new JSONResponse(['detail' => 'Das geht nur mit einer gültigen Stellung und der eigenen Gruppe'], 400);
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'GET', url: '/api/groups/live/{id}', requirements: ['id' => '\d{1,18}'])]
	public function look(int $id): JSONResponse {
		return $this->round($this->live->look($this->uid(), $id, time()));
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'POST', url: '/api/groups/live/{id}/show', requirements: ['id' => '\d{1,18}'])]
	public function show(int $id): JSONResponse {
		return $this->round($this->live->show($this->uid(), $id, time()));
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'DELETE', url: '/api/groups/live/{id}', requirements: ['id' => '\d{1,18}'])]
	public function end(int $id): JSONResponse {
		return $this->round($this->live->end($this->uid(), $id) ? ['ok' => true] : null);
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'GET', url: '/api/live')]
	public function mine(): JSONResponse {
		return new JSONResponse(['live' => $this->live->mine($this->uid(), time()), 'rounds' => $this->rounds->mine($this->uid(), time())]);
	}

	#[NoAdminRequired]
	#[UserRateLimit(limit: 600, period: 3600)]
	#[FrontpageRoute(verb: 'POST', url: '/api/live/{id}', requirements: ['id' => '\d{1,18}'])]
	public function move(int $id, string $move = ''): JSONResponse {
		return $this->round($this->live->move($this->uid(), $id, $move, time()) ? ['ok' => true] : null);
	}
}
