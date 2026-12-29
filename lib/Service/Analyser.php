<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Service;

use OCP\DB\QueryBuilder\IQueryBuilder;
use OCP\IAppConfig;
use OCP\IDBConnection;
use Psr\Log\LoggerInterface;

/**
 * Wertet importierte Partien auf dem Server mit Stockfish aus (Fehler je Spielphase, Genauigkeit)
 * und speichert das Ergebnis als Zusammenfassung – gebraucht vom Trainer-Reiter.
 */
class Analyser {
	/** Höchstens so viele auffällige Züge je Partie länger rechnen. */
	private const RECHECK = 8;

	public function __construct(
		private IDBConnection $db,
		private LoggerInterface $logger,
		private IAppConfig $config,
		private Engine $engine,
		private Tablebase $tablebase,
	) {
	}

	public function sfPath(): string {
		return $this->config->getValueString('schachtrainer', 'sf_path', '');
	}

	public function movetime(): int {
		return max(50, min(1000, $this->config->getValueInt('schachtrainer', 'analysis_ms', 120)));
	}

	public function budget(): int {
		return max(30, min(280, $this->config->getValueInt('schachtrainer', 'analysis_budget', 240)));
	}

	/** off = abgeschaltet, local = Stockfish auf diesem Server, engine = Schachtrainer Engine, none = nichts da */
	public function backend(): string {
		if ($this->config->getValueString('schachtrainer', 'analysis', 'on') !== 'on') {
			return 'off';
		}
		if (Stockfish::available($this->sfPath())) {
			return 'local';
		}
		return $this->engine->configured() ? 'engine' : 'none';
	}

	/** Nur bekannte Zahlenfelder einer Partie-Zusammenfassung übernehmen. */
	public static function clean($s): ?array {
		if (!is_array($s)) {
			return null;
		}
		$o = [];
		foreach (['blun', 'mist', 'inacc', 'mmate', 'acc', 'acpl', 'pz', 'ok', 'retry', 'fail', 'book'] as $k) {
			if (isset($s[$k]) && is_numeric($s[$k])) {
				$o[$k] = max(0, min(10000, (int)$s[$k]));
			}
		}
		if (isset($s['ph']) && is_array($s['ph'])) {
			foreach (['o', 'm', 'e'] as $k) {
				if (isset($s['ph'][$k]) && is_array($s['ph'][$k]) && count($s['ph'][$k]) === 4) {
					$o['ph'][$k] = array_map(fn ($x) => max(0, min(1000, (int)$x)), array_values($s['ph'][$k]));
				}
			}
		}
		$diag = $s['mot2'] ?? null;
		if (is_array($diag) && ($diag['v'] ?? null) === 1 && is_array($diag['events'] ?? null)) {
			$moves = min(500, max(0, (int)($diag['moves'] ?? 0)));
			$events = [];
			foreach (array_slice($diag['events'], 0, $moves) as $e) {
				if (!is_array($e) || !is_int($e['id'] ?? null) || $e['id'] < 0 || $e['id'] > 48
					|| !is_int($e['ply'] ?? null) || $e['ply'] < 0 || $e['ply'] > 999) {
					continue;
				}
				$events[$e['ply']] = ['id' => $e['id'], 'ply' => $e['ply'],
					'loss' => min(20000, max(0, (int)($e['loss'] ?? 0))),
					'pressure' => in_array($e['pressure'] ?? null, [0, 1], true) ? $e['pressure'] : null];
			}
			$o['mot2'] = ['v' => 1, 'moves' => $moves, 'events' => array_values($events)];
		}
		if (isset($s['mot']) && is_array($s['mot'])) {
			foreach (['hang', 'mate', 'mated', 'other'] as $k) {
				$o['mot'][$k] = max(0, min(1000, (int)($s['mot'][$k] ?? 0)));
			}
		}
		if (isset($s['ex']) && is_array($s['ex'])) {
			$o['ex'] = [];
			foreach (array_slice($s['ex'], 0, 12) as $e) {
				$u = '/^[a-h][1-8][a-h][1-8][qrbn]?$/';
				if (is_array($e) && in_array($e['t'] ?? '', ['hang', 'mate', 'mated', 'other'], true)
					&& is_string($e['fen'] ?? null) && preg_match('#^[1-8pnbrqkPNBRQK/]+ [wb] [KQkq-]+ [a-h1-8-]+ \d+ \d+$#', $e['fen'])
					&& preg_match($u, (string)($e['pre'] ?? '')) && preg_match($u, (string)($e['best'] ?? '')) && preg_match($u, (string)($e['mine'] ?? ''))) {
					$reply = is_string($e['reply'] ?? null) && preg_match($u, $e['reply']) ? ['reply' => $e['reply']] : [];
					$line = self::line($e['line'] ?? null, $e['best']);
					if ($line !== null) {
						// Nur mit der ganzen Zugfolge gilt eine Lösung als nachgeprüft.
						$reply += ['line' => $line] + (empty($e['ok']) ? [] : ['ok' => 1]);
					}
					$o['ex'][] = $reply + ['t' => $e['t'], 'ply' => (int)($e['ply'] ?? 0), 'fen' => $e['fen'], 'pre' => $e['pre'], 'best' => $e['best'], 'mine' => $e['mine'], 'loss' => (int)($e['loss'] ?? 0)];
				}
			}
		}
		if (!empty($s['exv'])) {
			$o['exv'] = 1;
		}
		// 1.70.0: Gelegenheiten je Fehlerart [Anzahl, genutzt] aus der Analyse im Browser.
		if (isset($s['occ']) && is_array($s['occ'])) {
			foreach (['hang', 'mate', 'mated'] as $k) {
				$v = $s['occ'][$k] ?? null;
				if (is_array($v) && count($v) === 2 && is_numeric($v[0] ?? null) && is_numeric($v[1] ?? null)) {
					$n = max(0, min(1000, (int)$v[0]));
					$o['occ'][$k] = [$n, max(0, min($n, (int)$v[1]))];
				}
			}
		}
		if (in_array($s['src'] ?? '', ['lichess', 'quick', 'app', 'server'], true)) {
			$o['src'] = $s['src'];
		}
		return isset($o['blun']) ? $o : null;
	}

