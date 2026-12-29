<?php
declare(strict_types=1);

// Der Turnierkalender in Nextcloud: Er zeigt nur die eigenen Turniere, lässt sich nur lesen, und ein Fehler darin stört keinen anderen Kalender.
// Ob die echte Nextcloud ihn annimmt, prüft tests/echte-nextcloud.cjs.
namespace OCA\DAV\CalDAV\Integration {
	interface ICalendarProvider { public function getAppId(): string; public function fetchAllForCalendarHome(string $p): array; public function hasCalendarInCalendarHome(string $p, string $c): bool; public function getCalendarInCalendarHome(string $p, string $c): ?ExternalCalendar; }
	abstract class ExternalCalendar { public function __construct(private string $a, private string $c) {} final public function getName() { return "app-generated--$this->a--$this->c"; } }
}
namespace Sabre\CalDAV { interface ICalendarObject {}
	class CalendarQueryValidator { public function validate($v, array $f): bool { return str_contains($v->text, $f['text']); } } }
namespace Sabre\CalDAV\Xml\Property { class SupportedCalendarComponentSet { public function __construct(public array $c) {} } }
namespace Sabre\DAV { class PropPatch {} }
namespace Sabre\DAV\Exception { class Forbidden extends \Exception {} class NotFound extends \Exception {} }
namespace Sabre\DAVACL { interface IACL {} }
namespace Sabre\VObject { class Reader { public function __construct(public string $text) {} public static function read(string $t): self { return new self($t); } public function destroy(): void {} } }
namespace OCP { class IUserSession { public ?string $uid = null; public function getUser() { return $this->uid === null ? null : new class($this->uid) { public function __construct(private string $u) {} public function getUID(): string { return $this->u; } }; } } }
namespace Psr\Log { class LoggerInterface { public int $n = 0; public function warning($m, array $c = []): void { $this->n++; } } }
namespace OCA\Schachtrainer\AppInfo { class Application { public const APP_ID = 'schachtrainer'; } }
namespace OCA\Schachtrainer\Service { class CupDates { public array $of = []; public bool $kaputt = false;
	public function name(string $uid): string { return 'Schachturniere'; }
	public function all(string $uid): array { if ($this->kaputt) { throw new \RuntimeException('Datenbank weg'); } return $this->of[$uid] ?? []; } } }
namespace {
	foreach (['CupCalendars', 'CupCalendar', 'CupEntry'] as $f) { require __DIR__ . "/../lib/Dav/$f.php"; }
	function check(bool $ok, string $what): void { if (!$ok) { throw new RuntimeException('Turnierkalender: ' . $what); } }
	$dates = new OCA\Schachtrainer\Service\CupDates(); $dates->of = ['ada' => ['cup-1.ics' => ['ics' => 'eins', 'changed' => 10], 'cup-2.ics' => ['ics' => 'zwei', 'changed' => 20]], 'ben' => ['cup-3.ics' => ['ics' => 'drei', 'changed' => 5]]];
	$session = new OCP\IUserSession(); $log = new Psr\Log\LoggerInterface(); $k = new OCA\Schachtrainer\Dav\CupCalendars($dates, $session, $log);
	$ada = 'principals/users/ada'; $ben = 'principals/users/ben';
	check($k->fetchAllForCalendarHome($ada) === [] && !$k->hasCalendarInCalendarHome($ada, 'turniere'), 'ohne Anmeldung nichts');
	$session->uid = 'ada'; check(count($k->fetchAllForCalendarHome($ada)) === 1 && $k->hasCalendarInCalendarHome($ada, 'turniere') && !$k->hasCalendarInCalendarHome($ada, 'personal'), 'der eigene Kalender');
	check($k->fetchAllForCalendarHome($ben) === [] && $k->getCalendarInCalendarHome($ben, 'turniere') === null, 'der von Ben bleibt zu');
	$session->uid = 'cem'; check($k->fetchAllForCalendarHome('principals/users/cem') === [], 'ohne Turnier kein leerer Kalender');
	$session->uid = 'ada'; $c = $k->getCalendarInCalendarHome($ada, 'turniere');
	check($c->getName() === 'app-generated--schachtrainer--turniere' && $c->getLastModified() === 20 && $c->getOwner() === $ada, 'Name und Stand');
	check(array_map(fn ($e) => [$e->getName(), $e->get(), $e->getSize()], $c->getChildren()) === [['cup-1.ics', 'eins', 4], ['cup-2.ics', 'zwei', 4]] && $c->childExists('cup-1.ics') && !$c->childExists('cup-3.ics'), 'Einträge');
	check($c->calendarQuery(['text' => 'zwei']) === ['cup-2.ics'], 'Abfrage nach Zeitraum');
	check($c->getChild('cup-1.ics')->getETag() !== $c->getChild('cup-2.ics')->getETag(), 'geänderter Inhalt, andere Kennung'); $p = $c->getProperties([]); check($p['{DAV:}displayname'] === 'Schachturniere', 'Titel');
	$dates->of['ada']['cup-1.ics']['ics'] = 'eins neu'; check($k->getCalendarInCalendarHome($ada, 'turniere')->getProperties([])['{http://calendarserver.org/ns/}getctag'] !== $p['{http://calendarserver.org/ns/}getctag'], 'Handys merken die Änderung');
	$e = $c->getChild('cup-1.ics'); $nein = 0;
	foreach ([fn () => $c->createFile('x.ics', 'x'), fn () => $c->delete(), fn () => $c->setACL([]), fn () => $e->put('x'), fn () => $e->delete(), fn () => $e->setName('x'), fn () => $e->setACL([])] as $f) { try { $f(); } catch (Sabre\DAV\Exception\Forbidden $x) { $nein++; } }
	check($nein === 7 && !in_array('{DAV:}write', array_column($c->getACL(), 'privilege'), true), 'nur lesen'); try { $c->getChild('cup-3.ics'); check(false, 'fremder Eintrag'); } catch (Sabre\DAV\Exception\NotFound $x) {}
	$dates->kaputt = true; check($k->fetchAllForCalendarHome($ada) === [] && $log->n === 1, 'ein Fehler reißt die anderen Kalender nicht mit');
	echo "Turnierkalender: eigene Turniere, nur lesen, Fehler abgefangen\n";
}
