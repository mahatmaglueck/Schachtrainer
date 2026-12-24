<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Controller;

use OCA\Schachtrainer\AppInfo\Application;
use OCA\Schachtrainer\Service\Voices;
use OCP\AppFramework\Controller;
use OCP\AppFramework\Http\Attribute\FrontpageRoute;
use OCP\AppFramework\Http\Attribute\NoAdminRequired;
use OCP\AppFramework\Http\Attribute\NoCSRFRequired;
use OCP\AppFramework\Http\DataDisplayResponse;
use OCP\AppFramework\Http\JSONResponse;
use OCP\IRequest;
use Psr\Log\LoggerInterface;

/** Stimmen: abspielen für alle. Geladen werden sie von selbst (LoadVoices), die Verwaltung kann es sofort anstoßen. */
class VoiceController extends Controller {
	public function __construct(IRequest $request, private Voices $voices, private LoggerInterface $logger) {
		parent::__construct(Application::APP_ID, $request);
	}

	/** Die Adresse trägt die Prüfsumme (?v=…), deshalb darf der Browser die Aufnahme lange behalten. */
	#[NoAdminRequired]
	#[NoCSRFRequired]
	#[FrontpageRoute(verb: 'GET', url: '/stimme/{id}.mp3', requirements: ['id' => '[a-z0-9-]{3,40}'])]
	public function play(string $id): DataDisplayResponse {
		$sound = $this->voices->sound($id);
		if ($sound === null) {
			return new DataDisplayResponse('', 404);
		}
		$size = strlen($sound);
		$r = Voices::range($this->request->getHeader('Range'), $size);
		if ($r === null) {
			return new DataDisplayResponse('', 416, ['Content-Range' => 'bytes */' . $size]);
		}
		[$from, $to, $part] = $r;
		$out = new DataDisplayResponse(substr($sound, $from, $to - $from + 1), $part ? 206 : 200,
			['Content-Type' => 'audio/mpeg', 'Accept-Ranges' => 'bytes'] + ($part ? ['Content-Range' => "bytes $from-$to/$size"] : []));
		$out->cacheFor(31536000, false, true);
		return $out;
	}

	#[FrontpageRoute(verb: 'GET', url: '/api/admin/voices')]
	public function status(): JSONResponse {
		return new JSONResponse($this->voices->status());
	}

	#[FrontpageRoute(verb: 'POST', url: '/api/admin/voices')]
	public function load(): JSONResponse {
		// Der Ladevorgang läuft zu Ende, auch wenn jemand die Seite schließt.
		ignore_user_abort(true);
		@set_time_limit(700);
		try {
			return new JSONResponse($this->voices->load());
		} catch (\Throwable $e) {
			$this->logger->warning('Schachtrainer: Stimmen nicht geladen', ['exception' => $e]);
			return new JSONResponse(['error' => mb_substr($e->getMessage(), 0, 200)] + $this->voices->status());
		}
	}
}
