<?php
declare(strict_types=1);

namespace OCA\Schachtrainer\Service;

/**
 * Wer spielt gegen wen, und wer steht wo? Reine Rechnung ohne Datenbank, für Cups.
 * Personen sind Nummern über 0. Die 0 heißt spielfrei und bringt einen Punkt.
 * Ergebnis einer Partie: „w“ und „b“ für den Sieger, „d“ für Remis, „+“ kampflos für Weiß, „-“ für niemanden, leer solange sie läuft.
 */
final class CupPlan {
	/** So viele Versuche, bevor eine Auslosung ihre Wünsche lockert. Reicht weit, wenn überhaupt eine möglich ist. */
	private const STEPS = 20000;

	/** So viele Runden gibt es höchstens, ohne dass sich eine Begegnung wiederholt. */
	public static function most(int $n): int {
		return $n % 2 ? $n : max(1, $n - 1);
	}

	/**
	 * Jeder gegen jeden: alle Runden auf einmal, im Kreis gedreht.
	 * @param list<int> $ids
	 * @return list<list<array{0:int,1:int}>>
	 */
	public static function circle(array $ids): array {
		if (count($ids) % 2) {
			$ids[] = 0;
		}
		$n = count($ids);
		$out = $games = [];
		for ($r = 0; $r < $n - 1; $r++) {
			$round = [];
			for ($i = 0; $i < $n / 2; $i++) {
				$round[] = $pair = self::sides($ids[$i], $ids[$n - 1 - $i], $games, ($r + $i) % 2 === 1);
				$games[] = ['white' => $pair[0], 'black' => $pair[1]];
			}
			$out[] = $round;
			// Der Erste bleibt sitzen, alle anderen rücken einen Platz weiter.
			array_splice($ids, 1, 0, [array_pop($ids)]);
		}
		return $out;
	}

	/**
	 * Nach Punkten: Wer ähnlich viele hat, spielt gegeneinander, niemand zweimal gegen dieselbe Person, spielfrei höchstens einmal.
	 * @param list<int> $ids der Rangliste nach, die besten zuerst
	 * @param array $games alle bisherigen Partien dieses Turniers
	 * @param int $left so viele Runden folgen danach noch
	 * @return list<array{0:int,1:int}>
	 */
	public static function swiss(array $ids, array $games, int $left): array {
		$points = self::points($games);
		$met = [];
		foreach ($games as $g) {
			$met[self::key((int)$g['white'], (int)$g['black'])] = true;
		}
		if (count($ids) % 2) {
			$ids[] = 0;
			$points[0] = -1;
		}
		// Bei wenigen Leuten kann eine Auslosung die nächste unmöglich machen. Dann eine andere suchen.
		$tight = $left > 0 && count($ids) <= 14;
		$steps = self::STEPS;
		$pairs = $tight ? self::fit($ids, $points, $met, $steps, $ids) : null;
		$steps = self::STEPS;
		$pairs ??= self::fit($ids, $points, $met, $steps, null);
		$steps = self::STEPS;
		// Geht es gar nicht anders, treffen sich zwei noch einmal.
		$pairs ??= self::fit($ids, $points, [], $steps, null);
		$out = [];
		foreach ($pairs as $i => [$a, $b]) {
			$out[] = self::sides($a, $b, $games, $i % 2 === 1);
		}
		return $out;
	}

	/** @return array<int,float> Punkte je Person */
	public static function points(array $games): array {
		$p = [];
		foreach ($games as $g) {
			[$w, $b] = self::share((string)$g['result']);
			$p[(int)$g['white']] = ($p[(int)$g['white']] ?? 0) + $w;
			$p[(int)$g['black']] = ($p[(int)$g['black']] ?? 0) + $b;
		}
		return $p;
	}

