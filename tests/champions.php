<?php
declare(strict_types=1);

// Alle Weltmeister: wer hinter einem Namen steht, welche Partien es gibt und wem ein Stil ähnelt. Alle Partien sind erfunden.
namespace {
	use OCA\Schachtrainer\Service\{Champions, Depot, WorldMatches};
	require __DIR__ . '/nextcloud-stubs.php';
	require __DIR__ . '/db-stubs.php';
	foreach (['Depot', 'WorldMatches', 'MatchRules', 'Champions'] as $f) { require __DIR__ . "/../lib/Service/$f.php"; }
	function check(bool $ok, string $what): void { if (!$ok) { fwrite(STDERR, "FAIL: $what\n"); exit(1); } }

	// 1 · Namen, wie sie in Partiesammlungen stehen
	foreach (['Fischer, Robert James' => 'fischer', 'Fischer,R' => 'fischer', 'Tal, Mihail' => 'tal', 'Gukesh D' => 'gukesh', 'Dommaraju, Gukesh' => 'gukesh', 'Ding, Liren' => 'ding', 'Capablanca, Jose Raul' => 'capablanca', 'Lasker, Emanuel' => 'lasker',
		'Lasker, Paul' => null, 'Fischer, Hans' => null, 'Zukertort, Johannes' => null, '' => null] as $name => $id) {
		check(Champions::who((string)$name) === $id, "Name „{$name}“ gehört zu " . json_encode(Champions::who((string)$name)));
	}
	check(count(Champions::ALL) === 23 && !array_diff(['steinitz', 'fischer', 'tal', 'karpov', 'kasparov', 'carlsen', 'sindarov'], array_keys(Champions::ALL)), 'Alle Weltmeister, auch die lebenden');

	// 2 · Beide Schreibweisen ergeben dieselben Züge, die Merkmale stimmen mit dem Messskript überein
	$F = json_decode((string)file_get_contents(__DIR__ . '/champions-fixture.json'), true);
	$count = [];
	foreach ($F['games'] as $i => $g) {
		$san = explode(' ', $g['san']); $uci = explode(' ', $g['uci']); $k = $g['side'] === 'w' ? 0 : 1;
		check(Champions::fromSan($san) === Champions::fromUci($uci), "Partie $i in beiden Schreibweisen gleich");
		$a = Champions::count(Champions::fromSan($san), $g['side'], $san[$k]);
		check($a === Champions::count(Champions::fromUci($uci), $g['side'], $uci[$k]), "Zählung $i gleich");
		$count[] = $a;
	}
	foreach (Champions::traits($count) as $i => $v) { check(abs($v - $F['traits'][$i]) < 1e-5, "Merkmal $i: $v statt {$F['traits'][$i]}"); }
	check(Champions::fromUci(['e5e6']) === null, 'Partie aus einer fremden Stellung zählt nicht');
	check(Champions::count(Champions::fromSan(['Nf3', 'd5']), 'w', 'Nf3')['open'] === 0 && Champions::count(Champions::fromSan(['e4', 'e5']), 'b', 'e5')['open'] === 1, 'Erster Zug');

	// 3 · Vergleich: Wer dieselben Abweichungen zeigt wie ein Weltmeister, bekommt dessen Namen
	$M = ['a' => [1, .8, 7, .15, .16, .12, .5, .3], 'b' => [-1, .2, 9, .14, .15, .13, .6, .2], 'c' => [0, .5, 12, .16, .17, .11, .4, .25], 'd' => [.5, 0, 8, .13, .14, .14, .7, .22]];
	check(Champions::rank($M['a'], 1500, array_slice($M, 0, 3)) === [], 'Zu wenig Weltmeister, kein Vergleich');
	$like = Champions::rank([1.0, .9, 7.7, .147, .158, .122, 1.18, .19], 1500, $M);
	$bei = Champions::rank([-.6, .15, 9.7, .147, .158, .122, 1.18, .19], 1500, $M);
	check(array_key_first($like) === 'a' && array_key_first($bei) === 'b', 'Der Ähnlichste steht vorn: ' . json_encode([$like, $bei]));
	check(max($like) <= 1.0 && min($like) >= -1.0, 'Nähe zwischen −1 und 1');

