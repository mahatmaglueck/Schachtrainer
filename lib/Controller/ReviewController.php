<?php
declare(strict_types=1);

namespace OCA\Schachtrainer\Controller;

use OCA\Schachtrainer\AppInfo\Application;
use OCA\Schachtrainer\Service\Matches;
use OCA\Schachtrainer\Service\MatchRules;
use OCP\AppFramework\Controller;
use OCP\AppFramework\Http\Attribute\FrontpageRoute;
use OCP\AppFramework\Http\Attribute\NoAdminRequired;
use OCP\AppFramework\Http\JSONResponse;
use OCP\DB\QueryBuilder\IQueryBuilder;
use OCP\IConfig;
use OCP\IDBConnection;
use OCP\IGroupManager;
use OCP\IRequest;
use OCP\IURLGenerator;
use OCP\IUserManager;
use OCP\IUserSession;

/** Private Notizen und einzeln widerrufbare Leserechte an abgeschlossenen Partien. */
class ReviewController extends Controller {
	private string $uid;

	public function __construct(IRequest $request, IUserSession $session, private IDBConnection $db,
		private Matches $matches, private IUserManager $users, private IGroupManager $groups,
		private IConfig $config, private IURLGenerator $urls) {
		parent::__construct(Application::APP_ID, $request);
		$this->uid = $session->getUser()?->getUID() ?? '';
	}

	private function reply(array $data = [], int $status = 200): JSONResponse {
		$r = new JSONResponse($data, $status);
		$r->addHeader('Cache-Control', 'private, no-store');
		return $r;
	}

	private function allowed(string $owner, string $recipient): bool {
		$a = $this->users->get($owner);
		$b = $this->users->get($recipient);
		if (!$a || !$b || !$a->isEnabled() || !$b->isEnabled() || $a->getUID() === $b->getUID()
			|| $a->getUID() !== $owner || $b->getUID() !== $recipient) {
			return false;
		}
		return $this->config->getAppValue('core', 'shareapi_only_share_with_group_members', 'no') !== 'yes'
			|| (bool)array_intersect($this->groups->getUserGroupIds($a), $this->groups->getUserGroupIds($b));
	}

	/** Nur Zugfolge und Startstellung, keine PGN-Metadaten, Kommentare oder Bewertungen übertragen. */
	private function source(string $key, string $owner, bool $journal = false): ?array {
		if ($owner === '' || !preg_match('/^(game|match)-([1-9]\d{0,17})$/D', $key, $parts)) {
			return null;
		}
		$id = (int)$parts[2];
		$fen = '';
		if ($parts[1] === 'match') {
			$m = $this->matches->get($id);
			if (!$m || !$this->matches->isPlayer($m, $owner) || ($m['status'] !== 'done' && !($journal && $m['status'] === 'active'))) {
				return null;
			}
			$fen = MatchRules::startFen($m);
			$side = $m['white'] === $owner ? 'w' : 'b';
			$opponent = $this->matches->name($side === 'w' ? $m['black'] : $m['white']);
		} else {
			$q = $this->db->getQueryBuilder();
			$q->select('user_id', 'result', 'uci', 'pgn', 'my_color', 'white', 'black')->from('st_games')
				->where($q->expr()->eq('id', $q->createNamedParameter($id, IQueryBuilder::PARAM_INT)))
				->andWhere($q->expr()->eq('user_id', $q->createNamedParameter($owner)));
			$m = $q->executeQuery()->fetch();
			if (!$m || $m['user_id'] !== $owner) {
				return null;
			}
			if (preg_match('/^\[FEN\s+"([^"]+)"\]/mi', $m['pgn'], $tag)) {
				$fen = trim($tag[1]);
				if (!preg_match('/^[prnbqkPRNBQK1-8\/]+ [wb] [-KQkqA-Ha-h]+ (?:-|[a-h][36]) \d+ \d+$/D', $fen)) {
					return null;
				}
			}
			$side = $m['my_color'];
			$opponent = $side === 'w' ? $m['black'] : ($side === 'b' ? $m['white'] : '');
		}
		$uci = trim((string)$m['uci']);
		$privateMatch = $journal && $parts[1] === 'match';
		if ((!$privateMatch && !in_array($m['result'], ['1-0','0-1','1/2-1/2'], true))
			|| (!($privateMatch && $uci === '') && !preg_match('/^[a-h][1-8][a-h][1-8][qrbn]?(?: [a-h][1-8][a-h][1-8][qrbn]?)*$/D', $uci))) {
			return null;
		}
		return ['moves' => $uci === '' ? [] : explode(' ', $uci), 'fen' => $fen, 'side' => $side, 'opponent' => $opponent,
			'revision' => hash('sha256', $fen . '|' . $uci)];
	}

	private function change(string $table, array $data, ?array $where = null): void {
		$q = $this->db->getQueryBuilder();
		if ($where === null) {
			$q->insert($table);
		} elseif ($data) {
			$q->update($table);
		} else {
			$q->delete($table);
		}
		$values = [];
		foreach ($data as $field => $value) {
			$param = $q->createNamedParameter($value, is_int($value) ? IQueryBuilder::PARAM_INT : IQueryBuilder::PARAM_STR);
			if ($where === null) {
				$values[$field] = $param;
			} else {
				$q->set($field, $param);
			}
		}
		if ($where === null) {
			$q->values($values);
		}
		foreach ($where ?? [] as $field => $value) {
			$q->andWhere($q->expr()->eq($field, $q->createNamedParameter($value)));
		}
		$q->executeStatement();
	}

