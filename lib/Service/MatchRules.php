<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Service;

/**
 * Regeln einer Partie zwischen zwei Benutzern. Der Server spielt alle Züge nach und stellt selbst fest, ob sie erlaubt sind und
 * ob die Partie zu Ende ist. Gleiche Regeln wie chess.js im Browser, verglichen in tests/zugregeln.cjs und tests/zugregeln.php.
 */
final class MatchRules {
	/** Nummer der normalen Grundstellung unter den 960 Aufstellungen */
	public const NORMAL = 518;
	/** Wo König und Türme im normalen Schach vor der Rochade stehen, siehe PgnPosition::rooks */
	private const HOME = ['K' => 7, 'Q' => 0, 'k' => 63, 'q' => 56, 'w' => 4, 'b' => 60];

	/** Startstellung von Schach960 zu einer Nummer von 0 bis 959, dieselbe Zählung wie neunReihe in 46b-schach960.js */
	public static function neun(int $n): string {
		if ($n < 0 || $n > 959) {
			throw new \InvalidArgumentException('Ungültige Aufstellung');
		}
		$row = array_fill(0, 8, '');
		$free = static function () use (&$row): array {
			return array_keys($row, '', true);
		};
		$row[$n % 4 * 2 + 1] = 'B';
		$n = intdiv($n, 4);
		$row[$n % 4 * 2] = 'B';
		$n = intdiv($n, 4);
		$row[$free()[$n % 6]] = 'Q';
		$n = intdiv($n, 6);
		$a = 0;
		while ($n > 3 - $a) {
			$n -= 4 - $a++;
		}
		$left = $free();
		$row[$left[$a]] = $row[$left[$a + $n + 1]] = 'N';
		foreach ($free() as $i => $x) {
			$row[$x] = 'RKR'[$i];
		}
		$line = implode('', $row);
		return strtolower($line) . '/pppppppp/8/8/8/8/PPPPPPPP/' . $line . ' w KQkq - 0 1';
	}

	/** Startstellung einer gespeicherten Partie Schach960, leer bei der normalen */
	public static function startFen(array $m): string {
		$n = (int)($m['neun'] ?? self::NORMAL);
		return $n === self::NORMAL ? '' : self::neun($n);
	}

	/**
	 * @param string[] $moves Züge als e2e4, Umwandlung als e7e8q
	 * @param string $fen Anfangsstellung, leer bei der Grundstellung
	 * @param int $neun Aufstellung in Schach960, nur ohne $fen
	 * @return array{fen:string,end:?array{result:string,reason:string}}
	 * @throws \InvalidArgumentException bei einem unerlaubten Zug
	 */
	public static function play(array $moves, string $fen = '', int $neun = self::NORMAL): array {
		[$board, $white, $rights, $ep] = $fen === '' ? [PgnPosition::read('[FEN "' . self::neun($neun) . '"] *')['board'], true, 'KQkq', -1] : self::start($fen);
		$home = $fen === '' ? PgnPosition::rooks($board, 'KQkq') : self::HOME;
		// Rochaderechte, die mit einem Zug von oder nach diesem Feld enden
		$ends = [$home['w'] => 'KQ', $home['K'] => 'K', $home['Q'] => 'Q', $home['b'] => 'kq', $home['k'] => 'k', $home['q'] => 'q'];
		$quiet = 0;
		$seen = [self::position($board, $white, $rights, $ep, $home) => 1];
		foreach ($moves as $move) {
			$from = PgnPosition::square($move);
			$to = PgnPosition::square(substr($move, 2, 2));
			$next = self::step($board, $white, $rights, $ep, $from, $to, $move[4] ?? '', $home);
			if ($next === null) {
				throw new \InvalidArgumentException('Ungültiger Zug');
			}
			$pawn = strtoupper($board[$from]) === 'P';
			$quiet = $pawn || (isset($board[$to]) && ctype_upper($board[$to]) !== $white) ? 0 : $quiet + 1;
			$ep = $pawn && abs($to - $from) === 16 ? intdiv($from + $to, 2) : -1;
			$rights = str_replace(str_split(($ends[$from] ?? '') . ($ends[$to] ?? '') ?: '-'), '', $rights);
			$board = $next;
			$white = !$white;
			$key = self::position($board, $white, $rights, $ep, $home);
			$seen[$key] = ($seen[$key] ?? 0) + 1;
		}
		return [
			'fen' => self::position($board, $white, $rights, $ep, $home) . ' ' . $quiet . ' ' . (intdiv(count($moves), 2) + 1),
			'end' => self::end($board, $white, $rights, $ep, $quiet >= 100 || max($seen) >= 3, $home),
		];
	}

