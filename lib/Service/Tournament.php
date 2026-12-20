<?php
declare(strict_types=1);

namespace OCA\Schachtrainer\Service;

/** Eine Turnierleitung, ein unabhängiger Raum. Geheimnisse verlassen nie die Rollenansicht. */
final class Tournament {
    private const TIMES = ['1+0','3+2','5+0','10+0','10+5','15+10'];
    private const RESULTS = ['1','h','0',null];
    public static function fresh(): array {
        return ['players'=>[], 'rounds'=>[], 'mode'=>'fair', 'boards'=>0, 'total'=>5, 'start'=>1200,
            'k'=>32, 'next'=>1, 'v'=>0, 'join'=>'', 'expires'=>0, 'tv'=>'', 'tickets'=>[], 'clocks'=>[],
            // 1.83.0: wie im eigenständigen Schachturnier – Wertung mit Mut-Bonus, Turniername, Siegerehrung und Abstimmung
            'scoring'=>'bonus', 'title'=>'', 'finished'=>false, 'votes'=>[],
            // Persönliche Wiedereinstiegs-Codes (nur als Hash) und Beginn der ersten Runde für die Ablage in Nextcloud.
            'logins'=>[], 'started'=>0];
    }
    /** Spielerkarten bleiben 48 Stunden gültig, auch wenn die Anmeldung um Mitternacht schließt. */
    private const TICKET_MS = 48*3600*1000;
    /** Ein persönlicher QR-Login der Leitung gilt einmal und höchstens 24 Stunden. */
    private const LOGIN_MS = 24*3600*1000;

    /** Alle Zugänge eines Spielers ungültig machen (Abmelden erzwingen, neuer persönlicher QR). */
    private function revoke(array &$s, int $id): void {
        $s['tickets'] = array_filter($s['tickets'], fn($t)=>$t['id'] !== $id);
        $s['logins'] = array_filter($s['logins'], fn($t)=>$t['id'] !== $id);
    }

    private function ticket(array &$s, int $pid, int $now): string {
        $token = bin2hex(random_bytes(24));
        $s['tickets'] = array_filter($s['tickets'], fn($t)=>$t['exp'] > $now);
        $s['tickets'][hash('sha256',$token)] = ['id'=>$pid,'exp'=>$now + self::TICKET_MS];
        return $token;
    }

    private function cleanName($raw): string {
        return is_string($raw) ? trim(preg_replace('/[\p{C}\s]+/u',' ', $raw)) : '';
    }

    /** Elo-Angabe: Zahl oder leer (dann gilt die Standard-Elo des Turniers). */
    private function cleanElo(array $in) {
        $elo = $in['elo'] ?? null;
        $this->requireThat($elo === null || (is_int($elo) && $elo >= 100 && $elo <= 3000));
        return $elo;
    }

    private function index(array $s, $id): int {
        $index = array_search($id, array_column($s['players'], 'id'), true);
        $this->requireThat($index !== false);
        return $index;
    }

    private function played(array $s, int $id): bool {
        foreach ($s['rounds'] as $round) {
            foreach ($round as $g) {
                // Nur zugeschaut zählt nicht als gespielt.
                if (($g['w']===$id || $g['b']===$id) && $g['r']!=='watch') {
                    return true;
                }
            }
        }
        return false;
    }

    private function requireThat(bool $ok, string $message='invalid', int $code=400): void {
        if (!$ok) {
            throw new \DomainException($message, $code);
        }
    }

    private function add(array &$s, array $in): int {
        $name = $this->cleanName($in['name'] ?? null);
        $elo = $this->cleanElo($in);
        $this->requireThat($name !== '' && mb_strlen($name) <= 30);
        $this->requireThat(count($s['players']) < 64, 'limit');
        foreach ($s['players'] as $p) {
            $this->requireThat(mb_strtolower($name) !== mb_strtolower($p['name']), 'duplicate', 409);
        }
        $id = $s['next']++;
        $s['players'][] = compact('id','name','elo');
        return $id;
    }

