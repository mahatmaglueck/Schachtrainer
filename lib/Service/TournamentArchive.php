<?php
declare(strict_types=1);

namespace OCA\Schachtrainer\Service;

use OCP\Files\Folder;
use OCP\Files\IRootFolder;

/**
 * Turnierzusammenfassung und Urkunden in den Dateien der Leitung:
 * Schachtrainer/Turniere/2026-12-20_09_20_Turniertitel_Dokumente/
 */
final class TournamentArchive {
    public const FILES = ['Zusammenfassung.md', 'Rangliste.csv', 'Urkunden.pdf'];
    public const MAX_BYTES = 30 * 1024 * 1024;

    public function __construct(private IRootFolder $root) {}

    /** Ordnername aus dem Beginn der ersten Runde (Zeit in Berlin) und dem Turniernamen. */
    public static function folderName(array $s): string {
        $start = (new \DateTimeImmutable('@' . intdiv((int)$s['started'], 1000)))
            ->setTimezone(new \DateTimeZone('Europe/Berlin'));
        $title = trim((string)($s['title'] ?? ''));
        // Zeichen, die in Dateinamen oder bei der Synchronisation (Windows, macOS) stören, werden ersetzt.
        $title = preg_replace('/[\\\\\/:*?"<>|\p{C}]+/u', '_', $title);
        $title = trim(preg_replace(['/\s+/u', '/_+/'], '_', $title), '._ ');
        if ($title === '') {
            $title = 'Schachturnier';
        }
        return $start->format('Y-m-d_H_i') . '_' . mb_substr($title, 0, 60) . '_Dokumente';
    }

    /** Prüft Name und Inhalt. Liefert den Pfad relativ zu den Dateien der Leitung. */
    public function save(string $uid, array $s, string $file, string $data): string {
        if (!in_array($file, self::FILES, true)) {
            throw new \DomainException('invalid', 400);
        }
        if (!$s['rounds'] || !$s['started']) {
            throw new \DomainException('unfinished', 409);
        }
        if ($data === '' || strlen($data) > self::MAX_BYTES) {
            throw new \DomainException('limit', 413);
        }
        if ($file === 'Urkunden.pdf' ? !str_starts_with($data, '%PDF-') : !mb_check_encoding($data, 'UTF-8')) {
            throw new \DomainException('invalid', 400);
        }
        $path = 'Schachtrainer/Turniere/' . self::folderName($s);
        $dir = $this->root->getUserFolder($uid);
        foreach (explode('/', $path) as $segment) {
            try {
                $dir = $dir->nodeExists($segment) ? $dir->get($segment) : $dir->newFolder($segment);
            } catch (\OCP\Files\AlreadyExistsException $e) {
                $dir = $dir->get($segment);
            }
            if (!$dir instanceof Folder) {
                throw new \DomainException('invalid', 409);
            }
        }
        // Erneutes Speichern ersetzt den Inhalt, damit die Ablage zum letzten Stand passt.
        if ($dir->nodeExists($file)) {
            $dir->get($file)->putContent($data);
        } else {
            $dir->newFile($file, $data);
        }
        return $path;
    }
}
