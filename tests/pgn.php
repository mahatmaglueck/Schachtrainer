<?php
declare(strict_types=1);

use OCA\Schachtrainer\Service\PgnPosition;
use OCA\Schachtrainer\Service\PgnArchive;
require __DIR__.'/../lib/Service/PgnPosition.php';
require __DIR__.'/../lib/Service/PgnArchive.php';

function verify(bool $ok): void {
	if (!$ok) throw new RuntimeException('PGN '.debug_backtrace()[0]['line']);
}
$opening = '[Event "Erste"]'."\n\n".'1. e4 {Plan} e5 (1... c5) 2.Nf3 Nc6 3. Bc4 Bc5 4.O-O *';
$p = PgnPosition::read($opening."\n\n".'[Event "Zweite"]'."\n".'1. d4 d5 *');
verify($p['count'] === 2 && $p['board'][6] === 'K' && $p['board'][5] === 'R');
verify($p['last'] === [4,6] && !isset($p['board'][7]));
$p = PgnPosition::read('1.e4 a6 2.e5 d5 3.exd6 *');
verify($p['board'][43]==='P' && !isset($p['board'][35]));
$p = PgnPosition::read('[FEN "7k/P7/8/8/8/8/8/K7 w - - 0 1"]'."\n".'1. a8=Q+ *');
verify($p['board'][56]==='Q');
verify(PgnPosition::read('1. e6 *') === null);
verify(PgnPosition::read('[FEN "bad"]') === null);
$row=['played_at'=>1767225600,'created'=>10,'white'=>'../../Rene','black'=>'Anna','id'=>42,'source'=>'trainer'];
verify(PgnArchive::path($row)==='Partien/2026/01/2026-01-01 Rene – Anna (42).pgn');
$row['source']='lichess';
verify(str_starts_with(PgnArchive::path($row),'Importe/'));
echo "PGN-Vorschau und Archivnamen OK\n";
