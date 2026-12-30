<?php
declare(strict_types=1);

namespace OCA\Schachtrainer\BackgroundJob;

use OCA\Schachtrainer\AppInfo\Application;
use OCA\Schachtrainer\Service\Cups;
use OCA\Schachtrainer\Service\JourneyPlan;
use OCA\Schachtrainer\Service\Pairs;
use OCA\Schachtrainer\Service\Rights;
use OCA\Schachtrainer\Service\Sheets;
use OCA\Schachtrainer\Service\Stories;
use OCA\Schachtrainer\Service\Talks;
use OCA\Schachtrainer\Service\Tasks;
use OCP\AppFramework\Utility\ITimeFactory;
use OCP\BackgroundJob\TimedJob;
use OCP\IConfig;
use OCP\IDBConnection;
use OCP\IUserManager;
use OCP\Notification\IManager;
use Psr\Log\LoggerInterface;

class JourneyAlerts extends TimedJob {
	private ?array $dates = null;

	public function __construct(ITimeFactory $time, private IConfig $config, private IDBConnection $db,
		private IManager $notes, private IUserManager $users, private LoggerInterface $logger, private Stories $stories, private Rights $rights, private Tasks $tasks, private Talks $talks, private Cups $cups, private Pairs $pairs, private Sheets $sheets) {
		parent::__construct($time);
		$this->setInterval(300);
		$this->setAllowParallelRuns(false);
	}

	protected function run($argument): void {
		// Fristen und neue Runden der Turniere, auch wenn gerade niemand die App offen hat
		try {
			$this->cups->tickAll(time());
		} catch (\Throwable $e) {
			$this->logger->warning('Schachtrainer: Turniere nicht weitergeführt', ['app' => Application::APP_ID, 'exception' => $e]);
		}
		foreach ($this->config->getUsersForUserValue(Application::APP_ID, 'alerts_on', '1') as $uid) {
			try {
				if ($this->users->get((string)$uid)?->isEnabled()) {
					$this->deliver((string)$uid);
				}
			} catch (\Throwable $e) {
				$this->logger->warning('Schachtrainer: Benachrichtigung fehlgeschlagen', ['exception'=>$e]);
			}
		}
	}

	/** Nachgeladene Geschichten, einmal je Lauf gelesen. Klappt das nicht, kommen die übrigen Hinweise trotzdem. */
	private function storyDates(): array {
		try {
			return $this->dates ??= $this->stories->dates();
		} catch (\Throwable $e) {
			$this->logger->warning('Schachtrainer: Geschichten nicht lesbar', ['app' => Application::APP_ID, 'exception' => $e]);
			return $this->dates = [];
		}
	}

	/** Neue Geschichten, für alle mit „Neue Abenteuer und Saisonstart“. Nur was nach dem Einschalten dazukam. Was noch zu laden ist, erfährt nur die Verwaltung. */
	private function newStories(string $lang, int $since, bool $admin): array {
		$out = [];
		try {
			foreach ($this->stories->news($lang) as $n) {
				if (($n['ready'] || $admin) && $n['at'] > $since && $n['at'] > time() - 14 * 86400) {
					$out['story-' . $n['id']] = ['story', $n['id'], $n['at'] + 14 * 86400, 0, $n['title'], $n['ready']];
				}
			}
		} catch (\Throwable $e) {
			$this->logger->warning('Schachtrainer: Neue Geschichten nicht lesbar', ['app' => Application::APP_ID, 'exception' => $e]);
		}
		return $out;
	}

	private function load(string $uid, string $key): array {
		$data = json_decode($this->config->getUserValue($uid, Application::APP_ID, $key, '{}'), true);
		return is_array($data) ? $data : [];
	}

