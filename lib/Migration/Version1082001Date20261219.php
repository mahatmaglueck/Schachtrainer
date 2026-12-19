<?php
declare(strict_types=1);

namespace OCA\Schachtrainer\Migration;

use Closure;
use OCP\DB\ISchemaWrapper;
use OCP\DB\Types;
use OCP\Migration\IOutput;
use OCP\Migration\SimpleMigrationStep;

class Version1082001Date20261219 extends SimpleMigrationStep {
	public function changeSchema(IOutput $output, Closure $schemaClosure, array $options): ?ISchemaWrapper {
		$schema = $schemaClosure();
		$t = $schema->getTable('st_matches');
		if (!$t->hasColumn('match_rev')) {
			$t->addColumn('match_rev', Types::BIGINT, ['notnull'=>true,'default'=>0]);
		}
		if (!$t->hasColumn('draw_side')) {
			$t->addColumn('draw_side', Types::STRING, ['length'=>1,'notnull'=>true,'default'=>'-']);
		}
		if (!$t->hasColumn('broadcast')) {
			$t->addColumn('broadcast', Types::TEXT, ['notnull'=>false]);
		}
		return $schema;
	}
}
