<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Migration;

use Closure;
use OCP\DB\ISchemaWrapper;
use OCP\DB\Types;
use OCP\Migration\IOutput;
use OCP\Migration\SimpleMigrationStep;

/** Eine Partie zu zweit nachspielen: Züge, Namen und Schlüsselstellen als JSON. Bei Eröffnungen und Stellungen bleibt das Feld leer. */
class Version1095034Date20270108 extends SimpleMigrationStep {
	public function changeSchema(IOutput $output, Closure $schemaClosure, array $options): ?ISchemaWrapper {
		/** @var ISchemaWrapper $schema */
		$schema = $schemaClosure();
		$t = $schema->getTable('st_pairs');
		if ($t->hasColumn('game')) {
			return null;
		}
		$t->addColumn('game', Types::TEXT, ['notnull' => false]);
		return $schema;
	}
}
