"""Das Werkzeug für den nächsten Chat: richtige Reihenfolge, und keine Übergabe ohne vollständigen Kommentar."""
import importlib.util, os
p = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tools', 'todo.py')
spec = importlib.util.spec_from_file_location('todo', p); T = importlib.util.module_from_spec(spec); spec.loader.exec_module(T)
k = lambda nr, stand='Todo', *labels: {'id': str(nr), 'nr': nr, 'titel': 't', 'stand': stand, 'labels': list(labels)}
alle = [k(220), k(7, 'Done'), k(8, 'In Progress'), k(9, 'Todo', T.WARTET), k(177, 'Todo', 'App'), k(12), k(11), k(None)]
assert [x['nr'] for x in T.reihe(alle)] == [12, 11], 'Reihenfolge des Boards, ohne Sammelkarten, Wartendes und Apps'
voll = '\n'.join(f'### {u}\nText\n' for u in T.UEBERGABE)
assert T.fehlt(voll) == []
assert T.fehlt(voll.replace('### Wie geprüft\nText', '')) == ['Wie geprüft']
assert T.fehlt(voll.replace('### Was offen ist\nText', '### Was offen ist\n')) == ['Was offen ist']
print('Nächstes Todo und Übergabe in Ordnung')