	// 4 · Aus geladenen Weltmeisterschaften: Liste, Partien, eigene Seite des Bretts, Partien für die Engine
	$conf = new \OCP\IConfig(); $net = new \OCP\Http\Client\IClientService(); $data = new \OCP\Files\IAppData(); $db = new \OCP\IDBConnection();
	$db->pdo->exec('CREATE TABLE st_games (user_id TEXT, uci TEXT, my_color TEXT, played_at INT, source TEXT)');
	$db->pdo->exec('CREATE TABLE st_matches (white TEXT, black TEXT, uci TEXT, status TEXT, updated INT, neun INT DEFAULT 518)');
	$new = function () use ($db, $conf, $net, $data): Champions {
		$w = new WorldMatches($d = new Depot($data, $net, new \OCP\ITempManager()), $net, $conf, new \Psr\Log\LoggerInterface()); $w->pause = 0;
		return new Champions($db, $conf, $w, $d);
	};
	$leer = $new();
	check(array_sum(array_column($leer->list(), 'games')) === 0 && count($leer->list()) === 23, 'Ohne geladene Partien stehen trotzdem alle da');
	check($leer->like('rene') === ['games' => 0] && $leer->games('niemand') === null && $leer->games('tal') === [], 'Nichts geladen, kein Vorbild, kein Fehler');
	// Vier Weltmeister mit deutlich verschiedenen Partien
	$line = ['e4' => ['e4 e5 Nf3 Nc6 Bc4 Bc5 O-O Nf6 d3 d6 c3 O-O Nbd2 a6 Bb3 Ba7 h3 h6 Re1 Re8 Nf1 Be6', 'fischer'], 'd4' => ['d4 Nf6 c4 e6 Nc3 Bb4 e3 b6 Bd3 Bb7 Nf3 Ne4 Qc2 f5 a3 Bxc3+ bxc3 d6 O-O Nd7 Nd2 Qh4', 'karpov'],
		'c4' => ['c4 e5 g3 d5 cxd5 Qxd5 Nf3 e4 Nc3 Qe6 Ng5 Qe5 d4 exd3 Bf4 Qa5 Qxd3 Nf6 Bg2 Be7 Bd2 O-O', 'tal'], 'Nf3' => ['Nf3 c5 b3 d5 Bb2 f6 e3 e5 d3 Nc6 Be2 Be6 c4 d4 e4 Qa5+ Qd2 Qc7 a4 O-O-O Na3 g5', 'euwe']];
	$pgn = '';
	foreach ($line as [$moves, $id]) {
		$name = ['fischer' => 'Fischer, Robert James', 'karpov' => 'Karpov, Anatoly', 'tal' => 'Tal, M', 'euwe' => 'Euwe, Max'][$id];
		for ($i = 0; $i < 12; $i++) { $pgn .= "[Event \"Probe\"]\n[Date \"1972.07.11\"]\n[Round \"$i\"]\n[White \"" . ($i % 2 ? 'Gegner, G' : $name) . "\"]\n[Black \"" . ($i % 2 ? $name : 'Gegner, G') . "\"]\n[Result \"1-0\"]\n[ECO \"C50\"]\n\n$moves 1-0\n\n"; }
	}
	$net->files[WorldMatches::SOURCE . 'WorldChamp1972.pgn'] = $pgn;
	// Ein Zweikampf: Der Gegner steht zuerst da, das Ergebnis gilt trotzdem aus Sicht des Weltmeisters
	$net->files[WorldMatches::SOURCE . 'WorldChamp1935.pgn'] = "[Event \"Probe\"]\n[Date \"1935.10.03\"]\n[Round \"1\"]\n[White \"Gegner, G\"]\n[Black \"Euwe, Max\"]\n[Result \"1-0\"]\n\ne4 e5 1-0\n\n"
		. "[Event \"Probe\"]\n[Date \"1935.10.05\"]\n[Round \"2\"]\n[White \"Euwe, Max\"]\n[Black \"Gegner, G\"]\n[Result \"1/2-1/2\"]\n\nd4 d5 1/2-1/2\n\n";
	$w = new WorldMatches(new Depot($data, $net, new \OCP\ITempManager()), $net, $conf, new \Psr\Log\LoggerInterface()); $w->pause = 0;
	$net->files += array_fill_keys(array_map(fn ($f) => WorldMatches::SOURCE . $f . '.pgn', WorldMatches::FILES), "[Event \"Probe\"]\n[Date \"1900.??.??\"]\n[Round \"1\"]\n[White \"Eins, A\"]\n[Black \"Zwei, B\"]\n[Result \"1-0\"]\n\ne4 e5 1-0\n\n");
	for ($i = 0; $i < 20 && $w->load()['loaded']; $i++) { }
	$c = $new(); $games = array_column($c->list(), 'games', 'id');
	check([$games['fischer'], $games['tal'], $games['sindarov']] === [12, 12, 0], 'Partien je Weltmeister ' . json_encode($games));
	$g = $c->games('fischer');
	check(array_column(array_slice($g, 0, 2), 'me') === ['w', 'b'] && $g[1]['b'] === 'Fischer, Robert James', 'Seite des Weltmeisters');
	$m = $c->matches('fischer');
	check(array_column($m, 'id') === array_values(array_unique(array_column($g, 'm'))) && array_sum(array_column($m, 'g')) === 12 && $c->matches('sindarov') === [], 'Partien nach Wettkampf: ' . json_encode($m));
	$duell = array_values(array_filter($c->matches('euwe'), fn ($m) => isset($m['vs'])));
	check(count($duell) === 1 && [$duell[0]['vs'], $duell[0]['y'], $duell[0]['g']] === ['Gegner, G', '1935', 2] && array_map('floatval', $duell[0]['pts']) === [0.5, 1.5], 'Zweikampf aus seiner Sicht: ' . json_encode($duell));
	check(array_column($c->matches('euwe'), 'y') === ['1972', '1935'], 'Neuester Wettkampf zuerst');
	$bot = $c->forBot('fischer');
	check(count($bot) === 12 && $bot[1]['color'] === 'b' && str_contains($bot[0]['pgn'], '[Date "1972.07.11"]') && str_ends_with($bot[0]['pgn'], ' 1-0'), 'Partien für die Engine');
	check($c->forBot('spassky') === null && $c->forBot('carlsen') === null && $c->forBot('hikaru') === null && count(Champions::LEGENDS) === 10, 'Nur die zehn Legenden lassen sich nachbauen');
	check(isset($data->dirs['wm']->files['weltmeister.json']), 'Einmal gerechnet, dann abgelegt');

