<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Service;

use OCA\Schachtrainer\AppInfo\Application;
use OCP\Collaboration\Reference\IReferenceManager;
use OCP\DB\QueryBuilder\IQueryBuilder;
use OCP\IConfig;
use OCP\IDBConnection;
use OCP\IURLGenerator;
use OCP\IUserManager;
use OCP\Notification\IManager as NotificationManager;

/**
 * Fernschach zwischen Benutzern derselben Nextcloud.
 * Die Zugprüfung macht der Browser (chess.js); der Server achtet darauf, wer am Zug ist und in welcher Reihenfolge gezogen wird.
 */
class Matches {
	public const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
	/** 1.77.0: freier Platz einer offenen Herausforderung. „*“ ist in Nextcloud-Benutzernamen nicht erlaubt. */
	public const OPEN = '*';
	/** Platz eines gelöschten Nutzers (UserDeletedListener). Wie „*“ kein erlaubter Name in Nextcloud. */
	public const GONE = '?';
	private const UCI = '/^[a-h][1-8][a-h][1-8][qrbn]?$/D';

	public function __construct(
		private IDBConnection $db,
		private IUserManager $users,
		private NotificationManager $notes,
		private IURLGenerator $urls,
		private IReferenceManager $refs,
		private PgnSync $pgnSync,
		private IConfig $config,
	) {
	}

	public function get(int $id): ?array {
		$qb = $this->db->getQueryBuilder();
		$qb->select('*')->from('st_matches')->where($qb->expr()->eq('id', $qb->createNamedParameter($id, IQueryBuilder::PARAM_INT)));
		$r = $qb->executeQuery()->fetch();
		return $r ?: null;
	}

	public function isPlayer(array $m, string $uid): bool {
		return $uid !== '' && ($m['white'] === $uid || $m['black'] === $uid);
	}

	public function moves(array $m): array {
		$u = trim((string)($m['uci'] ?? ''));
		return $u === '' ? [] : explode(' ', $u);
	}

	public function toMove(array $m): string {
		return count($this->moves($m)) % 2 === 0 ? $m['white'] : $m['black'];
	}

	public function name(string $uid): string {
		if ($uid === self::OPEN) {
			return '';
		}
		if ($uid === self::GONE) {
			return 'Gelöschter Nutzer';
		}
		$u = $this->users->get($uid);
		return $u ? $u->getDisplayName() : $uid;
	}

	public function link(int $id): string {
		return $this->urls->linkToRouteAbsolute('schachtrainer.page.match', ['id' => $id]);
	}

	public function isOpen(array $m): bool {
		return $m['status'] === 'open' && (int)$m['created'] > time() - 604800;
	}

	/** Offene Herausforderung aus Sicht eines Nicht-Spielers: nur, wer herausfordert und mit welcher Farbe. */
	public function openView(array $m): array {
		$creator = (string)$m['created_by'];
		return [
			'id' => (int)$m['id'], 'status' => 'open', 'creator' => $this->name($creator),
			'seat' => $m['white'] === self::OPEN ? 'w' : 'b', 'uci' => [], 'start' => MatchRules::startFen($m), 'link' => $this->link((int)$m['id']), 'canJoin' => true,
		];
	}

	/** Für die Oberfläche: Partie aus Sicht von $uid. */
	public function view(array $m, string $uid): array {
		if ($m['status'] === 'open' && !$this->isOpen($m)) {
			$m['status'] = 'done';
			$m['reason'] = 'expired';
		}
		$mv = $this->moves($m);
		$my = $m['white'] === $uid ? 'w' : 'b';
		$opp = $my === 'w' ? $m['black'] : $m['white'];
		return [
			'id' => (int)$m['id'], 'my' => $my, 'opp' => $opp, 'oppName' => $this->name($opp),
			'white' => $this->name($m['white']), 'black' => $this->name($m['black']),
			'rev' => (int)($m['match_rev'] ?? 0), 'created' => (int)$m['created'],
			'draw' => $m['status'] === 'active' ? ($m['draw_side'] ?? '-') : '-',
			'live' => Broadcast::summary($m),
			'uci' => $mv, 'start' => MatchRules::startFen($m), 'fen' => $m['fen'] ?: self::START, 'status' => $m['status'],
			'result' => $m['result'], 'reason' => $m['reason'], 'myTurn' => $m['status'] === 'active' && $this->toMove($m) === $uid,
			'updated' => (int)$m['updated'], 'link' => $this->link((int)$m['id']), 'zh' => (int)($m['zh'] ?? 0),
			'table' => $my === 'w' ? $this->seats($m) : array_reverse($this->seats($m)),
		];
	}

