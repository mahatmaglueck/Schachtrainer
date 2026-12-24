#!/usr/bin/env bash
# Unterschreibt das Verzeichnis der Geschichten und prüft die Unterschrift so, wie es jede Nextcloud tut.
#   bash tools/geschichten/unterschreiben.sh <Ordner mit verzeichnis.txt> <Datei mit dem privaten Schlüssel>
# Der Schlüssel ist der, mit dem auch das App-Paket unterschrieben wird. Der öffentliche Teil steht in data/geschichten.pem.
set -euo pipefail
d=${1:?Ordner fehlt}; key=${2:?Schlüssel fehlt}
pub=${3:-$(dirname "$0")/../../data/geschichten.pem}
openssl dgst -sha512 -sign "$key" -out "$d/verzeichnis.sig" "$d/verzeichnis.txt"
openssl dgst -sha512 -verify "$pub" -signature "$d/verzeichnis.sig" "$d/verzeichnis.txt"
python3 - "$d" <<'PY'
import base64, json, pathlib, sys
d = pathlib.Path(sys.argv[1])
umschlag = {"data": (d / "verzeichnis.txt").read_text(encoding="utf-8"), "sig": base64.b64encode((d / "verzeichnis.sig").read_bytes()).decode()}
(d / "verzeichnis.json").write_text(json.dumps(umschlag), encoding="utf-8")
PY
