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
use OCP\IUserSession;
use OCP\TaskProcessing\IManager as TaskManager;
use OCP\TaskProcessing\Task;

/** Einstellungen für die Administration (nur Admins). */
class AdminController extends Controller {
	public function __construct(
		IRequest $request,
		private IAppConfig $config,
		private Engine $engine,
		private Analyser $analyser,
		private TaskManager $tasks,
		private IUserSession $session,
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

	/** Verbindungstest für die Engine (ohne zu speichern); leerer Schlüssel = gespeicherten nehmen. */
	#[FrontpageRoute(verb: 'POST', url: '/api/admin/test-engine')]
	public function testEngine(string $engine_url = '', string $engine_key = ''): JSONResponse {
		$key = trim($engine_key) !== '' ? trim($engine_key) : $this->config->getValueString(Application::APP_ID, 'engine_key', '');
		return new JSONResponse($this->engine->diagnose($engine_url, $key));
	}

	/** Bestand an Großmeisterpartien in der Engine. */
	#[FrontpageRoute(verb: 'GET', url: '/api/admin/gm')]
	public function gmStatus(): JSONResponse {
		[$code, $j] = $this->engine->call('GET', '/engine/v1/gm/status', null, 15);
		return new JSONResponse($code === 200 ? $j : ['unavailable' => $code === 404 ? 'old' : 'down']);
	}

	/** FIDE-Liste und Turnierpartien laden oder nach neuen Monaten sehen. */
	#[FrontpageRoute(verb: 'POST', url: '/api/admin/gm')]
	public function gmUpdate(int $players = 0): JSONResponse {
		[$code, $j] = $this->engine->call('POST', '/engine/v1/gm/update' . ($players ? '?players=1' : ''), [], 15);
		return new JSONResponse($code === 200 ? $j : ['unavailable' => $code === 404 ? 'old' : 'down']);
	}

	/** Wer erzeugt in dieser Nextcloud Text? (für den KI-Trainer) */
	#[FrontpageRoute(verb: 'GET', url: '/api/admin/ai-status')]
	public function aiStatus(): JSONResponse {
		$uid = $this->session->getUser()?->getUID();
		$out = ['on' => $this->config->getValueString(Application::APP_ID, 'ai', 'on') === 'on', 'available' => false, 'provider' => '', 'model' => ''];
		try {
			$out['available'] = isset($this->tasks->getAvailableTaskTypes(false, $uid)['core:text2text']);
			if ($out['available']) {
				$p = $this->tasks->getPreferredProvider('core:text2text');
				$out['provider'] = $p->getName();
				if (str_starts_with($p->getId(), 'integration_openai')) {
					$out['model'] = $this->config->getValueString('integration_openai', 'default_completion_model_id', '');
				}
			}
		} catch (\Throwable $e) {
		}
		return new JSONResponse($out);
	}

	/** Kurze Probeanfrage an die KI. */
	#[FrontpageRoute(verb: 'POST', url: '/api/admin/test-ai')]
	public function testAi(): JSONResponse {
		$t0 = microtime(true);
		try {
			$task = $this->tasks->runTask(new Task('core:text2text', ['input' => 'Antworte nur mit dem Wort: Schachmatt'], Application::APP_ID, $this->session->getUser()?->getUID(), 'schachtrainer-test'));
			$outp = trim(preg_replace('#<think>.*?(</think>|$)#s', '', (string)($task->getOutput()['output'] ?? '')) ?? '');
			$ok = $task->getStatus() === Task::STATUS_SUCCESSFUL && $outp !== '';
			return new JSONResponse(['ok' => $ok, 'reply' => mb_substr($outp, 0, 120), 'seconds' => round(microtime(true) - $t0, 1)]);
		} catch (\Throwable $e) {
			return new JSONResponse(['ok' => false, 'reply' => mb_substr($e->getMessage(), 0, 200), 'seconds' => round(microtime(true) - $t0, 1)]);
		}
	}

	#[FrontpageRoute(verb: 'PUT', url: '/api/admin/settings')]
	public function save(string $engine_url = '', string $engine_key = '', string $ai = 'on', int $ai_daily_limit = 100,
		string $analysis = 'on', string $sf_path = '', int $analysis_ms = 120, int $analysis_budget = 240, string $tablebase = 'on'): JSONResponse {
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
		$this->config->setValueString(Application::APP_ID, 'tablebase', $tablebase === 'off' ? 'off' : 'on');
		$this->config->setValueInt(Application::APP_ID, 'analysis_ms', max(50, min(1000, $analysis_ms)));
		$this->config->setValueInt(Application::APP_ID, 'analysis_budget', max(30, min(280, $analysis_budget)));
		$this->config->deleteKey(Application::APP_ID, 'engine_status');
		$diag = $engine_url !== '' || $this->engine->local() ? $this->engine->diagnose($engine_url, $this->config->getValueString(Application::APP_ID, 'engine_key', '')) : null;
		return new JSONResponse(['ok' => true, 'engine' => $this->engine->status(), 'diag' => $diag, 'analysis' => Admin::status($this->analyser)]);
	}
}