	/** Was Weiß und Schwarz zum gemeinsamen Brett gesagt haben: 0 = nein, 1 = ja, 2 = ja, und mein Gerät ist verbunden. Steht als Weiß + 3 · Schwarz in tisch. */
	private function seats(array $m): array {
		$t = (int)($m['tisch'] ?? 0);
		return [$t % 3, intdiv($t, 3)];
	}

	/** Beide haben zugesagt, und das Gerät dieser Person ist mit dem Brett verbunden: Dann meldet es auch die Züge der anderen. */
	private function shared(array $m, string $uid): bool {
		[$w, $b] = $this->seats($m);
		return $w > 0 && $b > 0 && ($m['white'] === $uid ? $w : $b) === 2;
	}

	/** Sitzen beide am selben elektronischen Brett? Jede Person antwortet nur für sich. Sagt eine nein, gilt es für beide nicht mehr. */
	public function table(array $m, string $uid, int $how): array {
		if ($m['status'] !== 'active' || !$this->isPlayer($m, $uid) || $how < 0 || $how > 2) {
			throw new \DomainException('Das geht gerade nicht');
		}
		[$w, $b] = $this->seats($m);
		$t = $how === 0 ? 0 : ($m['white'] === $uid ? $how + 3 * $b : $w + 3 * $how);
		if ($t !== $w + 3 * $b) {
			$this->update($m, ['tisch' => $t]);
		}
		return $this->view($this->get((int)$m['id']), $uid);
	}

	/** Zughilfe im Duell: die niedrigere Stufe von beiden. Sie steht beim Start fest. */
	private function zughilfe(string $a, string $b): int {
		$hero = fn (string $uid): string => $this->config->getUserValue($uid, Application::APP_ID, 'hero', '{}');
		return Zughilfe::duell($hero($a), $hero($b));
	}

	public function listFor(string $uid): array {
		$qb = $this->db->getQueryBuilder();
		$qb->select('*')->from('st_matches')
			->where($qb->expr()->orX($qb->expr()->eq('white', $qb->createNamedParameter($uid)), $qb->expr()->eq('black', $qb->createNamedParameter($uid))))
			->orderBy('updated', 'DESC')->setMaxResults(100);
		$out = [];
		$res = $qb->executeQuery();
		while ($r = $res->fetch()) {
			if ($this->isPlayer($r, $uid)) {
				$out[] = $this->view($r, $uid);
			}
		}
		return $out;
	}

	/** $opp = '' legt eine offene Herausforderung an: Wer zuerst annimmt, spielt mit. $neun: Aufstellung in Schach960 */
	public function create(string $uid, string $opp, string $color, int $neun = MatchRules::NORMAL): array {
		$open = $opp === '';
		if ($open) {
			$opp = self::OPEN;
		} elseif ($opp === $uid || !$this->users->userExists($opp)) {
			throw new \InvalidArgumentException('Unbekannter Gegner');
		}
		if ($color !== 'w' && $color !== 'b') {
			$color = random_int(0, 1) ? 'w' : 'b';
		}
		$id = $color === 'w' ? $this->insert($uid, $opp, $uid, $neun) : $this->insert($opp, $uid, $uid, $neun);
		if (!$open) {
			$this->filed($id);
			$this->notify($id, $opp, 'challenge', $uid);
		}
		return $this->view($this->get($id), $uid);
	}

