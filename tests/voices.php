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
        public string $answer = '';
        public array $asked = [];
        public function newClient() { return $this; }
        public function get(string $url, array $o): void { $this->asked[] = $url; file_put_contents($o['sink'], $this->answer); }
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
    require __DIR__ . '/../lib/Service/Voices.php';
    require __DIR__ . '/../lib/Controller/VoiceController.php';
    require __DIR__ . '/../lib/BackgroundJob/LoadVoices.php';
    function check(bool $ok, string $what): void { if (!$ok) { throw new RuntimeException('Stimmen: ' . $what); } }
    function pack_(array $sounds, string $v): array {
        $bin = ''; $index = [];
        foreach ($sounds as $id => [$data, $sum]) { $index[$id] = [strlen($bin), strlen($data), $sum]; $bin .= $data; }
        return [$bin, ['url' => Voices::SOURCE . "v$v/stimmen-de.bin", 'bytes' => strlen($bin), 'sha256' => hash('sha256', $bin), 'index' => $index]];
    }
    $root = sys_get_temp_dir() . '/st-voices-' . getmypid();
    mkdir("$root/data", 0700, true);
    $app = new OCP\Files\IAppData(); $http = new OCP\Http\Client\IClientService();
    $v = new Voices($app, $http, new OCP\ITempManager()); $v->root = $root;
    $want = function (array $d) use ($root): void { file_put_contents("$root/data/stimmen.json", json_encode($d)); };

    check($v->status()['state'] === 'none' && $v->list() === [] && $v->load()['state'] === 'none' && !$http->asked, 'ohne Verzeichnis nichts laden');
    [$bin1, $d1] = pack_(['dorf1-1' => ['AAAAA', 'a1'], 'ben-k1234abcd' => ['0123456789', 'b1']], '2.0.0');
    $want($d1);
    check($v->status()['state'] === 'missing' && $v->list() === [] && $v->sound('dorf1-1') === null, 'vor dem Laden');

    // Abgebrochen oder verändert: nichts bleibt zurück
    foreach ([substr($bin1, 0, 9), strrev($bin1)] as $broken) {
        $http->answer = $broken;
        try { $v->load(); $ok = false; } catch (RuntimeException $e) { $ok = true; }
        check($ok && $v->status()['state'] === 'missing' && !($app->dirs['voices']->files ?? []), 'beschädigte Datei wird verworfen');
    }
    $http->answer = $bin1; $http->asked = [];
    check($v->load()['state'] === 'ready' && $http->asked === [$d1['url']], 'einmal laden');
    check($v->load()['state'] === 'ready' && count($http->asked) === 1, 'nicht noch einmal laden');
    check($v->list() === ['dorf1-1' => 'a1', 'ben-k1234abcd' => 'b1'] && $v->sound('ben-k1234abcd') === '0123456789' && $v->sound('dorf1-1') === 'AAAAA' && $v->sound('fehlt') === null, 'richtige Stelle');

    // Ausliefern: ganz, in Teilen wie auf dem iPhone, unerfüllbar, unbekannt
    $req = new OCP\IRequest(); $log = new Psr\Log\LoggerInterface(); $c = new OCA\Schachtrainer\Controller\VoiceController($req, $v, $log);
    $r = $c->play('ben-k1234abcd');
    check($r->status === 200 && $r->data === '0123456789' && $r->headers['Content-Type'] === 'audio/mpeg' && $r->headers['Accept-Ranges'] === 'bytes' && $r->cache > 0, 'ganz');
    foreach ([['bytes=0-1', '01', 'bytes 0-1/10'], ['bytes=4-', '456789', 'bytes 4-9/10'], ['bytes=-3', '789', 'bytes 7-9/10'], ['bytes=8-99', '89', 'bytes 8-9/10']] as [$h, $data, $cr]) {
        $req->range = $h; $r = $c->play('ben-k1234abcd');
        check($r->status === 206 && $r->data === $data && $r->headers['Content-Range'] === $cr, $h);
    }
    $req->range = 'bytes=10-'; $r = $c->play('ben-k1234abcd');
    check($r->status === 416 && $r->headers['Content-Range'] === 'bytes */10', 'hinter dem Ende');
    $req->range = ''; check($c->play('fehlt')->status === 404, 'unbekannt');

    // Neue Version: ein geänderter Satz wird nicht mehr angeboten, der Rest spricht weiter. Nach dem Laden ist nur die neue Datei da.
    [$bin2, $d2] = pack_(['dorf1-1' => ['CCC', 'a2'], 'ben-k1234abcd' => ['0123456789', 'b1'], 'neu-1' => ['N', 'n1']], '2.1.0');
    $want($d2);
    check($v->status()['state'] === 'old' && $v->list() === ['ben-k1234abcd' => 'b1'], 'veralteter Text');
    $http->answer = 'Fehlerseite'; $j = $c->load()->data;
    check(str_contains($j['error'], 'unvollständig') && $j['state'] === 'old' && $log->n === 1 && $v->sound('ben-k1234abcd') === '0123456789', 'Fehler lässt das Alte stehen');
    $http->answer = $bin2; $j = $c->load()->data;
    check($j['state'] === 'ready' && $j['count'] === 3 && $v->sound('dorf1-1') === 'CCC' && count($app->dirs['voices']->files) === 2, 'ersetzt');

    // Von selbst: ohne Internet kein Versuch, nach einem Fehler sechs Stunden Ruhe, danach geladen und dann Stille
    [$bin3, $d3] = pack_(['dorf1-1' => ['DDDD', 'a3']], '2.2.0'); $want($d3);
    $time = new OCP\AppFramework\Utility\ITimeFactory(); $sys = new OCP\IConfig(); $cfg = new OCP\IAppConfig();
    $job = new OCA\Schachtrainer\BackgroundJob\LoadVoices($time, $v, $sys, $cfg, $log); $http->asked = [];
    $sys->net = false; $job->go(); check(!$http->asked, 'Server ohne Internet');
    $sys->net = true; $http->answer = 'kaputt'; $job->go(); $job->go();
    check(count($http->asked) === 1 && $v->status()['state'] === 'old', 'nach einem Fehler nicht gleich wieder');
    $http->answer = $bin3; $time->now += 6 * 3600; $job->go(); $job->go();
    check(count($http->asked) === 2 && $v->status()['state'] === 'ready' && $v->sound('dorf1-1') === 'DDDD' && $cfg->v === [], 'von selbst geladen');

    // Nur vom eigenen Release, nur stimmige Verzeichnisse
    foreach ([['url' => 'https://example.org/x.bin'], ['sha256' => 'x'], ['bytes' => 2], ['index' => ['../x' => [0, 1, 'a']]], ['index' => []]] as $bad) {
        check(Voices::valid($bad + $d2) === null, 'ungültig: ' . key($bad));
    }
    // Aus dem Quellcode installiert: Dateien gewinnen, geladen wird nichts
    mkdir("$root/audio/de", 0700, true); file_put_contents("$root/audio/de/aufnahmen.json", '{"dorf1-1":"z"}'); $n = count($http->asked);
    check($v->bundled() && $v->load()['state'] === 'bundled' && $v->list() === ['dorf1-1' => 'z'] && count($http->asked) === $n, 'mitgeliefert');
    foreach (["$root/audio/de/aufnahmen.json", "$root/data/stimmen.json"] as $f) { unlink($f); }
    foreach (["$root/audio/de", "$root/audio", "$root/data", $root] as $f) { rmdir($f); }
    echo "Stimmen: Laden, Prüfen, Ersetzen und Ausliefern in Ordnung\n";
}
