<?php
declare(strict_types=1);

// Ablage der Großmeisterpartien ohne Nextcloud-Installation: Pfade, Kommentare im PGN, Überschreiben.
namespace OCP\Files {
    class File {
        public function __construct(public string $data) {}
        public function putContent(string $data): void { $this->data = $data; }
    }
}
namespace OCA\Schachtrainer\Service {
    class TestFolder {
        public array $nodes = [];
        public function nodeExists(string $n): bool { return isset($this->nodes[$n]); }
        public function get(string $n) { return $this->nodes[$n]; }
        public function newFile(string $n, string $d): void { $this->nodes[$n] = new \OCP\Files\File($d); }
    }
    class PgnArchive {
        public array $folders = [];
        public array $checked = [];
        public function folder(string $uid, string $rel): TestFolder { return $this->folders[$uid . ':' . $rel] ??= new TestFolder(); }
        public function checkAccess(string $uid, $node): void { $this->checked[] = $node; }
    }
}
namespace {
    require __DIR__ . '/../lib/Service/GmArchive.php';
    use OCA\Schachtrainer\Service\{GmArchive, PgnArchive};
    function check(bool $ok, string $what): void { if (!$ok) { throw new RuntimeException('Großmeisterablage: ' . $what); } }

    $pgn = "[Event \"Test\"]\n[Source \"Lichess Broadcasts, CC BY-SA 4.0\"]\n\n1. e4 e5 2. Nf3 Nc6 1-0\n";
    $out = GmArchive::annotate($pgn, [2 => 'Kontert {böse} im
 Zentrum', '3' => 'Entwickelt', 9 => 'zu spät', 4 => ['kein Text']]);
    check($out === "[Event \"Test\"]\n[Source \"Lichess Broadcasts, CC BY-SA 4.0\"]\n\n1. e4 e5 { Kontert böse im Zentrum } 2. Nf3 { Entwickelt } Nc6 1-0\n", 'Kommentare: ' . $out);
    check(GmArchive::annotate($pgn, []) === $pgn, 'ohne Kommentare unverändert');

    $files = new PgnArchive();
    $a = new GmArchive($files);
    check($a->saveAll('rene', 'Carlsen, Magnus', $pgn) === 'Schachtrainer/Großmeister/Carlsen, Magnus/Alle Partien.pgn', 'Pfad');
    $a->saveAll('rene', 'Carlsen, Magnus', 'neu');
    $dir = $files->folders['rene:Großmeister/Carlsen, Magnus'];
    check(count($dir->nodes) === 1 && $dir->get('Alle Partien.pgn')->data === 'neu' && count($files->checked) === 1, 'Ersetzen nach Prüfung');
    $p = $a->saveGame('rene', '../../x', ['id' => 'abcd1234', 'date' => '2026.03.01', 'white' => 'A/../B', 'black' => 'Ding, Liren', 'pgn' => $pgn], []);
    check($p === 'Schachtrainer/Großmeister/x/2026.03.01 A..B - Ding, Liren abcd1234.pgn', 'kein Pfadwechsel: ' . $p);
    echo "Großmeisterablage: Pfade, Kommentare und Ersetzen in Ordnung\n";
}
