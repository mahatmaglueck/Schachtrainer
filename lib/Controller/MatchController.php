<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Controller;

use OCA\Schachtrainer\AppInfo\Application;
use OCA\Schachtrainer\Service\Matches;
use OCP\AppFramework\Controller;
use OCP\AppFramework\Http\Attribute\FrontpageRoute;
use OCP\AppFramework\Http\Attribute\NoAdminRequired;
use OCP\AppFramework\Http\Attribute\NoCSRFRequired;
use OCP\AppFramework\Http\DataDisplayResponse;
use OCP\AppFramework\Http\JSONResponse;
use OCP\IGroupManager;
use OCP\IConfig;
use OCP\IRequest;
use OCP\IUserManager;
use OCP\IUserSession;

/** Fernschach gegen andere Benutzer derselben Nextcloud. */
class MatchController extends Controller {
	private string $uid;

	public function __construct(
		IRequest $request,
		IUserSession $session,
		private Matches $matches,
		private IUserManager $users,
		private IGroupManager $groups,
		private IConfig $config,
	) {
		parent::__construct(Application::APP_ID, $request);
		$u = $session->getUser();
		$this->uid = $u ? $u->getUID() : '';
	}

	private function err(int $code, string $msg): JSONResponse {
		return new JSONResponse(['detail' => $msg], $code);
	}

	private function body(): array {
		$j = json_decode((string)file_get_contents('php://input'), true);
		return is_array($j) ? $j : [];
	}

