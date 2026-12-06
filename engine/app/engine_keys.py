"""Zugangsschlüssel für die Engine-Schnittstelle verwalten (im Container ausführen).

  python3 engine_keys.py add "Nextcloud von Max" [--moves 3000] [--builds 3]
  python3 engine_keys.py list
  python3 engine_keys.py limit ID --moves 5000 --builds 5
  python3 engine_keys.py revoke ID
"""
import argparse
import os
import sqlite3
import time
from datetime import date

import engine_api as E

EXAPP = bool(os.environ.get("APP_ID") and os.environ.get("APP_SECRET"))
DB_PATH = (os.path.join(os.environ.get("APP_PERSISTENT_STORAGE", "/data"), "schach.db") if EXAPP
           else os.environ.get("DB_PATH", "/data/schach.db"))


def main():
    p = argparse.ArgumentParser(description="Engine-Zugangsschlüssel")
    sub = p.add_subparsers(dest="cmd", required=True)
    a = sub.add_parser("add"); a.add_argument("name"); a.add_argument("--moves", type=int, default=E.DEF_MOVES); a.add_argument("--builds", type=int, default=E.DEF_BUILDS)
    sub.add_parser("list")
    lm = sub.add_parser("limit"); lm.add_argument("id", type=int); lm.add_argument("--moves", type=int); lm.add_argument("--builds", type=int)
    r = sub.add_parser("revoke"); r.add_argument("id", type=int)
    args = p.parse_args()

    con = sqlite3.connect(DB_PATH)
    con.row_factory = sqlite3.Row
    con.executescript(E.SCHEMA)
    if args.cmd == "add":
        k = E.new_key()
        cur = con.execute("INSERT INTO engine_keys(name,hash,daily_moves,daily_builds,created) VALUES(?,?,?,?,?)",
                          (args.name[:60], E.hash_key(k), args.moves, args.builds, int(time.time())))
        con.commit()
        print(f"Schlüssel Nr. {cur.lastrowid} für „{args.name}“ (nur jetzt sichtbar, bitte weitergeben):\n{k}")
        if not E.ENABLED:
            print("Hinweis: ENGINE_REMOTE=1 ist nicht gesetzt – die Schnittstelle ist noch aus.")
    elif args.cmd == "list":
        day = date.today().isoformat()
        rows = con.execute("SELECT k.*, u.moves, u.builds FROM engine_keys k LEFT JOIN engine_usage u "
                           "ON u.key_id=k.id AND u.day=? ORDER BY k.id", (day,)).fetchall()
        print(f"{'Nr':>3}  {'aktiv':5}  {'heute Züge':>11}  {'heute Bots':>10}  Name")
        for x in rows:
            print(f"{x['id']:>3}  {'ja' if x['active'] else 'nein':5}  {(x['moves'] or 0):>5}/{x['daily_moves']:<5}  "
                  f"{(x['builds'] or 0):>4}/{x['daily_builds']:<5}  {x['name']}")
    elif args.cmd == "limit":
        if args.moves is not None:
            con.execute("UPDATE engine_keys SET daily_moves=? WHERE id=?", (args.moves, args.id))
        if args.builds is not None:
            con.execute("UPDATE engine_keys SET daily_builds=? WHERE id=?", (args.builds, args.id))
        con.commit(); print("geändert")
    elif args.cmd == "revoke":
        con.execute("UPDATE engine_keys SET active=0 WHERE id=?", (args.id,))
        con.commit(); print("gesperrt")


if __name__ == "__main__":
    main()
