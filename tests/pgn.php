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
verify(PgnArchive::path($row)==='Partien/2026/01/2026_01_01_00_00 Rene – Anna (42).pgn');
verify(str_contains(PgnArchive::path($row,new DateTimeZone('Europe/Berlin')), '2026_01_01_01_00'));
verify(str_contains(PgnArchive::path($row,new DateTimeZone('America/New_York')), '2025/12/2025_12_31_19_00'));
$row['source']='lichess';
verify(str_starts_with(PgnArchive::path($row),'Importe/'));
echo "PGN-Vorschau und Archivnamen OK\n";
verify(PgnPosition::notation('e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 e1g1') === '1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. O-O');
verify(PgnPosition::notation('e2e4 a7a6 e4e5 d7d5 e5d6') === '1. e4 a6 2. e5 d5 3. exd6');
verify(PgnPosition::notation('f2f3 e7e5 g2g4 d8h4', true) === '1. f3 e5 2. g4 Qh4#');
verify(PgnPosition::notation('d2d4 d7d5 g1f3 g8f6 b1d2') === '1. d4 d5 2. Nf3 Nf6 3. Nbd2');
verify(PgnPosition::notation('a2a4 h7h5 a4a5 h5h4 a5a6 h4h3 a6b7 h3g2 b7a8q') === '1. a4 h5 2. a5 h4 3. a6 h3 4. axb7 hxg2 5. bxa8=Q');
