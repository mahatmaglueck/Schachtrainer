<?php
declare(strict_types=1);

namespace OCA\Schachtrainer\Service;

/** Begrenzte Vorschau der ersten Hauptvariante. Keine Engine und kein externer Dienst. */
final class PgnPosition {
	private const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

	private static function square(string $name): int {
		return ord($name[0]) - 97 + 8 * ((int)$name[1] - 1);
	}

	private static function reaches(array $board, int $from, int $to, bool $take): bool {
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

	private static function safe(array $b, bool $white): bool {
		$king = array_search($white ? 'K' : 'k', $b, true);
		if ($king === false) return false;
		foreach ($b as $sq=>$p) {
			if (ctype_upper($p) !== $white && self::reaches($b, $sq, $king, true)) return false;
		}
		return true;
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
				$rook=$base+($short?7:0);
				$from=$base+4;
				$to=$base+($short?6:2);
				if (($b[$from]??'')!==($white?'K':'k') || ($b[$rook]??'')!==($white?'R':'r')) return null;
				$b[$to]=$b[$from];
				$b[$base+($short?5:3)]=$b[$rook];
				unset($b[$from],$b[$rook]);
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
