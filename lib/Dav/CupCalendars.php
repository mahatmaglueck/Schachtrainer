<?php
declare(strict_types=1);

namespace OCA\Schachtrainer\Dav;

use OCA\DAV\CalDAV\Integration\ExternalCalendar;
use OCA\DAV\CalDAV\Integration\ICalendarProvider;
use OCA\Schachtrainer\AppInfo\Application;
use OCA\Schachtrainer\Service\CupDates;
use OCP\IUserSession;
use Psr\Log\LoggerInterface;

/**
 * Hängt die Turniere als eigenen Kalender in die Nextcloud, nur zum Lesen (appinfo/info.xml, sabre). Er erscheint in der Kalender-App und auf jedem Gerät,
 * das den Nextcloud-Kalender abgleicht. Wer kein Turnier mit Termin hat, sieht keinen. Jede Person bekommt nur ihre eigenen Turniere.
 */
class CupCalendars implements ICalendarProvider {
	public const URI = 'turniere';

	public function __construct(private CupDates $dates, private IUserSession $session, private LoggerInterface $logger) {
	}

	public function getAppId(): string {
		return Application::APP_ID;
	}

	public function fetchAllForCalendarHome(string $principalUri): array {
		$c = $this->getCalendarInCalendarHome($principalUri, self::URI);
		return $c ? [$c] : [];
	}

	public function hasCalendarInCalendarHome(string $principalUri, string $calendarUri): bool {
		return $this->getCalendarInCalendarHome($principalUri, $calendarUri) !== null;
	}

	public function getCalendarInCalendarHome(string $principalUri, string $calendarUri): ?ExternalCalendar {
		$uid = $this->session->getUser()?->getUID() ?? '';
		if ($uid === '' || $calendarUri !== self::URI || $principalUri !== 'principals/users/' . $uid) {
			return null;
		}
		try {
			$all = $this->dates->all($uid);
			return $all ? new CupCalendar($principalUri, $this->dates->name($uid), $all) : null;
		} catch (\Throwable $e) {
			// Ein Fehler hier darf nie die anderen Kalender der Person mitreißen.
			$this->logger->warning('Schachtrainer: Turnierkalender nicht gelesen', ['app' => Application::APP_ID, 'exception' => $e]);
			return null;
		}
	}
}
