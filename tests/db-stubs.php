<?php
declare(strict_types=1);

// Datenbank im Speicher für PHP-Tests: echte Abfragen gegen SQLite statt gegen die Nextcloud.
namespace OCP\DB\QueryBuilder { interface IQueryBuilder { public const PARAM_INT = 1; public const PARAM_STR = 2; public const PARAM_INT_ARRAY = 101; public const PARAM_STR_ARRAY = 102; } }
namespace OCP {
	class IDBConnection {
		public \PDO $pdo;
		public function __construct() { $this->pdo = new \PDO('sqlite::memory:', null, null, [\PDO::ATTR_ERRMODE => \PDO::ERRMODE_EXCEPTION]); }
		public function getQueryBuilder() { return new Query($this->pdo); }
		public function beginTransaction(): void { $this->pdo->beginTransaction(); }
		public function commit(): void { $this->pdo->commit(); }
		public function rollBack(): void { $this->pdo->rollBack(); }
	}
	/** Nur, was Humanness, Champions, Aufgaben, Turniere und das Nachprüfen brauchen. */
	class Query implements DB\QueryBuilder\IQueryBuilder {
		private string $verb = ''; private string $cols = ''; private string $from = ''; private array $where = []; private array $order = [];
		private ?int $max = null; private array $values = []; private array $row = [];
		public function __construct(private \PDO $pdo) {}
		public function select(string ...$c) { $this->verb = 'SELECT'; $this->cols = implode(', ', $c); return $this; }
		public function selectDistinct(string|array $c) { $this->verb = 'SELECT DISTINCT'; $this->cols = implode(', ', (array)$c); return $this; }
		public function from(string $t, string $a = '') { $this->from = trim("$t $a"); return $this; }
		public function leftJoin(string $f, string $t, string $a, string $on) { $this->from .= " LEFT JOIN $t $a ON $on"; return $this; }
		public function innerJoin(string $f, string $t, string $a, string $on) { $this->from .= " JOIN $t $a ON $on"; return $this; }
		public function getLastInsertId(): int { return (int)$this->pdo->lastInsertId(); }
		public function insert(string $t) { $this->verb = 'INSERT'; $this->from = $t; return $this; }
		public function values(array $r) { $this->row = $r; return $this; }
		public function delete(string $t) { $this->verb = 'DELETE'; $this->from = $t; return $this; }
		public function update(string $t) { $this->verb = 'UPDATE'; $this->from = $t; return $this; }
		public function set(string $c, string $p) { $this->row[$c] = $p; return $this; }
		public function expr() { return $this; }
		public function func() { return $this; }
		public function count(string $c): string { return "COUNT($c)"; }
		public function like(string $a, string $b): string { return "$a LIKE $b"; }
		public function notLike(string $a, string $b): string { return "$a NOT LIKE $b"; }
		public function eq(string $a, string $b): string { return "$a = $b"; }
		public function gte(string $a, string $b): string { return "$a >= $b"; }
		public function lt(string $a, string $b): string { return "$a < $b"; }
		public function neq(string $a, string $b): string { return "$a <> $b"; }
		public function isNull(string $a): string { return "$a IS NULL"; }
		public function isNotNull(string $a): string { return "$a IS NOT NULL"; }
		public function gt(string $a, string $b): string { return "$a > $b"; }
		public function orX(string ...$x): string { return '(' . implode(' OR ', $x) . ')'; }
		public function andX(string ...$x): string { return '(' . implode(' AND ', $x) . ')'; }
		public function in(string $a, string $b): string { return "$a IN ($b)"; }
		public function where(string $w) { $this->where = [$w]; return $this; }
		public function andWhere(string $w) { $this->where[] = $w; return $this; }
		public function orderBy(string $c, string $d) { $this->order = ["$c $d"]; return $this; }
		public function addOrderBy(string $c, string $d) { $this->order[] = "$c $d"; return $this; }
		public function setMaxResults(int $n) { $this->max = $n; return $this; }
		public function createNamedParameter($v, int $type = 2): string {
			if (is_array($v)) { return implode(', ', array_map(fn ($x) => $this->createNamedParameter($x), $v)); }
			$k = ':p' . count($this->values); $this->values[$k] = $v; return $k;
		}
		private function go(string $sql): \PDOStatement {
			$s = $this->pdo->prepare($sql);
			foreach ($this->values as $k => $v) { $s->bindValue($k, $v, is_int($v) ? \PDO::PARAM_INT : \PDO::PARAM_STR); }
			$s->execute();
			return $s;
		}
		private function cond(): string { return $this->where ? ' WHERE ' . implode(' AND ', $this->where) : ''; }
		public function executeQuery() {
			$s = $this->go("$this->verb $this->cols FROM $this->from" . $this->cond() . ($this->order ? ' ORDER BY ' . implode(', ', $this->order) : '') . ($this->max ? " LIMIT $this->max" : ''));
			return new class($s) { public function __construct(private \PDOStatement $s) {} public function fetchAll(): array { return $this->s->fetchAll(\PDO::FETCH_ASSOC); } public function fetchOne() { return $this->s->fetchColumn(); } public function fetch() { return $this->s->fetch(\PDO::FETCH_ASSOC); } public function closeCursor(): void {} };
		}
		public function executeStatement(): int {
			if ($this->verb === 'INSERT') { return $this->go("INSERT INTO $this->from (" . implode(', ', array_keys($this->row)) . ') VALUES (' . implode(', ', $this->row) . ')')->rowCount(); }
			if (!$this->where) { throw new \RuntimeException('Ohne Bedingung träfe es alle'); }
			if ($this->verb === 'UPDATE') { return $this->go("UPDATE $this->from SET " . implode(', ', array_map(fn ($c, $p) => "$c = $p", array_keys($this->row), $this->row)) . $this->cond())->rowCount(); }
			return $this->go("DELETE FROM $this->from" . $this->cond())->rowCount();
		}
	}
}
