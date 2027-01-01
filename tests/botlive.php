<?php
declare(strict_types=1);

// Partie gegen einen Bot live zeigen: Wer darf teilen, wer darf zusehen, was sehen Zuschauer, und wann ist Schluss. Echte Abfragen gegen eine Datenbank im Speicher.
namespace OCP {
	interface IGroupManager {} interface IUserManager {} interface IConfig {}
}
namespace {
	require __DIR__ . '/db-stubs.php';
	foreach (['Tasks', 'Reach', 'Broadcast', 'BotLive'] as $f) { require __DIR__ . "/../lib/Service/$f.php"; }
	use OCA\Schachtrainer\Service\BotLive;
	function check(bool $ok, string $what): void { if (!$ok) { throw new RuntimeException('Live gegen Bots: ' . $what); } }
	class Mensch { public function __construct(private string $uid, private bool $on) {} public function getUID(): string { return $this->uid; } public function getDisplayName(): string { return ucfirst($this->uid); } public function isEnabled(): bool { return $this->on; } }
	class Leute implements OCP\IUserManager { public array $da = ['rene' => true, 'mia' => true, 'tom' => true, 'aus' => false]; public function get(string $u) { return isset($this->da[$u]) ? new Mensch($u, $this->da[$u]) : null; } }
	class Gruppen implements OCP\IGroupManager { public array $von = ['rene' => ['klub'], 'mia' => ['klub'], 'tom' => ['andere']]; public function getUserGroupIds($u): array { return $this->von[$u->getUID()] ?? []; } }
	class Regeln implements OCP\IConfig { public array $v = []; public function getAppValue(string $a, string $k, string $d = ''): string { return $this->v[$k] ?? $d; } }
	$db = new OCP\IDBConnection();
	$db->pdo->exec('CREATE TABLE st_bot_live (id INTEGER PRIMARY KEY AUTOINCREMENT, owner_uid TEXT UNIQUE, token TEXT, scope TEXT, target TEXT, bot TEXT, side TEXT, fen TEXT, moves TEXT, result TEXT, updated INTEGER)');
	$live = new BotLive($db, $leute = new Leute(), $gruppen = new Gruppen(), $regeln = new Regeln());
	$zahl = fn (): int => (int)$db->pdo->query('SELECT COUNT(*) FROM st_bot_live')->fetchColumn();
	$los = fn (string $scope, string $target = '', string $moves = 'e2e4 e7e5', string $bot = 'Lotte', string $side = 'w', string $fen = '') => $live->start('rene', $bot, $side, $fen, $moves, $scope, $target, 1000);
	$sieht = fn (?array $l, string $wer, int $now = 1000): bool => $live->show($l['id'], $l['token'], $wer, $now) !== null;

	// Nur gültige Angaben
	foreach ([['alle'], ['public', '', 'e2e4; e7e5'], ['public', '', 'e2e9'], ['public', '', "e2e4\n"], ['public', '', implode(' ', array_fill(0, 1001, 'e2e4'))], ['public', '', '', ' '], ['public', '', '', str_repeat('x', 81)], ['public', '', '', 'Lotte', 'x'], ['public', '', '', 'Lotte', 'w', '<b>']] as $i => $falsch) {
		check($los(...$falsch) === null && $zahl() === 0, 'ungültig ' . $i);
	}
	check($live->start('', 'Lotte', 'w', '', '', 'public', '', 1000) === null, 'ohne Konto');

	// Genau diese Felder, nichts sonst
	$a = $los('public');
	check(array_keys($a) === ['id', 'token', 'scope', 'target'] && strlen($a['token']) === 64, 'Antwort');
	check($live->show($a['id'], $a['token'], '', 1000) === ['white' => 'Rene', 'black' => 'Lotte', 'start' => '', 'moves' => ['e2e4', 'e7e5'], 'result' => '*', 'delay' => false], 'Zuschauer sehen');
	check($live->show($a['id'], str_repeat('0', 64), 'mia', 1000) === null && $live->show($a['id'], '', 'mia', 1000) === null && $live->show($a['id'] + 1, $a['token'], 'mia', 1000) === null, 'ohne Ticket nichts');