	/** Die Zugfolge der Lösung als Text, höchstens zwölf Züge. Sie muss mit dem besten Zug beginnen. */
	private static function line($line, string $best): ?string {
		return is_string($line) && strlen($line) < 72 && preg_match('/^[a-h][1-8][a-h][1-8][qrbn]?(?: [a-h][1-8][a-h][1-8][qrbn]?){0,11}$/D', $line)
			&& explode(' ', $line)[0] === $best ? $line : null;
	}

	/**
	 * Ergebnis einer Nachprüfung in eine Zusammenfassung übernehmen: Was nicht stimmt, verschwindet, der Rest wird berichtigt.
	 * @param array<int,mixed> $res je Halbzug false (kein Fehler) oder ['best' => Zug, 'line' => Zugfolge]
	 */
	public static function applyCheck(array $s, array $res): array {
		$ex = [];
		foreach (is_array($s['ex'] ?? null) ? $s['ex'] : [] as $e) {
			$r = $res[(int)($e['ply'] ?? -1)] ?? null;
			if ($r === false) {
				continue;
			}
			$line = is_array($r) && is_string($r['best'] ?? null) ? self::line($r['line'] ?? null, $r['best']) : null;
			$ex[] = $line === null ? $e : ['best' => $r['best'], 'line' => $line, 'ok' => 1] + $e;
		}
		$s['ex'] = $ex;
		return $s;
	}

	/** Gewinnchance −1 … 1 aus Sicht von Weiß (wie im Browser). */
	private static function wc(array $e): float {
		if ($e['mate'] !== null) {
			if ($e['mate'] === 0) {
				return -1.0 * $e['stm'];
			}
			return $e['mate'] > 0 ? 1.0 : -1.0;
		}
		$c = max(-2000, min(2000, (int)($e['cp'] ?? 0)));
		return 2 / (1 + exp(-0.00368208 * $c)) - 1;
	}

	private static function mateFor(?array $e, string $c): bool {
		return $e !== null && $e['mate'] !== null && $e['mate'] !== 0 && ($c === 'w' ? $e['mate'] > 0 : $e['mate'] < 0);
	}

	/** Figur (Buchstabe wie im FEN) auf einem Feld, z. B. 'e4'. */
	private static function pieceAt(string $fen, string $sq): ?string {
		$rows = explode('/', explode(' ', $fen)[0]);
		$r = 8 - (int)$sq[1];
		$f = ord($sq[0]) - 97;
		if (!isset($rows[$r])) {
			return null;
		}
		$c = 0;
		foreach (str_split($rows[$r]) as $ch) {
			if (ctype_digit($ch)) {
				$c += (int)$ch;
				continue;
			}
			if ($c === $f) {
				return $ch;
			}
			$c++;
		}
		return null;
	}

