<?php
declare(strict_types=1);

// Engine auf derselben Nextcloud (AppAPI): Angemeldete fragen im eigenen Namen, Hintergrundaufgaben im Namen des Spielers.
// Ohne Benutzer lehnt die Engine ab. Bis 1.86.0 kam deshalb nie eine Hintergrund-Auswertung an.
namespace OCP { interface IAppConfig {} interface IUserSession {} }
namespace OCP\Http\Client { interface IClientService {} }
namespace OCP { class Server { public static array $s = []; public static function get(string $c) { return self::$s[$c]; } } }
namespace OCA\AppAPI {
    class PublicFunctions {
        public array $asked = [];
        public function getExApp(string $id): array { return ['enabled' => 1]; }
        public function exAppRequest(string $app, string $path, ?string $uid, string $method, array $body, array $o) {
            $this->asked[] = [$app, $path, $uid, $method];
            return new class((string)$uid !== '' ? 200 : 404) {
                public function __construct(private int $c) {}
                public function getStatusCode(): int { return $this->c; }
                public function getBody(): string { return '{"acc":90}'; }
            };
        }
    }
}
namespace {
    use OCA\Schachtrainer\Service\Engine;
    require __DIR__ . '/../lib/Service/Engine.php';
    function check(bool $ok, string $what): void { if (!$ok) { fwrite(STDERR, "FAIL: $what\n"); exit(1); } }
    $api = OCP\Server::$s[OCA\AppAPI\PublicFunctions::class] = new OCA\AppAPI\PublicFunctions();
    $engine = function (?string $uid): Engine {
        $config = new class implements OCP\IAppConfig { public function getValueString(string $a, string $k, string $d = ''): string { return $d; } };
        $user = $uid === null ? null : new class($uid) { public function __construct(private string $u) {} public function getUID(): string { return $this->u; } };
        $session = new class($user) implements OCP\IUserSession { public function __construct(private ?object $u) {} public function getUser(): ?object { return $this->u; } };
        return new Engine($config, new class implements OCP\Http\Client\IClientService {}, $session);
    };
    check($engine('mia')->local(), 'wird ohne Adresse und Schlüssel gefunden');
    check($engine('mia')->call('GET', '/engine/v1/info')[0] === 200 && $api->asked[0] === ['schachtrainer_engine', '/engine/v1/info', 'mia', 'GET'], 'angemeldet');
    check($engine(null)->call('GET', '/engine/v1/info')[0] === 404, 'ohne Benutzer abgelehnt');
    check($engine(null)->call('POST', '/engine/v1/analyse', ['uci' => 'e2e4'], 150, 'ben')[0] === 200 && end($api->asked)[2] === 'ben', 'im Hintergrund im Namen des Spielers');
    // Die Auswertung muss den Spieler auch wirklich mitgeben
    $src = (string)file_get_contents(__DIR__ . '/../lib/Service/Analyser.php');
    check(preg_match('#/engine/v1/analyse\'.*, 150, \$uid\);#', $src) === 1, 'Auswertung nennt den Spieler');
    echo "Engine auf derselben Nextcloud: gefunden, angemeldet und im Hintergrund in Ordnung\n";
}
