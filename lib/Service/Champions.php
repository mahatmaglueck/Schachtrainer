<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Service;

use OCA\Schachtrainer\AppInfo\Application;
use OCP\DB\QueryBuilder\IQueryBuilder;
use OCP\Files\NotFoundException;
use OCP\IConfig;
use OCP\IDBConnection;

/**
 * Die Weltmeister: Die FIDE-Liste kennt nur Spieler, die sie heute führt. Fischer, Tal oder Capablanca fehlen dort.
 * Hier stehen alle, mit ihren Partien aus den geladenen Weltmeisterschaften (WorldMatches).
 *
 * „Du spielst wie …“ vergleicht den Stil: Eröffnungswahl, Rochade, welche Figuren ziehen und wohin. Jeder wird an seinesgleichen gemessen,
 * der Benutzer an Spielern seiner Stärke, der Weltmeister an den anderen Weltmeistern. Sonst käme bei allen derselbe Name heraus.
 * Wie gut das trägt, steht in docs/weltmeister.md.
 */
class Champions {
	/** Kennung = Nachname, wie er in den Partien steht. Dazu Name, Jahr des ersten Titels (auch der FIDE-Titel von 1993 bis 2006) und, wo er anders heißt als gerufen, der Anfangsbuchstabe des Vornamens. */
	public const ALL = [
		'steinitz' => ['Wilhelm Steinitz', 1886], 'lasker' => ['Emanuel Lasker', 1894], 'capablanca' => ['José Raúl Capablanca', 1921],
		'alekhine' => ['Alexander Alekhine', 1927], 'euwe' => ['Max Euwe', 1935], 'botvinnik' => ['Mikhail Botvinnik', 1948],
		'smyslov' => ['Vasily Smyslov', 1957], 'tal' => ['Mikhail Tal', 1960], 'petrosian' => ['Tigran Petrosian', 1963],
		'spassky' => ['Boris Spassky', 1969], 'fischer' => ['Bobby Fischer', 1972, 'R'], 'karpov' => ['Anatoly Karpov', 1975],
		'kasparov' => ['Garry Kasparov', 1985], 'khalifman' => ['Alexander Khalifman', 1999], 'kramnik' => ['Vladimir Kramnik', 2000],
		'anand' => ['Viswanathan Anand', 2000], 'ponomariov' => ['Ruslan Ponomariov', 2002], 'kasimdzhanov' => ['Rustam Kasimdzhanov', 2004],
		'topalov' => ['Veselin Topalov', 2005], 'carlsen' => ['Magnus Carlsen', 2013], 'ding' => ['Ding Liren', 2023],
		'gukesh' => ['Gukesh Dommaraju', 2024], 'sindarov' => ['Javokhir Sindarov', 2026],
	];
	/** Nur sie treten als Gegner auf (WC_DUEL in 47b-herausforderung.js): Wer lebt oder erst kurz tot ist, wird weder Herausforderer noch nachgebaut. */
	public const LEGENDS = ['steinitz', 'lasker', 'capablanca', 'alekhine', 'euwe', 'botvinnik', 'smyslov', 'tal', 'petrosian', 'fischer'];
	/** So viele Partien braucht der Vergleich, so viele der neuesten zählen. */
	public const NEED = 20;
	private const KEEP = 100;
	/** Bei fast gleichem Abstand bleibt der bisherige Name stehen, sonst wechselte er nach jeder Partie. */
	private const STAY = 0.08;
	/** Gemessen an 426 Turnierspielern: je Merkmal Steigung je Elo, Wert bei 1500, Streuung und wie verlässlich es ist. */
	private const NORM = [
		[0.0000838, 0.1919, 0.8096, 0.85], [-0.0000207, 0.3217, 0.3312, 0.55], [-0.0001668, 9.6828, 2.1195, 0.31], [-0.000032, 0.1471, 0.0431, 0.18],
		[0.0000226, 0.1581, 0.034, 0.11], [0.0000009, 0.1218, 0.0368, 0.03], [-0.0001243, 1.1782, 0.3984, 0.09], [0.0000343, 0.1925, 0.0395, 0.08],
	];
	private const FOLDER = 'wm';
	private const FILE = 'weltmeister.json';

	public function __construct(
		private IDBConnection $db,
		private IConfig $config,
		private WorldMatches $matches,
		private Depot $depot,
	) {
	}

