<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Service;

use OCP\DB\QueryBuilder\IQueryBuilder;
use OCP\IAppConfig;
use OCP\IDBConnection;

/**
 * Taktik-Aufgaben: feste Auswahl aus der freien Lichess-Puzzle-Datenbank (CC0), liegt der App bei
 * (data/puzzles.json, dazu data/puzzles-lang.json mit Aufgaben zu 5 und 8 Zügen).
 * Beim ersten Aufruf (und nach einem App-Update mit neuer Auswahl) wird sie in die Datenbank übernommen.
 * Dazu kommen monatlich frische Aufgaben (PuzzlePack), ohne dass die App ein Update braucht.
 */
class Puzzles {
	// Für den vierwöchigen Praxistest reserviert. Alte Ergebnisse bleiben abrufbar.
	private const RESERVED = [
		'6hluP', 'nCMOR', 'DCxXE', 'zAhbM', 'lLbAP', 'C1277',
		'qWa2H', 'ZfQ14', 'ANEcB', 'aHHcG', 'YED9k', 'Q5ymz',
		'7uv2l', 'ccSPd', 'dpL6W', 'texi5', '1UZZG', 'wLb3V',
		'ZRvLn', 'jAyc6', 'Q2LCN', 'PtPzK', 'fITKt', 'bIgWq',
		'WY7Ft', 'pCpz0', 'fVD2D', 'tTDgT', 'hoOuu', 'eayzm',
		'FrkRo', 'Z9sN8', 'tUVEY', '6CUlC', '5bA3P', 'ATEKw',
	];
	public const THEMES = [
		'fork' => 'Gabel', 'pin' => 'Fesselung', 'skewer' => 'Spieß', 'discoveredAttack' => 'Abzugsangriff',
		'mateIn1' => 'Matt in 1', 'mateIn2' => 'Matt in 2', 'mateIn3' => 'Matt in 3', 'backRankMate' => 'Grundreihenmatt',
		'sacrifice' => 'Opfer', 'hangingPiece' => 'Hängende Figur', 'trappedPiece' => 'Gefangene Figur',
		'deflection' => 'Ablenkung', 'attraction' => 'Hinlenkung', 'doubleCheck' => 'Doppelschach',
		'endgame' => 'Endspiel', 'opening' => 'Eröffnung', 'promotion' => 'Umwandlung', 'defensiveMove' => 'Verteidigung',
	];
	/** Karten unter „Trainieren → Taktik“: so viele eigene Züge hat die Aufgabe. */
	public const LENGTHS = [2, 3, 5, 8];
	public const LEVELS = ['leicht' => [400, 1200], 'mittel' => [1200, 1700], 'stark' => [1700, 2200], 'profi' => [2200, 3500]];

	public function __construct(
		private IDBConnection $db,
		private IAppConfig $config,
		private ?PuzzlePack $pack = null,
	) {
	}

	/** @return string[] vorhandene Aufgabendateien. Ein Update behält alte Dateien und ergänzt neue. */
	protected function files(): array {
		return array_values(array_filter(array_map(fn (string $n) => __DIR__ . '/../../data/' . $n, ['puzzles.json', 'puzzles-lang.json']), 'is_file'));
	}

	/** Zahl der eigenen Züge: Der erste Halbzug gehört dem Gegner, danach geht es abwechselnd. */
	public static function length(string $moves): int {
		return intdiv(count(explode(' ', trim($moves))), 2);
	}

	/** @param array<string, true> $seen schon vorhandene Kennungen */
	private function insert(array $rows, array $seen): void {
		foreach ($rows as $r) {
			if (!is_array($r) || count($r) < 5 || isset($seen[(string)$r[0]])) {
				continue;
			}
			$seen[(string)$r[0]] = true;
			$qb = $this->db->getQueryBuilder();
			$qb->insert('st_puzzles')->values([
				'id' => $qb->createNamedParameter(mb_substr((string)$r[0], 0, 12)),
				'fen' => $qb->createNamedParameter((string)$r[1]),
				'moves' => $qb->createNamedParameter((string)$r[2]),
				'rating' => $qb->createNamedParameter((int)$r[3], IQueryBuilder::PARAM_INT),
				'themes' => $qb->createNamedParameter((string)$r[4]),
			]);
			$qb->executeStatement();
		}
	}