    private function draw(array &$s, array $in, int $now): void {
        $ri = count($s['rounds']);
        $this->requireThat(!$s['finished'], 'finished', 409);
        $this->requireThat($ri < 64 && ($s['mode']==='fair' || $ri < $s['total']), 'limit');
        if (!$ri) {
            $s['started'] = $now;
        }
        foreach ($s['rounds'] as $round) {
            foreach ($round as $game) {
                $this->requireThat($game['r'] !== null, 'unfinished');
            }
        }
        $available = [];
        foreach ($s['players'] as $p) {
            if (empty($p['away'])) {
                $available[$p['id']] = true;
            }
        }
        $this->requireThat(count($available) >= 2 && is_array($in['pairs'] ?? null));
        $expected = intdiv(count($available), 2);
        if ($s['mode']==='fair' && $s['boards']) {
            $expected = min($expected, $s['boards']);
        }
        $games = [];
        foreach ($in['pairs'] as $pair) {
            $w = $pair['w'] ?? null;
            $b = $pair['b'] ?? null;
            $this->requireThat(is_int($w) && isset($available[$w]));
            unset($available[$w]);
            $r = null;
            if ($b !== null) {
                $this->requireThat(is_int($b) && isset($available[$b]));
                unset($available[$b]);
                $expected--;
            } else {
                $r = $s['mode']==='fair' ? 'watch' : 'bye';
            }
            $games[] = compact('w','b','r') + ['gid'=>bin2hex(random_bytes(12)), 'p'=>[]];
        }
        $this->requireThat(!$available && $expected===0);
        $s['rounds'][] = $games;
        $s['clocks'] = [];
    }

    /** Die laufende Zeit wird beim Lesen berechnet. Nur Aktionen schreiben in die Datenbank. */
    private function clock(array &$s, string $gid, array $in, int $now): array {
        $clock = $s['clocks'][$gid] ?? ['v'=>0,'w'=>600000,'b'=>600000,'turn'=>'w','preset'=>'10+0',
            'running'=>false,'fallen'=>null,'moves'=>0];
        $side = $clock['turn'];
        if ($clock['running']) {
            $clock[$side] = max(0, $clock[$side] - max(0, $now - $clock['anchor']));
            if (!$clock[$side]) {
                $clock['running'] = false;
                $clock['fallen'] = $side;
            }
        }
        $action = $in['action'] ?? 'read';
        if ($action !== 'read') {
            $this->requireThat(($in['cv'] ?? null)===$clock['v'], 'changed', 409);
            if ($action==='tap' && $clock['running'] && ($in['side'] ?? null)===$side) {
                $clock[$side] += 1000 * (int)explode('+', $clock['preset'])[1];
                $clock['turn'] = $side==='w' ? 'b' : 'w';
                $clock['moves']++;
            } elseif ($action==='start' && !$clock['running'] && !$clock['fallen']) {
                $clock['running'] = true;
            } elseif ($action==='pause' && $clock['running']) {
                $clock['running'] = false;
            } elseif ($action==='reset' && !$clock['running'] && in_array($in['preset'] ?? null,self::TIMES,true)) {
                $clock['preset'] = $in['preset'];
                $clock['w'] = $clock['b'] = (int)$clock['preset'] * 60000;
                $clock['turn'] = 'w';
                $clock['moves'] = 0;
                $clock['fallen'] = null;
            } else {
                throw new \DomainException('changed', 409);
            }
            $clock['anchor'] = $now;
            $clock['v']++;
            $s['clocks'][$gid] = $clock;
        }
        unset($clock['anchor']);
        return $clock;
    }

