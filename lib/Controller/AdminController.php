<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Controller;

use OCA\Schachtrainer\AppInfo\Application;
use OCA\Schachtrainer\Service\Engine;
use OCP\AppFramework\Controller;
use OCP\AppFramework\Http\Attribute\FrontpageRoute;
use OCP\AppFramework\Http\JSONResponse;
use OCP\IAppConfig;
use OCP\IRequest;

/** Einstellungen für die Administration (nur Admins). */
class AdminController extends Controller {
	public function __construct(
		IRequest $request,
		private IAppConfig $config,
		private Engine $engine,
	) {
		parent::__construct(Application::APP_ID, $request);
	}

	#[FrontpageRoute(verb: 'PUT', url: '/api/admin/settings')]
	public function save(string $engine_url = '', string $engine_key = '', string $ai = 'on', int $ai_daily_limit = 100): JSONResponse {
		$engine_url = rtrim(trim($engine_url), '/');
		if ($engine_url !== '' && !preg_match('#^https?://[^\s]+$#', $engine_url)) {
			return new JSONResponse(['detail' => 'Ungültige Adresse'], 400);
		}
		$this->config->setValueString(Application::APP_ID, 'engine_url', $engine_url);
		if ($engine_key !== '') {
			if (!preg_match('/^ste_[A-Za-z0-9_-]{10,80}$/', $engine_key)) {
				return new JSONResponse(['detail' => 'Ungültiger Zugangsschlüssel'], 400);
			}
			$this->config->setValueString(Application::APP_ID, 'engine_key', $engine_key, sensitive: true);
		}
		if ($engine_url === '') {
			$this->config->deleteKey(Application::APP_ID, 'engine_key');
		}
		$this->config->setValueString(Application::APP_ID, 'ai', $ai === 'off' ? 'off' : 'on');
		$this->config->setValueInt(Application::APP_ID, 'ai_daily_limit', max(0, min(10000, $ai_daily_limit)));
		$this->config->deleteKey(Application::APP_ID, 'engine_status');
		return new JSONResponse(['ok' => true, 'engine' => $this->engine->status()]);
	}
}
