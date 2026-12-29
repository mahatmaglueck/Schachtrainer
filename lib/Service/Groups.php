<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Service;

use OCP\Group\ISubAdmin;
use OCP\IGroup;
use OCP\IUserManager;

/** Dozenten-Bereich: die Gruppen, die jemand in Nextcloud verwaltet (Gruppenadministration), mit ihren Mitgliedern. */
class Groups {
	/** So viele Mitglieder je Gruppe zeigt die Übersicht höchstens. */
	private const MAX = 500;

	public function __construct(private ISubAdmin $sub, private IUserManager $users) {
	}

	/** @return IGroup[] */
	private function own(string $uid): array {
		$u = $uid === '' ? null : $this->users->get($uid);
		return $u ? array_values($this->sub->getSubAdminsGroups($u)) : [];
	}

	/** Zählt nur eine eingetragene Gruppenadministration. Adminrechte allein genügen nicht. */
	public function any(string $uid): bool {
		return $this->own($uid) !== [];
	}

	/** @return list<array{id:string,name:string,members:list<array{uid:string,name:string}>,more:bool}> */
	public function list(string $uid): array {
		$out = [];
		foreach ($this->own($uid) as $g) {
			$found = array_values($g->searchUsers('', self::MAX + 1));
			$members = [];
			foreach (array_slice($found, 0, self::MAX) as $m) {
				if ($m->isEnabled()) {
					$members[] = ['uid' => $m->getUID(), 'name' => $m->getDisplayName()];
				}
			}
			usort($members, fn (array $a, array $b) => strnatcasecmp($a['name'], $b['name']));
			$out[] = ['id' => $g->getGID(), 'name' => $g->getDisplayName(), 'members' => $members, 'more' => count($found) > self::MAX];
		}
		usort($out, fn (array $a, array $b) => strnatcasecmp($a['name'], $b['name']));
		return $out;
	}
}
