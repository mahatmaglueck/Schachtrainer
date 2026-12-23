<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Controller;

use OCA\Schachtrainer\AppInfo\Application;
use OCP\AppFramework\Controller;
use OCP\AppFramework\Http\Attribute\FrontpageRoute;
use OCP\AppFramework\Http\Attribute\NoAdminRequired;
use OCP\AppFramework\Http\JSONResponse;
use OCP\IConfig;
use OCP\IRequest;
use OCP\IUserSession;
use OCP\Security\ICrypto;

/**
 * Freigabe von Lichess (OAuth) je Benutzer, verschlüsselt mit dem Schlüssel dieser Nextcloud.
 * Geholt und benutzt wird sie im Browser (src/app/69-lichess.js). Der Server spricht selbst nie mit Lichess.
 * Alle Wege verlangen das Anfrage-Token (kein NoCSRFRequired) und kennen nur den angemeldeten Benutzer.
 */
class LichessController extends Controller {
	private const KEY = 'lichess_access';
	private string $uid;

	public function __construct(
		IRequest $request,
		IUserSession $session,
		private IConfig $config,
		private ICrypto $crypto,
	) {
		parent::__construct(Application::APP_ID, $request);
		$this->uid = $session->getUser()?->getUID() ?? '';
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'GET', url: '/api/lichess')]
	public function get(): JSONResponse {
		$raw = $this->config->getUserValue($this->uid, Application::APP_ID, self::KEY, '');
		$access = null;
		if ($raw !== '') {
			try {
				$access = json_decode($this->crypto->decrypt($raw), true);
			} catch (\Exception) {
				// Anderer Schlüssel, etwa nach einem Umzug: Die Freigabe ist unlesbar, einmal neu anmelden genügt.
			}
			if (!is_array($access) || (int)($access['exp'] ?? 0) <= time()) {
				$this->config->deleteUserValue($this->uid, Application::APP_ID, self::KEY);
				$access = null;
			}
		}
		return $this->reply(['access' => $access]);
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'PUT', url: '/api/lichess')]
	public function save(#[\SensitiveParameter] string $token = '', int $exp = 0, string $id = '', string $name = '', string $scope = ''): JSONResponse {
		if ($this->uid === '' || !preg_match('/^[\x21-\x7e]{8,512}$/D', $token) || $exp <= time()
			|| !preg_match('/^[a-z0-9_-]{2,30}$/D', $id) || strtolower($name) !== $id || !preg_match('/^[a-z: ]{0,200}$/D', $scope)) {
			return $this->reply(['detail' => 'Ungültige Freigabe'], 400);
		}
		$access = json_encode(['token' => $token, 'exp' => $exp, 'id' => $id, 'name' => $name, 'scope' => $scope], JSON_THROW_ON_ERROR);
		$this->config->setUserValue($this->uid, Application::APP_ID, self::KEY, $this->crypto->encrypt($access));
		return $this->reply(['ok' => true]);
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'DELETE', url: '/api/lichess')]
	public function remove(): JSONResponse {
		$this->config->deleteUserValue($this->uid, Application::APP_ID, self::KEY);
		return $this->reply(['ok' => true]);
	}

	/** Eine Freigabe gehört in keinen Zwischenspeicher. */
	private function reply(array $data, int $code = 200): JSONResponse {
		$r = new JSONResponse($data, $code);
		$r->addHeader('Cache-Control', 'no-store');
		return $r;
	}
}