	/** Eine Partie anlegen, ohne jemandem zu schreiben. Danach gehört filed dazu, beim Turnier erst nach dem Abschluss der ganzen Runde. */
	public function insert(string $white, string $black, string $by, int $neun = MatchRules::NORMAL): int {
		$start = MatchRules::neun($neun);
		$open = $white === self::OPEN || $black === self::OPEN;
		$now = time();
		$qb = $this->db->getQueryBuilder();
		$qb->insert('st_matches')->values([
			'white' => $qb->createNamedParameter($white),
			'black' => $qb->createNamedParameter($black),
			'created_by' => $qb->createNamedParameter($by),
			'uci' => $qb->createNamedParameter(''),
			'fen' => $qb->createNamedParameter($start),
			'neun' => $qb->createNamedParameter($neun, IQueryBuilder::PARAM_INT),
			'status' => $qb->createNamedParameter($open ? 'open' : 'active'),
			'created' => $qb->createNamedParameter($now, IQueryBuilder::PARAM_INT),
			'updated' => $qb->createNamedParameter($now, IQueryBuilder::PARAM_INT),
			'zh' => $qb->createNamedParameter($open ? 0 : $this->zughilfe($white, $black), IQueryBuilder::PARAM_INT),
		])->executeStatement();
		return (int)$qb->getLastInsertId();
	}

	/** Die Partie als Datei bei beiden ablegen */
	public function filed(int $id): void {
		$this->pgnSync->gameMatch($id);
	}

	/** Im Turnier: Die Zeit ist um („time“) oder die Leitung hat gewertet („cup“). Beide erfahren, dass die Partie zu Ende ist. */
	public function decide(array $m, string $result, string $reason): void {
		$this->update($m, ['status' => 'done', 'result' => $result, 'reason' => $reason, 'draw_side' => '-']);
		$this->notify((int)$m['id'], (string)$m['white'], 'end', (string)$m['black']);
		$this->notify((int)$m['id'], (string)$m['black'], 'end', (string)$m['white']);
	}

	/** Offene Herausforderung annehmen. Nur einmal: Die Bedingung im UPDATE verhindert zwei gleichzeitige Gegner. */
	public function join(array $m, string $uid): array {
		if (!$this->isOpen($m)) {
			throw new \DomainException('Die Herausforderung ist schon vergeben.');
		}
		if ($uid === '' || $uid === $m['created_by'] || !$this->users->userExists($uid)) {
			throw new \InvalidArgumentException('Du kannst deine eigene Herausforderung nicht annehmen.');
		}
		$seat = $m['white'] === self::OPEN ? 'white' : 'black';
		$qb = $this->db->getQueryBuilder();
		$qb->update('st_matches')
			->set($seat, $qb->createNamedParameter($uid))
			->set('status', $qb->createNamedParameter('active'))
			->set('zh', $qb->createNamedParameter($this->zughilfe((string)$m['created_by'], $uid), IQueryBuilder::PARAM_INT))
			->set('updated', $qb->createNamedParameter(time(), IQueryBuilder::PARAM_INT))
			->where($qb->expr()->eq('id', $qb->createNamedParameter((int)$m['id'], IQueryBuilder::PARAM_INT)))
			->andWhere($qb->expr()->eq('status', $qb->createNamedParameter('open')))
			->andWhere($qb->expr()->gt('created', $qb->createNamedParameter(time() - 604800, IQueryBuilder::PARAM_INT)))
			->andWhere($qb->expr()->eq($seat, $qb->createNamedParameter(self::OPEN)));
		if ($qb->executeStatement() !== 1) {
			throw new \DomainException('Die Herausforderung ist schon vergeben.');
		}
		$this->pgnSync->gameMatch((int)$m['id']);
		$this->invalidate((int)$m['id']);
		$this->notify((int)$m['id'], (string)$m['created_by'], 'joined', $uid);
		return $this->view($this->get((int)$m['id']), $uid);
	}

	/** Offene Herausforderung zurückziehen (nur wer sie angelegt hat). */
	public function withdraw(array $m, string $uid): array {
		if (!$this->isOpen($m) || $uid !== $m['created_by']) {
			throw new \DomainException('Die Herausforderung ist schon vergeben.');
		}
		$qb = $this->db->getQueryBuilder();
		$qb->update('st_matches')
			->set('status', $qb->createNamedParameter('done'))
			->set('reason', $qb->createNamedParameter('withdrawn'))
			->set('updated', $qb->createNamedParameter(time(), IQueryBuilder::PARAM_INT))
			->where($qb->expr()->eq('id', $qb->createNamedParameter((int)$m['id'], IQueryBuilder::PARAM_INT)))
			->andWhere($qb->expr()->eq('status', $qb->createNamedParameter('open')));
		if ($qb->executeStatement() !== 1) {
			throw new \DomainException('Die Herausforderung ist schon vergeben.');
		}
		$this->invalidate((int)$m['id']);
		return $this->view($this->get((int)$m['id']), $uid);
	}

