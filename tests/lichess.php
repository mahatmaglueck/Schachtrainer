<?php
declare(strict_types=1);

// Freigabe von Lichess: verschlüsselt abgelegt, je Benutzer getrennt, geprüft und löschbar. Nextcloud ist nachgestellt.
namespace OCP\AppFramework { class Controller { public function __construct(string $app, protected $request) {} } }
namespace OCP\AppFramework\Http { class JSONResponse {
	public array $headers = [];
	public function __construct(public array $data = [], public int $status = 200) {}
	public function addHeader(string $k, string $v): void { $this->headers[$k] = $v; }
} }
namespace OCP {
	interface IRequest {}
	interface IUser { public function getUID(): string; }
	interface IUserSession { public function getUser(): ?IUser; }
	interface IConfig {
		public function getUserValue(string $u, string $a, string $k, string $d = ''): string;
		public function setUserValue(string $u, string $a, string $k, string $v): void;
		public function deleteUserValue(string $u, string $a, string $k): void;
	}
}
namespace OCP\Security { interface ICrypto { public function encrypt(string $t): string; public function decrypt(string $t): string; } }
namespace OCA\Schachtrainer\AppInfo { class Application { public const APP_ID = 'schachtrainer'; } }

namespace {
	require __DIR__ . '/../lib/Controller/LichessController.php';
	use OCA\Schachtrainer\Controller\LichessController;

	function check(bool $ok, string $what): void { if (!$ok) { throw new RuntimeException('Lichess: ' . $what); } }
	class Store implements OCP\IConfig {
		public array $v = [];
		public function getUserValue(string $u, string $a, string $k, string $d = ''): string { return $this->v["$u/$a/$k"] ?? $d; }
		public function setUserValue(string $u, string $a, string $k, string $v): void { $this->v["$u/$a/$k"] = $v; }
		public function deleteUserValue(string $u, string $a, string $k): void { unset($this->v["$u/$a/$k"]); }
	}
	class Box implements OCP\Security\ICrypto {
		public string $key = 'a';
		public function encrypt(string $t): string { return $this->key . strrev(base64_encode($t)); }
		public function decrypt(string $t): string { if ($t[0] !== $this->key) { throw new \Exception('HMAC does not match.'); } return base64_decode(strrev(substr($t, 1))); }
	}
	$store = new Store();
	$box = new Box();
	$as = static fn (string $uid) => new LichessController(new class implements OCP\IRequest {}, new class($uid) implements OCP\IUserSession {
		public function __construct(private string $uid) {}
		public function getUser(): ?OCP\IUser {
			return $this->uid === '' ? null : new class($this->uid) implements OCP\IUser {
				public function __construct(private string $uid) {}
				public function getUID(): string { return $this->uid; }
			};
		}
	}, $store, $box);
	$token = 'lio_geheim123';
	$exp = time() + 3600;
	$rene = $as('rene');

	check($rene->get()->data === ['access' => null], 'am Anfang leer');
	check($rene->save($token, $exp, 'mahatma', 'Mahatma', '')->status === 200, 'speichern');
	$r = $rene->get();
	check($r->data['access'] === ['token' => $token, 'exp' => $exp, 'id' => 'mahatma', 'name' => 'Mahatma', 'scope' => ''], 'lesen');
	check(($r->headers['Cache-Control'] ?? '') === 'no-store', 'kein Zwischenspeicher');
	check(count($store->v) === 1 && !str_contains(json_encode($store->v), $token), 'liegt nicht im Klartext');
	check($as('erna')->get()->data === ['access' => null], 'andere Benutzer sehen nichts');
	$as('erna')->remove();
	check($rene->get()->data['access'] !== null, 'andere Benutzer löschen nichts');

	foreach ([['', $exp, 'mahatma', 'Mahatma'], ["lio_a\nb12345", $exp, 'mahatma', 'Mahatma'], [str_repeat('x', 513), $exp, 'mahatma', 'Mahatma'], [$token, time() - 1, 'mahatma', 'Mahatma'],
		[$token, $exp, '<b>', '<b>'], [$token, $exp, 'mahatma', 'Anderer'], [$token, $exp, 'mahatma', 'Mahatma', "board:play\n<b>"]] as $bad) {
		check($rene->save(...$bad)->status === 400, 'Ungültiges wird abgelehnt');
	}
	check($rene->get()->data['access']['token'] === $token, 'Ungültiges überschreibt nichts');
	check($as('')->save($token, $exp, 'mahatma', 'Mahatma')->status === 400, 'nur angemeldet');

	$box->key = 'b';
	check($rene->get()->data === ['access' => null] && !$store->v, 'mit neuem Schlüssel unlesbar und aufgeräumt');
	$store->setUserValue('rene', 'schachtrainer', 'lichess_access', $box->encrypt(json_encode(['token' => $token, 'exp' => time() - 5])));
	check($rene->get()->data === ['access' => null] && !$store->v, 'abgelaufen und aufgeräumt');
	$rene->save($token, $exp, 'mahatma', 'Mahatma');
	check($rene->remove()->status === 200 && !$store->v, 'löschen');
	echo "Lichess: Freigabe verschlüsselt, getrennt, geprüft und löschbar\n";
}