	/** Alles oder nichts, danach gilt $ver als übernommen. */
	private function take(string $key, string $ver, callable $do): void {
		$this->db->beginTransaction();
		try {
			$do();
			$this->db->commit();
		} catch (\Throwable $e) {
			$this->db->rollBack();
			throw $e;
		}
		// Das Einlesen hat gedauert, inzwischen kann ein anderer Aufruf geschrieben haben.
		$this->config->clearCache();
		$this->config->setValueString('schachtrainer', $key, $ver);
	}

	/** @return int Anzahl Aufgaben */
	public function ensureLoaded(): int {
		$ver = implode('|', array_map(fn (string $f) => filemtime($f) . ':' . filesize($f), $this->files()));
		if ($ver !== '' && $this->config->getValueString('schachtrainer', 'puzzles_ver', '') !== $ver) {
			$this->take('puzzles_ver', $ver, function (): void {
				$rows = [];
				foreach ($this->files() as $f) {
					foreach (json_decode((string)file_get_contents($f), true) ?: [] as $r) {
						$rows[] = $r;
					}
				}
				$this->db->getQueryBuilder()->delete('st_puzzles')->executeStatement();
				$this->insert($rows, []);
			});
			// Die Nachgeladenen standen in derselben Tabelle und kommen gleich wieder dazu.
			$this->config->clearCache();
			$this->config->setValueString('schachtrainer', 'puzzles_pack', '');
		}
		// Monatlich frische Rätsel: nur ergänzen, was fehlt
		$pack = $this->pack?->version() ?? '';
		if ($pack !== '' && $this->config->getValueString('schachtrainer', 'puzzles_pack', '') !== $pack) {
			$this->take('puzzles_pack', $pack, function (): void {
				$qb = $this->db->getQueryBuilder();
				$qb->select('id')->from('st_puzzles');
				$this->insert($this->pack->rows(), array_fill_keys($qb->executeQuery()->fetchAll(\PDO::FETCH_COLUMN), true));
			});
		}
		$qb = $this->db->getQueryBuilder();
		$qb->select($qb->func()->count('*'))->from('st_puzzles');
		return (int)$qb->executeQuery()->fetchOne();
	}

	public function rating(string $pid): ?int {
		$qb = $this->db->getQueryBuilder();
		$qb->select('rating')->from('st_puzzles')->where($qb->expr()->eq('id', $qb->createNamedParameter($pid)));
		$v = $qb->executeQuery()->fetchOne();
		return $v === false ? null : (int)$v;
	}

	/** @return array[] noch nicht bearbeitete Aufgaben im Wertungsbereich, für die $keep gilt */
	protected function open(string $uid, int $lo, int $hi, callable $keep, string $like = ''): array {
		$qb = $this->db->getQueryBuilder();
		$qb->select('pid')->from('st_pres')->where($qb->expr()->eq('user_id', $qb->createNamedParameter($uid)));
		$done = array_flip($qb->executeQuery()->fetchAll(\PDO::FETCH_COLUMN));

		$qb = $this->db->getQueryBuilder();
		$qb->select('id', 'fen', 'moves', 'rating', 'themes')->from('st_puzzles')
			->where($qb->expr()->gte('rating', $qb->createNamedParameter($lo, IQueryBuilder::PARAM_INT)))
			->andWhere($qb->expr()->lte('rating', $qb->createNamedParameter($hi, IQueryBuilder::PARAM_INT)));
		if ($like !== '') {
			$qb->andWhere($qb->expr()->like('themes', $qb->createNamedParameter('%' . $this->db->escapeLikeParameter($like) . '%')));
		}
		return array_values(array_filter($qb->executeQuery()->fetchAll(), fn (array $r) => !in_array($r['id'], self::RESERVED, true) && !isset($done[$r['id']]) && $keep($r)));
	}

	/**
	 * Wie viel eine Aufgabe für die Wertung zählt: allein gelöst ganz, nur mit dem ersten Tipp halb,
	 * nach Fehlversuch oder gezeigter Figur ein Viertel, angesehene Lösung nichts. Gleich in engine/app/tactics.py.
	 */
	public static function score(bool $ok, bool $helped, ?string $outcome, bool $miss): float {
		if (!$ok) {
			return 0.0;
		}
		return !$helped ? 1.0 : ($outcome === 'clue' && !$miss ? 0.5 : 0.25);
	}

	/**
	 * Aufgabe des Tages, für alle gleich und von mittlerer Stärke. Die erste Anfrage legt sie für den Tag fest:
	 * Kommen später am Tag frische Rätsel dazu, bleibt sie, sonst stünden in der Rangliste Zeiten für verschiedene Aufgaben.
	 */
	public function daily(string $day): ?array {
		[$date, $id] = explode(':', $this->dailyNote(), 2) + ['', ''];
		$p = $date === $day && $id !== '' ? $this->byId($id) : null;
		if (!$p && ($p = $this->ofDay(crc32('schachtrainer-' . $day)))) {
			$this->dailyNote($day . ':' . $p['id']);
		}
		return $p;
	}

