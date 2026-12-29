<?php
declare(strict_types=1);

namespace OCA\Schachtrainer\Service;

use OCA\Schachtrainer\AppInfo\Application;
use OCP\IURLGenerator;
use OCP\IUserManager;
use OCP\L10N\IFactory;

/**
 * Die Turniere einer Person als Kalendereinträge (iCalendar, RFC 5545). Es wird nichts gespeichert: Jede Abfrage zeigt den Stand von eben.
 * Verschiebt sich ein Turnier oder fällt es aus, stimmt der Kalender deshalb von selbst.
 */
class CupDates {
	/** So lange dauert ein Turnier vor Ort im Kalender. */
	private const HOURS = 3;

	public function __construct(private Cups $cups, private Texts $texts, private IUserManager $users, private IFactory $l10n, private IURLGenerator $urls) {
	}

	/** Der Name des Kalenders in der Sprache der Person */
	public function name(string $uid): string {
		return $this->texts->t($this->lang($uid), 'cal.name');
	}

	/** @return array<string, array{ics: string, changed: int}> Dateiname => Eintrag */
	public function all(string $uid): array {
		$out = [];
		$lang = $this->lang($uid);
		foreach ($this->cups->dates($uid) as $c) {
			$out['cup-' . $c['id'] . '.ics'] = ['ics' => $this->entry($c, $lang), 'changed' => $c['since']];
		}
		return $out;
	}

	private function lang(string $uid): string {
		$u = $this->users->get($uid);
		return $u ? $this->l10n->getUserLanguage($u) : 'en';
	}

	private function entry(array $c, string $lang): string {
		$t = fn (string $k, array $v = []): string => $this->texts->t($lang, $k, $v);
		$here = $c['mode'] === 'ort';
		$title = $c['name'] !== '' ? $t('cup.t.group', ['n' => $c['name']]) : ($c['own'] ? $t('cup.t.mine') : $t('cup.t.by', ['n' => $c['by']]));
		$what = [];
		if ($here) {
			$what[] = $t('kz.local');
		} elseif ($c['status'] === 'run') {
			$what[] = $t('cup.round', ['a' => $c['round'], 'b' => $c['rounds']]) . ($c['opp'] !== '' ? ': ' . $t('mt.vs', ['n' => $c['opp']]) : '');
			$what[] = $t('dz.until', ['d' => (string)$this->l10n->get(Application::APP_ID, $lang)->l('date', strtotime($c['due'] . ' 12:00 UTC'), ['width' => 'long'])]);
		} elseif ($c['status'] === 'invite') {
			$what[] = $c['mode'] === 'rr' ? $t('cup.say.rr') : $t('cup.say.swiss', ['n' => $c['rounds']]);
			$what[] = $t('cup.say.d' . $c['days']);
		}
		if ($c['ask']) {
			$what[] = $t('cup.new.ask');
		}
		return implode("\r\n", array_map([$this, 'fold'], [
			'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Schachtrainer//Turniere//DE', 'CALSCALE:GREGORIAN',
			'BEGIN:VEVENT', 'UID:schachtrainer-cup-' . $c['id'], 'DTSTAMP:' . gmdate('Ymd\THis\Z', $c['since']),
			...($here ? ['DTSTART:' . gmdate('Ymd\THis\Z', $c['at']), 'DTEND:' . gmdate('Ymd\THis\Z', $c['at'] + self::HOURS * 3600)]
				: ['DTSTART;VALUE=DATE:' . $this->day($c['begins']), 'DTEND;VALUE=DATE:' . $this->day($this->last($c), 1)]),
			'SUMMARY:' . $this->plain($title), 'DESCRIPTION:' . $this->plain(implode("\n", $what)),
			'URL:' . $this->urls->linkToRouteAbsolute('schachtrainer.page.index', ['go' => 'task']),
			'STATUS:' . ($c['ask'] ? 'TENTATIVE' : 'CONFIRMED'), 'TRANSP:' . ($here && !$c['ask'] ? 'OPAQUE' : 'TRANSPARENT'),
			'END:VEVENT', 'END:VCALENDAR',
		])) . "\r\n";
	}

	/** Der letzte Tag, wenn jede Runde ihre ganze Zeit braucht. Beendete enden, wann sie wirklich zu Ende waren. */
	private function last(array $c): string {
		$end = match ($c['status']) {
			'done' => $c['since'],
			'run' => strtotime($c['due'] . ' UTC') + ($c['rounds'] - $c['round']) * $c['days'] * 86400,
			default => strtotime($c['begins'] . ' UTC') + $c['rounds'] * $c['days'] * 86400,
		};
		return max($c['begins'], gmdate('Y-m-d', $end));
	}

	private function day(string $day, int $more = 0): string {
		return gmdate('Ymd', strtotime($day . ' UTC') + $more * 86400);
	}

	/** Namen sind freier Text: Kein Zeichen darin darf eine neue Zeile im Kalender beginnen. */
	private function plain(string $s): string {
		$s = preg_replace('/[\x00-\x09\x0b-\x1f\x7f]/', ' ', $s) ?? '';
		return str_replace(['\\', ';', ',', "\n"], ['\\\\', '\;', '\,', '\n'], $s);
	}

	/** Höchstens 75 Bytes je Zeile, ohne ein Zeichen zu zerschneiden */
	private function fold(string $line): string {
		$out = '';
		$n = 0;
		foreach (preg_split('//u', $line, -1, PREG_SPLIT_NO_EMPTY) ?: [] as $z) {
			if ($n + strlen($z) > 74) {
				$out .= "\r\n ";
				$n = 1;
			}
			$out .= $z;
			$n += strlen($z);
		}
		return $out;
	}
}
