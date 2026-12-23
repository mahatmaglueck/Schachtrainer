<?php
declare(strict_types=1);

// Wird dieselbe Version neu eingespielt, leert die App einmal die gemerkten Adressen. Sonst nie. Nextcloud ist nachgestellt.
namespace OCP { interface ICache { public function clear($prefix = ''); } interface ICacheFactory { public function createLocal(string $prefix = ''): ICache; }
	interface IAppConfig { public function getValueString(string $app, string $key, string $default = ''): string; public function setValueString(string $app, string $key, string $value): bool; } }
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
		public function getValueString(string $app, string $key, string $default = ''): string { return $this->v["$app/$key"] ?? $default; }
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
	check((new FreshRoutes(new Config(), $caches))->check(), 'echter Ordner');
	array_map('unlink', glob("$dir/*"));
	rmdir($dir);
	echo "Adressen: nach dem Einspielen derselben Version einmal aufgefrischt\n";
}