	/** Wer steht hinter „Fischer, Robert James“, „Tal,M“ oder „Gukesh D“? */
	public static function who(string $name): ?string {
		[$last, $first] = array_map('trim', explode(',', $name, 2) + [1 => '']);
		if ($first === '') {
			[$last, $first] = explode(' ', $last, 2) + [1 => ''];
		}
		$id = mb_strtolower($last);
		// Gukesh Dommaraju steht in manchen Listen unter seinem Vaternamen.
		$id = $id === 'dommaraju' ? 'gukesh' : $id;
		if (!isset(self::ALL[$id])) {
			return null;
		}
		// Emanuel und nicht Edward Lasker
		return $first === '' || str_contains(self::ALL[$id][2] ?? implode('', array_map(fn ($w) => $w[0], explode(' ', self::ALL[$id][0]))), $first[0]) ? $id : null;
	}

	/** Züge als [Figur, Reihe], Rochade als ['O', 0]. Aus der Kurznotation. */
	public static function fromSan(array $san): array {
		return array_map(function (string $m): array {
			if ($m[0] === 'O') {
				return ['O', 0];
			}
			preg_match_all('/[a-h]([1-8])/', $m, $r);
			return [str_contains('NBRQK', $m[0]) ? $m[0] : 'P', (int)end($r[1])];
		}, $san);
	}

	/** Dasselbe aus Zügen wie „e2e4“, null, wenn die Partie nicht mit der Grundstellung beginnt. */
	public static function fromUci(array $uci): ?array {
		$at = [];
		foreach (str_split('RNBQKBNR') as $i => $p) {
			$f = chr(97 + $i);
			$at += [$f . '1' => $p, $f . '8' => $p, $f . '2' => 'P', $f . '7' => 'P'];
		}
		$out = [];
		foreach ($uci as $m) {
			$from = substr($m, 0, 2);
			$to = substr($m, 2, 2);
			$p = $at[$from] ?? null;
			if ($p === null || strlen($to) < 2) {
				return null;
			}
			unset($at[$from]);
			$at[$to] = isset($m[4]) ? strtoupper($m[4]) : $p;
			if ($p === 'K' && abs(ord($from[0]) - ord($to[0])) === 2) {
				$rook = ($to[0] === 'g' ? 'h' : 'a') . $to[1];
				unset($at[$rook]);
				$at[($to[0] === 'g' ? 'f' : 'd') . $to[1]] = 'R';
				$out[] = ['O', 0];
			} else {
				$out[] = [$p, (int)$to[1]];
			}
		}
		return $out;
	}

	/** Eine Partie zählen. first: der erste Zug dieser Seite, „e4“ oder „e2e4“. */
	public static function count(array $moves, string $side, string $first): array {
		$c = ['white' => $side === 'w', 'n' => 0, 'open' => 0, 'castle' => 20, 'K' => 0, 'N' => 0, 'Q' => 0, 'early' => 0, 'up' => 0];
		$to = substr($first, -2);
		$c['open'] = $side === 'w' ? ($to === 'e4' ? 1 : ($to === 'd4' ? -1 : 0)) : (int)in_array($to, ['e5', 'd5'], true);
		// Als Antwort zählt nur der Doppelschritt des Bauern
		if (($moves[$side === 'w' ? 0 : 1][0] ?? '') !== 'P') {
			$c['open'] = 0;
		}
		for ($i = $side === 'w' ? 0 : 1, $k = 0; $i < count($moves); $i += 2, $k++) {
			[$p, $rank] = $moves[$i];
			$c['n']++;
			if ($p === 'O') {
				$c['castle'] = min($c['castle'], $k);
				$c['K']++;
				continue;
			}
			if (isset($c[$p])) {
				$c[$p]++;
			}
			$c['early'] += (int)($p === 'Q' && $k < 15);
			$c['up'] += (int)(in_array($p, ['N', 'B', 'R', 'Q'], true) && ($side === 'w' ? $rank >= 5 : $rank <= 4));
		}
		return $c;
	}

	/** Acht Merkmale über alle Partien. */
	public static function traits(array $games): array {
		$sum = fn (string $k) => array_sum(array_column($games, $k));
		$open = function (bool $white) use ($games): float {
			$o = array_column(array_filter($games, fn ($g) => $g['white'] === $white), 'open');
			return $o ? array_sum($o) / count($o) : 0.0;
		};
		$g = max(1, count($games));
		$n = max(1, $sum('n'));
		return [$open(true), $open(false), $sum('castle') / $g, $sum('K') / $n, $sum('N') / $n, $sum('Q') / $n, $sum('early') / $g, $sum('up') / $n];
	}

	/** Abstand vom Üblichen, begrenzt, damit ein einzelnes Merkmal nicht alles bestimmt. */
	private static function z(array $t, array $mean, array $sd): array {
		return array_map(fn ($v, $m, $s) => $s > 0 ? max(-3.0, min(3.0, ($v - $m) / $s)) : 0.0, $t, $mean, $sd);
	}

