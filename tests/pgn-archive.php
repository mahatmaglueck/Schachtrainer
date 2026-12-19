<?php
declare(strict_types=1);

namespace OCP\DB\QueryBuilder {
	class IQueryBuilder { const PARAM_INT=1; }
}
namespace OCP {
	class IConfig {
		public int $cursor=0;
		function getUserValue(...$args){return $this->cursor;}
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
	class Folder extends Node {
		public array $entries=[];
		function nodeExists($path){return isset($this->entries[$path]);}
		function newFolder($path){return $this->entries[$path]=new Folder();}
		function get($path){return $this->entries[$path];}
		function newFile($path,$content){$this->entries[$path]=$content;}
	}
	class IRootFolder extends Folder {
		function getUserFolder($uid){return $this;}
	}
}
namespace {
	use OCA\Schachtrainer\Service\PgnArchive;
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
	if ($dir->entries!==[$name=>$row['pgn']] || $c->cursor!==3 || count($a->folder('rene','Importe/2026/01')->entries)!==1) {
		throw new RuntimeException('Falsche Zuordnung');
	}
	$dir->entries[$name]='manuell';
	$a->batch('rene');
	if ($dir->entries[$name]!=='manuell') throw new RuntimeException('Änderung überschrieben');
	foreach ([['public'=>true],['users'=>['rene','anna']],['remote'=>true],['mail'=>['example']]] as $access) {
		$shares->access=$access;
		$db->rows=[['id'=>4]+$row];
		try { $a->batch('rene'); } catch (RuntimeException $e) { if ($c->cursor===3) continue; }
		throw new RuntimeException('Unzulässige Freigabe');
	}
	echo "Archiv, Wiederholung, Fremdzugriff und Freigaben OK\n";
}
