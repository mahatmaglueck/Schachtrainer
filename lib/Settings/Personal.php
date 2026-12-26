<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Settings;

use OCA\Schachtrainer\AppInfo\Application;
use OCA\Schachtrainer\Service\PlanMinutes;
use OCA\Schachtrainer\Service\Rights;
use OCP\AppFramework\Http\TemplateResponse;
use OCP\IConfig;
use OCP\IURLGenerator;
use OCP\IUserSession;
use OCP\Settings\ISettings;
use OCP\Util;

/** Persönliche Einstellungen: alles, was früher im Zahnrad der App stand. */
class Personal implements ISettings {
	public function __construct(
		private IConfig $config,
		private IUserSession $session,
		private IURLGenerator $urls,
		private Rights $rights,
	) {
	}

	public function getForm(): TemplateResponse {
		$uid = $this->session->getUser()?->getUID() ?? '';
		$ui = json_decode($this->config->getUserValue($uid, Application::APP_ID, 'ui', '{}'), true);
		$cards = json_decode($this->config->getUserValue($uid, Application::APP_ID, 'st_lp', '{}'), true);
		$hero = json_decode($this->config->getUserValue($uid, Application::APP_ID, 'hero', '{}'), true);
		Util::addScript(Application::APP_ID, 'l10n-texts');
		Util::addScript(Application::APP_ID, 'packs');
		Util::addScript(Application::APP_ID, 'personal');
		return new TemplateResponse(Application::APP_ID, 'personal', [
			'ui' => is_array($ui) ? $ui : [],
			'minutes' => PlanMinutes::of($ui, $cards),
			'pub' => !is_array($hero) || ($hero['pub'] ?? true) !== false,
			'prof' => is_array($hero) && ($hero['prof'] ?? false) === true,
			'lichess' => $this->config->getUserValue($uid, Application::APP_ID, 'lichess', ''),
			'chesscom' => $this->config->getUserValue($uid, Application::APP_ID, 'chesscom', ''),
			'manage' => $this->rights->manage($uid),
			'app' => $this->urls->linkToRoute('schachtrainer.page.index'),
			'pgn' => $this->urls->linkToRoute('schachtrainer.api.exportPgn'),
		], '');
	}

	public function getSection(): string {
		return 'schachtrainer';
	}

	public function getPriority(): int {
		return 50;
	}
}