	private function invalidate(int $id): void {
		try {
			$this->refs->invalidateCache('schachtrainer-match-' . $id);
		} catch (\Throwable $e) {
		}
	}

	/** Zug speichern. $n = Zahl der Züge vor diesem Zug (Schutz gegen doppelte oder veraltete Züge).
	 *  Am gemeinsamen Brett kommt von hier auch der Zug der anderen Person. Er zählt als ihrer. */
	public function move(array $m, string $uid, string $uci, int $n): array {
		if ($m['status'] !== 'active') {
			throw new \DomainException('Die Partie ist beendet.');
		}
		$mv = $this->moves($m);
		$who = $this->toMove($m);
		if ($who !== $uid && !$this->shared($m, $uid)) {
			throw new \DomainException('Du bist nicht am Zug.');
		}
		if ($n !== count($mv)) {
			throw new \DomainException('Die Partie hat sich geändert – bitte neu laden.');
		}
		if (!preg_match(self::UCI, $uci)) {
			throw new \InvalidArgumentException('Ungültiger Zug');
		}
		$mv[] = $uci;
		// Stellung und Ergebnis rechnet der Server selbst. Was der Browser behauptet, zählt nicht.
		$now = MatchRules::play($mv, '', (int)($m['neun'] ?? MatchRules::NORMAL));
		$set = ['uci' => implode(' ', $mv), 'fen' => $now['fen'], 'updated' => time()];
		if ($now['end']) {
			$set += ['status' => 'done'] + $now['end'];
		}
		if (($m['draw_side'] ?? '-') !== ($m['white'] === $who ? 'w' : 'b')) {
			$set['draw_side'] = '-';
		}
		$this->update($m, $set);
		$opp = $m['white'] === $uid ? $m['black'] : $m['white'];
		// Wer am selben Brett sitzt, hat den Zug gesehen.
		if (isset($set['status']) || !($this->shared($m, $uid) || $this->shared($m, $opp))) {
			$this->notify((int)$m['id'], $opp, isset($set['status']) ? 'end' : 'move', $uid);
		}
		return $this->view($this->get((int)$m['id']), $uid);
	}

	public function resign(array $m, string $uid): array {
		if ($m['status'] !== 'active') {
			throw new \DomainException('Die Partie ist beendet.');
		}
		$res = $m['white'] === $uid ? '0-1' : '1-0';
		$this->update($m, ['status' => 'done', 'result' => $res, 'reason' => 'resign', 'updated' => time()]);
		$opp = $m['white'] === $uid ? $m['black'] : $m['white'];
		$this->notify((int)$m['id'], $opp, 'end', $uid);
		return $this->view($this->get((int)$m['id']), $uid);
	}

	public function action(array $m, string $uid, array $b): array {
		if (!$this->isPlayer($m, $uid) || ($b['rev'] ?? null) !== (int)$m['match_rev']) {
			throw new \DomainException('Partie geändert');
		}
		$side = $uid === $m['white'] ? 'w' : 'b';
		$set = Broadcast::change($m, $side, $b);
		$this->update($m, $set);
		if (isset($set['result'])) {
			$this->notify((int)$m['id'], $side === 'w' ? $m['black'] : $m['white'], 'end', $uid);
		}
		return $this->view($this->get((int)$m['id']), $uid);
	}

