/* Kleine Schach-Engine: Alpha-Beta mit iterativer Vertiefung, Material + Feldtabellen. */
var ENG = (function () {
  var V = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
  var T = {
    p: [0,0,0,0,0,0,0,0,50,50,50,50,50,50,50,50,10,10,20,30,30,20,10,10,5,5,10,25,25,10,5,5,0,0,0,20,20,0,0,0,5,-5,-10,0,0,-10,-5,5,5,10,10,-20,-20,10,10,5,0,0,0,0,0,0,0,0],
    n: [-50,-40,-30,-30,-30,-30,-40,-50,-40,-20,0,0,0,0,-20,-40,-30,0,10,15,15,10,0,-30,-30,5,15,20,20,15,5,-30,-30,0,15,20,20,15,0,-30,-30,5,10,15,15,10,5,-30,-40,-20,0,5,5,0,-20,-40,-50,-40,-30,-30,-30,-30,-40,-50],
    b: [-20,-10,-10,-10,-10,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,10,10,5,0,-10,-10,5,5,10,10,5,5,-10,-10,0,10,10,10,10,0,-10,-10,10,10,10,10,10,10,-10,-10,5,0,0,0,0,5,-10,-20,-10,-10,-10,-10,-10,-10,-20],
    r: [0,0,0,0,0,0,0,0,5,10,10,10,10,10,10,5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,0,0,0,5,5,0,0,0],
    q: [-20,-10,-10,-5,-5,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,5,5,5,0,-10,-5,0,5,5,5,5,0,-5,0,0,5,5,5,5,0,-5,-10,5,5,5,5,5,0,-10,-10,0,5,0,0,0,0,-10,-20,-10,-10,-5,-5,-10,-10,-20],
    k: [-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-20,-30,-30,-40,-40,-30,-30,-20,-10,-20,-20,-20,-20,-20,-20,-10,20,20,0,0,0,0,20,20,20,30,10,0,0,10,30,20]
  };
  var MATE = 100000, nodes = 0, deadline = 0, stop = false;
  function evalBoard(g) {
    var b = g.board(), s = 0;
    for (var r = 0; r < 8; r++) for (var c = 0; c < 8; c++) {
      var p = b[r][c]; if (!p) continue;
      var v = V[p.type] + T[p.type][p.color === 'w' ? r * 8 + c : (7 - r) * 8 + c];
      s += p.color === 'w' ? v : -v;
    }
    return g.turn() === 'w' ? s : -s;
  }
  function order(ms) {
    return ms.sort(function (a, b) {
      var sa = (a.captured ? 10 * V[a.captured] - V[a.piece] + 1000 : 0) + (a.promotion ? 800 : 0);
      var sb = (b.captured ? 10 * V[b.captured] - V[b.piece] + 1000 : 0) + (b.promotion ? 800 : 0);
      return sb - sa;
    });
  }
  /* Ruhesuche: nur „unruhige“ Züge weiterrechnen. Im Schach gibt es kein Stand-pat – dann werden alle Abwehrzüge
     (auch ruhige) durchsucht; Matt und Patt werden auch am Ende einer Schlagfolge erkannt; Umwandlungen zählen mit. */
  function quiesce(g, a, b, d, ply) {
    if ((nodes & 255) === 0 && Date.now() > deadline) stop = true;
    if (stop) return 0;
    nodes++;
    var ms, check = g.in_check();
    if (check) {
      ms = g.moves({ verbose: true });
      if (!ms.length) return -MATE + ply;
      if (d <= -4) return evalBoard(g);
      order(ms);
    } else {
      var stand = evalBoard(g);
      if (stand >= b) return b;
      if (stand > a) a = stand;
      if (d <= 0) return a;
      var all = g.moves({ verbose: true });
      if (!all.length) return 0;
      ms = order(all.filter(function (m) { return m.captured; }));
    }
    for (var i = 0; i < ms.length; i++) {
      g.move(ms[i]); var sc = -quiesce(g, -b, -a, d - 1, ply + 1); g.undo();
      if (stop) return 0;
      if (sc >= b) return b;
      if (sc > a) a = sc;
    }
    return a;
  }
  function search(g, depth, a, b, ply) {
    if ((nodes & 255) === 0 && Date.now() > deadline) stop = true;
    if (stop) return 0;
    nodes++;
    var ms = g.moves({ verbose: true });
    if (ms.length === 0) return g.in_check() ? -MATE + ply : 0;
    if (g.insufficient_material() || g.in_threefold_repetition()) return 0;
    if (depth === 0) return quiesce(g, a, b, 4, ply);
    order(ms);
    for (var i = 0; i < ms.length; i++) {
      g.move(ms[i]); var sc = -search(g, depth - 1, -b, -a, ply + 1); g.undo();
      if (stop) return 0;
      if (sc >= b) return b;
      if (sc > a) a = sc;
    }
    return a;
  }
  function best(fen, timeMs, maxDepth) {
    var g = new Chess(fen), t0 = Date.now();
    nodes = 0; stop = false; deadline = t0 + timeMs;
    var root = order(g.moves({ verbose: true }));
    if (!root.length) return null;
    var bestMove = root[0], doneDepth = 0, bestScore = 0;
    for (var d = 1; d <= (maxDepth || 5); d++) {
      var a = -Infinity, cand = null;
      for (var i = 0; i < root.length; i++) {
        g.move(root[i]); var sc = -search(g, d - 1, -Infinity, -a, 1); g.undo();
        if (stop) break;
        if (sc > a) { a = sc; cand = root[i]; }
      }
      if (stop) break;
      bestMove = cand; bestScore = a; doneDepth = d;
      root.splice(root.indexOf(cand), 1); root.unshift(cand);
      if (Math.abs(a) > MATE - 100) break;
    }
    return { from: bestMove.from, to: bestMove.to, promotion: bestMove.promotion, depth: doneDepth, nodes: nodes, ms: Date.now() - t0, score: bestScore };
  }
  return { best: best };
})();