	/** Exaktes Urteil als Bewertung aus Sicht von Weiß. */
	private static function exact(int $value, int $sg, array $old, ?string $best): array {
		return ['cp' => 1500 * $value * $sg, 'mate' => null, 'over' => false, 'stm' => $old['stm'], 'best' => $best];
	}

	/**
	 * Auffällige eigene Züge vor der Einordnung nachprüfen: Endspiele exakt, alles andere mit mehr Rechenzeit.
	 * So wird aus einer flüchtigen Rechnung keine falsche Übung.
	 * @param string[] $uci
	 */
	private function recheck(Stockfish $sf, array $uci, string $my, array $ev): array {
		$sg = $my === 'w' ? 1 : -1;
		$opp = $my === 'w' ? 'b' : 'w';
		$odd = [];
		for ($i = $my === 'w' ? 0 : 1; $i < count($uci); $i += 2) {
			if ($ev[$i] === null || $ev[$i + 1] === null) {
				continue;
			}
			$d = $sg * (self::wc($ev[$i]) - self::wc($ev[$i + 1]));
			if ($d >= 0.1 || (self::mateFor($ev[$i], $my) && !self::mateFor($ev[$i + 1], $my) && $ev[$i + 1]['mate'] !== 0)) {
				$odd[$i] = $d;
			}
		}
		arsort($odd);
		$ms = min(1000, 6 * $this->movetime());
		$deep = $ms >= 2 * $this->movetime() ? self::RECHECK : 0;
		foreach (array_slice(array_keys($odd), 0, 12) as $i) {
			[$a, $b] = [$ev[$i], $ev[$i + 1]];
			$fen = $i >= 20 ? $sf->fen(array_slice($uci, 0, $i)) : null;
			$tb = $fen ? $this->tablebase->ask($fen, $uci[$i]) : null;
			if ($tb !== null) {
				// Ein kurzes Matt zu übersehen bleibt lehrreich, auch wenn die Stellung gewonnen bleibt.
				$short = self::mateFor($a, $my) && (abs($a['mate']) <= 3 || $tb['after'] < 1);
				if ($short) {
					$ev[$i]['deep'] = true;
				} else {
					$ev[$i] = self::exact($tb['before'], $sg, $a, in_array($a['best'], $tb['best'], true) ? $a['best'] : $tb['best'][0]);
				}
				if ($b['mate'] !== 0 && !(self::mateFor($b, $opp) && $tb['after'] === -1)) {
					$ev[$i + 1] = self::exact($tb['after'], $sg, $b, $b['best']);
				}
			} elseif ($deep-- > 0) {
				$ev[$i] = $sf->evaluate(array_slice($uci, 0, $i), $ms) ?? $a;
				$ev[$i]['deep'] = true;
				$ev[$i + 1] = $sf->evaluate(array_slice($uci, 0, $i + 1), $ms) ?? $b;
			}
		}
		return $ev;
	}

