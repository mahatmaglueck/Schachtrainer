<?php
declare(strict_types=1);

// WM-Partien laden: lesen, ablegen, weitermachen, wo es aufhörte. Die Partien hier sind erfunden, nichts kommt aus dem Netz.
namespace {
    use OCA\Schachtrainer\Service\Depot;
    use OCA\Schachtrainer\Service\WorldMatches;
    require __DIR__ . '/nextcloud-stubs.php';
    foreach (['Service/Depot', 'Service/WorldMatches'] as $f) { require __DIR__ . "/../lib/$f.php"; }
    function check(bool $ok, string $what): void { if (!$ok) { throw new RuntimeException('WM-Partien: ' . $what); } }

    $game = fn (string $w, string $b, string $r, string $text, string $n = '1', string $y = '1972') => "[Event \"Probe\"]\r\n[Date \"$y.??.??\"]\r\n[Round \"$n\"]\r\n[White \"$w\"]\r\n[Black \"$b\"]\r\n[Result \"$r\"]\r\n[ECO \"C50\"]\r\n\r\n$text\r\n\r\n";
    $two = $game('Eins, A', 'Zwei, B', '1-0', "1.e4 {gut (sehr)} e5 2.Nf3 (2.f4 exf4 (2...d5 3.exd5)) Nc6\r\n3.Bc4! \$1 Bc5 4.O-O Nf6  1-0")
        . $game('Zwei, B', 'Eins, A', '1/2-1/2', '1.d4 d5 2.c4 dxc4 1/2-1/2', '2')
        . $game('Eins, A', 'Zwei, B', '0-1', '0-1', '3')
        . $game('Zwei, B', 'Eins, A', '1-0', '1.e4 <b>x</b> 1-0', '4');

    $d = WorldMatches::parse($two);
    check($d['games'][0]['s'] === 'e4 e5 Nf3 Nc6 Bc4 Bc5 O-O Nf6', 'Kommentare, Varianten und Nummern entfallen: ' . $d['games'][0]['s']);
    check(count($d['games']) === 2 && $d['about']['g'] === 2, 'Kampflose und unlesbare Partien lassen sich nicht nachspielen');
    check($d['about']['two'] === [['Zwei, B', 2.5], ['Eins, A', 1.5]], 'Alle zählen im Ergebnis, der Sieger steht vorn: ' . json_encode($d['about']));
    check($d['about']['y'] === '1972' && $d['about']['p'] === 2, 'Jahr und Zahl der Spieler');
    $many = WorldMatches::parse($game('A', 'B', '1-0', '1.e4 e5 1-0', '1', '1997') . $game('C', 'A', '0-1', '1.d4 d5 0-1', '2', '1998'));
    check($many['about'] === ['y' => '1997–1998', 'g' => 2, 'p' => 3], 'Turnier mit mehreren Spielern');
    check(WorldMatches::parse($game(mb_convert_encoding('Müller', 'Windows-1252', 'UTF-8'), 'B', '1-0', '1.e4 e5 1-0'))['games'][0]['w'] === 'Müller', 'Alte Zeichen werden lesbar');
    $kurz = WorldMatches::parse($game('Anand,V', 'Gelfand,B', '1-0', '1.e4 e5 1-0') . $game('Gelfand, Boris', 'Anand, Viswanathan', '1/2-1/2', '1.d4 d5 1/2-1/2', '2'));
    check($kurz['about']['two'] === [['Anand, Viswanathan', 1.5], ['Gelfand, Boris', 0.5]], 'Kurzer und langer Name sind ein Spieler: ' . json_encode($kurz['about']));
    foreach (['', '<html>Wartung</html>', $game('A', 'B', '*', '1.e4 e5 *')] as $bad) { check(WorldMatches::parse($bad) === null, 'Kein Schach, kein Eintrag'); }

    $net = new \OCP\Http\Client\IClientService();
    $conf = new \OCP\IConfig();
    $data = new \OCP\Files\IAppData();
    $log = new \Psr\Log\LoggerInterface();
    $new = function () use ($net, $conf, $data, $log): WorldMatches { $w = new WorldMatches(new Depot($data, $net, new \OCP\ITempManager()), $net, $conf, $log); $w->pause = 0; return $w; };
    $all = count(WorldMatches::FILES);
    check($all === 59 && count(array_unique(WorldMatches::FILES)) === $all, 'Jede Datei einmal');
    foreach (WorldMatches::FILES as $f) {
        $net->files[WorldMatches::SOURCE . $f . '.pgn'] = $two;
        check((bool)preg_match('/^[a-z]{8,10}\d{4}[ab]?$/D', strtolower($f)), 'Adresse passt zur Kennung ' . $f);
    }

    // Ohne Netz und ohne Antwort bleibt alles, wie es war
    $conf->net = false; $r = $new()->load(); check(($r['offline'] ?? false) && !$net->asked, 'Ohne Internet fragt niemand'); $conf->net = true;
    $good = $net->files; $net->files = []; $r = $new()->load(); check($r['loaded'] === 0 && $r['have'] === 0 && count($net->asked) === 2 && $log->n === 2, 'Nach zwei Fehlschlägen ist Schluss'); $net->files = $good; $net->asked = [];

    // In Schritten, ohne etwas doppelt zu holen. Eine fehlende Datei hält die übrigen nicht auf.
    $gone = WorldMatches::SOURCE . WorldMatches::FILES[7] . '.pgn'; unset($net->files[$gone]);
    for ($i = 0; $i < 40; $i++) { $r = $new()->load(); if (!$r['loaded']) { break; } check($r['loaded'] <= 5, 'Höchstens fünf je Aufruf'); }
    check($r['have'] === $all - 1 && $r['total'] === $all, 'Alle anderen sind da: ' . $r['have']);
    $asked = array_count_values($net->asked); unset($asked[$gone]); check(max($asked) === 1, 'Nichts doppelt geladen');
    $net->files[$gone] = $two; $r = $new()->load(); check($r['loaded'] === 1 && $r['have'] === $all && $new()->count() === $all, 'Die fehlende kommt beim nächsten Mal');
    check(array_column($r['events'], 'id') === array_map('strtolower', WorldMatches::FILES), 'Neueste zuerst');
    check(count($new()->games('worldchamp1972')) === 2 && $new()->games('worldchamp1973') === null && $new()->games('uebersicht') === null, 'Nur bekannte Kennungen');
    echo "PASS: WM-Partien lesen, in Schritten laden und nach Fehlern weitermachen\n";
}
