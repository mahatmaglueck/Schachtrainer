<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Service;

use OCP\DB\QueryBuilder\IQueryBuilder;
use OCP\IDBConnection;
use Psr\Log\LoggerInterface;

/**
 * Menschlichkeit: Wie menschlich waren die letzten Partien? Läuft leise nach der Auswertung. Ein Hinweis, kein Beweis.
 *
 * Gezählt werden nur schwierige Stellungen: nach der Eröffnung, noch offen, mit einem klar besten Zug.
 * Wer dort fast immer die erste Wahl der Engine trifft, spielt nicht wie ein Mensch. Ein gedrosselter Bot fällt
 * andersherum auf: Er schlägt nicht zurück, wo es jeder Mensch täte. Die Grenzen sind an echten Turnierpartien
 * von 1000 bis 2600 Elo gemessen, siehe docs/menschlichkeit.md.
 */
class Humanness {
	/** Halbzüge, die zählen: Davor ist Eröffnungswissen, danach meist Technik. */
	private const FROM = 16;
	private const TO = 86;
	/** Eine Partie allein sagt nichts. Der Wert gilt für die letzten zehn, frühestens nach sechs. */
	public const WINDOW = 10;
	public const NEED = 6;
	private const NEED_MOVES = 40;
	/** Bei Bots steht kein Ruf auf dem Spiel, dort reichen drei. Die Mindestzahl an Stellungen gilt auch hier. */
	public const NEED_BOT = 3;
	/** So viele der neuesten Partien je Benutzer werden geprüft. */
	private const KEEP = 40;
	/** Dazu die neuesten Partien gegen jeden Bot, auch wenn sie länger her sind. */
	private const KEEP_BOT = 5;

	public function __construct(
		private IDBConnection $db,
		private LoggerInterface $logger,
		private Analyser $analyser,
		private Engine $engine,
	) {
	}

	/** Gewinnchance −1 … 1 für die Seite am Zug. */
	private static function chance(array $line): float {
		if ($line['mate'] !== null) {
			return $line['mate'] > 0 ? 1.0 : -1.0;
		}
		return 2 / (1 + exp(-0.00368208 * max(-2000, min(2000, (int)$line['cp'])))) - 1;
	}

	/**
	 * Zählt je Seite [schwierige Stellungen, davon erste Wahl der Engine, Rückschläge möglich, davon geschlagen].
	 * @param string[] $uci
	 * @param callable(string[]):?array $lines die vier besten Züge einer Stellung
	 * @return array{w:int[],b:int[]}
	 */
	public static function count(array $uci, callable $lines): array {
		$out = ['w' => [0, 0, 0, 0], 'b' => [0, 0, 0, 0]];
		for ($i = self::FROM, $n = min(count($uci), self::TO); $i < $n; $i++) {
			$l = $lines(array_slice($uci, 0, $i));
			if (!is_array($l) || count($l) < 4) {
				continue;
			}
			$best = self::chance($l[0]);
			if (abs($best) > 0.75 || $best - self::chance($l[1]) < 0.02) {
				continue;
			}
			$k = substr($l[0]['uci'], 2, 2) === substr($uci[$i - 1], 2, 2) ? 2 : 0;
			$side = $i % 2 === 0 ? 'w' : 'b';
			$out[$side][$k]++;
			$out[$side][$k + 1] += $l[0]['uci'] === $uci[$i] ? 1 : 0;
		}
		return $out;
	}

	/**
	 * Prozent aus den letzten Partien. Wenige Stellungen ziehen zum menschlichen Mittel, damit Zufall nicht zählt.
	 * @param list<int[]> $games je Partie die vier Zahlen aus count()
	 */
	public static function percent(array $games): int {
		[$n, $hit, $rn, $rhit] = array_map(fn ($k) => array_sum(array_column($games, $k)), [0, 1, 2, 3]);
		$q = ($hit + 0.47 * 6) / ($n + 6);
		$r = ($rhit + 0.84 * 6) / ($rn + 6);
		return (int)round(100 * (1 - min(1, max(0, ($q - 0.65) / 0.23, (0.70 - $r) / 0.30))));
	}

