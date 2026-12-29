#!/usr/bin/env python3
"""Das nächste Todo vom Board „Roadmap Schachtrainer“, damit jeder neue Chat dort weitermacht, wo der letzte aufgehört hat.

python3 tools/todo.py                        zeigt, was gerade in Arbeit ist und was als Nächstes dran ist
python3 tools/todo.py start 283              setzt das Ticket auf „In Progress“
python3 tools/todo.py frage 283 text.md      hinterlegt eine Frage an René und stellt das Ticket zurück
python3 tools/todo.py fertig 283 text.md     hinterlegt die Übergabe und setzt das Ticket auf „Done“

Die Reihenfolge steht auf dem Board: Von oben nach unten, was nicht auf René wartet. Braucht die angemeldete GitHub-Kommandozeile `gh`."""
import json, re, subprocess, sys

REPO, NUTZER, BOARD = 'mahatmaglueck/Schachtrainer', 'mahatmaglueck', '5'
PROJEKT, FELD = 'PVT_kwHOBUrND84BxEfQ', 'PVTSSF_lAHOBUrND84BxEfQzhu-NgE'
STAND = {'Todo': 'f75ad846', 'In Progress': '47fc9ee4', 'Done': '98236657'}
WARTET = 'wartet auf René'
# Sammelkarten bündeln andere Tickets, „App“ kommt erst nach Version 2.0.
SAMMEL, SPAETER = {220, 221, 222, 265}, 'App'
UEBERGABE = ['Was ist jetzt anders', 'Wo im Code', 'Wie geprüft', 'Was offen ist']


def gh(*args):
    r = subprocess.run(['gh', *args], capture_output=True, text=True)
    if r.returncode:
        sys.exit(r.stderr.strip() or 'gh hat nicht geantwortet')
    return r.stdout


def karten():
    d = json.loads(gh('project', 'item-list', BOARD, '--owner', NUTZER, '--limit', '500', '--format', 'json'))
    return [{'id': x['id'], 'nr': x['content'].get('number'), 'titel': x['title'], 'stand': x.get('status'),
             'labels': x.get('labels') or []} for x in d['items']]


def reihe(alle):
    return [k for k in alle if k['stand'] == 'Todo' and k['nr'] and k['nr'] not in SAMMEL
            and SPAETER not in k['labels'] and WARTET not in k['labels']]


def fehlt(text):
    """Überschriften, die in einer Übergabe fehlen oder unter denen nichts steht."""
    teile = re.split(r'^#+\s*(.+?)\s*$', text, flags=re.M)
    da = {t.strip(' :'): i.strip() for t, i in zip(teile[1::2], teile[2::2])}
    return [u for u in UEBERGABE if not da.get(u)]


def setze(nr, stand):
    k = next((k for k in karten() if k['nr'] == nr), None) or sys.exit(f'{nr} steht nicht auf dem Board')
    gh('project', 'item-edit', '--id', k['id'], '--project-id', PROJEKT, '--field-id', FELD,
       '--single-select-option-id', STAND[stand])
    print(f'{nr} „{k["titel"]}“ steht auf {stand}')


def main(a):
    if not a:
        alle = karten()
        for k in alle:
            if k['stand'] == 'In Progress':
                print(f'In Arbeit: {k["nr"]} · {k["titel"]}')
        for i, k in enumerate(reihe(alle)[:5]):
            print(('Als Nächstes: ' if not i else 'Danach:       ') + f'{k["nr"]} · {k["titel"]}')
        for k in alle:
            if WARTET in k['labels']:
                print(f'Wartet auf René: {k["nr"]} · {k["titel"]}')
        return
    was, nr = a[0], int(a[1])
    if was == 'start':
        return setze(nr, 'In Progress')
    text = open(a[2], encoding='utf-8').read()
    if was == 'fertig':
        if fehlt(text):
            sys.exit('Der Übergabe fehlt: ' + ', '.join(fehlt(text)))
        gh('issue', 'comment', str(nr), '-R', REPO, '--body', text)
        return setze(nr, 'Done')
    if was == 'frage':
        gh('issue', 'comment', str(nr), '-R', REPO, '--body', text)
        gh('issue', 'edit', str(nr), '-R', REPO, '--add-label', WARTET)
        return setze(nr, 'Todo')
    sys.exit(__doc__)


if __name__ == '__main__':
    main(sys.argv[1:])
