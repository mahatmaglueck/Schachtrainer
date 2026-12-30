<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Controller;

use OCA\Schachtrainer\AppInfo\Application;
use OCA\Schachtrainer\Service\Sheets;
use OCP\AppFramework\Controller;
use OCP\AppFramework\Http\Attribute\FrontpageRoute;
use OCP\AppFramework\Http\Attribute\NoAdminRequired;
use OCP\AppFramework\Http\Attribute\UserRateLimit;
use OCP\AppFramework\Http\JSONResponse;
use OCP\IRequest;
use OCP\IUserSession;

/** Analysen: unter /api/groups/sheets schreibt der Dozent, unter /api/sheets lesen die Lernenden. */
class SheetController extends Controller {
	public function __construct(IRequest $request, private IUserSession $session, private Sheets $sheets) {
		parent::__construct(Application::APP_ID, $request);
	}

	private function uid(): string {
		return $this->session->getUser()?->getUID() ?? '';
	}

	private function one(?array $sheet): JSONResponse {
		return $sheet ? new JSONResponse($sheet) : new JSONResponse(['detail' => 'Analyse nicht gefunden'], 404);
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'GET', url: '/api/groups/sheets')]
	public function own(): JSONResponse {
		return new JSONResponse(['sheets' => $this->sheets->own($this->uid())]);
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'GET', url: '/api/groups/sheets/{id}', requirements: ['id' => '\d{1,18}'])]
	public function look(int $id): JSONResponse {
		return $this->one($this->sheets->look($this->uid(), $id));
	}

	/** Speichert von selbst, während man schreibt. 409: Auf einem anderen Gerät wurde inzwischen weitergearbeitet. */
	#[NoAdminRequired]
	#[UserRateLimit(limit: 2000, period: 3600)]
	#[FrontpageRoute(verb: 'POST', url: '/api/groups/sheets')]
	public function save(int $id = 0, int $rev = 0, int $talk = 0, array $info = [], array $nodes = []): JSONResponse {
		$r = $this->sheets->save($this->uid(), max(0, $id), $rev, max(0, $talk), $info, $nodes, time());
		if ($r === []) {
			return new JSONResponse(['detail' => 'Anderswo geändert'], 409);
		}
		return $r ? new JSONResponse($r) : new JSONResponse(['detail' => 'Ungültige Analyse'], 400);
	}

	#[NoAdminRequired]
	#[UserRateLimit(limit: 120, period: 3600)]
	#[FrontpageRoute(verb: 'POST', url: '/api/groups/sheets/{id}/give', requirements: ['id' => '\d{1,18}'])]
	public function give(int $id, string $group = '', bool $on = true): JSONResponse {
		$groups = $this->sheets->give($this->uid(), $id, $group, $on, time());
		return $this->one($groups === null ? null : ['groups' => $groups]);
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'DELETE', url: '/api/groups/sheets/{id}', requirements: ['id' => '\d{1,18}'])]
	public function delete(int $id): JSONResponse {
		return $this->one($this->sheets->delete($this->uid(), $id) ? ['ok' => true] : null);
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'GET', url: '/api/sheets')]
	public function mine(): JSONResponse {
		return new JSONResponse(['sheets' => $this->sheets->mine($this->uid())]);
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'GET', url: '/api/sheets/{id}', requirements: ['id' => '\d{1,18}'])]
	public function read(int $id): JSONResponse {
		return $this->one($this->sheets->read($this->uid(), $id));
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'POST', url: '/api/sheets/{id}/seen', requirements: ['id' => '\d{1,18}'])]
	public function seen(int $id): JSONResponse {
		return $this->one($this->sheets->seen($this->uid(), $id) ? ['ok' => true] : null);
	}
}
