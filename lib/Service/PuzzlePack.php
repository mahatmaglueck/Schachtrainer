<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Service;

use OCP\AppFramework\Utility\ITimeFactory;
use OCP\Http\Client\IClientService;
use OCP\IAppConfig;
use OCP\IConfig;

/**
 * Frische Rätsel ohne App-Update. Lichess erneuert seine Sammlung etwa einmal im Monat. GitHub wählt daraus monatlich neue Aufgaben,
 * prüft sie und legt sie unterschrieben beim Release „raetsel“ ab (.github/workflows/raetsel.yml). Diese Nextcloud holt sie von selbst.
 * Das Paket wächst nur: Einmal Ausgeliefertes bleibt, damit Wiederholungen ihre Aufgabe behalten.
 */
class PuzzlePack {
	use SignedIndex;

	public const INDEX = Depot::SOURCE . 'raetsel/verzeichnis.json';
	private const FOLDER = 'puzzles';
	private const LIST = 'verzeichnis.json';
	private const PAUSE = 6 * 3600;
	private const NAME = 'raetsel';
	private const MAX = 30 * 1024 * 1024;

	public function __construct(
		private Depot $depot,
		private IClientService $clients,
		private IAppConfig $config,
		private IConfig $system,
		private ITimeFactory $time,
	) {
	}

	private function open(string $raw): ?array {
		$d = $this->unseal($raw);
		$p = Depot::valid($d['pack'] ?? null);
		if (!$p || $p['bytes'] > self::MAX || !is_int($p['count'] ?? null) || !is_int($p['fresh'] ?? null) || !preg_match('/^\d{4}-\d{2}$/D', (string)($p['stand'] ?? '')) || !isset($p['index']['raetsel.json'])) {
			return null;
		}
		return ['serial' => $d['serial'], 'pack' => $p];
	}

	/** Aufgaben prüfen: [Kennung, Stellung, Züge, Wertung, Themen]. Eine falsche Zeile verwirft alles, dann stimmt mit dem Paket etwas nicht. */
	public static function clean(mixed $rows): ?array {
		if (!is_array($rows) || !$rows || !array_is_list($rows)) {
			return null;
		}
		$ids = [];
		foreach ($rows as $r) {
			if (!is_array($r) || count($r) !== 5 || !is_string($r[0]) || !is_string($r[1]) || !is_string($r[2]) || !is_int($r[3]) || !is_string($r[4])
				|| !preg_match('/^[A-Za-z0-9]{5,12}$/D', $r[0]) || isset($ids[$r[0]]) || $r[3] < 300 || $r[3] > 3600
				|| !preg_match('~^[1-8kqrbnpKQRBNP/]{15,71} [wb] (-|[KQkq]{1,4}) (-|[a-h][36]) \d{1,3} \d{1,4}$~D', $r[1])
				|| !preg_match('/^[a-h][1-8][a-h][1-8][qrbn]?( [a-h][1-8][a-h][1-8][qrbn]?){1,39}$/D', $r[2])
				|| $r[4] === '' || array_diff(explode(' ', $r[4]), array_keys(Puzzles::THEMES))) {
				return null;
			}
			$ids[$r[0]] = true;
		}
		return $rows;
	}

	/** Nachsehen und holen, wenn es Neues gibt. true: Es kam etwas dazu. */
	public function update(): bool {
		$this->refresh();
		$want = $this->index()['pack'] ?? null;
		if (!$want || !$this->online() || $want['sha256'] === $this->version()) {
			return false;
		}
		$this->depot->load(self::FOLDER, self::NAME, $want, 120, function (string $path) use ($want): void {
			[$at, $n] = $want['index']['raetsel.json'];
			$rows = self::clean(json_decode((string)file_get_contents($path, false, null, $at, $n), true));
			if (!$rows || count($rows) !== $want['count']) {
				throw new \RuntimeException('Der Inhalt des Rätselpakets ist nicht in Ordnung');
			}
		});
		$this->firstSeen([$want['stand']]);
		return true;
	}

	/** Prüfsumme des geladenen Pakets, leer ohne Paket */
	public function version(): string {
		return $this->depot->stored(self::FOLDER, self::NAME)['sha256'] ?? '';
	}

	public function rows(): array {
		$have = $this->depot->stored(self::FOLDER, self::NAME);
		return $have ? json_decode((string)$this->depot->read(self::FOLDER, $have, 'raetsel.json'), true) ?: [] : [];
	}

	/** Das geladene Paket, für die Verwaltung und die Karte „Neue Rätsel“: Stand, Zahl, davon neu, seit wann hier. */
	public function info(): ?array {
		$have = $this->depot->stored(self::FOLDER, self::NAME);
		return !$have ? null : ['stand' => $have['stand'], 'count' => $have['count'], 'fresh' => $have['fresh'], 'at' => $this->firstSeen([$have['stand']])[$have['stand']]];
	}
}
