<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Notification;

use OCA\Schachtrainer\AppInfo\Application;
use OCA\Schachtrainer\Service\Matches;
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