	private function mine(string $table, string $key): IQueryBuilder {
		$q = $this->db->getQueryBuilder();
		return $q->select('*')->from($table)
			->where($q->expr()->eq('owner_uid', $q->createNamedParameter($this->uid)))
			->andWhere($q->expr()->eq('source_key', $q->createNamedParameter($key)));
	}

	private function link(string $ref, int $ply): string {
		return $this->urls->linkToRouteAbsolute('schachtrainer.page.index', ['review' => $ref, 'ply' => $ply]);
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'GET', url: '/api/review/{key}')]
	public function read(string $key): JSONResponse {
		return $this->loadNotes($key, false);
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'GET', url: '/api/journal/{key}')]
	public function journal(string $key): JSONResponse {
		return $this->loadNotes($key, true);
	}

	private function loadNotes(string $key, bool $journal): JSONResponse {
		$s = $this->source($key, $this->uid, $journal);
		if (!$s) {
			return $this->reply([], 404);
		}
		$s['notes'] = [];
		$s['shares'] = [];
		foreach (['st_game_notes', 'st_game_shares'] as $table) {
			$rows = $this->mine($table, $key)->executeQuery()->fetchAll();
			foreach ($rows as $row) {
				if ($row['owner_uid'] !== $this->uid || ($row['revision'] !== $s['revision']
					&& !($table === 'st_game_notes' && str_starts_with($key, 'match-') && $row['revision'] === 'journal'))) {
					continue;
				}
				$i = (int)$row['ply'];
				if ($table === 'st_game_notes') {
					$s['notes'][$i] = $row['content'];
				} else {
					$s['shares'][] = ['ref' => $row['ref'], 'ply' => $i, 'recipient' => $row['recipient'],
						'link' => $this->link($row['ref'], $i)];
				}
			}
		}
		return $this->reply($s);
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'GET', url: '/api/shared/{ref}')]
	public function shared(string $ref): JSONResponse {
		$q = $this->db->getQueryBuilder();
		$q->select('*')->from('st_game_shares')->where($q->expr()->eq('ref', $q->createNamedParameter($ref)));
		$row = $q->executeQuery()->fetch();
		if (!$row || $row['recipient'] !== $this->uid || !$this->allowed($row['owner_uid'], $this->uid)) {
			return $this->reply([], 404);
		}
		$s = $this->source($row['source_key'], $row['owner_uid']);
		if (!$s || $s['revision'] !== $row['revision']) {
			return $this->reply([], 404);
		}
		return $this->reply(['fen' => $s['fen'], 'moves' => $s['moves'], 'side' => $s['side'],
			'opponent' => (int)$row['hide_opp'] ? '' : $s['opponent'], 'question' => $row['content'],
			'ply' => (int)$row['ply'], 'from' => $this->matches->name($row['owner_uid'])]);
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'POST', url: '/api/review/{key}')]
	public function write(string $key): JSONResponse {
		$b = json_decode((string)file_get_contents('php://input', false, null, 0, 16384), true);
		$s = $this->source($key, $this->uid, in_array($b['action'] ?? '', ['save','delete'], true));
		if (!is_array($b) || !$s || $s['revision'] !== ($b['revision'] ?? null)) {
			return $this->reply([], 409);
		}
		$action = $b['action'] ?? '';
		$ply = $b['ply'] ?? null;
		$text = $b['text'] ?? '';
		if (!is_int($ply) || $ply < 0 || $ply > count($s['moves']) || !is_string($text) || mb_strlen($text) > 2000) {
			return $this->reply([], 400);
		}
		$now = time();
		$data = ['owner_uid' => $this->uid, 'source_key' => $key, 'revision' => $s['revision'],
			'ply' => $ply, 'content' => trim($text), 'created' => $now, 'updated' => $now];
		if ($action === 'share') {
			$to = $b['recipient'] ?? '';
			if (!is_string($to) || !$this->allowed($this->uid, $to)) {
				return $this->reply([], 403);
			}
			$ref = bin2hex(random_bytes(24));
			$this->change('st_game_shares', $data + ['ref' => $ref, 'recipient' => $to, 'hide_opp' => ($b['hide'] ?? true) === false ? 0 : 1]);
			return $this->reply(['ref' => $ref, 'recipient' => $to, 'ply' => $ply, 'link' => $this->link($ref, $ply)]);
		}
		if ($action === 'revoke' && is_string($b['ref'] ?? null)) {
			$this->change('st_game_shares', [], ['ref' => $b['ref'], 'owner_uid' => $this->uid, 'source_key' => $key]);
			return $this->reply(['ok' => true]);
		}
		if (str_starts_with($key, 'match-')) {
			$legacy = hash('sha256', json_encode([$this->uid, $key, $s['revision'], $ply]));
			$check = $this->mine('st_game_notes', $key);
			$check->andWhere($check->expr()->eq('ref', $check->createNamedParameter($legacy)));
			if (!$check->executeQuery()->fetch()) {
				$data['revision'] = 'journal';
			}
		}
		$ref = hash('sha256', json_encode([$this->uid, $key, $data['revision'], $ply]));
		if ($action === 'delete') {
			$this->change('st_game_notes', [], ['ref' => $ref]);
		} elseif ($action === 'save' && trim($text) !== '') {
			$existing = $this->mine('st_game_notes', $key);
			$existing->andWhere($existing->expr()->eq('ref', $existing->createNamedParameter($ref)));
			if ($existing->executeQuery()->fetch()) {
				$this->change('st_game_notes', ['content' => trim($text), 'updated' => $now], ['ref' => $ref]);
			} else {
				$this->change('st_game_notes', $data + ['ref' => $ref]);
			}
		} else {
			return $this->reply([], 400);
		}
		return $this->reply(['ok' => true]);
	}
}
