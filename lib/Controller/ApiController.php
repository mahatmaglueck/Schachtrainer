<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Controller;

use OCA\Schachtrainer\AppInfo\Application;
use OCA\Schachtrainer\Service\Analyser;
use OCA\Schachtrainer\Service\Engine;
use OCA\Schachtrainer\Service\Puzzles;
use OCP\AppFramework\Controller;
use OCP\AppFramework\Http\Attribute\FrontpageRoute;
use OCP\AppFramework\Http\Attribute\NoAdminRequired;
use OCP\AppFramework\Http\DataDownloadResponse;
use OCP\AppFramework\Http\JSONResponse;
use OCP\DB\QueryBuilder\IQueryBuilder;
use OCP\IAppConfig;
use OCP\IConfig;
use OCP\IDBConnection;
use OCP\IRequest;
use OCP\IUserSession;
use OCP\TaskProcessing\IManager as TaskManager;
use OCP\TaskProcessing\Task;
use Psr\Log\LoggerInterface;

/**
 * Schnittstelle für die Trainer-Oberfläche. Alle Daten liegen in der Nextcloud-Datenbank, je Benutzer getrennt.
 * Prüfen und Aufbereiten der Partien (Züge, Endstellung) übernimmt der Browser; hier wird nur gespeichert.
 */
class ApiController extends Controller {
	private const MAX_GAMES = 5000;
	private const NAME_RE = '/^[A-Za-z0-9_-]{2,30}$/';
	/** Quellen einer Partie. „duo“: zu zweit an einem Gerät gespielt. Das zählt nicht zur Spielstärke. */
	private const SOURCES = ['lichess', 'chesscom', 'pgn', 'trainer', 'duo'];
	private const LIST_COLS = ['id', 'source', 'white', 'black', 'white_elo', 'black_elo', 'result', 'played_at', 'time_control', 'opening', 'my_color', 'summary', 'thumb'];

	private string $uid;

	public function __construct(
		IRequest $request,
		IUserSession $session,
		private IDBConnection $db,
		private IConfig $config,
		private IAppConfig $appConfig,
		private Engine $engine,
		private Puzzles $puzzles,
		private Analyser $analyser,
		private TaskManager $tasks,
		private LoggerInterface $logger,
		private \OCA\Schachtrainer\Service\PgnSync $pgnSync,
		private \OCA\Schachtrainer\Service\Humanness $humanness,
		private \OCA\Schachtrainer\Service\Champions $champions,
	) {
		parent::__construct(Application::APP_ID, $request);
		$u = $session->getUser();
		$this->uid = $u ? $u->getUID() : '';
	}

	private function err(int $code, string $msg): JSONResponse {
		return new JSONResponse(['detail' => $msg], $code);
	}

	private function body(int $max = 2_000_000): ?array {
		$raw = file_get_contents('php://input');
		if ($raw === false || strlen($raw) > $max) {
			return null;
		}
		$j = json_decode($raw, true);
		return is_array($j) ? $j : [];
	}

	private function pref(string $k, string $d = ''): string {
		return $this->config->getUserValue($this->uid, Application::APP_ID, $k, $d);
	}

	private function setPref(string $k, string $v): void {
		$this->config->setUserValue($this->uid, Application::APP_ID, $k, $v);
	}