	/**
	 * Punkte, dann die Punkte der Gegner, dann die Punkte der besiegten Gegner. Wer in allem gleich ist, teilt sich den Platz.
	 * @param list<int> $ids
	 * @return list<array{id:int,points:float,place:int,tie:bool}> tie: Der Platz hing an den Punkten der Gegner
	 */
	public static function table(array $ids, array $games): array {
		$points = self::points($games);
		$rows = [];
		foreach ($ids as $id) {
			$rows[$id] = ['id' => $id, 'sort' => [$points[$id] ?? 0, 0, 0]];
		}
		foreach ($games as $g) {
			$sides = [(int)$g['white'], (int)$g['black']];
			if (!$sides[1] || (string)$g['result'] === '') {
				continue;
			}
			foreach (self::share((string)$g['result']) as $i => $got) {
				if (isset($rows[$sides[$i]])) {
					$opp = $points[$sides[1 - $i]] ?? 0;
					$rows[$sides[$i]]['sort'][1] += $opp;
					$rows[$sides[$i]]['sort'][2] += $opp * $got;
				}
			}
		}
		$rows = array_values($rows);
		usort($rows, fn (array $a, array $b) => $b['sort'] <=> $a['sort'] ?: $a['id'] <=> $b['id']);
		$out = [];
		foreach ($rows as $i => $r) {
			$before = $rows[$i - 1]['sort'] ?? null;
			$out[] = ['id' => $r['id'], 'points' => (float)$r['sort'][0], 'place' => $before && $before == $r['sort'] ? $out[$i - 1]['place'] : $i + 1,
				'tie' => $before && $before[0] == $r['sort'][0] && $before != $r['sort']];
		}
		return $out;
	}

	/** @return array{0:float,1:float} */
	private static function share(string $result): array {
		return ['w' => [1.0, 0.0], '+' => [1.0, 0.0], 'b' => [0.0, 1.0], 'd' => [.5, .5]][$result] ?? [0.0, 0.0];
	}

	private static function key(int $a, int $b): string {
		return min($a, $b) . '-' . max($a, $b);
	}

	/** Weiß bekommt, wer es bisher seltener hatte, sonst wer zuletzt Schwarz hatte. Spielfrei steht immer rechts. */
	private static function sides(int $a, int $b, array $games, bool $flip): array {
		if (!$a || !$b) {
			return [$a ?: $b, 0];
		}
		$more = [$a => 0, $b => 0];
		$last = [$a => 0, $b => 0];
		foreach ($games as $g) {
			foreach ((int)$g['black'] ? [[(int)$g['white'], 1], [(int)$g['black'], -1]] : [] as [$id, $side]) {
				if (isset($more[$id])) {
					$more[$id] += $side;
					$last[$id] = $side;
				}
			}
		}
		$c = [$more[$a], $last[$a]] <=> [$more[$b], $last[$b]];
		return $c < 0 || (!$c && !$flip) ? [$a, $b] : [$b, $a];
	}

	/**
	 * Von oben nach unten: Die obere Hälfte einer Punktgruppe trifft auf die untere, was nicht aufgeht, kommt in die nächste.
	 * $all: Danach muss für diese Leute noch eine Runde ohne Wiederholung möglich sein.
	 * @return list<array{0:int,1:int}>|null
	 */
	private static function fit(array $left, array $points, array $met, int &$steps, ?array $all): ?array {
		if (!$left) {
			$more = self::STEPS;
			return $all === null || self::fit($all, $points, $met, $more, null) !== null ? [] : null;
		}
		$a = array_shift($left);
		$same = 0;
		while (isset($left[$same]) && ($points[$left[$same]] ?? 0) == ($points[$a] ?? 0)) {
			$same++;
		}
		$half = max(0, intdiv($same + 1, 2) - 1);
		$order = $same ? array_merge(range($half, $same - 1), $half ? range($half - 1, 0) : []) : [];
		for ($i = $same; $i < count($left); $i++) {
			$order[] = $i;
		}
		foreach ($order as $i) {
			$key = self::key($a, $left[$i]);
			if (isset($met[$key])) {
				continue;
			}
			if (--$steps < 0) {
				return null;
			}
			$rest = $left;
			unset($rest[$i]);
			$pairs = self::fit(array_values($rest), $points, $met + [$key => true], $steps, $all);
			if ($pairs !== null) {
				return [[$a, $left[$i]], ...$pairs];
			}
		}
		return null;
	}
}
