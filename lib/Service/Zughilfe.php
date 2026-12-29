<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Service;

/** Zughilfe im Duell: Beide sehen gleich viel, nämlich so viel wie der Schwächere (Stufen in src/app/03b-zughilfe.js). */
class Zughilfe {
	/** Niedrigste Stufe aus den gespeicherten Spielständen. Wer noch keine hat, zählt als 0. */
	public static function duell(string ...$heroes): int {
		$min = 3;
		foreach ($heroes as $json) {
			$hero = json_decode($json, true);
			$zh = is_array($hero) ? ($hero['zh'] ?? null) : null;
			$lv = is_array($zh) ? ($zh['lv'] ?? 0) : 0;
			$min = min($min, is_numeric($lv) ? max(0, (int)$lv) : 0);
		}
		return $heroes ? $min : 0;
	}
}
