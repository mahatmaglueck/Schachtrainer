<?php
declare(strict_types=1);

namespace OCA\Schachtrainer\Service;

use OCP\IConfig;
use OCP\IGroupManager;
use OCP\IUserManager;

/** Wen darf jemand einladen? Dieselbe Regel wie bei einer Herausforderung: die Freigabe-Einstellungen der Nextcloud (MatchController). */
final class Reach {
	public static function may(IUserManager $users, IGroupManager $groups, IConfig $config, string $uid, string $other): bool {
		[$a, $b] = [$users->get($uid), $users->get($other)];
		if (!$a || !$b?->isEnabled()) {
			return false;
		}
		return $config->getAppValue('core', 'shareapi_only_share_with_group_members', 'no') !== 'yes'
			|| array_intersect($groups->getUserGroupIds($a), $groups->getUserGroupIds($b)) !== [];
	}
}
