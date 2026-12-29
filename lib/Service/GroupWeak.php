<?php

declare(strict_types=1);

namespace OCA\Schachtrainer\Service;

use OCP\DB\QueryBuilder\IQueryBuilder;
use OCP\ICache;
use OCP\ICacheFactory;
use OCP\IDBConnection;

/**
 * Dozenten-Bereich: welche Taktikthemen einer ganzen Gruppe schwerfallen. Heraus gehen nur Werte der Gruppe, nie die von Einzelnen:
 * Ein Thema zählt erst, wenn genug Leute es genug geübt haben. Jede Person zählt gleich viel, der Wert ist auf Zehntel gerundet
 * und steht einen Tag lang fest. So verrät er auch dann nichts, wenn gerade jemand etwas gelöst hat.
 */
class GroupWeak {
	/** So viele Personen müssen ein Thema geübt haben, und so oft jede davon. */
	public const PEOPLE = 5;
	public const TRIES = 3;
	private const DAYS = 90;
	/** Ab sieben von zehn gelösten Aufgaben ist ein Thema keine Schwäche mehr. */
	private const HARD = 0.7;
	private const SHOW = 3;
	private ICache $cache;

	public function __construct(private IDBConnection $db, private Groups $groups, ICacheFactory $caches) {
		$this->cache = $caches->createDistributed('schachtrainer-gruppe');
	}

	/**
	 * Für jede eigene Gruppe höchstens drei Themen, das schwerste zuerst. weak ist null, solange zu wenige genug geübt haben.
	 * @return list<array{id:string,weak:?list<array{item:string,of10:int}>}>
	 */
	public function all(string $uid): array {
		return array_map(function (array $g) use ($uid): array {
			$key = md5($uid . "\n" . $g['id']);
			$known = $this->cache->get($key);
			if (!is_array($known)) {
				$known = ['weak' => $this->weak(array_values(array_diff(array_column($g['members'], 'uid'), [$uid])))];
				$this->cache->set($key, $known, 86400);
			}
			return ['id' => $g['id'], 'weak' => $known['weak']];
		}, $this->groups->list($uid));
	}

	/** @param list<string> $people */
	private function weak(array $people): ?array {
		if (count($people) < self::PEOPLE) {
			return null;
		}
		$rates = [];
		foreach (array_chunk($people, 50) as $part) {
			$sum = [];
			$q = $this->db->getQueryBuilder();
			$q->select('p.user_id', 'p.ok', 'p.help', 'z.themes')->from('st_pres', 'p')
				->innerJoin('p', 'st_puzzles', 'z', $q->expr()->eq('p.pid', 'z.id'))
				->where($q->expr()->in('p.user_id', $q->createNamedParameter($part, IQueryBuilder::PARAM_STR_ARRAY)))
				->andWhere($q->expr()->gte('p.ts', $q->createNamedParameter(time() - self::DAYS * 86400, IQueryBuilder::PARAM_INT)));
			foreach ($q->executeQuery()->fetchAll() as $r) {
				foreach (array_unique(explode(' ', (string)$r['themes'])) as $t) {
					$sum[$t]['u' . $r['user_id']][] = (int)$r['ok'] && !(int)$r['help'] ? 1 : 0;
				}
			}
			foreach ($sum as $t => $by) {
				foreach ($by as $tries) {
					if (count($tries) >= self::TRIES) {
						$rates[$t][] = array_sum($tries) / count($tries);
					}
				}
			}
		}
		// „Endspiel“ und „Eröffnung“ sind Spielabschnitte. Als Taktikaufgabe kann der Dozent sie nicht geben.
		$rates = array_filter(array_intersect_key($rates, array_diff_key(Puzzles::THEMES, ['endgame' => 1, 'opening' => 1])), fn (array $r) => count($r) >= self::PEOPLE);
		if (!$rates) {
			return null;
		}
		$rates = array_filter(array_map(fn (array $r) => array_sum($r) / count($r), $rates), fn (float $r) => $r < self::HARD);
		uksort($rates, fn (string $a, string $b) => [$rates[$a], $a] <=> [$rates[$b], $b]);
		$out = [];
		foreach (array_slice($rates, 0, self::SHOW, true) as $t => $r) {
			// „0 von 10“ hieße: niemand. Das wäre doch wieder eine Aussage über jede einzelne Person.
			$out[] = ['item' => $t, 'of10' => max(1, (int)round($r * 10))];
		}
		return $out;
	}
}
