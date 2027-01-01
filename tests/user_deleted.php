<?php
declare(strict_types=1);

// Nutzer gelöscht: Seine Daten sind weg, die der anderen unberührt. Die Abfragen laufen gegen eine echte Datenbank im Speicher.
namespace OCP\EventDispatcher { class Event {} interface IEventListener { public function handle(Event $event): void; } }
namespace OCP\User\Events {
	class UserDeletedEvent extends \OCP\EventDispatcher\Event {
		public function __construct(private string $uid) {}
		public function getUser() { return $this; }
		public function getUID(): string { return $this->uid; }
	}
}
namespace Psr\Log { class LoggerInterface { public int $n = 0; public function warning(string $m, array $c = []): void { $this->n++; } } }
namespace OCA\Schachtrainer\AppInfo { class Application { public const APP_ID = 'schachtrainer'; } }
namespace OCP {
	class IDBConnection {
		public \PDO $pdo;
		public function __construct() { $this->pdo = new \PDO('sqlite::memory:', null, null, [\PDO::ATTR_ERRMODE => \PDO::ERRMODE_EXCEPTION]); }
		public function getQueryBuilder() { return new Query($this->pdo); }
	}
	/** Nur, was der Listener braucht. */
	class Query {
		private string $head = ''; private array $set = []; private array $where = []; private array $values = [];
		public function __construct(private \PDO $pdo) {}
		public function delete(string $t) { $this->head = "DELETE FROM $t"; return $this; }
		public function update(string $t) { $this->head = "UPDATE $t"; return $this; }
		public function set(string $c, string $p) { $this->set[] = "$c = $p"; return $this; }
		public function expr() { return $this; }
		public function eq(string $c, string $p): string { return "$c = $p"; }
		public function andWhere(string $w) { $this->where[] = $w; return $this; }
		public function createNamedParameter($v): string { $k = ':p' . count($this->values); $this->values[$k] = $v; return $k; }
		public function executeStatement(): int {
			if (!$this->where) { throw new \RuntimeException('Ohne Bedingung träfe es alle'); }
			$s = $this->pdo->prepare($this->head . ($this->set ? ' SET ' . implode(', ', $this->set) : '') . ' WHERE ' . implode(' AND ', $this->where));
			$s->execute($this->values);
			return $s->rowCount();
		}
	}
}
namespace {
	use OCA\Schachtrainer\Listener\UserDeletedListener;
	require __DIR__ . '/../lib/Service/Matches.php';
	require __DIR__ . '/../lib/Listener/UserDeletedListener.php';
	function check(bool $ok, string $what): void { if (!$ok) { throw new RuntimeException('Nutzer gelöscht: ' . $what); } }
	$db = new OCP\IDBConnection(); $log = new Psr\Log\LoggerInterface(); $pdo = $db->pdo;
	foreach (['st_games' => 'user_id', 'st_bots' => 'user_id', 'st_pres' => 'user_id', 'st_human' => 'user_id', 'st_game_notes' => 'owner_uid'] as $t => $c) {
		$pdo->exec("CREATE TABLE $t ($c TEXT)"); $pdo->exec("INSERT INTO $t VALUES ('anna'), ('anna'), ('Anna2'), ('ben')");
	}
	$pdo->exec('CREATE TABLE st_game_shares (owner_uid TEXT, recipient TEXT)'); $pdo->exec("INSERT INTO st_game_shares VALUES ('anna','ben'), ('ben','anna'), ('ben','carl')");
	$pdo->exec('CREATE TABLE st_tasks (owner_uid TEXT)'); $pdo->exec("INSERT INTO st_tasks VALUES ('anna'), ('ben')");
	$pdo->exec('CREATE TABLE st_task_people (owner_uid TEXT, user_id TEXT)'); $pdo->exec("INSERT INTO st_task_people VALUES ('anna','ben'), ('ben','anna'), ('ben','carl')");
	$pdo->exec('CREATE TABLE st_game_talks (user_id TEXT, teacher_uid TEXT)'); $pdo->exec("INSERT INTO st_game_talks VALUES ('anna','ben'), ('ben','anna'), ('ben','carl')");
	$pdo->exec('CREATE TABLE st_live (owner_uid TEXT)'); $pdo->exec('CREATE TABLE st_live_moves (user_id TEXT)'); $pdo->exec("INSERT INTO st_live VALUES ('anna'), ('ben')"); $pdo->exec("INSERT INTO st_live_moves VALUES ('anna'), ('ben')");
	$pdo->exec('CREATE TABLE st_cups (owner_uid TEXT)'); $pdo->exec('CREATE TABLE st_cup_people (user_id TEXT)'); $pdo->exec("INSERT INTO st_cups VALUES ('anna'), ('ben')"); $pdo->exec("INSERT INTO st_cup_people VALUES ('anna'), ('ben')");
	foreach (['st_sheets' => 'owner_uid', 'st_sheet_groups' => 'owner_uid', 'st_sheet_seen' => 'user_id'] as $t => $c) { $pdo->exec("CREATE TABLE $t ($c TEXT)"); $pdo->exec("INSERT INTO $t VALUES ('anna'), ('ben')"); }
	$pdo->exec('CREATE TABLE st_bot_live (owner_uid TEXT)'); $pdo->exec("INSERT INTO st_bot_live VALUES ('anna'), ('ben')");
	$pdo->exec('CREATE TABLE st_rounds (owner_uid TEXT)'); $pdo->exec("INSERT INTO st_rounds VALUES ('anna'), ('ben')");
	$pdo->exec('CREATE TABLE st_pairs (owner_uid TEXT, other_uid TEXT)'); $pdo->exec("INSERT INTO st_pairs VALUES ('anna','ben'), ('ben','anna'), ('ben','carl')");
	$pdo->exec('CREATE TABLE st_pair_best (one_uid TEXT, two_uid TEXT)'); $pdo->exec("INSERT INTO st_pair_best VALUES ('anna','ben'), ('Anna2','anna'), ('ben','carl')");
	$pdo->exec('CREATE TABLE st_tournaments (owner_hash TEXT)'); $pdo->exec("INSERT INTO st_tournaments VALUES ('" . hash('sha256', 'anna') . "'), ('" . hash('sha256', 'ben') . "')");
	$pdo->exec('CREATE TABLE st_matches (id INTEGER, white TEXT, black TEXT, created_by TEXT, status TEXT, result TEXT, reason TEXT)');
	$pdo->exec("INSERT INTO st_matches VALUES (1,'anna','ben','anna','active',NULL,NULL), (2,'ben','anna','ben','active',NULL,NULL), (3,'ben','anna','anna','done','1/2-1/2','draw'),
		(4,'anna','*','anna','open',NULL,NULL), (5,'ben','carl','ben','active',NULL,NULL), (6,'*','ben','ben','open',NULL,NULL)");
	$rows = fn () => $pdo->query('SELECT * FROM st_matches ORDER BY id')->fetchAll(PDO::FETCH_NUM);
	$l = new UserDeletedListener($db, $log);
	$l->handle(new OCP\EventDispatcher\Event()); check(count($rows()) === 6, 'fremdes Ereignis ändert nichts');
	$l->handle(new OCP\User\Events\UserDeletedEvent('anna'));
	foreach (['st_games' => 'user_id', 'st_bots' => 'user_id', 'st_pres' => 'user_id', 'st_human' => 'user_id', 'st_game_notes' => 'owner_uid'] as $t => $c) {
		check($pdo->query("SELECT $c FROM $t")->fetchAll(PDO::FETCH_COLUMN) === ['Anna2', 'ben'], $t);
	}
	check($pdo->query('SELECT owner_uid || recipient FROM st_game_shares')->fetchAll(PDO::FETCH_COLUMN) === ['bencarl'], 'Freigaben von und an');
	check($pdo->query('SELECT owner_uid FROM st_tasks')->fetchAll(PDO::FETCH_COLUMN) === ['ben'] && $pdo->query('SELECT owner_uid || user_id FROM st_task_people')->fetchAll(PDO::FETCH_COLUMN) === ['bencarl'], 'Aufgaben von und an');
	check($pdo->query('SELECT owner_uid FROM st_live UNION ALL SELECT user_id FROM st_live_moves')->fetchAll(PDO::FETCH_COLUMN) === ['ben', 'ben'], 'Gemeinsam lösen');
	check($pdo->query('SELECT owner_uid FROM st_cups UNION ALL SELECT user_id FROM st_cup_people')->fetchAll(PDO::FETCH_COLUMN) === ['ben', 'ben'], 'Online-Turniere');
	check($pdo->query('SELECT owner_uid FROM st_bot_live')->fetchAll(PDO::FETCH_COLUMN) === ['ben'], 'Geteilte Partie gegen einen Bot');
	check($pdo->query('SELECT owner_uid FROM st_rounds')->fetchAll(PDO::FETCH_COLUMN) === ['ben'], 'Klassenrunde');
	foreach (['st_sheets' => 'owner_uid', 'st_sheet_groups' => 'owner_uid', 'st_sheet_seen' => 'user_id'] as $t => $c) { check($pdo->query("SELECT $c FROM $t")->fetchAll(PDO::FETCH_COLUMN) === ['ben'], 'Analysen: ' . $t); }
	check($pdo->query('SELECT owner_uid || other_uid FROM st_pairs')->fetchAll(PDO::FETCH_COLUMN) === ['bencarl'], 'Gemeinsam üben');
	check($pdo->query('SELECT one_uid || two_uid FROM st_pair_best')->fetchAll(PDO::FETCH_COLUMN) === ['bencarl'], 'Rekorde als Team');
	check($pdo->query('SELECT user_id || teacher_uid FROM st_game_talks')->fetchAll(PDO::FETCH_COLUMN) === ['bencarl'], 'Gezeigte Partien von und an');
	check($pdo->query('SELECT owner_hash FROM st_tournaments')->fetchAll(PDO::FETCH_COLUMN) === [hash('sha256', 'ben')], 'Turnier');
	check($rows() === [[1, '?', 'ben', '?', 'done', '0-1', 'resign'], [2, 'ben', '?', 'ben', 'done', '1-0', 'resign'], [3, 'ben', '?', '?', 'done', '1/2-1/2', 'draw'],
		[5, 'ben', 'carl', 'ben', 'active', null, null], [6, '*', 'ben', 'ben', 'open', null, null]], 'Partien: ' . json_encode($rows()));
	// Geht auch der zweite, bleibt von der gemeinsamen Partie nichts. Fehlt eine Tabelle, laufen die anderen weiter.
	$pdo->exec('DROP TABLE st_bots');
	$l->handle(new OCP\User\Events\UserDeletedEvent('ben'));
	check($rows() === [[5, '?', 'carl', '?', 'done', '0-1', 'resign']], 'beide weg: ' . json_encode($rows()));
	check($log->n === 1 && $pdo->query('SELECT COUNT(*) FROM st_games')->fetchColumn() == 1, 'Fehler hält den Rest nicht auf');
	echo "Nutzer gelöscht: eigene Daten weg, Partien der anderen bleiben ohne den Namen\n";
}