	/** Gemerktes Tagesrätsel „JJJJ-MM-TT:Kennung“, mit $set neu gesetzt. */
	protected function dailyNote(?string $set = null): string {
		if ($set !== null) {
			$this->config->clearCache();
			$this->config->setValueString('schachtrainer', 'daily_puzzle', $set);
			return $set;
		}
		return $this->config->getValueString('schachtrainer', 'daily_puzzle', '');
	}

	protected function byId(string $id): ?array {
		$qb = $this->db->getQueryBuilder();
		$qb->select('id', 'fen', 'moves', 'rating', 'themes')->from('st_puzzles')->where($qb->expr()->eq('id', $qb->createNamedParameter($id)));
		return $qb->executeQuery()->fetch() ?: null;
	}

	/** Die $hash-te Aufgabe zwischen 1150 und 1650, der Reihe nach gezählt. */
	protected function ofDay(int $hash): ?array {
		$from = function (IQueryBuilder $qb): IQueryBuilder {
			return $qb->from('st_puzzles')
				->where($qb->expr()->gte('rating', $qb->createNamedParameter(1150, IQueryBuilder::PARAM_INT)))
				->andWhere($qb->expr()->lte('rating', $qb->createNamedParameter(1650, IQueryBuilder::PARAM_INT)));
		};
		$qb = $this->db->getQueryBuilder();
		$n = (int)$from($qb->select($qb->func()->count('*', 'n')))->executeQuery()->fetchOne();
		if ($n < 1) {
			return null;
		}
		$qb = $this->db->getQueryBuilder();
		return $from($qb->select('id', 'fen', 'moves', 'rating', 'themes'))->orderBy('id')->setFirstResult($hash % $n)->setMaxResults(1)->executeQuery()->fetch() ?: null;
	}

	/** @return string[] Aufgaben mit dieser Bauernstruktur („bs-iso“) oder diesem Thema („nm-h7“), aus tools/stellungsindex.cjs. Leer, wenn es sie nicht gibt. */
	public static function structure(string $theme): array {
		$teil = ['bs-' => 'tac', 'nm-' => 'nm'][substr($theme, 0, 3)] ?? '';
		if ($teil === '') {
			return [];
		}
		$f = __DIR__ . '/../../data/stellungsindex.json';
		$j = is_file($f) ? json_decode((string)file_get_contents($f), true) : null;
		return is_array($j[$teil][substr($theme, 3)] ?? null) ? $j[$teil][substr($theme, 3)] : [];
	}

	/** Zufällige, noch nicht bearbeitete Aufgabe im Wertungsbereich. */
	public function pick(string $uid, string $theme, int $lo, int $hi): ?array {
		$ids = array_fill_keys(self::structure($theme), true);
		if ($ids) {
			$rows = $this->open($uid, $lo, $hi, fn (array $r) => isset($ids[$r['id']]));
			return $rows ? $rows[random_int(0, count($rows) - 1)] : null;
		}
		$rows = $this->open($uid, $lo, $hi, fn (array $r) => $theme === '' || in_array($theme, explode(' ', $r['themes']), true), $theme);
		return $rows ? $rows[random_int(0, count($rows) - 1)] : null;
	}

	/** Noch nicht bearbeitete Aufgabe mit genau dieser Zugzahl, so nah an der Wertung wie möglich. */
	public function pickLength(string $uid, int $length, int $target): ?array {
		foreach ([150, 400, 4000] as $span) {
			$rows = $this->open($uid, $target - $span, $target + $span, fn (array $r) => self::length((string)$r['moves']) === $length);
			// Erst ab sechs zur Wahl: Sonst käme beim Überspringen immer wieder dieselbe.
			if (count($rows) >= 6 || $rows && $span === 4000) {
				// Weit weg von der eigenen Wertung zählt die Nähe. Zwölf zur Wahl, damit es nicht immer dieselbe ist.
				usort($rows, fn (array $a, array $b) => abs((int)$a['rating'] - $target) <=> abs((int)$b['rating'] - $target));
				$near = $span > 150 ? array_slice($rows, 0, 12) : $rows;
				return $near[random_int(0, count($near) - 1)];
			}
		}
		return null;
	}
}
