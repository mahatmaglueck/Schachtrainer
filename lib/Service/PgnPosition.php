<?php
declare(strict_types=1);

namespace OCA\Schachtrainer\Service;

/** Begrenzte Vorschau der ersten Hauptvariante. Keine Engine und kein externer Dienst. */
final class PgnPosition {
	private const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

	public static function square(string $name): int {
		return ord($name[0]) - 97 + 8 * ((int)$name[1] - 1);
	}

	public static function reaches(array $board, int $from, int $to, bool $take): bool {
		$x = $to % 8 - $from % 8;
		$y = intdiv($to,8) - intdiv($from,8);
		$dx = abs($x);
		$dy = abs($y);
		$p = $board[$from];
		if (!$dx && !$dy) {
			return false;
		}
		switch (strtoupper($p)) {
			case 'P':
				$dir = $p === 'P' ? 1 : -1;
				if ($take) {
					return $dx === 1 && $y === $dir;
				}
				return !$dx && ($y === $dir || ($y === 2*$dir && intdiv($from,8) === ($dir === 1 ? 1 : 6)
					&& !isset($board[$from+8*$dir])));
			case 'N': return $dx*$dy === 2;
			case 'K': return max($dx,$dy) === 1;
			case 'B': if ($dx !== $dy) return false; break;
			case 'R': if ($dx && $dy) return false; break;
			case 'Q': if ($dx && $dy && $dx !== $dy) return false; break;
			default: return false;
		}
		$step = ($x <=> 0) + 8*($y <=> 0);
		for ($i = $from + $step; $i !== $to; $i += $step) {
			if (isset($board[$i])) {
				return false;
			}
		}
		return true;
	}

	public static function safe(array $b, bool $white): bool {
		$king = array_search($white ? 'K' : 'k', $b, true);
		if ($king === false) return false;
		foreach ($b as $sq=>$p) {
			if (ctype_upper($p) !== $white && self::reaches($b, $sq, $king, true)) return false;
		}
		return true;
	}

	/**
	 * Von wo aus König und Türme rochieren: K, Q, k, q für die Türme, w und b für die Könige. In Schach960 stehen sie nicht immer auf e, a und h.
	 * KQkq meint den äußersten Turm auf dieser Seite des Königs, ein anderer Buchstabe die Linie des Turms (wie chess.js im Browser).
	 */
	public static function rooks(array $b, string $field): array {
		$out = ['K' => 7, 'Q' => 0, 'k' => 63, 'q' => 56, 'w' => 4, 'b' => 60];
		foreach (str_split($field) as $ch) {
			$white = ctype_upper($ch);
			$king = array_search($white ? 'K' : 'k', $b, true);
			$base = $white ? 0 : 56;
			if (!ctype_alpha($ch) || $king === false || intdiv($king, 8) !== intdiv($base, 8)) continue;
			$rook = $white ? 'R' : 'r';
			$side = strtolower($ch);
			if ($side === 'k' || $side === 'q') {
				$step = $side === 'k' ? -1 : 1;
				for ($sq = $base + ($side === 'k' ? 7 : 0); $sq !== $king && ($b[$sq] ?? '') !== $rook; $sq += $step);
			} else {
				$sq = $base + ord($side) - 97;
			}
			if (($b[$sq] ?? '') !== $rook) continue;
			$out[$white ? ($sq > $king ? 'K' : 'Q') : ($sq > $king ? 'k' : 'q')] = $sq;
			$out[$white ? 'w' : 'b'] = $king;
		}
		return $out;
	}

