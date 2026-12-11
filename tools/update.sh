#!/bin/bash
# Schachtrainer direkt von GitHub in einen Nextcloud-Container auf Proxmox einspielen.
# Aufruf auf dem Proxmox-Host (103 = Nummer des Nextcloud-Containers):
#   curl -fsSL https://raw.githubusercontent.com/mahatmaglueck/Schachtrainer/main/tools/update.sh | bash -s -- 103
# Optional zweites Argument: Branch oder Tag (Standard: main).
# Die bisherige Version bleibt im Container als /var/www/.schachtrainer.alt erhalten (Rückweg siehe unten).
set -euo pipefail
CT=${1:-103}; REF=${2:-main}; NCDIR=${NCDIR:-/var/www/nextcloud}
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT

echo "Lade Schachtrainer ($REF) von GitHub …"
curl -fsSL "https://codeload.github.com/mahatmaglueck/Schachtrainer/tar.gz/$REF" -o "$T/src.tgz"
tar xzf "$T/src.tgz" -C "$T"
S=$(find "$T" -mindepth 1 -maxdepth 1 -type d | head -1)
V=$(sed -n 's:.*<version>\(.*\)</version>.*:\1:p' "$S/appinfo/info.xml" | head -1)
[ -f "$S/templates/frame.html" ] && [ -n "$V" ] || { echo "Download unvollständig – nichts geändert."; exit 1; }
tar czf "$T/app.tgz" -C "$S" appinfo css img js l10n lib templates CHANGELOG.md LICENSE README.md

cat > "$T/inst.sh" <<EOS
set -e
N=$NCDIR; D=\$N/apps
for x in custom_apps extra-apps; do [ -d \$N/\$x/schachtrainer ] && D=\$N/\$x; done
A=\$D/schachtrainer; NEW=\$(dirname \$N)/.schachtrainer.neu; OLD=\$(dirname \$N)/.schachtrainer.alt
rm -rf \$NEW; mkdir -p \$NEW; tar xzf /tmp/st-app.tgz -C \$NEW; rm -f /tmp/st-app.tgz
[ -d \$A/data ] && cp -a \$A/data \$NEW/
chown -R www-data:www-data \$NEW
rm -rf \$OLD; [ -d \$A ] && mv \$A \$OLD; mv \$NEW \$A
echo "Installiert nach \$A"
sudo -u www-data php \$N/occ upgrade >/dev/null 2>&1 || true
sudo -u www-data php \$N/occ app:enable schachtrainer >/dev/null 2>&1 || true
sudo -u www-data php \$N/occ app:list 2>/dev/null | grep -i " schachtrainer" || true
EOS
pct push "$CT" "$T/app.tgz" /tmp/st-app.tgz
pct push "$CT" "$T/inst.sh" /tmp/st-inst.sh
pct exec "$CT" -- bash /tmp/st-inst.sh
pct exec "$CT" -- rm -f /tmp/st-inst.sh
echo "Fertig – Schachtrainer $V in CT $CT."
echo "Rückweg zur vorigen Version: pct exec $CT -- bash -c 'cd $NCDIR/apps && rm -rf schachtrainer && mv ../../.schachtrainer.alt schachtrainer'"
