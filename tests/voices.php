<?php
declare(strict_types=1);

// Stimmen ohne Nextcloud-Installation: laden, prüfen, ersetzen, in Teilen ausliefern, alte Texte nicht anbieten.
namespace OCP\Files {
    class NotFoundException extends \Exception {}
    class IAppData {
        public array $dirs = [];
        public function getFolder(string $n) { return $this->dirs[$n] ?? throw new NotFoundException(); }
        public function newFolder(string $n) { return $this->dirs[$n] = new SimpleFS\ISimpleFolder(); }
    }
}
namespace OCP\Files\SimpleFS {
    class ISimpleFile {
        public function __construct(public ISimpleFolder $dir, public string $name, public string $data) {}
        public function getName(): string { return $this->name; }
        public function getSize(): int { return strlen($this->data); }
        public function getContent(): string { return $this->data; }
        public function putContent($d): void { $this->data = is_resource($d) ? stream_get_contents($d) : $d; }
        public function delete(): void { unset($this->dir->files[$this->name]); }
        public function read() { $f = fopen('php://memory', 'w+b'); fwrite($f, $this->data); rewind($f); return $f; }
    }
    class ISimpleFolder {
        public array $files = [];
        public function fileExists(string $n): bool { return isset($this->files[$n]); }
        public function getFile(string $n) { return $this->files[$n] ?? throw new \OCP\Files\NotFoundException(); }
        public function newFile(string $n, $d) { $this->files[$n] = new ISimpleFile($this, $n, ''); $this->files[$n]->putContent($d); return $this->files[$n]; }
        public function getDirectoryListing(): array { return array_values($this->files); }
    }
}
namespace OCP\Http\Client {
    class IClientService {
        public array $files = [];
        public array $asked = [];
        public function newClient() { return $this; }
        public function get(string $url, array $o): void { $this->asked[] = $url; file_put_contents($o['sink'], $this->files[$url] ?? ''); }
    }
}
namespace OCP\AppFramework\Utility { class ITimeFactory { public int $now = 1000; public function getTime(): int { return $this->now; } } }
namespace OCP\BackgroundJob {
    abstract class TimedJob {
        public function __construct(protected \OCP\AppFramework\Utility\ITimeFactory $time) {}
        protected function setInterval(int $s): void {}
        protected function setAllowParallelRuns(bool $b): void {}
        abstract protected function run($argument);
        public function go(): void { $this->run(null); }
    }
}
namespace OCP {
    class IConfig { public bool $net = true; public function getSystemValueBool(string $k, bool $d = false): bool { return $this->net; } }
    class IAppConfig {
        public array $v = [];
        public function getValueInt(string $a, string $k, int $d = 0): int { return $this->v[$k] ?? $d; }
        public function setValueInt(string $a, string $k, int $n): bool { $this->v[$k] = $n; return true; }
        public function deleteKey(string $a, string $k): void { unset($this->v[$k]); }
    }
    class ITempManager { public function getTemporaryFile(string $x) { return tempnam(sys_get_temp_dir(), 'st'); } }
    class IRequest { public string $range = ''; public function getHeader(string $n): string { return $n === 'Range' ? $this->range : ''; } }
}
namespace Psr\Log { class LoggerInterface { public int $n = 0; public function warning(string $m, array $c = []): void { $this->n++; } } }
namespace OCP\AppFramework { class Controller { public function __construct(string $app, protected \OCP\IRequest $request) {} } }
namespace OCP\AppFramework\Http {
    class DataDisplayResponse {
        public int $cache = 0;
        public function __construct(public string $data = '', public int $status = 200, public array $headers = []) {}
        public function cacheFor(int $s, bool $public = false, bool $immutable = false): void { $this->cache = $s; }
    }
    class JSONResponse { public function __construct(public array $data = [], public int $status = 200) {} }
}
namespace OCA\Schachtrainer\AppInfo { class Application { public const APP_ID = 'schachtrainer'; } }
namespace {
    use OCA\Schachtrainer\Service\Voices;
    use OCA\Schachtrainer\Service\VoiceOrder;
    foreach (['Service/Voices', 'Service/VoiceOrder', 'Controller/VoiceController', 'BackgroundJob/LoadVoices'] as $f) { require __DIR__ . "/../lib/$f.php"; }
    function check(bool $ok, string $what): void { if (!$ok) { throw new RuntimeException('Stimmen: ' . $what); } }
    /** Ein Teil: [Inhalt der Datei, Verzeichnis] */
    function part(string $name, array $sounds, string $v): array {
        $bin = ''; $index = [];
        foreach ($sounds as $id => [$data, $sum]) { $index[$id] = [strlen($bin), strlen($data), $sum]; $bin .= $data; }
        return [$bin, ['url' => Voices::SOURCE . "v$v/stimmen-$name.bin", 'bytes' => strlen($bin), 'sha256' => hash('sha256', $bin), 'index' => $index]];
    }
    $root = sys_get_temp_dir() . '/st-voices-' . getmypid();
    mkdir("$root/data", 0700, true);
    $app = new OCP\Files\IAppData(); $http = new OCP\Http\Client\IClientService();
    $v = new Voices($app, $http, new OCP\ITempManager()); $v->root = $root;
    $release = function (array $brett, array $geschichten, string $ver) use ($root, $http): array {
        [$b, $bd] = part('brett', $brett, $ver); [$g, $gd] = part('geschichten', $geschichten, $ver);
        file_put_contents("$root/data/stimmen.json", json_encode(['brett' => $bd, 'geschichten' => $gd]));
        $http->files = [$bd['url'] => $b, $gd['url'] => $g];
        return [$bd, $gd];
    };
    $state = fn () => [$v->status('brett')['state'], $v->status('geschichten')['state']];
    $files = fn () => count($app->dirs['voices']->files ?? []);