	/**
	 * Eine Stellung, aus der zwei weiterspielen dürfen: die ersten vier Felder der FEN, je ein König, keine Bauern auf der Grundreihe.
	 * Wer nicht am Zug ist, steht nicht im Schach, und Rochaderechte gibt es nur, wenn König und Turm noch an ihrem Platz stehen.
	 * @return array{0:array,1:bool,2:string,3:int}
	 * @throws \InvalidArgumentException bei allem anderen
	 */
	public static function start(string $fen): array {
		$ok = preg_match('~^([1-8pnbrqkPNBRQK]{1,8}(?:/[1-8pnbrqkPNBRQK]{1,8}){7}) ([wb]) (-|(?=[KQkq])K?Q?k?q?) (-|[a-h][36])$~D', $fen, $f) === 1;
		$read = $ok ? PgnPosition::read('[FEN "' . $fen . '"] *') : null;
		$board = $read['board'] ?? [];
		$white = ($f[2] ?? '') === 'w';
		$rights = str_replace('-', '', $f[3] ?? '');
		$count = array_count_values($board);
		$ok = $ok && ($count['K'] ?? 0) === 1 && ($count['k'] ?? 0) === 1 && PgnPosition::safe($board, !$white);
		foreach ($board as $sq => $p) {
			$ok = $ok && (strtoupper($p) !== 'P' || !in_array(intdiv($sq, 8), [0, 7], true));
		}
		foreach (['K' => [4, 7], 'Q' => [4, 0], 'k' => [60, 63], 'q' => [60, 56]] as $r => [$king, $rook]) {
			$own = ctype_upper($r);
			$ok = $ok && (!str_contains($rights, $r) || (($board[$king] ?? '') === ($own ? 'K' : 'k') && ($board[$rook] ?? '') === ($own ? 'R' : 'r')));
		}
		// En passant nur hinter einem Bauern, der gerade zwei Felder gezogen sein kann
		$ep = $ok && $f[4] !== '-' ? PgnPosition::square($f[4]) : -1;
		$pawn = $ep + ($white ? -8 : 8);
		if (!$ok || ($ep >= 0 && (($f[4][1] === '6') !== $white || ($board[$ep] ?? '') !== '' || ($board[$pawn] ?? '') !== ($white ? 'p' : 'P')))) {
			throw new \InvalidArgumentException('Ungültige Stellung');
		}
		return [$board, $white, $rights, $ep];
	}

	/** @return array{result:string,reason:string}|null */
	private static function end(array $board, bool $white, string $rights, int $ep, bool $draw, array $home): ?array {
		if (!self::canMove($board, $white, $rights, $ep, $home)) {
			return PgnPosition::safe($board, $white)
				? ['result' => '1/2-1/2', 'reason' => 'stalemate']
				: ['result' => $white ? '0-1' : '1-0', 'reason' => 'mate'];
		}
		return $draw || self::tooFew($board) ? ['result' => '1/2-1/2', 'reason' => 'draw'] : null;
	}

	private static function canMove(array $board, bool $white, string $rights, int $ep, array $home): bool {
		foreach ($board as $from => $p) {
			if (ctype_upper($p) !== $white) {
				continue;
			}
			for ($to = 0; $to < 64; $to++) {
				$last = strtoupper($p) === 'P' && intdiv($to, 8) === ($white ? 7 : 0);
				if (self::step($board, $white, $rights, $ep, $from, $to, $last ? 'q' : '', $home) !== null) {
					return true;
				}
			}
		}
		return false;
	}

	/**
	 * Hat noch jemand eine Rochade mit König oder Turm auf einem anderen Feld als im normalen Schach? Dann heißt jede Rochade
	 * „König auf den eigenen Turm“, wie frc_now in chess.js.
	 */
	private static function other(string $rights, array $home): bool {
		foreach (str_split($rights) as $r) {
			if (isset(self::HOME[$r]) && ($home[$r] !== self::HOME[$r] || $home[ctype_upper($r) ? 'w' : 'b'] !== self::HOME[ctype_upper($r) ? 'w' : 'b'])) {
				return true;
			}
		}
		return false;
	}

	/** Rochade in Schach960: Bis auf König und Turm ist der ganze Weg frei, und der König steht und zieht nirgends im Schach. */
	private static function castle(array $b, bool $white, string $rights, int $from, int $to, array $home): ?array {
		$short = $to > $from;
		$right = $white ? ($short ? 'K' : 'Q') : ($short ? 'k' : 'q');
		if (!str_contains($rights, $right) || $home[$right] !== $to) {
			return null;
		}
		$base = $white ? 0 : 56;
		$king = $base + ($short ? 6 : 2);
		$rook = $base + ($short ? 5 : 3);
		for ($i = min($from, $to, $king, $rook); $i <= max($from, $to, $king, $rook); $i++) {
			if ($i !== $from && $i !== $to && isset($b[$i])) {
				return null;
			}
		}
		$p = $b[$from];
		for ($i = min($from, $king); $i <= max($from, $king); $i++) {
			$passing = $b;
			unset($passing[$from]);
			$passing[$i] = $p;
			if (!PgnPosition::safe($passing, $white)) {
				return null;
			}
		}
		unset($b[$from], $b[$to]);
		$b[$king] = $p;
		$b[$rook] = $white ? 'R' : 'r';
		return PgnPosition::safe($b, $white) ? $b : null;
	}

