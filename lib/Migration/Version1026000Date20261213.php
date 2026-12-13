<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Migration;

use Closure;
use OCP\DB\ISchemaWrapper;
use OCP\DB\Types;
use OCP\Migration\IOutput;
use OCP\Migration\SimpleMigrationStep;

class Version1026000Date20261213 extends SimpleMigrationStep {
    public function changeSchema(IOutput $output, Closure $schemaClosure, array $options): ?ISchemaWrapper {
        $schema = $schemaClosure();
        if ($schema->hasTable('st_tournaments')) {
            return null;
        }
        $t = $schema->createTable('st_tournaments');
        $t->addColumn('room', Types::STRING, ['length' => 32, 'notnull' => true]);
        $t->addColumn('owner_hash', Types::STRING, ['length' => 64, 'notnull' => true]);
        $t->addColumn('revision', Types::BIGINT, ['notnull' => true, 'default' => 0]);
        $t->addColumn('payload', Types::TEXT, ['notnull' => true]);
        $t->setPrimaryKey(['room']);
        $t->addUniqueIndex(['owner_hash'], 'st_tournament_owner');
        return $schema;
    }
}
