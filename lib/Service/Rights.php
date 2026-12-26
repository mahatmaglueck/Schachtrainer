<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Service;

use OCA\Schachtrainer\AppInfo\Application;
use OCP\IGroupManager;
use OCP\IURLGenerator;

/** Was für alle auf dieser Nextcloud gilt, entscheidet nur die Verwaltung. Die Routen dafür schützt Nextcloud selbst, hier geht es um Wege und Hinweise. */
class Rights {
	public function __construct(private IGroupManager $groups, private IURLGenerator $urls) {
	}

	public function admin(string $uid): bool {
		return $uid !== '' && $this->groups->isAdmin($uid);
	}

	/** Weg zur Verwaltungsseite der App, leer für alle ohne Adminrechte. */
	public function manage(string $uid): string {
		return $this->admin($uid) ? $this->urls->linkToRoute('settings.AdminSettings.index', ['section' => Application::APP_ID]) : '';
	}
}
