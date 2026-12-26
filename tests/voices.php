<?php
declare(strict_types=1);

// Stimmen ohne Nextcloud-Installation: laden, prüfen, ersetzen, in Teilen ausliefern, alte Texte nicht anbieten.
namespace {
    use OCA\Schachtrainer\Service\Depot;
    use OCA\Schachtrainer\Service\Voices;
    use OCA\Schachtrainer\Service\VoiceOrder;
    require __DIR__ . '/nextcloud-stubs.php';
    foreach (['Service/Depot', 'Service/Voices', 'Service/VoiceOrder', 'Controller/Sends', 'Controller/VoiceController', 'BackgroundJob/LoadVoices'] as $f) { require __DIR__ . "/../lib/$f.php"; }
    function check(bool $ok, string $what): void { if (!$ok) { throw new RuntimeException('Stimmen: ' . $what); } }
    /** Ein Teil: [Inhalt der Datei, Verzeichnis] */
    function part(string $name, array $sounds, string $v): array {
        $bin = ''; $index = [];
        foreach ($sounds as $id => [$data, $sum]) { $index[$id] = [strlen($bin), strlen($data), $sum]; $bin .= $data; }
        return [$bin, ['url' => Depot::SOURCE . "v$v/stimmen-$name.bin", 'bytes' => strlen($bin), 'sha256' => hash('sha256', $bin), 'index' => $index]];
    }
    $root = sys_get_temp_dir() . '/st-voices-' . getmypid();
    foreach (['de', 'en'] as $l) { foreach (['brett', 'reise'] as $d) { mkdir("$root/stimmen/$l/$d", 0700, true); } }
    $write = fn (string $l, array $brett, array $reise) => [file_put_contents("$root/stimmen/$l/brett/aufnahmen.json", json_encode($brett)), file_put_contents("$root/stimmen/$l/reise/aufnahmen.json", json_encode($reise))];
    $app = new OCP\Files\IAppData(); $http = new OCP\Http\Client\IClientService();
    $v = new Voices(new Depot($app, $http, new OCP\ITempManager())); $v->root = $root;
    $release = function (array $brett, array $geschichten, string $ver) use ($write, $http): array {
        [$b, $bd] = part('brett', $brett, $ver); [$g, $gd] = part('geschichten', $geschichten, $ver);
        $write('de', $bd, $gd);
        $http->files = [$bd['url'] => $b, $gd['url'] => $g];
        return [$bd, $gd];
    };
    $state = fn () => [$v->status('brett')['state'], $v->status('geschichten')['state']];
    $files = fn () => count($app->dirs['voices']->files ?? []);

    check($state() === ['none', 'none'] && $v->list() === [] && $v->load('brett')['state'] === 'none' && !$http->asked, 'ohne Verzeichnis nichts laden');
    [$bd, $gd] = $release(['ben-k1234abcd' => ['0123456789', 'b1'], 'erna-pr1' => ['PP', 'e1']], ['dorf1-1' => ['AAAAA', 'a1']], '2.0.0');
    check($state() === ['missing', 'missing'] && $v->list() === [] && $v->sound('dorf1-1') === null, 'vor dem Laden');

    // Abgebrochen oder verändert: nichts bleibt zurück
    $good = $http->files[$bd['url']];
    foreach ([substr($good, 0, 9), strrev($good)] as $broken) {
        $http->files[$bd['url']] = $broken;
        try { $v->load('brett'); $ok = false; } catch (RuntimeException $e) { $ok = true; }
        check($ok && $state() === ['missing', 'missing'] && $files() === 0, 'beschädigte Datei wird verworfen');
    }
    $http->files[$bd['url']] = $good; $http->asked = [];

