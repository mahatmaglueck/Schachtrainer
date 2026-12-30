<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Service;

/**
 * Minimaler UCI-Client für ein lokal installiertes Stockfish (z. B. Debian-Paket „stockfish“).
 * Wird nur für die Hintergrund-Auswertung von Partien genutzt.
 */
class Stockfish {
	/** @var resource|null */
	private $proc = null;
	private array $pipes = [];
	private string $buf = '';
	public string $name = '';

	public function __construct(private string $path = '') {
	}

	public static function binary(string $custom = ''): ?string {
		if ($custom !== '') {
			return @is_executable($custom) ? $custom : null;
		}
		foreach (['/usr/games/stockfish', '/usr/bin/stockfish', '/usr/local/bin/stockfish'] as $p) {
			if (@is_executable($p)) {
				return $p;
			}
		}
		return null;
	}

	public static function available(string $custom = ''): bool {
		return self::binary($custom) !== null && function_exists('proc_open');
	}

	public function open(): bool {
		$bin = self::binary($this->path);
		if ($bin === null || !function_exists('proc_open')) {
			return false;
		}
		$p = @proc_open([$bin], [0 => ['pipe', 'r'], 1 => ['pipe', 'w'], 2 => ['pipe', 'w']], $this->pipes);
		if (!is_resource($p)) {
			return false;
		}
		$this->proc = $p;
		stream_set_blocking($this->pipes[1], false);
		$this->send('uci');
		$ls = $this->waitFor('uciok', 5);
		if ($ls === null) {
			$this->close();
			return false;
		}
		foreach ($ls as $l) {
			if (str_starts_with($l, 'id name ')) {
				$this->name = substr($l, 8);
			}
		}
		$this->send('setoption name Threads value 1');
		$this->send('setoption name Hash value 32');
		$this->send('isready');
		return $this->waitFor('readyok', 5) !== null;
	}

	public function close(): void {
		if ($this->proc !== null) {
			@fwrite($this->pipes[0], "quit\n");
			foreach ($this->pipes as $p) {
				@fclose($p);
			}
			@proc_terminate($this->proc);
			@proc_close($this->proc);
			$this->proc = null;
		}
	}

	private function send(string $cmd): void {
		@fwrite($this->pipes[0], $cmd . "\n");
		@fflush($this->pipes[0]);
	}

	/** Liest Zeilen, bis eine mit $prefix beginnt. */
	private function waitFor(string $prefix, float $timeout): ?array {
		$lines = [];
		$end = microtime(true) + $timeout;
		while (true) {
			while (($p = strpos($this->buf, "\n")) !== false) {
				$l = rtrim(substr($this->buf, 0, $p));
				$this->buf = substr($this->buf, $p + 1);
				$lines[] = $l;
				if (str_starts_with($l, $prefix)) {
					return $lines;
				}
			}
			if (microtime(true) >= $end) {
				return null;
			}
			$r = [$this->pipes[1]];
			$w = null;
			$e = null;
			if (@stream_select($r, $w, $e, 0, 50000)) {
				$d = fread($this->pipes[1], 65536);
				if ($d === false || ($d === '' && feof($this->pipes[1]))) {
					return null;
				}
				$this->buf .= $d;
			}
		}
	}

	private function position(array $moves): void {
		$this->send('position startpos' . ($moves ? ' moves ' . implode(' ', $moves) : ''));
	}

	/** Nur legale Rückschläge zählen, auch bei Fesselung oder Schach. */
	public function canRecapture(array $moves, string $square): ?bool {
		$this->position($moves);
		$this->send('go perft 1');
		$lines = $this->waitFor('Nodes searched:', 3);
		return $lines === null ? null : self::recaptureResult($lines, $square);
	}

	public static function recaptureResult(array $lines, string $square): ?bool {
		$count = 0;
		foreach ($lines as $line) {
			if (preg_match('/^([a-h][1-8])([a-h][1-8])[qrbn]?:\s+1\s*$/', $line, $move)) {
				if ($move[2] === $square) {
					return true;
				}
				$count++;
			} elseif (preg_match('/^Nodes searched:\s+(\d+)\s*$/', $line, $total)) {
				return $count === (int)$total[1] ? false : null;
			}
		}
		return null;
	}

