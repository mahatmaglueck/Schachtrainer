<?php
declare(strict_types=1);

namespace OCA\Schachtrainer\Migration;

use Closure;
use OCP\DB\ISchemaWrapper;
use OCP\DB\Types;
use OCP\Migration\IOutput;
use OCP\Migration\SimpleMigrationStep;

/** Klassenrunde: Die Gruppe eines Dozenten übt an vielen Brettern, nach einigen Minuten wechseln überall die Eröffnungen. */
class Version1095033Date20270107 extends SimpleMigrationStep {
	public function changeSchema(IOutput $output, Closure $schemaClosure, array $options): ?ISchemaWrapper {
		/** @var ISchemaWrapper $schema */
		$schema = $schemaClosure();
		if ($schema->hasTable('st_rounds')) {
			return null;
		}
		$t = $schema->createTable('st_rounds');
		$t->addColumn('id', Types::BIGINT, ['autoincrement' => true, 'notnull' => true, 'unsigned' => true]);
		$t->addColumn('owner_uid', Types::STRING, ['length' => 64, 'notnull' => true]);
		$t->addColumn('group_id', Types::STRING, ['length' => 64, 'notnull' => true]);
		$t->addColumn('minutes', Types::SMALLINT, ['notnull' => true]);
		$t->addColumn('turns', Types::SMALLINT, ['notnull' => true]);
		// Der wievielte Durchgang gerade läuft, ab 0, und wann er endet
		$t->addColumn('turn', Types::SMALLINT, ['notnull' => true, 'default' => 0]);
		$t->addColumn('ends', Types::BIGINT, ['notnull' => true]);
		// openings: [[Eröffnung, Halbzüge]], boards: [{a, b, one, pair}], beides als JSON
		$t->addColumn('openings', Types::TEXT, ['notnull' => true]);
		$t->addColumn('boards', Types::TEXT, ['notnull' => true]);
		$t->setPrimaryKey(['id']);
		$t->addUniqueIndex(['group_id'], 'st_rounds_group');
		$t->addIndex(['owner_uid'], 'st_rounds_owner');
		return $schema;
	}
}
