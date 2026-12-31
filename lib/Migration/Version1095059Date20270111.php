<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Migration;

use Closure;
use OCP\DB\ISchemaWrapper;
use OCP\DB\Types;
use OCP\Migration\IOutput;
use OCP\Migration\SimpleMigrationStep;

/** Partien gegen Freunde an einem gemeinsamen elektronischen Brett: was beide dazu gesagt haben (Matches::table). 0 heißt, niemand hat gefragt. */
class Version1095059Date20270111 extends SimpleMigrationStep {
	public function changeSchema(IOutput $output, Closure $schemaClosure, array $options): ?ISchemaWrapper {
		/** @var ISchemaWrapper $schema */
		$schema = $schemaClosure();
		$t = $schema->getTable('st_matches');
		if ($t->hasColumn('tisch')) {
			return null;
		}
		$t->addColumn('tisch', Types::SMALLINT, ['notnull' => true, 'default' => 0]);
		return $schema;
	}
}
