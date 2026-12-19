<?php
declare(strict_types=1);

namespace OCA\Schachtrainer\Controller;

use OCA\Schachtrainer\AppInfo\Application;
use OCA\Schachtrainer\Service\Matches;
use OCA\Schachtrainer\Service\PgnArchive;
use OCP\AppFramework\Controller;
use OCP\AppFramework\Http\Attribute\FrontpageRoute;
use OCP\AppFramework\Http\Attribute\NoAdminRequired;
use OCP\AppFramework\Http\JSONResponse;
use OCP\DB\QueryBuilder\IQueryBuilder;
use OCP\IDBConnection;
use OCP\IRequest;
use OCP\IUserSession;

final class ArchiveController extends Controller {
	public function __construct(IRequest $request, private IUserSession $session, private PgnArchive $archive,
		private Matches $matches, private IDBConnection $db, private \Psr\Log\LoggerInterface $logger) {
		parent::__construct(Application::APP_ID, $request);
	}

	#[NoAdminRequired]
	#[FrontpageRoute(verb: 'POST', url: '/api/archive')]
	public function sync(int $after = 0, bool $games = true, int $only = 0): JSONResponse {
		$uid = $this->session->getUser()?->getUID() ?? '';
		if ($uid === '') {
			return new JSONResponse([], 403);
		}
		try {
			$more = $games && $this->archive->batch($uid);
			$list = [];
			$next = -1;
			if ($after >= 0) {
				$q = $this->db->getQueryBuilder();
				$q->select('*')->from('st_matches')
					->where($q->expr()->orX($q->expr()->eq('white',$q->createNamedParameter($uid)), $q->expr()->eq('black',$q->createNamedParameter($uid))))
					->andWhere($q->expr()->gt('id',$q->createNamedParameter($after, IQueryBuilder::PARAM_INT)))
					->orderBy('id','ASC')->setMaxResults(20);
				if ($only > 0) {
					$q->andWhere($q->expr()->eq('id',$q->createNamedParameter($only, IQueryBuilder::PARAM_INT)));
				}
				$rows = $q->executeQuery()->fetchAll();
				$checked = [];
				foreach ($rows as $m) {
					if (!$this->matches->isPlayer($m, $uid) || !in_array($m['status'], ['active','done'], true)
						|| in_array($m['reason'] ?? '', ['expired','withdrawn'], true)) {
						continue;
					}
					$folder = 'Partien/' . gmdate('Y/m', (int)$m['created']);
					$checked[$folder] ??= $this->archive->folder($uid, $folder);
					$file = 'Match-'.(int)$m['id'].'.pgn';
					if ($checked[$folder]->nodeExists($file)) {
						try {
							$this->archive->checkAccess($uid, $checked[$folder]->get($file));
						} catch (\DomainException $e) {
							continue;
						}
					}
					$list[] = array_intersect_key($this->matches->view($m, $uid),
						array_flip(['id','created','rev','white','black','uci','result','status']));
				}
				if (count($rows) === 20) {
					$next = (int)end($rows)['id'];
				}
			}
			return new JSONResponse(['more'=>$more,'next'=>$next,'matches'=>$list]);
		} catch (\Throwable $e) {
			$code = match (true) {
				$e instanceof \DomainException => 'private',
				$e instanceof \OCP\Files\NotPermittedException => 'write',
				$e instanceof \OCP\Files\NotEnoughSpaceException => 'space',
				$e instanceof \OCP\Lock\LockedException => 'locked',
				default => 'pending',
			};
			$this->logger->warning('PGN-Archivierung unterbrochen', [
				'app'=>Application::APP_ID, 'reason'=>$code, 'exception'=>$e,
			]);
			return new JSONResponse(['detail'=>'archive.'.$code], $code === 'locked' ? 423 : 409);
		}
	}
}
