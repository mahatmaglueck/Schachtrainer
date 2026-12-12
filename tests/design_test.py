#!/usr/bin/env python3
"""Prüft das Designsystem: keine festen Schriftgrößen, Rundungen oder Zwischen-Schriftstärken
außerhalb der Grundwerte in src/trainer.html. Aufruf: python3 tests/design_test.py"""
import re, glob, os, sys
ROOT = os.path.join(os.path.dirname(__file__), '..')
files = [os.path.join(ROOT, 'src/trainer.html')] + sorted(glob.glob(os.path.join(ROOT, 'src/app/*.js')))
# Ausnahmen: Figurenschrift im Mini-Brett (unsichtbar, nur Platzhalter) und das große Symbol im leeren Zustand
ALLOW = {'font-size:6px', 'font-size:7.5px', 'font-size:64px'}
bad = 0
for f in files:
    s = open(f, encoding='utf-8').read()
    block = s.split('/* ================= Designsystem', 1)
    body = s if len(block) == 1 else block[0] + block[1].split('color-scheme:dark}}', 1)[-1]
    for m in re.finditer(r'font-size:\s*[\d.]+px|font:\s*(?:\d{3}\s+)?[\d.]+px|border-radius:\s*[\d.]+px(?=[;}"\'`!])|font-weight:\s*(?:550|650|800)\b', body):
        t = re.sub(r'\s', '', m.group(0))
        if t in ALLOW: continue
        line = body[:m.start()].count('\n') + 1
        print(f'FEHLER {os.path.relpath(f, ROOT)}:{line}: {m.group(0)} – bitte einen Grundwert (var(--fs-…), var(--r-…)) nutzen')
        bad += 1
if bad:
    print(f'{bad} Abweichungen vom Designsystem'); sys.exit(1)
print('Designsystem eingehalten')
