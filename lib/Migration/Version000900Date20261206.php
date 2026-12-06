<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Migration;

use Closure;
use OCP\DB\ISchemaWrapper;
use OCP\DB\Types;
use OCP\Migration\IOutput;
use OCP\Migration\SimpleMigrationStep;

/** Tabellen für Partien, Bots, Taktik und Einstellungen je Benutzer. */
class Version000900Date20261206 extends SimpleMigrationStep {
	public function changeSchema(IOutput $output, Closure $schemaClosure, array $options): ?ISchemaWrapper {
		/** @var ISchemaWrapper $schema */
		$schema = $schemaClosure();

		if (!$schema->hasTable('st_games')) {
			$t = $schema->createTable('st_games');
			$t->addColumn('id', Types::BIGINT, ['autoincrement' => true, 'notnull' => true, 'unsigned' => true]);
			$t->addColumn('user_id', Types::STRING, ['length' => 64, 'notnull' => true]);
			$t->addColumn('source', Types::STRING, ['length' => 16, 'notnull' => false]);
			$t->addColumn('ext_id', Types::STRING, ['length' => 160, 'notnull' => true]);
			$t->addColumn('pgn', Types::TEXT, ['notnull' => true]);
			foreach (['white', 'black', 'opening'] as $c) {
				$t->addColumn($c, Types::STRING, ['length' => 200, 'notnull' => false]);
			}
			foreach (['white_elo', 'black_elo', 'result', 'time_control'] as $c) {
				$t->addColumn($c, Types::STRING, ['length' => 32, 'notnull' => false]);
			}
			$t->addColumn('played_at', Types::BIGINT, ['notnull' => false]);
			$t->addColumn('my_color', Types::STRING, ['length' => 1, 'notnull' => false]);
			foreach (['analysis', 'comments', 'puzzles', 'summary'] as $c) {
				$t->addColumn($c, Types::TEXT, ['notnull' => false]);
			}
			$t->addColumn('thumb', Types::STRING, ['length' => 120, 'notnull' => false]);
			$t->addColumn('created', Types::BIGINT, ['notnull' => false]);
			$t->setPrimaryKey(['id']);
			$t->addUniqueIndex(['user_id', 'ext_id'], 'st_games_uext');
			$t->addIndex(['user_id', 'played_at'], 'st_games_user');
		}

		if (!$schema->hasTable('st_bots')) {
			$t = $schema->createTable('st_bots');
			$t->addColumn('id', Types::BIGINT, ['autoincrement' => true, 'notnull' => true, 'unsigned' => true]);
			$t->addColumn('user_id', Types::STRING, ['length' => 64, 'notnull' => true]);
			$t->addColumn('site', Types::STRING, ['length' => 16, 'notnull' => true]);
			$t->addColumn('name', Types::STRING, ['length' => 40, 'notnull' => true]);
			$t->addColumn('status', Types::STRING, ['length' => 16, 'notnull' => true]);
			$t->addColumn('progress', Types::INTEGER, ['notnull' => false, 'default' => 0]);
			$t->addColumn('msg', Types::STRING, ['length' => 255, 'notnull' => false]);
			$t->addColumn('job', Types::STRING, ['length' => 64, 'notnull' => false]);
			$t->addColumn('profile', Types::TEXT, ['notnull' => false]);
			$t->addColumn('book', Types::TEXT, ['notnull' => false]);
			$t->addColumn('created', Types::BIGINT, ['notnull' => false]);
			$t->addColumn('updated', Types::BIGINT, ['notnull' => false]);
			$t->setPrimaryKey(['id']);
			$t->addIndex(['user_id'], 'st_bots_user');
		}

		if (!$schema->hasTable('st_puzzles')) {
			$t = $schema->createTable('st_puzzles');
			$t->addColumn('id', Types::STRING, ['length' => 12, 'notnull' => true]);
			$t->addColumn('fen', Types::STRING, ['length' => 100, 'notnull' => true]);
			$t->addColumn('moves', Types::STRING, ['length' => 255, 'notnull' => true]);
			$t->addColumn('rating', Types::INTEGER, ['notnull' => true]);
			$t->addColumn('themes', Types::STRING, ['length' => 255, 'notnull' => false]);
			$t->setPrimaryKey(['id']);
			$t->addIndex(['rating'], 'st_puzzles_rating');
		}

		if (!$schema->hasTable('st_pres')) {
			$t = $schema->createTable('st_pres');
			$t->addColumn('id', Types::BIGINT, ['autoincrement' => true, 'notnull' => true, 'unsigned' => true]);
			$t->addColumn('user_id', Types::STRING, ['length' => 64, 'notnull' => true]);
			$t->addColumn('pid', Types::STRING, ['length' => 12, 'notnull' => true]);
			$t->addColumn('ok', Types::SMALLINT, ['notnull' => true, 'default' => 0]);
			$t->addColumn('help', Types::SMALLINT, ['notnull' => true, 'default' => 0]);
			$t->addColumn('ts', Types::BIGINT, ['notnull' => false]);
			$t->setPrimaryKey(['id']);
			$t->addUniqueIndex(['user_id', 'pid'], 'st_pres_up');
		}
		return $schema;
	}
}
