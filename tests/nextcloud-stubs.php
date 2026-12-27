<?php
declare(strict_types=1);

// Das Nötigste von Nextcloud für tests/voices.php und tests/stories.php.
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
        public function get(string $url, array $o) {
            $this->asked[] = $url;
            if (isset($o['sink'])) { file_put_contents($o['sink'], $this->files[$url] ?? ''); }
            return new class($this->files[$url] ?? '') { public function __construct(private string $b) {} public function getBody() { return $this->b; } };
        }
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
    class IConfig {
        public bool $net = true; public array $user = [];
        public function getSystemValueBool(string $k, bool $d = false): bool { return $this->net; }
        public function getUserValue(string $u, string $a, string $k, string $d = ''): string { return $this->user[$u][$k] ?? $d; }
        public function setUserValue(string $u, string $a, string $k, string $v): void { $this->user[$u][$k] = $v; }
    }
    class IAppConfig {
        public function clearCache(bool $reload = false): void {}
        public array $v = [];
        public function getValueInt(string $a, string $k, int $d = 0): int { return $this->v[$k] ?? $d; }
        public function setValueInt(string $a, string $k, int $n): bool { $this->v[$k] = $n; return true; }
        public function deleteKey(string $a, string $k): void { unset($this->v[$k]); }
        public function getValueString(string $a, string $k, string $d = ''): string { return $this->v[$k] ?? $d; }
        public function setValueString(string $a, string $k, string $s): bool { $this->v[$k] = $s; return true; }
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
