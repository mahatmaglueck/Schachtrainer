<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Service;

use OCP\Files\NotFoundException;
use OCP\Http\Client\IClientService;
use OCP\IConfig;
use Psr\Log\LoggerInterface;

/**
 * Partien der Weltmeisterschaften seit 1886. PGN Mentor bietet sie kostenlos zum Herunterladen an, nennt aber keine Erlaubnis zum
 * Weitergeben. Deshalb liegen sie weder in der App noch bei einem Release: Diese Nextcloud holt sie dort selbst, wenn die Verwaltung es
 * auslöst, eine Datei nach der anderen. Eine Engine braucht es dafür nicht.
 */
class WorldMatches {
	public const SOURCE = 'https://www.pgnmentor.com/events/';
	/** Neueste zuerst, so erscheinen sie auch in der App. */
	public const FILES = [
		'WorldChamp2024', 'WorldChamp2023', 'WorldChamp2021', 'WorldChamp2018', 'WorldChamp2016', 'WorldChamp2014', 'WorldChamp2013', 'WorldChamp2012',
		'WorldChamp2010', 'WorldChamp2008', 'WorldChamp2007', 'WorldChamp2006', 'FideChamp2005', 'FideChamp2004', 'WorldChamp2004', 'FideChamp2002',
		'WorldChamp2000', 'FideChamp2000', 'FideChamp1999', 'FideChamp1998', 'FideChamp1996', 'PCAChamp1995', 'FideChamp1993', 'PCAChamp1993',
		'WorldChamp1990', 'WorldChamp1987', 'WorldChamp1986', 'WorldChamp1985', 'WorldChamp1984', 'WorldChamp1981', 'WorldChamp1978', 'WorldChamp1972',
		'WorldChamp1969', 'WorldChamp1966', 'WorldChamp1963', 'WorldChamp1961', 'WorldChamp1960', 'WorldChamp1958', 'WorldChamp1957', 'WorldChamp1954',
		'WorldChamp1951', 'WorldChamp1948', 'WorldChamp1937', 'WorldChamp1935', 'WorldChamp1934', 'WorldChamp1929', 'WorldChamp1927', 'WorldChamp1921',
		'WorldChamp1910b', 'WorldChamp1910a', 'WorldChamp1909', 'WorldChamp1908', 'WorldChamp1907', 'WorldChamp1896', 'WorldChamp1894', 'WorldChamp1892',
		'WorldChamp1890', 'WorldChamp1889', 'WorldChamp1886',
	];
	private const FOLDER = 'wm';
	private const LIST = 'uebersicht.json';
	private const MAX = 3000000;
	/** So viele Dateien je Aufruf, damit keine Anfrage lange dauert. Die Verwaltungsseite fragt weiter, bis alles da ist. */
	private const STEP = 5;
	private const POINTS = ['1-0' => [1, 0], '0-1' => [0, 1], '1/2-1/2' => [0.5, 0.5]];
	private const SAN = '/^(?:[KQRBN]?[a-h]?[1-8]?x?[a-h][1-8](?:=?[QRBN])?|O-O(?:-O)?)[+#]?$/D';

	/** Pause zwischen zwei Dateien in Mikrosekunden, aus Rücksicht auf die Quelle. Tests setzen 0. */
	public int $pause = 300000;

	public function __construct(
		private Depot $depot,
		private IClientService $clients,
		private IConfig $system,
		private LoggerInterface $logger,
	) {
	}

	/** Züge aus dem Zugtext, null bei Unlesbarem. Kommentare, Varianten und Zugnummern entfallen. */
	private static function moves(string $text): ?array {
		$text = (string)preg_replace(['/\{[^}]*\}/', '/;.*$/m'], ' ', $text);
		do {
			$text = (string)preg_replace('/\([^()]*\)/', ' ', $text, -1, $n);
		} while ($n);
		$text = (string)preg_replace(['/\$\d+/', '~(?:1-0|0-1|1/2-1/2|\*)\s*$~', '/\d+\.(?:\.\.)?/', '/[!?]+/'], ' ', $text);
		$san = preg_split('/\s+/', $text, -1, PREG_SPLIT_NO_EMPTY) ?: [];
		foreach ($san as $m) {
			if (!preg_match(self::SAN, $m)) {
				return null;
			}
		}
		return count($san) <= 800 ? $san : null;
	}

