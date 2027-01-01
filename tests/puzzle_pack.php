<?php
declare(strict_types=1);

// Neues ohne App-Update, der ganze Weg: Rätselpaket packen, prüfen, laden und ergänzen, neue Geschichten melden.
namespace OCP { class IUserManager { public function get(string $u) { return $this; } public function isEnabled(): bool { return true; } }
    class IGroupManager { public function __construct(private bool $admin = true) {} public function isAdmin(string $u): bool { return $this->admin; } }
    class IURLGenerator {} }
namespace OCA\Schachtrainer\Service { class Tasks { public int $n = 0; public function clean(int $now): void { $this->n++; } public array $offen = []; public function mine(string $u, int $now): array { return $this->offen; } } class Talks { public int $n = 0; public array $da = []; public function clean(): void { $this->n++; } public function mine(string $u): array { return $this->da; } } class Live { public int $n = 0; public function clean(int $now): void { $this->n++; } } class BotLive { public int $n = 0; public function clean(int $now): void { $this->n++; } }
    class Cups { public int $n = 0; public int $ticks = 0; public array $da = []; public function clean(int $now): void { $this->n++; } public function tickAll(int $now): void { $this->ticks++; } public function mine(string $u, int $now): array { return $this->da; } } class Sheets { public int $n = 0; public array $da = []; public function clean(): void { $this->n++; } public function mine(string $u): array { return $this->da; } } class Rounds { public int $n = 0; public function clean(int $now): void { $this->n++; } } class Pairs { public int $n = 0; public array $da = []; public function clean(int $now): void { $this->n++; } public function mine(string $u): array { return $this->da; } } }
namespace OCP\DB\QueryBuilder { interface IQueryBuilder { public const PARAM_INT = 1; } }
namespace OCP {
    // Eine Tabelle st_puzzles, mehr braucht es nicht.
    class IDBConnection {
        public array $rows = []; public int $writes = 0; private array $save = [];
        public function beginTransaction(): void { $this->save = $this->rows; }
        public function commit(): void {}
        public function rollBack(): void { $this->rows = $this->save; }
        public function getQueryBuilder() {
            return new class($this) implements \OCP\DB\QueryBuilder\IQueryBuilder {
                private string $do = ''; private array $v = []; private bool $count = false;
                public function __construct(private IDBConnection $db) {}
                public function delete(string $t) { $this->do = 'delete'; return $this; }
                public function insert(string $t) { $this->do = 'insert'; return $this; }
                public function values(array $v) { $this->v = $v; return $this; }
                public function createNamedParameter($v, $type = null) { return $v; }
                public function select($what) { $this->count = $what === 'count'; return $this; }
                public function from(string $t) { return $this; }
                public function func() { return $this; }
                public function count(string $x) { return 'count'; }
                public function executeStatement(): void {
                    if ($this->do === 'delete') { $this->db->rows = []; return; }
                    if (isset($this->db->rows[$this->v['id']])) { throw new \RuntimeException('doppelte Kennung ' . $this->v['id']); }
                    $this->db->rows[$this->v['id']] = $this->v; $this->db->writes++;
                }
                public function executeQuery() { return $this; }
                public function fetchOne() { return count($this->db->rows); }
                public function fetchAll($mode = null): array { return array_map('strval', array_keys($this->db->rows)); }
            };
        }
    }
}
namespace OCP\Notification {
    class IManager {
        public array $sent = [];
        public function createNotification() {
            return new class { public array $d = []; public function __call(string $n, array $a) { $this->d[$n] = $a; return $this; } };
        }
        public function notify($n): void { $this->sent[] = $n->d; }
    }
}
namespace {
    use OCA\Schachtrainer\Service\Depot;
    use OCA\Schachtrainer\Service\PuzzlePack;
    use OCA\Schachtrainer\Service\Puzzles;
    use OCA\Schachtrainer\Service\Stories;
    use OCA\Schachtrainer\Service\StoryFormat;
    require __DIR__ . '/nextcloud-stubs.php';
    foreach (['Service/Depot', 'Service/SignedIndex', 'Service/StoryFormat', 'Service/Stories', 'Service/PuzzlePack', 'Service/Puzzles', 'Service/JourneyPlan', 'Service/Champions', 'Service/Rights', 'BackgroundJob/LoadNews', 'BackgroundJob/JourneyAlerts'] as $f) { require __DIR__ . "/../lib/$f.php"; }
    function check(bool $ok, string $what): void { if (!$ok) { throw new RuntimeException('Neues ohne Update: ' . $what); } }