    // Von selbst kommt nur das Brett, und nur mit Internet
    $time = new OCP\AppFramework\Utility\ITimeFactory(); $sys = new OCP\IConfig(); $cfg = new OCP\IAppConfig(); $log = new Psr\Log\LoggerInterface(); $req = new OCP\IRequest();
    $order = new VoiceOrder($v, $cfg, $sys, $time); $job = new OCA\Schachtrainer\BackgroundJob\LoadVoices($time, $order, $log);
    $c = new OCA\Schachtrainer\Controller\VoiceController($req, $v, $order, $log);
    $sys->net = false; $job->go(); check(!$http->asked && $c->stories()->data['state'] === 'offline', 'Server ohne Internet'); $sys->net = true;
    $job->go(); $job->go();
    check($http->asked === [$bd['url']] && $state() === ['ready', 'missing'] && $v->list() === ['ben-k1234abcd' => 'b1', 'erna-pr1' => 'e1'] && $v->sound('erna-pr1') === 'PP', 'Brett von selbst, einmal');
    check($c->stories()->data === ['state' => 'missing', 'mb' => 0] && $v->sound('dorf1-1') === null, 'Geschichten warten auf den Wunsch');

    // Geschichten auf Wunsch: unterwegs, Fehler, neuer Versuch, da
    check($order->askStories() === null && $c->stories()->data['state'] === 'loading' && count($http->asked) === 1, 'angefordert, geladen wird im Hintergrund');
    $good = $http->files[$gd['url']]; $http->files[$gd['url']] = 'Fehlerseite'; $job->go(); $job->go();
    check(count($http->asked) === 2 && $c->stories()->data['state'] === 'failed' && $log->n === 1, 'nach einem Fehler nicht gleich wieder');
    $http->files[$gd['url']] = $good;
    check($order->askStories() === null && $c->stories()->data['state'] === 'loading', 'neuer Versuch beendet die Pause'); $job->go();
    check($c->stories()->data['state'] === 'ready' && $v->sound('dorf1-1') === 'AAAAA' && $v->sound('ben-k1234abcd') === '0123456789' && count($v->list()) === 3, 'beide Teile nebeneinander');

    // Ausliefern: ganz, in Teilen wie auf dem iPhone, unerfüllbar, unbekannt
    $r = $c->play('ben-k1234abcd');
    check($r->status === 200 && $r->data === '0123456789' && $r->headers['Content-Type'] === 'audio/mpeg' && $r->headers['Accept-Ranges'] === 'bytes' && $r->cache > 0, 'ganz');
    foreach ([['bytes=0-1', '01', 'bytes 0-1/10'], ['bytes=4-', '456789', 'bytes 4-9/10'], ['bytes=-3', '789', 'bytes 7-9/10'], ['bytes=8-99', '89', 'bytes 8-9/10']] as [$h, $data, $cr]) {
        $req->range = $h; $r = $c->play('ben-k1234abcd');
        check($r->status === 206 && $r->data === $data && $r->headers['Content-Range'] === $cr, $h);
    }
    $req->range = 'bytes=10-'; $r = $c->play('ben-k1234abcd');
    check($r->status === 416 && $r->headers['Content-Range'] === 'bytes */10', 'hinter dem Ende');
    $req->range = ''; check($c->play('fehlt')->status === 404, 'unbekannt');

    // Update: Geändertes schweigt, bis die neue Datei da ist. Einmal gewünschte Geschichten kommen dann von selbst mit.
    [$bd, $gd] = $release(['ben-k1234abcd' => ['0123456789', 'b1'], 'erna-pr1' => ['QQ', 'e2']], ['dorf1-1' => ['CCC', 'a2'], 'nz1-1' => ['N', 'n1']], '2.1.0');
    check($state() === ['old', 'old'] && $v->list() === ['ben-k1234abcd' => 'b1'] && $c->stories()->data['state'] === 'old', 'veralteter Text');
    $keep = $http->files; $http->files = array_map(fn () => 'x', $keep); $time->now += 10; $n = count($http->asked); $job->go(); $job->go();
    check(count($http->asked) === $n + 2 && $v->sound('ben-k1234abcd') === '0123456789', 'Fehler lässt das Alte stehen');
    $http->files = $keep; $time->now += 6 * 3600; $job->go();
    check($state() === ['ready', 'ready'] && $v->sound('dorf1-1') === 'CCC' && $v->sound('erna-pr1') === 'QQ' && $files() === 4, 'ersetzt, alte Dateien weg');

