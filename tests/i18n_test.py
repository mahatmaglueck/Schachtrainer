import re
#!/usr/bin/env python3
"""Prüft die Übersetzungen: jede Zeile hat alle Sprachen, keine leeren Felder,
und jede Übersetzung enthält dieselben Platzhalter ({n}, {0}, …) wie das Original.
Aufruf: python3 tests/i18n_test.py"""
import csv, re, sys, os
ROOT = os.path.join(os.path.dirname(__file__), '..')
PH = re.compile(r'\{[A-Za-z0-9_]+\}')
bad = 0
def err(m):
    global bad
    bad += 1
    if bad <= 40: print('FEHLER', m)
for name, src in (('texts.csv', 'de'), ('ui.csv', 'de')):
    rows = list(csv.reader(open(os.path.join(ROOT, 'l10n', name), encoding='utf-8')))
    head, rows = rows[0], rows[1:]
    seen = set()
    for i, r in enumerate(rows, 2):
        if not r or not any(r): continue
        if len(r) != len(head):
            err(f'{name}:{i}: {len(r)} statt {len(head)} Spalten'); continue
        d = dict(zip(head, r))
        key = d.get('key', d['de'])
        if key in seen: err(f'{name}:{i}: doppelter Schlüssel {key[:50]!r}')
        seen.add(key)
        if re.search(r'Üben\s*→', d['de']) or re.search(r'Practice\s*→', d.get('en', '')):
            err(f'{name}:{i}: veralteter Pfad „Üben →“ ({key[:40]!r}) – Partien liegen unter Profil → Meine Partien')
        want = sorted(PH.findall(d[src]))
        for lang in head:
            if lang == 'key': continue
            if not d[lang].strip(): err(f'{name}:{i}: {lang} leer ({key[:40]!r})'); continue
            if sorted(PH.findall(d[lang])) != want:
                err(f'{name}:{i}: {lang} Platzhalter {sorted(PH.findall(d[lang]))} statt {want} ({key[:40]!r})')
    print(f'{name}: {len(rows)} Zeilen, {len(head) - (1 if "key" in head else 0)} Sprachen')
import glob
for f in [os.path.join(ROOT, 'src', 'trainer.html')] + sorted(glob.glob(os.path.join(ROOT, 'src', 'app', '*.js'))):
    t = re.sub(r'/\*.*?\*/|<!--.*?-->', '', open(f, encoding='utf-8').read(), flags=re.S)
    for m in re.finditer(r'Üben\s*→|Practice\s*→', t):
        err(f'{os.path.relpath(f, ROOT)}: veralteter Pfad {m.group(0)!r}')
if bad:
    print(f'{bad} Übersetzungsfehler'); sys.exit(1)
print('Alle Übersetzungen vollständig')
