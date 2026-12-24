#!/usr/bin/env python3
"""Zeichnet die drei eigenen Figurensätze und schreibt src/figuren.css.

Aufruf:  python3 tools/figuren.py        danach  python3 src/build.py
         python3 tools/figuren.py --check   prüft nur, ob die Datei zum Skript passt

Raster 100 × 100, Standlinie y = 91. Gedrehte Figuren entstehen aus einem gespiegelten Halbprofil.
Alle Formen sind eigene Zeichnungen für den Schachtrainer.
"""
import os
import sys
from urllib.parse import quote

def f(v):return ('%.1f'%v).rstrip('0').rstrip('.')
def lathe(y0,segs):
    """segs: ('L',dx,y) | ('C',dx1,y1,dx2,y2,dx,y) von oben nach unten, rechte Seite"""
    d='M50 '+f(y0);cur=(0,y0);pts=[]
    for s in segs:
        n=[(s[i],s[i+1]) for i in range(1,len(s),2)];pts.append((s[0],cur,n));cur=n[-1]
        d+=s[0]+' '.join(f(50+x)+' '+f(y) for x,y in n)
    for k,start,n in reversed(pts):
        seq=[start]+n;seq=seq[::-1][1:]
        d+=k+' '.join(f(50-x)+' '+f(y) for x,y in seq)
    return d+'Z'
def svg(inner,defs=''):return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">'+(('<defs>'+defs+'</defs>') if defs else '')+inner+'</svg>'
KNIGHT='M75 80C79 56 75 31 54 19L50 9L43 19C36 23 31 30 28 38L18 53C16 57 17 62 22 63L28 65C31 65 33 62 36 60C41 58 46 57 51 52C51 63 32 66 27 80Z'

# ---------- A · Geschnitzt ----------
FOOT=[('C',24,74.5,24,79,21,80),('L',25,81),('C',29,82,29,91,25,91),('L',0,91)]
A={
'p':lathe(31,[('C',7,31,12,36,12,42.5),('C',12,47,9.6,50,7,52),('L',12,53.4),('C',15,54.2,15,57.8,12,58.6),('L',8,59.2),('C',9,66,12.5,71,19,74)]+FOOT),
'b':lathe(4,[('C',3.4,4,5.8,6.4,5.8,9.6),('C',5.8,12,4.6,13.8,3,14.8),('C',12,20,19.5,28,19.5,36.5),('C',19.5,42,15.5,45.6,10.5,47.6),('L',16,49),('C',19.5,50,19.5,54,16,54.8),('L',9.5,55.6),('C',10.5,64,14.5,70,21.5,74)]+FOOT),
'q':lathe(9,[('C',3,9,5,11,5,14),('C',5,16.4,3.8,18,2.6,18.6),('L',8,30),('L',13,14.5),('L',16.5,31),('L',27,18),('L',15.5,43),('L',9.5,45),('L',15,46.6),('C',18.5,47.6,18.5,51.6,15,52.4),('L',10,53.2),('C',11,63,15,70,22,74)]+[('C',26,74.5,26,79,23,80),('L',27,81),('C',31,82,31,91,27,91),('L',0,91)]),
'k':lathe(2,[('L',3.8,2),('L',3.8,7.4),('L',9.6,7.4),('L',9.6,14.4),('L',3.8,14.4),('L',3.8,20.4),('C',13,20,23.5,22.6,24.5,29),('C',25,34.5,17.5,39.5,14.5,43.5),('L',10,45),('L',15.5,46.6),('C',19,47.6,19,51.6,15.5,52.4),('L',10.5,53.2),('C',11.5,63,15.5,70,22.5,74)]+[('C',26.5,74.5,26.5,79,23.5,80),('L',27.5,81),('C',31.5,82,31.5,91,27.5,91),('L',0,91)]),
'r':lathe(27,[('L',5,27),('L',5,20),('L',12,20),('L',12,27),('L',17,27),('L',17,20),('L',23,20),('L',23,34),('C',23,38,19,40,14.5,41),('L',14.5,43),('C',14.5,58,17,68,22,74)]+[('C',26,74.5,26,79,23,80),('L',27,81),('C',31,82,31,91,27,91),('L',0,91)]),
}
def footA(w):return lathe(80,[('L',w-4,80),('L',w,81),('C',w+4,82,w+4,91,w,91),('L',0,91)])
def setA(c):
    w=c=='w'
    hi,mid,lo,line,ink=('#fffdf6','#fbeccd','#dfb67c','#42240c','#8a5a2b') if w else ('#7d4e30','#4d2a1a','#2b150b','#160903','#c99a66')
    defs=f'<linearGradient id="g" x1="0" x2="1"><stop offset=".12" stop-color="{mid}"/><stop offset=".36" stop-color="{hi}"/><stop offset=".62" stop-color="{mid}"/><stop offset=".95" stop-color="{lo}"/></linearGradient>'
    st=f'fill="url(#g)" stroke="{line}" stroke-width="{4.4 if w else 3}" stroke-linejoin="round"'
    dl=f'fill="none" stroke="{ink}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"'
    out={}
    for k,d in A.items():
        extra={'p':'M37 80H63M42.5 58.8C47 60.2 53 60.2 57.5 58.8','b':'M57 24L46 40M36 80H64M40.5 55.4C47 57 53 57 59.5 55.4','q':'M36 43C45 46 55 46 64 43M35 80H65M40 53C47 55 53 55 60 53','k':'M36 43.5C45 46.5 55 46.5 64 43.5M50 27V38M35 80H65M40 53C47 55 53 55 60 53','r':'M35.5 41.5C45 44 55 44 64.5 41.5M27.5 34C42 36.5 58 36.5 72.5 34M35 80H65'}[k]
        out[k]=svg(f'<path d="{d}" {st}/><path d="{extra}" {dl}/>',defs)
    out['q']=out['q'].replace('</svg>',''.join(f'<circle cx="{x}" cy="{y}" r="3.6" {st}/>' for x,y in ((23,16),(77,16),(37,12.5),(63,12.5)))+'</svg>')
    foot=footA(27)
    out['n']=svg(f'<path d="{KNIGHT}" {st}/><path d="{foot}" {st}/><path d="M57 27C67 36 70 50 68 66M50 31C59 39 62 50 60 62" {dl}/><circle cx="38" cy="34" r="2.9" fill="{line if w else ink}"/><path d="M23 56L25.5 55" {dl}/>',defs)
    return out

