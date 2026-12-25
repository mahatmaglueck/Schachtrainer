<?php
declare(strict_types=1);

// Geschichten zum Nachladen, der ganze Weg: Das echte Werkzeug packt und unterschreibt die Mustergeschichte, der Server prüft, lädt und liefert aus.
namespace {
    use OCA\Schachtrainer\Service\Depot;
    use OCA\Schachtrainer\Service\Stories;
    use OCA\Schachtrainer\Service\StoryFormat;
    require __DIR__ . '/nextcloud-stubs.php';
    foreach (['Service/Depot', 'Service/SignedIndex', 'Service/StoryFormat', 'Service/Stories', 'Controller/Sends', 'Controller/StoryController'] as $f) { require __DIR__ . "/../lib/$f.php"; }
    function check(bool $ok, string $what): void { if (!$ok) { throw new RuntimeException('Geschichten: ' . $what); } }

    $tmp = sys_get_temp_dir() . '/st-stories-' . getmypid();
    exec('python3 ' . escapeshellarg(__DIR__ . '/geschichten_test.py') . ' --muster ' . escapeshellarg($tmp) . ' 2>&1', $o, $code);
    check($code === 0, implode("\n", $o));
    mkdir("$tmp/data"); copy("$tmp/test.pem", "$tmp/data/geschichten.pem");
    $envelope = json_decode((string)file_get_contents("$tmp/build/verzeichnis.json"), true);
    $entry = json_decode($envelope['data'], true)['stories'][0];
    $bin = (string)file_get_contents("$tmp/build/" . basename($entry['url']));
    $key = openssl_pkey_get_private((string)file_get_contents("$tmp/test.key"));
    $sign = function (array $d) use ($key): string {
        $data = json_encode($d); openssl_sign($data, $sig, $key, OPENSSL_ALGO_SHA512);
        return json_encode(['data' => $data, 'sig' => base64_encode($sig)]);
    };

    $app = new OCP\Files\IAppData(); $http = new OCP\Http\Client\IClientService(); $time = new OCP\AppFramework\Utility\ITimeFactory();
    $sys = new OCP\IConfig(); $cfg = new OCP\IAppConfig(); $req = new OCP\IRequest(); $log = new Psr\Log\LoggerInterface();
    $s = new Stories(new Depot($app, $http, new OCP\ITempManager()), $http, $cfg, $sys, $time); $s->root = $tmp;
    $c = new OCA\Schachtrainer\Controller\StoryController($req, $s, $log);
    $state = fn () => array_column($c->overview()->data['stories'], 'state', 'id');
    $later = function (int $sec) use ($time): void { $time->now += $sec; };

    // Ohne Internet wird nicht einmal gefragt
    $sys->net = false; check($c->overview()->data === ['stories' => [], 'offline' => true, 'failed' => false] && !$http->asked, 'Server ohne Internet'); $sys->net = true;

    // Falsch oder gar nicht unterschrieben: Das Verzeichnis gilt nicht
    foreach (['', 'Fehlerseite', json_encode(['data' => $envelope['data'], 'sig' => '']), json_encode(['data' => str_replace('Mustertag', 'Falschtag', $envelope['data']), 'sig' => $envelope['sig']])] as $i => $bad) {
        $http->files[Stories::INDEX] = $bad; $d = $c->overview()->data;
        check($d['stories'] === [] && $d['failed'], "ungültiges Verzeichnis $i"); $later(901);
    }
    // Der ausgelieferte Schlüssel ist ein anderer als der Wegwerf-Schlüssel des Tests
    $http->files[Stories::INDEX] = json_encode($envelope); $s->root = __DIR__ . '/..';
    check($c->overview()->data['failed'], 'fremder Schlüssel'); $s->root = $tmp; $later(901);

    // Gültig: anzeigen, aber nichts von selbst laden, und nicht dauernd nachfragen
    $http->asked = []; $d = $c->overview()->data; $c->overview();
    check($d['stories'] === [['id' => 'muster', 'title' => 'Der Mustertag', 'date' => '04-23', 'mb' => round(strlen($bin) / 1048576, 1), 'state' => 'missing']] && !$d['failed'], 'anzeigen');
    check($http->asked === [Stories::INDEX] && $s->list('fr') === [] && $s->dates() === [], 'geladen wird nur auf Knopfdruck');

    // Beschädigt, unbekannt: nichts bleibt zurück
    $http->files[$entry['url']] = strrev($bin); check($c->load('muster')->data['error'] && $state() === ['muster' => 'missing'] && $log->n === 1, 'beschädigt');
    check($c->load('fremd')->data['error'], 'unbekannte Geschichte');
    $http->files[$entry['url']] = $bin; $d = $c->load('muster')->data;
    check(!$d['error'] && $state() === ['muster' => 'ready'], 'geladen'); $n = count($http->asked); $c->load('muster'); check(count($http->asked) === $n, 'nicht doppelt');

    // Was die App bekommt: Deutsch, Englisch und die eigene Sprache, dazu Bilder mit Prüfsumme
    [$g] = $s->list('fr');
    check($g['title'] === ['de' => 'Der Mustertag', 'en' => 'Sample Day', 'fr' => 'Le jour modèle'] && array_keys($g['files']) === ['muster1.jpg', 'muster2.jpg', 'p-probus.jpg'], 'Inhalt');
    check(array_keys($s->list('de')[0]['title']) === ['de', 'en'] && array_keys($s->list('de')[0]['steps'][0]['story']) === ['de', 'en'], 'nur nötige Sprachen');
    check($g['steps'][1]['task'] === ['type' => 'duel', 'bot' => 'probus', 'need' => 'win', 'cond' => ['castle' => 10]] && $g['steps'][1]['talk']['lose']['de'] === 'Bestanden!' && $g['figure']['elo'] === 1000, 'Duell und Figur');
    check($s->dates() === ['muster' => ['04-23', 7]], 'Termine für die Benachrichtigungen');

