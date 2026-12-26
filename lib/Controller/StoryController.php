<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Controller;

use OCA\Schachtrainer\AppInfo\Application;
use OCA\Schachtrainer\Service\Stories;
use OCP\AppFramework\Controller;
use OCP\AppFramework\Http\Attribute\FrontpageRoute;
use OCP\AppFramework\Http\Attribute\NoAdminRequired;
use OCP\AppFramework\Http\Attribute\NoCSRFRequired;
use OCP\AppFramework\Http\DataDisplayResponse;
use OCP\AppFramework\Http\JSONResponse;
use OCP\IRequest;
use Psr\Log\LoggerInterface;

/** Neue Geschichten: Stand für alle, laden nur durch die Verwaltung, in der App ausliefern. */
class StoryController extends Controller {
	use Sends;

	public function __construct(IRequest $request, private Stories $stories, private LoggerInterface $logger) {
		parent::__construct(Application::APP_ID, $request);
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'GET', url: '/api/stories')]
	public function overview(): JSONResponse {
		return new JSONResponse($this->stories->overview());
	}

	/** Verwaltung: eine Geschichte laden, danach haben sie alle auf dieser Nextcloud. Ohne NoAdminRequired lehnt Nextcloud alle anderen ab. */
	#[FrontpageRoute(verb: 'POST', url: '/api/admin/stories/{id}', requirements: ['id' => '[a-z]{3,10}'])]
	public function load(string $id): JSONResponse {
		ignore_user_abort(true);
		@set_time_limit(180);
		$error = false;
		try {
			$this->stories->load($id);
		} catch (\Throwable $e) {
			$this->logger->warning('Schachtrainer: Geschichte nicht geladen', ['app' => Application::APP_ID, 'story' => $id, 'exception' => $e]);
			$error = true;
		}
		return new JSONResponse(['error' => $error] + $this->stories->overview());
	}

	#[NoAdminRequired]
	#[NoCSRFRequired]
	#[FrontpageRoute(verb: 'GET', url: '/geschichte/{id}/{name}', requirements: ['id' => '[a-z]{3,10}', 'name' => '[a-z0-9-]{3,40}\.(jpg|mp3)'])]
	public function file(string $id, string $name): DataDisplayResponse {
		return $this->send($this->stories->file($id, $name), str_ends_with($name, '.jpg') ? 'image/jpeg' : 'audio/mpeg');
	}
}
