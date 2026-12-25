#!/usr/bin/env bash
# SPDX-License-Identifier: AGPL-3.0-or-later
# Auf dem Proxmox-Host: bash tools/update.sh CT-ID [Branch | Tag | Commit | lokales Archiv]
# Direkt im Nextcloud-Container: bash tools/update.sh --local [Branch | Tag | Commit | lokales Archiv]
set -euo pipefail

install_app() {
    set -euo pipefail
    local nc=$1 archive=$2 parent apps path app stage backup='' swapped=0 upgraded=0
    [[ -f "$nc/occ" ]] || { echo "Nextcloud nicht gefunden in $nc." >&2; return 1; }
    parent=$(dirname "$nc")
    apps=''
    for path in "$nc/apps" "$nc/custom_apps" "$nc/extra-apps"; do
        if [[ -e "$path/schachtrainer" || -L "$path/schachtrainer" ]]; then
            [[ -z "$apps" ]] || { echo "Mehrere Installationen gefunden. Abbruch." >&2; return 1; }
            apps=$path
        fi
    done
    if [[ -z "$apps" ]]; then
        apps="$nc/apps"
        if [[ -d "$nc/custom_apps" ]]; then apps="$nc/custom_apps"; fi
    fi
    app="$apps/schachtrainer"
    [[ -d "$apps" && ! -L "$app" ]] || { echo "App-Pfad prüfen: $app" >&2; return 1; }
    [[ ! -e "$app" || -s "$app/appinfo/info.xml" ]] || { echo "Unbekanntes Ziel $app." >&2; return 1; }
    cd "$nc"
    local -a occ=(runuser -u www-data -- php "$nc/occ")
    if ! command -v runuser >/dev/null; then occ=(sudo -u www-data php "$nc/occ"); fi
    "${occ[@]}" status --output=json | php -r '
        $s=json_decode(stream_get_contents(STDIN),true);
        if (empty($s["installed"]) || !empty($s["maintenance"]) || !empty($s["needsDbUpgrade"])) {
            fwrite(STDERR,"Nextcloud ist nicht bereit. Wartungsmodus und Updates prüfen.\n"); exit(1);
        }'
    stage=$(mktemp -d "$parent/.schachtrainer-test.XXXXXXXX")
    # Keep the backup outside Nextcloud. Never remove an older backup.
    cleanup_install() {
        local rc=$?
        trap - EXIT
        if ((rc!=0)) && ((upgraded)); then
            # Nach „occ upgrade“ passt die Datenbank zur neuen Version: alte Dateien zurückzuholen würde Nextcloud blockieren.
            echo "Neue Version ist eingespielt, die Prüfung danach ist fehlgeschlagen. Bitte 'occ app:list' und das Nextcloud-Protokoll ansehen." >&2
            [[ -z "$backup" ]] || echo "Vorherige App-Dateien: $backup" >&2
            exit "$rc"
        fi
        if ((rc!=0)); then
            if ((swapped)) && [[ -d "$app" ]]; then
                mv -- "$app" "$stage/failed" || exit 1
            fi
            if [[ -n "$backup" && -d "$backup" && ! -e "$app" ]]; then
                mv -- "$backup" "$app" || exit 1
                echo "Bisherige App-Dateien wiederhergestellt." >&2
            fi
            echo "Installation fehlgeschlagen. Arbeitsverzeichnis: $stage" >&2
        fi
        exit "$rc"
    }
    # EXIT also runs after the function returns, so run the remaining steps in a subshell.
    (
        trap cleanup_install EXIT
        tar --no-same-owner -xzf "$archive" -C "$stage"
        local fresh="$stage/schachtrainer" v
        v=$(sed -n 's:.*<version>\(.*\)</version>.*:\1:p' "$fresh/appinfo/info.xml")
        [[ -n "$v" && -s "$fresh/js/st-app.js" && -s "$fresh/templates/frame.html" ]]
        if [[ -d "$app/data" ]]; then cp -a -- "$app/data/." "$fresh/data/"; fi
        php -r '
            $rows=json_decode(file_get_contents($argv[1]),true);
            if (!$rows || !is_array($rows)) exit(1);
            foreach($rows as $row) if (!is_array($row) || count($row)<5) exit(1);
            echo count($rows)." Taktikaufgaben bereit.\n";' "$fresh/data/puzzles.json"
        chown -R www-data:www-data "$fresh"
        if [[ -d "$app" ]]; then
            backup="$stage/previous"
            mv -- "$app" "$backup"
        fi
        mv -- "$fresh" "$app"
        swapped=1
        # Neue App-Version bei Nextcloud anmelden (sonst meldet occ „require upgrade“ und die alte Version bleibt aktiv)
        upgraded=1
        "${occ[@]}" upgrade --no-interaction
        "${occ[@]}" app:enable schachtrainer
        "${occ[@]}" app:list --output=json | php -r '
            $apps=json_decode(stream_get_contents(STDIN),true);
            if (($apps["enabled"]["schachtrainer"]??null)!==$argv[1]) {
                fwrite(STDERR,"Aktive App-Version stimmt nicht mit dem Paket überein.\n"); exit(1);
            }' "$v"
        trap - EXIT
        echo "Schachtrainer $v ist aktiv in $app."
        if [[ -n "$backup" ]]; then echo "Sicherung der vorherigen App-Dateien: $backup"; else rmdir "$stage"; fi
    )
}

