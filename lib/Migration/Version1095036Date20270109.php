<?php
declare(strict_types=1);

namespace OCA\Schachtrainer\Migration;

use Closure;
use OCP\DB\ISchemaWrapper;
use OCP\DB\Types;
use OCP\Migration\IOutput;
use OCP\Migration\SimpleMigrationStep;

/** Analysen eines Dozenten: Partien mit Kommentaren, Zeichen, Varianten, Feldern und Pfeilen, die er seinen Gruppen geben kann. */
class Version1095036Date20270109 extends SimpleMigrationStep {
	public function changeSchema(IOutput $output, Closure $schemaClosure, array $options): ?ISchemaWrapper {
		/** @var ISchemaWrapper $schema */
		$schema = $schemaClosure();
		if ($schema->hasTable('st_sheets')) {
			return null;
		}
		$t = $schema->createTable('st_sheets');
		$t->addColumn('id', Types::BIGINT, ['autoincrement' => true, 'notnull' => true, 'unsigned' => true]);
		$t->addColumn('owner_uid', Types::STRING, ['length' => 64, 'notnull' => true]);
		// Aus einer gezeigten Partie (st_game_talks) entstanden, sonst 0. Nimmt die Person sie zurück, geht auch die Analyse.
		$t->addColumn('talk_id', Types::BIGINT, ['notnull' => true, 'default' => 0, 'unsigned' => true]);
		// info: Namen, Datum, Ergebnis, nodes: [[Vorgänger, Zug, Zeichen, Kommentar, Felder und Pfeile]], beides als JSON
		$t->addColumn('info', Types::TEXT, ['notnull' => true]);
		$t->addColumn('nodes', Types::TEXT, ['notnull' => true]);
		$t->addColumn('rev', Types::BIGINT, ['notnull' => true, 'default' => 1, 'unsigned' => true]);
		$t->addColumn('changed', Types::BIGINT, ['notnull' => true, 'unsigned' => true]);
		$t->setPrimaryKey(['id']);
		$t->addIndex(['owner_uid'], 'st_sheets_owner');

		$t = $schema->createTable('st_sheet_groups');
		$t->addColumn('id', Types::BIGINT, ['autoincrement' => true, 'notnull' => true, 'unsigned' => true]);
		$t->addColumn('sheet_id', Types::BIGINT, ['notnull' => true, 'unsigned' => true]);
		$t->addColumn('owner_uid', Types::STRING, ['length' => 64, 'notnull' => true]);
		$t->addColumn('group_id', Types::STRING, ['length' => 64, 'notnull' => true]);
		$t->addColumn('given', Types::BIGINT, ['notnull' => true, 'unsigned' => true]);
		$t->setPrimaryKey(['id']);
		$t->addUniqueIndex(['sheet_id', 'group_id'], 'st_sheet_groups_one');
		$t->addIndex(['owner_uid'], 'st_sheet_groups_owner');

		$t = $schema->createTable('st_sheet_seen');
		$t->addColumn('id', Types::BIGINT, ['autoincrement' => true, 'notnull' => true, 'unsigned' => true]);
		$t->addColumn('sheet_id', Types::BIGINT, ['notnull' => true, 'unsigned' => true]);
		$t->addColumn('user_id', Types::STRING, ['length' => 64, 'notnull' => true]);
		$t->setPrimaryKey(['id']);
		$t->addUniqueIndex(['sheet_id', 'user_id'], 'st_sheet_seen_one');
		$t->addIndex(['user_id'], 'st_sheet_seen_user');
		return $schema;
	}
}
