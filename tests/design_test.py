#!/usr/bin/env python3
"""Statische Designregeln für alle eigenen UI-Quellen. Keine Abhängigkeit von Git."""
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
TOKEN = re.compile(r'(--[\w-]+)\s*:')
USE = re.compile(r'var\(\s*(--[\w-]+)\s*\)')
EMOJI = re.compile('[\U0001F300-\U0001FAFF\u2600-\u27BF\u2B00-\u2BFF]')
# Nur bestehende, dynamisch eingesetzte Werte, keine pauschalen Präfix-Ausnahmen.
DYNAMIC = {'--ui-width','--ui-height','--ui-left','--ui-top','--ui-opacity','--ui-background','--ui-background-image','--ui-klein','--ui-aspect-ratio','--dx','--dy','--portrait','--distance','--td-scene','--td-n','--scene'}
RULES = {
 'Schriftgröße': r'\bfont(?:-size)?\s*:\s*(?:(?:bold|italic|\d00)\s+)*[\d.]+px',
 'Schriftstärke': r'\bfont-weight\s*:\s*\d{3}\b',
 'Rundung': r'\bborder-radius\s*:\s*[\d.]+px',
 'Inline-Stil': r"""\bstyle\s*=\s*["'`]|\.style\.cssText\s*=|\.setAttribute\(\s*['"]style['"]""",
 'Farbe': r'(?<![\w-])#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})\b',
 'Brett': r"""cgRender\(\s*\$\(\s*['"](?!board['"])""",
 'Abstand': r'(?<![\w-])(?:gap|padding|margin)(?:-(?:top|right|bottom|left|inline|block))?\s*:\s*[^;{}"\n]*?\d+px',
}
BUTTON = re.compile(r"""<button\b[^>]*?\bclass\s*=\s*(["'])(.*?)\1""",re.S|re.I)
CONTROL = re.compile(r'\bbutton\b|\.(?:btn|oswap|chip|pan|ztopb|navnext|zarr|tdrow|mgcard)\b')
SIZE = re.compile(r'(?<![\w-])(?:min-)?(?:width|height)\s*:\s*([\d.]+)px\b')
def sources():
    for directory,pattern in [('css','*.css'),('js','*.js'),('templates','*.php')]:
        for path in sorted((ROOT/directory).rglob(pattern)):
            if path.name in {'st-frame.css','st-app.js','st-mehr.js','l10n-texts.js','learning.js'} or path.name.startswith(('lang-','stockfish-')):
                continue
            yield path.relative_to(ROOT).as_posix(),path.read_text(encoding='utf-8')
    for path in sorted((ROOT/'src').rglob('*')):
        if path.suffix in {'.css','.html','.js'} and not {'vendor','stockfish'} & set(path.parts):
            yield path.relative_to(ROOT).as_posix(),path.read_text(encoding='utf-8')

