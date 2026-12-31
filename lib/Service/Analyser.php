<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Service;

use OCP\DB\QueryBuilder\IQueryBuilder;
use OCP\IAppConfig;
use OCP\IDBConnection;
use Psr\Log\LoggerInterface;

/**
 * Wertet importierte Partien auf dem Server mit Stockfish aus (Fehler je Spielphase, Genauigkeit)
 * und speichert das Ergebnis: die Zusammenfassung für Profil und Übungen, dazu jede Stellung für das Analysebrett.
 */
class Analyser {
	/** Vor diesem Halbzug ist ein guter Zug meist Eröffnungswissen (SZ_AB in 21d-starkezuege.js). */
	private const THEORY = 10;
	/** Höchstens so viele auffällige Züge je Partie länger rechnen. */
	private const RECHECK = 8;
	/** So viele Züge speichert die App je Partie (uci). */
	private const MOVES = 300;
	/** Eine Partie, die sich nicht prüfen ließ, kommt frühestens nach sechs Stunden wieder dran. */
	private const CAUSES = ['rush', 'miss', 'calc', 'plan', 'wert', 'nach', 'zeit', 'offen'];
	private const LATER = 21600;
	/** Schon gezählte Partien bekommen nachträglich jede Stellung bewertet, wenn sie jünger als ein Jahr sind. */
	private const RECENT = 31536000;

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
		if (is_array($s['why']['e'] ?? null)) {
			$o['why'] = ['v' => 1] + self::cleanIndex($s['why']) + ['e' => self::cleanWhy($s['why']['e'])]
				+ (is_array($s['why']['l'] ?? null) ? ['l' => self::cleanPraise($s['why']['l'])] : []);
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
					&& is_string($e['fen'] ?? null) && preg_match('#^[1-8pnbrqkPNBRQK/]+ [wb] [KQA-Hkqa-h-]+ [a-h1-8-]+ \d+ \d+$#', $e['fen'])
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
		return ['cp' => 1500 * $value * $sg, 'mate' => null, 'over' => false, 'stm' => $old['stm'], 'best' => $best, 'tb' => $value * $sg,
			'pv' => $best === $old['best'] ? $old['pv'] ?? [] : [$best], 'depth' => max(20, $old['depth'] ?? 0)];
	}

	/** Merkmale zur Partie und zu jedem Fehler aus dem Index im Browser (58d-index.js). Steigt mit IX_V dort, dann wird nachgeholt. */
	private const INDEX = 4;
	/** Themen aus docs/schachwissen.md, wie IX_NAMEN in 58g-namen.js */
	private const NAMES = ['h7', 'zwischen', 'dame', 'bauer', 'waechter', 'durch', 'wettlauf', 'still'];
	private const STRUCTURES = ['ital', 'symm', 'chain', 'iso', 'hole', 'block', 'carls', 'hang', 'wall', 'caro', 'maro', 'igel',
		// Nur zum Einordnen, noch ohne Plan (IX_WEITERE)
		'wolga', 'benoni', 'benalt', 'nimzo', 'gruenf', 'span', 'spantausch', 'drache', 'schev', 'paulsen', 'leningr', 'katal', 'slaw', 'dgambit', 'damenind', 'botw', 'engl', 'kiangriff', 'london', 'pirc', 'zentrum', 'kgambit', 'klein', 'rubin', 'franztausch', 'offen'];

	private static function cleanIndex(array $why): array {
		$o = ($why['ix'] ?? null) === self::INDEX ? ['ix' => self::INDEX] : [];
		$b = $why['bs'] ?? null;
		if ($o && is_array($b) && in_array($b['k'] ?? '', self::STRUCTURES, true) && in_array($b['o'] ?? null, [0, 1], true) && is_int($b['n'] ?? null)) {
			$o['bs'] = ['k' => $b['k'], 'o' => $b['o'], 'n' => max(0, min(999, $b['n']))];
		}
		return $o;
	}

	/** Schlagwörter starker Züge, wie 21e-lob.js sie speichert: Halbzug, Schlagwort, Antwort des Spielers. Höchstens drei je Partie. */
	public static function cleanPraise(array $list): array {
		$out = [];
		foreach (array_slice($list, 0, 3) as $e) {
			if (is_array($e) && is_int($e['p'] ?? null) && $e['p'] >= 0 && $e['p'] <= 999 && ($e['c'] ?? 'offen') !== 'offen' && in_array($e['c'], self::CAUSES, true)) {
				$out[] = ['p' => $e['p'], 'c' => $e['c']] + (in_array($e['a'] ?? '', ['ja', 'anfang', 'bauch'], true) ? ['a' => $e['a']] : []);
			}
		}
		return $out;
	}