	private function deliver(string $uid): void {
		$s = $this->load($uid, 'alerts');
		if (empty($s['types'])) {
			return;
		}
		$now = new \DateTimeImmutable('now', new \DateTimeZone($s['zone']));
		if (JourneyPlan::quiet((int)$now->format('G'), $s['from'], $s['until'])) {
			return;
		}
		$hero = $this->load($uid, 'hero');
		$hero['lp'] = $this->load($uid, 'st_lp');
		$events = JourneyPlan::events($hero, $now, $this->storyDates());
		if (isset($s['since']['event'])) {
			$events += $this->newStories(substr((string)(($this->load($uid, 'ui')['lang'] ?? '') ?: $this->config->getUserValue($uid, 'core', 'lang', 'de')), 0, 2), (int)$s['since']['event'], $this->rights->admin($uid));
		}
		$mentor = $this->load($uid, 'ui')['coach'] ?? 'gustav';
		if (!in_array($mentor, JourneyPlan::MENTORS, true)) {
			$mentor = 'gustav';
		}
		if (isset($s['since']['review'])) {
			// Nur aktive Freigaben an dieses Konto, kein Text und keine Notizen.
			$q = $this->db->getQueryBuilder();
			$q->select('ref', 'ply', 'created')->from('st_game_shares')
				->where($q->expr()->eq('recipient', $q->createNamedParameter($uid)))
				->andWhere($q->expr()->gt('created', $q->createNamedParameter(max($s['since']['review'], time()-7*86400))));
			$result = $q->executeQuery();
			while ($row = $result->fetch()) {
				$events['review-'.$row['ref']] = ['review', $row['ref'], (int)$row['created']+7*86400, (int)$row['ply']];
			}
			$result->closeCursor();
		}
		if (isset($s['since']['task'])) {
			// Neue Aufgaben vom Dozenten. Sie teilen sich die eine Meldung des Tages mit allem anderen, auf „Heute“ stehen sie sofort.
			foreach ($this->tasks->mine($uid, $now->getTimestamp()) as $t) {
				if ($t['created'] > $s['since']['task']) {
					$events['task-'.$t['id']] = ['task', $t['from']['uid'], strtotime($t['due'].' UTC') + 8 * 86400];
				}
			}
			// Neue Anmerkungen zu einer gezeigten Partie, je Partie eine Meldung am Tag.
			foreach ($this->talks->mine($uid) as $t) {
				if ($t['new'] && $t['noted'] > $s['since']['task']) {
					$events['talk-'.$t['id'].'-'.gmdate('Ymd', $t['noted'])] = ['talk', $t['from']['uid'], $t['noted'] + 14 * 86400];
				}
			}
			// Eine neue Analyse vom Dozenten
			foreach ($this->sheets->mine($uid) as $x) {
				if ($x['new'] && $x['given'] > $s['since']['task']) {
					$events['sheet-'.$x['id']] = ['sheet', $x['from']['uid'], $x['given'] + 14 * 86400];
				}
			}
			// Einladung zu einem Turnier und jede neue Runde, in der man den ersten Zug hat. Sonst meldet sich der Zug des Gegners.
			foreach ($this->cups->mine($uid, $now->getTimestamp()) as $c) {
				if ($c['since'] > $s['since']['task'] && $c['state'] === 'ask') {
					$events['cup-'.$c['id'].($c['begins'] === '' ? '' : '-'.$c['begins'].'-'.$c['at'])] = ['cup', $c['by']['uid'], $c['since'] + 14 * 86400];
				} elseif ($c['since'] > $s['since']['task'] && $c['match'] && $c['match']['myTurn'] && !$c['match']['uci']) {
					$events['cup-'.$c['id'].'-'.$c['round']] = ['round', $c['match']['opp'], strtotime($c['due'].' UTC') + 2 * 86400];
				}
			}
		}
		if (isset($s['since']['task'])) {
			// Einladung zum gemeinsamen Üben
			foreach ($this->pairs->mine($uid) as $p) {
				if ($p['since'] > $s['since']['task'] && $p['status'] === 'ask' && !$p['own']) {
					$events['pair-'.$p['id']] = ['pair', $p['with']['uid'], $p['since'] + 14 * 86400];
				}
			}
		}
		$sent = $this->load($uid, 'alert_sent');
		$sent = array_filter($sent, static fn($expiry) => !$expiry || $expiry > time());
		// Höchstens ein Lernimpuls pro lokalem Tag. Persönliche Einladungen separat.
		$today = 'daily-'.$now->format('Y-m-d');
		uasort($events, static fn($a, $b) => JourneyPlan::priority($a, $hero) <=> JourneyPlan::priority($b, $hero));
		$events = array_filter($events, static function ($e, $key) use ($s, $sent) {
			$pref = JourneyPlan::pref($e[0]);
			return isset($s['since'][$pref]) && !in_array($key, $s['baseline'][$pref] ?? [], true) && !isset($sent[$key]);
		}, ARRAY_FILTER_USE_BOTH);
		// Alle offenen Herausforderungen teilen sich die eine Meldung des Tages, so geht keine verloren.
		$duels = array_filter($events, static fn($e) => JourneyPlan::pref($e[0]) === 'rival');
		foreach ($events as $key => $event) {
			[$type, $id, $expires] = $event;
			if (($type !== 'review' && isset($sent[$today])) || isset($sent[$key])) {
				continue;
			}
			$all = isset($duels[$key]) ? $duels : [$key => $event];
			$n = $this->notes->createNotification();
			$n->setApp(Application::APP_ID)->setUser($uid)->setDateTime(\DateTime::createFromImmutable($now))
				->setObject('journey', hash('sha256', $key))
				->setSubject(count($all) > 1 ? 'duels' : $type, ['id'=>$id, 'mentor'=>$mentor, 'expires'=>$expires, 'ply'=>$event[3] ?? 0]
					+ (count($all) > 1 ? ['who'=>array_column($all, 1)] : []) + ($type === 'story' ? ['title'=>$event[4], 'ready'=>$event[5]] : []));
			$this->notes->notify($n);
			if ($type !== 'review') {
				$sent[$today] = $now->modify('tomorrow')->getTimestamp();
			}
			foreach ($all as $k => $e) {
				$sent[$k] = $type === 'pause' ? time()+30*86400 : $e[2];
			}
			$this->config->setUserValue($uid, Application::APP_ID, 'alert_sent', json_encode($sent));
		}
	}
}