    $tmp = sys_get_temp_dir() . '/st-news-' . getmypid();
    exec('python3 ' . escapeshellarg(__DIR__ . '/raetsel_test.py') . ' --muster ' . escapeshellarg($tmp) . ' 2>&1', $o, $code);
    check($code === 0, implode("\n", $o));
    mkdir("$tmp/data"); copy("$tmp/test.pem", "$tmp/data/geschichten.pem");
    $month = function (string $d) use ($tmp): array {
        $raw = (string)file_get_contents("$tmp/$d/verzeichnis.json"); $p = json_decode(json_decode($raw, true)['data'], true)['pack'];
        return [$raw, $p, (string)file_get_contents("$tmp/$d/" . basename($p['url']))];
    };
    $key = openssl_pkey_get_private((string)file_get_contents("$tmp/test.key"));
    $sign = function (array $d) use ($key): string {
        $data = json_encode($d); openssl_sign($data, $sig, $key, OPENSSL_ALGO_SHA512);
        return json_encode(['data' => $data, 'sig' => base64_encode($sig)]);
    };
    $app = new OCP\Files\IAppData(); $http = new OCP\Http\Client\IClientService(); $time = new OCP\AppFramework\Utility\ITimeFactory(); $time->now = time();
    $sys = new OCP\IConfig(); $cfg = new OCP\IAppConfig(); $log = new Psr\Log\LoggerInterface(); $db = new OCP\IDBConnection();
    $depot = new Depot($app, $http, new OCP\ITempManager());
    $pack = new PuzzlePack($depot, $http, $cfg, $sys, $time); $pack->root = $tmp;
    $stories = new Stories($depot, $http, $cfg, $sys, $time); $stories->root = $tmp;
    $puzzles = new Puzzles($db, $cfg, $pack);
    $job = new OCA\Schachtrainer\BackgroundJob\LoadNews($time, $stories, $pack, $puzzles, $tasks = new OCA\Schachtrainer\Service\Tasks(), $talks = new OCA\Schachtrainer\Service\Talks(), $live = new OCA\Schachtrainer\Service\Live(), $botLive = new OCA\Schachtrainer\Service\BotLive(), $cups = new OCA\Schachtrainer\Service\Cups(), $pairs = new OCA\Schachtrainer\Service\Pairs(), $rounds = new OCA\Schachtrainer\Service\Rounds(), $sheets = new OCA\Schachtrainer\Service\Sheets(), $log);
    $day = function (int $n = 1) use ($time): void { $time->now += $n * 86400; };

    $base = $puzzles->ensureLoaded(); check($base > 8000 && $pack->info() === null, 'Ohne Paket nur die Aufgaben der App');
    $w = $db->writes; $puzzles->ensureLoaded(); check($db->writes === $w, 'nichts doppelt schreiben');

