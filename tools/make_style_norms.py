"""stdin: anonymisierte JSONL, eine Zeile je Person und Tempo mit Profilfeldern."""
import json
import statistics
import sys
from collections import defaultdict

samples = defaultdict(dict)
for line in sys.stdin:
    row = json.loads(line)
    key = f"{row['speed']}/{row['elo'] // 200 * 200}"
    a = row['analysis']
    if a['analysed'] >= 20 and a['moves'] >= 400:
        samples[key][row['anonymous_id']] = a

cells = {}
for key, people in samples.items():
    values = defaultdict(list)
    for a in people.values():
        for k in ('captures', 'checks', 'early_queen', 'castle_long', 'castle_ply'):
            if a['style'].get(k) is not None:
                values[k].append(a['style'][k])
        for k, phase in a['phases'].items():
            if phase['n'] >= 200:
                values[k].append(phase['blun'])
    cells[key] = {k: [len(v), statistics.mean(v), statistics.stdev(v)]
                  for k, v in values.items() if len(v) >= 200}
print(json.dumps({'v': 1, 'cells': cells}, allow_nan=False, sort_keys=True))