    // Bilder ausliefern, nichts anderes
    $r = $c->file('muster', 'muster1.jpg');
    check($r->status === 200 && $r->data === file_get_contents(__DIR__ . '/../img/hero/nz1.jpg') && $r->headers['Content-Type'] === 'image/jpeg' && $r->headers['X-Content-Type-Options'] === 'nosniff' && $r->cache > 0, 'Bild');
    $req->range = 'bytes=0-1'; check($c->file('muster', 'muster1.jpg')->data === "\xFF\xD8", 'in Teilen'); $req->range = '';
    check($c->file('muster', 'muster9.jpg')->status === 404 && $c->file('andere', 'muster1.jpg')->status === 404, 'unbekannt');

    // Berichtigte Geschichte: Knopf „Aktualisieren“, bis dahin bleibt die alte. Ein älteres Verzeichnis dreht nichts zurück.
    $bin2 = str_replace('Der Mustertag', 'Der Meistertag', $bin); $shift = strlen($bin2) - strlen($bin); $new = $entry;
    foreach ($new['index'] as $k => $e) { $new['index'][$k] = $k === 'geschichte.json' ? [$e[0], $e[1] + $shift, 'neu'] : [$e[0] + $shift, $e[1], $e[2]]; }
    $new = ['title' => 'Der Meistertag', 'bytes' => strlen($bin2), 'sha256' => hash('sha256', $bin2), 'url' => Depot::SOURCE . 'geschichten/muster-2.bin'] + $new;
    $app2 = ['id' => 'morgen', 'title' => 'Übermorgen', 'date' => '05-01', 'needs' => StoryFormat::LEVEL + 1];
    $http->files += [$new['url'] => $bin2]; $http->files[Stories::INDEX] = $sign(['serial' => 200, 'stories' => [$new, $app2, ['id' => '../x'], 'kaputt']]); $later(6 * 3600 + 1);
    check($state() === ['muster' => 'old', 'morgen' => 'app'] && $s->list('de')[0]['title']['de'] === 'Der Mustertag', 'neue Fassung, und eine für neuere Apps');
    $later(6 * 3600 + 1); $http->files[Stories::INDEX] = json_encode($envelope); check($state()['muster'] === 'old', 'älteres Verzeichnis gilt nicht');
    $c->load('muster'); check($state()['muster'] === 'ready' && $s->list('de')[0]['title']['de'] === 'Der Meistertag' && count($app->dirs['stories']->files) === 3, 'ersetzt, alte Datei weg');
    $c->load('morgen'); check($state()['morgen'] === 'app', 'braucht ein App-Update');

    // Einmal am Tag im Hintergrund: Geladenes berichtigt sich von selbst, gemeldet wird in der eigenen Sprache.
    $http->files[Stories::INDEX] = $sign(['serial' => 300, 'stories' => [$entry]]); $later(6 * 3600 + 1); $s->check();
    check($state()['muster'] === 'ready' && $s->list('de')[0]['title']['de'] === 'Der Mustertag', 'Berichtigung von selbst');
    check(array_column($s->news('fr'), 'title') === ['Le jour modèle'] && $s->news('fr')[0]['ready'] === true && $s->news('pl')[0]['title'] === 'Sample Day', 'Titel in der eigenen Sprache, sonst Englisch');

    // Auch richtig Unterschriebenes muss dem Aufbau entsprechen
    $g = json_decode((string)file_get_contents("$tmp/muster/geschichte.json"), true);
    check(StoryFormat::clean($g, 'muster') !== null, 'Muster gilt');
    $bad = [
        'Programm im Text' => fn (&$x) => $x['steps'][0]['story']['de'][0] = '<img src=x onerror=alert(1)>', 'Anführungszeichen' => fn (&$x) => $x['title']['fr'] = 'a" onclick="b',
        'Kennung' => fn (&$x) => $x['id'] = 'anders', 'Datum' => fn (&$x) => $x['date'] = '02-30', 'Dauer' => fn (&$x) => $x['days'] = 400, 'Farbe' => fn (&$x) => $x['colors'] = ['red;}', 'leaf30'],
        'ohne Englisch' => function (&$x) { unset($x['steps'][1]['out']['en']); }, 'Bedingung' => fn (&$x) => $x['steps'][1]['task']['cond'] = ['eval' => 1], 'Aufgabe' => fn (&$x) => $x['steps'][0]['task']['type'] = 'script',
        'Trainer' => fn (&$x) => $x['steps'][0]['mentor'] = 'niemand', 'nur ein Abschnitt' => fn (&$x) => array_shift($x['steps']), 'Stärke' => fn (&$x) => $x['figure']['elo'] = 9999, 'Zahl als Text' => fn (&$x) => $x['days'] = '7',
    ];
    foreach ($bad as $what => $change) { $x = $g; $change($x); check(StoryFormat::clean($x, 'muster') === null, 'abgelehnt: ' . $what); }
    $x = $g; $x['script'] = 'alert(1)'; $x['steps'][0]['html'] = 'x'; $x = StoryFormat::clean($x, 'muster');
    check(!isset($x['script']) && !isset($x['steps'][0]['html']), 'Unbekanntes fällt weg');

    exec('rm -rf ' . escapeshellarg($tmp));
    echo "Geschichten: packen, unterschreiben, prüfen, laden, berichtigen und ausliefern in Ordnung\n";
}
