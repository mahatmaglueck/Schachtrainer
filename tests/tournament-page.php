<?php
declare(strict_types=1);

// Test der ausgelieferten Seiten ohne Nextcloud-Installation. Optional als zweites
// Argument die originale lib/public/AppFramework/Http/EmptyContentSecurityPolicy.php angeben.
namespace OCP {
    class IRequest {}
    class IUserSession {}
    class IDBConnection {}
    class IURLGenerator {
        public function linkToRoute(string $route, array $params = []): string { return '/' . $route; }
        public function linkTo(string $app, string $file): string { return "/$app/$file"; }
    }
    class Util {
        public static function callRegister(): string { return 'test-request-token'; }
    }
}
namespace OCP\Files {
    class IRootFolder {}
}
namespace OCP\AppFramework {
    class Controller {
        public function __construct(string $app, \OCP\IRequest $request) {}
    }
}
namespace OCA\Schachtrainer\AppInfo {
    class Application { public const APP_ID = 'schachtrainer'; }
}
namespace OCP\AppFramework\Http {
    if (isset($argv[2])) {
        require $argv[2];
    } else {
        // Nextcloud 35 benötigt bei gesetzter Nonce eine initialisierte Skriptquellenliste.
        class EmptyContentSecurityPolicy {
            private ?array $scripts = null;
            private string $nonce;
            public function useJsNonce(string $nonce): void { $this->nonce = $nonce; }
            public function addAllowedScriptDomain(string $domain): void { $this->scripts[] = $domain; }
            public function allowInlineStyle(bool $state): void {}
            public function addAllowedImageDomain(string $domain): void {}
            public function addAllowedConnectDomain(string $domain): void {}
            public function addAllowedFrameAncestorDomain(string $domain): void {}
            public function buildPolicy(): string {
                if ($this->scripts !== ["'self'"]) {
                    throw new \RuntimeException('Skriptquellen der Turnierseite prüfen');
                }
                return "script-src 'nonce-{$this->nonce}';";
            }
        }
    }
    class DataDisplayResponse {
        public EmptyContentSecurityPolicy $policy;
        public function __construct(public string $html, public int $status, array $headers) {}
        public function setContentSecurityPolicy(EmptyContentSecurityPolicy $policy): void {
            $this->policy = $policy;
        }
    }
}
namespace {
    $app = $argv[1] ?? dirname(__DIR__);
    require $app . '/lib/Service/Tournament.php';
    require $app . '/lib/Service/TournamentArchive.php';
    require $app . '/lib/Controller/TournamentController.php';
    $controller = new \OCA\Schachtrainer\Controller\TournamentController(
        new \OCP\IRequest(), new \OCP\IURLGenerator(), new \OCP\IUserSession(),
        new \OCP\IDBConnection(), new \OCA\Schachtrainer\Service\Tournament(),
        new \OCA\Schachtrainer\Service\TournamentArchive(new \OCP\Files\IRootFolder())
    );
    foreach (['index', 'guest'] as $action) {
        $response = $controller->$action();
        $policy = $response->policy->buildPolicy();
        if ($response->status !== 200 || !preg_match("/script-src 'nonce-([^']+)';/", $policy, $match)
            || !preg_match_all('/<script\b[^>]*>/i', $response->html, $scripts)) {
            throw new \RuntimeException("Ungültige Turnierseite oder CSP ($action)");
        }
        foreach ($scripts[0] as $tag) {
            if (!str_contains($tag, 'nonce="' . $match[1] . '"')) {
                throw new \RuntimeException("Falsche Nonce ($action)");
            }
        }
        // Die Ablage in Nextcloud steht nur der Leitung zur Verfügung.
        if (str_contains($response->html, 'schachtrainer.tournament.archive') !== ($action === 'index')) {
            throw new \RuntimeException("Ablage falsch zugeordnet ($action)");
        }
        if (str_contains($response->html, 'test-request-token') !== ($action === 'index')) {
            throw new \RuntimeException("Falsche Zuordnung des Sitzungstokens ($action)");
        }
    }
    echo "PASS: Turnierleitung und Gastseite mit passender Skript-Nonce.\n";
}
