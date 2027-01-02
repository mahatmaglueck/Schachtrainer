<?php
declare(strict_types=1);

// Spielstand und Lernkarten von zwei Geräten: Nichts geht verloren, Gelöschtes bleibt gelöscht, Zurücksetzen gilt überall, Sichtbarkeit bleibt.
// Geprüft über die echten Adressen (HeroController). Nextcloud ist nachgestellt.
namespace OCP\AppFramework { class Controller { public function __construct(string $app, protected $request) {} } }
namespace OCP\AppFramework\Http { class JSONResponse { public function __construct(public mixed $data = [], public int $status = 200) {} } }
namespace OCP {
	interface IRequest {}
	interface IDBConnection {}
	interface IUserManager { public function get(string $u); }
	interface IGroupManager {}
	interface IUserSession { public function getUser(); }
	interface IConfig {
		public function getUserValue(string $u, string $a, string $k, string $d = ''): string;
		public function setUserValue(string $u, string $a, string $k, string $v): void;
	}
}
namespace OCA\Schachtrainer\AppInfo { class Application { public const APP_ID = 'schachtrainer'; } }
namespace OCA\Schachtrainer\Service { class Humanness {} class Champions {} }

namespace {
	foreach (['Service/Calendar', 'Service/PlanMinutes', 'Service/Progress', 'Service/Zughilfe', 'Controller/HeroController'] as $f) {
		require __DIR__ . '/../lib/' . $f . '.php';
	}
	use OCA\Schachtrainer\Controller\HeroController;

	function check(bool $ok, string $what): void { if (!$ok) { throw new RuntimeException('Spielstand: ' . $what); } }
	/** Der Server liest den Text der Anfrage aus php://input. */
	class Input {
		public static string $text = '';
		public $context;
		private int $at = 0;
		public function stream_open(): bool { return true; }
		public function stream_read(int $n): string { $s = substr(self::$text, $this->at, $n); $this->at += strlen($s); return $s; }
		public function stream_eof(): bool { return $this->at >= strlen(self::$text); }
		public function stream_stat(): array { return []; }
	}
	stream_wrapper_unregister('php');
	stream_wrapper_register('php', Input::class);
	class Store implements OCP\IConfig {
		public array $v = [];
		public function getUserValue(string $u, string $a, string $k, string $d = ''): string { return $this->v[$k] ?? $d; }
		public function setUserValue(string $u, string $a, string $k, string $v): void { $this->v[$k] = $v; }
	}
	$store = new Store();
	$api = new HeroController(new class implements OCP\IRequest {}, new class implements OCP\IUserSession {
		public function getUser() { return new class { public function getUID(): string { return 'rene'; } }; }
	}, $store, new class implements OCP\IDBConnection {}, new class implements OCP\IUserManager { public function get(string $u) { return null; } }, new class implements OCP\IGroupManager {}, new OCA\Schachtrainer\Service\Humanness(), new OCA\Schachtrainer\Service\Champions());
	/** Anfrage schicken, Antwort so lesen, wie der Browser sie bekommt. */
	$send = function (string $what, mixed $body) use ($api): object {
		Input::$text = (string)json_encode($body);
		return json_decode((string)json_encode($api->$what()->data));
	};
	$hero = fn (array $x) => $send('put', $x + ['xp' => 0, 'last' => 0, 'done' => new stdClass()]);
	$plan = fn (array $x) => $send('putState', ['k' => 'lp', 'v' => $x + ['v' => 1, 'cards' => new stdClass(), 'skills' => new stdClass()]]);
	$now = fn () => json_decode($store->v['hero']);
	$cards = fn () => json_decode($store->v['st_lp']);

	// 1 · Ein Gerät: Was es schickt, gilt unverändert. Leere Felder bleiben Objekte, auch beim Lesen.
	$r = $hero(['xp' => 900, 'last' => 100, 'done' => ['dorf1' => 1], 'stars' => new stdClass(), 'pub' => true, 'prof' => true, 'way' => ['bru2' => '2026-12-01']]);
	check($r->last === 100 && !isset($r->merged) && str_contains($store->v['hero'], '"stars":{}'), 'erster Stand');
	check(str_contains((string)json_encode($api->get()->data), '"stars":{}'), 'leere Felder beim Lesen');
	$r = $hero(['xp' => 900, 'last' => 101, 'was' => 100, 'done' => ['dorf1' => 1], 'way' => new stdClass(), 'pub' => true, 'prof' => true]);
	check(!isset($r->merged) && $now()->way == new stdClass() && !isset($now()->was), 'Entferntes bleibt entfernt');