	// Dieselbe Revision schützt Züge, Aufgabe, Remis und Freigabe vor konkurrierenden Änderungen.
	private function update(array $m, array $set): void {
		$id = (int)$m['id'];
		$revision = (int)$m['match_rev'];
		$set['match_rev'] = $revision + 1;
		$set['updated'] = time();
		$qb = $this->db->getQueryBuilder();
		$qb->update('st_matches');
		foreach ($set as $k => $v) {
			$qb->set($k, $qb->createNamedParameter($v, is_int($v) ? IQueryBuilder::PARAM_INT : IQueryBuilder::PARAM_STR));
		}
		$qb->where($qb->expr()->eq('id', $qb->createNamedParameter($id, IQueryBuilder::PARAM_INT)))
			->andWhere($qb->expr()->eq('match_rev', $qb->createNamedParameter($revision, IQueryBuilder::PARAM_INT)))
			->andWhere($qb->expr()->eq('status', $qb->createNamedParameter($m['status'])));
		if ($qb->executeStatement() !== 1) {
			throw new \DomainException('Die Partie hat sich geändert – bitte neu laden.');
		}
		if (isset($set['uci']) || isset($set['result'])) {
			$this->pgnSync->gameMatch($id);
		}
		$this->invalidate($id);
	}

	private function notify(int $id, string $to, string $subject, string $from): void {
		try {
			$old = $this->notes->createNotification();
			$old->setApp(Application::APP_ID)->setUser($to)->setObject('match', (string)$id);
			$this->notes->markProcessed($old);
			$n = $this->notes->createNotification();
			$n->setApp(Application::APP_ID)->setUser($to)->setDateTime(new \DateTime())
				->setObject('match', (string)$id)->setSubject($subject, ['from' => $from]);
			$this->notes->notify($n);
		} catch (\Throwable $e) {
		}
	}

	/** Kleines Brettbild für die Vorschau-Karte (Talk, Smart Picker). */
	public function boardSvg(array $m, string $uid): string {
		$fen = explode(' ', $m['fen'] ?: self::START)[0];
		$flip = $m['black'] === $uid;
		$mv = $this->moves($m);
		$last = $mv ? end($mv) : '';
		$g = ['k' => '♚', 'q' => '♛', 'r' => '♜', 'b' => '♝', 'n' => '♞', 'p' => '♟'];
		$s = 40;
		$o = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' . (8 * $s) . ' ' . (8 * $s) . '" width="320" height="320">';
		$rows = explode('/', $fen);
		$hl = [];
		if ($last) {
			$hl[] = substr($last, 0, 2);
			$hl[] = substr($last, 2, 2);
		}
		foreach ($rows as $ri => $row) {
			$f = 0;
			foreach (str_split($row) as $ch) {
				if (ctype_digit($ch)) {
					for ($k = 0; $k < (int)$ch; $k++) {
						$o .= $this->sq($f, 7 - $ri, $flip, $s, $hl);
						$f++;
					}
					continue;
				}
				$o .= $this->sq($f, 7 - $ri, $flip, $s, $hl);
				[$x, $y] = $this->xy($f, 7 - $ri, $flip, $s);
				$white = ctype_upper($ch);
				$o .= '<text x="' . ($x + $s / 2) . '" y="' . ($y + $s * 0.8) . '" font-size="' . ($s * 0.82) . '" text-anchor="middle" fill="' . ($white ? '#fafafa' : '#1b1b1b') . '" stroke="' . ($white ? '#1b1b1b' : '#fafafa') . '" stroke-width="' . ($white ? '1.2' : '0.6') . '" font-family="DejaVu Sans,Segoe UI Symbol,Noto Sans Symbols2,sans-serif">' . $g[strtolower($ch)] . '</text>';
				$f++;
			}
		}
		return $o . '</svg>';
	}

	private function xy(int $f, int $r, bool $flip, int $s): array {
		return $flip ? [(7 - $f) * $s, $r * $s] : [$f * $s, (7 - $r) * $s];
	}

	private function sq(int $f, int $r, bool $flip, int $s, array $hl): string {
		[$x, $y] = $this->xy($f, $r, $flip, $s);
		$n = chr(97 + $f) . ($r + 1);
		$c = in_array($n, $hl, true) ? (($f + $r) % 2 ? '#e8d38a' : '#c9b15c') : (($f + $r) % 2 ? '#efe6d6' : '#b59a78');
		return '<rect x="' . $x . '" y="' . $y . '" width="' . $s . '" height="' . $s . '" fill="' . $c . '"/>';
	}
}