	/**
	 * Eine Datei lesen: Übersicht und Partien. Kampflose Partien zählen im Ergebnis mit, nachspielen lassen sie sich nicht.
	 * @return array{about: array, games: list<array>}|null
	 */
	public static function parse(string $raw): ?array {
		if (!mb_check_encoding($raw, 'UTF-8')) {
			$raw = mb_convert_encoding($raw, 'UTF-8', 'Windows-1252');
		}
		$games = $points = $names = $years = [];
		foreach (preg_split('/\n(?=\[Event )/', str_replace("\r", '', $raw)) ?: [] as $part) {
			preg_match_all('/^\[(\w{1,20}) "(.*)"\]\h*$/m', $part, $m, PREG_SET_ORDER);
			$t = [];
			foreach ($m as [, $k, $v]) {
				$t[$k] = mb_substr(trim((string)preg_replace('/[\x00-\x1f\x7f]/', '', $v)), 0, 80);
			}
			$w = $t['White'] ?? '';
			$b = $t['Black'] ?? '';
			$r = $t['Result'] ?? '';
			if ($w === '' || $b === '' || !isset(self::POINTS[$r])) {
				continue;
			}
			foreach ([$w, $b] as $i => $name) {
				// Derselbe Spieler steht in einer Datei mal als „Anand,V“, mal als „Anand, Viswanathan“ da.
				[$last, $first] = array_map('trim', explode(',', $name, 2) + [1 => '']);
				$k = mb_strtolower($last) . '|' . mb_strtolower(mb_substr($first, 0, 1));
				$points[$k] = ($points[$k] ?? 0) + self::POINTS[$r][$i];
				if (mb_strlen($name) > mb_strlen($names[$k] ?? '')) {
					$names[$k] = $name;
				}
			}
			if (preg_match('/^\d{4}/', $t['Date'] ?? '', $y)) {
				$years[] = (int)$y[0];
			}
			$san = self::moves((string)preg_replace('/^\[.*\]\h*$/m', '', $part));
			if ($san && count($san) > 1) {
				$games[] = ['w' => $w, 'b' => $b, 'r' => $r, 'd' => $t['Date'] ?? '', 'n' => $t['Round'] ?? '', 'e' => $t['ECO'] ?? '', 's' => implode(' ', $san)];
			}
		}
		if (!$games || !$years) {
			return null;
		}
		arsort($points);
		$from = min($years);
		$to = max($years);
		$about = ['y' => $from === $to ? (string)$from : $from . '–' . $to, 'g' => count($games), 'p' => count($points)];
		if (count($points) === 2) {
			$about['two'] = array_map(fn (string $k) => [$names[$k], $points[$k]], array_keys($points));
		}
		return ['about' => $about, 'games' => $games];
	}

	private function json(string $name): ?array {
		try {
			$d = json_decode($this->depot->folder(self::FOLDER)->getFile($name)->getContent(), true);
			return is_array($d) ? $d : null;
		} catch (NotFoundException $e) {
			return null;
		}
	}

	/** Was da ist: Zahl und Liste der Weltmeisterschaften, neueste zuerst. */
	public function overview(): array {
		$have = $this->json(self::LIST) ?? [];
		$events = [];
		foreach (self::FILES as $f) {
			$id = strtolower($f);
			if (isset($have[$id])) {
				$events[] = ['id' => $id] + $have[$id];
			}
		}
		return ['total' => count(self::FILES), 'have' => count($events), 'events' => $events];
	}

	public function count(): int {
		return count($this->json(self::LIST) ?? []);
	}

	/** Die Partien einer Weltmeisterschaft, null, wenn sie nicht geladen ist. */
	public function games(string $id): ?array {
		return in_array($id, array_map('strtolower', self::FILES), true) ? $this->json($id . '.json') : null;
	}

	/** Die nächsten fehlenden Dateien holen. Was schon da ist, bleibt und wird nicht noch einmal geladen. loaded: neu in diesem Aufruf. */
	public function load(): array {
		if (!$this->system->getSystemValueBool('has_internet_connection', true)) {
			return ['loaded' => 0, 'offline' => true] + $this->overview();
		}
		$have = $this->json(self::LIST) ?? [];
		$loaded = $failed = 0;
		foreach (self::FILES as $f) {
			$id = strtolower($f);
			if (isset($have[$id])) {
				continue;
			}
			if ($loaded >= self::STEP || $failed >= 2) {
				break;
			}
			if ($loaded + $failed) {
				usleep($this->pause);
			}
			try {
				$raw = (string)$this->clients->newClient()->get(self::SOURCE . $f . '.pgn', ['timeout' => 15])->getBody();
				$d = strlen($raw) <= self::MAX ? self::parse($raw) : null;
				if (!$d) {
					throw new \RuntimeException('Unerwarteter Inhalt');
				}
				// Erst die Partien, dann der Eintrag: Bricht es dazwischen ab, holt der nächste Aufruf die Datei noch einmal.
				$this->depot->write(self::FOLDER, $id . '.json', json_encode($d['games'], JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE));
				$have[$id] = $d['about'];
				$this->depot->write(self::FOLDER, self::LIST, json_encode($have, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE));
				$loaded++;
			} catch (\Throwable $e) {
				$this->logger->warning('Schachtrainer: WM-Partien nicht geladen', ['app' => 'schachtrainer', 'file' => $f, 'exception' => $e]);
				$failed++;
			}
		}
		return ['loaded' => $loaded] + $this->overview();
	}
}
