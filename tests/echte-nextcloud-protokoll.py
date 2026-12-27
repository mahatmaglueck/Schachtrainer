#!/usr/bin/env python3
"""Liest nextcloud.log und bricht ab, wenn die App darin Fehler oder Warnungen hinterlässt (tests/echte-nextcloud.sh)."""
import json, sys
schlecht, gesehen = [], set()
for zeile in open(sys.argv[1], encoding='utf-8', errors='replace'):
    try:
        e = json.loads(zeile)
    except ValueError:
        continue
    ganz = json.dumps(e, ensure_ascii=False)
    if 'chachtrainer' not in ganz or e.get('level', 0) < 2:
        continue
    x = e.get('exception') or {}
    text = f"{e.get('app')}: {str(e.get('message'))[:300]}" + (f" [{x.get('Exception')}: {str(x.get('Message'))[:300]} in {x.get('File')}:{x.get('Line')}]" if x else '')
    if e.get('data'):
        text += ' ' + json.dumps(e['data'], ensure_ascii=False)[:200]
    if text not in gesehen:
        gesehen.add(text); schlecht.append(f"Stufe {e['level']} {e.get('method')} {str(e.get('url'))[:90]}\n   {text}")
print('\n'.join(schlecht) or 'Protokoll ohne Fehler der App')
sys.exit(1 if schlecht else 0)
