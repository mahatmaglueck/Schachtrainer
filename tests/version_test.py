#!/usr/bin/env python3
"""Versionsnummer steht an allen drei Stellen gleich und hat einen CHANGELOG-Eintrag."""
import re,sys,pathlib
R=pathlib.Path(__file__).resolve().parent.parent
app=re.search(r'<version>([^<]+)</version>',(R/'appinfo/info.xml').read_text()).group(1)
eng=(R/'engine/appinfo/info.xml').read_text()
ev=re.search(r'<version>([^<]+)</version>',eng).group(1);tag=re.search(r'<image-tag>([^<]+)</image-tag>',eng).group(1)
top=re.search(r'^## ([0-9][^ ]*)',(R/'CHANGELOG.md').read_text(),re.M).group(1)
bad=[f'{n}={v}' for n,v in (('engine/appinfo version',ev),('image-tag',tag),('CHANGELOG',top)) if v!=app]
if bad:sys.exit(f'Version {app} in appinfo/info.xml, abweichend: '+', '.join(bad))
print(f'Version {app} einheitlich')
