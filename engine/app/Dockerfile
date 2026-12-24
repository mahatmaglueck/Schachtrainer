# ---------- Stufe 1: lc0 (für die Maia-Gegner) bauen ----------
FROM python:3.12-slim AS lc0
RUN apt-get update && apt-get install -y --no-install-recommends \
      build-essential git ca-certificates ninja-build pkg-config libopenblas-dev libeigen3-dev zlib1g-dev \
    && pip install --no-cache-dir meson \
    && rm -rf /var/lib/apt/lists/*
# native_arch=false: Sonst passt lc0 nur zum Prozessor des Rechners, auf dem das Paket entsteht, und stürzt auf vielen Servern ab.
# Schlägt der Bau fehl, läuft der Server trotzdem (dann Stockfish mit Stärkebegrenzung statt Maia).
RUN mkdir -p /out/bin /out/maia \
    && ( git clone --depth 1 --branch v0.32.1 --recurse-submodules https://github.com/LeelaChessZero/lc0.git /src/lc0 \
         && cd /src/lc0 \
         && CXXFLAGS=-I/usr/include/eigen3 ./build.sh release -Dblas=true -Dopenblas=true -Dgtest=false -Dnative_arch=false \
         && strip build/release/lc0 && cp build/release/lc0 /out/bin/ ) \
    || echo "WARNUNG: lc0 konnte nicht gebaut werden – Maia-Gegner nicht verfügbar"
# Maia-Gewichte (menschliche Züge je Elo-Stufe 1100–1900), CSSLab, GPL-3.0
RUN ( git clone --depth 1 https://github.com/CSSLab/maia-chess.git /src/maia \
      && cp /src/maia/maia_weights/*.pb.gz /src/maia/LICENSE /out/maia/ ) \
    || echo "WARNUNG: Maia-Gewichte nicht geladen"

# ---------- Stufe 2: Tunnel zu HaRP (Nextcloud AppAPI) ----------
# Version und Prüfsummen wie in der Entwicklerdoku von Nextcloud („Adapting ExApps to HaRP“). Beides nur gemeinsam ändern.
FROM python:3.12-slim AS frp
ARG FRP_VERSION=0.71.1
ARG FRP_AMD64_SHA256=1d9875210972a5d1a62b2dc4c48df45ab0af05d3ca1b5e494a014428259df803
ARG FRP_ARM64_SHA256=8edf590b0c396fa42f9c147121a76af83cfc2002b08f5aef0ea1008c43482019
RUN set -eu; a=amd64; s=$FRP_AMD64_SHA256; [ "$(uname -m)" != aarch64 ] || { a=arm64; s=$FRP_ARM64_SHA256; }; \
    n="frp_${FRP_VERSION}_linux_$a"; \
    python -c "import sys,urllib.request;urllib.request.urlretrieve(sys.argv[1],'/tmp/frp.tar.gz')" "https://github.com/fatedier/frp/releases/download/v${FRP_VERSION}/$n.tar.gz"; \
    echo "$s  /tmp/frp.tar.gz" | sha256sum -c -; \
    tar -xzf /tmp/frp.tar.gz -C /tmp; install -m 755 "/tmp/$n/frpc" /usr/local/bin/frpc

# ---------- Stufe 3: Laufzeit ----------
FROM python:3.12-slim
RUN apt-get update && apt-get install -y --no-install-recommends stockfish libopenblas0 zlib1g \
    && rm -rf /var/lib/apt/lists/*
COPY --from=lc0 /out/bin/ /usr/local/bin/
COPY --from=lc0 /out/maia/ /opt/maia/
COPY --from=frp /usr/local/bin/frpc /usr/local/bin/
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY main.py bots.py tactics.py gm.py engine_api.py engine_keys.py catalog.json start.sh health.py ./
COPY static ./static
COPY js ./js
COPY img ./img
RUN useradd -r -u 1000 schach && mkdir -p /data && chown schach /data && chmod +x start.sh
# Selbst gehostet läuft der Container als Benutzer 1000 (docker-compose: user: "1000:1000").
# Als Nextcloud-ExApp startet AppAPI ihn und stellt APP_PORT/APP_SECRET und einen Datenspeicher bereit.
ENV DB_PATH=/data/schach.db LC0_PATH=/usr/local/bin/lc0 MAIA_DIR=/opt/maia STOCKFISH_PATH=/usr/games/stockfish
EXPOSE 8000
HEALTHCHECK --interval=60s --timeout=5s CMD python health.py
CMD ["./start.sh"]