	/** Ursachen je Fehler, wie 58b-ursache.js sie speichert. Unbekanntes fällt weg. */
	public static function cleanWhy(array $list): array {
		$out = [];
		foreach (array_slice($list, 0, 150) as $e) {
			if (!is_array($e) || !is_int($e['p'] ?? null) || $e['p'] < 0 || $e['p'] > 999 || !in_array($e['k'] ?? '', ['mist', 'blun', 'mmate'], true)
				|| !in_array($e['c'] ?? '', self::CAUSES, true)) {
				continue;
			}
			$x = ['p' => $e['p'], 'k' => $e['k'], 'c' => $e['c']];
			if (($e['s'] ?? 'offen') !== 'offen' && in_array($e['s'], self::CAUSES, true)) {
				$x['s'] = $e['s'];
			}
			foreach (['r' => 86400, 't' => 86400, 'n' => 9, 'x' => 1, 'f' => 1, 'b' => 1, 'z' => 9, 'bo' => 1] as $k => $max) {
				if (is_int($e[$k] ?? null) && $e[$k] >= 0 && $e[$k] <= $max) {
					$x[$k] = $e[$k];
				}
			}
			foreach (['ph' => 'ome', 'by' => 'pnbrqk'] as $k => $ok) {
				if (is_string($e[$k] ?? null) && strlen($e[$k]) === 1 && str_contains($ok, $e[$k])) {
					$x[$k] = $e[$k];
				}
			}
			if (in_array($e['bs'] ?? '', self::STRUCTURES, true)) {
				$x['bs'] = $e['bs'];
			}
			if (is_string($e['w'] ?? null) && preg_match('/^(?=.)d?i?r?f?n?$/D', $e['w'])) {
				$x['w'] = $e['w'];
			}
			if (in_array($e['ws'] ?? '', ['d', 'i', 'r', 'f'], true)) {
				$x['ws'] = $e['ws'];
			}
			foreach (['nm', 'ng'] as $k) {
				if (in_array($e[$k] ?? '', self::NAMES, true)) {
					$x[$k] = $e[$k];
				}
			}
			$out[] = $x;
		}
		return $out;
	}

	/** Jede Stellung in der Form, die das Analysebrett liest (evalPos in 20-partie-import-engine.js). */
	public static function detail(array $ev): array {
		$an = [];
		foreach ($ev as $e) {
			$mated = $e['mate'] === 0;
			$over = $mated || !empty($e['over']);
			$an[] = ['cp' => $mated ? -10000 * $e['stm'] : $e['cp'], 'mate' => $e['mate'], 'best' => $e['best'], 'pv' => $e['pv'] ?? [],
				'depth' => $e['depth'] ?? 0, 'src' => $over ? 'Regel' : 'Stockfish']
				+ ($over ? ['over' => true] : []) + (isset($e['tb']) ? ['tb' => $e['tb']] : []) + (empty($e['deep']) ? [] : ['deep' => 1])
				+ (isset($e['zw']) ? ['zw' => $e['zw']] : []);
		}
		return ['an' => $an, 'eng' => 'Stockfish'];
	}

