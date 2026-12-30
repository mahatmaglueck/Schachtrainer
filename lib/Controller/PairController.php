<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Controller;

use OCA\Schachtrainer\AppInfo\Application;
use OCA\Schachtrainer\Service\Pairs;
use OCP\AppFramework\Controller;
use OCP\AppFramework\Http\Attribute\FrontpageRoute;
use OCP\AppFramework\Http\Attribute\NoAdminRequired;
use OCP\AppFramework\Http\Attribute\UserRateLimit;
use OCP\AppFramework\Http\JSONResponse;
use OCP\IRequest;
use OCP\IUserSession;

/** Gemeinsam üben, jeder am eigenen Gerät. Wer was darf und wer was sieht, prüft Pairs bei jeder Abfrage. */
class PairController extends Controller {
	public function __construct(IRequest $request, private IUserSession $session, private Pairs $pairs) {
		parent::__construct(Application::APP_ID, $request);
	}

	private function uid(): string {
		return $this->session->getUser()?->getUID() ?? '';
	}

	private function attempt(callable $do): JSONResponse {
		try {
			$pair = $do();
			return $pair ? new JSONResponse($pair) : new JSONResponse(['detail' => 'Übung nicht gefunden'], 404);
		} catch (\DomainException | \InvalidArgumentException $e) {
			return new JSONResponse(['detail' => $e->getMessage()], 409);
		}
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'GET', url: '/api/pairs')]
	public function index(): JSONResponse {
		return new JSONResponse(['pairs' => $this->pairs->mine($this->uid())]);
	}

	#[NoAdminRequired]
	#[UserRateLimit(limit: 20, period: 3600)]
	#[FrontpageRoute(verb: 'POST', url: '/api/pairs')]
	public function create(string $to = '', string $line = '', int $half = 0, string $stage = '', string $side = '', array $game = [], array $wish = []): JSONResponse {
		$pair = $this->pairs->create($this->uid(), $to, $line, $half, $stage, $side, time(), $game, $wish);
		return $pair ? new JSONResponse($pair) : new JSONResponse(['detail' => 'So lässt sich niemand einladen'], 400);
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'GET', url: '/api/pairs/{id}', requirements: ['id' => '\d{1,18}'])]
	public function look(int $id): JSONResponse {
		return $this->attempt(fn () => $this->pairs->look($this->uid(), $id));
	}

	#[NoAdminRequired]
	#[UserRateLimit(limit: 120, period: 3600)]
	#[FrontpageRoute(verb: 'POST', url: '/api/pairs/{id}/me', requirements: ['id' => '\d{1,18}'])]
	public function answer(int $id, bool $join = false, array $wish = []): JSONResponse {
		return $this->attempt(fn () => $this->pairs->answer($this->uid(), $id, $join, time(), $wish));
	}

	#[NoAdminRequired]
	#[UserRateLimit(limit: 1200, period: 3600)]
	#[FrontpageRoute(verb: 'POST', url: '/api/pairs/{id}/move', requirements: ['id' => '\d{1,18}'])]
	public function move(int $id, string $move = '', int $run = 0, int $n = -1, array $note = [], array $beside = []): JSONResponse {
		return $this->attempt(fn () => $this->pairs->move($this->uid(), $id, $move, $run, $n, $note, $beside, time()));
	}

	#[NoAdminRequired]
	#[UserRateLimit(limit: 1200, period: 3600)]
	#[FrontpageRoute(verb: 'POST', url: '/api/pairs/{id}/note', requirements: ['id' => '\d{1,18}'])]
	public function remember(int $id, int $run = 0, array $note = [], array $beside = []): JSONResponse {
		return $this->attempt(fn () => $this->pairs->remember($this->uid(), $id, $run, $note, $beside) ? ['ok' => true] : null);
	}

	#[NoAdminRequired]
	#[UserRateLimit(limit: 120, period: 3600)]
	#[FrontpageRoute(verb: 'POST', url: '/api/pairs/{id}/table', requirements: ['id' => '\d{1,18}'])]
	public function table(int $id, int $how = 0): JSONResponse {
		return $this->attempt(fn () => $this->pairs->table($this->uid(), $id, $how, time()));
	}

	#[NoAdminRequired]
	#[UserRateLimit(limit: 240, period: 3600)]
	#[FrontpageRoute(verb: 'POST', url: '/api/pairs/{id}/next', requirements: ['id' => '\d{1,18}'])]
	public function next(int $id, string $stage = '', bool $swap = false, int $rev = 0, string $line = '', int $half = 0, int $at = -1): JSONResponse {
		return $this->attempt(fn () => $this->pairs->next($this->uid(), $id, $stage, $swap, $rev, time(), $line, $half, $at));
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'DELETE', url: '/api/pairs/{id}', requirements: ['id' => '\d{1,18}'])]
	public function end(int $id): JSONResponse {
		return $this->attempt(fn () => $this->pairs->end($this->uid(), $id, time()) ? ['ok' => true] : null);
	}
}