	// 2 · Sichtbarkeit: Abgeschaltet in den Einstellungen, ein offenes Fenster spielt weiter.
	$send('putUi', ['pub' => '0', 'prof' => '0']);
	check($now()->pub === false && $now()->prof === false && $now()->xp === 900, 'abgeschaltet');
	$hero(['xp' => 915, 'last' => 102, 'was' => 101, 'done' => ['dorf1' => 1], 'pub' => true, 'prof' => true]);
	check($now()->pub === false && $now()->prof === false && $now()->xp === 915, 'bleibt abgeschaltet');
	$send('putUi', ['prof' => '1']);
	$hero(['xp' => 920, 'last' => 103, 'was' => 102, 'done' => ['dorf1' => 1], 'pub' => true, 'prof' => false]);
	check($now()->pub === false && $now()->prof === true, 'eingeschaltet bleibt eingeschaltet');

	// 3 · Zwei Geräte bauen auf demselben Stand auf. B speichert zuerst, A danach mit weniger Punkten.
	$b = ['xp' => 1020, 'last' => 200, 'was' => 103, 'done' => ['dorf1' => 1, 'dorf2' => 2], 'stars' => ['dorf1' => 1, 'dorf2' => 3], 'cnt' => ['tac' => 9, 'own' => 1], 'elo' => 950, 'eloN' => 15, 'eloH' => [['t' => 1, 'r' => 950]],
		'opp' => ['lotte' => ['w' => 3, 'd' => 0, 'l' => 1]], 'badges' => [['type' => 'x', 'ts' => 5]], 'study' => ['clean' => ['a' => '2026-12-24']], 'streak' => ['n' => 4, 'last' => '2026-12-25'], 'title' => 'Wanderer', 'duel' => null,
		'ixe' => [['a' => 10, 'q' => 'taktik', 'ok' => 1, 'id' => 'a'], ['a' => 30, 'q' => 'mini', 'ok' => 0, 'id' => 'c']],
		'tl' => ['d' => '2027-01-02', 'l' => [['i' => 'karten', 't' => 'Karten'], ['i' => 'bs-iso', 't' => 'B']]]];
	$a = ['xp' => 935, 'last' => 210, 'was' => 103, 'done' => ['dorf1' => 1, 'dorf3' => 3], 'stars' => ['dorf1' => 2], 'cnt' => ['tac' => 4, 'own' => 5], 'elo' => 900, 'eloN' => 14, 'eloH' => [], 'opp' => ['lotte' => ['w' => 1, 'd' => 0, 'l' => 1], 'ben' => ['w' => 1, 'd' => 0, 'l' => 0]],
		'badges' => [['type' => 'y', 'ts' => 7]], 'study' => ['clean' => ['b' => '2026-12-25'], 'intro' => '2026-12-20'], 'streak' => ['n' => 1, 'last' => '2026-12-24'], 'pro' => true,
		'ixe' => [['a' => 10, 'q' => 'taktik', 'ok' => 1, 'id' => 'a'], ['a' => 20, 'q' => 'ende', 'ok' => 1, 'id' => 'b']],
		'tl' => ['d' => '2027-01-02', 'l' => [['i' => 'bs-iso', 't' => 'A'], ['i' => 'task-tac', 't' => 'Taktik']]]];
	check(!isset($hero($b)->merged), 'Gerät B passt noch');
	$m = $hero($a)->merged ?? null;
	check($m !== null && $m == $now(), 'zusammengeführt und zurückgeschickt');
	check($m->xp === 1020 && array_keys((array)$m->done) == ['dorf1', 'dorf2', 'dorf3'], 'Punkte und Kapitel');
	check((array)$m->stars == ['dorf1' => 2, 'dorf2' => 3] && (array)$m->cnt == ['tac' => 9, 'own' => 5], 'bester Wert je Eintrag');
	check([$m->elo, $m->eloN, count($m->eloH)] === [950, 15, 1], 'Wertung bleibt zusammen');
	check($m->opp->lotte->w === 3 && $m->opp->ben->w === 1, 'Bilanzen');
	check(array_column($m->badges, 'type') === ['y', 'x'] && (array)$m->study->clean == ['a' => '2026-12-24', 'b' => '2026-12-25'] && $m->study->intro === '2026-12-20', 'Abzeichen und Übungen');
	check(array_map(fn ($e) => $e->id, $m->ixe) === ['a', 'b', 'c'], 'Übungen im Index: beide Geräte, nach Zeit, nichts doppelt');
	check($m->tl->d === '2027-01-02' && array_map(fn ($e) => $e->i, $m->tl->l) === ['karten', 'bs-iso', 'task-tac'], 'heute Geschafftes: beide Geräte, nichts doppelt');
	check($m->streak->n === 4 && $m->title === 'Wanderer' && $m->pro === true && $m->pub === false && $m->last === 211, 'Serie, Titel, Sichtbarkeit, neuer Stand');
	// Dasselbe noch einmal zu schicken ändert nichts mehr.
	$again = $hero($a)->merged;
	unset($m->last, $again->last);
	check($m == $again, 'doppelt gesendet');
	// Ein frisches Gerät ohne Fortschritt löscht nichts.
	$hero(['xp' => 0, 'last' => 999]);
	check($now()->xp === 1020 && $now()->title === 'Wanderer', 'frisches Gerät');

