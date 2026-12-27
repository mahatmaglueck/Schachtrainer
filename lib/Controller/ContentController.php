<?php
declare(strict_types=1);
namespace OCA\Schachtrainer\Controller;

use OCA\Schachtrainer\AppInfo\Application;
use OCP\AppFramework\Controller;
use OCP\AppFramework\Http\Attribute\FrontpageRoute;
use OCP\AppFramework\Http\Attribute\NoAdminRequired;
use OCP\AppFramework\Http\Attribute\UserRateLimit;
use OCP\AppFramework\Http\JSONResponse;
use OCP\Group\ISubAdmin;
use OCP\IDBConnection;
use OCP\IGroupManager;
use OCP\IRequest;
use OCP\IUserSession;

final class ContentController extends Controller {
 public function __construct(IRequest $request,private IUserSession $session,private IDBConnection $db,
  private IGroupManager $groups,private ISubAdmin $sub) {
  parent::__construct(Application::APP_ID,$request);
 }
 private function scopes(): array {
  $u=$this->session->getUser();
  $admin=$this->groups->isAdmin($u->getUID());
  $read=['@'];$write=[];
  foreach ($this->groups->getUserGroups($u) as $g) $read[]='g:'.$g->getGID();
  foreach ($this->sub->getSubAdminsGroups($u) as $g) $write[]='g:'.$g->getGID();
  return [array_values(array_unique(array_merge($read,$write))),$write,$admin];
 }
 private function response(array $body,int $status=200): JSONResponse {
  $r=new JSONResponse($body,$status);$r->addHeader('Cache-Control','private, no-store');return $r;
 }
 #[NoAdminRequired]
 #[FrontpageRoute(verb:'GET',url:'/api/content')]
 public function read(string $key=''): JSONResponse {
  [$read,$write,$admin]=$this->scopes();
  $q=$this->db->getQueryBuilder();
  $q->select('id','scope_id','content_key','position','report','annotation','revision','created','version')->from('st_content');
  if ($key!=='') {
   $q->where($q->expr()->eq('content_key',$q->createNamedParameter($key)));
  } elseif (!$admin&&!$write) return $this->response(['items'=>[],'groups'=>$read]);
  if (!$admin) $q->andWhere($q->expr()->in('scope_id',$q->createNamedParameter($key===''?$write:$read,\OCP\DB\QueryBuilder\IQueryBuilder::PARAM_STR_ARRAY)));
  $items=[];
  $result=$q->orderBy('id','DESC')->setMaxResults(200)->executeQuery();
  while ($row=$result->fetch()) {
   $edit=$admin||in_array($row['scope_id'],$write,true);
   if (!$edit) {
    if ($row['annotation']==='') continue;
    unset($row['report'],$row['position'],$row['revision']);
   }
   $items[]=$row+['edit'=>$edit];
  }
  $result->closeCursor();
  return $this->response(['groups'=>$read,'items'=>$items,'manage'=>$admin||count($write)>0]);
 }
 #[NoAdminRequired]
 #[UserRateLimit(limit:20,period:3600)]
 #[FrontpageRoute(verb:'POST',url:'/api/content')]
 public function report(string $scope,string $fen,string $move,string $text,string $version): JSONResponse {
  [$read]=$this->scopes();
  if (!in_array($scope,$read,true)) return $this->response([],403);
  if (strlen($scope)>128||strlen($text)>4096||strlen($fen)>120||!preg_match('/^[0-9.]{1,24}$/D',$version)
    ||!preg_match('/^[a-h][1-8][a-h][1-8][qrbn]?$/D',$move)||!preg_match('#^[1-8pnbrqkPNBRQK/]+ [wb] [KQkq-]+ [a-h1-8-]+ [0-9]+ [0-9]+$#D',$fen))
   return $this->response([],400);
  $q=$this->db->getQueryBuilder();$q->insert('st_content');
  foreach (['scope_id'=>$scope,'content_key'=>implode(' ',array_slice(explode(' ',$fen),0,4)).' '.$move,
   'report'=>$text,'version'=>$version,'position'=>$fen,'created'=>time(),'annotation'=>'','revision'=>bin2hex(random_bytes(12))] as $k=>$v)
   $q->setValue($k,$q->createNamedParameter($v));
  $q->executeStatement();return $this->response(['ok'=>true]);
 }
 #[NoAdminRequired]
 #[FrontpageRoute(verb:'PUT',url:'/api/content')]
 public function annotate(int $id,string $scope,string $revision,string $text): JSONResponse {
  [, $write,$admin]=$this->scopes();
  if (!$admin&&!in_array($scope,$write,true))return $this->response([],403);
  if (strlen($text)>2048)return $this->response([],400);
  $q=$this->db->getQueryBuilder();
  $q->update('st_content')->set('annotation',$q->createNamedParameter(trim($text)))
   ->set('revision',$q->createNamedParameter(bin2hex(random_bytes(12))));
  foreach (['id'=>$id,'scope_id'=>$scope,'revision'=>$revision] as $k=>$v)
   $q->andWhere($q->expr()->eq($k,$q->createNamedParameter($v)));
  return $q->executeStatement()===1?$this->response(['ok'=>true]):$this->response([],409);
 }
}