	/** Hauptvariante der Fernpartie aus den gespeicherten Koordinatenzügen. $fen: Startstellung einer Partie Schach960, sonst leer. */
	public static function notation(string $uci, bool $mate = false, string $fen = ''): string {
		$uci = trim($uci);
		if ($uci === '') return '';
		if (strlen($uci) > 32768) throw new \DomainException('Partie zu lang');
		$moves = explode(' ', $uci);
		$b = self::read($fen === '' ? '*' : '[FEN "' . $fen . '"] *')['board'];
		$out = [];
		$ep = -1;
		foreach ($moves as $i => $move) {
			if (!preg_match('/^[a-h][1-8][a-h][1-8][qrbn]?$/D', $move)) throw new \DomainException('UCI');
			$from = self::square($move);
			$dest = substr($move, 2, 2);
			$to = self::square($dest);
			$white = $i % 2 === 0;
			$p = $b[$from] ?? '';
			$type = strtoupper($p);
			// Schach960: Der König zieht auf den eigenen Turm.
			$castle = $type === 'K' && ($b[$to] ?? '') === ($white ? 'R' : 'r');
			if (!$p || ctype_upper($p) !== $white || (!$castle && isset($b[$to]) && ctype_upper($b[$to]) === $white)) {
				throw new \DomainException('Zugfolge');
			}
			if ($white) $out[] = (intdiv($i, 2) + 1) . '.';
			$capture = isset($b[$to]) || ($type === 'P' && $to === $ep);
			$promotion = strtoupper($move[4] ?? '');
			if (($promotion !== '') !== ($type === 'P' && intdiv($to, 8) === ($white ? 7 : 0))) {
				throw new \DomainException('Umwandlung');
			}
			if ($castle) {
				$short = $to > $from;
				$base = $white ? 0 : 56;
				unset($b[$from], $b[$to]);
				$b[$base + ($short ? 5 : 3)] = $white ? 'R' : 'r';
				$to = $base + ($short ? 6 : 2);
				$san = $short ? 'O-O' : 'O-O-O';
			} elseif ($type === 'K' && $from === ($white ? 4 : 60) && abs($to - $from) === 2) {
				$short = $to > $from;
				$rook = $from + ($short ? 3 : -4);
				if (($b[$rook] ?? '') !== ($white ? 'R' : 'r') || !self::reaches($b, $rook, $from, false)) {
					throw new \DomainException('Rochade');
				}
				$b[intdiv($from + $to, 2)] = $b[$rook];
				unset($b[$rook]);
				$san = $short ? 'O-O' : 'O-O-O';
			} else {
				if (!self::reaches($b, $from, $to, $capture)) throw new \DomainException('Zug');
				$san = $type;
				if ($type === 'P') {
					$san = $capture ? $move[0] : '';
					if ($to === $ep) unset($b[$to + ($white ? -8 : 8)]);
				} else {
					$ambiguous = $sameFile = $sameRank = false;
					foreach ($b as $sq => $other) {
						if ($sq === $from || $other !== $p || !self::reaches($b, $sq, $to, $capture)) continue;
						$test = $b;
						unset($test[$sq]);
						$test[$to] = $p;
						if (!self::safe($test, $white)) continue;
						$ambiguous = true;
						$sameFile = $sameFile || $sq % 8 === $from % 8;
						$sameRank = $sameRank || intdiv($sq, 8) === intdiv($from, 8);
					}
					if ($ambiguous) $san .= !$sameFile ? $move[0] : (!$sameRank ? $move[1] : substr($move, 0, 2));
				}
				$san .= ($capture ? 'x' : '') . $dest . ($promotion ? '=' . $promotion : '');
			}
			if (!$castle) unset($b[$from]);
			$b[$to] = $promotion ? ($white ? $promotion : strtolower($promotion)) : $p;
			$ep = $type === 'P' && abs($to - $from) === 16 ? intdiv($from + $to, 2) : -1;
			if (!self::safe($b, $white)) throw new \DomainException('König im Schach');
			if (!self::safe($b, !$white)) $san .= $mate && $i === count($moves) - 1 ? '#' : '+';
			$out[] = $san;
		}
		return implode(' ', $out);
	}