	/**
	 * Wem ähnelt der Stil? 1 heißt gleich, 0 kein Zusammenhang.
	 * @param array<string,array> $masters Merkmale je Weltmeister
	 * @return array<string,float> der Ähnlichste zuerst
	 */
	public static function rank(array $traits, int $elo, array $masters): array {
		if (count($masters) < 4) {
			return [];
		}
		$e = max(1000, min(2600, $elo)) - 1500;
		$me = self::z($traits, array_map(fn ($n) => $n[1] + $n[0] * $e, self::NORM), array_column(self::NORM, 2));
		$mean = $sd = [];
		foreach (array_keys(self::NORM) as $i) {
			$x = array_column($masters, $i);
			$mean[$i] = array_sum($x) / count($x);
			$sd[$i] = sqrt(array_sum(array_map(fn ($v) => ($v - $mean[$i]) ** 2, $x)) / count($x));
		}
		$w = array_column(self::NORM, 3);
		$dot = fn (array $a, array $b) => array_sum(array_map(fn ($k, $x, $y) => $k * $x * $y, $w, $a, $b));
		$out = [];
		foreach ($masters as $id => $t) {
			$m = self::z($t, $mean, $sd);
			$len = sqrt($dot($me, $me) * $dot($m, $m));
			$out[$id] = $len > 0 ? $dot($me, $m) / $len : 0.0;
		}
		arsort($out);
		return $out;
	}

	/** Welche Partie gehört wem, und die Merkmale dazu. Einmal gerechnet, neu, sobald weitere Weltmeisterschaften geladen sind. */
	private function index(): array {
		$events = $this->matches->overview()['events'];
		$stand = '1:' . implode(',', array_column($events, 'id'));
		try {
			$d = json_decode($this->depot->folder(self::FOLDER)->getFile(self::FILE)->getContent(), true);
			if (is_array($d) && ($d['stand'] ?? '') === $stand) {
				return $d['by'];
			}
		} catch (NotFoundException $e) {
			// Noch nie gerechnet
		}
		$by = $counts = [];
		foreach ($events as $e) {
			foreach ($this->matches->games($e['id']) ?? [] as $i => $g) {
				$san = explode(' ', $g['s']);
				foreach (['w' => $g['w'], 'b' => $g['b']] as $side => $name) {
					if (($id = self::who($name)) === null) {
						continue;
					}
					$by[$id]['g'][] = [$e['id'], $i];
					if (count($san) >= 20) {
						$counts[$id][] = self::count(self::fromSan($san), $side, $san[$side === 'w' ? 0 : 1]);
					}
				}
			}
		}
		foreach ($counts as $id => $c) {
			if (count($c) >= 10) {
				$by[$id]['t'] = self::traits($c);
			}
		}
		if ($events) {
			$this->depot->write(self::FOLDER, self::FILE, json_encode(['stand' => $stand, 'by' => $by], JSON_THROW_ON_ERROR));
		}
		return $by;
	}

	/** Alle Weltmeister der Reihe nach, mit der Zahl ihrer geladenen Partien. */
	public function list(): array {
		$by = $this->index();
		return array_map(fn ($id, $c) => ['id' => $id, 'n' => $c[0], 'y' => $c[1], 'games' => count($by[$id]['g'] ?? [])], array_keys(self::ALL), self::ALL);
	}

	/** Die Partien eines Weltmeisters, neueste Weltmeisterschaft zuerst. */
	public function games(string $id): ?array {
		if (!isset(self::ALL[$id])) {
			return null;
		}
		$files = $out = [];
		foreach ($this->index()[$id]['g'] ?? [] as [$event, $i]) {
			$files[$event] ??= $this->matches->games($event) ?? [];
			if (isset($files[$event][$i])) {
				$g = $files[$event][$i];
				$out[] = $g + ['me' => self::who($g['w']) === $id ? 'w' : 'b', 'm' => $event];
			}
		}
		return $out;
	}

	/** Seine Weltmeisterschaften, neueste zuerst: Jahr, Zahl seiner Partien, im Zweikampf der Gegner und das Ergebnis aus seiner Sicht. */
	public function matches(string $id): array {
		$count = array_count_values(array_column($this->index()[$id]['g'] ?? [], 0));
		$out = [];
		foreach ($this->matches->overview()['events'] as $e) {
			if (!isset($count[$e['id']])) {
				continue;
			}
			$m = ['id' => $e['id'], 'y' => $e['y'], 'g' => $count[$e['id']], 'p' => $e['p']];
			if (isset($e['two'])) {
				[$me, $vs] = self::who($e['two'][0][0]) === $id ? $e['two'] : array_reverse($e['two']);
				$m += ['vs' => $vs[0], 'pts' => [$me[1], $vs[1]]];
			}
			$out[] = $m;
		}
		return $out;
	}

