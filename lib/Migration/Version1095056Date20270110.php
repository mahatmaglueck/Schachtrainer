<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Migration;

use Closure;
use OCP\DB\ISchemaWrapper;
use OCP\DB\Types;
use OCP\Migration\IOutput;
use OCP\Migration\SimpleMigrationStep;

/** Schach960 gegen Freunde: die Nummer der Aufstellung. 518 ist die normale, die alle bisherigen Partien haben. */
class Version1095056Date20270110 extends SimpleMigrationStep {
	public function changeSchema(IOutput $output, Closure $schemaClosure, array $options): ?ISchemaWrapper {
		/** @var ISchemaWrapper $schema */
		$schema = $schemaClosure();
		$t = $schema->getTable('st_matches');
		if ($t->hasColumn('neun')) {
			return null;
		}
		$t->addColumn('neun', Types::SMALLINT, ['notnull' => true, 'default' => 518]);
		return $schema;
	}
}
