<?php
declare(strict_types=1);

namespace OCA\Schachtrainer\Service;

/** Großmeisterpartien als PGN in der eigenen Nextcloud ablegen, auf Wunsch mit den Erklärungen aus dem Nachspielen. */
class GmArchive {
	private const NOTES = 12;
	private const NOTE_LENGTH = 900;

	public function __construct(private PgnArchive $files) {
	}

	private static function clean(string $name, int $length): string {
		$name = preg_replace('/[^\p{L}\p{N} _.,-]+/u', '', $name) ?? '';
		return trim(mb_substr(trim($name, ' .'), 0, $length), ' .') ?: 'Unbekannt';
	}

	/** Kommentare hinter die Halbzüge setzen. Klammern würden den PGN-Aufbau brechen. */
	public static function annotate(string $pgn, array $notes): string {
		[$head, $body] = array_pad(explode("\n\n", $pgn, 2), 2, '');
		$out = [];
		$ply = 0;
		foreach (preg_split('/\s+/', trim($body)) ?: [] as $token) {
			$out[] = $token;
			if (preg_match('/^(\d+\.|1-0|0-1|1\/2-1\/2|\*)$/', $token)) {
				continue;
			}
			$note = $notes[++$ply] ?? null;
			if (is_string($note)) {
				$note = trim(preg_replace('/[{}\s]+/u', ' ', $note) ?? '');
				if ($note !== '') {
					$out[] = '{ ' . mb_substr($note, 0, self::NOTE_LENGTH) . ' }';
				}
			}
		}
		return $head . "\n\n" . implode(' ', $out) . "\n";
	}

	private function put(string $uid, string $player, string $file, string $data): string {
		$relative = 'Großmeister/' . self::clean($player, 60);
		$dir = $this->files->folder($uid, $relative);
		if ($dir->nodeExists($file)) {
			$node = $dir->get($file);
			if (!$node instanceof \OCP\Files\File) {
				throw new \DomainException('Kein Ablageort');
			}
			$this->files->checkAccess($uid, $node);
			$node->putContent($data);
		} else {
			$dir->newFile($file, $data);
		}
		return 'Schachtrainer/' . $relative . '/' . $file;
	}

	public function saveAll(string $uid, string $player, string $pgn): string {
		return $this->put($uid, $player, 'Alle Partien.pgn', $pgn);
	}

	public function saveGame(string $uid, string $player, array $game, array $notes): string {
		$name = self::clean($game['date'] ?? '', 10) . ' ' . self::clean($game['white'] ?? '', 30) . ' - ' . self::clean($game['black'] ?? '', 30)
			. ' ' . self::clean($game['id'] ?? '', 8) . '.pgn';
		return $this->put($uid, $player, $name, self::annotate((string)($game['pgn'] ?? ''), array_slice($notes, 0, self::NOTES, true)));
	}
}
