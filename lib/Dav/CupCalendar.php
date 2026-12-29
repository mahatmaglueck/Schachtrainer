<?php
declare(strict_types=1);

namespace OCA\Schachtrainer\Dav;

use OCA\DAV\CalDAV\Integration\ExternalCalendar;
use OCA\Schachtrainer\AppInfo\Application;
use Sabre\CalDAV\CalendarQueryValidator;
use Sabre\CalDAV\Xml\Property\SupportedCalendarComponentSet;
use Sabre\DAV\Exception\Forbidden;
use Sabre\DAV\Exception\NotFound;
use Sabre\DAV\PropPatch;
use Sabre\VObject\Reader;

/** Der Kalender mit den Turnieren einer Person. Ändern lässt er sich nur im Schachtrainer. */
class CupCalendar extends ExternalCalendar {
	/** @param array<string, array{ics: string, changed: int}> $all */
	public function __construct(private string $principal, private string $title, private array $all) {
		parent::__construct(Application::APP_ID, CupCalendars::URI);
	}

	public function getOwner() {
		return $this->principal;
	}

	public function getGroup() {
		return null;
	}

	/** Lesen, dazu Farbe und Ausblenden im eigenen Kalender */
	public function getACL() {
		return array_map(fn (string $p) => ['privilege' => '{DAV:}' . $p, 'principal' => $this->principal, 'protected' => true], ['read', 'write-properties']);
	}

	public function setACL(array $acl) {
		throw new Forbidden('Der Turnierkalender lässt sich nur lesen');
	}

	public function getSupportedPrivilegeSet() {
		return null;
	}

	public function calendarQuery(array $filters) {
		$out = [];
		foreach ($this->all as $name => $e) {
			$v = Reader::read($e['ics']);
			if ((new CalendarQueryValidator())->validate($v, $filters)) {
				$out[] = $name;
			}
			$v->destroy();
		}
		return $out;
	}

	public function createFile($name, $data = null) {
		throw new Forbidden('Turniere entstehen im Schachtrainer');
	}

	public function getChild($name) {
		if (!isset($this->all[$name])) {
			throw new NotFound('Turnier nicht gefunden');
		}
		return new CupEntry($this, (string)$name, $this->all[$name]['ics'], $this->all[$name]['changed']);
	}

	public function getChildren() {
		return array_map([$this, 'getChild'], array_keys($this->all));
	}

	public function childExists($name) {
		return isset($this->all[$name]);
	}

	public function delete() {
		throw new Forbidden('Der Turnierkalender lässt sich nur lesen');
	}

	public function getLastModified() {
		return $this->all ? max(array_column($this->all, 'changed')) : null;
	}

	/** Eigene Farbe und Ausblenden merkt sich Nextcloud selbst. */
	public function propPatch(PropPatch $propPatch) {
	}

	public function getProperties($properties) {
		return [
			'{DAV:}displayname' => $this->title,
			'{http://apple.com/ns/ical/}calendar-color' => '#d4a017',
			'{urn:ietf:params:xml:ns:caldav}supported-calendar-component-set' => new SupportedCalendarComponentSet(['VEVENT']),
			// Ändert sich ein Eintrag, merken es Kalender auf dem Handy an dieser Kennung.
			'{http://calendarserver.org/ns/}getctag' => md5(implode('', array_column($this->all, 'ics'))),
		];
	}
}
