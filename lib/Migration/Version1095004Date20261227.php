<?php
declare(strict_types=1);

namespace OCA\Schachtrainer\Migration;

use Closure;
use OCP\DB\ISchemaWrapper;
use OCP\DB\Types;
use OCP\Migration\IOutput;
use OCP\Migration\SimpleMigrationStep;

/** Menschlichkeit: je Partie und Seite nur vier Zahlen. who ist leer für den Spieler selbst, sonst der Name des Bots. */
class Version1095004Date20261227 extends SimpleMigrationStep {
	public function changeSchema(IOutput $output, Closure $schemaClosure, array $options): ?ISchemaWrapper {
		/** @var ISchemaWrapper $schema */
		$schema = $schemaClosure();
		if ($schema->hasTable('st_human')) {
			return null;
		}
		$t = $schema->createTable('st_human');
		$t->addColumn('id', Types::BIGINT, ['autoincrement' => true, 'notnull' => true, 'unsigned' => true]);
		$t->addColumn('user_id', Types::STRING, ['length' => 64, 'notnull' => true]);
		$t->addColumn('who', Types::STRING, ['length' => 64, 'notnull' => false]);
		$t->addColumn('src', Types::STRING, ['length' => 1, 'notnull' => true]);
		$t->addColumn('ref', Types::BIGINT, ['notnull' => true, 'unsigned' => true]);
		$t->addColumn('played', Types::BIGINT, ['notnull' => true, 'default' => 0]);
		foreach (['n', 'hit', 'rn', 'rhit'] as $c) {
			$t->addColumn($c, Types::INTEGER, ['notnull' => true, 'default' => 0]);
		}
		$t->setPrimaryKey(['id']);
		$t->addIndex(['user_id', 'played'], 'st_human_user');
		$t->addIndex(['src', 'ref'], 'st_human_ref');
		return $schema;
	}
}
