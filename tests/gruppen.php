<?php
declare(strict_types=1);

// Dozenten-Bereich: Nur wer eine Gruppe verwaltet, bekommt sie, und nur seine eigenen. Alle anderen lehnt der Server ab.
namespace OCA\Schachtrainer\Service { class Tasks { public function given(string $o, int $now): array { return ['b' => [['id' => 7]]]; } } class GroupWeak {} class Cups {} class Sheets {} class Pairs {} class Rounds { public function running(string $o, int $now): array { return [['id' => 4, 'group' => 'a']]; } } class Talks { public function shown(string $o, int $now): array { return []; } } class Live { public function running(string $o, int $now): array { return [['id' => 3, 'group' => 'b']]; } } }
namespace OCP {
	interface IGroup {}
	interface IUser {}
	class IUserSession { public function __construct(private ?string $uid) {} public function getUser() { return $this->uid === null ? null : new \Mensch($this->uid); } }
	class IGroupManager {}
	class IUserManager { public function get(string $uid) { return $uid === 'fort' ? null : new \Mensch($uid); } }
}
namespace OCP\Group {
	class ISubAdmin { public array $of = []; public function getSubAdminsGroups($u): array { return $this->of[$u->getUID()] ?? []; } }
}
namespace {
	class Mensch implements OCP\IUser {
		public function __construct(private string $uid, private bool $on = true) {}
		public function getUID(): string { return $this->uid; }
		public function getDisplayName(): string { return ucfirst($this->uid); }
		public function isEnabled(): bool { return $this->on; }
	}
	class Gruppe implements OCP\IGroup {
		public function __construct(private string $id, private array $m) {}
		public function getGID(): string { return $this->id; }
		public function getDisplayName(): string { return 'Gruppe ' . $this->id; }
		public function searchUsers(string $s, ?int $limit = null): array { return array_slice($this->m, 0, $limit); }
	}
	require __DIR__ . '/nextcloud-stubs.php';
	require __DIR__ . '/../lib/Service/Groups.php';
	require __DIR__ . '/../lib/Controller/GroupController.php';
	function check(bool $ok, string $what): void { if (!$ok) { throw new RuntimeException('Gruppen: ' . $what); } }
	$sub = new OCP\Group\ISubAdmin();
	$many = array_map(fn (int $i) => new Mensch('u' . $i), range(1, 501));
	// Wie in Nextcloud ist die Kennung der Gruppe der Schlüssel.
	$sub->of = ['anna' => ['b' => new Gruppe('b', [new Mensch('zoe'), new Mensch('ben'), new Mensch('alt', false)]), 'a' => new Gruppe('a', [])], 'viel' => ['v' => new Gruppe('v', $many)]];
	$groups = new OCA\Schachtrainer\Service\Groups($sub, new OCP\IUserManager(), new OCP\IGroupManager());
	$ask = fn (?string $uid) => (new OCA\Schachtrainer\Controller\GroupController(new OCP\IRequest(), new OCP\IUserSession($uid), $groups, new OCA\Schachtrainer\Service\Tasks(), new OCA\Schachtrainer\Service\GroupWeak(), new OCA\Schachtrainer\Service\Talks(), new OCA\Schachtrainer\Service\Live(), new OCA\Schachtrainer\Service\Cups(), new OCA\Schachtrainer\Service\Pairs(), new OCA\Schachtrainer\Service\Rounds(), new OCA\Schachtrainer\Service\Sheets()))->index();
	$r = $ask('anna');
	check($r->status === 200 && array_column($r->data['groups'], 'id') === ['a', 'b'], 'eigene Gruppen, nach Namen');
	check($r->data['groups'][1]['members'] === [['uid' => 'ben', 'name' => 'Ben'], ['uid' => 'zoe', 'name' => 'Zoe']], 'Mitglieder nach Namen, ohne gesperrte');
	check($r->data['groups'][0]['tasks'] === [] && $r->data['groups'][1]['tasks'] === [['id' => 7]], 'Aufgaben stehen bei ihrer Gruppe');
	check($r->data['groups'][0]['live'] === null && $r->data['groups'][1]['live']['id'] === 3, 'Was gerade läuft, steht bei seiner Gruppe'); check($r->data['groups'][0]['round']['id'] === 4 && $r->data['groups'][1]['round'] === null, 'Die Klassenrunde auch');
	foreach (['ben', 'chef', 'fort', null] as $uid) {
		check($ask($uid)->status === 403 && !isset($ask($uid)->data['groups']), 'ohne Gruppe abgelehnt: ' . $uid);
		check(!$groups->any((string)$uid), 'kein Zugang: ' . $uid);
	}
	check($groups->any('anna'), 'Zugang mit Gruppe');
	$v = $ask('viel')->data['groups'][0];
	check(count($v['members']) === 500 && $v['more'] === true, 'große Gruppe gekürzt');
	echo "Gruppen: nur die eigenen, alle anderen abgelehnt\n";
}
