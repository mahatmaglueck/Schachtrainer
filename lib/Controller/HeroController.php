<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Controller;

use OCA\Schachtrainer\AppInfo\Application;
use OCP\AppFramework\Controller;
use OCP\AppFramework\Http\Attribute\FrontpageRoute;
use OCP\AppFramework\Http\Attribute\NoAdminRequired;
use OCP\AppFramework\Http\JSONResponse;
use OCP\IConfig;
use OCP\IDBConnection;
use OCP\IGroupManager;
use OCP\IRequest;
use OCP\IUserManager;
use OCP\IUserSession;

/** Heldenreise: Fortschritt je Benutzer und die Rangliste der Helden auf derselben Nextcloud. */
class HeroController extends Controller {
	private string $uid;

	public function __construct(
		IRequest $request,
		IUserSession $session,
		private IConfig $config,
		private IDBConnection $db,
		private IUserManager $users,
		private IGroupManager $groups,
	) {
		parent::__construct(Application::APP_ID, $request);
		$u = $session->getUser();
		$this->uid = $u ? $u->getUID() : '';
	}

	private function name(string $uid): string {
		$u = $this->users->get($uid);
		return $u ? $u->getDisplayName() : $uid;
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'GET', url: '/api/hero')]
	public function get(): JSONResponse {
		$h = json_decode($this->config->getUserValue($this->uid, Application::APP_ID, 'hero', 'null'), true);
		return new JSONResponse(['me' => ['id' => $this->uid, 'name' => $this->name($this->uid)], 'hero' => is_array($h) ? $h : null]);
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'PUT', url: '/api/hero')]
	public function put(): JSONResponse {
		$raw = file_get_contents('php://input');
		if ($raw === false || strlen($raw) > 40_000) {
			return new JSONResponse(['detail' => 'Zu viele Daten'], 413);
		}
		$b = json_decode($raw, true);
		if (!is_array($b) || !isset($b['xp']) || !is_numeric($b['xp'])) {
			return new JSONResponse(['detail' => 'Ungültige Daten'], 400);
		}
		$this->config->setUserValue($this->uid, Application::APP_ID, 'hero', json_encode($b, JSON_UNESCAPED_UNICODE));
		return new JSONResponse(['ok' => true]);
	}

	/** Rangliste: alle Helden, die ihre Reise zeigen – bei „nur mit Gruppenmitgliedern teilen“ nur aus gemeinsamen Gruppen. */
	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'GET', url: '/api/hero/board')]
	public function board(): JSONResponse {
		$me = $this->users->get($this->uid);
		$onlyGroups = $this->config->getAppValue('core', 'shareapi_only_share_with_group_members', 'no') === 'yes';
		$mine = ($onlyGroups && $me) ? $this->groups->getUserGroupIds($me) : [];
		$qb = $this->db->getQueryBuilder();
		$qb->select('userid', 'configvalue')->from('preferences')
			->where($qb->expr()->eq('appid', $qb->createNamedParameter(Application::APP_ID)))
			->andWhere($qb->expr()->eq('configkey', $qb->createNamedParameter('hero')))
			->setMaxResults(500);
		$res = $qb->executeQuery();
		$out = [];
		while ($row = $res->fetch()) {
			$id = (string)$row['userid'];
			$h = json_decode((string)$row['configvalue'], true);
			if (!is_array($h)) {
				continue;
			}
			$isMe = $id === $this->uid;
			if (!$isMe) {
				if (($h['pub'] ?? true) === false) {
					continue;
				}
				$u = $this->users->get($id);
				if (!$u || !$u->isEnabled()) {
					continue;
				}
				if ($onlyGroups && !array_intersect($mine, $this->groups->getUserGroupIds($u))) {
					continue;
				}
			}
			$out[] = [
				'name' => $this->name($id),
				'me' => $isMe,
				'xp' => max(0, (int)($h['xp'] ?? 0)),
				'title' => mb_substr((string)($h['title'] ?? ''), 0, 40),
				'ch' => max(0, min(20, (int)($h['ch'] ?? 0))),
				'stars' => max(0, min(999, (int)($h['st'] ?? 0))),
			];
		}
		$res->closeCursor();
		usort($out, fn ($a, $b) => $b['xp'] <=> $a['xp']);
		return new JSONResponse(['list' => array_slice($out, 0, 50)]);
	}
}
