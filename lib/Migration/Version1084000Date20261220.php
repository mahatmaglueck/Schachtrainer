<?php
declare(strict_types=1);
namespace OCA\Schachtrainer\Migration;

use Closure;
use OCP\DB\ISchemaWrapper;
use OCP\DB\Types;
use OCP\Migration\IOutput;
use OCP\Migration\SimpleMigrationStep;

class Version1084000Date20261220 extends SimpleMigrationStep {
 public function changeSchema(IOutput $output, Closure $schemaClosure, array $options): ?ISchemaWrapper {
  $s=$schemaClosure();
  if ($s->hasTable('st_content')) return null;
  $t=$s->createTable('st_content');
  $t->addColumn('id',Types::BIGINT,['autoincrement'=>true,'notnull'=>true]);
  foreach (['scope_id','content_key','revision','version'] as $name) {
   $t->addColumn($name,Types::STRING,['length'=>128,'notnull'=>true]);
  }
  foreach (['position','report','annotation'] as $name) {
   $t->addColumn($name,Types::TEXT,['notnull'=>true]);
  }
  $t->addColumn('created',Types::BIGINT,['notnull'=>true]);
  $t->setPrimaryKey(['id']);
  $t->addIndex(['scope_id','content_key'],'st_content_lookup');
  return $s;
 }
}