    check($state() === ['none', 'none'] && $v->list() === [] && $v->load('brett')['state'] === 'none' && !$http->asked, 'ohne Verzeichnis nichts laden');
    [$bd, $gd] = $release(['ben-k1234abcd' => ['0123456789', 'b1'], 'erna-pr1' => ['PP', 'e1']], ['dorf1-1' => ['AAAAA', 'a1']], '2.0.0');
    check($state() === ['missing', 'missing'] && $v->list() === [] && $v->sound('dorf1-1') === null, 'vor dem Laden');

    // Abgebrochen oder verändert: nichts bleibt zurück
    $good = $http->files[$bd['url']];
    foreach ([substr($good, 0, 9), strrev($good)] as $broken) {
        $http->files[$bd['url']] = $broken;
        try { $v->load('brett'); $ok = false; } catch (RuntimeException $e) { $ok = true; }
        check($ok && $state() === ['missing', 'missing'] && $files() === 0, 'beschädigte Datei wird verworfen');
    }
    $http->files[$bd['url']] = $good; $http->asked = [];

    // Von selbst kommt nur das Brett, und nur mit Internet
    $time = new OCP\AppFramework\Utility\ITimeFactory(); $sys = new OCP\IConfig(); $cfg = new OCP\IAppConfig(); $log = new Psr\Log\LoggerInterface(); $req = new OCP\IRequest();
    $order = new VoiceOrder($v, $cfg, $sys, $time); $job = new OCA\Schachtrainer\BackgroundJob\LoadVoices($time, $order, $log);
    $c = new OCA\Schachtrainer\Controller\VoiceController($req, $v, $order, $log);
    $sys->net = false; $job->go(); check(!$http->asked && $c->stories()->data['state'] === 'offline', 'Server ohne Internet'); $sys->net = true;
    $job->go(); $job->go();
    check($http->asked === [$bd['url']] && $state() === ['ready', 'missing'] && $v->list() === ['ben-k1234abcd' => 'b1', 'erna-pr1' => 'e1'] && $v->sound('erna-pr1') === 'PP', 'Brett von selbst, einmal');
    check($c->stories()->data === ['state' => 'missing', 'mb' => 0] && $v->sound('dorf1-1') === null, 'Geschichten warten auf den Wunsch');

    // Geschichten auf Wunsch: unterwegs, Fehler, neuer Versuch, da
    check($c->askStories()->data['state'] === 'loading' && count($http->asked) === 1, 'angefordert, geladen wird im Hintergrund');
    $good = $http->files[$gd['url']]; $http->files[$gd['url']] = 'Fehlerseite'; $job->go(); $job->go();
    check(count($http->asked) === 2 && $c->stories()->data['state'] === 'failed' && $log->n === 1, 'nach einem Fehler nicht gleich wieder');
    $http->files[$gd['url']] = $good;
    check($c->askStories()->data['state'] === 'loading', 'neuer Versuch beendet die Pause'); $job->go();
    check($c->stories()->data['state'] === 'ready' && $v->sound('dorf1-1') === 'AAAAA' && $v->sound('ben-k1234abcd') === '0123456789' && count($v->list()) === 3, 'beide Teile nebeneinander');

