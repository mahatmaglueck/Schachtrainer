<?php
declare(strict_types=1);

namespace OCA\Schachtrainer\Migration;

use Closure;
use OCP\DB\ISchemaWrapper;
use OCP\DB\Types;
use OCP\Migration\IOutput;
use OCP\Migration\SimpleMigrationStep;

/** Gemeinsam üben: zwei Konten, eine Eröffnung. Was jemand falsch gemacht oder nachgesehen hat, steht getrennt je Person. */
class Version1095021Date20270104 extends SimpleMigrationStep {
	public function changeSchema(IOutput $output, Closure $schemaClosure, array $options): ?ISchemaWrapper {
		/** @var ISchemaWrapper $schema */
		$schema = $schemaClosure();
		if ($schema->hasTable('st_pairs')) {
			return null;
		}
		$t = $schema->createTable('st_pairs');
		$t->addColumn('id', Types::BIGINT, ['autoincrement' => true, 'notnull' => true, 'unsigned' => true]);
		$t->addColumn('owner_uid', Types::STRING, ['length' => 64, 'notnull' => true]);
		$t->addColumn('other_uid', Types::STRING, ['length' => 64, 'notnull' => true]);
		// Farbe von owner_uid, sie wechselt mit „Farben tauschen“
		$t->addColumn('side', Types::STRING, ['length' => 1, 'notnull' => true]);
		$t->addColumn('line', Types::STRING, ['length' => 160, 'notnull' => true]);
		$t->addColumn('half', Types::SMALLINT, ['notnull' => true]);
		$t->addColumn('stage', Types::STRING, ['length' => 6, 'notnull' => true]);
		$t->addColumn('status', Types::STRING, ['length' => 3, 'notnull' => true]);
		$t->addColumn('moves', Types::TEXT, ['notnull' => false]);
		$t->addColumn('owner_note', Types::TEXT, ['notnull' => false]);
		$t->addColumn('other_note', Types::TEXT, ['notnull' => false]);
		// run: der wievielte Durchgang, rev: jede Änderung zählt hoch
		$t->addColumn('run', Types::INTEGER, ['notnull' => true, 'default' => 1]);
		$t->addColumn('rev', Types::INTEGER, ['notnull' => true, 'default' => 1]);
		$t->addColumn('since', Types::BIGINT, ['notnull' => true]);
		$t->addColumn('updated', Types::BIGINT, ['notnull' => true]);
		$t->setPrimaryKey(['id']);
		$t->addIndex(['owner_uid'], 'st_pairs_owner');
		$t->addIndex(['other_uid'], 'st_pairs_other');
		return $schema;
	}
}