	// 4 · Neue Reise: Alte Kapitel kommen nicht zurück, die Punkte schon.
	$at = $now()->last;
	$hero(['xp' => 1020, 'eloN' => 15, 'ngp' => 1, 'last' => 2000, 'was' => $at]);
	$hero(['xp' => 1100, 'eloN' => 15, 'last' => 2001, 'was' => $at, 'done' => ['dorf1' => 1]]);
	check($now()->ngp === 1 && $now()->done == new stdClass() && $now()->xp === 1100, 'neue Reise');
	// 5 · Zurücksetzen gilt überall, ein altes Gerät bringt nichts zurück.
	$hero(['rst' => 5000, 'last' => 5000]);
	$r = $hero(['xp' => 1100, 'last' => 5001, 'was' => 2002, 'done' => ['dorf1' => 1]]);
	check($now()->xp === 0 && ($r->merged->rst ?? 0) === 5000 && $now()->pub === false, 'zurückgesetzt');

	// 6 · Lernkarten: beide Geräte lernen, je Karte zählt der jüngere Tag.
	$plan(['at' => 100, 'cards' => ['alt' => ['id' => 7, 'day' => '2026-12-20', 's' => 1]], 'notes' => ['x' => 'weg damit', 'y' => 'bleibt'], 'skills' => ['7' => ['attempts' => []]]]);
	$r = $plan(['at' => 110, 'srv' => 100, 'cards' => ['alt' => ['id' => 7, 'day' => '2026-12-20', 's' => 1]], 'notes' => ['y' => 'bleibt'], 'skills' => ['7' => ['attempts' => []]]]);
	check(!isset($r->merged) && !isset($cards()->notes->x) && !isset($cards()->srv), 'gelöschte Notiz bleibt gelöscht');
	$t = fn (int ...$x) => ['attempts' => array_map(fn ($n) => ['day' => 'd' . $n, 'time' => $n, 'ok' => true], $x)];
	$plan(['at' => 200, 'srv' => 110, 'cards' => ['alt' => ['id' => 7, 'day' => '2026-12-25', 's' => 9], 'b' => ['id' => 7, 'day' => '2026-12-25']], 'notes' => ['y' => 'bleibt', 'b' => 'B'], 'skills' => ['7' => $t(1, 2, 5) + ['rating' => ['r' => 1300], 'qualified' => '2026-12-25'], '8' => $t(3)], 'summary' => ['day' => '2026-12-25', 'n' => 3, 'ok' => 3]]);
	$m = $plan(['at' => 210, 'srv' => 110, 'cards' => ['alt' => ['id' => 7, 'day' => '2026-12-20', 's' => 1], 'a' => ['id' => 7, 'day' => '2026-12-25']], 'notes' => ['y' => 'geändert'], 'skills' => ['7' => $t(1, 4) + ['rating' => ['r' => 1200], 'placed' => true]], 'summary' => ['day' => '2026-12-25', 'n' => 1, 'ok' => 0], 'minutes' => 20])->merged ?? null;
	check($m !== null && $m == $cards(), 'Lernkarten zusammengeführt');
	$names = array_keys((array)$m->cards);
	sort($names);
	check($names === ['a', 'alt', 'b'] && $m->cards->alt->s === 9, 'alle Karten, die jüngere Wiederholung zählt');
	check((array)$m->notes == ['y' => 'geändert', 'b' => 'B'] && $m->minutes === 20 && $m->summary->n === 3, 'Notizen, Lernzeit, Tagesstand');
	check(array_column($m->skills->{'7'}->attempts, 'time') === [1, 2, 4, 5] && $m->skills->{'7'}->rating->r === 1300 && $m->skills->{'7'}->placed === true && isset($m->skills->{'8'}), 'Fähigkeiten');
	check($m->at === 211, 'neuer Stand der Lernkarten');
	// Leere Felder bleiben Objekte. Sonst verlöre das nächste Gerät seine Karten beim Speichern.
	$plan(['at' => 300, 'srv' => 211]);
	check(str_contains($store->v['st_lp'], '"cards":{}') && str_contains((string)json_encode($api->state()->data), '"cards":{}'), 'leere Karten');
	$plan(['at' => 400, 'rst' => 400]);
	$r = $plan(['at' => 500, 'srv' => 300, 'cards' => ['alt' => ['day' => '2026-12-25']]]);
	check(($r->merged->rst ?? 0) === 400 && $cards()->cards == new stdClass(), 'Zurücksetzen der Lernkarten gilt überall');
	// Ältere Fenster setzen mit einem leeren Stand zurück.
	$send('putState', ['k' => 'lp', 'v' => new stdClass()]);
	check($store->v['st_lp'] === '{}', 'leerer Stand');
	// Besiegte Weltmeister: beide Geräte zählen.
	$hero(['xp' => 10, 'last' => 6000, 'was' => $now()->last, 'rst' => 5000, 'wc' => ['won' => ['steinitz' => 1], 'next' => 70]]);
	$at = $now()->last;
	$hero(['xp' => 20, 'last' => 6001, 'was' => $at, 'rst' => 5000, 'wc' => ['won' => ['steinitz' => 2, 'lasker' => 1], 'next' => 80]]);
	$hero(['xp' => 30, 'last' => 6002, 'was' => $at, 'rst' => 5000, 'wc' => ['won' => ['steinitz' => 1, 'tal' => 1], 'next' => 60]]);
	check($now()->wc == json_decode('{"won":{"steinitz":2,"tal":1,"lasker":1},"next":80}'), 'besiegte Weltmeister');
	// Zughilfe: Die spätere Messung zählt. Im Duell gilt die niedrigere Stufe, ohne Stand die unterste.
	$at = $now()->last;
	$hero(['xp' => 40, 'last' => 6010, 'was' => $at, 'rst' => 5000, 'zh' => ['lv' => 2, 'at' => 90]]);
	$hero(['xp' => 50, 'last' => 6011, 'was' => $at, 'rst' => 5000, 'zh' => ['lv' => 1, 'at' => 80]]);
	check($now()->zh->lv === 2, 'Zughilfe: spätere Messung');
	$duell = fn (string ...$h): int => \OCA\Schachtrainer\Service\Zughilfe::duell(...$h);
	check($duell('{"zh":{"lv":3}}', '{"zh":{"lv":1}}') === 1 && $duell('{"zh":{"lv":3}}', '{}') === 0 && $duell('{"zh":{"lv":9}}', '{"zh":{"lv":3}}') === 3 && $duell('{"zh":[]}', 'kaputt') === 0, 'Zughilfe im Duell');
	// 7 · Ungültiges ändert nichts.
	$keep = $store->v;
	foreach ([['put', [1]], ['put', ['xp' => 'x']], ['put', null], ['putState', ['k' => 'fremd', 'v' => new stdClass()]], ['putState', ['k' => 'lp', 'v' => 'x']], ['putState', ['k' => ['lp'], 'v' => new stdClass()]]] as [$what, $body]) {
		Input::$text = (string)json_encode($body);
		check($api->$what()->status === 400, 'Ungültiges wird abgelehnt');
	}
	check($store->v === $keep, 'Ungültiges ändert nichts');
	echo "Spielstand: zwei Geräte, Sichtbarkeit, neue Reise und Zurücksetzen in Ordnung\n";
}
