<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Service;

/** Texte aus l10n/texts.csv für Server-Ausgaben (Benachrichtigungen, Vorschau-Karten). */
class Texts {
	private ?array $t = null;

	public function t(string $lang, string $key, array $vars = []): string {
		if ($this->t === null) {
			$this->t = [];
			$fh = @fopen(__DIR__ . '/../../l10n/texts.csv', 'r');
			if ($fh) {
				$head = fgetcsv($fh, 0, ',', '"', '');
				while (($r = fgetcsv($fh, 0, ',', '"', '')) !== false) {
					if (count($r) === count($head)) {
						$this->t[$r[0]] = array_combine($head, $r);
					}
				}
				fclose($fh);
			}
		}
		$l = strtolower(substr($lang, 0, 2));
		$row = $this->t[$key] ?? [];
		$s = ($row[$l] ?? '') ?: (($row['en'] ?? '') ?: (($row['de'] ?? '') ?: $key));
		foreach ($vars as $k => $v) {
			$s = str_replace('{' . $k . '}', (string)$v, $s);
		}
		return $s;
	}
}
