<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Reference;

use OCA\Schachtrainer\AppInfo\Application;
use OCA\Schachtrainer\Service\Matches;
use OCA\Schachtrainer\Service\Texts;
use OCP\Collaboration\Reference\ADiscoverableReferenceProvider;
use OCP\Collaboration\Reference\IReference;
use OCP\Collaboration\Reference\Reference;
use OCP\IURLGenerator;
use OCP\IUserSession;
use OCP\L10N\IFactory;

/**
 * Macht aus einem Partie-Link (…/apps/schachtrainer/match/ID) eine Vorschau-Karte mit Brett, z. B. in Talk.
 * 1.77.0: zugleich Eintrag „Schachpartie“ im Smart Picker („/“ in Talk). Die Auswahl dazu liefert js/st-reference.js.
 */
class MatchReferenceProvider extends ADiscoverableReferenceProvider {
	public function __construct(
		private Matches $matches,
		private Texts $texts,
		private IURLGenerator $urls,
		private IUserSession $session,
		private IFactory $l10n,
	) {
	}

	public function getId(): string {
		return 'schachtrainer-match';
	}

	public function getTitle(): string {
		$u = $this->session->getUser();
		return $this->texts->t($u ? $this->l10n->getUserLanguage($u) : 'de', 'pick.title');
	}

	public function getOrder(): int {
		return 40;
	}

	public function getIconUrl(): string {
		return $this->urls->getAbsoluteURL($this->urls->imagePath(Application::APP_ID, 'app-dark.svg'));
	}

	private function id(string $text): ?int {
		$base = rtrim($this->urls->getAbsoluteURL('/'), '/');
		$re = '#^' . preg_quote($base, '#') . '(?:/index\.php)?/apps/' . Application::APP_ID . '/match/(\d+)(?:[/?\#].*)?$#';
		return preg_match($re, $text, $mm) ? (int)$mm[1] : null;
	}

	private function review(string $text): bool {
		$base = rtrim($this->urls->getAbsoluteURL('/'), '/');
		return (bool)preg_match('#^' . preg_quote($base, '#') . '(?:/index\.php)?/apps/' . Application::APP_ID . '/?\?review=[a-f0-9]{48}&ply=\d{1,6}$#D', $text);
	}

	public function matchReference(string $referenceText): bool {
		return $this->review($referenceText) || $this->id($referenceText) !== null;
	}

	public function resolveReference(string $referenceText): ?IReference {
		$id = $this->id($referenceText);
		$u = $this->session->getUser();
		// Auch im Gruppenchat keine personenbezogenen Daten oder Brettstellung im Cache.
		if ($u && $this->review($referenceText)) {
			$r = new Reference($referenceText);
			$r->setTitle($this->texts->t($this->l10n->getUserLanguage($u), 'rn.title'));
			$r->setUrl($referenceText);
			return $r;
		}
		$m = $id ? $this->matches->get($id) : null;
		if (!$m || !$u) {
			return null;
		}
		$uid = $u->getUID();
		$lang = $this->l10n->getUserLanguage($u);
		$r = new Reference($referenceText);
		// 1.77.0: offene Herausforderung – alle, die den Link sehen, können annehmen.
		if ($this->matches->isOpen($m)) {
			$by = $this->matches->name((string)$m['created_by']);
			$r->setTitle('♟ ' . $this->texts->t($lang, 'mt.open.title', ['n' => $by]));
			$r->setDescription($this->texts->t($lang, $m['created_by'] === $uid ? 'mt.open.mine' : 'mt.open.join'));
			$r->setImageUrl($this->urls->linkToRouteAbsolute('schachtrainer.match.board', ['id' => $id]) . '?v=open');
			$r->setImageContentType('image/svg+xml');
			$r->setUrl($this->matches->link($id));
			return $r;
		}
		if ($m['status'] === 'open') {
			$r->setTitle($this->texts->t($lang, 'mt.open.expired'));
			return $r;
		}
		$w = $this->matches->name($m['white']);
		$b = $this->matches->name($m['black']);
		$r->setTitle('♟ ' . $this->texts->t($lang, 'mt.card.title', ['w' => $w, 'b' => $b]));
		$n = count($this->matches->moves($m));
		if (!$this->matches->isPlayer($m, $uid)) {
			$r->setDescription($this->texts->t($lang, 'mt.card.private'));
			$r->setUrl($this->matches->link($id));
			$r->setAccessible(false);
			return $r;
		}
		if ($m['status'] === 'active') {
			$who = $this->matches->toMove($m);
			$d = $who === $uid ? $this->texts->t($lang, 'mt.card.you') : $this->texts->t($lang, 'mt.card.them', ['n' => $this->matches->name($who)]);
			$d .= ' · ' . $this->texts->t($lang, 'mt.card.move', ['n' => intdiv($n, 2) + 1]);
		} else {
			$d = $this->texts->t($lang, 'mt.card.over', ['r' => str_replace('1/2-1/2', '½–½', (string)$m['result'])]);
		}
		$r->setDescription($d);
		$r->setImageUrl($this->urls->linkToRouteAbsolute('schachtrainer.match.board', ['id' => $id]) . '?v=' . $n);
		$r->setImageContentType('image/svg+xml');
		$r->setUrl($this->matches->link($id));
		return $r;
	}

	public function getCachePrefix(string $referenceId): string {
		if ($this->review($referenceId)) {
			return 'st-review-' . hash('sha256', $referenceId);
		}
		$id = $this->id($referenceId);
		return 'schachtrainer-match-' . ($id ?? 0);
	}

	public function getCacheKey(string $referenceId): ?string {
		$u = $this->session->getUser();
		return $u ? $u->getUID() : '';
	}
}