    // Ohne Internet keine Anfrage, kein Fehler
    $sys->net = false; $job->go(); check(!$http->asked && $log->n === 0 && $tasks->n === 1 && $talks->n === 1 && $live->n === 1 && $botLive->n === 1 && $cups->n === 1 && $pairs->n === 1 && $rounds->n === 1, 'Server ohne Internet, aufgeräumt wird trotzdem'); $sys->net = true;
    // Falsch unterschrieben oder beschädigt: Alles bleibt, wie es war. Die Geschichten sind davon unabhängig.
    [$rawA, $a, $binA] = $month('a'); [$rawB, $b, $binB] = $month('b');
    $http->files[Stories::INDEX] = $sign(['serial' => 1, 'stories' => []]);
    $http->files[PuzzlePack::INDEX] = str_replace('2026-12', '2026-11', $rawA); $job->go(); check($pack->version() === '' && $log->n === 1, 'falsche Unterschrift'); $day();
    $http->files[PuzzlePack::INDEX] = $rawA; $http->files[$a['url']] = strrev($binA); $job->go(); check($pack->version() === '' && $puzzles->ensureLoaded() === $base, 'beschädigt'); $day();
    // Richtig unterschrieben, aber der Inhalt taugt nichts
    foreach (['Programm statt Zug' => ['Zaaaa', $db->rows[array_key_first($db->rows)]['fen'], '<script>', 1000, 'fork'], 'fremdes Thema' => ['Zaaaa', $db->rows[array_key_first($db->rows)]['fen'], 'e2e4 e7e5', 1000, 'boese'], 'Wertung als Text' => ['Zaaaa', $db->rows[array_key_first($db->rows)]['fen'], 'e2e4 e7e5', '1000', 'fork']] as $what => $row) {
        check(PuzzlePack::clean([$row]) === null, $what);
    }
    check(PuzzlePack::clean(json_decode($binA, true)) !== null && PuzzlePack::clean([]) === null && PuzzlePack::clean('x') === null, 'das echte Paket gilt');

    // Erster Monat: kommt von selbst, steht gleich in der Datenbank
    $http->files[$a['url']] = $binA; $job->go(); $first = $time->now;
    check($puzzles->ensureLoaded() === $base + 2000 && $pack->info() === ['stand' => '2026-12', 'count' => 2000, 'fresh' => 2000, 'at' => $first], 'erstes Paket');
    $n = count($http->asked); $day(); $job->go(); check(count($http->asked) === $n + 2 && $pack->info()['at'] === $first, 'täglich nur nachsehen');
    // Zweiter Monat: Alte Aufgaben bleiben, nur Neues wird geschrieben
    $old = $db->rows; $w = $db->writes; $http->files[PuzzlePack::INDEX] = $rawB; $http->files[$b['url']] = $binB; $day(); $job->go();
    check($db->writes === $w + 2000 && array_diff_key($old, $db->rows) === [] && $pack->info()['stand'] === '2027-01' && $pack->info()['at'] === $time->now, 'zweites Paket ergänzt');
    // Neue Aufgabendatei mit einem App-Update: Die Nachgeladenen sind danach wieder da
    $cfg->v['puzzles_ver'] = 'alt'; check($puzzles->ensureLoaded() === $base + 4000, 'nach einem App-Update');

    // Neue Geschichte: gemeldet, aber nicht geladen
    $entry = fn (string $sha, string $t) => ['id' => 'markt', 'title' => $t, 'date' => '05-01', 'needs' => StoryFormat::LEVEL, 'url' => Depot::SOURCE . 'geschichten/markt.bin', 'bytes' => 3, 'sha256' => $sha, 'index' => ['geschichte.json' => [0, 3, 'x']]];
    $http->files[Stories::INDEX] = $sign(['serial' => 2, 'stories' => [$entry(str_repeat('a', 64), 'Der Markt'), ['id' => 'morgen', 'title' => 'Zu neu', 'date' => '05-01', 'needs' => StoryFormat::LEVEL + 1]]]);
    $day(); $job->go(); $seen = $time->now;
    check($stories->news() === [['id' => 'markt', 'title' => 'Der Markt', 'date' => '05-01', 'ready' => false, 'at' => $seen]] && $stories->list('de') === [], 'gemeldet, nicht geladen');
    $day(31); check($stories->news() === [], 'nach 30 Tagen keine Neuigkeit mehr');

