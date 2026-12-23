<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Service;

/**
 * Lernzeit am Tag. Wer nichts gewählt hat, bekommt zehn Minuten: Ohne Zeit fehlen die Lernkarten im Tagesplan,
 * und damit der eigentliche Lehrplan. „Aus“ (0) bleibt aus. App und persönliche Einstellungen fragen beide hier.
 */
class PlanMinutes {
	public const ALLOWED = ['0', '5', '10', '20'];
	public const STANDARD = '10';

	/**
	 * @param mixed $ui gespeicherte Einstellungen
	 * @param mixed $cards Stand der Lernkarten, dort stand die Lernzeit in älteren Versionen (0 hieß auch „nie gewählt“)
	 */
	public static function of(mixed $ui, mixed $cards): string {
		$chosen = is_array($ui) ? (string)($ui['planMinutes'] ?? '') : '';
		if (in_array($chosen, self::ALLOWED, true)) {
			return $chosen;
		}
		$old = is_array($cards) && is_scalar($cards['minutes'] ?? null) ? (string)$cards['minutes'] : '';
		return $old !== '0' && in_array($old, self::ALLOWED, true) ? $old : self::STANDARD;
	}
}