def issues(name, text, tokens):
    # Leerzeichen statt Entfernen, damit sich Zeilennummern nicht verschieben.
    def blank(m):
        return re.sub(r'[^\n]', ' ',m[0])
    text=re.sub(r'/\*.*?\*/|^\s*//[^\n]*',blank,text,flags=re.S|re.M)
    if name == 'src/app/07-reiter.js':
        for m in re.finditer(r"^\s*(bot|match|review|tactic):\s*\[([^\]]+)\]",text,re.M):
            expected={'bot':'botShare','match':'prepb','review':'zshare','tactic':'prepshare'}
            ids=re.findall(r"'(\w+)'",m[2])
            if len(ids)!=4 or ids[2]!=expected[m[1]]:
                yield 'Vier Brettaktionen mit Teilen auf Platz drei',m.start()
    if name == 'src/app/38-held-trainerseite.js':
        for m in re.finditer(r'<button\b[^>]*\bdata-panel=[^>]*>',text):
            if 'aria-controls=' not in m.group() or 'aria-pressed=' not in m.group():
                yield 'Profilwahl mit Ziel und Zustand',m.start()
        for m in re.finditer(r'<button\b[^>]*\bdata-series=',text):
            if 'aria-pressed=' not in text[m.start():text.find('>',m.start())]:
                yield 'Aktive Verlaufskurve kennzeichnen',m.start()
    if name in ('src/app/40-heute.js','src/app/49-training.js'):
        for m in re.finditer(r'''<button\b[^>]*\bid=["'](?:tdcoach|trainingNext)["']''',text):
            yield 'Kein doppelter Einstieg',m.start()
    if name in ('src/app/48-spielauswahl.js','src/app/14-gegnerliste.js','src/app/49-training.js','src/app/59-karten.js'):
        for m in re.finditer(r'\b(?:vgCards?|vgTraining)\s*\(|data-vg\b',text):
            yield 'Vorgaben nur in Nebenabenteuern',m.start()
    if name=='src/app/32-held-portraits-chat.js':
        for m in re.finditer(r'''ls\.set\(\s*['"]ot-coach(?:-on)?['"]''',text):
            yield 'Kapitel überschreibt Trainerwahl',m.start()
    if name=='src/app/56-meldungen.js':
        for m in re.finditer(r'\b(?:newBotGame|rvChallenge|trainingLaunch|studyStart|hjDuel|spStart)\s*\(',text):
            yield 'Meldung startet ungefragt eine Aufgabe',m.start()
    if name=='src/app/49-training.js':
        for m in re.finditer(r'train\.challenges|<h3>.*journey\.special|/api/daily|epTasks\(',text):
            yield 'Sonderaufgaben nur in Reise',m.start()
    if name=='src/trainer.html':
        for m in re.finditer(r'id="bellSettings"',text):
            yield 'Benachrichtigungen nur in Nextcloud-Einstellungen',m.start()
        for m in re.finditer(r'id="head"(?:(?!id="zmenu").)*?id="zmenub"',text,re.S):
            yield 'Zahnrad in der Kopfzeile',m.start()
        text=re.sub(r':root(?:\.th-\w+)?(?:\:not\([^)]*\))?\s*\{[^{}]*\}',blank,text)
    if name in ('src/trainer.html','src/reise.css','src/turnier/style.css'):
        for m in re.finditer(r'(?i)\bGeorgia\b',text):
            yield 'Titelschrift über Grundwert',m.start()
        for m in re.finditer(r'(?:\.btn\.pri|\.primary|#trainingStart|#tdgo|\.atlasGo)\s*\{[^{}]*?background(?:-color)?\s*:\s*var\(--acc\)',text):
            yield 'Aktionsfarbe statt Akzent',m.start()
    if name.startswith('src/'):
        for m in re.finditer(r'''(?:data-t\s*=\s*["']mini["']|\bso-mini\b)''',text,re.I):
            yield 'Minispiele nur in Reise',m.start()
        # Minispiele stehen nur in der gemeinsamen Liste „Nebenabenteuer“, nicht in einer eigenen Leiste.
        for m in re.finditer(r'\bmgReiseCard\s*\(|\bmgtoggle\b|\bmgreise\b',text):
            yield 'Keine Minispiel-Leiste',m.start()
        # Partien-Import hat genau einen Ort: Profil → Meine Partien (kein Zahnrad-Eintrag, keine Freischaltung).
        for m in re.finditer(r'''id\s*=\s*["']zimp["']|["']#zimp["']|\$\(\s*["']zimp["']\s*\)''',text):
            yield 'Import nur in Meine Partien',m.start()
        # Bedienbare Segmente brauchen eine kräftige Textrolle (mindestens 4,5:1); gedämpfte Farbe nur für Hinweise.
        for m in re.finditer(r'\.seg\s+button\s*\{[^{}]*?(?<![\w-])color\s*:\s*var\(--mute\)',text):
            yield 'Segmenttext zu schwach',m.start()
        # Das Zugrecht darf nicht allein über Erfolgsfarbe lesbar sein.
        for m in re.finditer(r'\.obst\.me\s*\{[^{}]*?(?<![\w-])color\s*:\s*var\(--ok\)',text):
            yield 'Zugrecht nur farbig',m.start()
        for block in re.finditer(r'([^{}]+)\{([^{}]*)\}',text):
            if not re.search(r'\.(?:mgcard|mggrid|mgic|mgst|mgmeta|mgtx|mgscore|nbList|nbIntro|nbkind|nbsoon|nbTask|nbGo|nb)\b',block[1]):
                continue
            if name!='src/reise.css' and name.endswith(('.html','.css')):
                yield 'Stationsdesign nur in reise.css',block.start(1)
            for m in re.finditer(r'var\(\s*--(?:art-|b-|gold\b|bad\b|ok\b|warn\b)',block[2]):
                yield 'Fremde Stationsfarbe',block.start(2)+m.start()
    # Nur die Palette selbst darf Farbliterale definieren.
    if name=='src/app/00-art.js':
        text=re.sub(r"^ +[a-z]+[a-z0-9]*: ?'#[a-fA-F0-9]{3,8}',$",blank,text,flags=re.M)
    # Brettpalette je Figurensatz (tools/figuren.py): genau diese fünf Werte, keine anderen Farben.
    if name in('src/figuren.css','css/look.css'):
        text=re.sub(r'--(?:light|dark|b-last|b-sel|b-err):#[a-f0-9]{6}(?:[a-f0-9]{2})?;',blank,text)
    if name=='src/app/03-brett.js':
        text=text.replace("cgRender($('zboard'), options)", "cgRender($('board' ), options)")
    # Positions-, Bild- und Messdaten sind ausschließlich als CSS-Variablen zulässig.
    def binding(m):
        parts=m[1].split(';')
        if all('\x24{' in x and x.split(':',1)[0] in DYNAMIC for x in parts):
            return blank(m)
        return m[0]
    text=re.sub(r'style="([^"]*)"',binding,text)
    for rule,pattern in RULES.items():
        for m in re.finditer(pattern,text,re.I):
            yield rule,m.start()
    for m in USE.finditer(text):
        if m[1] not in tokens:
            yield 'Unbekannte Variable '+m[1],m.start()
    # Sichtbare HTML-Texte. Interne Icon-Schlüssel, Figuren und Statusmeldungen
    # sind keine Bedienelemente. Auch verschachtelte Beschriftungen prüfen.
    for node in re.finditer(r'<[a-zA-Z][^<>]*>([^<`]*?)(?=<)',text):
        label=re.sub(r'\$\{(?:[^{}]|\{[^{}]*\})*\}',blank,node[1])
        for m in EMOJI.finditer(label):
            if m[0] not in '★☆●♔♕♖♗♘♙♚♛♜♝♞♟🕶':
                yield 'Symbol',node.start(1)+m.start()
    for m in BUTTON.finditer(text):
        classes=m[2].split()
        if 'pri' in classes and 'tl' in classes:
            yield 'Listenknopf mit pri',m.start()
    # Statische Aktionsreihen. Dynamische Zustände zusätzlich im Browser prüfen.
    for group in re.finditer(r'<(?:div|section|footer|form)\b[^>]*>((?:(?!</?(?:div|section|footer|form)\b).)*)</(?:div|section|footer|form)>',text,re.S):
        primary=[b for b in BUTTON.finditer(group[1]) if 'pri' in b[2].split() and 'hide' not in b[2].split()]
        if len(primary)>1 and not re.search(r'`\s*:\s*`', group[1]):
            yield 'Mehrere Hauptaktionen',group.start(1)+primary[1].start()
    if name.endswith(('.html','.css','.php')) or '<style' in text:
        for m in re.finditer(r'([^{}]+)\{([^{}]*)\}',text):
            if any(CONTROL.search(sel.strip().split()[-1]) for sel in m[1].split(',') if sel.strip()):
                for size in SIZE.finditer(m[2]):
                    if float(size[1])<44:
                        yield 'Tippfläche unter 44 px',m.start(2)+size.start()