	/** @param string[] $uci */
	public function analyseGame(Stockfish $sf, array $uci, string $my): ?array {
		$uci = array_slice($uci, 0, 160);
		$n = count($uci);
		if ($n < 4) {
			return null;
		}
		$ev = [];
		for ($i = 0; $i <= $n; $i++) {
			$ev[$i] = $sf->evaluate(array_slice($uci, 0, $i), $this->movetime());
		}
		$ev = $this->recheck($sf, $uci, $my, $ev);
		$ph = ['o' => [0, 0, 0, 0], 'm' => [0, 0, 0, 0], 'e' => [0, 0, 0, 0]];
		$s = ['blun' => 0, 'mist' => 0, 'inacc' => 0, 'mmate' => 0];
		$mot = ['hang' => 0, 'mate' => 0, 'mated' => 0, 'other' => 0];
		$ex = [];
		$acc = [];
		$sg = $my === 'w' ? 1 : -1;
		for ($i = 0; $i < $n; $i++) {
			if (($i % 2 === 0) !== ($my === 'w')) {
				continue;
			}
			$a = $ev[$i];
			$b = $ev[$i + 1];
			if ($a === null || $b === null) {
				continue;
			}
			$k = 'o';
			if ($i >= 20) {
				$fen = $sf->fen(array_slice($uci, 0, $i));
				$board = $fen ? explode(' ', $fen)[0] : '';
				$k = preg_match_all('/[qrbnQRBN]/', $board) <= 6 ? 'e' : 'm';
			}
			$ph[$k][3]++;
			$d = $sg * (self::wc($a) - self::wc($b));
			$miss = self::mateFor($a, $my) && !self::mateFor($b, $my) && $b['mate'] !== 0;
			$type = null;
			if ($miss) {
				$mot['mate']++;
				$type = 'mate';
			} elseif ($d >= 0.2) {
				// Welche Art Fehler? Gegner hat Matt – Figur hängt – sonst ein taktischer Schlag
				$opp = $my === 'w' ? 'b' : 'w';
				if (self::mateFor($b, $opp)) {
					$mot['mated']++;
					$type = 'mated';
				} else {
					$fa = $b['best'] ? $sf->fen(array_slice($uci, 0, $i + 1)) : null;
					$pc = $fa ? self::pieceAt($fa, substr($b['best'], 2, 2)) : null;
					$mine = $pc !== null && ($my === 'w' ? ctype_upper($pc) : ctype_lower($pc));
					$type = 'other';
					if ($mine && str_contains('qrbn', strtolower($pc))) {
						$before = $sf->fen(array_slice($uci, 0, $i));
						$line = array_slice($uci, 0, $i + 1);
						$line[] = $b['best'];
						// Kein eigener Schlag davor und kein legaler Rückschlag danach.
						if ($before && preg_match_all('/[a-zA-Z]/', explode(' ', $before)[0]) === preg_match_all('/[a-zA-Z]/', explode(' ', $fa)[0])
							&& $sf->canRecapture($line, substr($b['best'], 2, 2)) === false) {
							$type = 'hang';
						}
					}
					$mot[$type]++;
				}
			}
			// Stellung für „Deine Fehler üben“: vor dem letzten Gegnerzug, Lösung = Gegnerzug + bester Zug
			if ($type !== null && $i >= 1 && $a['best'] && $a['best'] !== $uci[$i] && count($ex) < 12) {
				$fp = $sf->fen(array_slice($uci, 0, $i - 1));
				if ($fp) {
					$line = ($a['pv'][0] ?? '') === $a['best'] ? ['line' => implode(' ', $a['pv'])] + (empty($a['deep']) ? [] : ['ok' => 1]) : [];
					$ex[] = $line + ['t' => $type, 'ply' => $i, 'fen' => $fp, 'pre' => $uci[$i - 1], 'best' => $a['best'], 'mine' => $uci[$i], 'reply' => $b['best'] ?? null, 'loss' => (int)round(max(0, $d) * 50)];
				}
			}
			if ($miss) {
				$s['mmate']++;
				$ph[$k][0]++;
			} elseif ($d >= 0.3) {
				$s['blun']++;
				$ph[$k][0]++;
			} elseif ($d >= 0.2) {
				$s['mist']++;
				$ph[$k][1]++;
			} elseif ($d >= 0.1) {
				$s['inacc']++;
				$ph[$k][2]++;
			}
			$acc[] = max(0, min(100, 103.1668 * exp(-0.04354 * max(0, $d) * 50) - 3.1669));
		}
		$s['ph'] = $ph;
		$s['mot'] = $mot;
		$s['ex'] = $ex;
		if ($acc) {
			$s['acc'] = (int)round(array_sum($acc) / count($acc));
		}
		$s['src'] = 'server';
		return $s;
	}

	private function openQuery(): IQueryBuilder {
		$qb = $this->db->getQueryBuilder();
		$qb->from('st_games')
			->where($qb->expr()->orX(
				$qb->expr()->isNull('summary'),
				// ältere Auswertungen (Server, Lichess) ohne Fehlerarten einmal nachholen
				$qb->expr()->andX(
					$qb->expr()->orX(
						$qb->expr()->like('summary', $qb->createNamedParameter('%"src":"server"%')),
						$qb->expr()->like('summary', $qb->createNamedParameter('%"src":"lichess"%')),
					),
					$qb->expr()->notLike('summary', $qb->createNamedParameter('%"ex":%')),
					$qb->expr()->isNotNull('uci'),
				),
			))
			->andWhere($qb->expr()->isNotNull('my_color'))
			->andWhere($qb->expr()->isNotNull('uci'));
		return $qb;
	}

