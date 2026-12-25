<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Service;

/**
 * Was eine nachgeladene Geschichte enthalten darf: Texte, Bilder, Aufnahmen und Angaben aus festen Listen. Nie Programm.
 * Alles andere fällt weg, und fehlt etwas Nötiges, gilt die ganze Geschichte nicht. Beschreibung: inhalte/ANLEITUNG.txt
 */
final class StoryFormat {
	/** Nach dieser Stufe richtet sich ein Paket. Steht im Verzeichnis eine höhere, braucht die Geschichte ein App-Update. */
	public const LEVEL = 1;
	private const LANGS = ['de', 'en', 'es', 'fr', 'pt', 'zh', 'ru', 'nl', 'it', 'pl', 'ja'];
	private const CONDS = ['caps', 'ncaps', 'castle', 'kingRest', 'out', 'promo', 'minMoves', 'maxMoves'];

	/** Nur Text: keine spitzen Klammern, kein gerades Anführungszeichen, keine Steuerzeichen. */
	private static function line(mixed $s, int $max = 1500): ?string {
		return is_string($s) && trim($s) !== '' && mb_strlen($s) <= $max && preg_match('/^[^<>"\\\\\x00-\x1f]+$/uD', $s) ? $s : null;
	}

	/** Sprache → Text. Deutsch und Englisch müssen da sein. $many: Sprache → Liste von Absätzen. */
	private static function text(mixed $v, bool $many = false): ?array {
		$out = [];
		foreach (self::LANGS as $l) {
			if (!is_array($v) || !isset($v[$l])) {
				continue;
			}
			$parts = array_map(fn ($x) => self::line($x), $many ? (is_array($v[$l]) ? array_values($v[$l]) : [null]) : [$v[$l]]);
			if (!$parts || count($parts) > 8 || in_array(null, $parts, true)) {
				return null;
			}
			$out[$l] = $many ? $parts : $parts[0];
		}
		return isset($out['de'], $out['en']) ? $out : null;
	}

	private static function int(mixed $v, int $min, int $max): ?int {
		return is_int($v) && $v >= $min && $v <= $max ? $v : null;
	}

	private static function word(mixed $v, string $pattern): ?string {
		return is_string($v) && preg_match('/^(?:' . $pattern . ')$/D', $v) ? $v : null;
	}

	private static function words(mixed $v, string $pattern, int $max): ?array {
		$out = is_array($v) ? array_map(fn ($x) => self::word($x, $pattern), array_values($v)) : [];
		return $out && count($out) <= $max && !in_array(null, $out, true) ? $out : null;
	}

	/** Fehlt etwas Nötiges, null. */
	private static function all(array $a): ?array {
		return in_array(null, $a, true) ? null : $a;
	}

	private static function task(mixed $t): ?array {
		if (!is_array($t)) {
			return null;
		}
		$n = self::int($t['n'] ?? 1, 1, 5);
		return match ($t['type'] ?? null) {
			'tactics' => self::all(['type' => 'tactics', 'n' => $n, 'themes' => self::words($t['themes'] ?? null, '[A-Za-z0-9]{3,30}', 6)]),
			'opening' => self::all(['type' => 'opening', 'n' => $n]),
			'ending' => self::all(['type' => 'ending', 'n' => $n, 'ending' => self::word($t['ending'] ?? null, '[a-z0-9]{2,12}')]),
			'duel' => self::duel($t),
			default => null,
		};
	}

	private static function duel(array $t): ?array {
		$cond = [];
		foreach (is_array($t['cond'] ?? null) ? $t['cond'] : [] as $k => $v) {
			if (!in_array($k, self::CONDS, true) || self::int($v, 1, 99) === null) {
				return null;
			}
			$cond[$k] = $v;
		}
		return self::all(['type' => 'duel', 'bot' => self::word($t['bot'] ?? null, '[a-z]{3,10}'), 'need' => self::word($t['need'] ?? null, 'win|play|face'), 'cond' => $cond]);
	}

