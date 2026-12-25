<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Controller;

use OCA\Schachtrainer\AppInfo\Application;
use OCA\Schachtrainer\Service\VoiceOrder;
use OCA\Schachtrainer\Service\Voices;
use OCP\AppFramework\Controller;
use OCP\AppFramework\Http\Attribute\FrontpageRoute;
use OCP\AppFramework\Http\Attribute\NoAdminRequired;
use OCP\AppFramework\Http\Attribute\NoCSRFRequired;
use OCP\AppFramework\Http\DataDisplayResponse;
use OCP\AppFramework\Http\JSONResponse;
use OCP\IRequest;
use Psr\Log\LoggerInterface;

/** Stimmen: abspielen, Geschichten anfordern, Stand für die Verwaltung. Geladen wird im Hintergrund (LoadVoices). */
class VoiceController extends Controller {
	use Sends;

	public function __construct(IRequest $request, private Voices $voices, private VoiceOrder $order, private LoggerInterface $logger) {
		parent::__construct(Application::APP_ID, $request);
	}

	private static function lang(string $l): string {
		return preg_match('/^[a-z]{2}$/D', $l) ? $l : 'de';
	}

	/** Die Adresse trägt die Prüfsumme (?v=…), deshalb darf der Browser die Aufnahme lange behalten. */
	#[NoAdminRequired]
	#[NoCSRFRequired]
	#[FrontpageRoute(verb: 'GET', url: '/stimme/{id}.mp3', requirements: ['id' => '[a-z0-9-]{3,40}'])]
	public function play(string $id, string $l = 'de'): DataDisplayResponse {
		return $this->send($this->voices->sound($id, self::lang($l)), 'audio/mpeg');
	}

	/** Persönliche Einstellungen: Sind die Geschichten zum Vorlesen da? */
	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'GET', url: '/api/voices/stories')]
	public function stories(string $lang = 'de'): JSONResponse {
		return new JSONResponse($this->order->stories(self::lang($lang)));
	}

	/** Geschichten anfordern. Geladen wird im Hintergrund, einmal für alle auf dieser Nextcloud. */
	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'POST', url: '/api/voices/stories')]
	public function askStories(string $lang = 'de'): JSONResponse {
		$lang = self::lang($lang);
		if (in_array($this->order->stories($lang)['state'], ['missing', 'failed'], true)) {
			$this->order->askStories($lang);
		}
		return new JSONResponse($this->order->stories($lang));
	}

	private function parts(): array {
		return ['board' => $this->order->overview(Voices::BOARD), 'stories' => $this->order->overview(Voices::STORIES)];
	}

	#[FrontpageRoute(verb: 'GET', url: '/api/admin/voices')]
	public function status(): JSONResponse {
		return new JSONResponse($this->parts());
	}

	/** Verwaltung: beide Teile aller benutzten Sprachen sofort laden. */
	#[FrontpageRoute(verb: 'POST', url: '/api/admin/voices')]
	public function load(): JSONResponse {
		// Der Ladevorgang läuft zu Ende, auch wenn jemand die Seite schließt.
		ignore_user_abort(true);
		@set_time_limit(1300);
		try {
			$this->order->askStories();
			foreach ($this->order->parts() as $part) {
				$this->order->load($part);
			}
			return new JSONResponse($this->parts());
		} catch (\Throwable $e) {
			$this->logger->warning('Schachtrainer: Stimmen nicht geladen', ['exception' => $e]);
			return new JSONResponse(['error' => mb_substr($e->getMessage(), 0, 200)] + $this->parts());
		}
	}
}