	/** Das Brett nach dem Zug, null, wenn er nicht erlaubt ist. */
	private static function step(array $b, bool $white, string $rights, int $ep, int $from, int $to, string $promotion, array $home): ?array {
		$p = $b[$from] ?? '';
		if ($p === '' || ctype_upper($p) !== $white) {
			return null;
		}
		$type = strtoupper($p);
		$other = $type === 'K' && self::other($rights, $home);
		if (isset($b[$to]) && ctype_upper($b[$to]) === $white) {
			return $other && $promotion === '' ? self::castle($b, $white, $rights, $from, $to, $home) : null;
		}
		if (($promotion !== '') !== ($type === 'P' && intdiv($to, 8) === ($white ? 7 : 0))) {
			return null;
		}
		if ($type === 'K' && !$other && $from === ($white ? 4 : 60) && abs($to - $from) === 2) {
			$short = $to > $from;
			$right = $short ? 'K' : 'Q';
			$rook = $from + ($short ? 3 : -4);
			$middle = intdiv($from + $to, 2);
			$passing = $b;
			unset($passing[$from]);
			$passing[$middle] = $p;
			// Weder aus dem Schach heraus noch über ein angegriffenes Feld.
			if (!str_contains($rights, $white ? $right : strtolower($right)) || !PgnPosition::reaches($b, $rook, $from, false)
				|| !PgnPosition::safe($b, $white) || !PgnPosition::safe($passing, $white)) {
				return null;
			}
			$b[$middle] = $b[$rook];
			unset($b[$rook]);
		} else {
			$passant = $type === 'P' && $to === $ep;
			if (!PgnPosition::reaches($b, $from, $to, isset($b[$to]) || $passant)) {
				return null;
			}
			if ($passant) {
				unset($b[$to + ($white ? -8 : 8)]);
			}
		}
		unset($b[$from]);
		$b[$to] = $promotion === '' ? $p : ($white ? strtoupper($promotion) : $promotion);
		return PgnPosition::safe($b, $white) ? $b : null;
	}

	/** Zu wenig Material zum Mattsetzen: nur Könige, dazu höchstens eine Leichtfigur oder nur Läufer derselben Feldfarbe. */
	private static function tooFew(array $board): bool {
		$bishops = [];
		$rest = 0;
		foreach ($board as $sq => $p) {
			match (strtoupper($p)) {
				'K' => null,
				'B' => $bishops[($sq % 8 + intdiv($sq, 8)) % 2] = true,
				'N' => $rest++,
				default => $rest += 2,
			};
		}
		return $bishops ? !$rest && count($bishops) === 1 : $rest < 2;
	}

	/** Die ersten vier Felder der FEN. Sie entscheiden auch, ob sich eine Stellung wiederholt. */
	private static function position(array $board, bool $white, string $rights, int $ep, array $home): string {
		$rows = [];
		for ($y = 7; $y >= 0; $y--) {
			$row = '';
			for ($x = 0; $x < 8; $x++) {
				$row .= $board[8 * $y + $x] ?? '1';
			}
			$rows[] = preg_replace_callback('/1+/', static fn (array $m) => (string)strlen($m[0]), $row);
		}
		if ($home !== self::HOME) {
			// Steht weiter außen noch ein Turm, nennt der Buchstabe der Linie den richtigen.
			$rights = implode('', array_map(static function (string $r) use ($board, $home): string {
				$up = ctype_upper($r);
				$step = strtoupper($r) === 'K' ? 1 : -1;
				$edge = ($up ? 0 : 56) + ($step === 1 ? 7 : 0);
				for ($i = $home[$r] ?? $edge; $i !== $edge;) {
					$i += $step;
					if (($board[$i] ?? '') === ($up ? 'R' : 'r')) {
						$file = chr(97 + $home[$r] % 8);
						return $up ? strtoupper($file) : $file;
					}
				}
				return $r;
			}, str_split($rights)));
		}
		return implode('/', $rows) . ($white ? ' w ' : ' b ') . ($rights ?: '-') . ' ' . ($ep < 0 ? '-' : chr(97 + $ep % 8) . (intdiv($ep, 8) + 1));
	}
}
