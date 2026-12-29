<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Service;

use OCP\Group\ISubAdmin;
use OCP\IGroup;
use OCP\IGroupManager;
use OCP\IUser;
use OCP\IUserManager;

/** Dozenten-Bereich: die Gruppen, die jemand in Nextcloud verwaltet (Gruppenadministration), mit ihren Mitgliedern. */
class Groups {
	/** So viele Mitglieder je Gruppe zeigt die Übersicht höchstens. */
	public const MAX = 500;

	public function __construct(private ISubAdmin $sub, private IUserManager $users, private IGroupManager $groups) {
	}

	/** @return IGroup[] */
	private function own(string $uid): array {
		$u = $uid === '' ? null : $this->users->get($uid);
		return $u?->isEnabled() ? array_values($this->sub->getSubAdminsGroups($u)) : [];
	}

	/** Die eigene Gruppe mit dieser Kennung, sonst null. */
	public function group(string $uid, string $gid): ?IGroup {
		foreach ($this->own($uid) as $g) {
			if ($g->getGID() === $gid) {
				return $g;
			}
		}
		return null;
	}

	/** Wer jetzt in der Gruppe ist und ein aktives Konto hat. */
	public function member(IGroup $group, string $uid): ?IUser {
		$u = $uid === '' ? null : $this->users->get($uid);
		return $u && $u->isEnabled() && $group->inGroup($u) ? $u : null;
	}

	/** Ausgetreten? Ein gesperrtes Konto gilt noch als Mitglied, es kann wiederkommen. Gelöschte Konten räumt UserDeletedListener ab. */
	public function left(IGroup $group, string $uid): bool {
		$u = $this->users->get($uid);
		return $u && !$group->inGroup($u);
	}

	/** Die Gruppe, über die ein Dozent jemanden jetzt sieht, sonst null. Sich selbst sieht niemand so. */
	public function between(string $teacher, string $uid): ?IGroup {
		foreach ($teacher === $uid ? [] : $this->own($teacher) as $g) {
			if ($this->member($g, $uid)) {
				return $g;
			}
		}
		return null;
	}

	/** Haben beide ein aktives Konto und trotzdem nichts mehr miteinander zu tun? Ein gesperrtes Konto kann wiederkommen. */
	public function apart(string $teacher, string $uid): bool {
		return $this->users->get($teacher)?->isEnabled() && $this->users->get($uid)?->isEnabled() && !$this->between($teacher, $uid);
	}

	public function name(string $uid): string {
		return $this->users->get($uid)?->getDisplayName() ?? '';
	}

	/** Zählt nur eine eingetragene Gruppenadministration. Adminrechte allein genügen nicht. */
	public function any(string $uid): bool {
		return $this->own($uid) !== [];
	}

	/**
	 * Wer die eigenen Gruppen verwaltet und einen deshalb im Dozenten-Bereich sieht, je Person einmal. Man selbst zählt nicht.
	 * @return list<array{uid:string,name:string,group:string}>
	 */
	public function over(string $uid): array {
		$u = $uid === '' ? null : $this->users->get($uid);
		$out = [];
		foreach ($u?->isEnabled() ? $this->groups->getUserGroups($u) : [] as $g) {
			foreach ($this->sub->getGroupsSubAdmins($g) as $t) {
				if ($t->isEnabled() && $t->getUID() !== $uid) {
					$out['u' . $t->getUID()][] = ['uid' => $t->getUID(), 'name' => $t->getDisplayName(), 'group' => $g->getDisplayName()];
				}
			}
		}
		$out = array_map(fn (array $l) => ['group' => implode(', ', array_column($l, 'group'))] + $l[0], array_values($out));
		usort($out, fn (array $a, array $b) => strnatcasecmp($a['name'], $b['name']));
		return $out;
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
