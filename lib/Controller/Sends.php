<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Controller;

use OCP\AppFramework\Http\DataDisplayResponse;

/** Aufnahmen und Bilder ausliefern, auch in Teilen. Die Adresse trägt die Prüfsumme (?v=…), deshalb darf der Browser sie lange behalten. */
trait Sends {
	/** Teil einer Datei, wie ihn iPhones beim Abspielen verlangen. Ohne Angabe alles, unerfüllbar: null. */
	private static function range(string $header, int $size): ?array {
		if (!preg_match('/^bytes=(\d*)-(\d*)$/', trim($header), $m) || $m[1] === '' && $m[2] === '') {
			return [0, $size - 1, false];
		}
		if ($m[1] === '') {
			return (int)$m[2] > 0 ? [max(0, $size - (int)$m[2]), $size - 1, true] : null;
		}
		$from = (int)$m[1];
		$to = $m[2] === '' ? $size - 1 : min((int)$m[2], $size - 1);
		return $from > $to ? null : [$from, $to, true];
	}

	private function send(?string $bytes, string $type): DataDisplayResponse {
		if ($bytes === null) {
			return new DataDisplayResponse('', 404);
		}
		$size = strlen($bytes);
		$r = self::range($this->request->getHeader('Range'), $size);
		if ($r === null) {
			return new DataDisplayResponse('', 416, ['Content-Range' => 'bytes */' . $size]);
		}
		[$from, $to, $part] = $r;
		$out = new DataDisplayResponse(substr($bytes, $from, $to - $from + 1), $part ? 206 : 200,
			['Content-Type' => $type, 'X-Content-Type-Options' => 'nosniff', 'Accept-Ranges' => 'bytes'] + ($part ? ['Content-Range' => "bytes $from-$to/$size"] : []));
		$out->cacheFor(31536000, false, true);
		return $out;
	}
}