	/** Dieselbe Form von der Engine. Fehlt eine Stellung oder passt etwas nicht, gilt nichts davon. */
	public static function cleanDetail($an, int $plies): ?array {
		if (!is_array($an) || !array_is_list($an) || count($an) !== $plies + 1) {
			return null;
		}
		$u = '/^[a-h][1-8][a-h][1-8][qrbn]?$/D';
		$out = [];
		foreach ($an as $e) {
			$pv = is_array($e) ? $e['pv'] ?? null : null;
			$best = $e['best'] ?? null;
			if (!is_array($pv) || ($best !== null && (!is_string($best) || !preg_match($u, $best)))
				|| (!is_int($e['cp'] ?? null) && !is_int($e['mate'] ?? null)) || !in_array($e['src'] ?? '', ['Regel', 'Stockfish'], true)) {
				return null;
			}
			$way = [];
			foreach (array_slice(array_values($pv), 0, 12) as $m) {
				if (!is_string($m) || !preg_match($u, $m)) {
					return null;
				}
				$way[] = $m;
			}
			$num = fn (string $k, int $max) => is_int($e[$k] ?? null) ? max(-$max, min($max, $e[$k])) : null;
			$out[] = ['cp' => $num('cp', 20000), 'mate' => $num('mate', 500), 'best' => $best, 'pv' => $way, 'depth' => $num('depth', 200) ?? 0, 'src' => $e['src']]
				+ (empty($e['over']) ? [] : ['over' => true]) + (is_int($e['tb'] ?? null) ? ['tb' => $num('tb', 1)] : []) + (empty($e['deep']) ? [] : ['deep' => 1]);
			$zw = self::cleanSecond($e['zw'] ?? null);
			if ($zw !== null) {
				$out[count($out) - 1]['zw'] = $zw;
			}
		}
		return ['an' => $out, 'eng' => 'Stockfish'];
	}

