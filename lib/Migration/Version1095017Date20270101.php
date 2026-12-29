<?php
declare(strict_types=1);

namespace OCA\Schachtrainer\Migration;

use Closure;
use OCP\DB\ISchemaWrapper;
use OCP\DB\Types;
use OCP\Migration\IOutput;
use OCP\Migration\SimpleMigrationStep;

/** Partien, die Lernende ihrem Dozenten zeigen, samt seinen Anmerkungen. Zurücknehmen löscht die Zeile, dann ist beides weg. */
class Version1095017Date20270101 extends SimpleMigrationStep {
	public function changeSchema(IOutput $output, Closure $schemaClosure, array $options): ?ISchemaWrapper {
		/** @var ISchemaWrapper $schema */
		$schema = $schemaClosure();
		if ($schema->hasTable('st_game_talks')) {
			return null;
		}
		$t = $schema->createTable('st_game_talks');
		$t->addColumn('id', Types::BIGINT, ['autoincrement' => true, 'notnull' => true, 'unsigned' => true]);
		$t->addColumn('user_id', Types::STRING, ['length' => 64, 'notnull' => true]);
		$t->addColumn('teacher_uid', Types::STRING, ['length' => 64, 'notnull' => true]);
		$t->addColumn('game_id', Types::BIGINT, ['notnull' => true, 'unsigned' => true]);
		$t->addColumn('game', Types::TEXT, ['notnull' => true]);
		$t->addColumn('notes', Types::TEXT, ['notnull' => false]);
		$t->addColumn('created', Types::BIGINT, ['notnull' => true]);
		// Wann zuletzt etwas dazu geschrieben und wann es gelesen wurde, 0 solange nie
		$t->addColumn('noted', Types::BIGINT, ['notnull' => true, 'default' => 0]);
		$t->addColumn('seen', Types::BIGINT, ['notnull' => true, 'default' => 0]);
		$t->setPrimaryKey(['id']);
		$t->addUniqueIndex(['user_id', 'game_id', 'teacher_uid'], 'st_game_talks_one');
		$t->addIndex(['teacher_uid'], 'st_game_talks_teacher');
		return $schema;
	}
}
