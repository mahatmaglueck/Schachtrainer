<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Notification;

use OCA\Schachtrainer\AppInfo\Application;
use OCA\Schachtrainer\Service\Champions;
use OCA\Schachtrainer\Service\Matches;
use OCA\Schachtrainer\Service\JourneyPlan;
use OCA\Schachtrainer\Service\Rights;
use OCA\Schachtrainer\Service\Texts;
use OCP\IURLGenerator;
use OCP\Notification\INotification;
use OCP\Notification\INotifier;
use OCP\Notification\UnknownNotificationException;

class Notifier implements INotifier {
	public function __construct(
		private Matches $matches,
		private Texts $texts,
		private IURLGenerator $urls,
		private Rights $rights,
	) {
	}

	public function getID(): string {
		return Application::APP_ID;
	}

	public function getName(): string {
		return 'Schachtrainer';
	}

	public function prepare(INotification $n, string $languageCode): INotification {
		if ($n->getApp() !== Application::APP_ID) {
			throw new UnknownNotificationException();
		}
		if ($n->getObjectType() === 'journey') {
			$type = $n->getSubject();
			$p = $n->getSubjectParameters();
			$id = $p['id'] ?? '';
			if (!in_array($type, ['story', 'duels', 'talk', 'sheet', 'cup', 'round', 'pair'], true) && !in_array($type, JourneyPlan::TYPES, true) && !($type === 'champion' && in_array($id, Champions::LEGENDS, true))) {
				throw new UnknownNotificationException();
			}
			if (!empty($p['expires']) && $p['expires'] <= time()) {
				throw new \OCP\Notification\AlreadyProcessedException();
			}
			$key = $type === 'event' && $id === 'winter' ? 'winter' : $type;
			$query = match ($type) {
				'review' => ['review'=>$id, 'ply'=>$p['ply']],
				'event', 'end', 'story' => ['go'=>'event'.$id],
				'rival', 'coach' => ['go'=>$type.$id],
				'champion' => ['go'=>'wc'.$id],
				'duels' => ['go'=>'duels'],
				// Alles davon wartet auf „Heute“ an derselben Stelle.
				'talk', 'sheet', 'cup', 'round', 'pair' => ['go'=>'task'],
				'goal' => ['go'=>in_array($id, JourneyPlan::SKILLS, true) ? 'goal'.$id : 'goal'],
				default => ['go'=>$type],
			};
			$mentor = $p['mentor'] ?? 'gustav';
			if (!in_array($mentor, JourneyPlan::MENTORS, true)) {
				$mentor = 'gustav';
			}
			$t = fn(string $k, array $vars = []) => $this->texts->t($languageCode, $k, $vars);
			$voice = JourneyPlan::NAMES[$mentor].' · ';
			$cue = $t($mentor === 'fridolin' ? 'think.fridolin' : 'lesson.'.$mentor);
			$who = fn(string $x) => $x === 'schatten' ? $t('bell.shadow') : Champions::ALL[$x][0] ?? JourneyPlan::NAMES[$x] ?? $x;
			// Auch bei bereits zugestellten Einladungen die private Frage nur am Brett zeigen.
			$text = match ($key) {
				'review' => $t('bell.msg.review'),
				'task' => $t('bell.msg.task', ['n'=>$this->matches->name((string)$id)]),
				'talk' => $t('bell.msg.talk', ['n'=>$this->matches->name((string)$id)]),
				'sheet' => $t('bell.msg.sheet', ['n'=>$this->matches->name((string)$id)]),
				'cup' => $t('bell.msg.cup', ['n'=>$this->matches->name((string)$id)]),
				'round' => $t('bell.msg.round', ['n'=>$this->matches->name((string)$id)]),
				'pair' => $t('bell.msg.pair', ['n'=>$this->matches->name((string)$id)]),
				'champion' => $t('bell.msg.champion', ['n'=>$who($id)]),
				'duels' => $t('bell.msg.duels', ['n'=>implode(', ', array_map($who, $p['who'] ?? []))]),
				'rival' => $id === 'schatten' ? $t('bell.msg.shadow') : $t('mentor.rival', ['n'=>JourneyPlan::NAMES[$id] ?? $id]).' '.$cue,
				'event' => $t('mentor.event'),
				'story' => $t('bell.msg.story', ['t'=>(string)($p['title'] ?? '')]),
				'pause' => $id === 'cards' ? $t('lp.due') : $voice.$t('mentor.warm').'. '.$cue,
				'coach' => in_array($id, JourneyPlan::MENTORS, true)
					? JourneyPlan::NAMES[$id].' · '.$t('mentor.coach').'. '.$t($id === 'fridolin' ? 'think.fridolin' : 'lesson.'.$id)
					: $t('mentor.coach'),
				'goal' => in_array($id, JourneyPlan::SKILLS, true)
					? $voice.$t('skill.'.$id).' · '.$t('mentor.transfer')
					: $t('bell.msg.goal', ['n'=>$id]),
				default => $t('bell.msg.'.$key),
			};
			$n->setParsedSubject($text)
				// Eine Geschichte, die hier noch keiner geladen hat, lädt die Verwaltung.
				->setLink($type === 'story' && empty($p['ready']) && ($manage = $this->rights->manage($n->getUser())) ? $this->urls->getAbsoluteURL($manage) . '#stp-packs'
					: $this->urls->linkToRouteAbsolute('schachtrainer.page.index', $query))
				->setIcon($this->urls->getAbsoluteURL($this->urls->imagePath(Application::APP_ID, 'app-dark.svg')));
			return $n;
		}
		if ($n->getObjectType() === 'puzzle') {
			$key = match ($n->getSubject()) {
				'puzzle' => 'pz.n.new',
				'solved' => 'pz.n.solved',
				'failed' => 'pz.n.failed',
				default => throw new UnknownNotificationException(),
			};
			$from = $this->matches->name((string)($n->getSubjectParameters()['from'] ?? ''));
			$n->setParsedSubject($this->texts->t($languageCode, $key, ['n' => $from]))
				->setLink($this->urls->getAbsoluteURL($this->urls->linkToRoute('schachtrainer.page.index') . '?go=inbox'))
				->setIcon($this->urls->getAbsoluteURL($this->urls->imagePath(Application::APP_ID, 'app-dark.svg')));
			return $n;
		}
		if ($n->getObjectType() !== 'match') {
			throw new UnknownNotificationException();
		}
		$id = (int)$n->getObjectId();
		$m = $this->matches->get($id);
		if (!$m) {
			throw new UnknownNotificationException();
		}
		$p = $n->getSubjectParameters();
		$from = $this->matches->name((string)($p['from'] ?? ''));
		$key = match ($n->getSubject()) {
			'challenge' => 'mt.n.challenge',
			'move' => 'mt.n.move',
			'end' => 'mt.n.end',
			'joined' => 'mt.n.joined',
			default => throw new UnknownNotificationException(),
		};
		if ($n->getSubject() === 'move' && ($m['status'] !== 'active' || $this->matches->toMove($m) !== $n->getUser())) {
			throw new \OCP\Notification\AlreadyProcessedException();
		}
		$n->setParsedSubject($this->texts->t($languageCode, $key, ['n' => $from]))
			->setLink($this->matches->link($id))
			->setIcon($this->urls->getAbsoluteURL($this->urls->imagePath(Application::APP_ID, 'app-dark.svg')));
		return $n;
	}
}
