<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Migration;

use Closure;
use OCP\DB\ISchemaWrapper;
use OCP\DB\Types;
use OCP\Migration\IOutput;
use OCP\Migration\SimpleMigrationStep;

/** Zuschauen bei einer Partie gegen einen Bot: je Konto die eine Partie, die es gerade teilt (BotLive). */
class Version1095064Date20270112 extends SimpleMigrationStep {
	public function changeSchema(IOutput $output, Closure $schemaClosure, array $options): ?ISchemaWrapper {
		/** @var ISchemaWrapper $schema */
		$schema = $schemaClosure();
		if ($schema->hasTable('st_bot_live')) {
			return null;
		}
		$t = $schema->createTable('st_bot_live');
		$t->addColumn('id', Types::BIGINT, ['autoincrement' => true, 'notnull' => true, 'unsigned' => true]);
		$t->addColumn('owner_uid', Types::STRING, ['length' => 64, 'notnull' => true]);
		$t->addColumn('token', Types::STRING, ['length' => 64, 'notnull' => true]);
		$t->addColumn('scope', Types::STRING, ['length' => 8, 'notnull' => true]);
		$t->addColumn('target', Types::STRING, ['length' => 255, 'notnull' => false, 'default' => '']);
		$t->addColumn('bot', Types::STRING, ['length' => 80, 'notnull' => true]);
		$t->addColumn('side', Types::STRING, ['length' => 1, 'notnull' => true]);
		$t->addColumn('fen', Types::STRING, ['length' => 120, 'notnull' => false, 'default' => '']);
		$t->addColumn('moves', Types::TEXT, ['notnull' => false]);
		$t->addColumn('result', Types::STRING, ['length' => 7, 'notnull' => true]);
		$t->addColumn('updated', Types::BIGINT, ['notnull' => true]);
		$t->setPrimaryKey(['id']);
		$t->addUniqueIndex(['owner_uid'], 'st_bot_live_owner');
		return $schema;
	}
}
