#!/usr/bin/env bash
# SPDX-License-Identifier: AGPL-3.0-or-later
# Exercise the real packaging and file swap. Mock pct, privilege changes and occ.
set -euo pipefail
cd "$(dirname "$0")/.."
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
export NCDIR="$tmp/nextcloud" PATH="$tmp/bin:$PATH"
mkdir -p "$tmp/bin" "$NCDIR/apps" "$NCDIR/custom_apps"
cat > "$tmp/bin/pct" <<'EOF'
#!/usr/bin/env bash
set -eu
[[ "$2" == 999 ]]
case $1 in
    exec) shift 3; exec "$@" ;;
    push) cp "$3" "$4" ;;
    *) exit 2 ;;
esac
EOF
cat > "$tmp/bin/runuser" <<'EOF'
#!/usr/bin/env bash
shift 3
exec "$@"
EOF
printf '#!/bin/sh\nexit 0\n' > "$tmp/bin/chown"
chmod +x "$tmp/bin/"*
cat > "$NCDIR/occ" <<'PHP'
<?php
switch ($argv[1]) {
    case 'status': echo '{"installed":true,"maintenance":false,"needsDbUpgrade":false}'; break;
    case 'upgrade': exit(getenv('FAIL_UPGRADE') ? 3 : 0);
    case 'app:enable': exit(getenv('FAIL_ENABLE') ? 3 : 0);
    case 'app:list': echo json_encode(['enabled'=>['schachtrainer'=>getenv('EXPECTED_VERSION')]]); break;
    default: exit(5);
}
PHP
export EXPECTED_VERSION=$(sed -n 's:.*<version>\(.*\)</version>.*:\1:p' appinfo/info.xml)
pkg=${1:-"$tmp/test.tar.gz"}
if [[ $# == 0 ]]; then
    tar -czf "$pkg" --transform='s,^,Schachtrainer-main/,' appinfo stimmen css img js l10n lib templates data CHANGELOG.md LICENSE README.md
fi
app="$NCDIR/custom_apps/schachtrainer"
bash tools/update.sh 999 "$pkg"
cmp data/puzzles.json "$app/data/puzzles.json"
cmp data/puzzles-lang.json "$app/data/puzzles-lang.json"
# Ohne diese Verzeichnisse weiß der Server nicht, welche Stimmen es gibt
cmp stimmen/de/brett/aufnahmen.json "$app/stimmen/de/brett/aufnahmen.json"
php "$PWD/tests/tournament-page.php" "$app"
# Turnierlogik und Turnierseite (seit 1.83.0 auch in CI)
php "$PWD/tests/tournament.php"
php "$PWD/tests/tournament-archive.php"
node "$PWD/tests/tournament-dom.cjs"
php "$PWD/tests/analyser_test.php" "$app"
php "$PWD/tests/puzzles_test.php"
php "$PWD/tests/review_access.php"
php "$PWD/tests/broadcast.php"
php "$PWD/tests/pgn.php"
php "$PWD/tests/pgn-archive.php"
node "$PWD/tests/pgn.cjs"
cmp js/st-app.js "$app/js/st-app.js"
printf '[["x","fen","e2e4",1000,"fork"]]' > "$app/data/puzzles.json"
echo old > "$app/testfile"
rm -f "$app/data/puzzles-lang.json"
bash tools/update.sh 999 "$pkg"
grep -q '"fork"' "$app/data/puzzles.json"
# Wer von einer älteren Version kommt, erhält die langen Aufgaben trotzdem
cmp data/puzzles-lang.json "$app/data/puzzles-lang.json"
test -f "$tmp"/.schachtrainer-test.*/previous/testfile
test ! -e "$app/testfile"
echo preserve > "$app/marker"
# Scheitert die Prüfung vor „occ upgrade“ (unvollständiges Paket), bleibt die alte App
bad="$tmp/bad.tar.gz"; mkdir -p "$tmp/bad/Schachtrainer-main/appinfo"; cp appinfo/info.xml "$tmp/bad/Schachtrainer-main/appinfo/"; tar -czf "$bad" -C "$tmp/bad" Schachtrainer-main
if bash tools/update.sh 999 "$bad"; then exit 1; fi
grep -q preserve "$app/marker"
# Nach „occ upgrade“ werden keine alten Dateien zurückgeholt (Datenbank passt zur neuen Version)
if FAIL_ENABLE=1 bash tools/update.sh 999 "$pkg"; then exit 1; fi
test ! -e "$app/marker"; cmp js/st-app.js "$app/js/st-app.js"
echo preserve > "$app/marker"
if EXPECTED_VERSION=0 bash tools/update.sh 999 "$pkg"; then exit 1; fi
test ! -e "$app/marker"
echo preserve > "$app/marker"
if FAIL_UPGRADE=1 bash tools/update.sh 999 "$pkg"; then exit 1; fi
test ! -e "$app/marker"
echo preserve > "$app/marker"
# Inside Nextcloud the updater must never run a Proxmox command.
printf '#!/bin/sh\ntouch "$NCDIR/pct-called"\nexit 99\n' > "$tmp/bin/pct"
if NCDIR="$tmp/missing" bash tools/update.sh --local "$pkg"; then exit 1; fi
bash tools/update.sh --local "$pkg"
test ! -e "$app/marker"
test ! -e "$NCDIR/pct-called"
grep -q '"fork"' "$app/data/puzzles.json"
cmp js/st-app.js "$app/js/st-app.js"
echo "PASS: Proxmox and local install, update, existing puzzle data, backup and rollback."