	/** Rechenzeit je Stellung. Lange Partien rechnen etwas kürzer, damit jede in rund zwei Minuten fertig wird. */
	private function timeFor(int $plies): int {
		return min($this->movetime(), intdiv(100000, max(1, $plies)));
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

	/**
	 * Halbzüge, bei denen sich der Vergleich mit dem zweitbesten Zug lohnt: der eigene Zug war der beste, schlägt nicht die eben gezogene
	 * Figur, und die Partie war noch offen. Höchstens so viele, dass die Auswertung um ein Drittel länger dauert.
	 * Dieselbe Auswahl treffen szKandidaten im Browser und strong_plies in der Engine.
	 * @param string[] $uci
	 * @return list<int>
	 */
	public static function strongPlies(array $uci, string $my, array $ev): array {
		$sg = $my === 'w' ? 1 : -1;
		$gain = [];
		for ($i = self::THEORY + ($my === 'w' ? 0 : 1); $i < count($uci); $i += 2) {
			$now = $sg * self::wc($ev[$i]);
			$was = $sg * self::wc($ev[$i - 1]);
			if ($ev[$i]['best'] === $uci[$i] && substr($uci[$i], 2, 2) !== substr($uci[$i - 1], 2, 2) && $now > -0.6 && $was < 0.75) {
				$gain[$i] = $now - $was;
			}
		}
		arsort($gain);
		return array_slice(array_keys($gain), 0, max(2, intdiv(count($uci), 6)));
	}

	/** zw: Gewinnchance des gespielten und des zweitbesten Zuges aus Sicht des Ziehenden, −1000 bis 1000, beide aus derselben Rechnung. */
	private function second(Stockfish $sf, array $uci, string $my, array $ev, int $ms): array {
		foreach (self::strongPlies($uci, $my, $ev) as $i) {
			$two = $sf->lines(array_slice($uci, 0, $i), 2 * $ms, 2);
			if (count($two ?? []) === 2 && $two[0]['uci'] === $uci[$i]) {
				$ev[$i]['zw'] = array_map(fn (array $e): int => (int)round(1000 * self::wc($e + ['stm' => 1])), $two);
			}
		}
		// Hier wurde verglichen: Wo nichts steht, war der Zug nicht besonders.
		$ev[0]['zw'] ??= [];
		return $ev;
	}

	private static function cleanSecond($zw): ?array {
		return is_array($zw) && ($zw === [] || (array_is_list($zw) && count($zw) === 2 && is_int($zw[0]) && is_int($zw[1]) && max(abs($zw[0]), abs($zw[1])) <= 1000)) ? $zw : null;
	}

	/**
	 * @param string[] $uci
	 * @return array{summary:array,analysis:array}|null null heißt: zu kurz
	 * @throws \RuntimeException wenn Stockfish eine Stellung nicht beantwortet
	 */
	public function analyseGame(Stockfish $sf, array $uci, string $my): ?array {
		$uci = array_slice($uci, 0, self::MOVES);
		$n = count($uci);
		if ($n < 4) {
			return null;
		}
		$ev = [];
		$ms = $this->timeFor($n);
		for ($i = 0; $i <= $n; $i++) {
			$ev[$i] = $sf->evaluate(array_slice($uci, 0, $i), $ms);
			// Ohne Antwort stünde die Partie sonst als fehlerfrei da.
			if ($ev[$i] === null) {
				throw new \RuntimeException('Keine Antwort in Stellung ' . $i);
			}
		}
		$ev = $this->second($sf, $uci, $my, $this->recheck($sf, $uci, $my, $ev), $ms);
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
					$line = !isset($a['tb']) && ($a['pv'][0] ?? '') === $a['best'] ? ['line' => implode(' ', $a['pv'])] + (empty($a['deep']) ? [] : ['ok' => 1]) : [];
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
		return ['summary' => $s, 'analysis' => self::detail($ev)];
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
			->andWhere($qb->expr()->isNotNull('uci'))
			->andWhere($this->due($qb));
		return $qb;
	}

	private function due(IQueryBuilder $qb): string|\OCP\DB\QueryBuilder\ICompositeExpression {
		return $qb->expr()->orX($qb->expr()->isNull('retry_at'), $qb->expr()->lt('retry_at', $qb->createNamedParameter(time(), IQueryBuilder::PARAM_INT)));
	}

	/** Gezählt, aber noch ohne die Bewertung jeder Stellung. */
	private function bare(IQueryBuilder $qb): IQueryBuilder {
		return $qb->andWhere($qb->expr()->isNotNull('summary'))->andWhere($qb->expr()->notLike('summary', $qb->createNamedParameter('%"err":%')))
			->andWhere($qb->expr()->isNull('analysis'))->andWhere($qb->expr()->isNotNull('my_color'))
			->andWhere($qb->expr()->gt('played_at', $qb->createNamedParameter(time() - self::RECENT, IQueryBuilder::PARAM_INT)));
	}

	/** Der Hintergrundlauf hat gearbeitet oder nichts mehr zu tun gefunden. */
	public function seen(): void {
		$this->config->clearCache();
		$this->config->setValueInt('schachtrainer', 'analysis_seen', time());
	}

	/** Prüft der Server gerade von selbst? Sonst übernimmt der Browser, solange die App offen ist. */
	public function alive(): bool {
		return in_array($this->backend(), ['local', 'engine'], true) && $this->config->getValueInt('schachtrainer', 'analysis_seen', 0) > time() - 3600;
	}

	/**
	 * Was bei jemandem noch zu prüfen ist, neueste zuerst: erst ganz offene Partien, dann solche ohne Bewertung jeder Stellung.
	 * @return list<array{id:int,sum:bool}>
	 */
	public function waiting(string $uid, int $max = 20): array {
		$out = [];
		foreach ([false, true] as $sum) {
			$qb = $this->db->getQueryBuilder();
			$qb->select('id')->from('st_games')->where($qb->expr()->eq('user_id', $qb->createNamedParameter($uid)));
			$sum ? $this->bare($qb) : $qb->andWhere($qb->expr()->isNull('summary'))->andWhere($qb->expr()->isNotNull('my_color'));
			$qb->orderBy('played_at', 'DESC')->setMaxResults($max);
			foreach ($qb->executeQuery()->fetchAll() as $r) {
				$out[] = ['id' => (int)$r['id'], 'sum' => $sum];
			}
		}
		return array_slice($out, 0, $max);
	}

	/**
	 * Fertig bewertete Partien, bei denen Ursachen oder Merkmale der Fehler noch fehlen (58b-ursache.js und 58d-index.js rechnen sie im Browser aus).
	 * @return list<int>
	 */
	public function withoutWhy(string $uid, int $max = 20): array {
		$qb = $this->db->getQueryBuilder();
		$qb->select('id')->from('st_games')->where($qb->expr()->eq('user_id', $qb->createNamedParameter($uid)))
			->andWhere($qb->expr()->like('analysis', $qb->createNamedParameter('{"an":%')))
			->andWhere($qb->expr()->isNotNull('summary'))->andWhere($qb->expr()->isNotNull('my_color'))
			->andWhere($qb->expr()->notLike('summary', $qb->createNamedParameter('%"ix":' . self::INDEX . ',%')))
			->andWhere($qb->expr()->notLike('summary', $qb->createNamedParameter('%"err":%')))
			->orderBy('played_at', 'DESC')->setMaxResults($max);
		return array_map(fn ($r) => (int)$r['id'], $qb->executeQuery()->fetchAll());
	}

	/**
	 * Wie weit der Index über die eigenen Partien ist: n im Index, m alle, die sich lesen lassen, open die nächsten ohne Index, neueste zuerst.
	 * an heißt: Jede Stellung ist schon bewertet, es fehlt nur das Einordnen im Browser. Partien zu zweit an einem Gerät zählen nicht.
	 * @return array{n:int,m:int,open:list<array{id:int,an:bool}>}
	 */
	public function indexed(string $uid, int $max = 100): array {
		$own = function (string $what) use ($uid): IQueryBuilder {
			$qb = $this->db->getQueryBuilder();
			$qb->select($what === 'n' ? $qb->func()->count('*') : 'id')->from('st_games')->where($qb->expr()->eq('user_id', $qb->createNamedParameter($uid)))
				->andWhere($qb->expr()->isNotNull('my_color'))
				->andWhere($qb->expr()->orX($qb->expr()->isNull('source'), $qb->expr()->neq('source', $qb->createNamedParameter('duo'))));
			return $qb;
		};
		$is = fn (IQueryBuilder $qb) => $qb->createNamedParameter('%"ix":' . self::INDEX . ',%');
		$qb = $own('n');
		$n = (int)$qb->andWhere($qb->expr()->like('summary', $is($qb)))->executeQuery()->fetchOne();
		$qb = $own('n');
		$m = (int)$qb->andWhere($qb->expr()->orX($qb->expr()->isNull('summary'), $qb->expr()->notLike('summary', $qb->createNamedParameter('%"err":%'))))->executeQuery()->fetchOne();
		$open = [];
		// Zuerst, was schon bewertet ist: Das geht am schnellsten.
		foreach ($max > 0 ? [true, false] : [] as $an) {
			$qb = $own('id');
			if ($an) {
				$qb->andWhere($qb->expr()->like('analysis', $qb->createNamedParameter('{"an":%')))->andWhere($qb->expr()->isNotNull('summary'));
			} else {
				$qb->andWhere($qb->expr()->orX($qb->expr()->isNull('summary'), $qb->expr()->isNull('analysis'), $qb->expr()->notLike('analysis', $qb->createNamedParameter('{"an":%'))));
			}
			$qb->andWhere($qb->expr()->orX($qb->expr()->isNull('summary'), $qb->expr()->andX(
				$qb->expr()->notLike('summary', $is($qb)), $qb->expr()->notLike('summary', $qb->createNamedParameter('%"err":%')))))
				->orderBy('played_at', 'DESC')->setMaxResults($max);
			foreach ($qb->executeQuery()->fetchAll() as $r) {
				$open[] = ['id' => (int)$r['id'], 'an' => $an];
			}
		}
		return ['n' => $n, 'm' => $m, 'open' => $open];
	}

	/** Benutzer mit offenen, auswertbaren Partien. */
	public function usersWithWork(int $limit = 200): array {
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
		$qb->select('id', 'user_id', 'uci', 'my_color', 'analysis')->andWhere($qb->expr()->eq('user_id', $qb->createNamedParameter($uid)))
			->orderBy('played_at', 'DESC')->setMaxResults($max);
		$rows = $qb->executeQuery()->fetchAll();
		if (!$rows) {
			return ['done' => 0, 'error' => null];
		}
		return $this->work($be, $rows, $end, true);
	}

	/**
	 * Partien nachholen, die schon gezählt sind, aber noch keine Bewertung jeder Stellung haben. Neueste zuerst, für alle Benutzer.
	 * Die Zahlen bleiben, wie sie sind. Wer selbst analysiert hat, dessen Ergebnis gilt.
	 */
	public function details(float $seconds): int {
		$be = $this->backend();
		if (!in_array($be, ['local', 'engine'], true) || $this->config->getValueInt('schachtrainer', 'analysis_old_engine', 0) > time()) {
			return 0;
		}
		$end = microtime(true) + $seconds;
		$qb = $this->db->getQueryBuilder();
		$qb->select('id', 'user_id', 'uci', 'my_color', 'analysis')->from('st_games')->where($this->due($qb))->andWhere($qb->expr()->isNotNull('uci'));
		$this->bare($qb)->orderBy('played_at', 'DESC')->setMaxResults(40);
		return $this->work($be, $qb->executeQuery()->fetchAll(), $end, false)['done'];
	}

	/**
	 * Eine Partie nach der anderen. Scheitert eine, wartet sie, und die nächste kommt dran. Ist der Rechner selbst weg, endet der Lauf.
	 * @return array{done:int,error:?string}
	 */
	private function work(string $be, array $rows, float $end, bool $count): array {
		$sf = null;
		$done = $bad = 0;
		$gone = ['error' => $be === 'local' ? 'nosf' : 'engine'];
		try {
			foreach ($rows as $r) {
				if (microtime(true) >= $end) {
					break;
				}
				$uci = preg_split('/\s+/', trim((string)$r['uci'])) ?: [];
				try {
					if ($be === 'local') {
						if ($sf === null) {
							$sf = new Stockfish($this->sfPath());
							if (!$sf->open()) {
								return ['done' => $done] + $gone;
							}
						}
						$res = $this->analyseGame($sf, $uci, (string)$r['my_color']);
					} else {
						$res = $this->ask($uci, (string)$r['my_color'], (string)$r['user_id']);
					}
				} catch (\Throwable $e) {
					$this->logger->warning('Schachtrainer: Partie ' . $r['id'] . ' nicht ausgewertet: ' . $e->getMessage(), ['app' => 'schachtrainer']);
					$sf?->close();
					$sf = null;
					if (!$this->answers($be, (string)$r['user_id'])) {
						return ['done' => $done] + $gone;
					}
					$this->later((int)$r['id']);
					if (++$bad === 3) {
						return ['done' => $done] + $gone;
					}
					continue;
				}
				if (!$count && $res !== null && $res['analysis'] === null) {
					// Eine ältere Engine schickt nur die Zahlen. Morgen noch einmal fragen.
					$this->config->clearCache();
					$this->config->setValueInt('schachtrainer', 'analysis_old_engine', time() + 86400);
					break;
				}
				$this->store($r, $res ?? ['summary' => ['err' => 1], 'analysis' => null], $count);
				$done++;
			}
		} finally {
			$sf?->close();
		}
		return ['done' => $done, 'error' => null];
	}

	/** Die Engine fragen. null heißt: Diese Partie kann sie nicht auswerten. */
	private function ask(array $uci, string $my, string $uid): ?array {
		$uci = array_slice($uci, 0, self::MOVES);
		[$code, $j] = $this->engine->call('POST', '/engine/v1/analyse', ['uci' => implode(' ', $uci), 'color' => $my, 'ms' => $this->timeFor(count($uci)), 'tb' => Tablebase::enabled($this->config)], 150, $uid);
		if ($code === 422 || $code === 400) {
			return null;
		}
		$sum = $code === 200 ? self::clean($j) : null;
		if ($sum === null) {
			throw new \RuntimeException('Antwort ' . $code);
		}
		return ['summary' => $sum, 'analysis' => self::cleanDetail($j['an'] ?? null, count($uci))];
	}

	/** Liegt es an der Partie oder ist der Rechner selbst weg? */
	private function answers(string $be, string $uid): bool {
		if ($be === 'local') {
			$sf = new Stockfish($this->sfPath());
			$ok = $sf->open();
			$sf->close();
			return $ok;
		}
		return $this->engine->call('GET', '/engine/v1/info', null, 8, $uid)[0] === 200;
	}

	private function later(int $id): void {
		$qb = $this->db->getQueryBuilder();
		$qb->update('st_games')->set('retry_at', $qb->createNamedParameter(time() + self::LATER, IQueryBuilder::PARAM_INT))
			->where($qb->expr()->eq('id', $qb->createNamedParameter($id, IQueryBuilder::PARAM_INT)));
		$qb->executeStatement();
	}

	/** Hat inzwischen jemand selbst analysiert, bleibt dessen Ergebnis. */
	private function store(array $r, array $res, bool $count): void {
		$qb = $this->db->getQueryBuilder();
		$qb->update('st_games')->where($qb->expr()->eq('id', $qb->createNamedParameter((int)$r['id'], IQueryBuilder::PARAM_INT)));
		if ($count) {
			$qb->set('summary', $qb->createNamedParameter(json_encode($res['summary'])));
		}
		if ($r['analysis'] === null) {
			$qb->andWhere($qb->expr()->isNull('analysis'));
			if ($res['analysis'] !== null || !$count) {
				$qb->set('analysis', $qb->createNamedParameter(json_encode($res['analysis'] ?? ['err' => 1])));
			}
		}
		$qb->executeStatement();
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