def audit():
    files=dict(sources())
    defined=set(TOKEN.findall(files['src/trainer.html']))|DYNAMIC
    if not re.search(r'--tap:\s*44px\b',files['src/trainer.html']):
        sys.exit('Grundwert --tap muss 44px betragen')
    # Nextcloud-Kernvariablen für Dateien außerhalb von src/ (Seiten von Nextcloud selbst, z. B. Talk). Text- und Akzenttext ab 1.77.0 (Smart Picker).
    nc={'--color-main-background','--color-main-text','--color-border','--color-primary-element','--color-primary-element-text','--color-text-maxcontrast','--color-error'}
    for name,text in files.items():
        lines=text.splitlines()
        for rule,pos in issues(name,text,defined|set(TOKEN.findall(text))|(nc if name=='css/st-reference.css' else (nc-{'--color-main-text','--color-primary-element-text'} if not name.startswith('src/') else set()))):
            line=text.count('\n',0,pos)+1
            snippet=lines[line-1].strip()
            yield name,rule,line,snippet[:95]

# Genau vier Fenster: Neue Partie, Person wählen, Bestätigen, Teilen (docs/design.md, „Fenster“). Mehr dürfen es nie wieder werden.
WINDOWS={'ngw','personw','askw','sow','welw'}
def windows(files):
    found=set()
    for name,text in files.items():
        if name.startswith('src/app/'):
            calls=len(re.findall(r'(?<!function )\bhjModal\(',text));ids=re.findall(r"hjModal\(\s*'(\w+)'",text)
            found|=set(ids)
            if calls!=len(ids):found.add(name+': Fenster ohne festen Namen')
            # Einfache Rückfragen des Browsers sind auch Fenster. Dafür gibt es askBox.
            if re.search(r'(?<![\w.$])(?:window\.)?(?:confirm|alert|prompt)\(',text):found.add(name+': Rückfrage des Browsers')
    return found|set(re.findall(r'<\w+[^>]*id="(\w+)"[^>]*class="(?:cedw|tsheet|zsheet)\b',files['src/trainer.html']))

def main():
    bad=0
    found=windows(dict(sources()))
    if found!=WINDOWS:
        print('Zu viele Fenster: '+', '.join(sorted(found-WINDOWS)) if found-WINDOWS else 'Es fehlt: '+', '.join(sorted(WINDOWS-found)))
        bad+=1
    for name,rule,line,context in audit():
        print(f'{name}:{line}: {rule} – {context}')
        bad+=1
    if bad:
        sys.exit(f'{bad} Designabweichungen')
    print('Keine Designabweichungen.')
if __name__=='__main__':
    main()
