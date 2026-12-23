<?php
declare(strict_types=1);

namespace OCA\Schachtrainer\Service;

/**
 * Reisekalender: welcher Erfolg an welchem Tag dazukam. Jedes Gerät schickt nur seine neuen Tage.
 * Zusammengeführt wird mit dem größeren Wert je Eintrag, damit kein Gerät die Einträge eines anderen löscht.
 */
class Calendar {
	private const DAYS = 3700;
	private const PER_DAY = 200;
	private const SEEN = 3000;

	private static function counts(mixed $v, int $max): array {
		$out = [];
		foreach (is_array($v) ? $v : [] as $id => $n) {
			if (count($out) >= $max) {
				break;
			}
			if (preg_match('/^[a-z]:[^\x00-\x1f<>]{1,120}$/u', (string)$id) && is_int($n) && $n > 0) {
				$out[$id] = min($n, 99999);
			}
		}
		return $out;
	}

	/** Nur bekannte Felder, Kalendertage und Zahlen übernehmen. */
	public static function clean(mixed $b): array {
		$b = is_array($b) ? $b : [];
		$out = ['v' => 1, 'rst' => max(0, (int)($b['rst'] ?? 0)), 'base' => !empty($b['base']), 'seen' => self::counts($b['seen'] ?? null, self::SEEN), 'days' => [], 'by' => []];
		foreach (is_array($b['days'] ?? null) ? $b['days'] : [] as $day => $x) {
			if (preg_match('/^(\d{4})-(\d\d)-(\d\d)$/', (string)$day, $m) && checkdate((int)$m[2], (int)$m[3], (int)$m[1])) {
				$x = self::counts($x, self::PER_DAY);
				if ($x) {
					$out['days'][$day] = $x;
				}
			}
		}
		foreach (is_array($b['by'] ?? null) ? $b['by'] : [] as $id => $who) {
			if (isset($out['seen'][$id]) && is_string($who) && preg_match('/^[a-z0-9_]{1,30}$/', $who)) {
				$out['by'][$id] = $who;
			}
		}
		return $out;
	}

	public static function merge(array $old, array $new): array {
		$old = self::clean($old);
		$new = self::clean($new);
		// „Fortschritt zurücksetzen“ gilt auf allen Geräten: Der neuere Neuanfang gewinnt.
		if ($old['rst'] !== $new['rst']) {
			return $old['rst'] > $new['rst'] ? $old : $new;
		}
		$old['base'] = $old['base'] || $new['base'];
		foreach ($new['seen'] as $id => $n) {
			$old['seen'][$id] = max($n, $old['seen'][$id] ?? 0);
		}
		foreach ($new['days'] as $day => $x) {
			foreach ($x as $id => $n) {
				$old['days'][$day][$id] = max($n, $old['days'][$day][$id] ?? 0);
			}
		}
		$old['by'] += $new['by'];
		ksort($old['days']);
		$old['days'] = array_slice($old['days'], -self::DAYS, null, true);
		return $old;
	}

	/** Leere Listen sollen im Browser Objekte bleiben. */
	public static function json(array $c): string {
		foreach (['seen', 'days', 'by'] as $k) {
			$c[$k] = $c[$k] ?: new \stdClass();
		}
		return json_encode($c, JSON_UNESCAPED_UNICODE);
	}
}
