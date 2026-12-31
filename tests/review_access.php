<?php
// Isolierter Test des echten Controllers mit speicherinternen Nextcloud-Doubles.
declare(strict_types=1);
namespace OCP\AppFramework {
	class Controller { public function __construct(...$args) {} }
}
namespace OCP\AppFramework\Http {
	class JSONResponse {
		public function __construct(public array $data, public int $status) {}
		public function addHeader(...$args) {}
	}
}
namespace OCA\Schachtrainer\AppInfo { class Application { const APP_ID = 'schachtrainer'; } }
namespace OCA\Schachtrainer\Service {
	class Matches {
		public array $match = ['status'=>'active','white'=>'a','black'=>'b','uci'=>'e2e4','result'=>'1-0'];
		public function name($id) {return $id;}
		public function get($id) {return $this->match;}
		public function isPlayer($m,$uid) {return in_array($uid,[$m['white'],$m['black']],true);}
	}
}
namespace OCP {
	class IRequest {}
	class IUserSession {
		public function __construct(public string $uid) {}
		public function getUser(){return $this;}
		public function getUID(){return $this->uid;}
		public function isEnabled(){return true;}
	}
	class IUserManager {public function get($id){return new IUserSession($id);}}
	class IConfig {public function getAppValue(...$args){return 'yes';}}
	class IGroupManager {
		public bool $split=false;
		public function getUserGroupIds($u){return [$this->split?$u->uid:'group'];}
	}
	class IURLGenerator {public function linkToRouteAbsolute($route,$args){return '?'.http_build_query($args);}}
	class IDBConnection {
		public array $tables=['st_game_notes'=>[],'st_game_shares'=>[]];
		public function getQueryBuilder(){return new DB\QueryBuilder\IQueryBuilder($this);}
	}
}
namespace OCP\DB\QueryBuilder {
	class IQueryBuilder {
		const PARAM_INT=1,PARAM_STR=2;
		private string $table,$op;
		private array $filters=[],$data=[];
		public function __construct(private $db){}
		public function select(...$args){return $this;}
		public function from($table){$this->table=$table;return $this;}
		public function expr(){return $this;}
		public function eq($field,$v){return [$field=>$v];}
		public function createNamedParameter($v,...$args){return $v;}
		public function where($cond){return $this->andWhere($cond);}
		public function andWhere($cond){$this->filters+=$cond;return $this;}
		public function executeQuery(){return $this;}
		public function fetchAll(){return array_filter($this->db->tables[$this->table],fn($r)=>!array_diff_assoc($this->filters,$r));}
		public function fetch(){return array_values($this->fetchAll())[0]??false;}
		public function insert($t){$this->op='insert';return $this->from($t);}
		public function update($t){$this->op='update';return $this->from($t);}
		public function delete($t){$this->op='delete';return $this->from($t);}
		public function values($v){$this->data=$v;}
		public function set($k,$v){$this->data[$k]=$v;}
		public function executeStatement(){
			if($this->op==='insert'){$this->db->tables[$this->table][]=$this->data;return;}
			foreach($this->fetchAll() as $i=>$row){
				if($this->op==='delete')unset($this->db->tables[$this->table][$i]);
				else $this->db->tables[$this->table][$i]=$this->data+$row;
			}
		}
	}
}
namespace OCA\Schachtrainer\Controller {
	use OCA\Schachtrainer\Service\Matches;
	use OCP\{IDBConnection,IUserSession,IRequest,IUserManager,IGroupManager,IConfig,IURLGenerator};
	function file_get_contents(...$args){return json_encode($GLOBALS['body']);}
	function verify($ok,$msg){if(!$ok)throw new \RuntimeException($msg);}
	require __DIR__.'/../lib/Service/PgnPosition.php';
	require __DIR__.'/../lib/Service/MatchRules.php';
	require __DIR__.'/../lib/Controller/ReviewController.php';
	$db=new IDBConnection();$m=new Matches();$groups=new IGroupManager();
	$ctrl=fn($id)=>new ReviewController(new IRequest(),new IUserSession($id),$db,$m,new IUserManager(),$groups,new IConfig(),new IURLGenerator());
	$a=$ctrl('a');$b=$ctrl('b');$c=$ctrl('c');
	$db->tables['st_games']=[['id'=>1,'user_id'=>'a','white'=>'a','black'=>'hidden','my_color'=>'w','result'=>'1-0','uci'=>'e2e4 c7c5','pgn'=>'private']];
	verify($a->read('match-1')->status===404,'running');
	verify($c->journal('match-1')->status===404,'no outsider journal');
	$body=['action'=>'save','revision'=>$a->journal('match-1')->data['revision'],'text'=>'personal','ply'=>1];
	verify($a->write('match-1')->status===200 && !$b->journal('match-1')->data['notes'],'private match');
	$body['action']='share';
	verify($a->write('match-1')->status===409,'no live review share');
	$m->match['uci']='e2e4 c7c5';
	verify($a->journal('match-1')->data['notes'][1]==='personal','note survives reply');
	$m->match['status']='done';
	verify($a->read('match-1')->data['notes'][1]==='personal','note in review');
	$body=['action'=>'delete','revision'=>$a->read('match-1')->data['revision'],'ply'=>1];
	verify($a->write('match-1')->status===200,'remove note');
	verify($b->read('game-1')->status===404,'owner');
	$m->match['status']='done';
	verify($a->read('match-1')->status===200 && $c->read('match-1')->status===404,'finished');
	verify($a->read('match-1')->data['fen']==='','normal start');
	$m->match['neun']=0;
	verify($a->read('match-1')->data['fen']==='bbqnnrkr/pppppppp/8/8/8/8/PPPPPPPP/BBQNNRKR w KQkq - 0 1','Schach960');
	unset($m->match['neun']);
	$key='game-1';$revision=$a->read($key)->data['revision'];
	$body=['action'=>'save','revision'=>$revision,'text'=>'private','ply'=>3];
	verify($a->write($key)->status===400,'bounds');
	$body['ply']=2;
	verify($a->write($key)->status===200 && $a->read($key)->data['notes'][2]==='private','save');
	verify(!$a->read('match-1')->data['notes'],'source');
	$body=['action'=>'share','revision'=>$revision,'ply'=>2,'recipient'=>'b','text'=>'why?'];
	$ref=$a->write($key)->data['ref'];
	$read=$b->shared($ref);
	verify($read->status===200 && $read->data['question']==='why?' && $read->data['ply']===2,'read');
	verify(!preg_match('/private|hidden|notes|pgn/',json_encode($read->data)),'no metadata');
	verify($c->shared($ref)->status===404,'forward');
	$groups->split=true;
	verify($b->shared($ref)->status===404 && $a->write($key)->status===403,'groups');
	$groups->split=false;
	$db->tables['st_games'][0]['uci']='d2d4';
	verify($b->shared($ref)->status===404,'changed moves');
	$db->tables['st_games'][0]['uci']='e2e4 c7c5';
	$body=['action'=>'revoke','revision'=>$revision,'ply'=>2,'ref'=>$ref];
	verify($a->write($key)->status===200 && $b->shared($ref)->status===404,'revoked');
	echo "PASS review access\n";
}
