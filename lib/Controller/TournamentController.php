<?php
declare(strict_types=1);

namespace OCA\Schachtrainer\Controller;

use OCA\Schachtrainer\AppInfo\Application;
use OCA\Schachtrainer\Service\Tournament;
use OCA\Schachtrainer\Service\TournamentArchive;
use OCP\AppFramework\Controller;
use OCP\AppFramework\Http\Attribute\FrontpageRoute;
use OCP\AppFramework\Http\Attribute\NoAdminRequired;
use OCP\AppFramework\Http\Attribute\PublicPage;
use OCP\AppFramework\Http\Attribute\NoCSRFRequired;
use OCP\AppFramework\Http\DataDisplayResponse;
use OCP\AppFramework\Http\EmptyContentSecurityPolicy;
use OCP\AppFramework\Http\JSONResponse;
use OCP\IDBConnection;
use OCP\IRequest;
use OCP\IURLGenerator;
use OCP\IUserSession;
use OCP\Util;

final class TournamentController extends Controller {
    private const TABLE = 'st_tournaments';

    public function __construct(IRequest $request, private IURLGenerator $urls, private IUserSession $session,
        private IDBConnection $db, private Tournament $tournament, private TournamentArchive $archive) {
        parent::__construct(Application::APP_ID, $request);
    }

    #[NoAdminRequired]
    #[NoCSRFRequired]
    #[FrontpageRoute(verb: 'GET', url: '/turnier')]
    public function index(): DataDisplayResponse {
        return $this->page(false);
    }

    #[PublicPage]
    #[NoCSRFRequired]
    #[FrontpageRoute(verb: 'GET', url: '/turnier/gast')]
    public function guest(): DataDisplayResponse {
        return $this->page(true);
    }

    private function page(bool $guest): DataDisplayResponse {
        $nonce=base64_encode(random_bytes(18));
        $cfg = [
            'guest'=>$guest,
            'api'=>$this->urls->linkToRoute('schachtrainer.tournament.'.($guest?'play':'manage')),
            'rt'=>$guest ? '' : Util::callRegister(),
            'join'=>$this->urls->linkToRoute('schachtrainer.tournament.guest'),
            'home'=>$this->urls->linkToRoute('schachtrainer.page.index'),
            'img'=>$this->urls->linkTo(Application::APP_ID,'img/hero/dorf4.jpg'),
        ];
        if (!$guest) {
            // Ablage in Nextcloud nur für die Leitung.
            $cfg['archive'] = $this->urls->linkToRoute('schachtrainer.tournament.archive');
            $cfg['files'] = $this->urls->linkToRoute('files.view.index');
        }
        $html = strtr(file_get_contents(__DIR__.'/../../templates/turnier.html'), [
            '__NONCE__'=>$nonce,
            '__CONFIG__'=>json_encode($cfg, JSON_HEX_TAG|JSON_THROW_ON_ERROR),
        ]);
        $csp = new EmptyContentSecurityPolicy();
        // Nextcloud 35 benötigt auch mit Nonce eine initialisierte Liste der Skriptquellen.
        $csp->addAllowedScriptDomain("'self'");
        $csp->useJsNonce($nonce);
        $csp->allowInlineStyle(true);
        $csp->addAllowedImageDomain("'self'");
        $csp->addAllowedConnectDomain("'self'");
        $csp->addAllowedFrameAncestorDomain("'self'");
        $r = new DataDisplayResponse($html,200,['Content-Type'=>'text/html; charset=utf-8',
            'Cache-Control'=>'no-store','Referrer-Policy'=>'no-referrer']);
        $r->setContentSecurityPolicy($csp);
        return $r;
    }

    #[NoAdminRequired]
    #[FrontpageRoute(verb: 'POST', url: '/turnier/leitung')]
    public function manage(): JSONResponse {
        $uid = $this->session->getUser()?->getUID();
        if (!$uid) {
            return new JSONResponse(['error'=>'expired'],403);
        }
        return $this->run(hash('sha256',$uid));
    }

    // Der Gastzugang nutzt ausschließlich ein eigenes Zufallsticket, nie die Nextcloud-Sitzung.
    #[PublicPage]
    #[NoCSRFRequired]
    #[FrontpageRoute(verb: 'POST', url: '/turnier/spiel')]
    public function play(): JSONResponse {
        return $this->run(null);
    }

