<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Listener;

use OCA\Schachtrainer\AppInfo\Application;
use OCA\Schachtrainer\Service\Matches;
use OCP\EventDispatcher\Event;
use OCP\EventDispatcher\IEventListener;
use OCP\IDBConnection;
use OCP\User\Events\UserDeletedEvent;
use Psr\Log\LoggerInterface;

/**
 * Ein Nutzer wurde gelöscht: Seine Zeilen in den Tabellen dieser App gehen mit. Sonst sähe sie, wer später denselben Namen bekommt.
 * Einstellungen und Lernfortschritt räumt Nextcloud selbst ab. Partien gegen andere bleiben deren Partien, nur ohne seinen Namen.
 *
 * @template-implements IEventListener<UserDeletedEvent>
 */
class UserDeletedListener implements IEventListener {
	private const OWN = [
		'st_games' => ['user_id'], 'st_bots' => ['user_id'], 'st_pres' => ['user_id'], 'st_human' => ['user_id'],
		'st_game_notes' => ['owner_uid'], 'st_game_shares' => ['owner_uid', 'recipient'],
		'st_tasks' => ['owner_uid'], 'st_task_people' => ['owner_uid', 'user_id'], 'st_game_talks' => ['user_id', 'teacher_uid'],
		// Wer in einer Klassenrunde mitübt, steht dort nur, solange sie läuft (Rounds::deal, Rounds::clean).
		'st_rounds' => ['owner_uid'],
		'st_sheets' => ['owner_uid'], 'st_sheet_groups' => ['owner_uid'], 'st_sheet_seen' => ['user_id'],
		'st_bot_live' => ['owner_uid'],
		'st_live' => ['owner_uid'], 'st_live_moves' => ['user_id'],
		'st_pairs' => ['owner_uid', 'other_uid'], 'st_pair_best' => ['one_uid', 'two_uid'],
		// Reste eines Turniers, das jemand geleitet hat, räumt Cups::clean ab.
		'st_cups' => ['owner_uid'], 'st_cup_people' => ['user_id'],
	];

	public function __construct(private IDBConnection $db, private LoggerInterface $logger) {
	}

	public function handle(Event $event): void {
		if (!$event instanceof UserDeletedEvent) {
			return;
		}
		$uid = $event->getUser()->getUID();
		foreach (self::OWN as $table => $columns) {
			foreach ($columns as $column) {
				$this->attempt(fn () => $this->delete($table, [$column => $uid]));
			}
		}
		$this->attempt(fn () => $this->delete('st_tournaments', ['owner_hash' => hash('sha256', $uid)]));
		$this->attempt(fn () => $this->matches($uid));
	}

	private function matches(string $uid): void {
		$this->delete('st_matches', ['created_by' => $uid, 'status' => 'open']);
		foreach (['white' => ['black', '0-1'], 'black' => ['white', '1-0']] as $side => [$other, $result]) {
			$this->delete('st_matches', [$side => $uid, $other => Matches::GONE]);
			// Eine laufende Partie gewinnt, wer noch da ist.
			$this->update('st_matches', ['status' => 'done', 'result' => $result, 'reason' => 'resign'], [$side => $uid, 'status' => 'active']);
			$this->update('st_matches', [$side => Matches::GONE], [$side => $uid]);
		}
		$this->update('st_matches', ['created_by' => Matches::GONE], ['created_by' => $uid]);
	}

	private function delete(string $table, array $where): void {
		$q = $this->db->getQueryBuilder();
		$q->delete($table);
		foreach ($where as $column => $value) {
			$q->andWhere($q->expr()->eq($column, $q->createNamedParameter($value)));
		}
		$q->executeStatement();
	}

	private function update(string $table, array $set, array $where): void {
		$q = $this->db->getQueryBuilder();
		$q->update($table);
		foreach ($set as $column => $value) {
			$q->set($column, $q->createNamedParameter($value));
		}
		foreach ($where as $column => $value) {
			$q->andWhere($q->expr()->eq($column, $q->createNamedParameter($value)));
		}
		$q->executeStatement();
	}

	/** Klappt eine Tabelle nicht, laufen die anderen trotzdem. Das Löschen des Nutzers hält nichts auf. */
	private function attempt(callable $do): void {
		try {
			$do();
		} catch (\Throwable $e) {
			$this->logger->warning('Schachtrainer: Daten eines gelöschten Nutzers nicht vollständig entfernt', ['app' => Application::APP_ID, 'exception' => $e]);
		}
	}
}
