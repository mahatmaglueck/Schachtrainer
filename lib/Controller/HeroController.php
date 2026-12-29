<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Controller;

use OCA\Schachtrainer\AppInfo\Application;
use OCA\Schachtrainer\Service\Calendar;
use OCA\Schachtrainer\Service\Champions;
use OCA\Schachtrainer\Service\Humanness;
use OCA\Schachtrainer\Service\Progress;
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
		private Humanness $humanness,
		private Champions $champions,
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
		return new JSONResponse(['me' => ['id' => $this->uid, 'name' => $this->name($this->uid)], 'hero' => $this->stored('hero')]);
	}

	/** Gespeicherter Stand als Objekt, damit leere Felder im Browser Objekte bleiben. */
	private function stored(string $key): ?\stdClass {
		$v = json_decode($this->config->getUserValue($this->uid, Application::APP_ID, $key, 'null'));
		return $v instanceof \stdClass ? $v : null;
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'PUT', url: '/api/hero')]
	public function put(): JSONResponse {
		$raw = file_get_contents('php://input');
		if ($raw === false || strlen($raw) > 40_000) {
			return new JSONResponse(['detail' => 'Zu viele Daten'], 413);
		}
		$b = json_decode($raw);
		if (!$b instanceof \stdClass || !is_numeric($b->xp ?? null)) {
			return new JSONResponse(['detail' => 'Ungültige Daten'], 400);
		}
		[$h, $merged] = Progress::hero($this->stored('hero'), $b);
		$this->config->setUserValue($this->uid, Application::APP_ID, 'hero', json_encode($h, JSON_UNESCAPED_UNICODE));
		return new JSONResponse(['ok' => true, 'last' => $h->last ?? 0] + ($merged ? ['merged' => $h] : []));
	}

	/** Reisekalender: Der Server führt die Tage aller Geräte zusammen. */
	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'GET', url: '/api/calendar')]
	public function calendar(): JSONResponse {
		$c = json_decode($this->config->getUserValue($this->uid, Application::APP_ID, 'calendar', 'null'), true);
		return new JSONResponse(['cal' => is_array($c) ? json_decode(Calendar::json(Calendar::clean($c))) : null]);
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'PUT', url: '/api/calendar')]
	public function putCalendar(): JSONResponse {
		$raw = file_get_contents('php://input');
		$b = $raw !== false && strlen($raw) <= 400_000 ? json_decode($raw, true) : null;
		if (!is_array($b)) {
			return new JSONResponse(['detail' => 'Ungültige Daten'], 400);
		}
		$old = json_decode($this->config->getUserValue($this->uid, Application::APP_ID, 'calendar', '[]'), true);
		$this->config->setUserValue($this->uid, Application::APP_ID, 'calendar', Calendar::json(Calendar::merge(is_array($old) ? $old : [], $b)));
		return new JSONResponse(['ok' => true]);
	}

	/** Öffentliche Charakterseite – nur mit Zustimmung („prof“). */
	private function profile(array $h): array {
		$eh = [];
		foreach (array_slice(is_array($h['eloH'] ?? null) ? $h['eloH'] : [], -20) as $e) {
			if (is_array($e) && isset($e['r']) && is_numeric($e['r'])) {
				$eh[] = max(0, min(4000, (int)$e['r']));
			}
		}
		$w = $d = $l = 0;
		foreach (is_array($h['opp'] ?? null) ? $h['opp'] : [] as $o) {
			if (is_array($o)) {
				$w += max(0, (int)($o['w'] ?? 0));
				$d += max(0, (int)($o['d'] ?? 0));
				$l += max(0, (int)($o['l'] ?? 0));
			}
		}
		$ac = [];
		foreach (is_array($h['ac'] ?? null) ? $h['ac'] : [] as $k => $v) {
			if (count($ac) < 80 && preg_match('/^[a-z0-9_]{1,20}$/', (string)$k) && is_numeric($v)) {
				$ac[$k] = max(0, min(99999, (int)$v));
			}
		}
		return [
			'eh' => $eh,
			'wdl' => [$w, $d, $l],
			'ac' => $ac ?: new \stdClass(),
			'q' => mb_substr(trim((string)($h['q'] ?? '')), 0, 80),
			'best' => max(0, min(4000, (int)($h['eloBest'] ?? 0))),
		];
	}

	private function streak(array $h): int {
		$last = (string)($h['streak']['last'] ?? '');
		$ok = $last === date('Y-m-d') || $last === date('Y-m-d', time() - 86400);
		return $ok ? max(0, (int)($h['streak']['n'] ?? 0)) : 0;
	}

	/** Geräteübergreifend: Eröffnungs-Wiederholung (lm), Endspiel-Ergebnisse (endg) und Abrufstatus „Meine Partien“ (imp). */
	private const STATE_KEYS = ['lm', 'endg', 'imp', 'lp'];

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'GET', url: '/api/state')]
	public function state(): JSONResponse {
		$out = [];
		foreach (self::STATE_KEYS as $k) {
			$out[$k] = $this->stored('st_' . $k) ?? new \stdClass();
		}
		return new JSONResponse($out);
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'PUT', url: '/api/state')]
	public function putState(): JSONResponse {
		$raw = file_get_contents('php://input');
		if ($raw === false || strlen($raw) > 400_000) {
			return new JSONResponse(['detail' => 'Zu viele Daten'], 413);
		}
		$b = json_decode($raw);
		$k = $b instanceof \stdClass && is_string($b->k ?? null) ? $b->k : '';
		if ($k !== 'lp' && strlen($raw) > 200_000) {
			return new JSONResponse(['detail' => 'Zu viele Daten'], 413);
		}
		if (!in_array($k, self::STATE_KEYS, true) || !($b->v ?? null) instanceof \stdClass) {
			return new JSONResponse(['detail' => 'Ungültige Daten'], 400);
		}
		[$v, $merged] = $k === 'lp' ? Progress::plan($this->stored('st_lp'), $b->v) : [$b->v, false];
		$this->config->setUserValue($this->uid, Application::APP_ID, 'st_' . $k, json_encode($v, JSON_UNESCAPED_UNICODE));
		return new JSONResponse(['ok' => true, 'at' => $v->at ?? 0] + ($merged ? ['merged' => $v] : []));
	}

	/** Persönliche Einstellungen (früher das Zahnrad in der App). */
	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'PUT', url: '/api/ui')]
	public function putUi(): JSONResponse {
		$b = json_decode((string)file_get_contents('php://input'), true);
		if (!is_array($b) || count($b) > 10) {
			return new JSONResponse(['detail' => 'Ungültige Daten'], 400);
		}
		$ui = json_decode($this->config->getUserValue($this->uid, Application::APP_ID, 'ui', '{}'), true);
		$ui = is_array($ui) ? $ui : [];
		foreach ($b as $k => $v) {
			$v = (string)$v;
			switch ($k) {
				case 'lang':
					if ($v !== '' && !preg_match('/^[a-z]{2}$/', $v)) {
						return new JSONResponse(['detail' => 'Ungültige Sprache'], 400);
					}
					$ui['lang'] = $v;
					break;
				case 'zen': case 'solve': case 'hjlock': case 'coachOn': case 'stgall': case 'sound': case 'voices':
					$ui[$k] = $v === '0' ? '0' : '1';
					break;
				case 'planMinutes':
					if (!in_array($v, \OCA\Schachtrainer\Service\PlanMinutes::ALLOWED, true)) {
						return new JSONResponse(['detail' => 'Ungültige Dauer'], 400);
					}
					$ui[$k] = $v;
					break;
				case 'favs': case 'arch':
					// Kennungen von Figuren, nachgebauten Spielern und Großmeistern
					$ids = json_decode($v, true);
					if (!is_array($ids) || count($ids) > 500 || array_filter($ids, fn ($x) => !is_string($x) || !preg_match('/^(gm:)?[A-Za-z0-9_-]{1,40}$/', $x))) {
						return new JSONResponse(['detail' => 'Ungültige Liste'], 400);
					}
					$ui[$k] = json_encode(array_values($ids));
					break;
				case 'fx':
					if (!in_array($v, ['voll', 'dezent', 'aus'], true)) {
						return new JSONResponse(['detail' => 'Ungültiger Wert'], 400);
					}
					$ui['fx'] = $v;
					break;
				case 'zughilfe':
					if (!in_array($v, ['auto', 'an', 'aus'], true)) {
						return new JSONResponse(['detail' => 'Ungültiger Wert'], 400);
					}
					$ui['zughilfe'] = $v;
					break;
				case 'zugtiefe':
					if (!in_array($v, ['an', 'zu'], true)) {
						return new JSONResponse(['detail' => 'Ungültiger Wert'], 400);
					}
					$ui['zugtiefe'] = $v;
					break;
				case 'pieces':
					if (!in_array($v, ['geschnitzt', 'klar', 'bauernhain'], true)) {
						return new JSONResponse(['detail' => 'Ungültiger Wert'], 400);
					}
					$ui['pieces'] = $v;
					break;
				case 'coach':
					if (!in_array($v, ['gustav', 'erna', 'theo', 'fridolin', 'irina'], true)) {
						return new JSONResponse(['detail' => 'Unbekannter Trainer'], 400);
					}
					$ui['coach'] = $v;
					break;
				case 'lichess': case 'chesscom':
					if ($v !== '' && !preg_match('/^[A-Za-z0-9_-]{2,30}$/', $v)) {
						return new JSONResponse(['detail' => 'Ungültiger Benutzername'], 400);
					}
					$this->config->setUserValue($this->uid, Application::APP_ID, $k, $v);
					break;
				case 'prof':
					$h = $this->stored('hero') ?? new \stdClass();
					$h->prof = $v === '1';
					$h->xp = (int)($h->xp ?? 0);
					$this->config->setUserValue($this->uid, Application::APP_ID, 'hero', json_encode($h, JSON_UNESCAPED_UNICODE));
					break;
				case 'pub':
					$h = $this->stored('hero') ?? new \stdClass();
					$h->pub = $v !== '0';
					$h->xp = (int)($h->xp ?? 0);
					$this->config->setUserValue($this->uid, Application::APP_ID, 'hero', json_encode($h, JSON_UNESCAPED_UNICODE));
					break;
			}
		}
		$ui['t'] = time();
		$this->config->setUserValue($this->uid, Application::APP_ID, 'ui', json_encode($ui));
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
		$out = $ids = [];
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
				'elo' => max(0, min(4000, (int)($h['elo'] ?? 0))),
				'games' => max(0, (int)($h['eloN'] ?? 0)),
				'title' => mb_substr((string)($h['title'] ?? ''), 0, 40),
				'ch' => max(0, min(20, (int)($h['ch'] ?? 0))),
				'stars' => max(0, min(999, (int)($h['st'] ?? 0))),
				'ngp' => max(0, min(99, (int)($h['ngp'] ?? 0))),
				'cur' => preg_match('/^[a-z0-9]{1,12}$/', (string)($h['cur'] ?? '')) ? $h['cur'] : '',
				'last' => max(0, (int)($h['last'] ?? 0)),
				'streak' => $this->streak($h),
				'dayn' => (($h['day']['d'] ?? '') === date('Y-m-d')) ? max(0, (int)($h['day']['n'] ?? 0)) : 0,
				'cnt' => array_map(fn ($v) => max(0, (int)$v), array_intersect_key(is_array($h['cnt'] ?? null) ? $h['cnt'] : [], array_flip(['tac', 'own', 'end', 'line']))),
			];
			$i = count($out) - 1;
			$ids[$i] = $id;
			if ($isMe || ($h['prof'] ?? false) === true) {
				$out[$i]['prof'] = $this->profile($h);
				$out[$i]['uid'] = $id;
				$out[$i]['like'] = $this->champions->saved([$id])[$id] ?? null;
			}
		}
		$res->closeCursor();
		// Die Menschlichkeit sehen alle, auch bei Spielern ohne freigegebene Charakterseite.
		$human = $this->humanness->shown($ids);
		foreach ($ids as $i => $id) {
			if (isset($human[$id])) {
				$out[$i]['human'] = $human[$id];
			}
		}
		usort($out, fn ($a, $b) => [$b['elo'], $b['xp']] <=> [$a['elo'], $a['xp']]);
		return new JSONResponse(['list' => array_slice($out, 0, 50)]);
	}

	/** Menschlichkeit: eigener Verlauf, die Bots und der Wert der Mitspieler. */
	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'GET', url: '/api/human')]
	public function human(): JSONResponse {
		return new JSONResponse($this->humanness->own($this->uid));
	}
}
