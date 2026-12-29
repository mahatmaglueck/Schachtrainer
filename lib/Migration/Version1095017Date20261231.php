<?php
declare(strict_types=1);

namespace OCA\Schachtrainer\Migration;

use Closure;
use OCP\DB\ISchemaWrapper;
use OCP\DB\Types;
use OCP\Migration\IOutput;
use OCP\Migration\SimpleMigrationStep;

/** Partie mit Fragen: Partie und Fragen stehen bei der Aufgabe, die Antworten in der Zeile der Person. So verschwinden sie mit ihr. */
class Version1095017Date20261231 extends SimpleMigrationStep {
	public function changeSchema(IOutput $output, Closure $schemaClosure, array $options): ?ISchemaWrapper {
		/** @var ISchemaWrapper $schema */
		$schema = $schemaClosure();
		$new = false;
		foreach (['st_tasks' => 'quiz', 'st_task_people' => 'answers'] as $table => $column) {
			$t = $schema->getTable($table);
			if (!$t->hasColumn($column)) {
				$t->addColumn($column, Types::TEXT, ['notnull' => false]);
				$new = true;
			}
		}
		return $new ? $schema : null;
	}
}