# ---------- B · Klar ----------
def baseB(w):return f'<rect x="{50-w}" y="79" width="{2*w}" height="12" rx="4"/>'
B={
'p':'<circle cx="50" cy="38" r="14.5"/>'+f'<path d="{lathe(48,[("L",8,48),("L",18,80),("L",0,80)])}"/>'+baseB(23),
'r':'<path d="M27 20H38V28H45V20H55V28H62V20H73V42L66 48V80H34V48L27 42Z"/>'+baseB(26),
'b':f'<path d="{lathe(12,[("C",10,20,17,30,17,41),("C",17,48,13,53,9,56),("L",17,80),("L",0,80)])}"/>'+baseB(25),
'n':'<path d="M73 80C78 54 72 29 50 20V9L39 20C32 25 28 32 25 40L16 54C14 60 18 66 25 65L38 61C43 60 47 58 50 54C50 64 34 67 30 80Z"/>'+baseB(26),
'q':'<path d="M50 14L58 33L74 20L66 58H34L26 20L42 33Z"/><circle cx="50" cy="12" r="5"/><circle cx="25" cy="18" r="5"/><circle cx="75" cy="18" r="5"/>'+f'<path d="{lathe(56,[("L",16,56),("L",20,80),("L",0,80)])}"/>'+baseB(27),
'k':'<path d="M45.5 5H54.5V11H61V19H54.5V27C66 27 75 32 75 40C75 48 69 53 66 58H34C31 53 25 48 25 40C25 32 34 27 45.5 27V19H39V11H45.5Z"/>'+f'<path d="{lathe(56,[("L",16,56),("L",20,80),("L",0,80)])}"/>'+baseB(27),
}
BD={'p':'M36 71H64','r':'M36 54H64','b':'M50 26V44M42 35H58','n':'M58 33C66 43 68 55 66 69','q':'M35 58H65','k':'M35 58H65'}
def setB(c):
    w=c=='w';fill,line,acc=('#fffaf0','#33261b','#c98a2e') if w else ('#33261b','#1d140c','#e5b567')
    out={}
    for k,p in B.items():
        eye=f'<circle cx="37.5" cy="36" r="3.4" fill="{line if w else acc}"/>' if k=='n' else ''
        # Umriss zuerst breit, dann die Fläche: Teile verschmelzen zu einer Form
        out[k]=svg(f'<g fill="{line}" stroke="{line}" stroke-width="{8.4 if w else 7}" stroke-linejoin="round">{p}</g><g fill="{fill}">{p}</g><path d="{BD[k]}" fill="none" stroke="{acc}" stroke-width="4.2" stroke-linecap="round"/>{eye}')
    return out

