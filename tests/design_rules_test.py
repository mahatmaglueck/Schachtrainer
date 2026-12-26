"""Regressionen aus dem Design-Audit, ohne echte Quelldateien zu ändern."""
import unittest
from design_test import WINDOWS, issues, sources, windows

class DesignTest(unittest.TestCase):
    def rules(self, text, name='src/app/40-heute.js'):
        return {r for r,_ in issues(name, text, {'--tap','--ink'})}

    def test_windows(self):
        files=dict(sources())
        self.assertEqual(windows(files),WINDOWS)
        files['src/app/99-neu.js']="hjModal('extra','Noch ein Fenster','')"
        self.assertEqual(windows(files),WINDOWS|{'extra'})
        files['src/app/99-neu.js']="if(!window.confirm('Sicher?'))return"
        self.assertEqual(windows(files)-WINDOWS,{'src/app/99-neu.js: Rückfrage des Browsers'})
        files['src/app/99-neu.js']="const id='x';hjModal(id,'','')"
        self.assertEqual(windows(files)-WINDOWS,{'src/app/99-neu.js: Fenster ohne festen Namen'})
        files['src/app/99-neu.js']="showConfirm();$('confirm').remove()"
        self.assertEqual(windows(files),WINDOWS)

    def test_toolbar(self):
        path='src/app/07-reiter.js'
        self.assertIn('Vier Brettaktionen mit Teilen auf Platz drei',self.rules("bot:['botEnd','cohint','botNotes','botShare']",path))
        self.assertFalse(self.rules("bot:['botEnd','cohint','botShare','botNotes']",path))

    def test_profile(self):
        path='src/app/38-held-trainerseite.js'
        self.assertIn('Profilwahl mit Ziel und Zustand',self.rules('<button data-panel="skills">',path))
        self.assertFalse(self.rules('<button data-panel="skills" aria-pressed="true" aria-controls="skills">',path))

    def test_series(self):
        path='src/app/38-held-trainerseite.js'
        self.assertIn('Aktive Verlaufskurve kennzeichnen',self.rules('<button data-series="elo">',path))
        self.assertFalse(self.rules('<button aria-pressed="true" data-series="elo">',path))

    def test_focus(self):
        for name in ('tdcoach','trainingNext'):
            self.assertIn('Kein doppelter Einstieg', self.rules(f'<button id="{name}">'))
            self.assertFalse(self.rules(f'<div id="{name}">'))
        self.assertFalse(self.rules('<button id="tdcoachname"><button id="trainingStart">'))

    def test_odds(self):
        for path in ('src/app/48-spielauswahl.js','src/app/14-gegnerliste.js'):
            for code in ('vgCard()', 'vgTraining(el)', '<button data-vg="n">'):
                self.assertIn('Vorgaben nur in Nebenabenteuern', self.rules(code,path))
        self.assertIn('Vorgaben nur in Nebenabenteuern',self.rules('vgTraining(el)','src/app/49-training.js'))
        self.assertFalse(self.rules('vgTraining(row)','src/app/61-unterricht.js'))

    def test_choice(self):
        path='src/app/32-held-portraits-chat.js'
        self.assertIn('Kapitel überschreibt Trainerwahl',self.rules("ls.set('ot-coach',s.m)",path))
        self.assertFalse(self.rules("ls.get('ot-coach','')",path))

    def test_alerts(self):
        for call in ('rvChallenge(id)', 'trainingLaunch(first)', 'newBotGame(c)'):
            self.assertIn('Meldung startet ungefragt eine Aufgabe',self.rules(call,'src/app/56-meldungen.js'))
        self.assertFalse(self.rules("goTab('train')",'src/app/56-meldungen.js'))

    def test_scope(self):
        names = dict(sources())
        for path in ('src/app/40-heute.js','src/reise.css','src/turnier/style.css','src/turnier/app.js','templates/admin.php','css/main.css','js/personal.js'):
            self.assertIn(path, names)
            self.assertIn('Schriftgröße',self.rules('.probe {font-size: 9px}',path))
        for path in ('src/app/40-heute.js','src/app/neu.js','src/app/49-probe.js'):
            self.assertTrue({'Inline-Stil','Farbe'} <= self.rules('<span style="color:#ff0000">Test</span>',path))

    def test_design_roles(self):
        self.assertIn('Aktionsfarbe statt Akzent',self.rules('.primary{background:var(--acc)}','src/turnier/style.css'))
        for path in ('src/trainer.html','src/reise.css'):
            self.assertIn('Aktionsfarbe statt Akzent',self.rules('.btn.pri{background:var(--acc)}',path))
            self.assertIn('Titelschrift über Grundwert',self.rules('h2{font-family:Georgia,serif}',path))
            self.assertNotIn('Aktionsfarbe statt Akzent',self.rules('.chip{background:var(--acc)}',path))

    def test_journey(self):
        self.assertIn('Minispiele nur in Reise',self.rules('<button data-t="mini">Test</button>'))
        self.assertIn('Stationsdesign nur in reise.css',self.rules('.mgcard{color:var(--ink)}','src/trainer.html'))
        self.assertIn('Fremde Stationsfarbe',self.rules('.mgcard:hover{background:var(--art-white)}','src/reise.css'))
        self.assertFalse(self.rules('.mgcard{color:var(--ink)}','src/reise.css'))
        self.assertIn('Keine Minispiel-Leiste',self.rules('mgReiseCard(el)'))
        self.assertIn('Benachrichtigungen nur in Nextcloud-Einstellungen',self.rules('<details id="bellSettings"></details>','src/trainer.html'))
        self.assertFalse(self.rules('<details id="bellSettings"></details>','templates/personal.php'))
        self.assertIn('Sonderaufgaben nur in Reise',self.rules("api('/api/daily')",'src/app/49-training.js'))
        self.assertFalse(self.rules("api('/api/daily')",'src/app/48-episoden.js'))
        self.assertIn('Zahnrad in der Kopfzeile',self.rules('<div id="head"><button id="zmenub"></button></div>','src/trainer.html'))
        self.assertFalse(self.rules('<div id="tview"><button id="zmenub"></button></div>','src/trainer.html'))
        self.assertIn('Import nur in Meine Partien',self.rules('<button id="zimp">Partien importieren</button>','src/trainer.html'))
        self.assertIn('Segmenttext zu schwach',self.rules('.seg button{border:0;color:var(--mute)}','src/trainer.html'))
        self.assertFalse(self.rules('.seg button{color:var(--ink)}','src/trainer.html'))
        self.assertIn('Zugrecht nur farbig',self.rules('.obst.me{color:var(--ok)}','src/trainer.html'))
        self.assertFalse(self.rules('.obst.me{color:var(--ink)}','src/trainer.html'))
        self.assertIn('Import nur in Meine Partien',self.rules("const STG_EL={'#zimp':5}"))
        self.assertIn('Import nur in Meine Partien',self.rules("$('zimp').click()"))
        self.assertFalse(self.rules("goPartien()"))
        self.assertIn('Keine Minispiel-Leiste',self.rules('<button class="mgtoggle">Minispiele</button>'))
        self.assertIn('Stationsdesign nur in reise.css',self.rules('.nbkind{color:var(--acc)}','src/trainer.html'))
        self.assertIn('Fremde Stationsfarbe',self.rules('.jrExtra .hjch.nb{background:var(--gold)}','src/reise.css'))
        self.assertFalse(self.rules('.jrExtra .hjch.nb{color:var(--ink)}','src/reise.css'))

    def test_actions(self):
        pri='<button class="btn pri">A</button>'
        self.assertIn('Mehrere Hauptaktionen',self.rules('<div>'+pri+'\n'+pri+'</div>'))
        self.assertFalse(self.rules(('<div>'+pri+'</div>')*2))
        self.assertIn('Listenknopf mit pri',self.rules("<button class='pri tl btn'>A</button>"))

    def test_bindings(self):
        self.assertIn('Symbol',self.rules('<button><span>🔥 Üben</span></button>'))
        self.assertIn('Inline-Stil',self.rules('<i style="--ui-width:${p}%;color:red"></i>'))
        self.assertIn('Inline-Stil',self.rules('<i style="--ui-width:22px"></i>'))
        self.assertFalse(self.rules('<i style="--ui-width:${p}%"></i>'))
        self.assertIn('Brett',self.rules("cgRender($('zboard'),options)"))

    def test_theme(self):
        self.assertIn('Tippfläche unter 44 px',self.rules('.btn.sm{height:30px}','src/reise.css'))
        self.assertIn('Unbekannte Variable --fehlt',self.rules('color:var(--fehlt)'))
        self.assertFalse(self.rules('.btn{color:var(--ink);min-height:var(--tap)}','src/trainer.html'))
        self.assertIn('Brett',self.rules("cgRender($('zweites'),pos)"))

    def test_ui_font(self):
        # Safari kennt nur -apple-system, Chrome am Mac nur BlinkMacSystemFont. Fehlt einer, erscheint dort eine fremde Schrift.
        self.assertRegex(dict(sources())['src/trainer.html'],r'--font-ui:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,system-ui,sans-serif;')

    def test_talk_picker(self):
        # 1.77.0: Der Picker läuft in Talk. Abstände nur über eigene Variablen, Nextcloud-Variablen nicht in der App selbst.
        self.assertIn('css/st-reference.css',dict(sources()))
        self.assertIn('Abstand',self.rules('.stpick{padding:8px 12px}','css/st-reference.css'))
        self.assertIn('Rundung',self.rules('.stpick-u{border-radius:22px}','css/st-reference.css'))
        self.assertIn('Unbekannte Variable --color-main-text',self.rules('.mtchat{color:var(--color-main-text)}','src/trainer.html'))

if __name__=='__main__':
    unittest.main()