	/** Partien zum Nachbauen als Gegner, für die Engine. */
	public function forBot(string $id): ?array {
		if (!in_array($id, self::LEGENDS, true)) {
			return null;
		}
		return array_map(function (array $g): array {
			$date = preg_match('/^\d{4}(\.\d\d\.\d\d)?$/D', $g['d']) ? $g['d'] : '????.??.??';
			return ['pgn' => "[Date \"$date\"]\n[Result \"{$g['r']}\"]\n\n{$g['s']} {$g['r']}", 'color' => $g['me']];
		}, array_slice($this->games($id) ?? [], 0, 150));
	}

	/** Die neuesten Partien des Benutzers, gezählt. */
	private function mine(string $uid): array {
		$q = $this->db->getQueryBuilder();
		$q->select('uci', 'my_color', 'played_at')->from('st_games')->where($q->expr()->eq('user_id', $q->createNamedParameter($uid)))
			->andWhere($q->expr()->isNotNull('uci'))->andWhere($q->expr()->isNotNull('my_color'))
			->andWhere($q->expr()->neq('source', $q->createNamedParameter('pgn')))->andWhere($q->expr()->neq('source', $q->createNamedParameter('duo')))
			->orderBy('played_at', 'DESC')->setMaxResults(self::KEEP);
		$rows = array_map(fn ($g) => [(int)$g['played_at'], (string)$g['uci'], (string)$g['my_color']], $q->executeQuery()->fetchAll());
		foreach (['white' => 'w', 'black' => 'b'] as $col => $side) {
			$q = $this->db->getQueryBuilder();
			$q->select('uci', 'updated')->from('st_matches')->where($q->expr()->eq($col, $q->createNamedParameter($uid)))
				->andWhere($q->expr()->eq('status', $q->createNamedParameter('done')))->andWhere($q->expr()->isNotNull('uci'))
				// Schach960 beginnt anders und sagt nichts über Eröffnungen.
				->andWhere($q->expr()->eq('neun', $q->createNamedParameter(MatchRules::NORMAL, IQueryBuilder::PARAM_INT)))
				->orderBy('updated', 'DESC')->setMaxResults(self::KEEP);
			foreach ($q->executeQuery()->fetchAll() as $g) {
				$rows[] = [(int)$g['updated'], (string)$g['uci'], $side];
			}
		}
		usort($rows, fn ($a, $b) => $b[0] <=> $a[0]);
		$out = [];
		foreach (array_slice($rows, 0, self::KEEP) as [, $uci, $side]) {
			$uci = preg_split('/\s+/', $uci, -1, PREG_SPLIT_NO_EMPTY) ?: [];
			$moves = count($uci) >= 20 ? self::fromUci($uci) : null;
			if ($moves) {
				$out[] = self::count($moves, $side, $uci[$side === 'w' ? 0 : 1]);
			}
		}
		return $out;
	}

	/** Wie wer spielt dieser Benutzer? id und pct fehlen, solange es zu wenig Partien gibt. */
	public function like(string $uid): array {
		$games = $this->mine($uid);
		$old = $this->saved([$uid])[$uid] ?? null;
		$out = ['games' => count($games)];
		if (count($games) >= self::NEED) {
			$hero = json_decode($this->config->getUserValue($uid, Application::APP_ID, 'hero', '{}'), true);
			$rank = self::rank(self::traits($games), (int)($hero['elo'] ?? 1200), array_filter(array_map(fn ($b) => $b['t'] ?? null, $this->index())));
			$id = array_key_first($rank);
			if ($id !== null && $old && isset($rank[$old['id']]) && $rank[$old['id']] >= $rank[$id] - self::STAY) {
				$id = $old['id'];
			}
			if ($id !== null && $rank[$id] > 0) {
				$out += ['id' => $id, 'pct' => (int)round(100 * $rank[$id])];
			}
		}
		$new = isset($out['id']) ? ['id' => $out['id'], 'pct' => $out['pct']] : null;
		if ($new !== $old) {
			$this->config->setUserValue($uid, Application::APP_ID, 'like', (string)json_encode($new));
		}
		return $out;
	}

	/**
	 * Zuletzt gerechnete Vorbilder, für die Profile der anderen.
	 * @param string[] $uids
	 * @return array<string,array{id:string,pct:int}>
	 */
	public function saved(array $uids): array {
		$out = [];
		foreach ($uids as $uid) {
			$d = json_decode($this->config->getUserValue($uid, Application::APP_ID, 'like', 'null'), true);
			if (is_array($d) && isset(self::ALL[$d['id'] ?? ''])) {
				$out[$uid] = ['id' => $d['id'], 'pct' => max(0, min(100, (int)($d['pct'] ?? 0)))];
			}
		}
		return $out;
	}
}
