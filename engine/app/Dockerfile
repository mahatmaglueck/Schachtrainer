# ---------- Stufe 1: lc0 (für die Maia-Gegner) bauen ----------
FROM python:3.12-slim AS lc0
RUN apt-get update && apt-get install -y --no-install-recommends \
      build-essential git ca-certificates ninja-build pkg-config libopenblas-dev libeigen3-dev zlib1g-dev \
    && pip install --no-cache-dir meson \
    && rm -rf /var/lib/apt/lists/*
# Schlägt der Bau fehl, läuft der Server trotzdem (dann Stockfish mit Stärkebegrenzung statt Maia).
RUN mkdir -p /out/bin /out/maia \
    && ( git clone --depth 1 --branch v0.32.1 --recurse-submodules https://github.com/LeelaChessZero/lc0.git /src/lc0 \
         && cd /src/lc0 \
         && CXXFLAGS=-I/usr/include/eigen3 ./build.sh release -Dblas=true -Dopenblas=true -Dgtest=false \
         && strip build/release/lc0 && cp build/release/lc0 /out/bin/ ) \
    || echo "WARNUNG: lc0 konnte nicht gebaut werden – Maia-Gegner nicht verfügbar"
# Maia-Gewichte (menschliche Züge je Elo-Stufe 1100–1900), CSSLab, GPL-3.0
RUN ( git clone --depth 1 https://github.com/CSSLab/maia-chess.git /src/maia \
      && cp /src/maia/maia_weights/*.pb.gz /src/maia/LICENSE /out/maia/ ) \
    || echo "WARNUNG: Maia-Gewichte nicht geladen"

# ---------- Stufe 2: Laufzeit ----------
FROM python:3.12-slim
RUN apt-get update && apt-get install -y --no-install-recommends stockfish libopenblas0 zlib1g \
    && rm -rf /var/lib/apt/lists/*
COPY --from=lc0 /out/bin/ /usr/local/bin/
COPY --from=lc0 /out/maia/ /opt/maia/
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY main.py bots.py tactics.py gm.py engine_api.py engine_keys.py catalog.json start.sh ./
COPY static ./static
COPY js ./js
COPY img ./img
RUN useradd -r -u 1000 schach && mkdir -p /data && chown schach /data && chmod +x start.sh
# Selbst gehostet läuft der Container als Benutzer 1000 (docker-compose: user: "1000:1000").
# Als Nextcloud-ExApp startet AppAPI ihn und stellt APP_PORT/APP_SECRET und einen Datenspeicher bereit.
ENV DB_PATH=/data/schach.db LC0_PATH=/usr/local/bin/lc0 MAIA_DIR=/opt/maia STOCKFISH_PATH=/usr/games/stockfish
EXPOSE 8000
HEALTHCHECK --interval=60s --timeout=5s CMD python -c "import os,urllib.request;p=os.environ.get('APP_PORT');urllib.request.urlopen(f'http://127.0.0.1:{p}/heartbeat' if p else 'http://127.0.0.1:8000/healthz')"
CMD ["./start.sh"]
