<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Migration;

use Closure;
use OCP\DB\ISchemaWrapper;
use OCP\DB\Types;
use OCP\Migration\IOutput;
use OCP\Migration\SimpleMigrationStep;

/** Partien zwischen Benutzern derselben Nextcloud (Fernschach). */
class Version001100Date20261208 extends SimpleMigrationStep {
	public function changeSchema(IOutput $output, Closure $schemaClosure, array $options): ?ISchemaWrapper {
		/** @var ISchemaWrapper $schema */
		$schema = $schemaClosure();
		if ($schema->hasTable('st_matches')) {
			return null;
		}
		$t = $schema->createTable('st_matches');
		$t->addColumn('id', Types::BIGINT, ['autoincrement' => true, 'notnull' => true, 'unsigned' => true]);
		$t->addColumn('white', Types::STRING, ['length' => 64, 'notnull' => true]);
		$t->addColumn('black', Types::STRING, ['length' => 64, 'notnull' => true]);
		$t->addColumn('created_by', Types::STRING, ['length' => 64, 'notnull' => true]);
		$t->addColumn('uci', Types::TEXT, ['notnull' => false]);
		$t->addColumn('fen', Types::STRING, ['length' => 100, 'notnull' => false]);
		$t->addColumn('status', Types::STRING, ['length' => 16, 'notnull' => true, 'default' => 'active']);
		$t->addColumn('result', Types::STRING, ['length' => 8, 'notnull' => false]);
		$t->addColumn('reason', Types::STRING, ['length' => 16, 'notnull' => false]);
		$t->addColumn('created', Types::BIGINT, ['notnull' => true, 'default' => 0]);
		$t->addColumn('updated', Types::BIGINT, ['notnull' => true, 'default' => 0]);
		$t->setPrimaryKey(['id']);
		$t->addIndex(['white'], 'st_matches_w');
		$t->addIndex(['black'], 'st_matches_b');
		return $schema;
	}
}
