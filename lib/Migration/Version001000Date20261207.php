<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Migration;

use Closure;
use OCP\DB\ISchemaWrapper;
use OCP\DB\Types;
use OCP\Migration\IOutput;
use OCP\Migration\SimpleMigrationStep;

/** Zugfolge (UCI) je Partie – für die Auswertung auf dem Server. */
class Version001000Date20261207 extends SimpleMigrationStep {
	public function changeSchema(IOutput $output, Closure $schemaClosure, array $options): ?ISchemaWrapper {
		/** @var ISchemaWrapper $schema */
		$schema = $schemaClosure();
		$t = $schema->getTable('st_games');
		if (!$t->hasColumn('uci')) {
			$t->addColumn('uci', Types::TEXT, ['notnull' => false]);
			return $schema;
		}
		return null;
	}
}