	// 5 · Du spielst wie …: erst ab 20 Partien, aus eigenen und gemeinsamen, importierte fremde und Partien zu zweit an einem Gerät zählen nicht
	$add = function (string $uci, string $side, int $n, string $src = 'trainer') use ($db): void { for ($i = 0; $i < $n; $i++) { $db->pdo->prepare('INSERT INTO st_games VALUES (?,?,?,?,?)')->execute(['rene', $uci, $side, $i, $src]); } };
	$ital = 'e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 e1g1 g8f6 d2d3 d7d6 c2c3 e8g8 b1d2 a7a6 c4b3 c5a7 h2h3 h7h6 f1e1 f8e8 d2f1 c8e6';
	$add($ital, 'w', 10); $add($ital, 'b', 9); $add($ital, 'w', 30, 'pgn'); $add($ital, 'w', 30, 'duo'); $add('e2e4 e7e5', 'w', 5);
	check($c->like('rene') === ['games' => 19] && $c->saved(['rene']) === [], 'Neunzehn reichen nicht: ' . json_encode($c->like('rene')));
	$match = $db->pdo->prepare('INSERT INTO st_matches VALUES (?,?,?,?,?,?)');
	$match->execute(['anna', 'rene', $ital, 'done', 98, 335]);
	check($c->like('rene') === ['games' => 19], 'Schach960 zählt nicht mit');
	$match->execute(['anna', 'rene', $ital, 'done', 99, 518]);
	$r = $c->like('rene');
	check($r['games'] === 20 && $r['id'] === 'fischer' && $r['pct'] > 0 && $r['pct'] <= 100, 'Zwanzig Partien, ein Vorbild: ' . json_encode($r));
	check($c->saved(['rene', 'anna']) === ['rene' => ['id' => 'fischer', 'pct' => $r['pct']]], 'Für andere sichtbar abgelegt');
	$conf->user['rene']['like'] = '{"id":"unsinn","pct":900}';
	check($c->saved(['rene']) === [] && $c->like('rene')['id'] === 'fischer', 'Unbekannter Name gilt nicht');
	echo "PASS: Alle Weltmeister, Partien, Stilvergleich in beiden Schreibweisen und Partien für die Engine\n";
}