# ---------- C · Bauernhain ----------
def setC(c):
    w=c=='w'
    robe,shade,trim,line,skin,hair,metal=('#fbf0da','#e2cda3','#b8433a','#4a2f1b','#f3c79b','#e8dccb','#e3a93a') if w else ('#39406b','#262b4c','#9fb4e8','#12142a','#e2b58c','#6d6a86','#d9a441')
    st=f'stroke="{line}" stroke-width="{3.8 if w else 3}" stroke-linejoin="round" stroke-linecap="round"'
    foot=f'<ellipse cx="50" cy="88" rx="27" ry="5" fill="{shade}" {st}/>'
    P=lambda d,fill,extra='':f'<path d="{d}" fill="{fill}" {st} {extra}/>'
    L=lambda d,col,sw=3:f'<path d="{d}" fill="none" stroke="{col}" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round"/>'
    o={}
    # Bauer: Kind im Kapuzenumhang
    o['p']=svg(foot+P('M50 54C62 56 68 71 70 86C58 90 42 90 30 86C32 71 38 56 50 54Z',robe)+P('M50 28C62 28 66 38 65 48C64 58 58 62 50 62C42 62 36 58 35 48C34 38 38 28 50 28Z',robe)+f'<ellipse cx="50" cy="48" rx="10" ry="9.5" fill="{skin}" {st}/>'+f'<circle cx="46" cy="48" r="2" fill="{line}"/><circle cx="54" cy="48" r="2" fill="{line}"/>'+L('M50 66V84',shade if w else '#4d568c')+f'<circle cx="50" cy="65" r="3.8" fill="{metal}" stroke="{line}" stroke-width="2"/>')
    # Turm: Burgturm mit Licht im Fenster
    o['r']=svg(foot+P('M30 38H70L74 87C58 91 42 91 26 87Z',robe)+P('M24 18H35V26H44V18H56V26H65V18H76V36C76 40 72 42 68 42H32C28 42 24 40 24 36Z',robe)+P('M43 66V58C43 48 57 48 57 58V66Z',metal)+L('M50 52V65M44 59H56',line,2.4)+L('M33 76H42M60 72H69M34 52H38M62 80H66',shade if w else '#5a64a0'))
    # Läufer: Wanderer mit hoher Mütze und Laterne
    o['b']=svg(foot+P('M50 46C61 48 68 66 71 86C58 90 42 90 29 86C32 66 39 48 50 46Z',robe)+P('M50 3C59 13 68 26 67 41C66 51 58 56 50 56C42 56 34 51 33 41C32 26 41 13 50 3Z',robe)+f'<ellipse cx="50" cy="43" rx="9.5" ry="8.5" fill="{skin}" {st}/>'+f'<circle cx="46.5" cy="42" r="1.8" fill="{line}"/><circle cx="53.5" cy="42" r="1.8" fill="{line}"/>'+P('M41 47C43 60 57 60 59 47C55 50 45 50 41 47Z',hair)+L('M42 23H58M50 14V32',trim,5)+P('M59 64H75V81H59Z',metal)+L('M62 63C63 55 71 55 72 63',line,3))
    # Springer: Pferd mit Zaumzeug
    o['n']=svg(foot+P(KNIGHT.replace('75 80','75 86').replace('27 80Z','26 86C42 90 60 90 75 86Z'),robe)+P('M54 19C75 31 79 56 75 86C70 88 66 88 63 88C68 66 66 46 50 31C47 27 49 22 54 19Z',trim if w else '#6f7fc0')+f'<circle cx="38" cy="35" r="3" fill="{line}"/>'+L('M29 38L36 58M36 58C45 54 50 47 51 36',metal,3.4)+L('M22 56L24.5 55',line,2.6))
    # Dame: Kleid, Haar und Krone
    o['q']=svg(foot+P('M50 50C58 50 60 58 62 64C67 72 72 79 74 86C58 91 42 91 26 86C28 79 33 72 38 64C40 58 42 50 50 50Z',robe)+P('M50 23C64 23 67 34 66 45C65 54 60 56 50 56C40 56 35 54 34 45C33 34 36 23 50 23Z',hair if w else '#8b5a3c')+f'<ellipse cx="50" cy="42" rx="9.5" ry="11" fill="{skin}" {st}/>'+f'<circle cx="46.5" cy="42" r="1.8" fill="{line}"/><circle cx="53.5" cy="42" r="1.8" fill="{line}"/>'+P('M32 29L27 9L39 18L50 4L61 18L73 9L68 29C56 33 44 33 32 29Z',metal)+L('M38 66C46 70 54 70 62 66',trim,3.6)+L('M50 70V85',shade if w else '#5a64a0'))
    # König: Umhang, Bart, breite Krone mit Kreuz
    o['k']=svg(foot+P('M50 48C66 48 73 66 75 86C58 91 42 91 25 86C27 66 34 48 50 48Z',trim if w else '#8d9ccb')+P('M50 52C57 56 60 72 60 88H40C40 72 43 56 50 52Z',robe)+P('M35 34H65V44C65 58 58 68 50 68C42 68 35 58 35 44Z',hair if w else '#a9a6bd')+f'<path d="M39 34H61V44C57 48 43 48 39 44Z" fill="{skin}" {st}/>'+f'<circle cx="45.5" cy="40" r="1.9" fill="{line}"/><circle cx="54.5" cy="40" r="1.9" fill="{line}"/>'+P('M46.5 2H53.5V6H58V12H53.5V17H46.5V12H42V6H46.5Z',metal)+P('M31 34L28 20C36 14 64 14 72 20L69 34C57 37 43 37 31 34Z',metal)+L('M36 27H37M50 25.5V26M63 27H64',trim,5))
    return o

