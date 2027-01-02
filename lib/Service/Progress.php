<?php
declare(strict_types=1);

namespace OCA\Schachtrainer\Service;

/**
 * Spielstand und Lernkarten von mehreren Geräten. Jedes Gerät schickt seinen ganzen Stand und nennt den Serverstand, auf dem er aufbaut.
 * Passt der noch, gilt der neue Stand unverändert, auch Gelöschtes bleibt gelöscht. Hat inzwischen ein anderes Gerät gespeichert,
 * werden beide zusammengeführt, damit keines den Fortschritt des anderen löscht.
 * Gerechnet wird mit Objekten statt Listen: So bleibt ein leeres {} im Browser ein Objekt.
 */
class Progress {
	/** @return array{0:\stdClass,1:bool} zu speichernder Stand und ob er vom geschickten abweicht */
	public static function hero(?\stdClass $old, \stdClass $new): array {
		$was = $new->was ?? null;
		unset($new->was);
		if (!$old) {
			return [$new, false];
		}
		// Sichtbarkeit ändert nur /api/ui. Ein länger offenes Fenster kennt die neue Wahl nicht.
		foreach (['pub', 'prof'] as $k) {
			if (is_bool($old->$k ?? null)) {
				$new->$k = $old->$k;
			}
		}
		if (self::num($old, 'rst') !== self::num($new, 'rst')) {
			return self::num($old, 'rst') > self::num($new, 'rst') ? [$old, true] : [$new, false];
		}
		$at = self::num($old, 'last');
		if ($at === 0 || $was === $at || self::num($new, 'last') === $at) {
			return [$new, false];
		}
		$rank = fn (\stdClass $s) => [self::num($s, 'ngp'), self::num($s, 'xp') + self::num($s, 'eloN')];
		[$a, $b] = $rank($new) >= $rank($old) ? [$new, $old] : [$old, $new];
		$out = self::copy($a);
		if (self::num($a, 'ngp') === self::num($b, 'ngp')) {
			self::each($out, $b, ['done', 'skip'], fn ($x, $y) => $x);
			self::each($out, $b, ['stars'], fn ($x, $y) => max($x, $y));
		}
		self::each($out, $b, ['cnt', 'th', 'learningCrests', 'trainDays'], fn ($x, $y) => max($x, $y));
		self::each($out, $b, ['nar', 'gt', 'lw'], fn ($x, $y) => $x);
		self::each($out, $b, ['bs'], fn ($x, $y) => self::num($y, 'n') > self::num($x, 'n') ? $y : $x);
		self::each($out, $b, ['lq'], fn ($x, $y) => self::text($y, 'day') > self::text($x, 'day') ? $y : $x);
		self::each($out, $b, ['mg'], fn ($x, $y) => self::num($y, 'w') > self::num($x, 'w') ? $y : $x);
		$games = fn ($o) => self::num($o, 'w') + self::num($o, 'd') + self::num($o, 'l');
		self::each($out, $b, ['opp'], fn ($x, $y) => $games($y) > $games($x) ? $y : $x);
		// Übungen im Index (58e-uebungen.js): Einträge beider Geräte nach Zeit, die letzten 150.
		if (is_array($b->ixe ?? null)) {
			$out->ixe = self::union(is_array($a->ixe ?? null) ? $a->ixe : [], $b->ixe);
			usort($out->ixe, fn ($x, $y) => self::num($x, 'a') <=> self::num($y, 'a'));
			$out->ixe = array_slice($out->ixe, -150);
		}
		// Geschafftes des Tages (40b-heute-liste.js): am selben Tag von beiden Geräten, sonst der spätere Tag.
		$tl = self::map($b->tl ?? null);
		$da = self::map($a->tl ?? null);
		if ($tl && self::text($tl, 'd') >= self::text($da, 'd')) {
			$out->tl = self::copy($tl);
			if ($da && self::text($tl, 'd') === self::text($da, 'd')) {
				$ids = array_map(fn ($x) => self::text($x, 'i'), (array)($da->l ?? []));
				$out->tl->l = [...(array)($da->l ?? []), ...array_values(array_filter((array)($tl->l ?? []), fn ($x) => !in_array(self::text($x, 'i'), $ids, true)))];
			}
		}
		// Zughilfe: die spätere Messung zählt.
		if (self::map($b->zh ?? null) && self::num($b->zh, 'at') > self::num(self::map($a->zh ?? null) ?? new \stdClass(), 'at')) {
			$out->zh = $b->zh;
		}
		// Besiegte Weltmeister: je Name die meisten Siege, die nächste Herausforderung zum späteren Termin.
		if (self::map($b->wc ?? null)) {
			$out->wc = self::map($out->wc ?? null) ?? new \stdClass();
			self::each($out->wc, $b->wc, ['won'], fn ($x, $y) => max($x, $y));
			$out->wc->next = max(self::num($out->wc, 'next'), self::num($b->wc, 'next'));
		}
		if (self::map($b->study ?? null)) {
			$out->study = self::map($out->study ?? null) ?? new \stdClass();
			foreach (get_object_vars($b->study) as $k => $v) {
				if (!isset($out->study->$k)) {
					$out->study->$k = $v;
				} elseif (self::map($v)) {
					self::each($out->study, $b->study, [$k], fn ($x, $y) => $x);
				}
			}
		}
		foreach (['xp', 'bestStreak'] as $k) {
			if (isset($b->$k)) {
				$out->$k = max(self::num($a, $k), self::num($b, $k));
			}
		}
		// Die Wertung gehört zu ihrer Partienzahl und ihrem Verlauf.
		if (self::num($b, 'eloN') > self::num($a, 'eloN')) {
			foreach (['elo', 'eloN', 'eloH', 'eloBest'] as $k) {
				if (isset($b->$k)) {
					$out->$k = $b->$k;
				}
			}
		}
		foreach (['streak' => 'last', 'day' => 'd'] as $k => $date) {
			$x = $a->$k ?? null;
			$y = $b->$k ?? null;
			if ([self::text($y, $date), self::num($y, 'n')] > [self::text($x, $date), self::num($x, 'n')]) {
				$out->$k = $y;
			}
		}
		if (is_array($b->badges ?? null)) {
			$out->badges = self::union(is_array($a->badges ?? null) ? $a->badges : [], $b->badges);
			usort($out->badges, fn ($x, $y) => self::num($y, 'ts') <=> self::num($x, 'ts'));
		}
		foreach (['pro', 'pro0'] as $k) {
			if (empty($out->$k) && !empty($b->$k)) {
				$out->$k = $b->$k;
			}
		}
		$out->last = max($at, self::num($new, 'last')) + 1;
		return [$out, true];
	}

