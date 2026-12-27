<?php
declare(strict_types=1);

namespace OCA\Schachtrainer\Controller;

use OCA\Schachtrainer\AppInfo\Application;
use OCA\Schachtrainer\Service\JourneyPlan;
use OCP\AppFramework\Controller;
use OCP\AppFramework\Http\Attribute\FrontpageRoute;
use OCP\AppFramework\Http\Attribute\NoAdminRequired;
use OCP\AppFramework\Http\JSONResponse;
use OCP\IConfig;
use OCP\IRequest;
use OCP\IUserSession;

class AlertController extends Controller {
	public function __construct(IRequest $request, private IUserSession $session, private IConfig $config) {
		parent::__construct(Application::APP_ID, $request);
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'GET', url: '/api/alerts')]
	public function read(): JSONResponse {
		$uid = $this->session->getUser()->getUID();
		$value = $this->config->getUserValue($uid, Application::APP_ID, 'alerts', '{}');
		return new JSONResponse(['settings'=>json_decode($value, true) ?: null]);
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'PUT', url: '/api/alerts')]
	public function save(): JSONResponse {
		$b = json_decode((string)file_get_contents('php://input', false, null, 0, 2049), true, 6);
		$s = is_array($b) ? JourneyPlan::settings($b) : null;
		if (!$s) {
			return new JSONResponse([], 400);
		}
		$uid = $this->session->getUser()->getUID();
		$app = Application::APP_ID;
		$old = json_decode($this->config->getUserValue($uid, $app, 'alerts', '{}'), true);
		$hero = json_decode($this->config->getUserValue($uid, $app, 'hero', '{}'), true);
		$now = new \DateTimeImmutable('now', new \DateTimeZone($s['zone']));
		$hero = is_array($hero) ? $hero : [];
		$hero['lp'] = json_decode($this->config->getUserValue($uid, $app, 'st_lp', '{}'), true);
		$events = JourneyPlan::events($hero ?: [], $now);
		foreach ($s['types'] as $type) {
			// Keine rückwirkenden Meldungen beim Aktivieren einer Kategorie.
			$s['since'][$type] = $old['since'][$type] ?? $now->getTimestamp();
			$s['baseline'][$type] = $old['baseline'][$type] ?? array_keys(array_filter($events, fn($e) => JourneyPlan::pref($e[0]) === $type));
		}
		$this->config->setUserValue($uid, $app, 'alerts', json_encode($s));
		$this->config->setUserValue($uid, $app, 'alerts_on', $s['types'] ? '1' : '0');
		return new JSONResponse(['ok'=>true]);
	}
}