    /**
     * Speichert eine Datei der Turnierablage (Zusammenfassung, Rangliste, Urkunden) im Ordner
     * Schachtrainer/Turniere/<Datum_Zeit_Titel>_Dokumente der angemeldeten Leitung.
     */
    #[NoAdminRequired]
    #[FrontpageRoute(verb: 'POST', url: '/turnier/ablage')]
    public function archive(string $file = ''): JSONResponse {
        $uid = $this->session->getUser()?->getUID();
        if (!$uid) {
            return new JSONResponse(['error'=>'expired'],403);
        }
        if ($this->request->getHeader('X-Tournament')!=='1') {
            return new JSONResponse(['error'=>'invalid'],400);
        }
        $q = $this->db->getQueryBuilder();
        $q->select('payload')->from(self::TABLE)
            ->where($q->expr()->eq('owner_hash',$q->createNamedParameter(hash('sha256',$uid))));
        $result = $q->executeQuery();
        $row = $result->fetch();
        $result->closeCursor();
        if (!$row) {
            return new JSONResponse(['error'=>'unfinished'],409);
        }
        $s = json_decode($row['payload'],true,32,JSON_THROW_ON_ERROR) + Tournament::fresh();
        $data = (string)file_get_contents('php://input',false,null,0,TournamentArchive::MAX_BYTES+1);
        try {
            $path = $this->archive->save($uid, $s, $file, $data);
        } catch (\DomainException $e) {
            return new JSONResponse(['error'=>$e->getMessage()],$e->getCode() ?: 400);
        }
        return new JSONResponse(['path'=>$path],200,['Cache-Control'=>'no-store']);
    }

    private function run(?string $owner): JSONResponse {
        $raw = file_get_contents('php://input',false,null,0,16385);
        $in = json_decode($raw, true, 12);
        if (!is_array($in) || strlen($raw)>16384 || $this->request->getHeader('X-Tournament')!=='1') {
            return new JSONResponse(['error'=>'invalid'],400);
        }
        $id = $owner ?? ($in['room'] ?? '');
        if (!$owner && (!is_string($id) || !preg_match('/^[a-f0-9]{32}$/D',$id))) {
            return new JSONResponse(['error'=>'expired'],403);
        }
        // Optimistische Sperre, damit gleichzeitige Züge und Beitritte einander nicht überschreiben.
        for ($i=0; $i<5; $i++) {
            $q = $this->db->getQueryBuilder();
            $q->select('room','payload','revision')->from(self::TABLE)
                ->where($q->expr()->eq($owner ? 'owner_hash':'room',$q->createNamedParameter($id)));
            $result=$q->executeQuery();
            $row=$result->fetch();
            $result->closeCursor();
            if (!$row) {
                if (!$owner) {
                    return new JSONResponse(['error'=>'expired'],403);
                }
                $q=$this->db->getQueryBuilder();
                try {
                    $q->insert(self::TABLE)->values([
                        'room'=>$q->createNamedParameter(bin2hex(random_bytes(16))),
                        'owner_hash'=>$q->createNamedParameter($owner),
                        'payload'=>$q->createNamedParameter(json_encode(Tournament::fresh(), JSON_THROW_ON_ERROR)),
                    ])->executeStatement();
                } catch (\OCP\DB\Exception $e) {
                    if ($e->getReason()!==\OCP\DB\Exception::REASON_UNIQUE_CONSTRAINT_VIOLATION) {
                        throw $e;
                    }
                }
                continue;
            }
            $s=json_decode($row['payload'],true,32,JSON_THROW_ON_ERROR);
            $before=$s;
            try {
                $out=$this->tournament->handle($s,$owner!==null,$in,(int)floor(microtime(true)*1000));
            } catch (\DomainException $e) {
                return new JSONResponse(['error'=>$e->getMessage()],$e->getCode());
            }
            if ($before!==$s) {
                $q=$this->db->getQueryBuilder();
                $changed=$q->update(self::TABLE)
                    ->set('payload',$q->createNamedParameter(json_encode($s, JSON_THROW_ON_ERROR)))
                    ->set('revision',$q->createNamedParameter((int)$row['revision']+1))
                    ->where($q->expr()->eq('room',$q->createNamedParameter($row['room'])))
                    ->andWhere($q->expr()->eq('revision',$q->createNamedParameter($row['revision'])))
                    ->executeStatement();
                if (!$changed) {
                    continue;
                }
            }
            return new JSONResponse($out+['room'=>$row['room']],200,['Cache-Control'=>'no-store']);
        }
        return new JSONResponse(['error'=>'changed'],409);
    }
}
