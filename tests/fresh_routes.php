<?php
declare(strict_types=1);

// Wird dieselbe Version neu eingespielt, leert die App einmal die gemerkten Adressen. Sonst nie. Nextcloud ist nachgestellt.
namespace OCP { interface ICache { public function clear($prefix = ''); } interface ICacheFactory { public function createLocal(string $prefix = ''): ICache; }
	interface IAppConfig { public function getValueString(string $app, string $key, string $default = ''): string; public function setValueString(string $app, string $key, string $value): bool; public function clearCache(bool $reload = false): void; } }
namespace OCA\Schachtrainer\AppInfo { class Application { public const APP_ID = 'schachtrainer'; } }

namespace {
	require __DIR__ . '/../lib/Service/FreshRoutes.php';
	use OCA\Schachtrainer\Service\FreshRoutes;

	function check(bool $ok, string $what): void { if (!$ok) { throw new RuntimeException('Adressen: ' . $what); } }
	class Caches implements OCP\ICacheFactory, OCP\ICache {
		public array $cleared = [];
		private string $at = '';
		public function createLocal(string $prefix = ''): OCP\ICache { $this->at = $prefix; return $this; }
		public function clear($prefix = '') { $this->cleared[] = $this->at . '|' . $prefix; return true; }
	}
	class Config implements OCP\IAppConfig {
		public array $v = [];
		public ?array $old = null; // gemerkter Stand, den Nextcloud noch einige Sekunden ausgibt
		public function clearCache(bool $reload = false): void { $this->old = null; }
		public function getValueString(string $app, string $key, string $default = ''): string { return ($this->old ?? $this->v)["$app/$key"] ?? $default; }
		public function setValueString(string $app, string $key, string $value): bool { $this->v["$app/$key"] = $value; return true; }
	}
	$dir = sys_get_temp_dir() . '/fresh-' . bin2hex(random_bytes(6));
	mkdir($dir);
	file_put_contents("$dir/AController.php", '<?php // a');
	$caches = new Caches();
	$fresh = new FreshRoutes(new Config(), $caches);
	check($fresh->check($dir) && $caches->cleared === ['route|'], 'beim ersten Öffnen einmal leeren, nur die Adressen');
	check(!$fresh->check($dir) && !$fresh->check($dir) && count($caches->cleared) === 1, 'danach in Ruhe lassen');
	file_put_contents("$dir/BController.php", '<?php // b');
	check($fresh->check($dir) && count($caches->cleared) === 2, 'neuer Controller');
	touch("$dir/BController.php", time() + 100);
	check(!$fresh->check($dir), 'nur ein anderes Datum zählt nicht');
	file_put_contents("$dir/BController.php", '<?php // c');
	check($fresh->check($dir), 'geänderter Controller');
	$zwei = new Config();
	$zwei->v = (function () use ($dir, $caches) { $c = new Config(); (new FreshRoutes($c, $caches))->check($dir); return $c->v; })();
	$zwei->old = [];
	$vorher = count($caches->cleared);
	check(!(new FreshRoutes($zwei, $caches))->check($dir) && count($caches->cleared) === $vorher, 'ein anderer Aufruf war schneller');
	check((new FreshRoutes(new Config(), $caches))->check(), 'echter Ordner');
	array_map('unlink', glob("$dir/*"));
	rmdir($dir);
	echo "Adressen: nach dem Einspielen derselben Version einmal aufgefrischt\n";
}