	/**
	 * Verlauf, älteste Partie zuerst. now fehlt, solange es zu wenig Partien sind.
	 * @param list<array> $rows Zeilen aus st_human
	 * @return array{games:int,now:?int,line:int[]}
	 */
	public static function course(array $rows, int $need = self::NEED): array {
		$g = [];
		foreach ($rows as $r) {
			$v = [(int)$r['n'], (int)$r['hit'], (int)$r['rn'], (int)$r['rhit']];
			if ($v[0] + $v[2] > 0) {
				$g[] = $v;
			}
		}
		$line = [];
		for ($i = 3; $i <= count($g); $i++) {
			$line[] = self::percent(array_slice($g, max(0, $i - self::WINDOW), min($i, self::WINDOW)));
		}
		$last = array_slice($g, -self::WINDOW);
		$enough = count($g) >= $need && array_sum(array_column($last, 0)) + array_sum(array_column($last, 2)) >= self::NEED_MOVES;
		return ['games' => count($g), 'now' => $enough ? end($line) : null, 'line' => array_slice($line, -30)];
	}

	/**
	 * Eine Zahl je Spieler, für ihn und alle anderen dieselbe: aus den Partien gegen andere hier. Reichen die nicht, zählen alle
	 * eigenen Partien. Wer genug Partien gegen andere hat, kann damit also keine Partien mit Hilfe überdecken.
	 * @param list<array> $rows Zeilen aus st_human mit src, älteste zuerst
	 */
	public static function player(array $rows): array {
		$m = self::course(array_values(array_filter($rows, fn ($r) => $r['src'] === 'm')));
		return $m['now'] !== null ? $m : self::course($rows);
	}

	/** Name des Bots aus „Lotte (≈1050)“. Andere Gegner sind keine Bots. */
	public static function bot(array $game): ?string {
		$opp = (string)($game['my_color'] === 'w' ? $game['black'] : $game['white']);
		$p = strpos($opp, ' (≈');
		return $game['source'] === 'trainer' && $p ? mb_substr(mb_strtolower(substr($opp, 0, $p)), 0, 64) : null;
	}

	/** Eigener Verlauf, der jedes Bots aus den eigenen Partien und der Wert aller Mitspieler. */
	public function own(string $uid): array {
		$q = $this->db->getQueryBuilder();
		$q->select('who', 'src', 'n', 'hit', 'rn', 'rhit')->from('st_human')
			->where($q->expr()->eq('user_id', $q->createNamedParameter($uid)))
			->orderBy('played', 'DESC')->addOrderBy('id', 'DESC')->setMaxResults(1000);
		$by = [];
		foreach (array_reverse($q->executeQuery()->fetchAll()) as $r) {
			$by[(string)$r['who']][] = $r;
		}
		$me = self::player($by[''] ?? []);
		unset($by['']);
		return ['need' => self::NEED, 'needBot' => self::NEED_BOT, 'me' => $me, 'bots' => (object)array_map(fn ($rows) => self::course($rows, self::NEED_BOT), $by),
			'people' => (object)$this->shown($this->partners($uid))];
	}

	/**
	 * Der Wert, den alle sehen, siehe player(). Wer noch zu wenig Partien hat, fehlt.
	 * @param string[] $uids
	 * @return array<string,int>
	 */
	public function shown(array $uids): array {
		$out = [];
		foreach (array_chunk(array_values(array_unique($uids)), 200) as $part) {
			$q = $this->db->getQueryBuilder();
			$q->select('user_id', 'src', 'n', 'hit', 'rn', 'rhit')->from('st_human')
				->where($q->expr()->in('user_id', $q->createNamedParameter($part, IQueryBuilder::PARAM_STR_ARRAY)))
				->andWhere($q->expr()->eq('who', $q->createNamedParameter('')))
				->orderBy('played', 'DESC')->addOrderBy('id', 'DESC')->setMaxResults(40000);
			$by = $n = [];
			foreach ($q->executeQuery()->fetchAll() as $r) {
				$k = $r['user_id'] . ' ' . $r['src'];
				if (($n[$k] = ($n[$k] ?? 0) + 1) <= self::KEEP) {
					$by[$r['user_id']][] = $r;
				}
			}
			foreach ($by as $uid => $rows) {
				$now = self::player(array_reverse($rows))['now'];
				if ($now !== null) {
					$out[(string)$uid] = $now;
				}
			}
		}
		return $out;
	}

	/** @return string[] der Benutzer selbst und alle, mit denen er hier spielt oder gespielt hat */
	private function partners(string $uid): array {
		$out = [$uid];
		foreach (['white' => 'black', 'black' => 'white'] as $mine => $other) {
			$q = $this->db->getQueryBuilder();
			$q->selectDistinct($other)->from('st_matches')->where($q->expr()->eq($mine, $q->createNamedParameter($uid)))->setMaxResults(500);
			array_push($out, ...array_column($q->executeQuery()->fetchAll(), $other));
		}
		return array_values(array_diff($out, ['', '*', Matches::GONE]));
	}

