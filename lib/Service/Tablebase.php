<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Service;

use OCP\Http\Client\IClientService;
use OCP\IAppConfig;

/**
 * Exaktes Urteil für Endspiele mit höchstens sieben Figuren aus der freien Datenbank von Lichess.
 * Gesendet wird nur die Stellung. Eine Anfrage nach der anderen, nach HTTP 429 oder einem Fehler ist für diesen Lauf Schluss.
 */
class Tablebase {
	public const PIECES = 7;
	public const URL = 'https://tablebase.lichess.org/standard?fen=';
	private bool $down = false;

	public function __construct(private IClientService $clients, private IAppConfig $config) {
	}

	public static function enabled(IAppConfig $config): bool {
		return $config->getValueString('schachtrainer', 'tablebase', 'on') === 'on';
	}

	public static function pieces(string $fen): int {
		return (int)preg_match_all('/[a-zA-Z]/', explode(' ', $fen)[0]);
	}

	/** 1 gewonnen, 0 remis, −1 verloren aus Sicht der Seite am Zug. Die 50-Züge-Regel zählt mit. */
	public static function value(mixed $category): ?int {
		return match ($category) {
			'win', 'syzygy-win', 'maybe-win' => 1,
			'draw', 'cursed-win', 'blessed-loss' => 0,
			'loss', 'syzygy-loss', 'maybe-loss' => -1,
			default => null,
		};
	}

	/** @return array{before:int,after:int,best:string[]}|null Urteil vor und nach dem Zug aus Sicht des Ziehenden */
	public static function judge(array $answer, string $uci): ?array {
		$before = self::value($answer['category'] ?? null);
		$after = null;
		$best = [];
		foreach (is_array($answer['moves'] ?? null) ? $answer['moves'] : [] as $m) {
			// Nach dem Zug ist der Gegner dran, deshalb umgekehrtes Vorzeichen.
			$v = self::value($m['category'] ?? null);
			$move = (string)($m['uci'] ?? '');
			if ($move === $uci && $v !== null) {
				$after = -$v;
			}
			if ($v !== null && $before !== null && -$v === $before && preg_match('/^[a-h][1-8][a-h][1-8][qrbn]?$/', $move)) {
				$best[] = $move;
			}
		}
		return $before === null || $after === null || !$best ? null : ['before' => $before, 'after' => $after, 'best' => $best];
	}

	public function ask(string $fen, string $uci): ?array {
		if ($this->down || !self::enabled($this->config) || self::pieces($fen) > self::PIECES) {
			return null;
		}
		try {
			$r = $this->clients->newClient()->get(self::URL . rawurlencode(str_replace(' ', '_', $fen)),
				['timeout' => 6, 'http_errors' => false, 'headers' => ['Accept' => 'application/json', 'User-Agent' => 'Schachtrainer (https://github.com/mahatmaglueck/Schachtrainer)']]);
			$j = $r->getStatusCode() === 200 ? json_decode((string)$r->getBody(), true) : null;
		} catch (\Throwable $e) {
			$j = null;
		}
		if (!is_array($j)) {
			$this->down = true;
			return null;
		}
		return self::judge($j, $uci);
	}
}