	/** Lernkarten, Fähigkeiten, Notizen. @return array{0:\stdClass,1:bool} wie bei hero() */
	public static function plan(?\stdClass $old, \stdClass $new): array {
		$was = $new->srv ?? null;
		unset($new->srv);
		// Ohne „v“ leert ein älteres Gerät den Stand beim Zurücksetzen.
		if (($new->v ?? null) !== 1 || ($old->v ?? null) !== 1) {
			return [$new, false];
		}
		if (self::num($old, 'rst') !== self::num($new, 'rst')) {
			return self::num($old, 'rst') > self::num($new, 'rst') ? [$old, true] : [$new, false];
		}
		$at = self::num($old, 'at');
		if ($at === 0 || $was === $at || self::num($new, 'at') === $at) {
			return [$new, false];
		}
		[$a, $b] = self::num($new, 'at') >= $at ? [$new, $old] : [$old, $new];
		$out = self::copy($a);
		$later = fn ($x, $y) => [self::text($y, 'day'), self::num($y, 'n')] > [self::text($x, 'day'), self::num($x, 'n')] ? $y : $x;
		self::each($out, $b, ['cards', 'strategy', 'lessons', 'rules'], $later);
		self::each($out, $b, ['skills'], self::skill(...));
		self::each($out, $b, ['notes', 'familiar'], fn ($x, $y) => $x);
		if (is_array($b->personal ?? null)) {
			$out->personal = self::union(is_array($a->personal ?? null) ? $a->personal : [], $b->personal);
		}
		$out->summary = $later($a->summary ?? null, $b->summary ?? null);
		$probe = fn ($p) => [!empty($p->finished) ? 1 : 0, self::num($p, 'solved')];
		$out->probe = $probe($b->probe ?? null) > $probe($a->probe ?? null) ? $b->probe : ($a->probe ?? null);
		foreach (['summary', 'probe'] as $k) {
			if ($out->$k === null) {
				unset($out->$k);
			}
		}
		$out->at = max($at, self::num($new, 'at')) + 1;
		return [$out, true];
	}

	/** Eine Fähigkeit: Belege beider Geräte, der Rest vom Gerät mit dem jüngeren Beleg. */
	private static function skill(mixed $x, mixed $y): mixed {
		if (!self::map($x) || !self::map($y)) {
			return self::map($x) ? $x : $y;
		}
		$tries = fn (\stdClass $s) => is_array($s->attempts ?? null) ? $s->attempts : [];
		$time = fn (\stdClass $s) => max([0, ...array_map(fn ($t) => self::num($t, 'time'), $tries($s))]);
		$out = self::copy($time($y) > $time($x) ? $y : $x);
		$all = self::union($tries($x), $tries($y));
		usort($all, fn ($p, $q) => self::num($p, 'time') <=> self::num($q, 'time'));
		$out->attempts = array_slice($all, -5);
		foreach (['placed', 'probe'] as $k) {
			if (!empty($x->$k) || !empty($y->$k)) {
				$out->$k = true;
			}
		}
		foreach (['qualified', 'reviewed', 'start'] as $k) {
			$first = array_filter([$x->$k ?? null, $y->$k ?? null]);
			if ($first) {
				$out->$k = min($first);
			}
		}
		return $out;
	}

	/** Einträge des anderen Geräts ergänzen. Kennen beide einen Eintrag, entscheidet $both(eigener, anderer). */
	private static function each(\stdClass $out, \stdClass $other, array $fields, callable $both): void {
		foreach ($fields as $f) {
			$from = self::map($other->$f ?? null);
			if (!$from) {
				continue;
			}
			$to = self::map($out->$f ?? null) ?? new \stdClass();
			foreach (get_object_vars($from) as $k => $v) {
				$to->{$k} = isset($to->{$k}) ? $both($to->{$k}, $v) : $v;
			}
			$out->$f = $to;
		}
	}

	private static function union(array $a, array $b): array {
		$out = [];
		foreach ([...$a, ...$b] as $x) {
			$out[json_encode($x)] ??= $x;
		}
		return array_values($out);
	}

	private static function map(mixed $x): ?\stdClass {
		return $x instanceof \stdClass ? $x : null;
	}

	private static function num(mixed $o, string $k): int|float {
		$v = $o instanceof \stdClass ? ($o->$k ?? 0) : 0;
		return is_int($v) || is_float($v) ? $v : 0;
	}

	private static function text(mixed $o, string $k): string {
		$v = $o instanceof \stdClass ? ($o->$k ?? '') : '';
		return is_string($v) ? $v : '';
	}

	private static function copy(\stdClass $x): \stdClass {
		return json_decode((string)json_encode($x));
	}
}
