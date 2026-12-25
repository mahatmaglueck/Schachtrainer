#!/usr/bin/env python3
"""Every learning phrase must use the central dictionary in all supported languages."""
import csv,json,re
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
rows=list(csv.DictReader((ROOT/'l10n/ui.csv').open(encoding='utf-8')))
texts={r['de']:r for r in rows}
langs=next(csv.reader((ROOT/'l10n/texts.csv').open(encoding='utf-8')))[1:]
keys=set()
for p in (ROOT/'src/app').glob('*.js'):
    for de,en in re.findall(r"olT\(\s*'([^']*)',\s*'([^']*)',?\s*\)",p.read_text(encoding='utf-8')):
        keys.add(de)
        assert de in texts,(str(p),de)
        for lang in langs:
            value=texts[de].get(lang,'')
            assert value.strip(),(lang,de)
            assert sorted(re.findall(r'\{\w+\}',value))==sorted(re.findall(r'\{\w+\}',de)),(lang,de)
assert keys,'Keine Lerntexte gefunden, das Suchmuster passt nicht mehr zum Code'
for lang in langs:
    if lang=='de':continue
    s=(ROOT/'js'/f'lang-{lang}.js').read_text(encoding='utf-8')
    d=json.loads(s[s.index('=')+1:s.rindex(';')])
    for key in keys:
        assert d['ui'].get(key)==texts[key][lang],(lang,key)
print(f'{len(keys)} learning phrases fully generated in all {len(langs)} languages')
