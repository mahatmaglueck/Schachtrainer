<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Controller;

use OCA\Schachtrainer\AppInfo\Application;
use OCA\Schachtrainer\Service\BotLive;
use OCP\AppFramework\Controller;
use OCP\AppFramework\Http\Attribute\FrontpageRoute;
use OCP\AppFramework\Http\Attribute\NoAdminRequired;
use OCP\AppFramework\Http\Attribute\NoCSRFRequired;
use OCP\AppFramework\Http\Attribute\PublicPage;
use OCP\AppFramework\Http\Attribute\UserRateLimit;
use OCP\AppFramework\Http\JSONResponse;
use OCP\IRequest;
use OCP\IUserSession;

/** Eine Partie gegen einen Bot live zeigen. Wer teilen und wer zusehen darf, prüft BotLive. Die Seite zum Zusehen ist /watch (MatchController). */
class BotLiveController extends Controller {
	public function __construct(IRequest $request, private IUserSession $session, private BotLive $live) {
		parent::__construct(Application::APP_ID, $request);
	}

	private function uid(): string {
		return $this->session->getUser()?->getUID() ?? '';
	}

	#[NoAdminRequired]
	#[UserRateLimit(limit: 60, period: 3600)]
	#[FrontpageRoute(verb: 'POST', url: '/api/botlive')]
	public function start(string $bot = '', string $side = '', string $fen = '', string $moves = '', string $scope = '', string $target = ''): JSONResponse {
		$live = $this->live->start($this->uid(), $bot, $side, $fen, $moves, $scope, $target, time());
		return $live ? new JSONResponse($live) : new JSONResponse(['detail' => 'Freigabe nicht möglich'], 403);
	}

	#[NoAdminRequired]
	#[UserRateLimit(limit: 3600, period: 3600)]
	#[FrontpageRoute(verb: 'POST', url: '/api/botlive/{id}', requirements: ['id' => '\d{1,18}'])]
	public function update(int $id, string $moves = '', string $result = '*'): JSONResponse {
		return $this->live->update($this->uid(), $id, $moves, $result, time())
			? new JSONResponse(['ok' => true]) : new JSONResponse(['detail' => 'Freigabe nicht gefunden'], 404);
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'DELETE', url: '/api/botlive/{id}', requirements: ['id' => '\d{1,18}'])]
	public function end(int $id): JSONResponse {
		$this->live->end($this->uid(), $id);
		return new JSONResponse(['ok' => true]);
	}

	#[PublicPage]
	#[NoCSRFRequired]
	#[FrontpageRoute(verb: 'GET', url: '/watch/bot/{id}', requirements: ['id' => '\d{1,18}'])]
	public function stream(int $id): JSONResponse {
		$game = $this->live->show($id, (string)$this->request->getHeader('X-Chess-View'), $this->uid(), time());
		$r = $game ? new JSONResponse($game) : new JSONResponse(['detail' => '–'], 404);
		$r->addHeader('Cache-Control', 'private, no-store');
		return $r;
	}
}
