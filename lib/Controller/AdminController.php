<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Controller;

use OCA\Schachtrainer\AppInfo\Application;
use OCA\Schachtrainer\Service\Analyser;
use OCA\Schachtrainer\Service\Engine;
use OCA\Schachtrainer\Settings\Admin;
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
		private Analyser $analyser,
	) {
		parent::__construct(Application::APP_ID, $request);
	}

	/** Übersetzungen dieser Nextcloud verbessern: {lang, items:{key:text}} – leerer Text entfernt die Änderung. */
	#[FrontpageRoute(verb: 'PUT', url: '/api/admin/l10n')]
	public function saveL10n(string $lang = '', array $items = []): JSONResponse {
		if (!preg_match('/^[a-z]{2}$/', $lang) || count($items) > 3000) {
			return new JSONResponse(['detail' => 'Ungültige Sprache'], 400);
		}
		$all = json_decode($this->config->getValueString(Application::APP_ID, 'l10n_overrides', '{}'), true);
		$all = is_array($all) ? $all : [];
		$cur = $all[$lang] ?? [];
		foreach ($items as $k => $v) {
			if (!is_string($k) || !preg_match('/^[a-zA-Z0-9_.]{2,80}$/', $k) || !is_string($v) || mb_strlen($v) > 2000) {
				continue;
			}
			$v = trim($v);
			if ($v === '') {
				unset($cur[$k]);
			} else {
				$cur[$k] = $v;
			}
		}
		if ($cur) {
			$all[$lang] = $cur;
		} else {
			unset($all[$lang]);
		}
		$this->config->setValueString(Application::APP_ID, 'l10n_overrides', json_encode($all, JSON_UNESCAPED_UNICODE));
		return new JSONResponse(['ok' => true, 'count' => count($cur)]);
	}

	#[FrontpageRoute(verb: 'PUT', url: '/api/admin/settings')]
	public function save(string $engine_url = '', string $engine_key = '', string $ai = 'on', int $ai_daily_limit = 100,
		string $analysis = 'on', string $sf_path = '', int $analysis_ms = 120, int $analysis_budget = 240): JSONResponse {
		$sf_path = trim($sf_path);
		if ($sf_path !== '' && (!preg_match('#^/[A-Za-z0-9._/+-]+$#', $sf_path) || !@is_executable($sf_path))) {
			return new JSONResponse(['detail' => 'Unter diesem Pfad liegt kein ausführbares Stockfish.'], 400);
		}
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
		$this->config->setValueString(Application::APP_ID, 'analysis', $analysis === 'off' ? 'off' : 'on');
		$this->config->setValueString(Application::APP_ID, 'sf_path', $sf_path);
		$this->config->setValueInt(Application::APP_ID, 'analysis_ms', max(50, min(1000, $analysis_ms)));
		$this->config->setValueInt(Application::APP_ID, 'analysis_budget', max(30, min(280, $analysis_budget)));
		$this->config->deleteKey(Application::APP_ID, 'engine_status');
		return new JSONResponse(['ok' => true, 'engine' => $this->engine->status(), 'analysis' => Admin::status($this->analyser)]);
	}
}
