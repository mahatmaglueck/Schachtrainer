<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Controller;

use OCA\Schachtrainer\AppInfo\Application;
use OCP\AppFramework\Controller;
use OCP\AppFramework\Http\Attribute\FrontpageRoute;
use OCP\AppFramework\Http\Attribute\NoAdminRequired;
use OCP\AppFramework\Http\Attribute\NoCSRFRequired;
use OCP\AppFramework\Http\DataDisplayResponse;
use OCP\AppFramework\Http\ContentSecurityPolicy;
use OCP\AppFramework\Http\EmptyContentSecurityPolicy;
use OCP\AppFramework\Http\TemplateResponse;
use OCP\IRequest;
use OCP\IURLGenerator;
use OCP\IUserSession;
use OCP\Util;

class PageController extends Controller {
	public function __construct(
		IRequest $request,
		private IURLGenerator $urls,
		private IUserSession $session,
		private \OCA\Schachtrainer\Service\Rights $rights,
	) {
		parent::__construct(Application::APP_ID, $request);
	}

	#[NoAdminRequired]
	#[NoCSRFRequired]
	#[FrontpageRoute(verb: 'GET', url: '/pgn')]
	public function pgn(): DataDisplayResponse {
		$nonce = base64_encode(random_bytes(18));
		$config = json_encode([
			'dav'=>$this->urls->getWebroot().'/remote.php/dav/files/'.rawurlencode($this->session->getUser()->getUID()),
			'files'=>$this->urls->linkToRoute('files.view.index'),
			'token'=>Util::callRegister(),
			'lang'=>\OCP\Server::get(\OCP\L10N\IFactory::class)->findLanguage(Application::APP_ID),
		], JSON_HEX_TAG | JSON_THROW_ON_ERROR);
		$html = str_replace(['__NONCE__','__PGNCFG__'], [$nonce,$config], file_get_contents(__DIR__.'/../../templates/pgn.html'));
		$csp = new EmptyContentSecurityPolicy();
		$csp->useJsNonce($nonce);
		$csp->addAllowedScriptDomain("'self'");
		$csp->addAllowedConnectDomain("'self'");
		$csp->addAllowedImageDomain('data:');
		$csp->allowInlineStyle(true);
		$csp->addAllowedFrameAncestorDomain("'self'");
		$r = new DataDisplayResponse($html,200,['Content-Type'=>'text/html; charset=utf-8','Cache-Control'=>'private, no-store','Referrer-Policy'=>'no-referrer']);
		$r->setContentSecurityPolicy($csp);
		return $r;
	}

	/** Nextcloud-Seite mit Kopfleiste; der Trainer läuft darin in einem eigenen Rahmen. */
	#[NoAdminRequired]
	#[NoCSRFRequired]
	#[FrontpageRoute(verb: 'GET', url: '/')]
	public function index(): TemplateResponse {
		Util::addStyle(Application::APP_ID, 'main');
		$go = (string)$this->request->getParam('go', '');
		$ref = (string)$this->request->getParam('review', '');
		$ply = (string)$this->request->getParam('ply', '');
		$target = preg_match('/^[a-z]{2,16}$/D', $go) ? '#go=' . $go : '';
		if ($ref !== '') {
			$target = preg_match('/^[a-f0-9]{48}$/D', $ref) && preg_match('/^[0-9]{1,6}$/D', $ply)
				? '#review=' . $ref . '&ply=' . $ply : '#review=invalid';
		}
		$r = new TemplateResponse(Application::APP_ID, 'main', [
			'frame' => $this->urls->linkToRoute('schachtrainer.page.frame') . $target,
		]);
		$csp = new ContentSecurityPolicy();
		$csp->addAllowedFrameDomain("'self'");
		$r->setContentSecurityPolicy($csp);
		return $r;
	}

	/** Partie-Link (Fernschach): öffnet die App direkt mit dieser Partie. */
	#[NoAdminRequired]
	#[NoCSRFRequired]
	#[FrontpageRoute(verb: 'GET', url: '/match/{id}', requirements: ['id' => '\d+'])]
	public function match(int $id): TemplateResponse {
		Util::addStyle(Application::APP_ID, 'main');
		$r = new TemplateResponse(Application::APP_ID, 'main', [
			'frame' => $this->urls->linkToRoute('schachtrainer.page.frame') . '#match=' . $id,
		]);
		$csp = new ContentSecurityPolicy();
		$csp->addAllowedFrameDomain("'self'");
		$r->setContentSecurityPolicy($csp);
		return $r;
	}

