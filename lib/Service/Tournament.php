<?php
declare(strict_types=1);

namespace OCA\Schachtrainer\Service;

/** Eine Turnierleitung, ein unabhängiger Raum. Geheimnisse verlassen nie die Rollenansicht. */
final class Tournament {
    private const TIMES = ['1+0','3+2','5+0','10+0','10+5','15+10'];
    private const RESULTS = ['1','h','0',null];
    public static function fresh(): array {
        return ['players'=>[], 'rounds'=>[], 'mode'=>'fair', 'boards'=>0, 'total'=>5, 'start'=>1200,
            'k'=>32, 'next'=>1, 'v'=>0, 'join'=>'', 'expires'=>0, 'tv'=>'', 'tickets'=>[], 'clocks'=>[]];
    }

    private function requireThat(bool $ok, string $message='invalid', int $code=400): void {
        if (!$ok) {
            throw new \DomainException($message, $code);
        }
    }

    private function add(array &$s, array $in): int {
        $name = is_string($in['name'] ?? null) ? trim(preg_replace('/[\p{C}\s]+/u',' ', $in['name'])) : '';
        $elo = $in['elo'] ?? 1200;
        $this->requireThat($name !== '' && mb_strlen($name) <= 30 && is_int($elo) && $elo >= 100 && $elo <= 3000);
        $this->requireThat(count($s['players']) < 64, 'limit');
        foreach ($s['players'] as $p) {
            $this->requireThat(mb_strtolower($name) !== mb_strtolower($p['name']), 'duplicate', 409);
        }
        $id = $s['next']++;
        $s['players'][] = compact('id','name','elo');
        return $id;
    }

    private function draw(array &$s, array $in): void {
        $ri = count($s['rounds']);
        $this->requireThat($ri < 64 && ($s['mode']==='fair' || $ri < $s['total']), 'limit');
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
            } elseif ($op==='join' && $open && hash_equals($s['join'],$token)) {
                $pid = $this->add($s, $in);
                $newToken = bin2hex(random_bytes(24));
                $s['tickets'][hash('sha256',$newToken)] = ['id'=>$pid,'exp'=>$s['expires']];
                $role = 'player';
                $s['v']++;
                $op = 'sync';
            } else {
                throw new \DomainException('expired',403);
            }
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
                case 'away':
                    // Nur die nächste Auslosung ändert sich. Offene Partien bleiben spielbar.
                    $index = array_search($in['id'] ?? null, array_column($s['players'], 'id'), true);
                    $this->requireThat($index !== false);
                    $this->requireThat(!array_key_exists('away', $in) || is_bool($in['away']));
                    // Ältere Clients senden nur die ID zum Umschalten.
                    $s['players'][$index]['away'] = $in['away'] ?? empty($s['players'][$index]['away']);
                    break;
                case 'settings':
                    $this->requireThat(!$s['rounds'] && in_array($in['mode'] ?? null,['swiss','rr','fair'],true));
                    $s['mode']=$in['mode'];
                    $s['boards']=max(0,min(32,(int)($in['boards'] ?? 0)));
                    $s['total']=max(1,min(64,(int)($in['total'] ?? 5)));
                    break;
                case 'draw':
                    if ($s['mode']==='rr' && !$s['rounds']) {
                        $n = count(array_filter($s['players'],fn($p)=>empty($p['away'])));
                        $s['total'] = $n%2 ? $n : $n-1;
                    }
                    $this->draw($s,$in);
                    break;
                case 'result':
                    $game['r']=$in['r'];
                    $game['p']=[];
                    unset($s['clocks'][$game['gid']]);
                    break;
                case 'undo':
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
        unset($view['tickets'],$view['clocks'],$view['next']);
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
        return ['state'=>$view, 'role'=>$role, 'pid'=>$pid, 'ticket'=>$newToken];
    }
}
