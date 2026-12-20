"""Prüft die unabhängige Profilfunktion ohne Schachserver oder echte Personen."""
import ast
from pathlib import Path
import unittest

tree = ast.parse((Path(__file__).parents[1] / 'engine/app/bots.py').read_text())
tree.body = [f for f in tree.body if isinstance(f, ast.FunctionDef) and f.name == 'describe']
exec(compile(tree, 'bots.py', 'exec'))


class Profile(unittest.TestCase):
    def setUp(self):
        self.p = dict(elo=1510, speed='rapid', analysis=dict(
            analysed=20, moves=401, rates={'mmate': 1},
            style={'captures': .25, 'checks': .04},
            phases={'endspiel': {'blun': .08, 'n': 199}, 'mittelspiel': {'blun': .04, 'n': 201}}))
        self.norms = {'rapid/1400': {'captures': [200, .15, .04], 'checks': [199, .16, .01],
                                    'endspiel': [201, .03, .01], 'mittelspiel': [201, .038, .01]}}

    def test_scoped_evidence(self):
        self.assertEqual([x['key'] for x in describe(self.p, self.norms)], ['captures'])
        self.p['speed'] = 'blitz'
        self.assertFalse(describe(self.p, self.norms))

    def test_small(self):
        self.p['analysis']['analysed'] = 19
        self.assertFalse(describe(self.p, self.norms))

    def test_one_phase(self):
        a = self.p['analysis']['phases']
        a['endspiel']['n'] = 200
        a['mittelspiel']['blun'] = .10
        self.assertEqual([x['key'] for x in describe(self.p, self.norms)], ['mittelspiel', 'captures'])


if __name__ == '__main__':
    unittest.main()
