<?php
declare(strict_types=1);

namespace OCP\DB\QueryBuilder {
	class IQueryBuilder { const PARAM_INT=1; }
}
namespace OCP {
	class IConfig {
		public int $cursor=0;
		function getUserValue(...$args){return $args[2]==='timezone'?'UTC':$this->cursor;}
		function setUserValue($id,$app,$key,$value){$this->cursor=(int)$value;}
	}
	class IDBConnection {
		public array $rows=[];
		function __call($name,$args){return $this;}
		function fetchAll(){return $this->rows;}
	}
}
namespace OCP\Share {
	class IManager {
		public array $access=[];
		function getAccessList(...$args){return $this->access;}
	}
}
namespace OCP\Files {
	class Node {
		function getStorage(){return $this;}
		function getId(){return 'home';}
		function getOwner(){return $this;}
		function getUID(){return 'rene';}
		function isShared(){return false;}
	}
	class File extends Node {
		function __construct(public string $content) {}
		function getContent(){return $this->content;}
		function getSize(){return strlen($this->content);}
		function getEtag(){return md5($this->content);}
		function putContent($content){$this->content=$content;}
	}
	class Folder extends Node {
		public array $entries=[];
		function nodeExists($path){return isset($this->entries[$path]);}
		function newFolder($path){return $this->entries[$path]=new Folder();}
		function get($path){return $this->entries[$path];}
		function newFile($path,$content){$this->entries[$path]=new File($content);}
	}
	class IRootFolder extends Folder {
		function getUserFolder($uid){return $this;}
	}
}
namespace {
	use OCA\Schachtrainer\Service\PgnArchive;
	require __DIR__.'/../lib/Service/PgnPosition.php';
	require __DIR__.'/../lib/Service/MatchRules.php';
	require __DIR__.'/../lib/Service/PgnArchive.php';
	$root=new \OCP\Files\IRootFolder();
	$db=new \OCP\IDBConnection();
	$c=new \OCP\IConfig();
	$shares=new \OCP\Share\IManager();
	$a=new PgnArchive($root,$db,$c,$shares);
	$row=['id'=>1,'source'=>'trainer','user_id'=>'rene','pgn'=>'1. e4 {Plan} *','white'=>'A','black'=>'B','played_at'=>1767225600];
	$db->rows=[$row,['id'=>2,'source'=>'pgn']+$row,['id'=>3,'user_id'=>'anna']+$row];
	$a->batch('rene');
	$dir=$a->folder('rene','Partien/2026/01');
	$name=basename(PgnArchive::path($row));
	if (count($dir->entries)!==1 || $dir->entries[$name]->content!==$row['pgn'] || $c->cursor!==3 || count($a->folder('rene','Importe/2026/01')->entries)!==1) {
		throw new RuntimeException('Falsche Zuordnung');
	}
	$legacy=basename(PgnArchive::path($row,null,true));
	unset($dir->entries[$name]);
	$dir->newFile($legacy,'1. e4 {eigene Notiz} *');
	$a->batch('rene');
	if ($dir->nodeExists($name) || $dir->get($legacy)->getContent()!=='1. e4 {eigene Notiz} *') throw new RuntimeException('Alte PGN dupliziert');
	unset($dir->entries[$legacy]);
	$dir->entries[$name]='manuell';
	$a->batch('rene');
	if ($dir->entries[$name]!=='manuell') throw new RuntimeException('Änderung überschrieben');
	foreach ([['public'=>true],['users'=>['rene','anna']],['remote'=>true],['mail'=>['example']]] as $access) {
		$shares->access=$access;
		$db->rows=[['id'=>4]+$row];
		try { $a->batch('rene'); } catch (DomainException $e) { if ($c->cursor===3) continue; }
		throw new RuntimeException('Unzulässige Freigabe');
	}
	$shares->access=[];
	$m=['id'=>9,'created'=>1767225600,'status'=>'active'];
	$head=PgnArchive::header($m,'A','B');
	$neun=PgnArchive::header($m+['neun'=>959],'A','B');
	if (str_contains($head,'FEN') || PgnArchive::header($m+['neun'=>518],'A','B')!==$head || !str_contains($neun,"[Variant \"Chess960\"]\n[SetUp \"1\"]\n[FEN \"rkrnnqbb/pppppppp/8/8/8/8/PPPPPPPP/RKRNNQBB w KQkq - 0 1\"]")) throw new RuntimeException('Schach960');
	$a->saveMatch('rene',$m,$head,'');
	$a->saveMatch('rene',$m,$head,'1. e4');
	$f=$dir->get('2026_01_01_00_00 Match-9.pgn');
	$expected=$head."[Result \"*\"]\n\n1. e4 *\n";
	if ($f->content!==$expected) throw new RuntimeException('Fortsetzung');
	$a->saveMatch('rene',$m,$head,'');
	if ($f->content!==$expected) throw new RuntimeException('Rückschritt');
	$f->content="1. e4 {Plan} *\n";
	$a->saveMatch('rene',$m,$head,'1. e4 e5');
	if ($f->content!=="1. e4 {Plan} *\n") throw new RuntimeException('Externe Änderung');
	$f->content=$expected;
	$m['status']='done';
	$m['result']='0-1';
	$a->saveMatch('rene',$m,$head,'1. e4 e5');
	if ($f->content!==$head."[Result \"0-1\"]\n\n1. e4 e5 0-1\n") throw new RuntimeException('Ergebnis');
	echo "Archiv, Wiederholung, Fremdzugriff und Freigaben OK\n";
}
