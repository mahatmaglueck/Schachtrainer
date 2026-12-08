<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Controller;

use OCA\Schachtrainer\AppInfo\Application;
use OCA\Schachtrainer\Service\Puzzles;
use OCP\AppFramework\Controller;
use OCP\AppFramework\Http\Attribute\FrontpageRoute;
use OCP\AppFramework\Http\Attribute\NoAdminRequired;
use OCP\AppFramework\Http\JSONResponse;
use OCP\DB\QueryBuilder\IQueryBuilder;
use OCP\IConfig;
use OCP\IDBConnection;
use OCP\IGroupManager;
use OCP\IRequest;
use OCP\IUserManager;
use OCP\IUserSession;
use OCP\Notification\IManager as INotificationManager;

/** Tagesrätsel mit Rangliste und „Löse meine Stellung“ zwischen Benutzern derselben Nextcloud. */
class SocialController extends Controller {
	private string $uid;

	public function __construct(
		IRequest $request,
		IUserSession $session,
		private IConfig $config,
		private IDBConnection $db,
		private IUserManager $users,
		private IGroupManager $groups,
		private INotificationManager $notes,
	) {
		parent::__construct(Application::APP_ID, $request);
		$u = $session->getUser();
		$this->uid = $u ? $u->getUID() : '';
	}

	private function pref(string $uid, string $k): array {
		$v = json_decode($this->config->getUserValue($uid, Application::APP_ID, $k, ''), true);
		return is_array($v) ? $v : [];
	}

	private function setPref(string $uid, string $k, array $v): void {
		$this->config->setUserValue($uid, Application::APP_ID, $k, json_encode($v, JSON_UNESCAPED_UNICODE));
	}

	private function name(string $uid): string {
		$u = $this->users->get($uid);
		return $u ? $u->getDisplayName() : $uid;
	}

	/** Darf ich diesen Benutzer sehen/anschreiben? (beachtet „nur mit Gruppenmitgliedern teilen“) */
	private function visible(string $uid): bool {
		if ($uid === $this->uid) {
			return true;
		}
		$u = $this->users->get($uid);
		if (!$u || !$u->isEnabled()) {
			return false;
		}
		if ($this->config->getAppValue('core', 'shareapi_only_share_with_group_members', 'no') !== 'yes') {
			return true;
		}
		$me = $this->users->get($this->uid);
		return $me && (bool)array_intersect($this->groups->getUserGroupIds($me), $this->groups->getUserGroupIds($u));
	}

	// ---------------- Tagesrätsel ----------------

