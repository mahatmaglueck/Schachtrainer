<?php
declare(strict_types=1);

namespace OCA\Schachtrainer\Migration;

use Closure;
use OCP\DB\ISchemaWrapper;
use OCP\DB\Types;
use OCP\Migration\IOutput;
use OCP\Migration\SimpleMigrationStep;

/** Ließ sich eine Partie nicht prüfen, wartet sie bis zu diesem Zeitpunkt. So hält sie die anderen nicht auf. */
class Version1095022Date20270105 extends SimpleMigrationStep {
	public function changeSchema(IOutput $output, Closure $schemaClosure, array $options): ?ISchemaWrapper {
		/** @var ISchemaWrapper $schema */
		$schema = $schemaClosure();
		$t = $schema->getTable('st_games');
		if ($t->hasColumn('retry_at')) {
			return null;
		}
		$t->addColumn('retry_at', Types::BIGINT, ['notnull' => false]);
		return $schema;
	}
}
