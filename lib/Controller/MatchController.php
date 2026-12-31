<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Controller;

use OCA\Schachtrainer\AppInfo\Application;
use OCA\Schachtrainer\Service\Matches;
use OCA\Schachtrainer\Service\MatchRules;
use OCP\AppFramework\Controller;
use OCP\AppFramework\Http\Attribute\FrontpageRoute;
use OCP\AppFramework\Http\Attribute\NoAdminRequired;
use OCP\AppFramework\Http\Attribute\UserRateLimit;
use OCP\AppFramework\Http\Attribute\NoCSRFRequired;
use OCP\AppFramework\Http\DataDisplayResponse;
use OCP\AppFramework\Http\JSONResponse;
use OCA\Schachtrainer\Service\Broadcast;
use OCP\AppFramework\Http\Attribute\PublicPage;
use OCP\AppFramework\Http\EmptyContentSecurityPolicy;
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
	#[UserRateLimit(limit: 20, period: 3600)]
	#[FrontpageRoute(verb: 'POST', url: '/api/matches')]
	public function create(): JSONResponse {
		$b = $this->body();
		$opp = (string)($b['opponent'] ?? '');
		// 1.77.0: ohne Gegner eine offene Herausforderung (z. B. aus dem Smart Picker in Talk)
		if ($opp !== '' && !in_array($opp, array_column($this->find((string)($b['opponent'] ?? '')), 'id'), true)) {
			return $this->err(400, 'Unbekannter Gegner');
		}
		$neun = $b['neun'] ?? MatchRules::NORMAL;
		if (!is_int($neun) || $neun < 0 || $neun > 959) {
			return $this->err(400, 'Ungültige Aufstellung');
		}
		try {
			return new JSONResponse($this->matches->create($this->uid, $opp, (string)($b['color'] ?? ''), $neun));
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
			return new JSONResponse($this->matches->move($m, $this->uid, (string)($b['uci'] ?? ''), (int)($b['n'] ?? -1)));
		} catch (\DomainException $e) {
			return $this->err(409, $e->getMessage());
		} catch (\Throwable $e) {
			return $this->err(400, $e->getMessage());
		}
	}

	/** Beide am selben elektronischen Brett (Matches::table) */
	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'POST', url: '/api/matches/{id}/table', requirements: ['id' => '\d+'])]
	public function table(int $id): JSONResponse {
		$m = $this->mine($id);
		if (!$m) {
			return $this->err(404, 'Partie nicht gefunden');
		}
		try {
			return new JSONResponse($this->matches->table($m, $this->uid, (int)($this->body()['how'] ?? 0)));
		} catch (\DomainException $e) {
			return $this->err(409, $e->getMessage());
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

	private function canStream(array $v, array $m): bool {
		$target = $v['target'] ?? '';
		if (!is_string($target) || strlen($target)>255 || $this->config->getAppValue('core','shareapi_enabled','yes') !== 'yes') {
			return false;
		}
		$restricted = $this->config->getAppValue('core','shareapi_only_share_with_group_members','no') === 'yes';
		$players = [$this->users->get($m['white']), $this->users->get($m['black'])];
		if (!$players[0] || !$players[1]) {
			return false;
		}
		if ($v['scope'] === 'group') {
			return $this->config->getAppValue('core','shareapi_allow_group_sharing','yes') === 'yes'
				&& in_array($target, $this->groups->getUserGroupIds($players[0]), true)
				&& in_array($target, $this->groups->getUserGroupIds($players[1]), true);
		}
		if ($v['scope'] === 'user') {
			$user = $this->users->get($target);
			if (!$user || !$user->isEnabled() || $user->getUID() !== $target) {
				return false;
			}
			foreach ($players as $player) {
				if ($restricted && !array_intersect($this->groups->getUserGroupIds($user), $this->groups->getUserGroupIds($player))) {
					return false;
				}
			}
			return true;
		}
		return !$restricted && ($v['scope'] === 'cloud' || ($v['scope'] === 'public'
			&& $this->config->getAppValue('core','shareapi_allow_links','yes') === 'yes'
			&& $this->config->getAppValue('core','shareapi_enforce_links_password','no') !== 'yes'));
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'POST', url: '/api/matches/{id}/action', requirements: ['id' => '\d+'])]
	public function action(int $id): JSONResponse {
		$m = $this->mine($id);
		if (!$m) {
			return $this->err(404, 'Partie nicht gefunden');
		}
		$b = $this->body();
		if (($b['action'] ?? '') === 'propose') {
			$b['scope'] ??= '';
			$b['target'] = in_array($b['scope'], ['user','group'], true) ? ($b['target'] ?? '') : '';
			if (!$this->canStream($b, $m)) {
				return $this->err(403, 'Freigabe nicht möglich');
			}
		}
		if (($b['action'] ?? '') === 'approve' && ($v = Broadcast::summary($m)) && !$this->canStream($v, $m)) {
			return $this->err(403, 'Freigabe nicht möglich');
		}
		try {
			return new JSONResponse($this->matches->action($m, $this->uid, $b));
		} catch (\DomainException $e) {
			return $this->err(409, 'Partie geändert');
		}
	}

	#[PublicPage]
	#[NoCSRFRequired]
	#[FrontpageRoute(verb: 'GET', url: '/watch')]
	public function watch(): DataDisplayResponse {
		$nonce = base64_encode(random_bytes(18));
		$html = str_replace('__NONCE__', $nonce, file_get_contents(__DIR__.'/../../templates/watch.html'));
		$csp = new EmptyContentSecurityPolicy();
		$csp->addAllowedScriptDomain("'self'");
		$csp->useJsNonce($nonce);
		$csp->allowInlineStyle(true);
		$csp->addAllowedConnectDomain("'self'");
		$csp->addAllowedFrameAncestorDomain("'self'");
		$r = new DataDisplayResponse($html, 200, ['Content-Type'=>'text/html; charset=utf-8','Cache-Control'=>'no-store','Referrer-Policy'=>'no-referrer']);
		$r->setContentSecurityPolicy($csp);
		return $r;
	}

	#[PublicPage]
	#[NoCSRFRequired]
	#[FrontpageRoute(verb: 'GET', url: '/watch/{id}', requirements: ['id' => '\d+'])]
	public function stream(int $id): JSONResponse {
		$ticket = (string)$this->request->getHeader('X-Chess-View');
		$m = $this->matches->get($id);
		$v = $m ? Broadcast::summary($m) : null;
		$user = $this->uid !== '' ? $this->users->get($this->uid) : null;
		$groups = $user && ($v['scope'] ?? '') === 'group' ? $this->groups->getUserGroupIds($user) : [];
		if (!Broadcast::permits($v, $ticket, $this->uid, $groups) || !$this->canStream($v, $m)) {
			return $this->err(404, '–');
		}
		$r = new JSONResponse(Broadcast::snapshot($m, $this->matches->moves($m),
			$this->matches->name($m['white']), $this->matches->name($m['black'])));
		$r->addHeader('Cache-Control', 'private, no-store');
		return $r;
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
		// Auch die ganze Adresse führt zum Konto: name@diese-nextcloud oder die hinterlegte E-Mail, wenn die Administration das beim Teilen erlaubt.
		[$name, $host] = array_pad(explode('@', $q, 2), 2, '');
		if ($host !== '') {
			if (strcasecmp(explode('/', $host)[0], $this->request->getServerHost()) === 0 && ($u = $this->users->get($name))) {
				array_unshift($cands, $u);
			}
			if ($this->config->getAppValue('core', 'shareapi_restrict_user_enumeration_full_match_email', 'yes') === 'yes') {
				array_unshift($cands, ...$this->users->getByEmail($q));
			}
		}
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
