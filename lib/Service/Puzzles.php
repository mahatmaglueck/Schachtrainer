<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Service;

use OCP\DB\QueryBuilder\IQueryBuilder;
use OCP\IAppConfig;
use OCP\IDBConnection;

/**
 * Taktik-Aufgaben: feste Auswahl aus der freien Lichess-Puzzle-Datenbank (CC0), liegt der App bei (data/puzzles.json).
 * Beim ersten Aufruf (und nach einem App-Update mit neuer Auswahl) wird sie in die Datenbank übernommen.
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
	public const LEVELS = ['leicht' => [400, 1200], 'mittel' => [1200, 1700], 'stark' => [1700, 2200], 'profi' => [2200, 3500]];

	public function __construct(
		private IDBConnection $db,
		private IAppConfig $config,
	) {
	}

	private function file(): string {
		return __DIR__ . '/../../data/puzzles.json';
	}

	/** @return int Anzahl Aufgaben */
	public function ensureLoaded(): int {
		$f = $this->file();
		$ver = is_file($f) ? (string)filemtime($f) . ':' . filesize($f) : '';
		if ($ver !== '' && $this->config->getValueString('schachtrainer', 'puzzles_ver', '') !== $ver) {
			$rows = json_decode((string)file_get_contents($f), true) ?: [];
			$this->db->beginTransaction();
			try {
				$this->db->getQueryBuilder()->delete('st_puzzles')->executeStatement();
				foreach ($rows as $r) {
					if (!is_array($r) || count($r) < 5) {
						continue;
					}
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
				$this->db->commit();
			} catch (\Throwable $e) {
				$this->db->rollBack();
				throw $e;
			}
			$this->config->setValueString('schachtrainer', 'puzzles_ver', $ver);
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

	/** Zufällige, noch nicht bearbeitete Aufgabe im Wertungsbereich. */
	public function pick(string $uid, string $theme, int $lo, int $hi): ?array {
		$qb = $this->db->getQueryBuilder();
		$qb->select('pid')->from('st_pres')->where($qb->expr()->eq('user_id', $qb->createNamedParameter($uid)));
		$done = array_flip($qb->executeQuery()->fetchAll(\PDO::FETCH_COLUMN));

		$qb = $this->db->getQueryBuilder();
		$qb->select('id', 'fen', 'moves', 'rating', 'themes')->from('st_puzzles')
			->where($qb->expr()->gte('rating', $qb->createNamedParameter($lo, IQueryBuilder::PARAM_INT)))
			->andWhere($qb->expr()->lte('rating', $qb->createNamedParameter($hi, IQueryBuilder::PARAM_INT)));
		if ($theme !== '') {
			$qb->andWhere($qb->expr()->like('themes', $qb->createNamedParameter('%' . $this->db->escapeLikeParameter($theme) . '%')));
		}
		$rows = array_values(array_filter($qb->executeQuery()->fetchAll(), function ($r) use ($done, $theme) {
			return !in_array($r['id'], self::RESERVED, true) && !isset($done[$r['id']]) && ($theme === '' || in_array($theme, explode(' ', $r['themes']), true));
		}));
		return $rows ? $rows[random_int(0, count($rows) - 1)] : null;
	}
}
