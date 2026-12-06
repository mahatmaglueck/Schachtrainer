<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Settings;

use OCP\IURLGenerator;
use OCP\Settings\IIconSection;

class AdminSection implements IIconSection {
	public function __construct(
		private IURLGenerator $urls,
	) {
	}

	public function getID(): string {
		return 'schachtrainer';
	}

	public function getName(): string {
		return 'Schachtrainer';
	}

	public function getPriority(): int {
		return 80;
	}

	public function getIcon(): string {
		return $this->urls->imagePath('schachtrainer', 'app-dark.svg');
	}
}