	/** Prüft neue Partien, bis die Zeit um ist. Gibt die Zahl der geprüften Partien zurück. */
	public function step(float $seconds): int {
		$end = microtime(true) + $seconds;
		$be = $this->analyser->backend();
		if (!in_array($be, ['local', 'engine'], true)) {
			return 0;
		}
		$sf = null;
		$done = 0;
		try {
			foreach ($this->open() as $job) {
				if (microtime(true) > $end - 15) {
					break;
				}
				if ($be === 'local' && $sf === null) {
					$sf = new Stockfish($this->analyser->sfPath());
					if (!$sf->open()) {
						break;
					}
				}
				$c = $this->look($sf, $job);
				if ($c === null) {
					break;
				}
				foreach ($job['sides'] as $side => [$uid, $who]) {
					$this->save($uid, $who, $job, $c[$side]);
				}
				$done++;
			}
		} catch (\Throwable $e) {
			$this->logger->warning('Schachtrainer: Menschlichkeit nicht geprüft: ' . $e->getMessage(), ['app' => 'schachtrainer']);
		} finally {
			$sf?->close();
		}
		return $done;
	}

	/** Null heißt: Die Engine antwortet nicht oder kennt die Frage noch nicht. Dann beim nächsten Lauf wieder. */
	private function look(?Stockfish $sf, array $job): ?array {
		$zero = ['w' => [0, 0, 0, 0], 'b' => [0, 0, 0, 0]];
		$uci = preg_split('/\s+/', trim($job['uci'])) ?: [];
		if (count($uci) <= self::FROM) {
			return $zero;
		}
		$ms = min(200, $this->analyser->movetime());
		if ($sf !== null) {
			return self::count($uci, fn (array $m) => $sf->lines($m, $ms, 4));
		}
		$uid = reset($job['sides'])[0];
		[$code, $j] = $this->engine->call('POST', '/engine/v1/human', ['uci' => implode(' ', $uci), 'ms' => $ms], 150, $uid);
		if ($code === 400 || $code === 422) {
			return $zero;
		}
		if ($code !== 200) {
			return null;
		}
		foreach (['w', 'b'] as $s) {
			$zero[$s] = array_map(fn ($k) => max(0, min(200, (int)($j[$s][$k] ?? 0))), [0, 1, 2, 3]);
		}
		return $zero;
	}

