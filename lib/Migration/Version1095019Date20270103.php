<?php
declare(strict_types=1);

namespace OCA\Schachtrainer\Migration;

use Closure;
use OCP\DB\ISchemaWrapper;
use OCP\DB\Types;
use OCP\Migration\IOutput;
use OCP\Migration\SimpleMigrationStep;

/** Turnier: das Turnier selbst mit seinem Termin, wer eingeladen ist oder mitspielt, und die Paarungen. Die Partien selbst liegen wie alle anderen in st_matches. */
class Version1095019Date20270103 extends SimpleMigrationStep {
	public function changeSchema(IOutput $output, Closure $schemaClosure, array $options): ?ISchemaWrapper {
		/** @var ISchemaWrapper $schema */
		$schema = $schemaClosure();
		if ($schema->hasTable('st_cups')) {
			return null;
		}
		$t = $schema->createTable('st_cups');
		$t->addColumn('id', Types::BIGINT, ['autoincrement' => true, 'notnull' => true, 'unsigned' => true]);
		$t->addColumn('owner_uid', Types::STRING, ['length' => 64, 'notnull' => true]);
		$t->addColumn('group_id', Types::STRING, ['length' => 64, 'notnull' => false, 'default' => '']);
		$t->addColumn('mode', Types::STRING, ['length' => 5, 'notnull' => true]);
		$t->addColumn('rounds', Types::SMALLINT, ['notnull' => true]);
		$t->addColumn('days', Types::SMALLINT, ['notnull' => true]);
		$t->addColumn('round', Types::SMALLINT, ['notnull' => true, 'default' => 0]);
		$t->addColumn('status', Types::STRING, ['length' => 6, 'notnull' => true]);
		$t->addColumn('due', Types::STRING, ['length' => 10, 'notnull' => false, 'default' => '']);
		// Geplanter oder wirklicher erster Tag. Vor Ort zählt die Uhrzeit in at.
		$t->addColumn('begins', Types::STRING, ['length' => 10, 'notnull' => false, 'default' => '']);
		$t->addColumn('at', Types::BIGINT, ['notnull' => true, 'default' => 0]);
		// Wann es zuletzt weiterging: angelegt, neue Runde, beendet
		$t->addColumn('since', Types::BIGINT, ['notnull' => true]);
		$t->setPrimaryKey(['id']);
		$t->addIndex(['owner_uid'], 'st_cups_owner');
		$t->addIndex(['status'], 'st_cups_status');
		$t = $schema->createTable('st_cup_people');
		$t->addColumn('id', Types::BIGINT, ['autoincrement' => true, 'notnull' => true, 'unsigned' => true]);
		$t->addColumn('cup_id', Types::BIGINT, ['notnull' => true, 'unsigned' => true]);
		$t->addColumn('user_id', Types::STRING, ['length' => 64, 'notnull' => true]);
		$t->addColumn('state', Types::STRING, ['length' => 3, 'notnull' => true]);
		$t->addColumn('seen', Types::SMALLINT, ['notnull' => true, 'default' => 0]);
		$t->setPrimaryKey(['id']);
		$t->addUniqueIndex(['cup_id', 'user_id'], 'st_cup_people_one');
		$t->addIndex(['user_id'], 'st_cup_people_user');
		$t = $schema->createTable('st_cup_games');
		$t->addColumn('id', Types::BIGINT, ['autoincrement' => true, 'notnull' => true, 'unsigned' => true]);
		$t->addColumn('cup_id', Types::BIGINT, ['notnull' => true, 'unsigned' => true]);
		$t->addColumn('round', Types::SMALLINT, ['notnull' => true]);
		// Zeilen aus st_cup_people. black 0: spielfrei
		$t->addColumn('white', Types::BIGINT, ['notnull' => true, 'unsigned' => true]);
		$t->addColumn('black', Types::BIGINT, ['notnull' => true, 'unsigned' => true, 'default' => 0]);
		$t->addColumn('match_id', Types::BIGINT, ['notnull' => true, 'unsigned' => true, 'default' => 0]);
		$t->addColumn('result', Types::STRING, ['length' => 1, 'notnull' => false, 'default' => '']);
		$t->setPrimaryKey(['id']);
		$t->addIndex(['cup_id'], 'st_cup_games_cup');
		return $schema;
	}
}
