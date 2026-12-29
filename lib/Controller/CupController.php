<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Controller;

use OCA\Schachtrainer\AppInfo\Application;
use OCA\Schachtrainer\Service\Cups;
use OCP\AppFramework\Controller;
use OCP\AppFramework\Http\Attribute\FrontpageRoute;
use OCP\AppFramework\Http\Attribute\NoAdminRequired;
use OCP\AppFramework\Http\Attribute\UserRateLimit;
use OCP\AppFramework\Http\JSONResponse;
use OCP\IRequest;
use OCP\IUserSession;

/** Turniere für alle in der Nextcloud. Wer leitet, wer mitspielt und wer was darf, prüft Cups bei jeder Abfrage. */
class CupController extends Controller {
	public function __construct(IRequest $request, private IUserSession $session, private Cups $cups) {
		parent::__construct(Application::APP_ID, $request);
	}

	private function uid(): string {
		return $this->session->getUser()?->getUID() ?? '';
	}

	private function cup(?array $cup): JSONResponse {
		return $cup ? new JSONResponse($cup) : new JSONResponse(['detail' => 'Turnier nicht gefunden'], 404);
	}

	private function attempt(callable $do): JSONResponse {
		try {
			return $this->cup($do());
		} catch (\DomainException $e) {
			return new JSONResponse(['detail' => 'Die Partie hat sich gerade geändert'], 409);
		}
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'GET', url: '/api/cups')]
	public function index(): JSONResponse {
		return new JSONResponse(['cups' => $this->cups->mine($this->uid(), time())]);
	}

	#[NoAdminRequired]
	#[UserRateLimit(limit: 10, period: 3600)]
	#[FrontpageRoute(verb: 'POST', url: '/api/cups')]
	public function create(string $group = '', array $to = [], bool $me = false, string $mode = 'swiss', int $rounds = 5, int $days = 3, string $begins = '', int $at = 0): JSONResponse {
		$cup = $this->cups->create($this->uid(), $group, array_map('strval', array_values(array_filter($to, 'is_scalar'))), $me, $mode, $rounds, $days, time(), $begins, $at);
		return $cup ? new JSONResponse($cup) : new JSONResponse(['detail' => 'So lässt sich kein Turnier anlegen'], 400);
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'GET', url: '/api/cups/{id}', requirements: ['id' => '\d{1,18}'])]
	public function look(int $id): JSONResponse {
		return $this->cup($this->cups->look($this->uid(), $id, time()));
	}

	#[NoAdminRequired]
	#[UserRateLimit(limit: 120, period: 3600)]
	#[FrontpageRoute(verb: 'POST', url: '/api/cups/{id}/me', requirements: ['id' => '\d{1,18}'])]
	public function answer(int $id, bool $join = false): JSONResponse {
		return $this->attempt(fn () => $this->cups->answer($this->uid(), $id, $join, time()) ? ['ok' => true] : null);
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'POST', url: '/api/cups/{id}/seen', requirements: ['id' => '\d{1,18}'])]
	public function seen(int $id): JSONResponse {
		$this->cups->read($this->uid(), $id);
		return new JSONResponse(['ok' => true]);
	}

	#[NoAdminRequired]
	#[UserRateLimit(limit: 30, period: 3600)]
	#[FrontpageRoute(verb: 'POST', url: '/api/cups/{id}/plan', requirements: ['id' => '\d{1,18}'])]
	public function plan(int $id, string $begins = '', int $at = 0): JSONResponse {
		return $this->cup($this->cups->plan($this->uid(), $id, $begins, $at, time()));
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'POST', url: '/api/cups/{id}/start', requirements: ['id' => '\d{1,18}'])]
	public function start(int $id): JSONResponse {
		return $this->cup($this->cups->start($this->uid(), $id, time()));
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'POST', url: '/api/cups/{id}/extend', requirements: ['id' => '\d{1,18}'])]
	public function extend(int $id): JSONResponse {
		return $this->cup($this->cups->extend($this->uid(), $id, time()));
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'GET', url: '/api/cups/{id}/games/{game}', requirements: ['id' => '\d{1,18}', 'game' => '\d{1,18}'])]
	public function game(int $id, int $game): JSONResponse {
		return $this->cup($this->cups->game($this->uid(), $id, $game, time()));
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'POST', url: '/api/cups/{id}/games/{game}', requirements: ['id' => '\d{1,18}', 'game' => '\d{1,18}'])]
	public function score(int $id, int $game, string $result = ''): JSONResponse {
		return $this->attempt(fn () => $this->cups->score($this->uid(), $id, $game, $result, time()));
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'DELETE', url: '/api/cups/{id}', requirements: ['id' => '\d{1,18}'])]
	public function end(int $id): JSONResponse {
		return $this->cup($this->cups->end($this->uid(), $id, time()) ? ['ok' => true] : null);
	}
}