	/** FEN der Stellung nach den Zügen. */
	public function fen(array $moves): ?string {
		$this->position($moves);
		$this->send('d');
		$ls = $this->waitFor('Checkers', 3);
		foreach ($ls ?? [] as $l) {
			if (str_starts_with($l, 'Fen: ')) {
				return substr($l, 5);
			}
		}
		return null;
	}

	/**
	 * Die besten $n Züge mit Bewertung aus Sicht der Seite am Zug, der beste zuerst.
	 * @return list<array{uci:string,cp:?int,mate:?int}>|null
	 */
	public function lines(array $moves, int $ms, int $n): ?array {
		$this->send('setoption name MultiPV value ' . $n);
		$this->position($moves);
		$this->send('go movetime ' . $ms);
		$ls = $this->waitFor('bestmove', $ms / 1000 + 6);
		$this->send('setoption name MultiPV value 1');
		return $ls === null ? null : self::readLines($ls);
	}

	/** Der Weg zum besten Zug, höchstens zwölf Züge. Angaben, die nur eine Grenze nennen, sind oft abgeschnitten. */
	public static function readWay(array $lines, ?string $best): array {
		foreach (array_reverse($lines) as $l) {
			if ($best !== null && !str_contains($l, 'bound ') && preg_match('/ pv ((?:[a-h][1-8][a-h][1-8][qrbn]? ?)+)/', $l, $m)) {
				$way = explode(' ', trim($m[1]));
				if ($way[0] === $best) {
					return array_slice($way, 0, 12);
				}
			}
		}
		return [];
	}

	/** Je Rang zählt die letzte, tiefste Angabe. */
	public static function readLines(array $lines): array {
		$out = [];
		foreach ($lines as $l) {
			if (preg_match('/ multipv (\d+) score (cp|mate) (-?\d+) .*?\bpv ([a-h][1-8][a-h][1-8][qrbn]?)/', $l, $m)) {
				$out[(int)$m[1]] = ['uci' => $m[4], 'cp' => $m[2] === 'cp' ? (int)$m[3] : null, 'mate' => $m[2] === 'mate' ? (int)$m[3] : null];
			}
		}
		ksort($out);
		return array_values($out);
	}

	/**
	 * Bewertung aus Sicht von Weiß: ['cp' => int|null, 'mate' => int|null, 'over' => bool, 'pv' => bester Weg, höchstens zwölf Züge, 'depth' => Rechentiefe].
	 * mate = 0 heißt: die Seite am Zug ist matt.
	 */
	public function evaluate(array $moves, int $ms): ?array {
		$this->position($moves);
		$this->send('go movetime ' . $ms);
		$ls = $this->waitFor('bestmove', $ms / 1000 + 6);
		if ($ls === null) {
			$this->send('stop');
			$ls = $this->waitFor('bestmove', 3);
			if ($ls === null) {
				return null;
			}
		}
		$sign = count($moves) % 2 === 0 ? 1 : -1;
		$cp = null;
		$mate = null;
		$depth = 0;
		foreach ($ls as $l) {
			if (preg_match('/ score (cp|mate) (-?\d+)/', $l, $m)) {
				$depth = preg_match('/^info depth (\d+)/', $l, $d) ? (int)$d[1] : $depth;
				if ($m[1] === 'cp') {
					$cp = (int)$m[2];
					$mate = null;
				} else {
					$mate = (int)$m[2];
					$cp = null;
				}
			}
		}
		$last = (string)end($ls);
		$over = str_contains($last, 'bestmove (none)');
		$best = preg_match('/^bestmove ([a-h][1-8][a-h][1-8][qrbn]?)/', $last, $bm) ? $bm[1] : null;
		if ($mate === 0) {
			return ['cp' => null, 'mate' => 0, 'over' => true, 'stm' => $sign, 'best' => null, 'pv' => [], 'depth' => 0];
		}
		return ['cp' => $cp === null ? null : $cp * $sign, 'mate' => $mate === null ? null : $mate * $sign, 'over' => $over, 'stm' => $sign, 'best' => $best, 'pv' => self::readWay($ls, $best), 'depth' => $depth];
	}
}