	/** Für alle gleich: Aufgabe des Tages aus der Taktik-Sammlung (mittlere Stärke). */
	private function dailyPuzzle(string $day): ?array {
		$qb = $this->db->getQueryBuilder();
		$qb->select($qb->func()->count('*', 'n'))->from('st_puzzles')
			->where($qb->expr()->gte('rating', $qb->createNamedParameter(1150, IQueryBuilder::PARAM_INT)))
			->andWhere($qb->expr()->lte('rating', $qb->createNamedParameter(1650, IQueryBuilder::PARAM_INT)));
		$n = (int)$qb->executeQuery()->fetchOne();
		if ($n < 1) {
			return null;
		}
		$qb = $this->db->getQueryBuilder();
		$qb->select('id', 'fen', 'moves', 'rating', 'themes')->from('st_puzzles')
			->where($qb->expr()->gte('rating', $qb->createNamedParameter(1150, IQueryBuilder::PARAM_INT)))
			->andWhere($qb->expr()->lte('rating', $qb->createNamedParameter(1650, IQueryBuilder::PARAM_INT)))
			->orderBy('id')->setFirstResult(crc32('schachtrainer-' . $day) % $n)->setMaxResults(1);
		$p = $qb->executeQuery()->fetch();
		if (!$p) {
			return null;
		}
		$p['rating'] = (int)$p['rating'];
		$p['themes_de'] = array_values(array_filter(array_map(fn ($t) => Puzzles::THEMES[$t] ?? null, explode(' ', (string)$p['themes']))));
		return $p;
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'GET', url: '/api/daily')]
	public function daily(): JSONResponse {
		$day = date('Y-m-d');
		$me = $this->pref($this->uid, 'daily');
		$board = [];
		$qb = $this->db->getQueryBuilder();
		$qb->select('userid', 'configvalue')->from('preferences')
			->where($qb->expr()->eq('appid', $qb->createNamedParameter(Application::APP_ID)))
			->andWhere($qb->expr()->eq('configkey', $qb->createNamedParameter('daily')))->setMaxResults(500);
		$res = $qb->executeQuery();
		while ($r = $res->fetch()) {
			$d = json_decode((string)$r['configvalue'], true);
			if (!is_array($d) || ($d['d'] ?? '') !== $day || !$this->visible((string)$r['userid'])) {
				continue;
			}
			$board[] = ['name' => $this->name((string)$r['userid']), 'me' => $r['userid'] === $this->uid, 'ok' => (bool)($d['ok'] ?? false),
				'help' => (bool)($d['help'] ?? false), 'ms' => (int)($d['ms'] ?? 0), 'streak' => (int)($d['streak'] ?? 0)];
		}
		$res->closeCursor();
		usort($board, fn ($a, $b) => [$b['ok'], !$b['help'], -$b['ms']] <=> [$a['ok'], !$a['help'], -$a['ms']]);
		$streak = ($me['d'] ?? '') === $day || ($me['d'] ?? '') === date('Y-m-d', time() - 86400) ? (int)($me['streak'] ?? 0) : 0;
		return new JSONResponse(['date' => $day, 'p' => $this->dailyPuzzle($day), 'me' => ($me['d'] ?? '') === $day ? $me : null,
			'streak' => $streak, 'board' => array_slice($board, 0, 30)]);
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'POST', url: '/api/daily')]
	public function dailyResult(bool $ok = false, int $ms = 0, bool $help = false): JSONResponse {
		$day = date('Y-m-d');
		$prev = $this->pref($this->uid, 'daily');
		if (($prev['d'] ?? '') === $day) {
			return new JSONResponse(['ok' => true, 'already' => true]);
		}
		$cont = ($prev['d'] ?? '') === date('Y-m-d', time() - 86400) && !empty($prev['ok']);
		$streak = $ok ? ($cont ? (int)($prev['streak'] ?? 0) + 1 : 1) : 0;
		$this->setPref($this->uid, 'daily', ['d' => $day, 'ok' => $ok, 'help' => $help, 'ms' => max(0, min(3600000, $ms)), 'streak' => $streak,
			'best' => max($streak, (int)($prev['best'] ?? 0))]);
		return new JSONResponse(['ok' => true, 'streak' => $streak]);
	}

	// ---------------- Löse meine Stellung ----------------

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'GET', url: '/api/inbox')]
	public function inbox(): JSONResponse {
		$in = $this->pref($this->uid, 'inbox');
		foreach ($in as &$x) {
			$x['fromName'] = $this->name((string)($x['from'] ?? ''));
		}
		$sent = $this->pref($this->uid, 'sent');
		foreach ($sent as &$x) {
			$x['toNames'] = array_map(fn ($u) => $this->name((string)$u), (array)($x['to'] ?? []));
			$x['res'] = (object)array_combine(array_map(fn ($u) => $this->name((string)$u), array_keys((array)($x['res'] ?? []))), array_values((array)($x['res'] ?? [])));
		}
		return new JSONResponse(['in' => $in, 'sent' => $sent]);
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'POST', url: '/api/share')]
	public function share(array $to = [], string $fen = '', string $moves = '', string $note = ''): JSONResponse {
		$to = array_values(array_unique(array_filter(array_map('strval', $to), fn ($u) => $u !== $this->uid && $this->visible($u))));
		if (!$to || count($to) > 10) {
			return new JSONResponse(['detail' => 'Bitte mindestens eine Person auswählen.'], 400);
		}
		if (!preg_match('#^[rnbqkpRNBQKP1-8/]{15,90} [wb] [KQkq-]{1,4} [a-h1-8-]{1,2} \d{1,3} \d{1,4}$#', $fen) || !preg_match('/^([a-h][1-8][a-h][1-8][qrbn]? ?){2,8}$/', trim($moves))) {
			return new JSONResponse(['detail' => 'Ungültige Stellung'], 400);
		}
		$id = substr(bin2hex(random_bytes(6)), 0, 10);
		$item = ['id' => $id, 'from' => $this->uid, 'fen' => $fen, 'moves' => trim($moves), 'note' => mb_substr(trim($note), 0, 200), 'ts' => time()];
		foreach ($to as $u) {
			$in = $this->pref($u, 'inbox');
			array_unshift($in, $item);
			$this->setPref($u, 'inbox', array_slice($in, 0, 30));
			$this->notify($u, $id, 'puzzle', ['from' => $this->uid]);
		}
		$sent = $this->pref($this->uid, 'sent');
		array_unshift($sent, ['id' => $id, 'to' => $to, 'fen' => $fen, 'note' => $item['note'], 'ts' => time(), 'res' => new \stdClass()]);
		$this->setPref($this->uid, 'sent', array_slice($sent, 0, 30));
		return new JSONResponse(['ok' => true, 'id' => $id]);
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'POST', url: '/api/inbox/{id}/result', requirements: ['id' => '[a-f0-9]{10}'])]
	public function result(string $id, bool $ok = false): JSONResponse {
		$in = $this->pref($this->uid, 'inbox');
		$from = '';
		foreach ($in as &$x) {
			if (($x['id'] ?? '') === $id) {
				if (isset($x['res'])) {
					return new JSONResponse(['ok' => true, 'already' => true]);
				}
				$x['res'] = $ok;
				$from = (string)$x['from'];
			}
		}
		unset($x);
		if ($from === '') {
			return new JSONResponse(['detail' => 'Rätsel nicht gefunden'], 404);
		}
		$this->setPref($this->uid, 'inbox', $in);
		$sent = $this->pref($from, 'sent');
		foreach ($sent as &$s) {
			if (($s['id'] ?? '') === $id) {
				$r = (array)($s['res'] ?? []);
				$r[$this->uid] = $ok;
				$s['res'] = $r;
			}
		}
		unset($s);
		$this->setPref($from, 'sent', $sent);
		$this->notify($from, $id, $ok ? 'solved' : 'failed', ['from' => $this->uid]);
		return new JSONResponse(['ok' => true]);
	}

	private function notify(string $to, string $id, string $subject, array $params): void {
		try {
			$n = $this->notes->createNotification();
			$n->setApp(Application::APP_ID)->setUser($to)->setDateTime(new \DateTime())
				->setObject('puzzle', $id)->setSubject($subject, $params);
			$this->notes->notify($n);
		} catch (\Throwable $e) {
		}
	}
}
