<?php
declare(strict_types=1);

namespace OCA\Schachtrainer\Service;

use DateTimeImmutable;
use DateTimeZone;

/** Reine Terminberechnung. Zeitgrenzen sind lokale Kalendertage, auch beim Zeitwechsel. */
final class JourneyPlan {
	public const TYPES = ['rival', 'event', 'end', 'coach', 'review', 'pause', 'goal', 'task'];
	public const MENTORS = ['gustav','erna','theo','fridolin','irina'];
	public const SKILLS = ['take','hold','mate'];
	public const NAMES = ['gustav'=>'Gustav', 'lotte'=>'Lotte', 'ben'=>'Ben', 'mira'=>'Mira', 'kai'=>'Kai', 'vera'=>'Vera',
		'erna'=>'Erna', 'theo'=>'Theo', 'fridolin'=>'Fridolin', 'irina'=>'Irina'];
	private const DATES = ['quak'=>'01-13', 'pulli'=>'', 'putz'=>'03-20', 'narr'=>'03-29', 'kissen'=>'04-02',
		'kroete'=>'05-23', 'panik'=>'06-18', 'schlaf'=>'06-27', 'welt'=>'07-20', 'faul'=>'08-10', 'pirat'=>'09-19',
		'drachen'=>'10-05', 'angst'=>'10-13', 'einhorn'=>'11-01', 'socke'=>'12-04', 'bett'=>'12-21', 'neujahr'=>'12-29', 'winter'=>'12-01'];

	/** Häkchen, an dem eine Meldung hängt: neue Geschichten an neuen Abenteuern, Weltmeister an den Herausforderungen, Turniere und Übungen zu zweit an den Aufgaben. */
	public static function pref(string $type): string {
		return ['story' => 'event', 'champion' => 'rival', 'talk' => 'task', 'sheet' => 'task', 'cup' => 'task', 'round' => 'task', 'pair' => 'task'][$type] ?? $type;
	}

	/**
	 * Welcher Weltmeister ist dran? Erst nach der letzten Szene der Geschichte, der Erste mit den wenigsten Niederlagen (47b-herausforderung.js).
	 * [Kennung, ab wann er fragt in Millisekunden]
	 */
	public static function champion(array $h): ?array {
		$won = is_array($h['wc']['won'] ?? null) ? $h['wc']['won'] : [];
		if (empty($h['done']['heim1']) && empty($h['ngp']) && !array_filter($won)) {
			return null;
		}
		$wins = array_map(fn ($id) => (int)($won[$id] ?? 0), Champions::LEGENDS);
		$next = $h['wc']['next'] ?? 0;
		return [Champions::LEGENDS[array_search(min($wins), $wins, true)], is_int($next) || is_float($next) ? (int)$next : 0];
	}

	public static function settings(array $input): ?array {
		$types = $input['types'] ?? null;
		$tz = $input['zone'] ?? '';
		if (!is_string($tz) || !in_array($tz, DateTimeZone::listIdentifiers(DateTimeZone::ALL_WITH_BC), true)
			|| !is_array($types) || count($types) > count(self::TYPES)) {
			return null;
		}
		foreach ($types as $type) {
			if (!in_array($type, self::TYPES, true)) {
				return null;
			}
		}
		foreach (['from','until'] as $k) {
			if (!is_int($input[$k] ?? null) || $input[$k] < 0 || $input[$k] > 23) {
				return null;
			}
		}
		return ['types'=>array_values(array_unique($types)), 'zone'=>$tz, 'from'=>$input['from'], 'until'=>$input['until']];
	}

	public static function quiet(int $hour, int $from, int $until): bool {
		return $from > $until ? ($hour >= $from || $hour < $until) : ($hour >= $from && $hour < $until);
	}