    // Verwaltung: beide Teile sofort, auch ohne vorherigen Wunsch
    $app->dirs = []; $cfg->v = []; $j = $c->load()->data;
    check([$j['board']['state'], $j['stories']['state'], $j['board']['count'], $j['stories']['count']] === ['ready', 'ready', 2, 2] && !isset($j['error']), 'Verwaltung lädt alles');
    $app->dirs = []; $http->files = []; check(str_contains($c->load()->data['error'], 'unvollständig'), 'Fehler wird genannt');

    // Andere Sprachen: eigene Teile, geladen erst, wenn jemand die App so öffnet. Deutsch bleibt unberührt.
    $app->dirs = []; $cfg->v = []; [$bd, $gd] = $release(['ben-k1234abcd' => ['0123456789', 'b1']], ['dorf1-1' => ['CCC', 'a2']], '2.1.0');
    [$eb, $ebd] = part('brett-en', ['ben-k1234abcd' => ['english', 'x1']], '0'); [$eg, $egd] = part('geschichten-en', ['dorf1-1' => ['story', 'x2']], '0');
    $write('en', $ebd, $egd); $http->files += [$ebd['url'] => $eb, $egd['url'] => $eg]; $http->asked = [];
    check($order->languages() === ['de'] && $c->stories('en')->data['state'] === 'missing' && $c->stories('fr')->data['state'] === 'none' && $c->stories('../x')->data['state'] === 'missing', 'vor dem Öffnen');
    $order->seen('en'); $w = $cfg->v; $time->now += 60; $order->seen('en'); check(isset($w['voices_langs']) && $cfg->v === $w, 'höchstens einmal am Tag geschrieben');
    $order->seen('../'); check($order->languages() === ['en'], 'nur benutzte Sprachen'); $job->go();
    check($http->asked === [$ebd['url']] && $v->list('en') === ['ben-k1234abcd' => 'x1'] && $v->list() === [] && $v->list('fr') === [], 'nur Englisch geladen');
    check($c->play('ben-k1234abcd', 'en')->data === 'english' && $c->play('ben-k1234abcd')->status === 404 && $c->play('ben-k1234abcd', '../')->status === 404, 'Ausliefern je Sprache');
    $order->seen('de'); $order->askStories('en'); $job->go();
    check($v->list('en') === ['ben-k1234abcd' => 'x1', 'dorf1-1' => 'x2'] && count($v->list()) === 2 && $c->play('ben-k1234abcd')->data === '0123456789' && $c->play('dorf1-1', 'en')->data === 'story', 'zwei Sprachen nebeneinander');
    check($c->status()->data['board'] === ['state' => 'ready', 'count' => 2, 'mb' => 0], 'Verwaltung zählt alle Sprachen');
    $order->seen('fr'); check($c->status()->data['board']['state'] === 'ready' && $order->due() === [], 'Sprache ohne Aufnahmen stört nicht');
    $time->now += 91 * 86400; check($order->languages() === ['de'], 'nach drei Monaten vergessen'); $app->dirs = []; $cfg->v = [];

    // Nur vom eigenen Release, nur stimmige Verzeichnisse
    foreach ([['url' => 'https://example.org/x.bin'], ['sha256' => 'x'], ['bytes' => 2], ['index' => ['../x' => [0, 1, 'a']]], ['index' => []]] as $bad) {
        check(Depot::valid($bad + $bd) === null, 'ungültig: ' . key($bad));
    }
    // Die echten Verzeichnisse: Jede Sprache hat beide Teile, und der Server nimmt sie an.
    $v->root = __DIR__ . '/..'; $app->dirs = [];
    foreach (['de', 'en', 'es', 'fr', 'it', 'ja', 'nl', 'pl', 'pt', 'ru', 'zh'] as $l) {
        foreach (Voices::parts($l) as $p) { check($v->status($p)['state'] === 'missing' && $v->status($p)['mb'] > 0, "Verzeichnis $p"); }
    }
    foreach ([...glob("$root/stimmen/*/*/*.json"), ...array_reverse([$root, "$root/stimmen", ...glob("$root/stimmen/*"), ...glob("$root/stimmen/*/*")])] as $f) { is_dir($f) ? rmdir($f) : unlink($f); }
    echo "Stimmen: Brett von selbst, Geschichten auf Wunsch, Prüfen, Ersetzen und Ausliefern in Ordnung\n";
}