	/** Neue Figur: spielt wie alle anderen, neu sind Name, Bild, Stärke und Eröffnungen. */
	private static function figure(mixed $f): ?array {
		return is_array($f) ? self::all([
			'id' => self::word($f['id'] ?? null, '[a-z]{3,10}'), 'icon' => self::line($f['icon'] ?? null, 16),
			'name' => self::text($f['name'] ?? null), 'about' => self::text($f['about'] ?? null),
			'elo' => self::int($f['elo'] ?? null, 400, 2200),
			'white' => self::openings($f['white'] ?? null), 'black' => self::openings($f['black'] ?? null),
		]) : null;
	}

	private static function openings(mixed $v): ?array {
		$out = is_array($v) ? array_map(fn ($x) => self::line($x, 60), array_values($v)) : [];
		return $out && count($out) <= 6 && !in_array(null, $out, true) ? $out : null;
	}

	/** Zusätze, die fehlen dürfen. Sind sie da, müssen sie stimmen. */
	private static function extra(array $s, array $keys): ?array {
		$out = [];
		foreach ($keys as $k) {
			if (isset($s[$k]) && ($out[$k] = self::text($s[$k])) === null) {
				return null;
			}
		}
		return $out;
	}

	/** Die geprüfte Geschichte oder null. */
	public static function clean(mixed $s, string $id): ?array {
		if (!is_array($s) || ($s['id'] ?? null) !== $id || self::word($id, '[a-z]{3,10}') === null || !is_array($s['steps'] ?? null)) {
			return null;
		}
		$date = self::word($s['date'] ?? null, '\d\d-\d\d');
		if ($date === null || !checkdate((int)substr($date, 0, 2), (int)substr($date, 3), 2023)) {
			return null;
		}
		$steps = array_values($s['steps']);
		if (count($steps) < 2 || count($steps) > 4) {
			return null;
		}
		$out = [];
		foreach ($steps as $i => $x) {
			$last = $i === count($steps) - 1;
			$extra = is_array($x) ? self::extra($x, ['button', 'rule', 'outLose', 'outOther']) : null;
			$step = $extra === null ? null : self::all([
				'mentor' => self::word($x['mentor'] ?? null, 'gustav|erna|theo|fridolin|irina'), 'title' => self::text($x['title'] ?? null),
				'story' => self::text($x['story'] ?? null, true), 'say' => self::text($x['say'] ?? null), 'out' => self::text($x['out'] ?? null),
				'task' => self::task($x['task'] ?? null),
			]);
			// Den Sticker gibt es am Ende für das Duell, davor wird geübt.
			if ($step === null || ($step['task']['type'] === 'duel') !== $last || !$last && !isset($extra['button'])) {
				return null;
			}
			if (isset($x['talk'])) {
				$talk = is_array($x['talk']) ? self::all(['start' => self::text($x['talk']['start'] ?? null), 'win' => self::text($x['talk']['win'] ?? null), 'lose' => self::text($x['talk']['lose'] ?? null)]) : null;
				if ($talk === null) {
					return null;
				}
				$extra['talk'] = $talk;
			}
			$out[] = $step + $extra;
		}
		$figure = isset($s['figure']) ? self::figure($s['figure']) : false;
		return self::all(['id' => $id, 'date' => $date, 'days' => self::int($s['days'] ?? null, 3, 31), 'icon' => self::line($s['icon'] ?? null, 16),
			'colors' => count((array)($s['colors'] ?? [])) === 2 ? self::words($s['colors'], '[a-z]+\d+[a-z0-9]*', 2) : null,
			'title' => self::text($s['title'] ?? null), 'steps' => $out, 'figure' => $figure]);
	}

	/** Nur die Sprachen, die ein Browser braucht. */
	public static function only(array $v, array $langs): array {
		if (isset($v['de'], $v['en'])) {
			return array_intersect_key($v, array_flip($langs));
		}
		return array_map(fn ($x) => is_array($x) ? self::only($x, $langs) : $x, $v);
	}
}