SETS={'geschnitzt':setA,'klar':setB,'bauernhain':setC}
# Felder und Markierungen je Satz, hell und dunkel. last: letzter Zug, sel: gewählte Figur, err: Fehlerfeld
FARBEN={
'geschnitzt':{'hell':dict(light='#e6cda2',dark='#b0855a',last='#ffdd2e8c',sel='#2f7d4f8c',err='#b23b3b99'),
              'dunkel':dict(light='#cdb287',dark='#8f6a45',last='#ffd92e73',sel='#2f7d4f99',err='#c0392b99')},
'klar':{'hell':dict(light='#efe9dd',dark='#a99b86',last='#e0b02e80',sel='#2f7d4f73',err='#b23b3b80'),
        'dunkel':dict(light='#d4cab8',dark='#8b7f6e',last='#e6b52e80',sel='#2f7d4f8c',err='#c0392b8c')},
'bauernhain':{'hell':dict(light='#f0e2c0',dark='#98a67f',last='#ffcf1f94',sel='#2a6f9e80',err='#b23b3b8c'),
              'dunkel':dict(light='#d3c5a0',dark='#74835e',last='#ffcf1f80',sel='#2a6f9e8c',err='#c0392b8c')},
}
def css():
    names={'light':'--light','dark':'--dark','last':'--b-last','sel':'--b-sel','err':'--b-err'}
    felder=lambda v:''.join(names[k]+':'+x+';' for k,x in v.items())
    z=['/* Erzeugt von tools/figuren.py. Dort ändern, nicht hier. */']
    for n,fn in SETS.items():
        sel=(':root,' if n=='geschnitzt' else '')+f'[data-pieces={n}]'
        bilder=''.join(f'--pc-{c}{k}:url("data:image/svg+xml,'+quote(v,safe=" =:/,.()'#;".replace('#','').replace("'",''))+'");' for c in 'wb' for k,v in fn(c).items())
        z.append(sel+'{'+felder(FARBEN[n]['hell'])+bilder+'}')
    # Dunkel: für die ganze Seite und für die Vorschau der anderen Sätze darin
    for n in SETS:
        sel=lambda r:(r+',' if n=='geschnitzt' else '')+f'{r}[data-pieces={n}],{r} [data-pieces={n}]'
        d=felder(FARBEN[n]['dunkel'])
        z.append(sel(':root.th-dark')+'{'+d+'}')
        z.append('@media(prefers-color-scheme:dark){'+sel(':root:not(.th-light)')+'{'+d+'}}')
    rolle=dict(k='king',q='queen',r='rook',b='bishop',n='knight',p='pawn')
    for c,farbe in (('w','white'),('b','black')):
        for k,r in rolle.items():
            z.append(f'.cg-wrap piece.{farbe}.{r},.pc.{c}.p{k},.mb b.{c}.p{k}{'' if k=='p' else f',.cgb cg-board square.re-{c}{k}'}{{background-image:var(--pc-{c}{k})}}')
    return '\n'.join(z)+'\n'
if __name__=='__main__':
    ziel=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'src','figuren.css');neu=css()
    if '--check' in sys.argv:
        sys.exit(0 if open(ziel,encoding='utf-8').read()==neu else 'src/figuren.css passt nicht zu tools/figuren.py')
    with open(ziel,'w',encoding='utf-8') as fh:fh.write(neu)
    print(ziel,round(len(neu)/1024,1),'KB')
