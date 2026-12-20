<?php
declare(strict_types=1);

namespace OCA\Schachtrainer\Migration;

use Closure;
use OCP\DB\ISchemaWrapper;
use OCP\DB\Types;
use OCP\Migration\IOutput;
use OCP\Migration\SimpleMigrationStep;

class Version1085000Date20261220 extends SimpleMigrationStep {
	public function changeSchema(IOutput $output, Closure $schemaClosure, array $options): ?ISchemaWrapper {
		$schema = $schemaClosure();
		$table = $schema->getTable('st_pres');
		if ($table->hasColumn('outcome')) {
			return null;
		}
		$table->addColumn('outcome', Types::STRING, ['length' => 8, 'notnull' => false]);
		return $schema;
	}
}