	/** Offene Partien: erst die gegen andere auf dieser Nextcloud, dann die neuesten jedes Benutzers. */
	private function open(): \Generator {
		$q = $this->db->getQueryBuilder();
		$q->select('m.id', 'm.white', 'm.black', 'm.uci', 'm.updated')->from('st_matches', 'm')
			->leftJoin('m', 'st_human', 'h', $q->expr()->andX($q->expr()->eq('h.ref', 'm.id'), $q->expr()->eq('h.src', $q->createNamedParameter('m'))))
			->where($q->expr()->isNull('h.id'))->andWhere($q->expr()->eq('m.status', $q->createNamedParameter('done')))
			->andWhere($q->expr()->eq('m.neun', $q->createNamedParameter(MatchRules::NORMAL, IQueryBuilder::PARAM_INT)))
			->andWhere($q->expr()->isNotNull('m.uci'))->orderBy('m.updated', 'DESC')->setMaxResults(100);
		foreach ($q->executeQuery()->fetchAll() as $m) {
			$sides = [];
			foreach (['w' => $m['white'], 'b' => $m['black']] as $s => $uid) {
				if ($uid !== '' && $uid !== '*' && $uid !== Matches::GONE) {
					$sides[$s] = [(string)$uid, ''];
				}
			}
			if ($sides) {
				yield ['src' => 'm', 'ref' => (int)$m['id'], 'played' => (int)$m['updated'], 'uci' => (string)$m['uci'], 'sides' => $sides];
			}
		}
		$q = $this->db->getQueryBuilder();
		$q->selectDistinct('user_id')->from('st_games')->where($q->expr()->isNotNull('uci'));
		$users = array_column($q->executeQuery()->fetchAll(), 'user_id');
		shuffle($users);
		foreach ($users as $uid) {
			$q = $this->db->getQueryBuilder();
			$q->select('id', 'uci', 'source', 'white', 'black', 'my_color', 'played_at')->from('st_games')
				->where($q->expr()->eq('user_id', $q->createNamedParameter($uid)))
				->andWhere($q->expr()->isNotNull('uci'))->andWhere($q->expr()->isNotNull('my_color'))
				->andWhere($q->expr()->neq('source', $q->createNamedParameter('pgn')))->andWhere($q->expr()->neq('source', $q->createNamedParameter('duo')))
				->orderBy('played_at', 'DESC')->setMaxResults(self::KEEP);
			$games = $q->executeQuery()->fetchAll();
			$games = array_merge($games, $this->botGames((string)$uid, array_column($games, 'id')));
			$q = $this->db->getQueryBuilder();
			$q->select('ref')->from('st_human')->where($q->expr()->eq('user_id', $q->createNamedParameter($uid)))
				->andWhere($q->expr()->eq('src', $q->createNamedParameter('g')))
				->andWhere($q->expr()->in('ref', $q->createNamedParameter(array_map(fn ($g) => (int)$g['id'], $games) ?: [0], IQueryBuilder::PARAM_INT_ARRAY)));
			$known = array_flip(array_map('intval', array_column($q->executeQuery()->fetchAll(), 'ref')));
			foreach ($games as $g) {
				if (isset($known[(int)$g['id']])) {
					continue;
				}
				$sides = [$g['my_color'] => [(string)$uid, '']];
				if (($bot = self::bot($g)) !== null) {
					$sides[$g['my_color'] === 'w' ? 'b' : 'w'] = [(string)$uid, $bot];
				}
				yield ['src' => 'g', 'ref' => (int)$g['id'], 'played' => (int)$g['played_at'], 'uci' => (string)$g['uci'], 'sides' => $sides];
			}
		}
	}

	/** Ältere Partien, bis jeder Bot KEEP_BOT hat. Sonst käme ein Bot unter vielen Gegnern nie auf eine Zahl. */
	private function botGames(string $uid, array $have): array {
		$q = $this->db->getQueryBuilder();
		$q->select('id', 'uci', 'source', 'white', 'black', 'my_color', 'played_at')->from('st_games')
			->where($q->expr()->eq('user_id', $q->createNamedParameter($uid)))
			->andWhere($q->expr()->isNotNull('uci'))->andWhere($q->expr()->isNotNull('my_color'))
			->andWhere($q->expr()->eq('source', $q->createNamedParameter('trainer')))
			->orderBy('played_at', 'DESC')->setMaxResults(500);
		$have = array_flip(array_map('intval', $have));
		$n = $out = [];
		foreach ($q->executeQuery()->fetchAll() as $g) {
			$bot = self::bot($g);
			if ($bot !== null && ($n[$bot] = ($n[$bot] ?? 0) + 1) <= self::KEEP_BOT && !isset($have[(int)$g['id']])) {
				$out[] = $g;
			}
		}
		return $out;
	}

	private function save(string $uid, string $who, array $job, array $c): void {
		$q = $this->db->getQueryBuilder();
		$q->insert('st_human')->values([
			'user_id' => $q->createNamedParameter($uid), 'who' => $q->createNamedParameter($who),
			'src' => $q->createNamedParameter($job['src']), 'ref' => $q->createNamedParameter($job['ref'], IQueryBuilder::PARAM_INT),
			'played' => $q->createNamedParameter($job['played'], IQueryBuilder::PARAM_INT),
			'n' => $q->createNamedParameter($c[0], IQueryBuilder::PARAM_INT), 'hit' => $q->createNamedParameter($c[1], IQueryBuilder::PARAM_INT),
			'rn' => $q->createNamedParameter($c[2], IQueryBuilder::PARAM_INT), 'rhit' => $q->createNamedParameter($c[3], IQueryBuilder::PARAM_INT),
		]);
		$q->executeStatement();
	}

	/** Eine Partie wurde gelöscht. */
	public function forget(string $uid, int $game): void {
		$q = $this->db->getQueryBuilder();
		$q->delete('st_human')->where($q->expr()->eq('user_id', $q->createNamedParameter($uid)))
			->andWhere($q->expr()->eq('src', $q->createNamedParameter('g')))
			->andWhere($q->expr()->eq('ref', $q->createNamedParameter($game, IQueryBuilder::PARAM_INT)));
		$q->executeStatement();
	}
}
