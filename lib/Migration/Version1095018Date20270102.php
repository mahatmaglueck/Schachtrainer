<?php
declare(strict_types=1);

namespace OCA\Schachtrainer\Migration;

use Closure;
use OCP\DB\ISchemaWrapper;
use OCP\DB\Types;
use OCP\Migration\IOutput;
use OCP\Migration\SimpleMigrationStep;

/** Gemeinsam lösen: je Gruppe die laufende Stellung und die Züge dazu. Beides lebt nur, solange die Stellung läuft. */
class Version1095018Date20270102 extends SimpleMigrationStep {
	public function changeSchema(IOutput $output, Closure $schemaClosure, array $options): ?ISchemaWrapper {
		/** @var ISchemaWrapper $schema */
		$schema = $schemaClosure();
		if ($schema->hasTable('st_live')) {
			return null;
		}
		$t = $schema->createTable('st_live');
		$t->addColumn('id', Types::BIGINT, ['autoincrement' => true, 'notnull' => true, 'unsigned' => true]);
		$t->addColumn('owner_uid', Types::STRING, ['length' => 64, 'notnull' => true]);
		$t->addColumn('group_id', Types::STRING, ['length' => 64, 'notnull' => true]);
		$t->addColumn('fen', Types::STRING, ['length' => 120, 'notnull' => true]);
		$t->addColumn('last', Types::STRING, ['length' => 5, 'notnull' => false, 'default' => '']);
		$t->addColumn('line', Types::STRING, ['length' => 100, 'notnull' => true]);
		$t->addColumn('shown', Types::SMALLINT, ['notnull' => true, 'default' => 0]);
		$t->addColumn('created', Types::BIGINT, ['notnull' => true]);
		$t->setPrimaryKey(['id']);
		$t->addUniqueIndex(['group_id'], 'st_live_group');
		$t = $schema->createTable('st_live_moves');
		$t->addColumn('id', Types::BIGINT, ['autoincrement' => true, 'notnull' => true, 'unsigned' => true]);
		$t->addColumn('live_id', Types::BIGINT, ['notnull' => true, 'unsigned' => true]);
		$t->addColumn('user_id', Types::STRING, ['length' => 64, 'notnull' => true]);
		$t->addColumn('move', Types::STRING, ['length' => 5, 'notnull' => true]);
		$t->setPrimaryKey(['id']);
		$t->addUniqueIndex(['live_id', 'user_id'], 'st_live_moves_one');
		return $schema;
	}
}
