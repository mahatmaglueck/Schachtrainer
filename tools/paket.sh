#!/usr/bin/env bash
# Baut das Archiv für den App Store und die Stimmen als eigene Datei daneben.
#   bash tools/paket.sh <Zielordner> <Version, z. B. 2.0.0>
# Genutzt von .github/workflows/release.yml, und bei jeder Prüfung als Probe, damit das Paket nicht unbemerkt zu groß wird.
set -euo pipefail
cd "$(dirname "$0")/.."
out=${1:?Zielordner fehlt}; version=${2:?Version fehlt}
# So viel nimmt der App Store an (MAX_DOWNLOAD_SIZE in nextcloud/appstore). Mit Abstand, damit ein Release nie daran scheitert.
max=$((28 * 1024 * 1024))
rm -rf "$out/schachtrainer"; mkdir -p "$out/schachtrainer"
cp -r appinfo lib templates js css img l10n data LICENSE README.md CHANGELOG.md "$out/schachtrainer/"
# Ohne diese Datei zeigen Benachrichtigungen nur ihre Schlüssel (lib/Service/Texts.php)
test -s "$out/schachtrainer/l10n/texts.csv"
python3 tools/stimmen/paket.py "$out/stimmen-de.bin" "$out/schachtrainer/data/stimmen.json" \
  "https://github.com/mahatmaglueck/Schachtrainer/releases/download/v$version/stimmen-de.bin"
tar -czf "$out/schachtrainer.tar.gz" -C "$out" schachtrainer
size=$(wc -c < "$out/schachtrainer.tar.gz")
echo "App-Paket: $((size / 1024 / 1024)) MiB, erlaubt sind hier $((max / 1024 / 1024))"
[ "$size" -le "$max" ] || { echo "Das Paket ist zu groß für den App Store." >&2; exit 1; }
