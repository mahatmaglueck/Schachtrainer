<?php
declare(strict_types=1);

// Nachprüfen auffälliger Züge auf dem Server: Endspiel exakt, sonst länger rechnen. Dieselben Fälle wie tests/tablebase_test.py.
namespace OCP { interface IAppConfig { public function getValueString(string $a, string $k, string $d = ''): string; public function getValueInt(string $a, string $k, int $d = 0): int; } interface IDBConnection {} }
namespace OCP\Http\Client { interface IClientService { public function newClient(); } }
namespace Psr\Log { interface LoggerInterface {} }
namespace OCA\Schachtrainer\Service { class Engine {} }
namespace {
    foreach (['Stockfish', 'Tablebase', 'Analyser'] as $c) require __DIR__ . '/../lib/Service/' . $c . '.php';
    use OCA\Schachtrainer\Service\{Analyser, Engine, Stockfish, Tablebase};
    function check(bool $ok, string $what): void { if (!$ok) throw new RuntimeException('Nachprüfen: ' . $what); }
    $G = json_decode((string)file_get_contents(__DIR__ . '/tb-fixture.json'), true);
    const OTHER = 'a1a2';

    class Conf implements OCP\IAppConfig {
        public string $tb = 'on';
        public function getValueString(string $a, string $k, string $d = ''): string { return $k === 'tablebase' ? $this->tb : $d; }
        public function getValueInt(string $a, string $k, int $d = 0): int { return $d; }
    }
    class Web implements OCP\Http\Client\IClientService {
        public ?array $answer = null; public array $urls = [];
        public function newClient() { return $this; }
        public function get(string $u, array $o) { $this->urls[] = $u; return $this; }
        public function getStatusCode(): int { return $this->answer === null ? 503 : 200; }
        public function getBody(): string { return (string)json_encode($this->answer); }
    }
    class FakeSf extends Stockfish {
        public int $long = 0;
        public function __construct(private array $g, private array $before, private array $after, private bool $calm = false) {}
        public function evaluate(array $m, int $ms): ?array {
            $n = count($m); $e = [0, null];
            if ($ms > 200) $this->long++;
            if (!($this->calm && $ms > 200)) $e = $n === $this->g['i'] ? $this->before : ($n === $this->g['i'] + 1 ? $this->after : $e);
            return ['cp' => $e[0], 'mate' => $e[1], 'over' => false, 'stm' => $n % 2 ? -1 : 1, 'best' => $n === $this->g['i'] ? OTHER : 'h1h2'];
        }
        public function fen(array $m): ?string { return $this->g['fen']; }
        public function canRecapture(array $m, string $s): ?bool { return true; }
    }
    $run = function (?array $answer, array $before = [600, null], bool $calm = false, string $tb = 'on') use ($G, &$web, &$sf): array {
        $conf = new Conf(); $conf->tb = $tb; $web = new Web(); $web->answer = $answer;
        $r = new ReflectionClass(Analyser::class);
        $a = $r->newInstance(new class implements OCP\IDBConnection {}, new class implements Psr\Log\LoggerInterface {}, $conf, new Engine(), new Tablebase($web, $conf));
        $sf = new FakeSf($G, $before, [-100, null], $calm);
        return $a->analyseGame($sf, $G['uci'], 'w')['summary'];
    };
    $move = $G['uci'][$G['i']];
    $says = fn (string $root, string $m, string $o = 'loss') => ['category' => $root, 'moves' => [['uci' => OTHER, 'category' => $o], ['uci' => $move, 'category' => $m]]];
    $errors = fn (array $s) => $s['blun'] + $s['mist'] + $s['inacc'] + $s['mmate'];
    $s = $run($says('win', 'loss'));
    check($errors($s) === 0 && $s['ex'] === [], 'Beide Züge gewinnen: kein Fehler ' . json_encode($s));
    check($web->urls === [Tablebase::URL . rawurlencode(str_replace(' ', '_', $G['fen']))], 'nur die auffällige Stellung');
    check($run($says('win', 'draw'))['blun'] === 1, 'Gewinn verschenkt');
    check($errors($run($says('cursed-win', 'draw', 'blessed-loss'))) === 0, '50-Züge-Regel');
    check($run($says('win', 'loss'), [null, 2])['mmate'] === 1, 'kurzes Matt bleibt');
    check($errors($run($says('win', 'loss'), [null, 12])) === 0, 'langes Matt, Gewinn behalten');
    check($errors($run(null, [600, null], true)) === 0 && $sf->long === 2, 'ohne Antwort länger rechnen');
    check($errors($run($says('win', 'draw'), [600, null], true, 'off')) === 0 && $web->urls === [], 'ausgeschaltet keine Anfrage');
    check($run(null)['blun'] === 1, 'echter Patzer bleibt');
    check(Tablebase::judge(['category' => 'unknown', 'moves' => []], 'e2e4') === null && Tablebase::judge([], 'e2e4') === null, 'unbekannt');
    echo "Endspieldatenbank und Nachprüfen auf dem Server in Ordnung\n";
}
