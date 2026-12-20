<?php
declare(strict_types=1);

// Turnierablage in Nextcloud ohne Nextcloud-Installation: Ordnername, Dateiliste, Prüfungen, Überschreiben.
namespace OCP\Files {
    class AlreadyExistsException extends \Exception {}
    class File {
        public function __construct(public string $data) {}
        public function putContent(string $data): void { $this->data = $data; }
    }
    class Folder {
        public array $nodes = [];
        public function nodeExists(string $name): bool { return isset($this->nodes[$name]); }
        public function get(string $name) { return $this->nodes[$name]; }
        public function newFolder(string $name): Folder { return $this->nodes[$name] = new Folder(); }
        public function newFile(string $name, string $data): File { return $this->nodes[$name] = new File($data); }
    }
    class IRootFolder {
        public array $homes = [];
        public function getUserFolder(string $uid): Folder { return $this->homes[$uid] ??= new Folder(); }
    }
}
namespace {
    use OCA\Schachtrainer\Service\TournamentArchive;
    require __DIR__ . '/../lib/Service/TournamentArchive.php';
    function check(bool $ok, string $what): void {
        if (!$ok) {
            throw new RuntimeException('Turnierablage: ' . $what);
        }
    }
    function fails(callable $f, int $code): bool {
        try { $f(); } catch (DomainException $e) { return $e->getCode() === $code; }
        return false;
    }
    // 20.12.2026 09:20 in Berlin (UTC+1)
    $started = (new DateTimeImmutable('2026-12-20 08:20:00', new DateTimeZone('UTC')))->getTimestamp() * 1000;
    $s = ['rounds' => [[['w' => 1, 'b' => 2, 'r' => '1']]], 'started' => $started, 'title' => 'Familienabend'];
    check(TournamentArchive::folderName($s) === '2026-12-20_09_20_Familienabend_Dokumente', 'Ordnername');
    check(TournamentArchive::folderName(['title' => ' Sommer/Fest: 2026? '] + $s) === '2026-12-20_09_20_Sommer_Fest_2026_Dokumente', 'Sonderzeichen');
    check(TournamentArchive::folderName(['title' => ''] + $s) === '2026-12-20_09_20_Schachturnier_Dokumente', 'ohne Titel');
    check(TournamentArchive::folderName(['title' => '../..'] + $s) === '2026-12-20_09_20_Schachturnier_Dokumente', 'kein Pfadwechsel');
    $summer = (new DateTimeImmutable('2026-07-01 18:05:00', new DateTimeZone('UTC')))->getTimestamp() * 1000;
    check(str_starts_with(TournamentArchive::folderName(['started' => $summer] + $s), '2026-07-01_20_05_'), 'Sommerzeit');

    $root = new OCP\Files\IRootFolder();
    $archive = new TournamentArchive($root);
    $path = $archive->save('rene', $s, 'Zusammenfassung.md', "# Familienabend\n");
    check($path === 'Schachtrainer/Turniere/2026-12-20_09_20_Familienabend_Dokumente', 'Pfad');
    $dir = $root->homes['rene']->get('Schachtrainer')->get('Turniere')->get('2026-12-20_09_20_Familienabend_Dokumente');
    check($dir->get('Zusammenfassung.md')->data === "# Familienabend\n", 'Inhalt');
    $archive->save('rene', $s, 'Zusammenfassung.md', "# Neu\n");
    check($dir->get('Zusammenfassung.md')->data === "# Neu\n" && count($dir->nodes) === 1, 'Überschreiben');
    $archive->save('rene', $s, 'Urkunden.pdf', "%PDF-1.4\n...");
    $archive->save('rene', $s, 'Rangliste.csv', "#;Spieler\n1;Anna\n");
    check(array_keys($dir->nodes) === ['Zusammenfassung.md', 'Urkunden.pdf', 'Rangliste.csv'], 'Dateien');
    check(fails(fn() => $archive->save('rene', $s, '../x.md', 'x'), 400), 'fremder Dateiname');
    check(fails(fn() => $archive->save('rene', $s, 'Urkunden.pdf', '<html>'), 400), 'kein PDF');
    check(fails(fn() => $archive->save('rene', $s, 'Rangliste.csv', "\xff\xfe"), 400), 'kein UTF-8');
    check(fails(fn() => $archive->save('rene', $s, 'Rangliste.csv', ''), 413), 'leer');
    check(fails(fn() => $archive->save('rene', ['rounds' => []] + $s, 'Rangliste.csv', 'x'), 409), 'ohne Runde');
    check(fails(fn() => $archive->save('rene', ['started' => 0] + $s, 'Rangliste.csv', 'x'), 409), 'ohne Start');
    check(!isset($root->homes['anna']), 'nur eigene Dateien');
    echo "OK: Turnierablage – Ordnername, Sonderzeichen, Sommerzeit, Dateien, Überschreiben, Prüfungen\n";
}
