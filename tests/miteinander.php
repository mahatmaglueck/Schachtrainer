<?php
declare(strict_types=1);

// Miteinander: Wer sich in der Rangliste nicht zeigt, steht auch nicht in der Tagesliste. Was andere benachrichtigt, hat eine Grenze je Stunde.
namespace OCA\Schachtrainer\Service { class Puzzles { public const THEMES = []; public function daily(string $d) { return null; } } }
namespace OCP {
	class IUserSession { public function getUser() { return new class { public function getUID(): string { return 'anna'; } }; } }
	class IUserManager {
		public function get(string $uid) { return new class($uid) {
			public function __construct(private string $uid) {}
			public function isEnabled(): bool { return true; }
			public function getDisplayName(): string { return ucfirst($this->uid); }
		}; }
	}
	class IGroupManager {}
	class IDBConnection {
		public array $rows = [];
		public function getQueryBuilder() { return $this; }
		public function __call(string $n, array $a) { return $this; }
		public function fetch() { return array_shift($this->rows) ?? false; }
	}
}
namespace OCP\Notification { class IManager {} }
namespace {
	require __DIR__ . '/nextcloud-stubs.php';
	require __DIR__ . '/../lib/Controller/SocialController.php';
	function check(bool $ok, string $what): void { if (!$ok) { throw new RuntimeException('Miteinander: ' . $what); } }
	$config = new class extends OCP\IConfig { public function getAppValue(string $a, string $k, string $d = ''): string { return $d; } };
	$db = new OCP\IDBConnection();
	$list = function (array $hidden) use ($config, $db): array {
		$config->user = [];
		$db->rows = [];
		foreach (['anna', 'ben', 'carl'] as $uid) {
			$db->rows[] = ['userid' => $uid, 'configvalue' => json_encode(['d' => date('Y-m-d'), 'ok' => true, 'ms' => 1000])];
			$config->user[$uid] = $uid === 'carl' && !$hidden ? [] : ['hero' => json_encode(['pub' => !in_array($uid, $hidden, true)])];
		}
		$c = new OCA\Schachtrainer\Controller\SocialController(new OCP\IRequest(), new OCP\IUserSession(), $config, $db,
			new OCP\IUserManager(), new OCP\IGroupManager(), new OCP\Notification\IManager(), new OCA\Schachtrainer\Service\Puzzles());
		$names = array_column($c->daily()->data['board'], 'name');
		sort($names);
		return $names;
	};
	check($list([]) === ['Anna', 'Ben', 'Carl'], 'ohne Einstellung stehen alle in der Tagesliste');
	check($list(['ben']) === ['Anna', 'Carl'], 'Ben zeigt sich nicht');
	check($list(['anna']) === ['Anna', 'Ben', 'Carl'], 'sich selbst sieht man immer');

	// Ein Ergebnis, das erst am nächsten Tag ankommt, belegt nicht das neue Tagesrätsel.
	$config->user = [];
	$c = new OCA\Schachtrainer\Controller\SocialController(new OCP\IRequest(), new OCP\IUserSession(), $config, $db,
		new OCP\IUserManager(), new OCP\IGroupManager(), new OCP\Notification\IManager(), new OCA\Schachtrainer\Service\Puzzles());
	check(!empty($c->dailyResult(true, 1000, false, date('Y-m-d', time() - 86400))->data['already']) && empty($config->user['anna']['daily']), 'Ergebnis von gestern zählt nicht für heute');
	check(($c->dailyResult(true, 1000, false, date('Y-m-d'))->data['streak'] ?? 0) === 1 && !empty($config->user['anna']['daily']), 'Ergebnis von heute zählt');

	foreach (['Social' => 'share', 'Match' => 'create', 'Content' => 'report'] as $file => $method) {
		$code = file_get_contents(__DIR__ . "/../lib/Controller/{$file}Controller.php");
		check((bool)preg_match('/#\[UserRateLimit\(limit: ?(\d+), ?period: ?3600\)\]\s+#\[FrontpageRoute[^\n]+\]\s+public function ' . $method . '\(/', $code, $m)
			&& $m[1] <= 20 && str_contains($code, 'use OCP\AppFramework\Http\Attribute\UserRateLimit;'), "$file::$method ohne Grenze");
	}
	echo "Tagesliste und Grenzen in Ordnung\n";
}
