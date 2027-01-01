<?php
declare(strict_types=1);

namespace OCA\Schachtrainer\Service;

use OCP\IConfig;
use OCP\IGroupManager;
use OCP\IUserManager;

/** Wen darf jemand einladen, und wer darf zusehen? Dieselbe Regel wie bei einer Herausforderung: die Freigabe-Einstellungen der Nextcloud (MatchController). */
final class Reach {
	public static function may(IUserManager $users, IGroupManager $groups, IConfig $config, string $uid, string $other): bool {
		[$a, $b] = [$users->get($uid), $users->get($other)];
		if (!$a || !$b?->isEnabled()) {
			return false;
		}
		return $config->getAppValue('core', 'shareapi_only_share_with_group_members', 'no') !== 'yes'
			|| array_intersect($groups->getUserGroupIds($a), $groups->getUserGroupIds($b)) !== [];
	}

	/** Dürfen diese Spieler ihre Partie für dieses Publikum freigeben? Es gelten die Freigabe-Einstellungen der Nextcloud. */
	public static function watch(IUserManager $users, IGroupManager $groups, IConfig $config, string $scope, string $target, array $uids): bool {
		$set = fn (string $k, string $d): bool => $config->getAppValue('core', $k, $d) === 'yes';
		$players = array_map(fn (string $uid) => $users->get($uid), $uids);
		if (strlen($target) > 255 || !$set('shareapi_enabled', 'yes') || in_array(null, $players, true)) {
			return false;
		}
		$restricted = $set('shareapi_only_share_with_group_members', 'no');
		if ($scope === 'group') {
			return $set('shareapi_allow_group_sharing', 'yes')
				&& array_filter($players, fn ($p) => !in_array($target, $groups->getUserGroupIds($p), true)) === [];
		}
		if ($scope === 'user') {
			$user = $users->get($target);
			return $user && $user->isEnabled() && $user->getUID() === $target
				&& (!$restricted || array_filter($players, fn ($p) => !array_intersect($groups->getUserGroupIds($user), $groups->getUserGroupIds($p))) === []);
		}
		return !$restricted && ($scope === 'cloud'
			|| ($scope === 'public' && $set('shareapi_allow_links', 'yes') && !$set('shareapi_enforce_links_password', 'no')));
	}
}
