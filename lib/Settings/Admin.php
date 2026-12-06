<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Settings;

use OCA\Schachtrainer\Service\Engine;
use OCP\AppFramework\Http\TemplateResponse;
use OCP\IAppConfig;
use OCP\Settings\ISettings;
use OCP\Util;

class Admin implements ISettings {
	public function __construct(
		private IAppConfig $config,
		private Engine $engine,
	) {
	}

	public function getForm(): TemplateResponse {
		Util::addScript('schachtrainer', 'admin');
		return new TemplateResponse('schachtrainer', 'admin', [
			'engine_url' => $this->config->getValueString('schachtrainer', 'engine_url', ''),
			'local' => $this->engine->local(),
			'has_key' => $this->config->getValueString('schachtrainer', 'engine_key', '') !== '',
			'ai' => $this->config->getValueString('schachtrainer', 'ai', 'on'),
			'ai_daily_limit' => $this->config->getValueInt('schachtrainer', 'ai_daily_limit', 100),
		], '');
	}

	public function getSection(): string {
		return 'schachtrainer';
	}

	public function getPriority(): int {
		return 10;
	}
}