	/** Schlüssel pro Vorkommen, mit getrenntem Start und letztem Tag. $extra: nachgeladene Geschichten, Kennung → [MM-TT, Tage]. */
	public static function events(array $h, DateTimeImmutable $now, array $extra = []): array {
		$out = [];
		$year = (int)$now->format('Y');
		foreach (self::DATES as $id => $date) {
			$y = in_array($id, ['winter', 'neujahr'], true) && (int)$now->format('n') < 3 ? $year - 1 : $year;
			$start = new DateTimeImmutable($date ? "$y-$date" : "second friday of February $y", $now->getTimezone());
			$end = $start->modify(match ($id) {
				'winter' => '+3 months', 'bett' => '+4 days', default => '+7 days',
			});
			// Das Winterkapitel speichert seinen Abschluss als win2, ohne Kalendersticker.
			if ($id === 'winter' && !empty($h['done']['win2'])) {
				continue;
			}
			if ($now < $start || $now >= $end || ($h['nar'][$id] ?? 0) >= $start->getTimestamp() * 1000) {
				continue;
			}
			$last = $now >= $end->modify('-1 day');
			$kind = $last ? 'end' : 'event';
			$out["$kind-$id-$y"] = [$kind, $id, $end->getTimestamp()];
		}
		foreach ($extra as $id => [$date, $days]) {
			// Beginnt sie Ende Dezember, läuft sie im Januar noch.
			foreach ([$year, $year - 1] as $y) {
				$start = new DateTimeImmutable("$y-$date", $now->getTimezone());
				$end = $start->modify("+$days days");
				if (!isset(self::DATES[$id]) && $now >= $start && $now < $end && ($h['nar'][$id] ?? 0) < $start->getTimestamp() * 1000) {
					$kind = $now >= $end->modify('-1 day') ? 'end' : 'event';
					$out["$kind-$id-$y"] = [$kind, $id, $end->getTimestamp()];
				}
			}
		}
		foreach (['lotte','ben','mira','kai','vera','schatten'] as $id) {
			$r = $h['riv'][$id] ?? [];
			$next = $r['next'] ?? 0;
			$level = $r['lv'] ?? -1;
			if (is_int($next) && $next > 0 && $next <= $now->getTimestamp()*1000
				&& is_int($level) && $level >= 0 && $level < 3 && empty($r['locked']) && (int)($r['on'] ?? 0) <= $level) {
				$out["rival-$id-$next"] = ['rival', $id, 0];
			}
		}
		$c = self::champion($h);
		if ($c && $c[1] <= $now->getTimestamp() * 1000) {
			$out["champion-$c[0]-$c[1]"] = ['champion', $c[0], 0];
		}
		foreach (['erna','theo','fridolin','irina'] as $id) {
			if (($h['exam'][$id] ?? '') === 'ok') {
				$out["coach-$id"] = ['coach', $id, 0];
			}
		}
		// Nur ein belegter Transfer pro Motiv. Reine Mengenzähler beweisen keine Fähigkeit.
		foreach (self::SKILLS as $skill) {
			$date = $h['study']['transfer'][$skill] ?? null;
			if (is_string($date) && preg_match('/^\d{4}-\d{2}-\d{2}$/D', $date)
				&& $date <= $now->format('Y-m-d') && $date > $now->modify('-7 days')->format('Y-m-d')) {
				$out['transfer-'.$skill] = ['goal', $skill, 0];
			}
		}
		// Bestehendes Opt-in, aber kein Versand allein wegen Inaktivität.
		$lp = $h['lp'] ?? [];
		if (!empty($lp['minutes']) && is_array($lp['cards'] ?? null)) {
			$due = [];
			foreach ($lp['cards'] as $card) {
				$date = $card['next'] ?? null;
				if (is_string($date) && preg_match('/^\d{4}-\d{2}-\d{2}$/D', $date) && $date <= $now->format('Y-m-d')) {
					$due[] = $date;
				}
			}
			if ($due) {
				$out['cards-'.min($due)] = ['pause', 'cards', $now->modify('tomorrow')->getTimestamp()];
			}
		}
		return $out;
	}

	/** Begonnene Kapitel am letzten Tag zuerst, sie verfallen. Dann Herausforderungen, danach persönlicher Fortschritt. */
	public static function priority(array $event, array $hero): int {
		[$type, $id] = $event;
		if ($type === 'end') {
			$first = ['quak'=>'nq1', 'pulli'=>'np1', 'narr'=>'nv1', 'kissen'=>'nk1',
				'kroete'=>'ns1', 'panik'=>'nn1', 'welt'=>'nw1', 'faul'=>'nf1',
				'pirat'=>'nr1', 'angst'=>'na1', 'einhorn'=>'ne1', 'socke'=>'no1',
				'bett'=>'nb1', 'winter'=>'win1',
				'putz'=>'nz1', 'schlaf'=>'ny1', 'drachen'=>'nd1', 'neujahr'=>'nj1'];
			// Nachgeladene Geschichten zählen ihre Abschnitte durch: <Kennung>1, <Kennung>2 …
			return !empty($hero['done'][$first[$id] ?? $id . '1']) ? 0 : 5;
		}
		// Was von Menschen kommt, geht vor, zuerst die Aufgabe, denn sie hat einen Termin (Reihenfolge in JourneyAlerts).
		return ['task'=>0, 'talk'=>0, 'sheet'=>0, 'cup'=>0, 'round'=>0, 'pair'=>0, 'rival'=>1, 'champion'=>1, 'goal'=>2, 'coach'=>3, 'pause'=>4, 'event'=>6, 'story'=>6, 'review'=>7][$type];
	}
}