	/** Die Trainer-Oberfläche (eine Seite). Eigene, enge Sicherheitsregeln (CSP) mit Nonce für die Skripte. */
	#[NoAdminRequired]
	#[NoCSRFRequired]
	#[FrontpageRoute(verb: 'GET', url: '/frame')]
	public function frame(): DataDisplayResponse {
		// Vor den ersten Anfragen der App: Kennt Nextcloud nach einem Update schon alle Adressen?
		try {
			\OCP\Server::get(\OCA\Schachtrainer\Service\FreshRoutes::class)->check();
		} catch (\Throwable $e) {
			\OCP\Server::get(\Psr\Log\LoggerInterface::class)->warning('Schachtrainer: Adressen nicht aufgefrischt', ['app' => Application::APP_ID, 'exception' => $e]);
		}
		$nonce = base64_encode(random_bytes(18));
		$html = file_get_contents(__DIR__ . '/../../templates/frame.html');
		$saved = fn (string $key) => json_decode(\OCP\Server::get(\OCP\IConfig::class)->getUserValue($this->session->getUser()?->getUID() ?? '', Application::APP_ID, $key, '{}'), true);
		$ui = $saved('ui');
		$manage = $this->rights->manage($this->session->getUser()?->getUID() ?? '');
		$lang = strtolower(substr((string)((is_array($ui) ? ($ui['lang'] ?? '') : '') ?: \OCP\Server::get(\OCP\L10N\IFactory::class)->findLanguage(Application::APP_ID)), 0, 2));
		$voices = \OCP\Server::get(\OCA\Schachtrainer\Service\Voices::class);
		try {
			$order = \OCP\Server::get(\OCA\Schachtrainer\Service\VoiceOrder::class);
			$order->seen($lang);
			$sounds = $voices->list($lang);
			$stories = $order->stories($lang)['state'];
		} catch (\Throwable $e) {
			// Ohne Stimmen läuft die App weiter.
			\OCP\Server::get(\Psr\Log\LoggerInterface::class)->warning('Schachtrainer: Stimmen nicht lesbar', ['app' => Application::APP_ID, 'exception' => $e]);
			$sounds = [];
			$stories = 'none';
		}
		try {
			$packs = \OCP\Server::get(\OCA\Schachtrainer\Service\Stories::class)->list($lang);
		} catch (\Throwable $e) {
			// Ohne nachgeladene Geschichten läuft die App weiter.
			\OCP\Server::get(\Psr\Log\LoggerInterface::class)->warning('Schachtrainer: Geschichten nicht lesbar', ['app' => Application::APP_ID, 'exception' => $e]);
			$packs = [];
		}
		// Was in den letzten 30 Tagen dazukam, für die Karte „Neu für dich“ auf „Heute“
		try {
			$puzzles = \OCP\Server::get(\OCA\Schachtrainer\Service\PuzzlePack::class)->info();
			$fresh = \OCP\Server::get(\OCA\Schachtrainer\Service\Stories::class)->news($lang);
			// Laden kann nur die Verwaltung. Alle anderen erfahren von einer Geschichte, wenn sie da ist.
			$news = ['stories' => $manage ? $fresh : array_values(array_filter($fresh, fn (array $s) => $s['ready'])),
				'puzzles' => $puzzles && $puzzles['at'] > time() - 30 * 86400 ? $puzzles : null];
		} catch (\Throwable $e) {
			\OCP\Server::get(\Psr\Log\LoggerInterface::class)->warning('Schachtrainer: Neuigkeiten nicht lesbar', ['app' => Application::APP_ID, 'exception' => $e]);
			$news = null;
		}
		try {
			$world = \OCP\Server::get(\OCA\Schachtrainer\Service\WorldMatches::class)->count();
		} catch (\Throwable $e) {
			\OCP\Server::get(\Psr\Log\LoggerInterface::class)->warning('Schachtrainer: WM-Partien nicht lesbar', ['app' => Application::APP_ID, 'exception' => $e]);
			$world = null;
		}
		try {
			$user = $this->session->getUser();
			$photo = $user !== null && \OCP\Server::get(\OCP\IAvatarManager::class)->getAvatar($user->getUID())->isCustomAvatar();
		} catch (\Throwable $e) {
			// Ohne eigenes Bild steht im Profil der Held der Geschichte.
			$photo = false;
		}
		try {
			$teach = \OCP\Server::get(\OCA\Schachtrainer\Service\Groups::class)->any($this->session->getUser()?->getUID() ?? '');
		} catch (\Throwable $e) {
			\OCP\Server::get(\Psr\Log\LoggerInterface::class)->warning('Schachtrainer: Gruppen nicht lesbar', ['app' => Application::APP_ID, 'exception' => $e]);
			$teach = false;
		}
		$cfg = json_encode([
			'rt' => Util::callRegister(),
			'tournament' => $this->urls->linkToRoute('schachtrainer.tournament.index'),
			'sf' => $this->urls->linkTo(Application::APP_ID, 'js/stockfish-19-lite-single.js'),
			'img' => $this->urls->linkTo(Application::APP_ID, 'img/hero/'),
			'audio' => substr($this->urls->linkToRoute('schachtrainer.voice.play', ['id' => 'abc']), 0, -7),
			'voices' => $sounds ?: new \stdClass(),
			'voiceLang' => $lang,
			'stories' => $stories,
			// Nachgeladene Geschichten, Bilder und Aufnahmen unter pack/<Kennung>/<Datei>
			'packs' => $packs,
			'news' => $news,
			// Geladene Weltmeisterschaften, null, wenn sich das nicht lesen lässt
			'wm' => $world,
			'pack' => substr($this->urls->linkToRoute('schachtrainer.story.file', ['id' => 'abc', 'name' => 'abc.jpg']), 0, -11),
			'name' => $this->session->getUser()?->getDisplayName() ?? '',
			'ui' => ['planMinutes' => \OCA\Schachtrainer\Service\PlanMinutes::of($ui, $saved('st_lp'))] + (is_array($ui) ? $ui : []),
			'settings' => $this->urls->linkToRoute('settings.PersonalSettings.index', ['section' => 'schachtrainer']),
			// Verwaltung der App, leer ohne Adminrechte
			'manage' => $manage,
			'lang' => \OCP\Server::get(\OCP\L10N\IFactory::class)->findLanguage(Application::APP_ID),
			// 1.77.0: Chat neben der Freundespartie über die Talk-API desselben Servers
			'uid' => $this->session->getUser()?->getUID() ?? '',
			// Hat dieser Benutzer ein eigenes Profilbild?
			'photo' => $photo,
			// Verwaltet er in Nextcloud eine Gruppe? Dann steht im Profil der Zugang zum Dozenten-Bereich.
			'teach' => $teach,
			'talk' => $this->session->getUser() !== null && \OCP\Server::get(\OCP\App\IAppManager::class)->isEnabledForUser('spreed', $this->session->getUser()),
			'webroot' => $this->urls->getWebroot(),
			'tb' => $tb = \OCA\Schachtrainer\Service\Tablebase::enabled(\OCP\Server::get(\OCP\IAppConfig::class)),
		]);
		// Sprachdatei parallel zum Programm laden (die App wählt dieselbe Sprache: eigene Einstellung, sonst Nextcloud)
		$html = preg_replace_callback('/<!--STLANG:(\w+)-->/', function ($m) use ($lang, $nonce) {
			if (!preg_match('/^[a-z]{2}$/', $lang) || $lang === 'de' || !is_file(__DIR__ . '/../../js/lang-' . $lang . '.js')) {
				return '';
			}
			return '<script nonce="' . $nonce . '" src="' . htmlspecialchars($this->urls->linkTo(Application::APP_ID, 'js/lang-' . $lang . '.js')) . '?v=' . $m[1] . '"></script>';
		}, $html, 1);
		$html = str_replace(
			['__NONCE__', '__NCCFG__', '__STJS__', '__STCSS__'],
			[$nonce, $cfg, $this->urls->linkTo(Application::APP_ID, 'js/st-app.js'), $this->urls->linkTo(Application::APP_ID, 'css/st-frame.css')],
			$html
		);

		$csp = new EmptyContentSecurityPolicy();
		$csp->useJsNonce($nonce);
		$csp->addAllowedScriptDomain("'self'");
		$csp->allowEvalWasm(true);
		$csp->allowInlineStyle(true);
		$csp->addAllowedStyleDomain("'self'");
		$csp->addAllowedImageDomain("'self'");
		$csp->addAllowedImageDomain('data:');
		$csp->addAllowedMediaDomain("'self'");
		$csp->addAllowedFontDomain("'self'");
		$csp->addAllowedWorkerSrcDomain("'self'");
		$csp->addAllowedWorkerSrcDomain('blob:');
		foreach (["'self'", 'https://lichess.org', 'https://explorer.lichess.ovh', 'https://api.chess.com'] as $d) {
			$csp->addAllowedConnectDomain($d);
		}
		if ($tb) {
			$csp->addAllowedConnectDomain('https://tablebase.lichess.org');
		}
		$csp->addAllowedFrameAncestorDomain("'self'");

		$r = new DataDisplayResponse($html, 200, ['Content-Type' => 'text/html; charset=utf-8', 'Cache-Control' => 'no-cache']);
		$r->setContentSecurityPolicy($csp);
		return $r;
	}
}