	// Weiterziehen, zurücknehmen, Ende. Fremde ändern nichts.
	check($live->update('rene', $a['id'], 'e2e4 e7e5 g1f3', '*', 1100) && count($live->show($a['id'], $a['token'], '', 1100)['moves']) === 3, 'weiter');
	check($live->update('rene', $a['id'], '', '*', 1100) && $live->show($a['id'], $a['token'], '', 1100)['moves'] === [], 'zurück bis zum Anfang');
	check(!$live->update('mia', $a['id'], 'd2d4', '*', 1100) && !$live->update('rene', $a['id'], 'quatsch', '*', 1100) && !$live->update('rene', $a['id'], 'd2d4', 'gewonnen', 1100), 'weder fremd noch falsch');
	check($live->update('rene', $a['id'], 'f2f3 e7e5 g2g4 d8h4', '0-1', 1200) && $live->show($a['id'], $a['token'], '', 1200)['result'] === '0-1', 'Ergebnis');
	check($sieht($a, '', 1200 + 86399) && !$sieht($a, '', 1200 + 86400), 'nach einem Tag ist Schluss');
	$live->end('mia', $a['id']); check($zahl() === 1, 'fremd beenden geht nicht');
	$live->end('rene', $a['id']); check($zahl() === 0 && !$sieht($a, '') && !$live->update('rene', $a['id'], '', '*', 1200), 'beendet');

	// Eine neue Freigabe beendet die alte
	$a = $los('public'); $b = $los('cloud', 'egal', '', "  Der\nSpringer ", 'b', 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKB1R w KQkq - 0 1');
	check($zahl() === 1 && !$sieht($a, 'mia') && $b['target'] === '', 'nur eine je Konto');
	$s = $live->show($b['id'], $b['token'], 'mia', 1000); check($s['white'] === 'Der Springer' && $s['black'] === 'Rene' && str_contains($s['start'], 'KB1R') && !$sieht($b, ''), 'Farbe, Vorgabe, nur angemeldet');

	// Eine Person, eine Gruppe
	$p = $los('user', 'mia'); check($sieht($p, 'mia') && !$sieht($p, 'tom') && !$sieht($p, ''), 'eine Person');
	check($los('user', 'niemand') === null && $los('user', 'aus') === null && $los('user') === null && $sieht($p, 'mia'), 'unbekannt oder gesperrt, die laufende Freigabe bleibt');
	$g = $los('group', 'klub'); check($sieht($g, 'mia') && !$sieht($g, 'tom') && !$sieht($g, ''), 'eine Gruppe');
	check($los('group', 'andere') === null, 'nur die eigene Gruppe');
	$gruppen->von['mia'] = []; check(!$sieht($g, 'mia'), 'nicht mehr in der Gruppe'); $gruppen->von['mia'] = ['klub'];

	// Die Freigaberegeln der Nextcloud gelten, auch wenn sie sich später ändern
	$o = $los('public'); check($sieht($o, ''), 'mit Link');
	foreach (['shareapi_enabled' => 'no', 'shareapi_allow_links' => 'no', 'shareapi_enforce_links_password' => 'yes', 'shareapi_only_share_with_group_members' => 'yes'] as $k => $v) {
		$regeln->v = [$k => $v]; check(!$sieht($o, '') && $los('public') === null, $k);
	}
	check($los('cloud') === null && $los('user', 'tom') === null && $los('user', 'mia') !== null, 'nur gemeinsame Gruppen');
	$regeln->v = ['shareapi_allow_group_sharing' => 'no']; check($los('group', 'klub') === null, 'keine Gruppen');
	$regeln->v = []; unset($leute->da['rene']); check(!$sieht($los('public') ?? ['id' => 1, 'token' => str_repeat('0', 64)], ''), 'Konto weg');

	// Aufräumen
	$live->clean(1000 + 86400); check($zahl() === 1, 'bleibt'); $live->clean(1001 + 86400); check($zahl() === 0, 'aufgeräumt');

	// Freundespartien fragen dieselbe Regel, dort muss sie für beide stimmen
	$leute->da['rene'] = true; $frei = fn (string $s, string $z, array $u) => OCA\Schachtrainer\Service\Reach::watch($leute, $gruppen, $regeln, $s, $z, $u);
	check($frei('group', 'klub', ['rene', 'mia']) && !$frei('group', 'klub', ['rene', 'tom']) && !$frei('public', '', ['rene', '*']), 'beide Spieler');
	$regeln->v = ['shareapi_only_share_with_group_members' => 'yes']; check($frei('user', 'mia', ['rene', 'mia']) && !$frei('user', 'mia', ['rene', 'tom']), 'eine Person, beide Spieler');
	echo "Live gegen Bots: teilen, zusehen, beenden und aufräumen nur für die, die es dürfen\n";
}