	/** Benutzer mit offenen, auswertbaren Partien. */
	public function usersWithWork(int $limit = 20): array {
		$qb = $this->openQuery();
		$qb->selectDistinct('user_id')->setMaxResults($limit);
		return array_column($qb->executeQuery()->fetchAll(), 'user_id');
	}

	/**
	 * Wertet Partien eines Benutzers aus, bis $max Partien oder die Zeit erreicht sind.
	 * @return array{done:int,error:?string}
	 */
	public function step(string $uid, int $max, float $seconds): array {
		$be = $this->backend();
		if ($be === 'off' || $be === 'none') {
			return ['done' => 0, 'error' => $be === 'off' ? 'off' : 'nosf'];
		}
		$end = microtime(true) + $seconds;
		$qb = $this->openQuery();
		$qb->select('id', 'uci', 'my_color')->andWhere($qb->expr()->eq('user_id', $qb->createNamedParameter($uid)))
			->orderBy('played_at', 'DESC')->setMaxResults($max);
		$rows = $qb->executeQuery()->fetchAll();
		if (!$rows) {
			return ['done' => 0, 'error' => null];
		}
		$sf = null;
		if ($be === 'local') {
			$sf = new Stockfish($this->sfPath());
			if (!$sf->open()) {
				return ['done' => 0, 'error' => 'nosf'];
			}
		}
		$done = 0;
		try {
			foreach ($rows as $r) {
				if (microtime(true) >= $end) {
					break;
				}
				if ($sf !== null) {
					$uci = preg_split('/\s+/', trim((string)$r['uci'])) ?: [];
					$sum = $this->analyseGame($sf, $uci, (string)$r['my_color']) ?? ['err' => 1];
				} else {
					[$code, $j] = $this->engine->call('POST', '/engine/v1/analyse', ['uci' => trim((string)$r['uci']), 'color' => (string)$r['my_color'], 'ms' => $this->movetime(), 'tb' => Tablebase::enabled($this->config)], 150, $uid);
					if ($code === 422 || $code === 400) {
						$sum = ['err' => 1];
					} elseif ($code !== 200 || ($sum = self::clean($j)) === null) {
						return ['done' => $done, 'error' => 'engine'];
					}
				}
				$u = $this->db->getQueryBuilder();
				$u->update('st_games')->set('summary', $u->createNamedParameter(json_encode($sum)))
					->where($u->expr()->eq('id', $u->createNamedParameter((int)$r['id'], IQueryBuilder::PARAM_INT)));
				$u->executeStatement();
				$done++;
			}
		} catch (\Throwable $e) {
			$this->logger->warning('Schachtrainer: Auswertung fehlgeschlagen: ' . $e->getMessage(), ['app' => 'schachtrainer']);
		} finally {
			$sf?->close();
		}
		return ['done' => $done, 'error' => null];
	}

	/**
	 * Gespeicherte Lösungen einer Partie länger nachrechnen. Dieselben Grenzen wie mistPruefen im Browser (10c-loesungsweg.js).
	 * @param string[] $uci
	 * @param array $ex Einträge aus der Zusammenfassung
	 * @return array<int,mixed> für applyCheck
	 */
	public function checkExamples(Stockfish $sf, array $uci, string $my, array $ex, int $ms): array {
		$sg = $my === 'w' ? 1 : -1;
		$lost = fn (array $a, array $b, float $limit) => $sg * (self::wc($a) - self::wc($b)) >= $limit
			|| (self::mateFor($a, $my) && !self::mateFor($b, $my) && $b['mate'] !== 0);
		$out = [];
		foreach ($ex as $e) {
			$i = (int)($e['ply'] ?? -1);
			// Passt die Zugfolge der Partie nicht mehr, bleibt der Eintrag, wie er ist.
			if ($i < 1 || ($uci[$i] ?? null) !== ($e['mine'] ?? '') || ($uci[$i - 1] ?? null) !== ($e['pre'] ?? '')) {
				continue;
			}
			$before = array_slice($uci, 0, $i);
			$a = $sf->evaluate($before, $ms);
			$m = $sf->evaluate([...$before, $uci[$i]], $ms);
			if ($a === null || $m === null || empty($a['pv'])) {
				continue;
			}
			if (!$lost($a, $m, 0.1)) {
				$out[$i] = false;
				continue;
			}
			$pv = $a['pv'];
			if ($a['best'] !== $e['best']) {
				$b = $sf->evaluate([...$before, $e['best']], $ms);
				if ($b === null) {
					continue;
				}
				// Die gespeicherte Lösung ist etwa gleich gut: Sie bleibt, mit ihrer eigenen Fortsetzung.
				if (!$lost($a, $b, 0.08)) {
					$pv = array_slice([$e['best'], ...$b['pv']], 0, 12);
				}
			}
			$out[$i] = ['best' => $pv[0], 'line' => implode(' ', $pv)];
		}
		return $out;
	}