	private function mine(int $id): ?array {
		$m = $this->matches->get($id);
		return $m && $this->matches->isPlayer($m, $this->uid) ? $m : null;
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'GET', url: '/api/matches')]
	public function index(): JSONResponse {
		return new JSONResponse($this->matches->listFor($this->uid));
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'POST', url: '/api/matches')]
	public function create(): JSONResponse {
		$b = $this->body();
		$opp = (string)($b['opponent'] ?? '');
		// 1.77.0: ohne Gegner eine offene Herausforderung (z. B. aus dem Smart Picker in Talk)
		if ($opp !== '' && !in_array($opp, array_column($this->find((string)($b['opponent'] ?? '')), 'id'), true)) {
			return $this->err(400, 'Unbekannter Gegner');
		}
		try {
			return new JSONResponse($this->matches->create($this->uid, $opp, (string)($b['color'] ?? '')));
		} catch (\Throwable $e) {
			return $this->err(400, $e->getMessage());
		}
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'GET', url: '/api/matches/{id}', requirements: ['id' => '\d+'])]
	public function show(int $id): JSONResponse {
		$m = $this->mine($id);
		if (!$m && ($o = $this->joinable($id))) {
			return new JSONResponse($this->matches->openView($o));
		}
		return $m ? new JSONResponse($this->matches->view($m, $this->uid)) : $this->err(404, 'Partie nicht gefunden');
	}

	/** Offene Herausforderung, die dieser Benutzer annehmen darf (Freigaberegeln wie bei der Gegnersuche). */
	private function joinable(int $id): ?array {
		$m = $this->matches->get($id);
		if (!$m || !$this->matches->isOpen($m) || $m['created_by'] === $this->uid || $this->uid === '') {
			return null;
		}
		return $this->allowed((string)$m['created_by']) ? $m : null;
	}

	private function allowed(string $other): bool {
		if ($this->config->getAppValue('core', 'shareapi_only_share_with_group_members', 'no') !== 'yes') {
			return true;
		}
		$me = $this->users->get($this->uid);
		$o = $this->users->get($other);
		return $me && $o && (bool)array_intersect($this->groups->getUserGroupIds($me), $this->groups->getUserGroupIds($o));
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'POST', url: '/api/matches/{id}/join', requirements: ['id' => '\d+'])]
	public function join(int $id): JSONResponse {
		$m = $this->joinable($id);
		if (!$m) {
			$x = $this->matches->get($id);
			return $x && $this->matches->isPlayer($x, $this->uid) ? new JSONResponse($this->matches->view($x, $this->uid)) : $this->err(409, 'Die Herausforderung ist schon vergeben.');
		}
		try {
			return new JSONResponse($this->matches->join($m, $this->uid));
		} catch (\DomainException $e) {
			return $this->err(409, $e->getMessage());
		} catch (\Throwable $e) {
			return $this->err(400, $e->getMessage());
		}
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'POST', url: '/api/matches/{id}/withdraw', requirements: ['id' => '\d+'])]
	public function withdraw(int $id): JSONResponse {
		$m = $this->mine($id);
		if (!$m) {
			return $this->err(404, 'Partie nicht gefunden');
		}
		try {
			return new JSONResponse($this->matches->withdraw($m, $this->uid));
		} catch (\DomainException $e) {
			return $this->err(409, $e->getMessage());
		}
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'POST', url: '/api/matches/{id}/move', requirements: ['id' => '\d+'])]
	public function move(int $id): JSONResponse {
		$m = $this->mine($id);
		if (!$m) {
			return $this->err(404, 'Partie nicht gefunden');
		}
		$b = $this->body();
		try {
			return new JSONResponse($this->matches->move($m, $this->uid, (string)($b['uci'] ?? ''), (int)($b['n'] ?? -1), (string)($b['fen'] ?? ''), is_array($b['end'] ?? null) ? $b['end'] : null));
		} catch (\DomainException $e) {
			return $this->err(409, $e->getMessage());
		} catch (\Throwable $e) {
			return $this->err(400, $e->getMessage());
		}
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'POST', url: '/api/matches/{id}/resign', requirements: ['id' => '\d+'])]
	public function resign(int $id): JSONResponse {
		$m = $this->mine($id);
		if (!$m) {
			return $this->err(404, 'Partie nicht gefunden');
		}
		try {
			return new JSONResponse($this->matches->resign($m, $this->uid));
		} catch (\DomainException $e) {
			return $this->err(409, $e->getMessage());
		}
	}

	/** Gegnersuche. Hält sich an die Freigabe-Einstellungen: nur Gruppenmitglieder, wenn die Verwaltung das so eingestellt hat. */
	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'GET', url: '/api/players')]
	public function players(string $q = ''): JSONResponse {
		return new JSONResponse(mb_strlen(trim($q)) < 2 ? [] : $this->find(trim($q)));
	}

	private function find(string $q): array {
		$me = $this->users->get($this->uid);
		if (!$me || mb_strlen($q) < 2) {
			return [];
		}
		$onlyGroups = $this->config->getAppValue('core', 'shareapi_only_share_with_group_members', 'no') === 'yes';
		$mine = $onlyGroups ? $this->groups->getUserGroupIds($me) : [];
		$out = [];
		$seen = [];
		$cands = $this->users->searchDisplayName($q, 20);
		if ($u = $this->users->get($q)) {
			array_unshift($cands, $u);
		}
		foreach ($cands as $u) {
			$id = $u->getUID();
			if ($id === $this->uid || isset($seen[$id]) || !$u->isEnabled()) {
				continue;
			}
			if ($onlyGroups && !array_intersect($mine, $this->groups->getUserGroupIds($u))) {
				continue;
			}
			$seen[$id] = 1;
			$out[] = ['id' => $id, 'name' => $u->getDisplayName()];
			if (count($out) >= 8) {
				break;
			}
		}
		return $out;
	}

	/** Brettbild der Partie für die Vorschau-Karte. Nur für die beiden Spieler. */
	#[NoAdminRequired]
	#[NoCSRFRequired]
	#[FrontpageRoute(verb: 'GET', url: '/match/{id}/board.svg', requirements: ['id' => '\d+'])]
	public function board(int $id): DataDisplayResponse {
		$m = $this->mine($id) ?? $this->joinable($id);
		if (!$m) {
			return new DataDisplayResponse('', 404);
		}
		$r = new DataDisplayResponse($this->matches->boardSvg($m, $this->uid), 200, ['Content-Type' => 'image/svg+xml']);
		$r->cacheFor(3600);
		return $r;
	}
}
