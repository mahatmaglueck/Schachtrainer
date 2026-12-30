<?php
declare(strict_types=1);

namespace OCA\Schachtrainer\Migration;

use Closure;
use OCP\DB\ISchemaWrapper;
use OCP\DB\Types;
use OCP\Migration\IOutput;
use OCP\Migration\SimpleMigrationStep;

/** Als Team zählen: der gemeinsame Rekord zweier Konten, je Eröffnung eine Zeile. Er bleibt, auch wenn die Übung längst weggeräumt ist. */
class Version1095032Date20270106 extends SimpleMigrationStep {
	public function changeSchema(IOutput $output, Closure $schemaClosure, array $options): ?ISchemaWrapper {
		/** @var ISchemaWrapper $schema */
		$schema = $schemaClosure();
		if ($schema->hasTable('st_pair_best')) {
			return null;
		}
		$t = $schema->createTable('st_pair_best');
		$t->addColumn('id', Types::BIGINT, ['autoincrement' => true, 'notnull' => true, 'unsigned' => true]);
		// Beide Konten nach dem Namen geordnet. So gibt es je Paar nur eine Reihenfolge.
		$t->addColumn('one_uid', Types::STRING, ['length' => 64, 'notnull' => true]);
		$t->addColumn('two_uid', Types::STRING, ['length' => 64, 'notnull' => true]);
		$t->addColumn('line', Types::STRING, ['length' => 160, 'notnull' => true]);
		$t->addColumn('n', Types::SMALLINT, ['notnull' => true]);
		$t->setPrimaryKey(['id']);
		$t->addIndex(['one_uid', 'two_uid'], 'st_pair_best_both');
		$t->addIndex(['two_uid'], 'st_pair_best_two');
		return $schema;
	}
}