	// ---------------- Konto ----------------

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'GET', url: '/api/me')]
	public function me(): JSONResponse {
		$qb = $this->db->getQueryBuilder();
		$qb->select($qb->func()->count('*', 'n'))->from('st_games')->where($qb->expr()->eq('user_id', $qb->createNamedParameter($this->uid)));
		$n = (int)$qb->executeQuery()->fetchOne();
		$used = $this->aiUsed();
		return new JSONResponse([
			'user' => ['name' => $this->uid, 'lichess' => $this->pref('lichess') ?: null, 'chesscom' => $this->pref('chesscom') ?: null],
			'games' => $n,
			'claude' => ['enabled' => $this->aiEnabled(), 'provider' => 'nextcloud', 'limit' => $this->aiLimit(),
				'used' => $used, 'tokens_in' => 0, 'tokens_out' => 0],
			'engine' => $this->engine->status(),
			'nc' => true,
		]);
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'PUT', url: '/api/settings')]
	public function settings(): JSONResponse {
		$b = $this->body(10000) ?? [];
		foreach (['lichess', 'chesscom'] as $k) {
			// Wer nur einen Namen schickt, ändert den anderen nicht.
			if (!array_key_exists($k, $b)) {
				continue;
			}
			$v = trim((string)($b[$k] ?? ''));
			if ($v !== '' && !preg_match(self::NAME_RE, $v)) {
				return $this->err(400, "Ungültiger Benutzername für $k");
			}
			$this->setPref($k, $v);
		}
		return new JSONResponse(['ok' => true]);
	}

	/** Zeitpunkt des letzten Imports je Plattform (der Browser holt nur neuere Partien). */
	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'GET', url: '/api/imports')]
	public function imports(): JSONResponse {
		return new JSONResponse(['lichess' => (int)$this->pref('imp_lichess', '0'), 'chesscom' => (int)$this->pref('imp_chesscom', '0')]);
	}

	// ---------------- Partien ----------------

	private function myColor(?string $white, ?string $black): ?string {
		$names = array_filter(array_map('strtolower', [$this->pref('lichess'), $this->pref('chesscom'), $this->uid]));
		if ($white && in_array(strtolower($white), $names, true)) {
			return 'w';
		}
		if ($black && in_array(strtolower($black), $names, true)) {
			return 'b';
		}
		return null;
	}

	private function countGames(): int {
		$qb = $this->db->getQueryBuilder();
		$qb->select($qb->func()->count('*'))->from('st_games')->where($qb->expr()->eq('user_id', $qb->createNamedParameter($this->uid)));
		return (int)$qb->executeQuery()->fetchOne();
	}

	private function findGame(string $ext): ?int {
		$qb = $this->db->getQueryBuilder();
		$qb->select('id')->from('st_games')
			->where($qb->expr()->eq('user_id', $qb->createNamedParameter($this->uid)))
			->andWhere($qb->expr()->eq('ext_id', $qb->createNamedParameter($ext)));
		$v = $qb->executeQuery()->fetchOne();
		return $v === false ? null : (int)$v;
	}

	/** Speichert einen vom Browser geprüften Datensatz. @return array{0:?int,1:string} [id, 'new'|'dup'|'bad'|'full'] */
	private function cleanSummary($s): ?array {
		return Analyser::clean($s);
	}

	/** Partien zu zweit an einem Gerät zählen nicht zu Leistung, Reise und Schatten. Sehr alte Zeilen haben keine Quelle. */
	private function ohneDuo(IQueryBuilder $qb) {
		return $qb->expr()->orX($qb->expr()->isNull('source'), $qb->expr()->neq('source', $qb->createNamedParameter('duo')));
	}

	private function storeRecord(array $r): array {
		$s = fn ($k, $len) => isset($r[$k]) && $r[$k] !== '' && $r[$k] !== null ? mb_substr((string)$r[$k], 0, $len) : null;
		$pgn = (string)($r['pgn'] ?? '');
		$ext = $s('ext_id', 160);
		$src = in_array($r['source'] ?? '', self::SOURCES, true) ? $r['source'] : 'pgn';
		if ($pgn === '' || strlen($pgn) > 60000 || !$ext) {
			return [null, 'bad'];
		}
		$sum = $this->cleanSummary($r['summary'] ?? null);
		if (($id = $this->findGame($ext)) !== null) {
			if ($sum !== null) {
				$qb = $this->db->getQueryBuilder();
				$qb->update('st_games')->set('summary', $qb->createNamedParameter(json_encode($sum)))
					->where($qb->expr()->eq('id', $qb->createNamedParameter($id, IQueryBuilder::PARAM_INT)))
					->andWhere($qb->expr()->eq('user_id', $qb->createNamedParameter($this->uid)))
					->andWhere($qb->expr()->isNull('summary'));
				if ($qb->executeStatement() > 0) {
					return [$id, 'upd'];
				}
			}
			return [$id, 'dup'];
		}
		if ($this->countGames() >= self::MAX_GAMES) {
			return [null, 'full'];
		}
		$white = $s('white', 200);
		$black = $s('black', 200);
		$my = in_array($r['my_color'] ?? '', ['w', 'b'], true) ? $r['my_color'] : $this->myColor($white, $black);
		$uci = isset($r['uci']) && is_string($r['uci']) && strlen($r['uci']) <= 3000 && preg_match('/^([a-h][1-8][a-h][1-8][qrbn]?)( [a-h][1-8][a-h][1-8][qrbn]?)*$/', $r['uci']) ? $r['uci'] : null;
		$thumb = $s('thumb', 120);
		if ($thumb !== null && !preg_match('#^[1-8pnbrqkPNBRQK/]+( |$)#', $thumb)) {
			$thumb = null;
		}
		$qb = $this->db->getQueryBuilder();
		$qb->insert('st_games')->values([
			'user_id' => $qb->createNamedParameter($this->uid), 'source' => $qb->createNamedParameter($src),
			'ext_id' => $qb->createNamedParameter($ext), 'pgn' => $qb->createNamedParameter($pgn),
			'white' => $qb->createNamedParameter($white), 'black' => $qb->createNamedParameter($black),
			'white_elo' => $qb->createNamedParameter($s('white_elo', 32)), 'black_elo' => $qb->createNamedParameter($s('black_elo', 32)),
			'result' => $qb->createNamedParameter($s('result', 32)), 'time_control' => $qb->createNamedParameter($s('time_control', 32)),
			'opening' => $qb->createNamedParameter($s('opening', 200)),
			'played_at' => $qb->createNamedParameter((int)($r['played_at'] ?? time()), IQueryBuilder::PARAM_INT),
			'my_color' => $qb->createNamedParameter($my), 'thumb' => $qb->createNamedParameter($thumb),
			'summary' => $qb->createNamedParameter($sum === null ? null : json_encode($sum)),
			'uci' => $qb->createNamedParameter($uci),
			'created' => $qb->createNamedParameter(time(), IQueryBuilder::PARAM_INT),
		]);
		try {
			$qb->executeStatement();
		} catch (\OCP\DB\Exception $e) {
			if ($e->getReason() === \OCP\DB\Exception::REASON_UNIQUE_CONSTRAINT_VIOLATION) {
				return [$this->findGame($ext), 'dup'];
			}
			throw $e;
		}
		return [$qb->getLastInsertId(), 'new'];
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'GET', url: '/api/games')]
	public function listGames(int $offset = 0, int $limit = 30, string $source = ''): JSONResponse {
		$limit = max(1, min($limit, 100));
		$where = function (IQueryBuilder $qb) use ($source) {
			$qb->from('st_games')->where($qb->expr()->eq('user_id', $qb->createNamedParameter($this->uid)));
			if (in_array($source, self::SOURCES, true)) {
				$qb->andWhere($qb->expr()->eq('source', $qb->createNamedParameter($source)));
			}
		};
		$qb = $this->db->getQueryBuilder();
		$qb->select($qb->func()->count('*'));
		$where($qb);
		$total = (int)$qb->executeQuery()->fetchOne();
		$qb = $this->db->getQueryBuilder();
		$qb->select(...self::LIST_COLS);
		$where($qb);
		$qb->orderBy('played_at', 'DESC')->addOrderBy('id', 'DESC')->setMaxResults($limit)->setFirstResult(max(0, $offset));
		$rows = $qb->executeQuery()->fetchAll();
		foreach ($rows as &$g) {
			$g['id'] = (int)$g['id'];
			$g['played_at'] = $g['played_at'] === null ? null : (int)$g['played_at'];
			$g['summary'] = $g['summary'] ? json_decode($g['summary'], true) : null;
			$g['ready'] = false;
		}
		unset($g);
		// ready: Das Analysebrett kann die Fehler sofort zeigen. Die Auswertung selbst ist für die Liste zu groß.
		$qb = $this->db->getQueryBuilder();
		$qb->select('id')->from('st_games')->where($qb->expr()->in('id', $qb->createNamedParameter(array_column($rows, 'id'), IQueryBuilder::PARAM_INT_ARRAY)))
			->andWhere($qb->expr()->like('analysis', $qb->createNamedParameter('{"an":%')));
		$ready = $rows ? array_map('intval', array_column($qb->executeQuery()->fetchAll(), 'id')) : [];
		foreach ($rows as $i => $g) {
			$rows[$i]['ready'] = in_array($g['id'], $ready, true);
		}
		return new JSONResponse(['total' => $total, 'games' => $rows]);
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'POST', url: '/api/games')]
	public function addGame(): JSONResponse {
		$b = $this->body(100000);
		if (!$b || !is_array($b['record'] ?? null)) {
			return $this->err(400, 'Partie fehlt');
		}
		[$id, $st] = $this->storeRecord($b['record']);
		if ($st === 'full') {
			return $this->err(409, 'Speicher voll (' . self::MAX_GAMES . ' Partien). Bitte alte Partien löschen.');
		}
		if ($st === 'bad') {
			return $this->err(400, 'Das PGN enthält keine gültige Partie.');
		}
		if ($st === 'new') {
			$this->pgnSync->games($this->uid, [$id]);
		}
		return new JSONResponse(['id' => $id, 'new' => $st === 'new']);
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'POST', url: '/api/games/bulk')]
	public function addBulk(): JSONResponse {
		$b = $this->body(8_000_000);
		if ($b === null) {
			return $this->err(413, 'Datei zu groß');
		}
		$recs = is_array($b['records'] ?? null) ? array_slice($b['records'], 0, 1000) : [];
		$c = ['new' => 0, 'dup' => 0, 'upd' => 0, 'skipped' => (int)($b['skipped'] ?? 0)];
		$ids = [];
		$this->db->beginTransaction();
		try {
			foreach ($recs as $r) {
				[$id, $st] = is_array($r) ? $this->storeRecord($r) : [null, 'bad'];
				if ($st === 'new' && count($ids) < 12) {
					$ids[] = $id;
				}
				if ($st === 'full') {
					$this->db->commit();
					$this->pgnSync->games($this->uid, $ids);
					return new JSONResponse(['detail' => 'Speicher voll (' . self::MAX_GAMES . ' Partien).'] + $c, 409);
				}
				$c[$st === 'bad' ? 'skipped' : $st]++;
			}
			$this->db->commit();
		} catch (\Throwable $e) {
			$this->db->rollBack();
			throw $e;
		}
		$this->pgnSync->games($this->uid, $ids);
		$imp = $b['import'] ?? null;
		if (is_array($imp) && in_array($imp['source'] ?? '', ['lichess', 'chesscom'], true) && (int)($imp['last_ts'] ?? 0) > 0) {
			$this->setPref('imp_' . $imp['source'], (string)(int)$imp['last_ts']);
		}
		return new JSONResponse($c);
	}

	private function gameRow(int $id): ?array {
		$qb = $this->db->getQueryBuilder();
		$qb->select('*')->from('st_games')
			->where($qb->expr()->eq('id', $qb->createNamedParameter($id, IQueryBuilder::PARAM_INT)))
			->andWhere($qb->expr()->eq('user_id', $qb->createNamedParameter($this->uid)));
		$r = $qb->executeQuery()->fetch();
		return $r ?: null;
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'GET', url: '/api/games/{id}', requirements: ['id' => '\d+'])]
	public function getGame(int $id): JSONResponse {
		$r = $this->gameRow($id);
		if (!$r) {
			return $this->err(404, 'Partie nicht gefunden');
		}
		foreach (['analysis', 'comments', 'puzzles', 'summary'] as $k) {
			$r[$k] = $r[$k] ? json_decode($r[$k], true) : null;
		}
		foreach (['id', 'played_at', 'created'] as $k) {
			$r[$k] = $r[$k] === null ? null : (int)$r[$k];
		}
		unset($r['user_id']);
		return new JSONResponse($r);
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'PUT', url: '/api/games/{id}', requirements: ['id' => '\d+'])]
	public function saveGame(int $id): JSONResponse {
		$b = $this->body(2_000_000);
		if ($b === null) {
			return $this->err(413, 'Daten zu groß');
		}
		if (!$this->gameRow($id)) {
			return $this->err(404, 'Partie nicht gefunden');
		}
		$qb = $this->db->getQueryBuilder();
		$qb->update('st_games');
		$n = 0;
		foreach (['analysis', 'comments', 'puzzles', 'summary'] as $k) {
			if (array_key_exists($k, $b)) {
				$qb->set($k, $qb->createNamedParameter(json_encode($b[$k], JSON_UNESCAPED_UNICODE)));
				$n++;
			}
		}
		if (in_array($b['my_color'] ?? '', ['w', 'b'], true)) {
			$qb->set('my_color', $qb->createNamedParameter($b['my_color']));
			$n++;
		}
		if (is_string($b['thumb'] ?? null) && strlen($b['thumb']) < 120) {
			$qb->set('thumb', $qb->createNamedParameter($b['thumb']));
			$n++;
		}
		if ($n) {
			$qb->where($qb->expr()->eq('id', $qb->createNamedParameter($id, IQueryBuilder::PARAM_INT)))
				->andWhere($qb->expr()->eq('user_id', $qb->createNamedParameter($this->uid)));
			// Von selbst geprüft: Was schon ausgewertet ist, bleibt.
			if (($b['auto'] ?? null) === true) {
				$qb->andWhere($qb->expr()->isNull('analysis'));
			}
			$qb->executeStatement();
		}
		return new JSONResponse(['ok' => true]);
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'DELETE', url: '/api/games/{id}', requirements: ['id' => '\d+'])]
	public function deleteGame(int $id): JSONResponse {
		$qb = $this->db->getQueryBuilder();
		$qb->delete('st_games')
			->where($qb->expr()->eq('id', $qb->createNamedParameter($id, IQueryBuilder::PARAM_INT)))
			->andWhere($qb->expr()->eq('user_id', $qb->createNamedParameter($this->uid)));
		if ($qb->executeStatement() === 1) {
			foreach (['st_game_notes', 'st_game_shares'] as $table) {
				$clean = $this->db->getQueryBuilder();
				$clean->delete($table)
					->where($clean->expr()->eq('owner_uid', $clean->createNamedParameter($this->uid)))
					->andWhere($clean->expr()->eq('source_key', $clean->createNamedParameter('game-' . $id)));
				$clean->executeStatement();
			}
			// Auch beim Dozenten ist sie damit weg.
			$clean = $this->db->getQueryBuilder();
			$clean->delete('st_game_talks')->where($clean->expr()->eq('user_id', $clean->createNamedParameter($this->uid)))
				->andWhere($clean->expr()->eq('game_id', $clean->createNamedParameter($id, IQueryBuilder::PARAM_INT)))->executeStatement();
			$this->humanness->forget($this->uid, $id);
		}
		return new JSONResponse(['ok' => true]);
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'GET', url: '/api/export.pgn')]
	public function exportPgn(): DataDownloadResponse {
		$qb = $this->db->getQueryBuilder();
		$qb->select('pgn')->from('st_games')->where($qb->expr()->eq('user_id', $qb->createNamedParameter($this->uid)))->orderBy('played_at');
		$out = array_map(fn ($p) => trim($p), $qb->executeQuery()->fetchAll(\PDO::FETCH_COLUMN));
		return new DataDownloadResponse(implode("\n\n", $out) . "\n", 'meine-partien.pgn', 'application/x-chess-pgn');
	}

	// ---------------- Eigene Gegner (Charaktere) ----------------

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'GET', url: '/api/chars')]
	public function getChars(): JSONResponse {
		$j = json_decode($this->pref('chars', '{}'), true);
		return new JSONResponse(is_array($j) && $j ? $j : new \stdClass());
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'PUT', url: '/api/chars')]
	public function putChars(): JSONResponse {
		$b = $this->body(300_000);
		if ($b === null) {
			return $this->err(413, 'Zu viele Daten');
		}
		if (count($b) > 80) {
			return $this->err(400, 'Ungültige Daten');
		}
		$this->setPref('chars', json_encode($b ?: new \stdClass(), JSON_UNESCAPED_UNICODE));
		return new JSONResponse(['ok' => true]);
	}

	// ---------------- Gegner-Bots (über die Engine) ----------------

	private function bots(): array {
		$qb = $this->db->getQueryBuilder();
		$qb->select('id', 'site', 'name', 'status', 'progress', 'msg', 'job', 'profile', 'created', 'updated')->from('st_bots')
			->where($qb->expr()->eq('user_id', $qb->createNamedParameter($this->uid)))->orderBy('created', 'DESC');
		return $qb->executeQuery()->fetchAll();
	}

	private function botUpdate(int $id, array $vals): void {
		$qb = $this->db->getQueryBuilder();
		$qb->update('st_bots');
		$vals['updated'] = time();
		foreach ($vals as $k => $v) {
			$qb->set($k, $qb->createNamedParameter($v));
		}
		$qb->where($qb->expr()->eq('id', $qb->createNamedParameter($id, IQueryBuilder::PARAM_INT)));
		$qb->executeStatement();
	}

	/** Laufende Baus bei der Engine abfragen; fertige Ergebnisse hier speichern (die Engine löscht sie danach). */
	private function pollBots(array $rows): array {
		foreach ($rows as &$r) {
			if (!in_array($r['status'], ['queued', 'running'], true) || !$r['job']) {
				continue;
			}
			[$code, $j] = $this->engine->call('GET', '/engine/v1/build/' . rawurlencode($r['job']) . '?ack=1', null, 60);
			if ($code === 404) {
				$vals = ['status' => 'error', 'msg' => 'Das hat zu lange gedauert. Bitte baue den Gegner noch einmal.', 'job' => null];
			} elseif ($code !== 200) {
				continue;
			} elseif ($j['status'] === 'ready') {
				$vals = ['status' => 'ready', 'progress' => 100, 'msg' => 'fertig', 'job' => null,
					'profile' => json_encode($j['profile'] ?? null, JSON_UNESCAPED_UNICODE), 'book' => json_encode($j['book'] ?? new \stdClass())];
			} elseif ($j['status'] === 'error') {
				$vals = ['status' => 'error', 'msg' => mb_substr((string)($j['msg'] ?? 'Fehler'), 0, 250), 'job' => null];
			} else {
				$vals = ['status' => $j['status'], 'progress' => (int)($j['progress'] ?? 0), 'msg' => mb_substr((string)($j['msg'] ?? ''), 0, 250)];
			}
			$this->botUpdate((int)$r['id'], $vals);
			$r = array_merge($r, $vals);
		}
		return $rows;
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'GET', url: '/api/bots')]
	public function listBots(): JSONResponse {
		$rows = $this->pollBots($this->bots());
		$out = array_map(fn ($r) => ['id' => (int)$r['id'], 'site' => $r['site'], 'name' => $r['name'], 'status' => $r['status'],
			'progress' => (int)$r['progress'], 'msg' => $r['msg'], 'created' => (int)$r['created'], 'updated' => (int)$r['updated'],
			'profile' => $r['profile'] ? json_decode($r['profile'], true) : null], $rows);
		return new JSONResponse(['bots' => $out, 'engines' => $this->engine->status()]);
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'POST', url: '/api/bots')]
	public function createBot(): JSONResponse {
		$b = $this->body(5000) ?? [];
		$site = $b['site'] ?? '';
		$name = trim((string)($b['name'] ?? ''));
		if (!in_array($site, ['lichess', 'chesscom', 'wm'], true)) {
			return $this->err(400, 'Plattform fehlt');
		}
		if (!preg_match(self::NAME_RE, $name)) {
			return $this->err(400, 'Ungültiger Spielername');
		}
		if (!$this->engine->configured()) {
			return $this->err(503, 'Spieler nachbauen ist auf dieser Nextcloud nicht eingerichtet. Die eingebauten Gegner funktionieren trotzdem – frag sonst deine Administration (Einstellungen → Schachtrainer).');
		}
		$rows = $this->bots();
		$same = array_values(array_filter($rows, fn ($r) => $r['site'] === $site && strtolower($r['name']) === strtolower($name)));
		if ($same && in_array($same[0]['status'], ['queued', 'running'], true)) {
			return new JSONResponse(['id' => (int)$same[0]['id'], 'status' => $same[0]['status']]);
		}
		if (!$same && count($rows) >= 30) {
			return $this->err(409, 'Höchstens 30 Bots – bitte erst einen löschen.');
		}
		$job = ['site' => $site, 'name' => $name];
		if ($site === 'wm') {
			// Weltmeister: Die Partien liegen auf dieser Nextcloud, die Engine bekommt sie mitgeschickt.
			$job['games'] = $this->champions->forBot(strtolower($name));
			if ($job['games'] === null) {
				return $this->err(400, 'Dieser Weltmeister lässt sich nicht nachbauen.');
			}
			if (count($job['games']) < 10) {
				return $this->err(400, 'Von diesem Weltmeister sind zu wenig Partien geladen.');
			}
		}
		[$code, $j] = $this->engine->call('POST', '/engine/v1/build', $job);
		if ($code !== 200) {
			if ($code === 429) {
				return $this->err(429, 'Für heute sind genug Spieler nachgebaut – morgen geht es weiter.');
			}
			if (in_array($code, [401, 403], true) || ($j['detail'] ?? '') === 'Ungültige Antwort der Engine' || ($j['detail'] ?? '') === 'Engine nicht erreichbar') {
				return $this->err(502, 'Spieler nachbauen klappt gerade nicht. Die Administration findet unter Einstellungen → Schachtrainer einen Verbindungstest.');
			}
			return $this->err(502, (string)($j['detail'] ?? 'Das hat gerade nicht geklappt. Bitte versuche es noch einmal.'));
		}
		if ($same) {
			$id = (int)$same[0]['id'];
			$this->botUpdate($id, ['status' => 'queued', 'progress' => 0, 'msg' => 'Wartet …', 'job' => $j['job']]);
		} else {
			$qb = $this->db->getQueryBuilder();
			$qb->insert('st_bots')->values([
				'user_id' => $qb->createNamedParameter($this->uid), 'site' => $qb->createNamedParameter($site),
				'name' => $qb->createNamedParameter($name), 'status' => $qb->createNamedParameter('queued'),
				'progress' => $qb->createNamedParameter(0, IQueryBuilder::PARAM_INT), 'msg' => $qb->createNamedParameter('Wartet …'),
				'job' => $qb->createNamedParameter($j['job']), 'created' => $qb->createNamedParameter(time(), IQueryBuilder::PARAM_INT),
				'updated' => $qb->createNamedParameter(time(), IQueryBuilder::PARAM_INT),
			]);
			$qb->executeStatement();
			$id = $qb->getLastInsertId();
		}
		return new JSONResponse(['id' => $id, 'status' => 'queued']);
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'DELETE', url: '/api/bots/{id}', requirements: ['id' => '\d+'])]
	public function deleteBot(int $id): JSONResponse {
		$qb = $this->db->getQueryBuilder();
		$qb->delete('st_bots')
			->where($qb->expr()->eq('id', $qb->createNamedParameter($id, IQueryBuilder::PARAM_INT)))
			->andWhere($qb->expr()->eq('user_id', $qb->createNamedParameter($this->uid)));
		$qb->executeStatement();
		return new JSONResponse(['ok' => true]);
	}

	private function loadBot(int $id): ?array {
		$qb = $this->db->getQueryBuilder();
		$qb->select('profile', 'book')->from('st_bots')
			->where($qb->expr()->eq('id', $qb->createNamedParameter($id, IQueryBuilder::PARAM_INT)))
			->andWhere($qb->expr()->eq('user_id', $qb->createNamedParameter($this->uid)))
			->andWhere($qb->expr()->eq('status', $qb->createNamedParameter('ready')));
		$r = $qb->executeQuery()->fetch();
		if (!$r) {
			return null;
		}
		$book = json_decode($r['book'] ?: '{}', true) ?: [];
		if (!isset($book['me'])) {
			$book = ['me' => $book, 'opp' => new \stdClass()];
		}
		return ['profile' => json_decode($r['profile'], true), 'book' => $book];
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'GET', url: '/api/bots/{id}/prep', requirements: ['id' => '\d+'])]
	public function botPrep(int $id): JSONResponse {
		$b = $this->loadBot($id);
		return $b ? new JSONResponse($b) : $this->err(404, 'Bot nicht gefunden');
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'POST', url: '/api/play/move')]
	public function playMove(): JSONResponse {
		$b = $this->body(20000) ?? [];
		$moves = $b['moves'] ?? [];
		if (!is_array($moves) || count($moves) > 600) {
			return $this->err(400, 'Züge ungültig');
		}
		foreach ($moves as $m) {
			if (!is_string($m) || !preg_match('/^[a-h][1-8][a-h][1-8][qrbn]?$/', $m)) {
				return $this->err(400, 'Züge ungültig');
			}
		}
		$req = ['moves' => $moves];
		if (!empty($b['bot'])) {
			$bot = $this->loadBot((int)$b['bot']);
			if (!$bot) {
				return $this->err(404, 'Bot nicht gefunden');
			}
			$req += $bot;
		}
		if (isset($b['elo'])) {
			$req['elo'] = max(400, min(3000, (int)$b['elo']));
		}
		// Ohne Engine rechnet der Browser selbst (Stockfish im Browser) – die Oberfläche fällt automatisch zurück.
		[$code, $j] = $this->engine->call('POST', '/engine/v1/move', $req, 30);
		return $code === 200 ? new JSONResponse($j) : $this->err($code, $j['detail'] ?? 'Engine-Fehler');
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'GET', url: '/api/engines')]
	public function engines(): JSONResponse {
		return new JSONResponse($this->engine->status());
	}

	// ---------------- Taktik ----------------

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'GET', url: '/api/tactics/status')]
	public function tacStatus(): JSONResponse {
		$cnt = $this->puzzles->ensureLoaded();
		$qb = $this->db->getQueryBuilder();
		$qb->select('ok', 'help', 'outcome')->from('st_pres')->where($qb->expr()->eq('user_id', $qb->createNamedParameter($this->uid)));
		$res = $qb->executeQuery()->fetchAll();
		$ok = count(array_filter($res, fn ($r) => $r['ok'] && !$r['help']));
		// Ältere Clients fassten Hilfe und Fehlversuche zusammen.
		$outcomes = array_fill_keys(['clean', 'retry', 'clue', 'piece', 'shown', 'legacy'], 0);
		foreach ($res as $r) {
			$key = $r['outcome'] ?? (!$r['ok'] ? 'shown' : ($r['help'] ? 'legacy' : 'clean'));
			$outcomes[$key]++;
		}
		$help = $outcomes['clue'] + $outcomes['piece'];
		[$rating] = $this->tacRating();
		return new JSONResponse(['count' => $cnt, 'job' => ['running' => false, 'progress' => 100, 'msg' => '', 'error' => null],
			'themes' => Puzzles::THEMES, 'levels' => array_keys(Puzzles::LEVELS),
			'me' => ['rating' => (int)round($rating), 'n' => count($res), 'ok' => $ok, 'help' => $help, 'outcomes' => $outcomes]]);
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'POST', url: '/api/tactics/load')]
	public function tacLoad(): JSONResponse {
		$this->puzzles->ensureLoaded();
		return new JSONResponse(['ok' => true]);
	}

	/** Gelöste Aufgaben ohne Hilfe in Folge (neueste zuerst) und ob die letzte daneben ging. */
	private function tacStreak(): array {
		$qb = $this->db->getQueryBuilder();
		$qb->select('ok', 'help')->from('st_pres')->where($qb->expr()->eq('user_id', $qb->createNamedParameter($this->uid)))
			->orderBy('ts', 'DESC')->setMaxResults(12);
		$rows = $qb->executeQuery()->fetchAll();
		$n = 0;
		foreach ($rows as $r) {
			if ((int)$r['ok'] === 1 && (int)$r['help'] === 0) {
				$n++;
			} else {
				break;
			}
		}
		$last = $rows[0] ?? null;
		return [$n, $last !== null && !((int)$last['ok'] === 1 && (int)$last['help'] === 0)];
	}

	private function tacRating(): array {
		return [(float)$this->pref('tac_rating', '1200'), (int)$this->pref('tac_n', '0')];
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'GET', url: '/api/tactics/next')]
	public function tacNext(string $theme = '', string $level = 'auto', int $moves = 0): JSONResponse {
		if ($theme !== '' && !isset(Puzzles::THEMES[$theme]) && !Puzzles::structure($theme)) {
			return $this->err(400, 'Unbekanntes Thema');
		}
		if ($moves !== 0 && !in_array($moves, Puzzles::LENGTHS, true)) {
			return $this->err(400, 'Unbekannte Zugzahl');
		}
		[$rating] = $this->tacRating();
		$target = (int)$rating;
		if (isset(Puzzles::LEVELS[$level])) {
			[$lo, $hi] = Puzzles::LEVELS[$level];
		} else {
			// Passend: Serie ohne Hilfe macht die nächste Aufgabe schwerer, ein Fehler etwas leichter
			[$streak, $lastFail] = $this->tacStreak();
			$target = (int)$rating + ($lastFail ? -60 : min(300, 30 + $streak * 40));
			[$lo, $hi] = [$target - 100, $target + 150];
		}
		$p = $moves ? $this->puzzles->pickLength($this->uid, $moves, $target) : $this->puzzles->pick($this->uid, $theme, $lo, $hi);
		if (!$p && !$moves && !isset(Puzzles::LEVELS[$level])) {
			$p = $this->puzzles->pick($this->uid, $theme, $lo - 400, $hi + 400);
		}
		if (!$p) {
			return $this->err(404, 'Keine passende Aufgabe mehr – anderes Thema oder andere Stufe wählen.');
		}
		$p['rating'] = (int)$p['rating'];
		$p['themes_de'] = array_values(array_filter(array_map(fn ($t) => Puzzles::THEMES[$t] ?? null, explode(' ', (string)$p['themes']))));
		return new JSONResponse($p);
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'POST', url: '/api/tactics/result')]
	public function tacResult(): JSONResponse {
		$b = $this->body(2000) ?? [];
		$pid = mb_substr((string)($b['id'] ?? ''), 0, 12);
		$ok = !empty($b['ok']);
		$helped = !empty($b['help']);
		// help bleibt das bisherige Wertungsmerkmal (kein fehlerfreier Erstversuch).
		$outcome = $b['outcome'] ?? null;
		if (!$ok) {
			$outcome = 'shown';
		} elseif (!$helped) {
			$outcome = 'clean';
		} elseif (!in_array($outcome, ['retry', 'clue', 'piece'], true)) {
			$outcome = null;
		}
		$pr = $this->puzzles->rating($pid);
		if ($pr === null) {
			return $this->err(404, 'Aufgabe unbekannt');
		}
		[$rating, $n] = $this->tacRating();
		$qb = $this->db->getQueryBuilder();
		$qb->insert('st_pres')->values([
			'outcome' => $qb->createNamedParameter($outcome),
			'user_id' => $qb->createNamedParameter($this->uid), 'pid' => $qb->createNamedParameter($pid),
			'ok' => $qb->createNamedParameter((int)$ok, IQueryBuilder::PARAM_INT), 'help' => $qb->createNamedParameter((int)$helped, IQueryBuilder::PARAM_INT),
			'ts' => $qb->createNamedParameter(time(), IQueryBuilder::PARAM_INT),
		]);
		try {
			$qb->executeStatement();
		} catch (\OCP\DB\Exception $e) {
			return new JSONResponse(['rating' => (int)round($rating), 'delta' => 0]); // schon gewertet
		}
		$score = Puzzles::score($ok, $helped, $outcome, !empty($b['miss']));
		$exp = 1 / (1 + 10 ** (($pr - $rating) / 400));
		$new = max(400.0, $rating + ($n < 30 ? 40 : 20) * ($score - $exp));
		$this->setPref('tac_rating', (string)$new);
		$this->setPref('tac_n', (string)($n + 1));
		// Verlauf: letzter Wert je Tag, höchstens 180 Tage
		$hist = json_decode($this->pref('tac_hist', '{}'), true);
		$hist = is_array($hist) ? $hist : [];
		$hist[date('Y-m-d')] = (int)round($new);
		ksort($hist);
		$this->setPref('tac_hist', json_encode(array_slice($hist, -180, null, true)));
		return new JSONResponse(['rating' => (int)round($new), 'delta' => (int)round($new - $rating)]);
	}

	// ---------------- Spielen: „Dein Schatten“ aus den eigenen Partien ----------------

	/**
	 * Rohdaten für den Schatten-Gegner: Eröffnungszüge (erste 30 Halbzüge), Ergebnis und Fehlerprofil
	 * der letzten 300 eigenen Partien. Stellungen berechnet der Browser.
	 */
	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'GET', url: '/api/shadow')]
	public function shadow(): JSONResponse {
		$qb = $this->db->getQueryBuilder();
		$qb->select('uci', 'my_color', 'result', 'summary')->from('st_games')
			->where($qb->expr()->eq('user_id', $qb->createNamedParameter($this->uid)))
			->andWhere($qb->expr()->isNotNull('my_color'))->andWhere($qb->expr()->isNotNull('uci'))
			->andWhere($this->ohneDuo($qb))
			->orderBy('played_at', 'DESC')->addOrderBy('id', 'DESC')->setMaxResults(300);
		$out = [];
		foreach ($qb->executeQuery()->fetchAll() as $r) {
			$u = preg_split('/\s+/', trim((string)$r['uci'])) ?: [];
			if (count($u) < 6) {
				continue;
			}
			$sum = $r['summary'] ? json_decode((string)$r['summary'], true) : null;
			$g = ['c' => $r['my_color'] === 'b' ? 'b' : 'w', 'u' => implode(' ', array_slice($u, 0, 30)), 'r' => (string)$r['result']];
			if (is_array($sum) && !isset($sum['err'])) {
				$g['ph'] = $sum['ph'] ?? null;
				$g['mot'] = $sum['mot'] ?? null;
				$g['ex'] = array_values(array_map(fn ($e) => ['fen' => $e['fen'] ?? '', 'pre' => $e['pre'] ?? '', 't' => $e['t'] ?? ''], array_filter((array)($sum['ex'] ?? []), 'is_array')));
			}
			$out[] = $g;
		}
		return new JSONResponse(['games' => $out]);
	}

	// ---------------- Trainer: Leistungsprofil ----------------

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'GET', url: '/api/insights')]
	public function insights(): JSONResponse {
		$qb = $this->db->getQueryBuilder();
		$qb->select('id', 'source', 'white', 'black', 'result', 'my_color', 'played_at', 'opening', 'summary', 'time_control')->from('st_games')
			->where($qb->expr()->eq('user_id', $qb->createNamedParameter($this->uid)))
			->andWhere($this->ohneDuo($qb))
			->orderBy('played_at', 'DESC')->addOrderBy('id', 'DESC')->setMaxResults(300);
		$games = $qb->executeQuery()->fetchAll();
		foreach ($games as &$g) {
			$g['id'] = (int)$g['id'];
			$g['played_at'] = $g['played_at'] === null ? null : (int)$g['played_at'];
			$g['summary'] = $g['summary'] ? json_decode($g['summary'], true) : null;
			if (is_array($g['summary'])) {
				unset($g['summary']['ex']);
			}
			if (is_array($g['summary']) && isset($g['summary']['err'])) {
				$g['summary'] = null;
				$g['bad'] = true;
			}
		}
		unset($g);
		$cnt = function (callable $f): int {
			$qb = $this->db->getQueryBuilder();
			$qb->select($qb->func()->count('*'))->from('st_games')->where($qb->expr()->eq('user_id', $qb->createNamedParameter($this->uid)));
			$f($qb);
			return (int)$qb->executeQuery()->fetchOne();
		};
		$srv = [
			'backend' => $this->analyser->backend(),
			'sf' => in_array($this->analyser->backend(), ['local', 'engine'], true),
			'alive' => $this->analyser->alive(),
			'open' => $cnt(fn ($q) => $q->andWhere($q->expr()->isNull('summary'))->andWhere($q->expr()->isNotNull('my_color'))),
			'needUci' => $cnt(fn ($q) => $q->andWhere($q->expr()->isNull('summary'))->andWhere($q->expr()->isNotNull('my_color'))->andWhere($q->expr()->isNull('uci'))),
			'noColor' => $cnt(fn ($q) => $q->andWhere($q->expr()->isNull('my_color'))),
			'cron' => $this->appConfig->getValueString('core', 'backgroundjobs_mode', 'ajax'),
		];
		$qb = $this->db->getQueryBuilder();
		$qb->select('p.ok', 'p.help', 'p.ts', 'z.themes', 'z.moves')->from('st_pres', 'p')
			->leftJoin('p', 'st_puzzles', 'z', $qb->expr()->eq('p.pid', 'z.id'))
			->where($qb->expr()->eq('p.user_id', $qb->createNamedParameter($this->uid)));
		$rows = $qb->executeQuery()->fetchAll();
		$themes = [];
		$recent = ['n' => 0, 'ok' => 0];
		$older = ['n' => 0, 'ok' => 0];
		// Ohne Hilfe gelöst, je Zugzahl: Stand auf den Karten unter „Trainieren → Taktik“
		$lengths = array_fill_keys(Puzzles::LENGTHS, 0);
		$cut = time() - 14 * 86400;
		foreach ($rows as $r) {
			$solved = (int)$r['ok'] && !(int)$r['help'] ? 1 : 0;
			if ((int)($r['ts'] ?? 0) >= $cut) {
				$recent['n']++;
				$recent['ok'] += $solved;
			} else {
				$older['n']++;
				$older['ok'] += $solved;
			}
			$length = Puzzles::length((string)($r['moves'] ?? ''));
			if (isset($lengths[$length])) {
				$lengths[$length] += $solved;
			}
			foreach (explode(' ', (string)($r['themes'] ?? '')) as $t) {
				if (!isset(Puzzles::THEMES[$t])) {
					continue;
				}
				$themes[$t] ??= ['name' => Puzzles::THEMES[$t], 'n' => 0, 'ok' => 0];
				$themes[$t]['n']++;
				$themes[$t]['ok'] += $solved;
			}
		}
		[$rating] = $this->tacRating();
		$hist = json_decode($this->pref('tac_hist', '{}'), true);
		return new JSONResponse(['srv' => $srv, 'ix' => array_diff_key($this->analyser->indexed($this->uid, 0), ['open' => 0]), 'games' => $games, 'tac' => ['rating' => (int)round($rating), 'n' => count($rows), 'themes' => $themes, 'lengths' => (object)$lengths, 'recent' => $recent, 'older' => $older, 'hist' => is_array($hist) ? $hist : []]]);
	}

	/** Partien, denen noch die Zugfolge für die Server-Auswertung fehlt (der Browser rechnet sie aus dem PGN). */
	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'GET', url: '/api/games/pending')]
	public function pendingGames(int $limit = 100): JSONResponse {
		$qb = $this->db->getQueryBuilder();
		$qb->select('id', 'pgn')->from('st_games')
			->where($qb->expr()->eq('user_id', $qb->createNamedParameter($this->uid)))
			->andWhere($qb->expr()->isNull('summary'))->andWhere($qb->expr()->isNotNull('my_color'))->andWhere($qb->expr()->isNull('uci'))
			->setMaxResults(max(1, min(200, $limit)));
		$rows = $qb->executeQuery()->fetchAll();
		return new JSONResponse(array_map(fn ($r) => ['id' => (int)$r['id'], 'pgn' => $r['pgn']], $rows));
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'POST', url: '/api/games/uci')]
	public function saveUci(): JSONResponse {
		$b = $this->body(3_000_000) ?? [];
		$n = 0;
		foreach (array_slice(is_array($b['items'] ?? null) ? $b['items'] : [], 0, 200) as $it) {
			$id = (int)($it['id'] ?? 0);
			$u = (string)($it['uci'] ?? '');
			if ($id <= 0 || strlen($u) > 3000 || !preg_match('/^([a-h][1-8][a-h][1-8][qrbn]?)( [a-h][1-8][a-h][1-8][qrbn]?)*$/', $u)) {
				continue;
			}
			$qb = $this->db->getQueryBuilder();
			$qb->update('st_games')->set('uci', $qb->createNamedParameter($u))
				->where($qb->expr()->eq('id', $qb->createNamedParameter($id, IQueryBuilder::PARAM_INT)))
				->andWhere($qb->expr()->eq('user_id', $qb->createNamedParameter($this->uid)));
			$n += $qb->executeStatement();
		}
		return new JSONResponse(['saved' => $n]);
	}

	/** Was noch zu prüfen ist. Prüft der Server von selbst (alive), hat der Browser nichts zu tun. */
	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'GET', url: '/api/analyse/waiting')]
	public function analyseWaiting(): JSONResponse {
		return new JSONResponse(['alive' => $this->analyser->alive(), 'games' => $this->analyser->waiting($this->uid), 'why' => $this->analyser->withoutWhy($this->uid)]);
	}

	/** Wie viele der eigenen Partien im Index stehen und welche noch fehlen („Weiter indexieren“). */
	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'GET', url: '/api/analyse/index')]
	public function analyseIndex(): JSONResponse {
		return new JSONResponse($this->analyser->indexed($this->uid));
	}

	/** Eine Partie sofort auswerten (solange die Seite offen ist – zusätzlich zur Hintergrundaufgabe). */
	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'POST', url: '/api/analyse/step')]
	public function analyseStep(): JSONResponse {
		$r = $this->analyser->step($this->uid, 1, 50);
		if ($r['error'] === 'nosf' || $r['error'] === 'off') {
			return $this->err(503, $r['error'] === 'off' ? 'Die Auswertung im Hintergrund ist abgeschaltet.' : 'Die Auswertung im Hintergrund ist noch nicht eingerichtet.');
		}
		if ($r['error'] === 'engine' && !$r['done']) {
			return $this->err(502, 'Das hat gerade nicht geklappt. Bitte versuche es noch einmal.');
		}
		return new JSONResponse($r);
	}

	/** Eigene Fehler aus den Partien, nach Fehlerart – für „Deine Fehler üben“. */
	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'GET', url: '/api/mistakes')]
	public function mistakes(string $type = '', int $limit = 40): JSONResponse {
		if (!in_array($type, ['hang', 'mated', 'mate', 'other'], true)) {
			return $this->err(400, 'Unbekannte Fehlerart');
		}
		$qb = $this->db->getQueryBuilder();
		$qb->select('id', 'played_at', 'white', 'black', 'my_color', 'summary')->from('st_games')
			->where($qb->expr()->eq('user_id', $qb->createNamedParameter($this->uid)))
			->andWhere($qb->expr()->like('summary', $qb->createNamedParameter('%"ex":%')))
			->orderBy('played_at', 'DESC')->setMaxResults(200);
		$out = [];
		foreach ($qb->executeQuery()->fetchAll() as $g) {
			$s = json_decode((string)$g['summary'], true);
			foreach (($s['ex'] ?? []) as $e) {
				if (($e['t'] ?? '') !== $type || empty($e['fen']) || empty($e['best'])) {
					continue;
				}
				$why = array_values(array_filter($s['why']['e'] ?? [], fn ($w) => ($w['p'] ?? null) === ($e['ply'] ?? -1)))[0] ?? null;
				$out[] = $e + ($why ? ['why' => $why] : []) + ['game' => (int)$g['id'], 'at' => $g['played_at'] === null ? null : (int)$g['played_at'],
					'opp' => $g['my_color'] === 'w' ? $g['black'] : $g['white']];
				if (count($out) >= max(1, min(100, $limit))) {
					break 2;
				}
			}
		}
		return new JSONResponse($out);
	}

	/** Ein Fehler wurde vor dem Üben nachgeprüft: Lösung und Zugfolge merken oder den Eintrag streichen. */
	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'POST', url: '/api/mistakes/check')]
	public function checkMistake(): JSONResponse {
		$b = $this->body(5_000) ?? [];
		$id = (int)($b['game'] ?? 0);
		if (!$this->gameRow($id)) {
			return $this->err(404, 'Partie nicht gefunden');
		}
		$this->analyser->saveCheck($id, [(int)($b['ply'] ?? -1) => ($b['keep'] ?? null) === false ? false : ['best' => $b['best'] ?? null, 'line' => $b['line'] ?? null]]);
		return new JSONResponse(['ok' => true]);
	}

	/** Verbesserte Übersetzungen dieser Nextcloud (von der Verwaltung gepflegt). */
	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'GET', url: '/api/l10n')]
	public function l10n(): JSONResponse {
		$o = json_decode($this->appConfig->getValueString(Application::APP_ID, 'l10n_overrides', '{}'), true);
		return new JSONResponse(is_array($o) && $o ? $o : new \stdClass());
	}

	// ---------------- KI-Trainer über die KI der Nextcloud ----------------

	/** Heutiger Verbrauch, direkt aus der Datenbank (Wert „JJJJ-MM-TT:n"). */
	private function aiQuotaRaw(): ?string {
		$qb = $this->db->getQueryBuilder();
		$r = $qb->select('configvalue')->from('preferences')
			->where($qb->expr()->eq('userid', $qb->createNamedParameter($this->uid)))
			->andWhere($qb->expr()->eq('appid', $qb->createNamedParameter(Application::APP_ID)))
			->andWhere($qb->expr()->eq('configkey', $qb->createNamedParameter('ai_quota')))
			->executeQuery();
		$v = $r->fetchOne();
		$r->closeCursor();
		return $v === false ? null : (string)$v;
	}

	private function aiUsed(): int {
		$v = (string)$this->aiQuotaRaw();
		$day = date('Y-m-d');
		return str_starts_with($v, $day . ':') ? (int)substr($v, 11) : 0;
	}

	/**
	 * Zieht eine KI-Anfrage vom Tageskontingent ab – atomar: Der Zähler wird nur
	 * geändert, wenn er seit dem Lesen gleich geblieben ist (compare-and-swap).
	 * Parallele Anfragen können das Limit so nicht überschreiten.
	 */
	private function aiTake(): bool {
		$day = date('Y-m-d');
		$limit = $this->aiLimit();
		for ($try = 0; $try < 8; $try++) {
			$old = $this->aiQuotaRaw();
			if ($old === null) {
				$this->setPref('ai_quota', '');
				continue;
			}
			$used = str_starts_with($old, $day . ':') ? (int)substr($old, 11) : 0;
			if ($used >= $limit) {
				return false;
			}
			$qb = $this->db->getQueryBuilder();
			$n = $qb->update('preferences')
				->set('configvalue', $qb->createNamedParameter($day . ':' . ($used + 1)))
				->where($qb->expr()->eq('userid', $qb->createNamedParameter($this->uid)))
				->andWhere($qb->expr()->eq('appid', $qb->createNamedParameter(Application::APP_ID)))
				->andWhere($qb->expr()->eq('configkey', $qb->createNamedParameter('ai_quota')))
				->andWhere($qb->expr()->eq('configvalue', $qb->createNamedParameter($old)))
				->executeStatement();
			if ($n === 1) {
				return true;
			}
			usleep(random_int(2000, 20000));
		}
		return false;
	}

	private function aiLimit(): int {
		return $this->appConfig->getValueInt(Application::APP_ID, 'ai_daily_limit', 100);
	}

	private function aiEnabled(): bool {
		if ($this->appConfig->getValueString(Application::APP_ID, 'ai', 'on') !== 'on') {
			return false;
		}
		try {
			return isset($this->tasks->getAvailableTaskTypes(false, $this->uid)['core:text2text']);
		} catch (\Throwable $e) {
			return false;
		}
	}

	/** Sprachen der App, wie AILN in src/app/01-sprachen.js. */
	private const AI_LANGS = ['en' => 'Englisch', 'es' => 'Spanisch', 'fr' => 'Französisch', 'pt' => 'Portugiesisch (Brasilien)', 'zh' => 'Chinesisch', 'ru' => 'Russisch',
		'nl' => 'Niederländisch', 'it' => 'Italienisch', 'pl' => 'Polnisch', 'ja' => 'Japanisch'];

	private function flatten(array $msgs, string $system): string {
		$parts = $system !== '' ? [$system] : [];
		foreach ($msgs as $m) {
			$c = $m['content'] ?? '';
			if (is_array($c)) {
				$txt = [];
				foreach ($c as $bl) {
					if (($bl['type'] ?? '') === 'text') {
						$txt[] = (string)($bl['text'] ?? '');
					} elseif (($bl['type'] ?? '') === 'tool_result') {
						$v = $bl['content'] ?? '';
						$txt[] = 'Engine-Ergebnis: ' . mb_substr(is_string($v) ? $v : json_encode($v, JSON_UNESCAPED_UNICODE), 0, 1500);
					}
				}
				$c = implode("\n", $txt);
			}
			$parts[] = (($m['role'] ?? '') === 'user' ? 'Schüler: ' : 'Trainer: ') . mb_substr((string)$c, 0, 6000);
		}
		$parts[] = 'Trainer:';
		return implode("\n\n", $parts);
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'POST', url: '/api/claude')]
	public function ai(): JSONResponse {
		$b = $this->body(400_000);
		$msgs = $b['messages'] ?? null;
		if (!is_array($msgs) || count($msgs) < 1 || count($msgs) > 30) {
			return new JSONResponse(['code' => 'bad_request', 'message' => 'messages fehlt'], 400);
		}
		if (!$this->aiEnabled()) {
			return new JSONResponse(['code' => 'unavailable', 'message' => 'In dieser Nextcloud ist keine KI eingerichtet (oder der KI-Trainer ist in den Einstellungen ausgeschaltet).'], 503);
		}
		if (!$this->aiTake()) {
			return new JSONResponse(['code' => 'rate_limited', 'message' => 'Tageslimit für den KI-Trainer erreicht.'], 429);
		}
		$lang = is_string($b['lang'] ?? null) ? $b['lang'] : 'de';
		$prompt = 'Antworte auf ' . (self::AI_LANGS[$lang] ?? 'Deutsch') . ", kurz und ohne Züge zu erfinden. Nenne nur Züge, die im Kontext stehen.\n\n"
			. mb_substr($this->flatten($msgs, is_string($b['system'] ?? null) ? $b['system'] : ''), -12000)
			. "\n/no_think"; // Qwen3: ohne langes Nachdenken antworten (andere Modelle ignorieren das)
		try {
			$task = $this->tasks->runTask(new Task('core:text2text', ['input' => $prompt], Application::APP_ID, $this->uid, 'schachtrainer'));
			$out = (string)($task->getOutput()['output'] ?? '');
			$raw = $out;
			$out = trim(preg_replace('#<think>.*?(</think>|$)#s', '', $out) ?? $out); // Denk-Modelle (z. B. Qwen3) liefern ihr Nachdenken mit
			if ($out === '' && str_contains($raw, '<think>')) {
				return new JSONResponse(['code' => 'unavailable', 'message' => 'Die KI hat nur nachgedacht und keine Antwort geschrieben.'], 502);
			}
			if ($task->getStatus() === Task::STATUS_SUCCESSFUL && $out !== '') {
				return new JSONResponse(['content' => [['type' => 'text', 'text' => $out]], 'stop_reason' => 'end_turn', 'usage' => new \stdClass(), 'model' => 'nextcloud']);
			}
		} catch (\Throwable $e) {
			$this->logger->warning('Schachtrainer: KI-Anfrage fehlgeschlagen: ' . $e->getMessage(), ['app' => Application::APP_ID]);
			$m = $e->getMessage() . ' ' . ($e->getPrevious()?->getMessage() ?? '');
			$why = match (true) {
				str_contains($m, '402') || str_contains($m, 'billing') || str_contains($m, 'subscription') => 'Der KI-Anbieter verlangt ein Abo bzw. einen aktivierten Tarif.',
				str_contains($m, '401') || str_contains($m, '403') => 'Der KI-Anbieter lehnt den API-Schlüssel ab.',
				str_contains($m, '429') => 'Der KI-Anbieter meldet zu viele Anfragen – bitte kurz warten.',
				str_contains($m, 'timed out') || str_contains($m, 'timeout') || str_contains($m, 'Connection refused') || str_contains($m, 'cURL error') => 'Der KI-Dienst ist nicht erreichbar oder zu langsam (läuft der Rechner?).',
				default => 'Die KI der Nextcloud hat nicht geantwortet.',
			};
			return new JSONResponse(['code' => 'unavailable', 'message' => $why], 502);
		}
		return new JSONResponse(['code' => 'unavailable', 'message' => 'Die KI der Nextcloud hat nicht geantwortet.'], 502);
	}
}