	public static function read(string $pgn): ?array {
		if (strlen($pgn) > 2097152) return null;
		$clean = preg_replace('/\{[^}]*\}|;[^\n\r]*/',' ', $pgn);
		if ($clean === null || trim($clean) === '') return null;
		$clean = trim(str_replace("\xEF\xBB\xBF", '', $clean));
		$count = preg_match_all('/^[ \t]*\[Event\s+"/m', $clean);
		$parts = preg_split('/\n(?=[ \t]*\[Event\s+")/', $clean, 2, PREG_SPLIT_NO_EMPTY);
		if (!$parts) return null;
		$first = $parts[0];
		preg_match('/\[FEN\s+"([^"]+)"\]/',$first,$fen);
		$fields = explode(' ', $fen[1] ?? self::START);
		$rows = explode('/', $fields[0]);
		if (count($rows)!==8) return null;
		$b = [];
		foreach (array_reverse($rows) as $y=>$row) {
			$x = 0;
			foreach (str_split($row) as $ch) {
				if (str_contains('12345678',$ch)) $x += (int)$ch;
				elseif (str_contains('pnbrqkPNBRQK',$ch)) $b[8*$y+$x++] = $ch;
				else return null;
			}
			if ($x!==8) return null;
		}
		$white = ($fields[1] ?? 'w') === 'w';
		$ep = preg_match('/^[a-h][36]$/D',$fields[3] ?? '') ? self::square($fields[3]) : -1;
		$home = self::rooks($b, $fields[2] ?? '-');
		$body = preg_replace('/\[[^\]]*\]|\$\d+|\d+\.{1,3}/',' ', $first);
		if ($body === null) return null;
		for ($n=0; $n<16 && str_contains($body,'('); $n++) {
			$body = preg_replace('/\([^()]*\)/',' ', $body) ?? '';
		}
		$last = [];
		$ply = 0;
		foreach (preg_split('/\s+/',trim($body)) as $token) {
			$s = rtrim(str_replace(['0-0-0','0-0'],['O-O-O','O-O'],$token),'+#!?');
			if ($s==='' || $s==='...') continue;
			if (in_array($s,['*','1-0','0-1','1/2-1/2'],true)) break;
			if (++$ply>1000) return null;
			if (in_array($s,['O-O','O-O-O'],true)) {
				$base=$white?0:56;
				$short=$s==='O-O';
				$rook=$home[$white?($short?'K':'Q'):($short?'k':'q')];
				$from=$home[$white?'w':'b'];
				$to=$base+($short?6:2);
				if (($b[$from]??'')!==($white?'K':'k') || ($b[$rook]??'')!==($white?'R':'r')) return null;
				unset($b[$from],$b[$rook]);
				$b[$to]=$white?'K':'k';
				$b[$base+($short?5:3)]=$white?'R':'r';
				$last=[$from,$to];
				$ep=-1;
			} else {
				if (!preg_match('/^([KQRBN]?)([a-h]?)([1-8]?)(x?)([a-h][1-8])(?:=?([QRBN]))?$/D',$s,$m)) return null;
				$type=$m[1] ?: 'P';
				$to=self::square($m[5]);
				$take=$m[4]==='x';
				$pass=$take && $type==='P' && $to===$ep && !isset($b[$to]);
				if (!$pass && $take!==isset($b[$to])) return null;
				if (isset($b[$to]) && ctype_upper($b[$to])===$white) return null;
				$found=null;
				foreach ($b as $from=>$p) {
					if ($p!==($white?$type:strtolower($type)) || ($m[2] && $from%8!==ord($m[2])-97)
						|| ($m[3] && intdiv($from,8)!==(int)$m[3]-1) || !self::reaches($b,$from,$to,$take)) continue;
					$next=$b;
					unset($next[$from]);
					if ($pass) unset($next[$to+($white?-8:8)]);
					$next[$to]=isset($m[6])?($white?$m[6]:strtolower($m[6])):$p;
					if (!self::safe($next,$white)) continue;
					if ($found!==null) return null;
					$found=$next;
					$last=[$from,$to];
				}
				if ($found===null) return null;
				$b=$found;
				$ep=$type==='P' && abs($last[0]-$to)===16 ? intdiv($last[0]+$to,2) : -1;
			}
			$white=!$white;
		}
		return ['board'=>$b,'last'=>$last,'count'=>max(1,$count)];
	}
}
