<?php
declare(strict_types=1);

namespace OCA\Schachtrainer\Migration;

use Closure;
use OCP\DB\ISchemaWrapper;
use OCP\DB\Types;
use OCP\Migration\IOutput;
use OCP\Migration\SimpleMigrationStep;

/** Zughilfe im Duell: die Stufe gilt für beide und steht beim Start fest. Laufende Partien behalten alle Punkte. */
class Version1095016Date20261229 extends SimpleMigrationStep {
	public function changeSchema(IOutput $output, Closure $schemaClosure, array $options): ?ISchemaWrapper {
		/** @var ISchemaWrapper $schema */
		$schema = $schemaClosure();
		$t = $schema->getTable('st_matches');
		if ($t->hasColumn('zh')) {
			return null;
		}
		$t->addColumn('zh', Types::SMALLINT, ['notnull' => true, 'default' => 0]);
		return $schema;
	}
}
