<?php
declare(strict_types=1);

namespace OCA\Schachtrainer\Migration;

use Closure;
use OCP\DB\ISchemaWrapper;
use OCP\DB\Types;
use OCP\Migration\IOutput;
use OCP\Migration\SimpleMigrationStep;

/** Aufgaben aus dem Dozenten-Bereich und je Person eine Zeile mit ihrem Stand. */
class Version1095017Date20261230 extends SimpleMigrationStep {
	public function changeSchema(IOutput $output, Closure $schemaClosure, array $options): ?ISchemaWrapper {
		/** @var ISchemaWrapper $schema */
		$schema = $schemaClosure();
		if ($schema->hasTable('st_tasks')) {
			return null;
		}
		$t = $schema->createTable('st_tasks');
		$t->addColumn('id', Types::BIGINT, ['autoincrement' => true, 'notnull' => true, 'unsigned' => true]);
		$t->addColumn('owner_uid', Types::STRING, ['length' => 64, 'notnull' => true]);
		$t->addColumn('group_id', Types::STRING, ['length' => 64, 'notnull' => true]);
		$t->addColumn('kind', Types::STRING, ['length' => 8, 'notnull' => true]);
		// Thema, Eröffnung, Endspiel oder Lernkarte. Leer bei einer eigenen Stellung, die steht in fen und moves.
		$t->addColumn('item', Types::STRING, ['length' => 32, 'notnull' => false]);
		$t->addColumn('fen', Types::STRING, ['length' => 120, 'notnull' => false]);
		$t->addColumn('moves', Types::STRING, ['length' => 64, 'notnull' => false]);
		$t->addColumn('goal', Types::SMALLINT, ['notnull' => true, 'default' => 1]);
		// Letzter Tag, JJJJ-MM-TT
		$t->addColumn('due', Types::STRING, ['length' => 10, 'notnull' => true]);
		$t->addColumn('created', Types::BIGINT, ['notnull' => true]);
		$t->setPrimaryKey(['id']);
		$t->addIndex(['owner_uid', 'group_id'], 'st_tasks_owner');
		$p = $schema->createTable('st_task_people');
		$p->addColumn('id', Types::BIGINT, ['autoincrement' => true, 'notnull' => true, 'unsigned' => true]);
		$p->addColumn('task_id', Types::BIGINT, ['notnull' => true, 'unsigned' => true]);
		$p->addColumn('owner_uid', Types::STRING, ['length' => 64, 'notnull' => true]);
		$p->addColumn('user_id', Types::STRING, ['length' => 64, 'notnull' => true]);
		$p->addColumn('n', Types::SMALLINT, ['notnull' => true, 'default' => 0]);
		// Wann fertig, 0 solange offen
		$p->addColumn('done', Types::BIGINT, ['notnull' => true, 'default' => 0]);
		$p->setPrimaryKey(['id']);
		$p->addUniqueIndex(['task_id', 'user_id'], 'st_task_people_one');
		$p->addIndex(['user_id', 'done'], 'st_task_people_user');
		$p->addIndex(['owner_uid'], 'st_task_people_owner');
		return $schema;
	}
}