    public function handle(array &$s, bool $owner, array $in, int $now): array {
        $s += self::fresh();
        // Ältere Turniere ohne Startzeit bekommen sie einmalig, damit der Ordnername gleich bleibt.
        if ($s['rounds'] && !$s['started']) {
            $s['started'] = $now;
        }
        $code = null;
        $op = $in['op'] ?? 'sync';
        $token = $in['token'] ?? '';
        $role = $owner ? 'admin' : 'guest';
        $pid = null;
        $newToken = null;
        $open = $s['expires'] > $now && $s['join'] !== '';
        if (!$owner) {
            $this->requireThat(is_string($token) && strlen($token)===48,'expired',403);
            $hash = hash('sha256',$token);
            if (hash_equals($s['tv'],$token)) {
                $role = 'tv';
            } elseif (isset($s['tickets'][$hash]) && $s['tickets'][$hash]['exp'] > $now) {
                $role = 'player';
                $pid = $s['tickets'][$hash]['id'];
            } elseif ($op==='relogin' && isset($s['logins'][$hash]) && $s['logins'][$hash]['exp'] > $now) {
                // Wiedereinstieg nur über den persönlichen QR der Leitung. Der Code gilt genau einmal.
                $pid = $s['logins'][$hash]['id'];
                unset($s['logins'][$hash]);
                $s['players'][$this->index($s,$pid)]['away'] = false;
                $newToken = $this->ticket($s, $pid, $now);
                $role = 'player';
                $s['v']++;
                $op = 'sync';
            } elseif ($op==='join' && $open && hash_equals($s['join'],$token)) {
                // Der allgemeine Spieler-QR gilt nur für neue Namen. Bekannte Spieler brauchen ihren persönlichen QR.
                $name = $this->cleanName($in['name'] ?? null);
                foreach ($s['players'] as $p) {
                    $this->requireThat($name === '' || mb_strtolower($name) !== mb_strtolower($p['name']), 'taken', 409);
                }
                $pid = $this->add($s, $in);
                $newToken = $this->ticket($s, $pid, $now);
                $role = 'player';
                $s['v']++;
                $op = 'sync';
            } else {
                throw new \DomainException('expired',403);
            }
        }
        if ($op==='vote') {
            // Partie des Abends: nur Spieler, nur während der Siegerehrung, nicht für die eigene Partie.
            $this->requireThat($role==='player', 'expired', 403);
            $this->requireThat($s['finished'], 'changed', 409);
            $key = $in['key'] ?? null;
            if ($key === null) {
                unset($s['votes'][$pid]);
            } else {
                $this->requireThat(is_string($key) && preg_match('/^(\d+)-(\d+)$/', $key, $m) === 1);
                $g = $s['rounds'][(int)$m[1]][(int)$m[2]] ?? null;
                $this->requireThat($g && $g['b'] && $g['r'] !== null && !in_array($pid, [$g['w'],$g['b']], true));
                $s['votes'][$pid] = $key;
            }
            $s['v']++;
            $op = 'sync';
        }
        if (in_array($op,['clock','report','result'],true)) {
            $ri = count($s['rounds'])-1;
            $found = false;
            foreach ($s['rounds'] as $i=>$round) {
                if ($op !== 'result' && $i !== $ri) {
                    continue;
                }
                foreach ($round as $j=>$item) {
                    if ($item['b'] && $item['gid']===($in['gid'] ?? null)) {
                        $found = true;
                        $game =& $s['rounds'][$i][$j];
                        break 2;
                    }
                }
            }
            $this->requireThat($found, 'changed', 410);
            $this->requireThat($owner || ($role==='player' && in_array($pid,[$game['w'],$game['b']],true)), 'expired',403);
            if ($op !== 'result') {
                $this->requireThat($game['r']===null, 'changed',410);
            }
            if ($op==='clock') {
                return ['clock'=>$this->clock($s, $game['gid'], $in, $now)];
            }
            $this->requireThat(array_key_exists('r',$in) && in_array($in['r'],self::RESULTS,true));
            if ($op==='report') {
                $this->requireThat($role==='player','expired',403);
                if ($in['r']===null) {
                    unset($game['p'][$pid]);
                } else {
                    $game['p'][$pid] = $in['r'];
                }
                $s['v']++;
                $op='sync';
            }
        }
        if ($op !== 'sync') {
            $this->requireThat($owner, 'expired',403);
            $this->requireThat(($in['v'] ?? null)===$s['v'],'changed',409);
            switch ($op) {
                case 'invite':
                    $s['join'] = bin2hex(random_bytes(24));
                    $s['expires'] = (new \DateTimeImmutable('tomorrow', new \DateTimeZone('Europe/Berlin')))->getTimestamp()*1000;
                    break;
                case 'stop':
                    $s['join'] = '';
                    break;
                case 'tv':
                    $s['tv'] = bin2hex(random_bytes(24));
                    break;
                case 'add':
                    $this->add($s,$in);
                    break;
                case 'edit':
                    $index = $this->index($s, $in['id'] ?? null);
                    if (array_key_exists('name', $in)) {
                        $name = $this->cleanName($in['name']);
                        $this->requireThat($name !== '' && mb_strlen($name) <= 30);
                        foreach ($s['players'] as $i=>$p) {
                            $this->requireThat($i===$index || mb_strtolower($name) !== mb_strtolower($p['name']), 'duplicate', 409);
                        }
                        $s['players'][$index]['name'] = $name;
                    }
                    if (array_key_exists('elo', $in)) {
                        $s['players'][$index]['elo'] = $this->cleanElo($in);
                    }
                    break;
                case 'login':
                    // Neuer persönlicher QR: alte Codes und laufende Anmeldungen dieses Spielers enden.
                    $id = $s['players'][$this->index($s, $in['id'] ?? null)]['id'];
                    $this->revoke($s, $id);
                    $code = bin2hex(random_bytes(24));
                    $s['logins'][hash('sha256',$code)] = ['id'=>$id,'exp'=>$now + self::LOGIN_MS];
                    break;
                case 'kick':
                    // Rauswerfen: abmelden und für die nächste Auslosung abwesend. Zurück nur per persönlichem QR.
                    $index = $this->index($s, $in['id'] ?? null);
                    $this->revoke($s, $s['players'][$index]['id']);
                    $s['players'][$index]['away'] = true;
                    break;
                case 'remove':
                    // Wer schon gespielt hat, bleibt in der Wertung und wird nur abwesend gemeldet.
                    $index = $this->index($s, $in['id'] ?? null);
                    $this->requireThat(!$this->played($s, $s['players'][$index]['id']), 'played', 409);
                    $id = $s['players'][$index]['id'];
                    array_splice($s['players'], $index, 1);
                    $this->revoke($s, $id);
                    unset($s['votes'][$id]);
                    break;
                case 'confirmAll':
                    // Alle Partien der laufenden Runde, bei denen beide Meldungen übereinstimmen.
                    $ri = count($s['rounds'])-1;
                    $this->requireThat($ri >= 0);
                    foreach ($s['rounds'][$ri] as &$g) {
                        if ($g['b'] && $g['r']===null && count($g['p'])===2 && count(array_unique(array_values($g['p'])))===1) {
                            $g['r'] = array_values($g['p'])[0];
                            $g['p'] = [];
                            unset($s['clocks'][$g['gid']]);
                        }
                    }
                    unset($g);
                    break;
                case 'finish':
                    $on = $in['on'] ?? null;
                    $this->requireThat(is_bool($on));
                    if ($on) {
                        foreach ($s['rounds'] as $round) {
                            foreach ($round as $g) {
                                $this->requireThat($g['r'] !== null, 'unfinished');
                            }
                        }
                        $this->requireThat(count($s['rounds']) > 0, 'unfinished');
                    }
                    $s['finished'] = $on;
                    break;
                case 'away':
                    // Nur die nächste Auslosung ändert sich. Offene Partien bleiben spielbar.
                    $index = array_search($in['id'] ?? null, array_column($s['players'], 'id'), true);
                    $this->requireThat($index !== false);
                    $this->requireThat(!array_key_exists('away', $in) || is_bool($in['away']));
                    // Ältere Clients senden nur die ID zum Umschalten.
                    $s['players'][$index]['away'] = $in['away'] ?? empty($s['players'][$index]['away']);
                    break;
                case 'settings':
                    // Modus, Bretter und Runden nur vor der ersten Runde. Wertung, Elo-Tempo und Name jederzeit.
                    if (array_key_exists('mode', $in)) {
                        $this->requireThat(!$s['rounds'] && in_array($in['mode'],['swiss','rr','fair'],true));
                        $s['mode']=$in['mode'];
                        $s['boards']=max(0,min(32,(int)($in['boards'] ?? 0)));
                        $s['total']=max(1,min(64,(int)($in['total'] ?? 5)));
                    }
                    if (array_key_exists('k', $in)) {
                        $this->requireThat(is_int($in['k']) && $in['k'] >= 10 && $in['k'] <= 60);
                        $s['k'] = $in['k'];
                    }
                    if (array_key_exists('start', $in)) {
                        $this->requireThat(is_int($in['start']) && $in['start'] >= 100 && $in['start'] <= 3000);
                        $s['start'] = $in['start'];
                    }
                    if (array_key_exists('scoring', $in)) {
                        $this->requireThat(in_array($in['scoring'], ['bonus','classic'], true));
                        $s['scoring'] = $in['scoring'];
                    }
                    if (array_key_exists('title', $in)) {
                        $title = $this->cleanName($in['title']);
                        $this->requireThat(mb_strlen($title) <= 60);
                        $s['title'] = $title;
                    }
                    break;
                case 'draw':
                    if ($s['mode']==='rr' && !$s['rounds']) {
                        $n = count(array_filter($s['players'],fn($p)=>empty($p['away'])));
                        $s['total'] = $n%2 ? $n : $n-1;
                    }
                    $this->draw($s,$in,$now);
                    break;
                case 'result':
                    $game['r']=$in['r'];
                    $game['p']=[];
                    unset($s['clocks'][$game['gid']]);
                    break;
                case 'undo':
                    $this->requireThat(!$s['finished'], 'finished', 409);
                    array_pop($s['rounds']);
                    $s['clocks']=[];
                    break;
                case 'end':
                    $s = ['v'=>$s['v']] + self::fresh();
                    break;
                default:
                    throw new \DomainException('invalid',400);
            }
            $s['v']++;
        }
        $view = $s;
        unset($view['tickets'],$view['clocks'],$view['next'],$view['votes'],$view['logins']);
        if ($owner) {
            // Nur die Leitung sieht, wer gerade angemeldet ist.
            $view['online'] = array_values(array_unique(array_map(fn($t)=>$t['id'],
                array_filter($s['tickets'], fn($t)=>$t['exp'] > $now))));
        }
        // Abstimmung: alle sehen nur die Summe je Partie, Spieler zusätzlich ihre eigene Stimme.
        $view['tally'] = array_count_values(array_values($s['votes']));
        $view['voters'] = count($s['votes']);
        if ($role==='player') {
            $view['myVote'] = $s['votes'][$pid] ?? null;
        }
        if (!$owner) {
            unset($view['tv']);
            foreach ($view['rounds'] as &$rd) {
                foreach ($rd as &$g) {
                    if ($role==='tv' || !in_array($pid,[$g['w'],$g['b']],true)) {
                        $g['p']=[];
                    }
                }
                unset($g);
            }
            unset($rd);
        }
        if ($s['expires'] <= $now || $role==='player') {
            unset($view['join']);
        }
        return ['state'=>$view, 'role'=>$role, 'pid'=>$pid, 'ticket'=>$newToken] + ($code ? ['code'=>$code] : []);
    }
}