    // Glocke: nur wer Abenteuer-Hinweise eingeschaltet hat, einmal, nicht rückwirkend und nicht in der Ruhezeit
    $time->now = time(); $cfg->v['stories_seen'] = json_encode(['markt' => time() - 60, 'morgen' => time()]);
    $user = function (array $alerts, bool $admin = true, array $hero = [], array $sent = [], array $offen = [], array $da = [], array $turnier = [], array $ueben = [], array $blatt = []) use ($time, $stories, $db, $log): array {
        $aufgaben = new OCA\Schachtrainer\Service\Tasks(); $aufgaben->offen = $offen; $besprechen = new OCA\Schachtrainer\Service\Talks(); $besprechen->da = $da; $cups = new OCA\Schachtrainer\Service\Cups(); $cups->da = $turnier; $pairs = new OCA\Schachtrainer\Service\Pairs(); $pairs->da = $ueben; $sheets = new OCA\Schachtrainer\Service\Sheets(); $sheets->da = $blatt;
        $conf = new class extends OCP\IConfig {
            public array $u = [];
            public function getUsersForUserValue(string $a, string $k, string $v): array { return ['anna']; }
            public function getUserValue(string $u, string $a, string $k, string $d = ''): string { return $this->u[$k] ?? $d; }
            public function setUserValue(string $u, string $a, string $k, string $v): void { $this->u[$k] = $v; }
        };
        $hour = (int)gmdate('G');
        $conf->u['alerts'] = json_encode($alerts + ['types' => ['event'], 'zone' => 'UTC', 'from' => ($hour + 2) % 24, 'until' => ($hour + 3) % 24, 'since' => ['event' => time() - 3600], 'baseline' => ['event' => []]]);
        // Alle eingebauten Kalenderblätter gelten als erledigt, sonst käme je nach Tag eines dazwischen.
        $conf->u['hero'] = json_encode(array_replace_recursive(['done' => ['win2' => 1], 'nar' => array_fill_keys(['quak', 'pulli', 'putz', 'narr', 'kissen', 'kroete', 'panik', 'schlaf', 'welt', 'faul', 'pirat', 'drachen', 'angst', 'einhorn', 'socke', 'bett', 'neujahr', 'winter'], (time() + 400 * 86400) * 1000)], $hero));
        $conf->u['alert_sent'] = json_encode($sent);
        $m = new OCP\Notification\IManager(); $j = new OCA\Schachtrainer\BackgroundJob\JourneyAlerts($time, $conf, $db, $m, new OCP\IUserManager(), $log, $stories,
            new OCA\Schachtrainer\Service\Rights(new OCP\IGroupManager($admin), new OCP\IURLGenerator()), $aufgaben, $besprechen, $cups, $pairs, $sheets);
        $j->go(); $j->go(); check($cups->ticks === 2, 'Fristen der Turniere bei jedem Lauf'); return $m->sent;
    };
    $sent = $user([]); check(count($sent) === 1 && $sent[0]['setSubject'][0] === 'story' && $sent[0]['setSubject'][1]['title'] === 'Der Markt' && $sent[0]['setSubject'][1]['ready'] === false, 'eine Meldung, nicht zwei');
    check($user([], false) === [], 'was noch zu laden ist, erfährt nur die Verwaltung');
    check($user(['since' => ['event' => time()]]) === [], 'nicht rückwirkend');
    check($user(['types' => ['rival'], 'since' => ['rival' => 1], 'baseline' => ['rival' => []]]) === [], 'nur mit Häkchen bei neuen Abenteuern');
    // Eine Meldung am Tag: Alle offenen Herausforderungen stehen zusammen darin, vor dem neuen Trainer. Ohne Häkchen keine.
    $duel = ['done' => ['heim1' => 1], 'exam' => ['theo' => 'ok', 'erna' => 'ok'], 'riv' => ['ben' => ['lv' => 0, 'next' => 123], 'schatten' => ['lv' => 0, 'next' => 124]]];
    $both = ['types' => ['rival', 'coach'], 'since' => ['rival' => 1, 'coach' => 1], 'baseline' => []];
    $got = $user($both, true, $duel);
    check(count($got) === 1 && $got[0]['setSubject'][0] === 'duels' && $got[0]['setSubject'][1]['who'] === ['ben', 'schatten', 'steinitz'], 'Herausforderungen gebündelt: ' . json_encode($got));
    $got = $user($both, true, ['riv' => []] + $duel);
    check(count($got) === 1 && $got[0]['setSubject'][0] === 'champion' && $got[0]['setSubject'][1]['id'] === 'steinitz', 'Ein Einzelner bekommt seinen eigenen Satz');
    // Am nächsten Tag ist der Trainer dran, die Herausforderungen kommen nicht noch einmal.
    $sent = ['daily-' . gmdate('Y-m-d', time() - 86400) => 1, 'rival-ben-123' => 0, 'rival-schatten-124' => 0, 'champion-steinitz-0' => 0];
    $got = $user($both, true, $duel, $sent);
    check(count($got) === 1 && $got[0]['setSubject'][0] === 'coach', 'Nichts doppelt, der Trainer kommt am nächsten Tag');
    check($user($both, true, $duel, ['daily-' . gmdate('Y-m-d') => time() + 9999]) === [], 'Höchstens eine Meldung am Tag');
    check($user(['types' => ['goal'], 'since' => ['goal' => 1], 'baseline' => []], true, $duel) === [], 'Herausforderungen nur mit Häkchen');
    // Eine Aufgabe vom Dozenten teilt sich die eine Meldung des Tages, geht aber vor. Ohne Häkchen oder von früher: keine.
    $jana = ['id' => 5, 'due' => gmdate('Y-m-d', time() + 86400), 'created' => time() - 60, 'from' => ['uid' => 'jana', 'name' => 'Jana', 'group' => 'AG']];
    $mit = ['types' => ['task', 'rival'], 'since' => ['task' => time() - 3600, 'rival' => 1], 'baseline' => []];
    $got = $user($mit, true, $duel, [], [$jana, ['id' => 6] + $jana]);
    check(count($got) === 1 && $got[0]['setSubject'][0] === 'task' && $got[0]['setSubject'][1]['id'] === 'jana', 'Aufgabe vor Herausforderung, zusammen eine: ' . json_encode($got));
    check($user($mit, true, $duel, ['daily-' . gmdate('Y-m-d') => time() + 9999], [$jana]) === [], 'Auch mit Aufgabe höchstens eine Meldung am Tag');
    check($user(['types' => ['task'], 'since' => ['task' => time()], 'baseline' => []], true, [], [], [$jana]) === [], 'Aufgabe von vor dem Einschalten');
    check($user(['types' => ['goal'], 'since' => ['goal' => 1], 'baseline' => []], true, [], [], [$jana]) === [], 'Aufgabe nur mit Häkchen');
    // Eine neue Anmerkung zur eigenen Partie hängt am selben Häkchen. Gelesenes und Altes meldet sich nicht.
    $sagt = ['id' => 3, 'new' => true, 'noted' => time() - 60, 'from' => ['uid' => 'jana', 'name' => 'Jana']];
    $got = $user($mit, true, $duel, [], [], [$sagt, ['id' => 4] + $sagt]); check(count($got) === 1 && $got[0]['setSubject'][0] === 'talk' && $got[0]['setSubject'][1]['id'] === 'jana', 'Anmerkung vor Herausforderung, zusammen eine: ' . json_encode($got));
    foreach ([['new' => false] + $sagt, ['noted' => time() - 7200] + $sagt] as $x) { check($user(['types' => ['task'], 'since' => ['task' => time() - 3600], 'baseline' => []], true, [], [], [], [$x]) === [], 'keine neue Anmerkung'); }
    // Eine neue Analyse vom Dozenten: einmal, am selben Häkchen. Gelesenes und Altes meldet sich nicht.
    $blatt = ['id' => 9, 'new' => true, 'given' => time() - 60, 'from' => ['uid' => 'jana', 'name' => 'Jana']];
    $lies = fn (array $x, string $typ = 'task'): array => array_map(fn ($n) => [$n['setSubject'][0], $n['setSubject'][1]['id']], $user(['types' => [$typ], 'since' => [$typ => time() - 3600], 'baseline' => []], true, [], [], [], [], [], [], [$x]));
    check($lies($blatt) === [['sheet', 'jana']], 'neue Analyse'); foreach ([['new' => false], ['given' => time() - 7200]] as $x) { check($lies($x + $blatt) === [], 'keine neue Analyse: ' . json_encode($x)); } check($lies($blatt, 'goal') === [], 'Analyse nur mit Häkchen');
    // Einladung zum Turnier und eine neue Runde, in der man anfängt. Hat die Partie begonnen, meldet sich der Zug des Gegners von selbst.
    $einladung = ['id' => 8, 'since' => time() - 60, 'state' => 'ask', 'by' => ['uid' => 'jana', 'name' => 'Jana'], 'round' => 0, 'due' => '', 'match' => null, 'begins' => '', 'at' => 0];
    $runde = ['state' => 'in', 'round' => 2, 'due' => gmdate('Y-m-d', time() + 86400), 'match' => ['myTurn' => true, 'uci' => [], 'opp' => 'emil']] + $einladung;
    $got = $user($mit, true, $duel, [], [], [], [$einladung, $runde]); check(count($got) === 1 && in_array([$got[0]['setSubject'][0], $got[0]['setSubject'][1]['id']], [['cup', 'jana'], ['round', 'emil']], true), 'Turnier, zusammen eine Meldung: ' . json_encode($got));
    $nur = fn (array $c): array => array_column(array_column($user(['types' => ['task'], 'since' => ['task' => time() - 3600], 'baseline' => []], true, [], [], [], [], [$c]), 'setSubject'), 0);
    check($nur($einladung) === ['cup'] && $nur($runde) === ['round'], 'Einladung und Runde');
    // Einladung zum gemeinsamen Üben: nur wer eingeladen ist, einmal, zusammen mit dem Übrigen eine Meldung
    $paar = ['id' => 4, 'since' => time() - 60, 'status' => 'ask', 'own' => false, 'with' => ['uid' => 'mila', 'name' => 'Mila']];
    $zwei = fn (array $p): array => array_map(fn ($n) => [$n['setSubject'][0], $n['setSubject'][1]['id']], $user(['types' => ['task'], 'since' => ['task' => time() - 3600], 'baseline' => []], true, [], [], [], [], [], [$p]));
    check($zwei($paar) === [['pair', 'mila']], 'Einladung zum Üben'); foreach ([['own' => true], ['status' => 'on'], ['since' => time() - 7200]] as $x) { check($zwei($x + $paar) === [], 'keine Meldung: ' . json_encode($x)); }
    foreach ([['since' => time() - 7200] + $einladung, ['state' => 'in'] + $einladung, ['since' => time() - 7200] + $runde, ['match' => ['uci' => ['e2e4', 'e7e5']] + $runde['match']] + $runde, ['match' => ['myTurn' => false] + $runde['match']] + $runde] as $x) { check($nur($x) === [], 'keine Turniermeldung: ' . json_encode($x)); }
    check($user(['types' => ['goal'], 'since' => ['goal' => 1], 'baseline' => []], true, [], [], [], [], [$einladung]) === [], 'Turnier nur mit Häkchen');
    $h = (int)gmdate('G'); check($user(['from' => $h, 'until' => ($h + 1) % 24]) === [], 'Ruhezeit');

    exec('rm -rf ' . escapeshellarg($tmp));
    echo "Neues ohne Update: Rätsel packen, prüfen, laden und ergänzen, Geschichten melden in Ordnung\n";
}
