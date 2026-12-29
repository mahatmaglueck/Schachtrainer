<?php
declare(strict_types=1);

namespace OCA\Schachtrainer\Dav;

use Sabre\CalDAV\ICalendarObject;
use Sabre\DAV\Exception\Forbidden;
use Sabre\DAVACL\IACL;

/** Ein Turnier als Eintrag, nur zum Lesen */
class CupEntry implements ICalendarObject, IACL {
	public function __construct(private CupCalendar $calendar, private string $name, private string $ics, private int $changed) {
	}

	public function getOwner() {
		return $this->calendar->getOwner();
	}

	public function getGroup() {
		return null;
	}

	public function getACL() {
		return $this->calendar->getACL();
	}

	public function setACL(array $acl) {
		throw new Forbidden('Der Turnierkalender lässt sich nur lesen');
	}

	public function getSupportedPrivilegeSet() {
		return null;
	}

	public function put($data) {
		throw new Forbidden('Ein Turnier ändert man im Schachtrainer');
	}

	public function get() {
		return $this->ics;
	}

	public function getContentType() {
		return 'text/calendar; charset=utf-8';
	}

	public function getETag() {
		return '"' . md5($this->ics) . '"';
	}

	public function getSize() {
		return strlen($this->ics);
	}

	public function delete() {
		throw new Forbidden('Ein Turnier sagt man im Schachtrainer ab');
	}

	public function getName() {
		return $this->name;
	}

	public function setName($name) {
		throw new Forbidden('Ein Turnier ändert man im Schachtrainer');
	}

	public function getLastModified() {
		return $this->changed;
	}
}