ct=${1:-}
ref=${2:-main}
nc=${NCDIR:-/var/www/nextcloud}
if [[ "$nc" != /* || ( "$ct" != --local && ! "$ct" =~ ^[1-9][0-9]+$ ) || $# -gt 2 ]]; then
    echo "Aufruf: bash update.sh {--local | CT-ID} [main | Commit | Archiv] (NCDIR muss ein absoluter Pfad sein)" >&2
    exit 2
fi
if [[ "$ct" == --local ]]; then
    [[ -f "$nc/occ" ]] || { echo "Keine Nextcloud in $nc gefunden. Setze NCDIR auf den Ordner mit occ." >&2; exit 1; }
elif ! command -v pct >/dev/null; then
    echo "pct fehlt. Im Nextcloud-Container bitte statt der Container-ID --local verwenden. Die ID gilt auf dem Proxmox-Host." >&2
    exit 2
fi
tmp=$(mktemp -d)
remote=''
cleanup_host() {
    if [[ -n "$remote" ]]; then pct exec "$ct" -- rm -rf -- "$remote" || true; fi
    rm -rf -- "$tmp"
}
trap cleanup_host EXIT
if [[ -f "$ref" ]]; then
    cp -- "$ref" "$tmp/source.tar.gz"
else
    [[ "$ref" =~ ^[a-zA-Z0-9._/-]+$ && "$ref" != *..* ]] || exit 2
    echo "Lade Schachtrainer ($ref) von GitHub …"
    curl -fsSL "https://codeload.github.com/mahatmaglueck/Schachtrainer/tar.gz/$ref" -o "$tmp/source.tar.gz"
fi
mkdir "$tmp/schachtrainer"
files=(appinfo css img js l10n lib templates data CHANGELOG.md LICENSE README.md)
tar --no-same-owner -xzf "$tmp/source.tar.gz" --strip-components=1 -C "$tmp/schachtrainer"
for file in appinfo/info.xml js/st-app.js js/stockfish-19-lite-single.wasm templates/frame.html css/st-frame.css img/app.svg data/puzzles.json; do
    [[ -s "$tmp/schachtrainer/$file" ]] || { echo "Paket unvollständig: $file" >&2; exit 1; }
done
# Ältere Stände haben die Aufnahmen selbst dabei (audio), neuere nur ihr Verzeichnis (stimmen). Die Aufnahmen holt dann der Server.
for dir in audio stimmen; do
    [[ ! -d "$tmp/schachtrainer/$dir" ]] || files+=("$dir")
done
grep -q '<id>schachtrainer</id>' "$tmp/schachtrainer/appinfo/info.xml"
tar -czf "$tmp/app.tgz" -C "$tmp" "${files[@]/#/schachtrainer/}"
if [[ "$ct" == --local ]]; then
    install_app "$nc" "$tmp/app.tgz"
    exit 0
fi
{ declare -f install_app; echo 'install_app "$@"'; } > "$tmp/install.sh"
dir=$(pct exec "$ct" -- mktemp -d /tmp/schachtrainer.XXXXXXXX)
[[ "$dir" =~ ^/tmp/schachtrainer\.[a-zA-Z0-9]{8}$ ]] || exit 1
remote=$dir
pct push "$ct" "$tmp/app.tgz" "$remote/app.tgz"
pct push "$ct" "$tmp/install.sh" "$remote/install.sh"
pct exec "$ct" -- bash "$remote/install.sh" "$nc" "$remote/app.tgz"
