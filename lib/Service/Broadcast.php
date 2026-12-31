<?php
declare(strict_types=1);

namespace OCA\Schachtrainer\Service;

/** Nur bestätigte Freigaben erhalten ein Ticket. Zuschauer erhalten eine feste Feldliste. */
final class Broadcast {
	public static function summary(array $m): ?array {
		$v = json_decode($m['broadcast'] ?? '', true);
		return is_array($v) ? $v : null;
	}

	public static function change(array $m, string $side, array $b): array {
		$a = $b['action'] ?? '';
		$v = self::summary($m);
		if ($a === 'revoke' && $v) {
			return ['broadcast'=>''];
		}
		if ($m['status'] !== 'active') {
			throw new \DomainException();
		}
		$offer = $m['draw_side'] ?? '-';
		if ($a === 'offer' && $offer === '-') {
			return ['draw_side'=>$side];
		}
		if ($offer !== '-' && $offer !== $side && in_array($a, ['accept','decline'], true)) {
			return ['draw_side'=>'-'] + ($a === 'accept' ? ['status'=>'done','reason'=>'draw','result'=>'1/2-1/2'] : []);
		}
		if ($a === 'propose' && !$v && in_array($b['scope'] ?? '', ['public','cloud','user','group'], true)) {
			$v = ['owner'=>$side,'scope'=>$b['scope'],'target'=>$b['target'] ?? '', 'delay'=>!empty($b['delay'])];
		} elseif ($a === 'approve' && $v && $side !== $v['owner'] && !isset($v['token'])) {
			$v['token'] = bin2hex(random_bytes(32));
		} else {
			throw new \DomainException();
		}
		return ['broadcast'=>json_encode($v, JSON_THROW_ON_ERROR)];
	}

	public static function permits(?array $v, string $ticket, string $uid, array $groups): bool {
		if (!isset($v['token']) || !hash_equals($v['token'], $ticket)) {
			return false;
		}
		return match ($v['scope']) {
			'public' => true,
			'cloud' => $uid !== '',
			'user' => $uid !== '' && $uid === $v['target'],
			'group' => $uid !== '' && in_array($v['target'], $groups, true),
			default => false,
		};
	}

	public static function snapshot(array $m, array $moves, string $white, string $black): array {
		$v = self::summary($m);
		$delayed = !empty($v['delay']) && ($m['status'] === 'active' || time() < (int)$m['updated'] + 60);
		return ['white'=>$white, 'black'=>$black, 'start'=>MatchRules::startFen($m), 'moves'=>$delayed ? array_slice($moves, 0, -2) : $moves,
			'result'=>!$delayed && $m['status'] === 'done' ? $m['result'] : '*', 'delay'=>$delayed];
	}
}
