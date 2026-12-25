#!/usr/bin/env bash
# Holt die Aufnahmen einer Sprache vom Release „stimmen“: bash tools/stimmen/holen.sh <Sprache> <Zielordner> [reise|brett]
# Was schon da ist, wird nicht noch einmal geladen. Solange das Release ein Entwurf ist, braucht gh dafür Schreibrechte am Projekt.
set -euo pipefail
sprache=${1:?Sprache fehlt}; ziel=${2:?Zielordner fehlt}; teil=${3:-*}
cd "$(dirname "$0")/../.."
mkdir -p "$ziel"
for v in stimmen/"$sprache"/$teil/aufnahmen.json; do
  [ -f "$v" ] || continue
  datei=$(python3 -c "import json,sys;print(json.load(open(sys.argv[1]))['url'].rsplit('/',1)[1])" "$v")
  [ -f "$ziel/$datei" ] || gh release download stimmen --repo mahatmaglueck/Schachtrainer -D "$ziel" -p "$datei"
done