    // Ausliefern: ganz, in Teilen wie auf dem iPhone, unerfüllbar, unbekannt
    $r = $c->play('ben-k1234abcd');
    check($r->status === 200 && $r->data === '0123456789' && $r->headers['Content-Type'] === 'audio/mpeg' && $r->headers['Accept-Ranges'] === 'bytes' && $r->cache > 0, 'ganz');
    foreach ([['bytes=0-1', '01', 'bytes 0-1/10'], ['bytes=4-', '456789', 'bytes 4-9/10'], ['bytes=-3', '789', 'bytes 7-9/10'], ['bytes=8-99', '89', 'bytes 8-9/10']] as [$h, $data, $cr]) {
        $req->range = $h; $r = $c->play('ben-k1234abcd');
        check($r->status === 206 && $r->data === $data && $r->headers['Content-Range'] === $cr, $h);
    }
    $req->range = 'bytes=10-'; $r = $c->play('ben-k1234abcd');
    check($r->status === 416 && $r->headers['Content-Range'] === 'bytes */10', 'hinter dem Ende');
    $req->range = ''; check($c->play('fehlt')->status === 404, 'unbekannt');

    // Update: Geändertes schweigt, bis die neue Datei da ist. Einmal gewünschte Geschichten kommen dann von selbst mit.
    [$bd, $gd] = $release(['ben-k1234abcd' => ['0123456789', 'b1'], 'erna-pr1' => ['QQ', 'e2']], ['dorf1-1' => ['CCC', 'a2'], 'nz1-1' => ['N', 'n1']], '2.1.0');
    check($state() === ['old', 'old'] && $v->list() === ['ben-k1234abcd' => 'b1'] && $c->stories()->data['state'] === 'old', 'veralteter Text');
    $keep = $http->files; $http->files = array_map(fn () => 'x', $keep); $time->now += 10; $n = count($http->asked); $job->go(); $job->go();
    check(count($http->asked) === $n + 2 && $v->sound('ben-k1234abcd') === '0123456789', 'Fehler lässt das Alte stehen');
    $http->files = $keep; $time->now += 6 * 3600; $job->go();
    check($state() === ['ready', 'ready'] && $v->sound('dorf1-1') === 'CCC' && $v->sound('erna-pr1') === 'QQ' && $files() === 4, 'ersetzt, alte Dateien weg');

    // Verwaltung: beide Teile sofort, auch ohne vorherigen Wunsch
    $app->dirs = []; $cfg->v = []; $j = $c->load()->data;
    check([$j['board']['state'], $j['stories']['state'], $j['board']['count'], $j['stories']['count']] === ['ready', 'ready', 2, 2] && !isset($j['error']), 'Verwaltung lädt alles');
    $app->dirs = []; $http->files = []; check(str_contains($c->load()->data['error'], 'unvollständig'), 'Fehler wird genannt');

    // Nur vom eigenen Release, nur stimmige Verzeichnisse
    foreach ([['url' => 'https://example.org/x.bin'], ['sha256' => 'x'], ['bytes' => 2], ['index' => ['../x' => [0, 1, 'a']]], ['index' => []]] as $bad) {
        check(Voices::valid($bad + $bd) === null, 'ungültig: ' . key($bad));
    }
    // Aus dem Quellcode installiert: Dateien gewinnen, geladen wird nichts
    mkdir("$root/audio/de", 0700, true); file_put_contents("$root/audio/de/aufnahmen.json", '{"dorf1-1":"z"}'); $n = count($http->asked); $cfg->v = []; $job->go(); $c->askStories();
    check($state() === ['bundled', 'bundled'] && $v->list() === ['dorf1-1' => 'z'] && count($http->asked) === $n && $cfg->v === [] && $c->stories()->data['state'] === 'bundled', 'mitgeliefert');
    foreach (["$root/audio/de/aufnahmen.json", "$root/data/stimmen.json"] as $f) { unlink($f); }
    foreach (["$root/audio/de", "$root/audio", "$root/data", $root] as $f) { rmdir($f); }
    echo "Stimmen: Brett von selbst, Geschichten auf Wunsch, Prüfen, Ersetzen und Ausliefern in Ordnung\n";
}
