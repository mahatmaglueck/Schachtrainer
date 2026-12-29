#!/usr/bin/env bash
# Eine echte Nextcloud im Container, darin das App-Paket so, wie es im App Store liegt.
#   bash tests/echte-nextcloud.sh <Hauptversion> <sqlite|mysql|pgsql> [update|unterordner]
# update: Erst läuft das letzte Release (/tmp/alt/schachtrainer), dann kommt das neue Paket darüber.
# unterordner: Adresse mit /cloud, ohne HTTPS und nicht localhost, wie bei vielen kleinen Servern.
# Genutzt von .github/workflows/nextcloud.yml. Braucht Docker und das Paket unter /tmp/paket/schachtrainer.
set -euo pipefail
nc=$1; db=$2; art=${3:-}
here=$(cd "$(dirname "$0")" && pwd); out=/tmp/nextcloud-bericht; mkdir -p "$out"
export NC_PASS="Probe-$(openssl rand -hex 12)" NC_OUT=$out
occ() { docker exec -u www-data "$@"; }
O() { occ nc php occ "$@"; }
rot=0; pruefe() { "$@" || rot=1; } # weitermachen, damit ein Lauf alle Fehler zeigt
trap 'docker exec nc cat /var/www/html/data/nextcloud.log > "$out/nextcloud.log" 2>/dev/null || true; docker logs nc > "$out/apache.txt" 2>&1 || true' EXIT
docker network create probe >/dev/null
env=(-e NEXTCLOUD_ADMIN_USER=chef -e NEXTCLOUD_ADMIN_PASSWORD="$NC_PASS" -e "NEXTCLOUD_TRUSTED_DOMAINS=localhost schach.test")
case $db in
  sqlite) env+=(-e SQLITE_DATABASE=nextcloud) ;;
  mysql) docker run -d --name db --network probe -e MARIADB_RANDOM_ROOT_PASSWORD=1 -e MARIADB_DATABASE=nextcloud -e MARIADB_USER=nextcloud -e MARIADB_PASSWORD=probe mariadb:10.11 >/dev/null
    env+=(-e MYSQL_HOST=db -e MYSQL_DATABASE=nextcloud -e MYSQL_USER=nextcloud -e MYSQL_PASSWORD=probe) ;;
  pgsql) docker run -d --name db --network probe -e POSTGRES_DB=nextcloud -e POSTGRES_USER=nextcloud -e POSTGRES_PASSWORD=probe postgres:16 >/dev/null
    env+=(-e POSTGRES_HOST=db -e POSTGRES_DB=nextcloud -e POSTGRES_USER=nextcloud -e POSTGRES_PASSWORD=probe) ;;
esac
docker run -d --name nc --network probe -p 8080:80 "${env[@]}" "nextcloud:$nc-apache" >/dev/null
echo "Nextcloud $nc mit $db wird eingerichtet"
for i in $(seq 1 90); do O status 2>/dev/null | grep -q 'installed: true' && curl -fs -o /dev/null http://localhost:8080/status.php && break; sleep 2; [ "$i" -lt 90 ] || { docker logs nc | tail -40; exit 1; }; done
O status | grep versionstring
occ nc php -v | head -1
einspielen() { # Paket hineinlegen, wie es beim Auspacken von Hand geschieht
  docker exec nc rm -rf /var/www/html/custom_apps/schachtrainer
  docker cp -q "$1" nc:/var/www/html/custom_apps/schachtrainer
  docker exec nc chown -R www-data:www-data /var/www/html/custom_apps/schachtrainer
}
O config:system:set loglevel --value 2 --type integer >/dev/null
for u in anna bodo; do occ -e OC_PASS="$NC_PASS" nc php occ user:add --password-from-env --display-name "${u^} Probe" "$u" >/dev/null; done
# Anna verwaltet eine Gruppe. Dafür gibt es keinen Befehl, nur die Schnittstelle von Nextcloud.
O group:add klasse >/dev/null; for u in anna bodo; do O group:adduser klasse "$u" >/dev/null; done
curl -fsS -o /dev/null -u "chef:$NC_PASS" -H 'OCS-APIRequest: true' -d groupid=klasse http://localhost:8080/ocs/v2.php/cloud/users/anna/subadmins
export NC_URL=http://localhost:8080
if [ "$art" = unterordner ]; then
  docker exec nc bash -c "echo 'Alias /cloud /var/www/html' > /etc/apache2/conf-enabled/cloud.conf; apache2ctl graceful" 2>/dev/null
  O config:system:set overwritewebroot --value /cloud >/dev/null
  # Diese Datei des Containers geht vor config.php.
  docker exec nc sed -i "s#=> '/'#=> '/cloud'#" /var/www/html/config/apache-pretty-urls.config.php
  O config:system:set overwrite.cli.url --value http://schach.test:8080/cloud >/dev/null
  O maintenance:update:htaccess; docker exec nc grep -n 'RewriteBase\|front_controller\|ErrorDocument' /var/www/html/.htaccess
  export NC_URL=http://schach.test:8080/cloud
fi
if [ "$art" = update ]; then
  einspielen /tmp/alt/schachtrainer
  O app:enable schachtrainer
  node "$here/echte-nextcloud.cjs" vorher
fi
einspielen /tmp/paket/schachtrainer
if [ "$art" = update ]; then
  O upgrade
  # PHP behält den alten Code bis zu eine Minute im Speicher (opcache.revalidate_freq). Darauf wartet die Probe nicht.
  docker exec nc apache2ctl graceful 2>/dev/null; sleep 2
fi
O app:enable schachtrainer
pruefe node "$here/echte-nextcloud.cjs" ${art:+"$art"}
# Hintergrundaufgaben. Die Stimmen (rund 70 MB) lädt LoadVoices, die lässt diese Probe weg.
O background-job:list --output=json --limit=500 > "$out/aufgaben.json"
n=0
for id in $(python3 -c "import json;print(*[j['id'] for j in json.load(open('$out/aufgaben.json')) if 'chachtrainer' in j['class'] and 'LoadVoices' not in j['class']])"); do pruefe O background-job:execute --force-execute "$id" >"$out/aufgabe-$id.txt"; n=$((n+1)); done
[ "$n" -ge 3 ] || { echo "Nur $n Hintergrundaufgaben angemeldet"; exit 1; }
# Nutzer löschen, danach aus- und wieder einschalten
O user:delete bodo
pruefe node "$here/echte-nextcloud.cjs" geloescht
O app:disable schachtrainer; O app:enable schachtrainer
# Was die App ins Protokoll schreibt, darf nichts Unerwartetes sein.
docker exec nc cat /var/www/html/data/nextcloud.log > "$out/nextcloud.log" 2>/dev/null || true
pruefe python3 "$here/echte-nextcloud-protokoll.py" "$out/nextcloud.log"
[ "$rot" = 0 ] || { echo "Nextcloud $nc mit $db: nicht in Ordnung"; exit 1; }
echo "Nextcloud $nc mit $db${art:+, $art}: alles in Ordnung"