	/** Schon gespeicherte Fehler nach und nach länger nachrechnen, solange Zeit bleibt. Gibt die Zahl der geprüften Partien zurück. */
	public function checkStored(float $seconds): int {
		$be = $this->backend();
		if (!in_array($be, ['local', 'engine'], true)) {
			return 0;
		}
		$end = microtime(true) + $seconds;
		$qb = $this->db->getQueryBuilder();
		$qb->select('id', 'user_id', 'uci', 'my_color')->from('st_games')
			->where($qb->expr()->like('summary', $qb->createNamedParameter('%"ex":[{%')))
			->andWhere($qb->expr()->notLike('summary', $qb->createNamedParameter('%"exv":1%')))
			->andWhere($qb->expr()->isNotNull('uci'))
			->orderBy('played_at', 'DESC')->setMaxResults(40);
		$ms = min(1000, 6 * $this->movetime());
		$sf = null;
		$done = 0;
		try {
			foreach ($qb->executeQuery()->fetchAll() as $r) {
				// Höchstens zwölf Stellungen mit je drei Rechnungen
				if ($end - microtime(true) < 40 * $ms / 1000) {
					break;
				}
				$uci = trim((string)$r['uci']);
				$my = (string)$r['my_color'];
				$ex = $this->summary((int)$r['id'])['ex'] ?? [];
				$open = array_values(array_filter($ex, fn ($e) => empty($e['ok'])));
				if (!$open) {
					$res = [];
				} elseif ($be === 'local') {
					if ($sf === null) {
						$sf = new Stockfish($this->sfPath());
						if (!$sf->open()) {
							return $done;
						}
					}
					$res = $this->checkExamples($sf, preg_split('/\s+/', $uci) ?: [], $my, $open, $ms);
				} else {
					$ask = array_map(fn ($e) => ['ply' => (int)$e['ply'], 'best' => $e['best']], $open);
					[$code, $j] = $this->engine->call('POST', '/engine/v1/check', ['uci' => $uci, 'color' => $my, 'ex' => $ask, 'ms' => $ms], 150, (string)$r['user_id']);
					// Eine ältere Engine kennt die Frage noch nicht. Dann prüft der Browser vor jeder Aufgabe.
					if (!in_array($code, [200, 400, 422], true)) {
						return $done;
					}
					$res = $code === 200 && is_array($j['ex'] ?? null) ? $j['ex'] : [];
				}
				$this->saveCheck((int)$r['id'], $res, true);
				$done++;
			}
		} catch (\Throwable $e) {
			$this->logger->warning('Schachtrainer: Nachprüfen fehlgeschlagen: ' . $e->getMessage(), ['app' => 'schachtrainer']);
		} finally {
			$sf?->close();
		}
		return $done;
	}

	private function summary(int $id): array {
		$qb = $this->db->getQueryBuilder();
		$qb->select('summary')->from('st_games')->where($qb->expr()->eq('id', $qb->createNamedParameter($id, IQueryBuilder::PARAM_INT)));
		$s = json_decode((string)($qb->executeQuery()->fetchAll()[0]['summary'] ?? ''), true);
		return is_array($s) ? $s : [];
	}

	/** Frisch lesen und gleich schreiben: Was inzwischen in der Partie dazukam, bleibt erhalten. */
	public function saveCheck(int $id, array $res, bool $all = false): void {
		$s = $this->summary($id);
		if (!isset($s['ex'])) {
			return;
		}
		$s = self::applyCheck($s, $res);
		if ($all) {
			$s['exv'] = 1;
		}
		$qb = $this->db->getQueryBuilder();
		$qb->update('st_games')->set('summary', $qb->createNamedParameter(json_encode($s)))
			->where($qb->expr()->eq('id', $qb->createNamedParameter($id, IQueryBuilder::PARAM_INT)));
		$qb->executeStatement();
	}
}
