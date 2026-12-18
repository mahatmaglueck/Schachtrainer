<?php
declare(strict_types=1);

namespace OCA\Schachtrainer\Migration;

use Closure;
use OCP\DB\ISchemaWrapper;
use OCP\DB\Types;
use OCP\Migration\IOutput;
use OCP\Migration\SimpleMigrationStep;

class Version1078000Date20261218 extends SimpleMigrationStep {
	public function changeSchema(IOutput $output, Closure $schemaClosure, array $options): ?ISchemaWrapper {
		$schema = $schemaClosure();
		foreach (['st_game_notes', 'st_game_shares'] as $name) {
			if ($schema->hasTable($name)) {
				continue;
			}
			$t = $schema->createTable($name);
			$t->addColumn('ref', Types::STRING, ['length' => 64, 'notnull' => true]);
			$t->addColumn('owner_uid', Types::STRING, ['length' => 64, 'notnull' => true]);
			$t->addColumn('source_key', Types::STRING, ['length' => 32, 'notnull' => true]);
			$t->addColumn('revision', Types::STRING, ['length' => 64, 'notnull' => true]);
			$t->addColumn('ply', Types::INTEGER, ['notnull' => true]);
			$t->addColumn('content', Types::TEXT, ['notnull' => true]);
			$t->addColumn('created', Types::BIGINT, ['notnull' => true]);
			$t->addColumn('updated', Types::BIGINT, ['notnull' => true]);
			if ($name === 'st_game_shares') {
				$t->addColumn('recipient', Types::STRING, ['length' => 64, 'notnull' => true]);
				$t->addColumn('hide_opp', Types::INTEGER, ['notnull' => true, 'default' => 1]);
			}
			$t->setPrimaryKey(['ref']);
			$t->addIndex(['owner_uid', 'source_key'], $name . '_src');
		}
		return $schema;
	}
}
