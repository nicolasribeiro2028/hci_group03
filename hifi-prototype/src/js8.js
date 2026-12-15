
  /* ---------------- Exercise mode ----------------
     A separate mode from the chat. The student sets a time budget, topics, where exercises may come from and how hard it
     should feel. A planner then chooses WHICH exercises and in WHAT ORDER, and plans again after every exercise.
     The planner here follows the objective of the optimization notebook (version 4: learning gained over the session,
     the level rising along the plan, a bonus for recovering what was just missed, penalties for near-duplicates and for
     AI-generated exercises). The notebook solves it exactly with Gurobi. This page cannot run Gurobi, so it searches the
     same objective with a beam search, which is enough for a pool of this size.
     Prototype content: the exercises, their difficulty, minutes and element tags are made up for this demo.
     Contract between the screens and the planner: see EXERCISE_MODE_CONTRACT.md. */
  var EXQ = 'Exercise sheet 3';
  var HINTS = { basic: 'Power rule (slide 10): d/dx xⁿ = n · xⁿ⁻¹. Apply it to each term and keep constant multiples in front.', pq: 'Product rule (slide 11): (f · g)′ = f′ · g + f · g′. Quotient rule: (f / g)′ = (f′ · g − f · g′) / g².', chain: 'Chain rule (slide 12): differentiate the outside, keep the inside, then multiply by the derivative of the inside.', tangent: 'The slope of the tangent line at x = a is the derivative f′(a) (slide 20).', optim: 'Maxima and minima occur where f′(x) = 0 (slide 21). Check the sign of f′ on both sides.' };
  function XE(id, topic, d, min, src, el, q, fn, sol) { min = Math.round(min * 0.25 * 12) / 12; /* real solving time is short: estimates are a quarter of the first guesses, in steps of 5 seconds */
    return { id: id, topic: topic, d: d, min: min, src: src, el: el, q: q, fn: fn, sol: sol }; }
  var EXB = [
    XE('b1', 'basic', 2, 3, 'up', ['power'], 'Find f′(x) for f(x) = x⁵.', function (x) { return 5 * Math.pow(x, 4); }, 'f′(x) = 5x⁴.'),
    XE('b2', 'basic', 3, 4, 'up', ['power', 'sum', 'cm', 'cubic'], 'Find f′(x) for f(x) = 4x³ − 2x + 7.', function (x) { return 12 * x * x - 2; }, 'f′(x) = 12x² − 2. The constant 7 has derivative 0.'),
    XE('b3', 'basic', 4, 5, 'up', ['power', 'sum', 'cm', 'fraction-coef'], 'Find f′(x) for f(x) = 3x⁴ + x²/2 − 5x.', function (x) { return 12 * Math.pow(x, 3) + x - 5; }, 'f′(x) = 12x³ + x − 5.'),
    XE('b4', 'basic', 5, 5, 'ai', ['power', 'sum', 'cm', 'odd-powers', 'three-terms'], 'Find f′(x) for f(x) = 5x⁷ − 3x⁵ + 2x³.', function (x) { return 35 * Math.pow(x, 6) - 15 * Math.pow(x, 4) + 6 * x * x; }, 'f′(x) = 35x⁶ − 15x⁴ + 6x².'),
    XE('q1', 'pq', 4, 5, 'up', ['power', 'product'], 'Find f′(x) for f(x) = x² · (x + 3).', function (x) { return 3 * x * x + 6 * x; }, 'Product rule: 2x(x + 3) + x² · 1 = 3x² + 6x.'),
    XE('q2', 'pq', 5, 6, 'up', ['power', 'product', 'sum', 'linear'], 'Find f′(x) for f(x) = (2x + 1)(x² − 4).', function (x) { return 6 * x * x + 2 * x - 8; }, 'Product rule: 2(x² − 4) + (2x + 1)(2x) = 6x² + 2x − 8.'),
    XE('q3', 'pq', 6, 7, 'ai', ['power', 'quotient'], 'Find f′(x) for f(x) = x / (x + 1).', function (x) { return 1 / ((x + 1) * (x + 1)); }, 'Quotient rule: ((x + 1) − x) / (x + 1)² = 1 / (x + 1)².'),
    XE('q4', 'pq', 7, 8, 'ai', ['power', 'quotient', 'sum'], 'Find f′(x) for f(x) = (x² + 1) / (x − 2).', function (x) { return (x * x - 4 * x - 1) / ((x - 2) * (x - 2)); }, 'Quotient rule: (2x(x − 2) − (x² + 1)) / (x − 2)² = (x² − 4x − 1) / (x − 2)².'),
    XE('c0', 'chain', 2, 3, 'up', ['power', 'chain', 'linear-inside'], 'Find f′(x) for f(x) = (x + 1)³.', function (x) { return 3 * Math.pow(x + 1, 2); }, 'Outside: 3(x + 1)². Inside: x + 1, derivative 1. So f′(x) = 3(x + 1)².'),
    XE('c1', 'chain', 4, 4, 'up', ['power', 'chain', 'linear-inside', 'sum'], 'Find f′(x) for f(x) = (4x − 1)³.', function (x) { return 12 * Math.pow(4 * x - 1, 2); }, 'Outside: 3(4x − 1)². Inside: 4x − 1, derivative 4. So f′(x) = 12(4x − 1)².'),
    XE('c2', 'chain', 5, 5, 'up', ['power', 'chain', 'quad-inside'], 'Find f′(x) for f(x) = (x² + 3)⁵.', function (x) { return 10 * x * Math.pow(x * x + 3, 4); }, 'Outside: 5(x² + 3)⁴. Inside derivative: 2x. So f′(x) = 10x(x² + 3)⁴.'),
    XE('c3', 'chain', 6, 6, 'ai', ['power', 'chain', 'quad-inside', 'cm'], 'Find f′(x) for f(x) = (5x² − 2)³.', function (x) { return 30 * x * Math.pow(5 * x * x - 2, 2); }, 'Outside: 3(5x² − 2)². Inside derivative: 10x. So f′(x) = 30x(5x² − 2)².'),
    XE('c4', 'chain', 8, 8, 'ai', ['power', 'chain', 'product'], 'Find f′(x) for f(x) = x · (x² + 1)³.', function (x) { return Math.pow(x * x + 1, 2) * (7 * x * x + 1); }, 'Product and chain rule: (x² + 1)³ + x · 3(x² + 1)² · 2x = (x² + 1)²(7x² + 1).'),
    XE('c5', 'chain', 7, 7, 'ai', ['power', 'chain', 'cubic-inside', 'sum'], 'Find f′(x) for f(x) = (x³ − x)⁴.', function (x) { return 4 * Math.pow(x * x * x - x, 3) * (3 * x * x - 1); }, 'Outside: 4(x³ − x)³. Inside derivative: 3x² − 1. So f′(x) = 4(x³ − x)³(3x² − 1).'),
    XE('t1', 'tangent', 3, 3, 'up', ['power', 'sum', 'tangent'], 'Find the slope of the tangent line to f(x) = x² + 3x at x = 2.', function () { return 7; }, 'f′(x) = 2x + 3, so the slope at x = 2 is 7.'),
    XE('t2', 'tangent', 5, 6, 'ai', ['power', 'chain', 'tangent'], 'Find the slope of the tangent line to f(x) = (x² + 1)³ at x = 1.', function () { return 24; }, 'f′(x) = 3(x² + 1)² · 2x, so at x = 1 the slope is 3 · 4 · 2 = 24.'),
    XE('t3', 'tangent', 6, 5, 'up', ['power', 'sum', 'tangent', 'cubic'], 'Find the slope of the tangent line to f(x) = x³ − 4x at x = 2.', function () { return 8; }, 'f′(x) = 3x² − 4, so at x = 2 the slope is 8.'),
    XE('o0', 'optim', 2, 3, 'up', ['power', 'sum', 'critical'], 'At which x does f(x) = x² − 4x have its smallest value?', function () { return 2; }, 'f′(x) = 2x − 4 = 0 gives x = 2.'),
    XE('o1', 'optim', 4, 4, 'up', ['power', 'sum', 'critical', 'constant'], 'At which x does f(x) = x² − 6x + 4 have its smallest value?', function () { return 3; }, 'f′(x) = 2x − 6 = 0 gives x = 3.'),
    XE('o2', 'optim', 6, 6, 'up', ['power', 'sum', 'critical', 'cubic'], 'At which x > 0 does f(x) = x³ − 12x have a local minimum?', function () { return 2; }, 'f′(x) = 3x² − 12 = 0 gives x = 2. The sign of f′ changes from negative to positive there.'),
    XE('o3', 'optim', 5, 5, 'ai', ['power', 'critical'], 'What is the largest possible product of two numbers whose sum is 20?', function () { return 100; }, 'With the numbers x and 20 − x, the product x(20 − x) is largest at x = 10, so the product is 100.')
  ];

  /* More made-up exercises, built by small helpers so the answers are computed, not typed. */
  function sup(n) { return String(n).replace(/\d/g, function (d) { return '⁰¹²³⁴⁵⁶⁷⁸⁹'.charAt(+d); }); }
  function ptxt(ts) { var z = ts.filter(function (t) { return t[0] !== 0; }); if (!z.length) return '0'; return z.map(function (t, i) { var c = t[0], e = t[1], a = Math.abs(c), b = e === 0 ? String(a) : (a === 1 ? '' : String(a)) + 'x' + (e === 1 ? '' : sup(e)); return i === 0 ? (c < 0 ? '−' : '') + b : (c < 0 ? ' − ' : ' + ') + b; }).join(''); }
  function pder(ts) { return ts.filter(function (t) { return t[1] > 0; }).map(function (t) { return [t[0] * t[1], t[1] - 1]; }); }
  function pev(ts, x) { return ts.reduce(function (sm, t) { return sm + t[0] * Math.pow(x, t[1]); }, 0); }
  function XP(id, d, min, src, el, ts) { var dr = pder(ts); return XE(id, 'basic', d, min, src, el, 'Find f′(x) for f(x) = ' + ptxt(ts) + '.', function (x) { return pev(dr, x); }, 'f′(x) = ' + ptxt(dr) + '.'); }
  function XT(id, d, min, src, el, ts, k) { var dr = pder(ts), v = pev(dr, k); return XE(id, 'tangent', d, min, src, el, 'Find the slope of the tangent line to f(x) = ' + ptxt(ts) + ' at x = ' + k + '.', function () { return v; }, 'f′(x) = ' + ptxt(dr) + ', so at x = ' + k + ' the slope is ' + v + '.'); }
  function XO(id, d, min, src, el, a, b, c) { var x0 = -b / (2 * a); el = el || ['critical', 'minimum'].concat(a > 1 ? ['cm'] : [], c !== 0 ? ['constant'] : [], b < 0 ? ['negb'] : ['posb']); return XE(id, 'optim', d, min, src, el, 'At which x does f(x) = ' + ptxt([[a, 2], [b, 1], [c, 0]]) + ' have its smallest value?', function () { return x0; }, 'f′(x) = ' + ptxt([[2 * a, 1], [b, 0]]) + ' = 0 gives x = ' + x0 + '.'); }
  EXB = EXB.concat([
    XP('b5', 4, 4, 'up', ['power', 'sum', 'cm', 'odd-powers'], [[6, 5], [-2, 3], [1, 1]]),
    XP('b6', 3, 3, 'up', ['power', 'sum', 'even-powers'], [[1, 6], [4, 2]]),
    XP('b7', 5, 5, 'ai', ['power', 'sum', 'cm', 'constant'], [[2, 4], [-1, 3], [5, 1], [-9, 0]]),
    XE('q5', 'pq', 3, 4, 'up', ['product', 'linear'], 'Find f′(x) for f(x) = (x + 2)(x − 5).', function (x) { return 2 * x - 3; }, 'Product rule: 1 · (x − 5) + (x + 2) · 1 = 2x − 3.'),
    XE('q6', 'pq', 5, 5, 'ai', ['power', 'product', 'cm'], 'Find f′(x) for f(x) = x³ · (2x − 1).', function (x) { return 8 * Math.pow(x, 3) - 3 * x * x; }, 'Product rule: 3x²(2x − 1) + x³ · 2 = 8x³ − 3x².'),
    XE('q7', 'pq', 6, 6, 'ai', ['quotient', 'power', 'quad-num'], 'Find f′(x) for f(x) = x² / (x + 1).', function (x) { return (x * x + 2 * x) / ((x + 1) * (x + 1)); }, 'Quotient rule: (2x(x + 1) − x²) / (x + 1)² = (x² + 2x) / (x + 1)².'),
    XE('q8', 'pq', 5, 5, 'up', ['quotient', 'linear'], 'Find f′(x) for f(x) = (x − 1) / (x + 2).', function (x) { return 3 / ((x + 2) * (x + 2)); }, 'Quotient rule: ((x + 2) − (x − 1)) / (x + 2)² = 3 / (x + 2)².'),
    XE('c6', 'chain', 3, 4, 'up', ['power', 'chain', 'linear-inside'], 'Find f′(x) for f(x) = (2x + 3)⁴.', function (x) { return 8 * Math.pow(2 * x + 3, 3); }, 'Outside: 4(2x + 3)³. Inside derivative: 2. So f′(x) = 8(2x + 3)³.'),
    XE('c7', 'chain', 4, 4, 'up', ['power', 'chain', 'quad-inside'], 'Find f′(x) for f(x) = (x² − 1)³.', function (x) { return 6 * x * Math.pow(x * x - 1, 2); }, 'Outside: 3(x² − 1)². Inside derivative: 2x. So f′(x) = 6x(x² − 1)².'),
    XE('c8', 'chain', 4, 4, 'ai', ['power', 'chain', 'linear-inside'], 'Find f′(x) for f(x) = (3x + 1)⁵.', function (x) { return 15 * Math.pow(3 * x + 1, 4); }, 'Outside: 5(3x + 1)⁴. Inside derivative: 3. So f′(x) = 15(3x + 1)⁴.'),
    XE('c9', 'chain', 6, 5, 'up', ['power', 'chain', 'cubic-inside'], 'Find f′(x) for f(x) = (x³ + 2x)².', function (x) { return 2 * (x * x * x + 2 * x) * (3 * x * x + 2); }, 'Outside: 2(x³ + 2x). Inside derivative: 3x² + 2. So f′(x) = 2(x³ + 2x)(3x² + 2).'),
    XT('t4', 2, 3, 'up', ['power', 'sum', 'tangent'], [[1, 2], [-5, 1]], 3),
    XT('t5', 4, 4, 'up', ['power', 'sum', 'tangent', 'cubic'], [[2, 3], [1, 1]], 1),
    XT('t6', 5, 5, 'ai', ['power', 'sum', 'tangent', 'quartic'], [[1, 4], [-2, 1]], 2),
    XO('o4', 3, 3, 'up', ['power', 'sum', 'critical'], 1, -8, 3),
    XO('o5', 5, 5, 'ai', ['power', 'sum', 'critical', 'coef'], 2, -12, 1)
  ]);

  /* ---- Bigger bank. Everything below is generated from small parameter lists, so the answers are computed, never typed. ----
     A polynomial is a list of [coefficient, exponent]. These helpers only exist for this demo bank. */
  function pneg(a) { return a.map(function (t) { return [-t[0], t[1]]; }); }
  function pmul(a, b) { var m = {}; a.forEach(function (x) { b.forEach(function (y) { var e = x[1] + y[1]; m[e] = (m[e] || 0) + x[0] * y[0]; }); }); return Object.keys(m).map(function (e) { return [m[e], +e]; }).sort(function (p, q) { return q[1] - p[1]; }); }
  function padd(a, b) { var m = {}; a.concat(b).forEach(function (t) { m[t[1]] = (m[t[1]] || 0) + t[0]; }); return Object.keys(m).map(function (e) { return [m[e], +e]; }).sort(function (p, q) { return q[1] - p[1]; }); }
  function wrap(ts) { return ts.length > 1 ? '(' + ptxt(ts) + ')' : ptxt(ts); }
  var DEGNAME = { 2: 'quadratic', 3: 'cubic', 4: 'quartic', 5: 'quintic' };
  function ptags(ts, extra) { /* tags only measure how alike two exercises are, so they keep what tells exercises apart (shape), not what they all share */
    var mx = Math.max.apply(null, ts.map(function (u) { return u[1]; })), t = [DEGNAME[mx] || 'linear', 'terms' + ts.length];
    if (ts.some(function (u) { return Math.abs(u[0]) > 1 && u[1] > 0; })) t.push('cm');
    if (ts.some(function (u) { return u[1] === 0; })) t.push('constant');
    return t.concat(extra || []);
  }
  function XPa(id, d, min, src, ts) { return XP(id, d, min, src, ptags(ts), ts); }
  function XQ(id, d, min, src, f, g) { /* product f · g */
    var df = pder(f), dg = pder(g), D = padd(pmul(df, g), pmul(f, dg));
    return XE(id, 'pq', d, min, src, ptags(f.concat(g), ['product']), 'Find f′(x) for f(x) = ' + wrap(f) + ' · ' + wrap(g) + '.', function (x) { return pev(D, x); },
      'Product rule: (' + ptxt(df) + ')(' + ptxt(g) + ') + (' + ptxt(f) + ')(' + ptxt(dg) + ') = ' + ptxt(D) + '.');
  }
  function XR(id, d, min, src, f, g) { /* quotient f / g */
    var df = pder(f), dg = pder(g), N = padd(pmul(df, g), pneg(pmul(f, dg)));
    return XE(id, 'pq', d, min, src, ptags(f.concat(g), ['quotient']), 'Find f′(x) for f(x) = ' + wrap(f) + ' / ' + wrap(g) + '.', function (x) { return (pev(df, x) * pev(g, x) - pev(f, x) * pev(dg, x)) / Math.pow(pev(g, x), 2); },
      'Quotient rule: ((' + ptxt(df) + ')(' + ptxt(g) + ') − (' + ptxt(f) + ')(' + ptxt(dg) + ')) / (' + ptxt(g) + ')² = (' + ptxt(N) + ') / (' + ptxt(g) + ')².');
  }
  function XC(id, d, min, src, inner, n) { /* (inner)^n */
    var di = pder(inner);
    return XE(id, 'chain', d, min, src, ptags(inner, ['chain', 'power' + n]), 'Find f′(x) for f(x) = (' + ptxt(inner) + ')' + sup(n) + '.', function (x) { return n * Math.pow(pev(inner, x), n - 1) * pev(di, x); },
      'Outside: ' + n + '(' + ptxt(inner) + ')' + (n - 1 > 1 ? sup(n - 1) : '') + '. Inside derivative: ' + ptxt(di) + '. So f′(x) = ' + n + '(' + ptxt(inner) + ')' + (n - 1 > 1 ? sup(n - 1) : '') + '(' + ptxt(di) + ').');
  }
  function XCP(id, d, min, src, outer, inner, n) { /* outer · (inner)^n, product rule and chain rule */
    var dout = pder(outer), din = pder(inner);
    return XE(id, 'chain', d, min, src, ptags(outer.concat(inner), ['chain', 'product', 'power' + n]),
      'Find f′(x) for f(x) = ' + wrap(outer) + ' · (' + ptxt(inner) + ')' + sup(n) + '.',
      function (x) { var u = pev(inner, x); return pev(dout, x) * Math.pow(u, n) + pev(outer, x) * n * Math.pow(u, n - 1) * pev(din, x); },
      'Product and chain rule: (' + ptxt(dout) + ')(' + ptxt(inner) + ')' + sup(n) + ' + (' + ptxt(outer) + ') · ' + n + '(' + ptxt(inner) + ')' + (n > 2 ? sup(n - 1) : '') + '(' + ptxt(din) + ').');
  }
  function XM(id, d, min, src, el, a, b) { /* −a x² + b x has its largest value at b / (2a) */
    var x0 = b / (2 * a);
    return XE(id, 'optim', d, min, src, el, 'At which x does f(x) = ' + ptxt([[-a, 2], [b, 1]]) + ' have its largest value?', function () { return x0; }, 'f′(x) = ' + ptxt([[-2 * a, 1], [b, 0]]) + ' = 0 gives x = ' + x0 + '.');
  }
  function XK(id, d, min, src, a, m) { /* a x³ − 3 a m² x has a local minimum at x = m (x > 0) */
    var ts = [[a, 3], [-3 * a * m * m, 1]];
    return XE(id, 'optim', d, min, src, ['critical', 'cubic', 'local', 'k' + m], 'At which x > 0 does f(x) = ' + ptxt(ts) + ' have a local minimum?', function () { return m; }, 'f′(x) = ' + ptxt(pder(ts)) + ' = 0 gives x = ' + m + ' for x > 0. The sign of f′ changes from negative to positive there.');
  }
  EXB = EXB.concat([
    XPa('b8', 2, 3, 'up', [[3, 4]]), XPa('b9', 2, 3, 'up', [[1, 7], [1, 1]]), XPa('b10', 3, 4, 'up', [[5, 3], [-4, 2]]), XPa('b11', 3, 4, 'ai', [[2, 6], [3, 1], [-7, 0]]),
    XPa('b12', 4, 4, 'up', [[4, 5], [-3, 4], [2, 2]]), XPa('b13', 4, 5, 'up', [[7, 3], [-1, 2], [6, 1]]), XPa('b14', 5, 5, 'ai', [[3, 6], [-2, 5], [5, 3], [-1, 1]]),
    XPa('b15', 6, 6, 'up', [[5, 8], [-3, 6], [2, 4], [-1, 2]]), XPa('b16', 6, 6, 'ai', [[9, 4], [-7, 3], [2, 2], [11, 1], [-5, 0]]),
    XPa('b17', 7, 7, 'ai', [[2, 9], [-5, 7], [3, 5], [-4, 3], [1, 1]]), XPa('b18', 3, 4, 'up', [[10, 2], [-6, 1], [1, 0]]),
    XQ('q9', 3, 4, 'up', [[1, 1], [1, 0]], [[1, 1], [-3, 0]]), XQ('q10', 4, 5, 'up', [[2, 1], [1, 0]], [[1, 2], [1, 0]]), XQ('q11', 4, 5, 'ai', [[1, 2]], [[1, 1], [4, 0]]),
    XQ('q12', 5, 5, 'up', [[3, 1], [-2, 0]], [[1, 2], [-1, 0]]), XQ('q13', 5, 6, 'ai', [[1, 3]], [[2, 1], [3, 0]]), XQ('q14', 6, 6, 'up', [[1, 2], [1, 0]], [[1, 2], [-3, 0]]),
    XQ('q15', 6, 7, 'ai', [[2, 1], [-1, 0]], [[1, 3], [1, 1]]), XQ('q16', 7, 7, 'up', [[1, 2], [2, 1]], [[1, 2], [-1, 0]]),
    XR('q17', 4, 5, 'up', [[1, 1], [3, 0]], [[1, 1], [1, 0]]), XR('q18', 6, 7, 'ai', [[1, 2]], [[1, 1], [3, 0]]), XR('q19', 7, 8, 'ai', [[1, 2], [1, 0]], [[1, 1], [1, 0]]), XR('q20', 5, 6, 'up', [[2, 1], [1, 0]], [[1, 1], [2, 0]]),
    XC('c10', 2, 3, 'up', [[1, 1], [2, 0]], 2), XC('c11', 3, 4, 'up', [[3, 1], [-2, 0]], 3), XC('c12', 3, 4, 'ai', [[5, 1], [1, 0]], 2), XC('c13', 4, 5, 'up', [[1, 2], [2, 0]], 4),
    XC('c14', 5, 5, 'ai', [[2, 2], [-1, 0]], 3), XC('c15', 5, 6, 'up', [[1, 3], [1, 0]], 3), XC('c16', 6, 6, 'ai', [[1, 2], [3, 1]], 3), XC('c17', 7, 7, 'up', [[2, 3], [-1, 1]], 2),
    XC('c18', 6, 6, 'up', [[1, 1], [-4, 0]], 5), XC('c19', 8, 7, 'ai', [[1, 3], [-1, 1]], 3),
    XT('t7', 2, 3, 'up', ptags([[1, 2], [2, 1]], ['tangent']), [[1, 2], [2, 1]], 1), XT('t8', 2, 3, 'up', ptags([[3, 2], [-1, 0]], ['tangent']), [[3, 2], [-1, 0]], 2),
    XT('t9', 3, 4, 'up', ptags([[1, 3], [-3, 1]], ['tangent']), [[1, 3], [-3, 1]], 2), XT('t10', 3, 4, 'ai', ptags([[2, 2], [-7, 1], [1, 0]], ['tangent']), [[2, 2], [-7, 1], [1, 0]], 3),
    XT('t11', 4, 4, 'up', ptags([[1, 3], [2, 2]], ['tangent']), [[1, 3], [2, 2]], 1), XT('t12', 4, 5, 'ai', ptags([[1, 4], [-1, 2]], ['tangent']), [[1, 4], [-1, 2]], 1),
    XT('t13', 5, 5, 'up', ptags([[3, 3], [-2, 1]], ['tangent']), [[3, 3], [-2, 1]], 2), XT('t14', 5, 5, 'ai', ptags([[1, 5], [-4, 2]], ['tangent']), [[1, 5], [-4, 2]], 1),
    XT('t15', 6, 6, 'up', ptags([[2, 4], [-3, 3]], ['tangent']), [[2, 4], [-3, 3]], 1), XT('t16', 6, 6, 'ai', ptags([[1, 3], [-6, 2], [9, 1]], ['tangent']), [[1, 3], [-6, 2], [9, 1]], 3),
    XT('t17', 7, 7, 'up', ptags([[1, 4], [-2, 3], [1, 1]], ['tangent']), [[1, 4], [-2, 3], [1, 1]], 2), XT('t18', 7, 7, 'ai', ptags([[2, 3], [-9, 2], [12, 1]], ['tangent']), [[2, 3], [-9, 2], [12, 1]], 1),
    XO('o6', 2, 3, 'up', null, 1, -2, 5), XO('o7', 2, 3, 'up', null, 1, -10, 0), XO('o8', 3, 3, 'ai', null, 1, 6, 1),
    XO('o9', 3, 4, 'up', null, 2, -8, 3), XO('o10', 4, 4, 'up', null, 3, -18, 2),
    XO('o11', 4, 4, 'ai', null, 1, -14, 7), XO('o12', 5, 5, 'up', null, 2, 8, 1), XO('o13', 5, 5, 'ai', null, 4, -16, 0),
    XK('o14', 6, 6, 'up', 1, 1), XK('o15', 6, 6, 'ai', 1, 3), XK('o16', 7, 7, 'up', 1, 4), XK('o17', 7, 7, 'ai', 2, 3),
    XM('o18', 3, 3, 'up', ['critical', 'maximum', 'o18'], 1, 8), XM('o19', 4, 4, 'up', ['critical', 'maximum', 'o19'], 2, 12),
    XCP('c20', 4, 4, 'up', [[1, 1]], [[2, 1], [1, 0]], 2),
    XCP('c21', 8, 7, 'ai', [[2, 1], [1, 0]], [[1, 2], [1, 0]], 3),
    XCP('c22', 9, 8, 'up', [[1, 2]], [[1, 2], [1, 0]], 3),
    XCP('c23', 10, 8, 'ai', [[1, 2], [1, 1]], [[2, 2], [1, 0]], 3)
  ]);
  /* Chain rule in Graph question mode: three bubbles, five questions each, done in order. The rest of the bank stays for the planner. */
  var CHAIN_BUBBLES = [
    { id: 'linear', name: 'Linear inside', note: 'The inside is ax + b, so its derivative is a constant.', ids: ['c0', 'c10', 'c6', 'c1', 'c8'] },
    { id: 'power', name: 'Power inside', note: 'The inside is a power, so you differentiate that too.', ids: ['c7', 'c13', 'c2', 'c9', 'c5'] },
    { id: 'mix', name: 'Chain with another rule', note: 'The chain rule together with the product rule.', ids: ['c20', 'c4', 'c21', 'c22', 'c23'] }
  ];
  function chainTypeOf(id) {
    for (var i = 0; i < CHAIN_BUBBLES.length; i++) if (CHAIN_BUBBLES[i].ids.indexOf(id) >= 0) return { type: i + 1, typeName: CHAIN_BUBBLES[i].name };
    return null;
  }
  function withType(obj, id) {
    var t = chainTypeOf(id);
    if (t) { obj.type = t.type; obj.typeName = t.typeName; }
    if (S.ex) obj.session = S.ex.way === 'open' ? 'open-world' : 'directed';
    return obj;
  }
  /* Everything technical (why the planner chose a stop, the estimated chance of success, which solver ran) is kept out of the
     student's screen on purpose. Add ?dev to the address to see it while testing. */
  var DEV = /[?&]dev(=|&|$)/.test(location.search);
  var GLYPH = { basic: 'xⁿ', pq: 'f·g', chain: 'f∘g', tangent: '↗', optim: '▲' };
  var TNAME = { basic: 'Basic rules', pq: 'Product and quotient', chain: 'Chain rule', tangent: 'Tangent lines', optim: 'Optimization' };
  var SRC = { both: 'Uploaded and AI-generated', up: 'Uploaded only', ai: 'AI-generated only' };
  var PM = { QPEAK: 0.6, S: 1.5, W0: 2, W1: 2, B0: 2, FLOOR: 0.05, BETA: 0.5, TREF: 1.25, ETA: 0.35, LREM: 0.8, LRED: 0.4, LGEN: 0.15, LHRED: 0.3, SIMR: 0.6, WIDTH: 250 };
  function cl(x, a, b) { return Math.min(b, Math.max(a, x)); }
  function sg(x) { return 1 / (1 + Math.exp(-x)); }
  function lgt(p) { return Math.log(p / (1 - p)); }
  function courseBank() { return EXB.concat((C && C.exercises) || []); }
  function xById(id) { return courseBank().filter(function (e) { return e.id === id; })[0]; }
  function topicLabel(id) { if (TNAME[id]) return TNAME[id]; var t = (C.topics || []).filter(function (x) { return x.id === id; })[0]; return t ? t.name : id; }
  function topicMark(id) { return GLYPH[id] || '\u2022'; }
  function xSim(a, b) {
    if (a === b) return 1;
    var i = a.el.filter(function (t) { return b.el.indexOf(t) >= 0; }).length, u = a.el.length + b.el.length - i;
    return u ? i / u : 0;
  }
  /* what the planner believes about the student: topic level from the self-rating, corrected by results so far */
  function xAbility(e, rat, hist) {
    var rd = hist.map(function (h) { var x = xById(h.id); return { x: x, a: x.d + PM.S * lgt(cl(h.r, 0.1, 0.9)) }; });
    var r0 = rat[e.topic], base = r0 == null ? 5 : r0, w0 = r0 == null ? 0.3 : PM.W0, bias = 0;
    if (rd.length) { var sm = 0; rd.forEach(function (q) { var rr = rat[q.x.topic]; sm += q.a - (rr == null ? 5 : rr); }); bias = sm / (PM.B0 + rd.length); }
    var tj = rd.filter(function (q) { return q.x.topic === e.topic; }), st = 0; tj.forEach(function (q) { st += q.a; });
    var at = (w0 * (base + bias) + st) / (w0 + tj.length), num = PM.W1 * at, den = PM.W1;
    rd.forEach(function (q) { var k = xSim(e, q.x); num += k * q.a; den += k; });
    return num / den;
  }
  function xValue(e, a, qp) {
    var p = sg((a - e.d) / PM.S), room = cl((10 - a) / 10, 0, 1);
    var q = Math.pow(p, 5 * qp) * Math.pow(1 - p, 5 * (1 - qp)) / (Math.pow(qp, 5 * qp) * Math.pow(1 - qp, 5 * (1 - qp)));
    return { v: (q * (0.4 + 0.6 * room) + PM.FLOOR) * Math.pow(e.min / PM.TREF, PM.BETA), p: p };
  }
  /* inp: { remaining, topics:[ids], source:'both'|'up'|'ai', rat:{topic:rating}, hist:[{id, r}] } */
  function xPlan(inp) {
    var sp = inp.speed || 1;   /* how fast this student is, from the time they actually took */
    var done = {}; inp.hist.forEach(function (h) { done[h.id] = 1; });
    var cand = courseBank().filter(function (e) { return !done[e.id] && inp.topics.indexOf(e.topic) >= 0 && e.min * sp <= inp.remaining && (inp.source === 'both' || e.src === inp.source); });
    if (!cand.length) return { items: [], obj: 0 };
    var est = {}, last = inp.hist.length ? inp.hist[inp.hist.length - 1] : null, lastE = last ? xById(last.id) : null;
    var sev = last ? cl((0.5 - last.r) / 0.4, 0, 1) : 0;
    var solved = inp.hist.filter(function (h) { return h.r >= 0.5; }).map(function (h) { return xById(h.id); });
    cand.forEach(function (e) {
      var mx = 0; solved.forEach(function (s) { mx = Math.max(mx, xSim(e, s)); });
      est[e.id] = { a: xAbility(e, inp.rat, inp.hist), rem: lastE ? PM.LREM * sev * xSim(lastE, e) * Math.pow(e.min / PM.TREF, PM.BETA) : 0, hp: mx > PM.SIMR ? PM.LHRED * mx : 0 };
    });
    var layer = [{ seq: [], t: 0, A: {}, obj: 0, info: [] }], best = null;
    for (var step = 0; step < cand.length; step++) {
      var nxt = [];
      layer.forEach(function (s) {
        cand.forEach(function (e) {
          if (s.seq.indexOf(e) >= 0 || s.t + e.min * sp > inp.remaining) return;
          var A = s.A[e.topic] || 0, v = xValue(e, est[e.id].a + A, PM.QPEAK), gain = v.v;
          var add = gain - est[e.id].hp - (e.src === 'ai' ? PM.LGEN : 0) + (s.seq.length === 0 ? est[e.id].rem : 0);
          s.seq.forEach(function (o) { var k = xSim(e, o); if (k > PM.SIMR) add -= PM.LRED * k; });
          var A2 = {}; for (var k2 in s.A) A2[k2] = s.A[k2]; A2[e.topic] = A + PM.ETA * gain;
          nxt.push({ seq: s.seq.concat([e]), t: s.t + e.min * sp, A: A2, obj: s.obj + add, info: s.info.concat([{ p: v.p, rem: s.seq.length === 0 ? est[e.id].rem : 0 }]) });
        });
      });
      if (!nxt.length) break;
      nxt.sort(function (a, b) { return b.obj - a.obj; });
      layer = nxt.slice(0, PM.WIDTH);
      if (!best || layer[0].obj > best.obj) best = layer[0];
    }
    if (!best) return { items: [], obj: 0 };
    var items = best.seq.map(function (e, i) { return { id: e.id, min: Math.round(e.min * sp * 100) / 100, p: best.info[i].p, rem: best.info[i].rem }; });
    return { items: items, obj: best.obj };
  }
  function xWhy(it, i, items, inp) {
    var e = xById(it.id), prev = i ? xById(items[i - 1].id) : null, parts = [];
    if (it.rem > 0.05) parts.push('Close to the one you just missed, so you can recover it.');
    else {
      var lowest = inp.topics.slice().sort(function (a, b) { var ra = inp.rat[a] == null ? 5 : inp.rat[a], rb = inp.rat[b] == null ? 5 : inp.rat[b]; return ra - rb; })[0];
      var firstOfTopic = !items.slice(0, i).some(function (o) { return xById(o.id).topic === e.topic; });
      if (prev && prev.topic === e.topic && e.d >= prev.d) parts.push('Builds on the previous exercise.');
      else if (e.topic === lowest && firstOfTopic) parts.push('Your lowest-rated topic.');
      else if (firstOfTopic) parts.push('Keeps this topic in the session.');
      else parts.push('Practice in the same topic at a similar level.');
    }
    return parts.join(' ');
  }
  /* Internal wording for the team only (shown with ?dev). The student never sees these labels. */
  function xFeel(p) { return p >= PM.QPEAK + 0.2 ? 'Easier than usual' : p >= PM.QPEAK - 0.15 ? 'About right' : 'A stretch'; }

  /* ---------------- state and flow ---------------- */
  /* Asks the local server to solve the integer program with Gurobi (solver/plan.py). If that is not available, searches in the page. */
  function exPlanner(inp) {
    var body = JSON.stringify({ bank: courseBank().map(function (e) { return { id: e.id, topic: e.topic, d: e.d, min: Math.round(e.min * (inp.speed || 1) * 100) / 100, src: e.src, el: e.el }; }), remaining: inp.remaining, topics: inp.topics, source: inp.source, rat: inp.rat, hist: inp.hist });
    var ctl = window.AbortController ? new AbortController() : null, to = setTimeout(function () { if (ctl) ctl.abort(); }, 15000);
    return fetch('/plan', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: body, signal: ctl ? ctl.signal : undefined })
      .then(function (r) { clearTimeout(to); if (!r.ok) return r.json().then(function (j) { throw new Error(j.error || 'solver error'); }); return r.json(); })
      .then(function (j) { return { items: j.items, solver: 'gurobi', info: j.status + ', ' + j.runtime + ' s, ' + j.nvars + ' variables' }; })
      .catch(function (err) { clearTimeout(to); var r = xPlan(inp); return { items: r.items, solver: 'search', info: String(err && err.message || 'not available') }; });
  }
  function solverNote() {
    var s = S.ex; if (STUDY_ON || !DEV || !s || !s.solver) return '';
    return '<p class="fine exdev">' + (s.solver === 'gurobi' ? 'Gurobi: ' : 'In-page search, not Gurobi: ') + esc(s.solverInfo) + '</p>';
  }

  /* ---- rewards: a star for every finished exercise (full: no help, half: a hint, outline: the solution or a skip) ---- */
  var STARPATH = 'M12 3.2l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17.2l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z';
  var STARDEFS = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="starHalf" x1="0" x2="1" y1="0" y2="0"><stop offset="50%" stop-color="#e5a50a"/><stop offset="50%" stop-color="#fff" stop-opacity="0"/></linearGradient></defs></svg>';
  function starKind(kind) { return kind === 'clean' || kind === 'retry' ? 'full' : kind === 'hint' ? 'half' : 'none'; }
  function starSvg(kind, cls) { return '<svg class="star ' + kind + ' ' + (cls || '') + '" viewBox="0 0 24 24" width="22" height="22" aria-label="' + (kind === 'full' ? 'Full star' : kind === 'half' ? 'Half star' : 'Empty star') + '"><path d="' + STARPATH + '"/></svg>'; }
  function levelBar(tp, a, b) {
    return '<div class="exlvl"><span class="exlvln">' + esc(topicLabel(tp)) + '</span><span class="exlvlbar"><i data-to="' + (b * 10) + '" style="width:' + (a * 10) + '%"></i></span><span class="exlvlv soft small">' + fmt(a) + (b > a ? ' → ' + fmt(b) : '') + ' of 10</span></div>';
  }
  var LVL = [[0, 'Beginner'], [3, 'Getting there'], [5, 'Solid'], [7, 'Strong'], [9, 'Expert']];
  function lvlIdx(v) { var k = 0; LVL.forEach(function (l, i) { if (v >= l[0]) k = i; }); return k; }
  /* Rating proposal, made once at the end. A correct answer moves the rating by how hard the exercise was compared with the current rating:
     hard for you counts a lot, easy for you almost nothing. Wrong or skipped exercises that were easy for you pull it down a little. At most 1.5 up per topic and session, steps of 0.5. */
  var PSCORE = { clean: 1, retry: 0.7, hint: 0.4, solution: 0, skip: 0 };
  function exPropose(s) {
    var by = {}; s.hist.forEach(function (h) { var e = xById(h.id); (by[e.topic] = by[e.topic] || []).push({ e: e, kind: h.kind }); });
    var out = {};
    Object.keys(by).forEach(function (k) {
      var from = s.rat0[k] == null ? 5 : s.rat0[k], raw = 0, solved = 0, hardest = 0;
      by[k].forEach(function (x) {
        var w = 1 / (1 + Math.exp(-(x.e.d - from) / 2)), sc = PSCORE[x.kind];
        if (sc > 0) { raw += 0.25 * sc * w; solved++; hardest = Math.max(hardest, x.e.d); } else raw -= 0.15 * (1 - w);
      });
      raw = cl(raw, -0.5, 1.5);
      var to = cl(from + Math.round(raw * 2) / 2, 0, 10);
      out[k] = { from: from, to: to, n: by[k].length, solved: solved, hardest: hardest, ans: null };
    });
    return out;
  }
  function exStreak(s) { var n = 0; for (var i = s.hist.length - 1; i >= 0 && (s.hist[i].kind === 'clean' || s.hist[i].kind === 'retry'); i--) n++; return n; }
  var BOLT = '<svg class="bolt" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M13.5 2 5 13.5h6L10 22l9-12h-6.2z"/></svg>';
  var CHECK = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var CROSS = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>';
  var BTITLE = { clean: 'Correct!', retry: 'Correct!', hint: 'Nice work', solution: 'Not this time', skip: 'Skipped' };
  var BSUB = { clean: 'No help needed.', retry: 'Got it on another try.', hint: 'Solved with a hint.', solution: 'Here is the solution.', skip: '' };
  function animateCounts() { if (!S.ex || S.ex.counted) return; if (S.ex.phase === 'done') S.ex.counted = true; Array.prototype.slice.call(document.querySelectorAll('#exview [data-count]')).forEach(function (el) { var to = +el.getAttribute('data-count'), t0 = null; function step(t) { if (t0 == null) t0 = t; var k = Math.min(1, (t - t0) / 900); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); } el.textContent = '0'; requestAnimationFrame(step); }); }
  function animateLevels() { Array.prototype.slice.call(document.querySelectorAll('#exview .exlvlbar i[data-to]')).forEach(function (i) { i.style.width = i.getAttribute('data-to') + '%'; }); }
  function changeSummary(c) {
    var sw = Math.min(c.added.length, c.removed.length), net = c.added.length - c.removed.length, p = [];
    if (sw) p.push(sw + ' swapped'); if (net > 0) p.push('+' + net + ' ahead'); if (net < 0) p.push((-net) + ' removed'); if (c.reordered) p.push('reordered');
    return p.join(', ');
  }
  function exTopicsAvail() { return C.topics.filter(function (t) { return courseBank().some(function (e) { return e.topic === t.id; }); }); }
  function exNew() {
    var av = exTopicsAvail(), tp = {}; av.forEach(function (t) { tp[t.id] = false; });   /* nothing is selected until the student chooses */
    return { phase: 'setup', way: 'guided', time: 10, topics: tp, source: 'both', plan: [], hist: [], cur: 0, used: 0, sec: 0, cs: 0, t0: null, speed: 1, view: 'ex', changes: null, rat0: null, tries: 0, hint: false, sol: false, input: '', fb: '', res: null, note: '', ctx: S.ctx };
  }

  /* ---- Time is measured, not assumed. Only the time the student spends on an exercise counts (the clock stops while the result,
     the full path or another tab is shown). The minutes written on a stop are estimates.
     A ?study round uses one wall clock from the moment the round screen opens. It does not pause. ---- */
  function exTimerStart() { var s = S.ex; if (!s) return; s.cs = 0; s.t0 = document.hidden ? null : Date.now(); }
  function exTimerElapsed() { var s = S.ex; return s ? s.cs + (s.t0 ? (Date.now() - s.t0) / 1000 : 0) : 0; }
  function exTimerPause() { var s = S.ex; if (s && s.t0) { s.cs += (Date.now() - s.t0) / 1000; s.t0 = null; } }
  function exTimerResume() { var s = S.ex; if (!s || s.study || s.demo || s.paused || s.t0 || s.phase !== 'run' || document.hidden) return; var choosing = s.way === 'open' && s.view === 'graph' && S.exOn; var working = s.view !== 'path' && s.view !== 'graph' && !s.res && S.exOn; if (choosing || working) s.t0 = Date.now(); }
  function fmtClock(sec) { sec = Math.max(0, Math.round(sec)); return Math.floor(sec / 60) + ':' + ('0' + (sec % 60)).slice(-2); }
  function studyRoundClock() { return !!(S.ex && S.ex.study && S.ex.round0); }
  function studyElapsed() { var s = S.ex; return s && s.round0 ? (Date.now() - s.round0) / 1000 : 0; }
  function demoElapsed() { var s = S.ex; return s && s.demo0 ? (Date.now() - s.demo0) / 1000 : 0; }
  function shownElapsed() {
    var s = S.ex; if (!s) return 0;
    if (s.demo) return demoElapsed();
    if (studyRoundClock()) return studyElapsed();
    return (s.sec || 0) + (s.res || s.view === 'path' ? 0 : exTimerElapsed());
  }
  function exClockText() { var s = S.ex; return fmtClock(shownElapsed()) + ' of ' + s.time + ' min'; }
  document.addEventListener('visibilitychange', function () { if (S.ex && (S.ex.study || S.ex.demo)) return; if (document.hidden) exTimerPause(); else exTimerResume(); });
  setInterval(function () {
    if (!S || !S.ex) return;
    sessionTimeUp();
    var c = $('#exclock'); if (!c) return;
    c.textContent = exClockText();
    var used = shownElapsed(), total = S.ex.time * 60, f = $('#extfill'), tu = $('#extimeup');
    if (f && total) f.style.width = Math.min(100, used / total * 100) + '%';
    if (tu) tu.hidden = used < total;
  }, 1000);
  function exInput() { var s = S.ex, tp = Object.keys(s.topics).filter(function (k) { return s.topics[k]; }); var usedMin = studyRoundClock() ? studyElapsed() / 60 : s.used; return { remaining: s.time - usedMin, topics: tp, source: s.source, rat: s.rat0 || C.ratings, speed: s.speed || 1, hist: s.hist.map(function (h) { return { id: h.id, r: h.r }; }) }; }
  function exGraphPage() {
    S.gqOn = true;
    var prog = (S.ex && (S.ex.study || S.ex.way === 'open')) ? progressHtml(S.ex, null) : '';
    return exHead('Pick a topic, then a question. Answer, pause, or ask for a hint on the question.') + '<div class="exbody road"><div class="exgraph">' + prog + graphInner() + '</div></div>';
  }
  function studyLog(type, extra) {
    var s = S.ex;
    if (!s || !s.study || !s.log || !s.round0) return;
    var ev = { t: Math.max(0, Math.round(Date.now() - s.round0)), type: type };
    if (extra) Object.keys(extra).forEach(function (k) { if (extra[k] !== undefined) ev[k] = extra[k]; });
    s.log.events.push(ev);
  }
  function studyResultName(kind) { return kind === 'clean' || kind === 'retry' ? 'no_help' : kind === 'hint' ? 'hint' : kind === 'solution' ? 'solution' : 'skipped'; }
  function studyOpened(e) { if (e && S.ex && S.ex.study) studyLog('exercise_opened', withType({ id: e.id, topic: e.topic, difficulty: e.d }, e.id)); }
  function studyExport() {
    /* Download only. Do not close the round or clear ratings, unlike testExport. */
    var s = S.ex; if (!s || !s.log) return;
    var ratings = {};
    STUDY_TOPIC_IDS.forEach(function (id) { if (typeof C.ratings[id] === 'number') ratings[id] = C.ratings[id]; });
    var payload = { pid: STUDY_PID, condition: STUDY, session: s.way === 'open' ? 'open-world' : 'directed', set: Number(STUDY_SET) || 0, round: Number(STUDY_ROUND) || 0, ratings: ratings, solver: s.solver || '', startedAt: s.startedAt || null, events: s.log.events };
    var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    var a = document.createElement('a'), pid = String(STUDY_PID || 'participant').replace(/[^\w.-]+/g, '') || 'participant';
    a.href = URL.createObjectURL(blob);
    a.download = pid + '_round' + (STUDY_ROUND || '0') + '_' + (STUDY || 'condition') + '_set' + (STUDY_SET || '0') + '.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1500);
  }
  function studyMarkStart(s) {
    s.round0 = Date.now();
    s.startedAt = new Date().toISOString();
    s.log = { events: [] };
    studyLog('round_start');
  }
  function studyTimeUp() {
    var s = S.ex;
    if (!s || !s.study || s.demo || !s.round0 || s.phase === 'timeup') return;
    if (studyElapsed() < s.time * 60) return;
    s.phase = 'timeup';
    s.view = 'ex';
    S.exOn = true;
    studyLog('round_end');
    exRender();
  }
  function sessionTimeUp() {
    var s = S.ex;
    if (!s || s.demo || s.phase === 'timeup' || s.phase === 'setup') return;
    if (s.study) { studyTimeUp(); return; }
    if (!s.time || shownElapsed() < s.time * 60) return;
    s.phase = 'timeup';
    s.view = 'ex';
    S.exOn = true;
    exTimerPause();
    exRender();
    renderTop();
  }
  function studyArm(s) {
    var tp = {};
    exTopicsAvail().forEach(function (t) { tp[t.id] = false; });
    STUDY_TOPICS.forEach(function (id) { tp[id] = true; });
    s.time = 7;
    s.topics = tp;
    s.source = 'both';
    s.rat0 = JSON.parse(JSON.stringify(C.ratings || {}));
    s.hist = [];
    s.study = true;
    s.log = { events: [] };
    s.solver = '';
    s.ctx = S.ctx;
  }
  function studyStartRound() { if (STUDY === 'free') studyStartB(); else studyStartA(); }
  function studyStartA() {
    var s = exNew();
    studyArm(s);
    s.way = 'guided';
    s.mode = 'guided';
    s.phase = 'plan';
    s.busy = true;
    s.view = 'ex';
    s.note = '';
    S.ex = s;
    S.exOn = true;
    S.gOn = false;
    S.gqOn = false;
    exRender();
    renderTop();
    var inp = exInput();
    inp.remaining = 7;
    exPlanner(inp).then(function (r) {
      if (S.ex !== s || s.phase === 'timeup') return;
      s.busy = false;
      s.solver = r.solver;
      s.solverInfo = r.info;
      s.plan = (r.items || []).map(function (it, i, a) { it.why = xWhy(it, i, a, inp); return it; });
      if (!s.plan.length) { s.note = 'No exercise fits these topics.'; exRender(); return; }
      s.phase = 'plan';
      studyMarkStart(s);
      studyLog('path_replanned', { ids: s.plan.map(function (it) { return it.id; }), solver: s.solver });
      exRender();
    });
  }
  function studyStartB() {
    var s = exNew();
    studyArm(s);
    s.way = 'open';
    s.mode = 'free';
    s.phase = 'run';
    s.view = 'graph';
    S.ex = s;
    S.gqOn = true;
    S.gOn = false;
    S.exOn = true;
    studyMarkStart(s);
    exRender();
    renderTop();
    announce('Pick a topic, then an exercise. You have 7 minutes.');
  }
  function studyStartDemo() {
    var e = xById('b1'), s = exNew();
    s.topics.basic = true;
    s.mode = 'free';
    s.way = 'demo';
    s.demo = true;
    s.phase = 'run';
    s.view = 'ex';
    s.time = 7;
    s.plan = [{ id: e.id, min: e.min, p: 0, rem: 0, why: '' }];
    s.rat0 = JSON.parse(JSON.stringify(C.ratings || {}));
    s.demo0 = Date.now();
    S.ex = s;
    S.exOn = true;
    S.gOn = false;
    S.gqOn = false;
    exRender();
    renderTop();
    var i = $('#ex-in'); if (i) i.focus();
  }
  function exShowOpen() {
    var s = S.ex; if (!s) return;
    s.way = 'open'; s.mode = 'free'; s.phase = 'run'; s.view = 'graph';
    S.gqOn = true; S.gOn = false; S.exOn = true;
    if (S.focus) setFocus(false);
    var gb = $('#b-graph'); if (gb) { gb.setAttribute('aria-pressed', 'false'); gb.classList.remove('on'); }
    exTimerResume();
    exRender();
    renderTop();
    announce('Open view. Pick a topic on the graph, then a question. You have ' + s.time + ' minutes.');
  }
  function exStartOpen() {
    var s = S.ex, picked = s && Object.keys(s.topics).filter(function (k) { return s.topics[k]; }).length;
    if (!picked) { s.note = 'Pick at least one topic.'; exRender(); return; }
    s.rat0 = JSON.parse(JSON.stringify(C.ratings || {}));
    s.hist = []; s.used = 0; s.sec = 0; s.cs = 0; s.t0 = null;
    exShowOpen();
  }
  function exOpenGuided() {
    if (!S.ex || S.ex.ctx !== S.ctx || S.ex.phase === 'choose' || (S.ex.phase === 'setup' && !Object.keys(S.ex.topics).length)) S.ex = exNew();
    if (S.focus) setFocus(false);
    S.gOn = false;
    var gb0 = $('#b-graph'); if (gb0) { gb0.setAttribute('aria-pressed', 'false'); gb0.classList.remove('on'); }
    renderViewer();
    if (S.ctx === 'calc' && !exTopicsAvail().length && !C.files.length) {   /* demo: no material yet, so bring in the sample lectures at once */
      defsFor('calc').forEach(function (d) { addFile(d); }); toast('Sample lectures added for the demo.'); S.ex = exNew(); S.exOn = true; exRender(); setTimeout(function () { exWaitTopics(0); }, 300); return;
    }
    S.exOn = true; exTimerResume(); exRender(); var b = $('#exview .exh h2'); if (b) b.focus();
    announce('Guided route. The planner builds your path.');
  }
  function exOpen() {
    if (STUDY_ON || STUDY === 'free') return;
    if (STUDY === 'optimized') { exOpenGuided(); return; }
    if (S.ex && S.ex.way === 'open' && S.ex.phase === 'run' && S.ex.ctx === S.ctx) { exShowOpen(); return; }
    if (S.ex && S.ex.phase === 'plan' && S.ex.way !== 'open' && S.ex.ctx === S.ctx && S.ex.plan && S.ex.plan.length) { S.exOn = true; S.gOn = false; exStart(); renderTop(); return; }
    if (S.ex && S.ex.phase === 'run' && S.ex.way !== 'open' && S.ex.ctx === S.ctx) { exOpenGuided(); return; }
    if (!S.ex || S.ex.ctx !== S.ctx) S.ex = exNew();
    if (!S.ex.way) S.ex.way = 'guided';
    S.ex.phase = 'setup';
    if (S.focus) setFocus(false);
    S.gOn = false;
    var gb1 = $('#b-graph'); if (gb1) { gb1.setAttribute('aria-pressed', 'false'); gb1.classList.remove('on'); }
    renderViewer();
    S.exOn = true; exRender(); var h = $('#exview .exh h2'); if (h) h.focus();
    announce('Set the time and topics, then choose a guided route or the open view.');
  }
  /* Free choice from the graph: one question the student picked. The planner does not choose the next one. */
  function exStartFree(id) {
    var e = xById(id);
    if (!e) return;
    if (S.ex && S.ex.study && (S.ex.phase === 'timeup' || (S.ex.round0 && studyElapsed() >= S.ex.time * 60))) { studyTimeUp(); return; }
    if (S.focus) setFocus(false);
    S.gOn = false;
    var gb = $('#b-graph'); if (gb) { gb.setAttribute('aria-pressed', 'false'); gb.classList.remove('on'); }
    var keep = S.ex && S.ex.way === 'open';
    var s = keep ? S.ex : exNew();
    if (!keep) { s.topics[e.topic] = true; s.time = 2; s.rat0 = JSON.parse(JSON.stringify(C.ratings || {})); }
    s.mode = 'free';
    s.phase = 'run';
    s.plan = [{ id: e.id, min: keep ? e.min : 2, p: 0, rem: 0, why: 'You chose this question.' }];
    s.view = 'ex';
    s.cur = 0; s.tries = 0; s.hint = false; s.sol = false; s.input = ''; s.fb = ''; s.res = null;
    S.ex = s;
    S.exOn = true;
    renderViewer();
    if (keep) { if (!s.study) exTimerResume(); } else exTimerStart();
    exRender();
    renderTop();
    var i = $('#ex-in'); if (i) i.focus();
    announce('Question open. You chose this one.');
    testLog('exercise', withType({ id: e.id, topic: e.topic, question: e.q, action: 'opened', where: 'graph' }, e.id));
    studyOpened(e);
  }
  function exBackToGraph() {
    if (S.ex && S.ex.demo) return;
    var open = S.ex && S.ex.way === 'open';
    if (open) {
      S.ex.res = null; S.ex.view = 'graph'; S.ex.phase = 'run'; S.gqOn = true; S.exOn = true; S.gOn = false;
      exTimerResume(); exRender(); renderTop();
      announce('Pick another question. The time you set is still running.');
      return;
    }
    exTimerPause();
    S.exOn = false; S.ex = null; S.gOn = true; S.gqOn = true;
    exRender();
    var b = $('#b-graph'); if (b) { b.setAttribute('aria-pressed', 'true'); b.classList.add('on'); }
    renderViewer(); renderTop();
    announce('Graph question is on. Pick another question.');
  }
  function exExit() { if (STUDY_ON || (S.ex && S.ex.study)) return; exTimerPause(); S.exOn = false; exRender(); renderTop(); }
  function exBuild() {
    var s = S.ex, inp = exInput();
    if (s.busy) return;
    if (!inp.topics.length) { s.note = 'Pick at least one topic.'; exRender(); return; }
    s.rat0 = JSON.parse(JSON.stringify(C.ratings)); inp.rat = s.rat0; s.busy = true; s.note = ''; exRender();
    exPlanner(inp).then(function (r) {
      s.busy = false;
      if (!r.items.length) { s.note = 'No exercise fits these settings. Try more time, another source or more topics.'; exRender(); return; }
      s.solver = r.solver; s.solverInfo = r.info;
      s.plan = r.items.map(function (it, i, a) { it.why = xWhy(it, i, a, inp); return it; });
      var tot = s.plan.reduce(function (a, b) { return a + b.min; }, 0), pool = courseBank().filter(function (e) { return inp.topics.indexOf(e.topic) >= 0 && (s.source === 'both' || e.src === s.source); }), poolMin = pool.reduce(function (a, b) { return a + b.min; }, 0);
      s.limitNote = s.time - tot < 4 ? '' : poolMin < s.time ? 'Only ' + pool.length + ' exercises (' + poolMin + ' min) exist for these topics and this source, so the path cannot fill the time. Add topics or allow AI-generated exercises.' : 'The rest of the time is free: the planner left out exercises that nearly repeat ones already on the path, or that would teach you little right now.';
      exStart();
    });
  }
  function exStart() {
    var s = S.ex, keep = !!(s.study && s.round0);
    s.phase = 'run';
    if (!keep) { s.cur = 0; s.hist = []; s.used = 0; s.sec = 0; s.speed = 1; }
    s.view = 'ex'; s.changes = null; s.half = false;
    if (!s.study && !s.demo) exTimerStart();
    s.tries = 0; s.hint = false; s.sol = false; s.input = ''; s.fb = ''; s.res = null;
    exRender();
    var e0 = exCur(); if (e0) { testLog('exercise', withType({ id: e0.id, topic: e0.topic, question: e0.q, action: 'opened', where: 'path' }, e0.id)); studyOpened(e0); }
    var i = $('#ex-in'); if (i) i.focus();
  }
  function exCur() { var s = S.ex; return s.plan[s.cur] ? xById(s.plan[s.cur].id) : null; }
  function exSubmit() {
    var s = S.ex, e = exCur(), inp = $('#ex-in'); if (!e || s.res) return;
    s.input = inp.value;
    if (!inp.value.trim()) { s.fb = 'Write your answer first.'; exRender(true); return; }
    if (e.kind === 'text') {
      var got = inp.value.replace(/\s+/g, ' ').trim().toLowerCase().replace(/^[a-d]\)\s*/, '');
      var hit = (e.answers || []).some(function (a) { return String(a).replace(/\s+/g, ' ').trim().toLowerCase().replace(/^[a-d]\)\s*/, '') === got; });
      if (hit) { if (s.study) studyLog('answer_checked', withType({ id: e.id, topic: e.topic, correct: true }, e.id)); exFinish(s.sol ? 'solution' : s.hint ? 'hint' : s.tries ? 'retry' : 'clean'); return; }
    } else {
      var f = parseFn(inp.value);
      if (!f) { s.fb = 'I could not read that. Use x, numbers, + − × ÷, ^ and brackets.'; exRender(true); return; }
      if (same(f, e.fn)) { if (s.study) studyLog('answer_checked', withType({ id: e.id, topic: e.topic, correct: true }, e.id)); exFinish(s.sol ? 'solution' : s.hint ? 'hint' : s.tries ? 'retry' : 'clean'); return; }
    }
    s.tries++; if (s.study) studyLog('answer_checked', withType({ id: e.id, topic: e.topic, correct: false }, e.id)); testLog('exercise', withType({ id: e.id, topic: e.topic, question: e.q, action: 'checked', correct: false, where: s.mode === 'free' ? 'graph' : 'path' }, e.id)); s.fb = s.tries === 1 ? 'Not quite yet. Try again, or ask for a hint.' : 'Still not right. A hint can help, or you can look at the solution.'; exRender(true);
  }
  var RES = { clean: [0.9, 1, 'Perfect. No help needed.'], retry: [0.8, 1, 'Got it on another try.'], hint: [0.7, 0.5, 'Solved with a hint.'], solution: [0.4, 0, 'Solution seen.'], skip: [0.1, 0, 'Skipped.'] };
  function exFinish(kind) {
    var s = S.ex, e = exCur(), r = RES[kind], tp = e.topic;
    if (s.study) studyLog('exercise_finished', withType({ id: e.id, topic: e.topic, result: studyResultName(kind) }, e.id));
    testLog('exercise', withType({ id: e.id, topic: e.topic, question: e.q, action: 'finished', result: kind, where: s.mode === 'free' ? 'graph' : 'path' }, e.id));
    if (!s.study && !s.demo) exTimerPause();
    var sec = Math.min(s.cs, 1800); s.cs = 0; s.sec = (s.sec || 0) + sec; s.used = studyRoundClock() ? studyElapsed() / 60 : s.sec / 60;
    s.hist.push({ id: e.id, r: r[0], kind: kind, min: (s.mode === 'free' && !s.study && !s.demo) ? 2 : e.min, sec: Math.round(sec), at: s.study && s.round0 ? Math.round(studyElapsed() * 1000) : undefined });
    /* pace = real time over estimated time, from the exercises the student actually worked on (a skip or a shown solution says nothing about speed) */
    var est = 0, act = 0, nw = 0; s.hist.forEach(function (h) { if (h.kind === 'clean' || h.kind === 'retry' || h.kind === 'hint') { est += xById(h.id).min; act += h.sec / 60; nw++; } });
    s.speed = nw >= 2 && est > 0 ? cl(act / est, 0.4, 2) : 1;
    if (s.mode === 'free') {
      if (!S.gqDone) S.gqDone = {};
      S.gqDone[e.id] = kind;
      s.res = { kind: kind, text: r[2], dev: '', adjusted: false, more: false, pending: false, free: true };
      s.fb = '';
      exRender();
      return;
    }
    var inp = exInput(), oldNext = s.plan[s.cur + 1] ? s.plan[s.cur + 1].id : null, kept = s.plan.slice(0, s.cur + 1);
    var cheer = '', run = 0; for (var hi = s.hist.length - 1; hi >= 0 && (s.hist[hi].kind === 'clean' || s.hist[hi].kind === 'retry'); hi--) run++;
    if (!s.half && (studyRoundClock() ? studyElapsed() : s.sec) >= s.time * 30) { s.half = true; cheer = 'Halfway there.'; }
    s.res = { kind: kind, text: r[2], cheer: cheer, dev: '', adjusted: false, more: false, pending: true }; s.fb = '';
    exRender();
    exPlanner(inp).then(function (rest) {
      if (S.ex !== s || !s.res) return;
      rest.items.forEach(function (it, i, a) { it.why = xWhy(it, i, a, inp); });
      var newNext = rest.items[0] ? rest.items[0].id : null, note;
      if (!newNext) note = 'No exercise fits in the time left.';
      else if (oldNext && newNext !== oldNext) note = 'The plan changed. Next is now ' + exTitle(xById(newNext)) + ' instead of ' + exTitle(xById(oldNext)) + why(kind, e, xById(newNext));
      else note = 'The plan was checked again. The next exercise stays.';
      var oldRest = s.plan.slice(s.cur + 1).map(function (x) { return x.id; }), newRest = rest.items.map(function (x) { return x.id; });
      var added = newRest.filter(function (x) { return oldRest.indexOf(x) < 0; }), removed = oldRest.filter(function (x) { return newRest.indexOf(x) < 0; });
      var reordered = oldRest.filter(function (x) { return newRest.indexOf(x) >= 0; }).join() !== newRest.filter(function (x) { return oldRest.indexOf(x) >= 0; }).join();
      s.changes = { after: e.id, kind: kind, added: added, removed: removed, reordered: reordered };
      if (s.phase === 'timeup') return;
      s.plan = kept.concat(rest.items); s.solver = rest.solver; s.solverInfo = rest.info;
      if (s.study) studyLog('path_replanned', { ids: rest.items.map(function (x) { return x.id; }), solver: rest.solver });
      s.res.dev = note; s.res.adjusted = !!(added.length || removed.length || reordered); s.res.more = !!newNext; s.res.pending = false; exRender();
    });
  }
  function why(kind, cur, nx) {
    if ((kind === 'solution' || kind === 'skip') && xSim(cur, nx) > 0.4) return ', because it is related to the one you just missed.';
    return ', because your estimated level changed after this result.';
  }
  function exTitle(e) { return e ? topicLabel(e.topic) + ' (' + fd(e.min) + ')' : ''; }
  function exNext() {
    var s = S.ex; if (!s.res) return;
    if (!s.res.more) { if (s.study) return; s.phase = 'done'; exRender(); return; }
    s.cur++; s.tries = 0; s.hint = false; s.sol = false; s.input = ''; s.fb = ''; s.res = null;
    if (!s.study && !s.demo) exTimerStart();
    exRender(); var e1 = exCur(); if (e1) { testLog('exercise', withType({ id: e1.id, topic: e1.topic, question: e1.q, action: 'opened', where: 'path' }, e1.id)); studyOpened(e1); } var i = $('#ex-in'); if (i) i.focus();
  }

  /* ---------------- rendering ---------------- */
  function seg(attr, items, on) {
    return '<div class="seg" role="group">' + items.map(function (it) { return '<button type="button" class="' + (String(it[0]) === String(on) ? 'on' : '') + '" data-ex="' + attr + '" data-v="' + it[0] + '" aria-pressed="' + (String(it[0]) === String(on)) + '">' + esc(it[1]) + '</button>'; }).join('') + '</div>';
  }
  function exHead(sub) {
    if (S.ex && (STUDY_ON || S.ex.study)) return '<div class="exh"><div><h2 tabindex="-1">Practice</h2></div></div>';
    if (S.ex && S.ex.mode === 'free') return '<div class="exh"><div><h2 tabindex="-1">Exercise mode</h2>' + (sub ? '<p class="soft small">' + esc(sub) + '</p>' : '') + '</div><span class="spacer"></span><button class="btn small" data-ex="cancel">Cancel</button><button class="btn small" data-ex="exit">Back to chat</button></div>';
    var ph = S.ex && S.ex.phase, inPath = ph === 'run' && S.ex.view === 'path', b = '';
    if (ph === 'run') {
      b += (inPath ? '<button class="btn small" data-ex="pathback">Back to exercise</button>' : '<button class="btn small" data-ex="path">Full path</button>') + '<button class="btn small dark" data-ex="finish">Finish session</button>' +
        '<span class="exmenuwrap"><button class="btn small icon" data-ex="menu" aria-haspopup="true" aria-label="More options" title="More options">⋯</button><div class="exmenu" id="exmenu" hidden><button type="button" data-ex="cancel">Discard this session</button><button type="button" data-ex="exit">Back to chat, keep my place</button></div></span>';
    } else b += (ph === 'plan' ? '<button class="btn small" data-ex="cancel">Cancel</button>' : '') + '<button class="btn small" data-ex="exit">Back to chat</button>';
    return '<div class="exh"><div><h2 tabindex="-1">Exercise mode</h2>' + (sub ? '<p class="soft small">' + esc(sub) + '</p>' : '') + '</div><span class="spacer"></span>' + b + '</div>';
  }
  /* A short look at what the stop is about, without giving the answer away. */
  function teaser(e) {
    var m = /f\(x\) = (.+?)(?: at x = | have |\?|\.$)/.exec(e.q);
    return m ? m[1] : e.q.replace(/\?$/, '').slice(0, 34) + '…';
  }
  function exResetToSetup() { var s = S.ex, way = s.way; S.ex = exNew(); S.ex.time = s.time; S.ex.source = s.source; S.ex.topics = s.topics; S.ex.way = way || 'guided'; exRender(); }
  function exWaitTopics(n) { /* sample lectures are read for about a second; show the setup again once their topics are there */
    if (C.topics.length || n > 20) { S.ex = exNew(); exRender(); return; }
    setTimeout(function () { exWaitTopics((n || 0) + 1); }, 400);
  }
  function exSetup() {
    var s = S.ex, av = exTopicsAvail(), ctxName = (S.ctxs.filter(function (c) { return c.key === S.ctx; })[0] || {}).name;
    if (!av.length) {
      var reading = C.loading > 0 || C.files.some(function (f) { return f.status === 'uploading'; });
      if (S.ctx !== 'calc') return exHead(ctxName) + '<div class="exbody"><div class="excard narrow center"><div class="extrophy" aria-hidden="true">xⁿ</div><h3 class="exbig">Exercise mode is in Calculus I for now</h3><p class="soft">This demo has exercises for Calculus I only.</p><div class="row" style="margin-top:16px;justify-content:center"><button class="btn dark exbigbtn" data-ex="calc">Go to Calculus I to test</button></div></div></div>';
      return exHead(ctxName) + '<div class="exbody"><div class="excard narrow center"><div class="extrophy" aria-hidden="true">xⁿ</div><h3 class="exbig">' + (reading ? 'Reading the sample lectures…' : 'Let\u2019s get your material in') + '</h3><p class="soft">The exercises in this prototype are about derivatives. Use the sample lectures to try Exercise mode, or add your own PDF.</p><div class="row" style="gap:8px;margin-top:16px;justify-content:center;flex-wrap:wrap">' +
        (reading ? '' : '<button class="btn dark exbigbtn" data-ex="samples">Use sample lectures</button><button class="btn" style="height:44px" data-ex="material">Add my own PDF</button>') + '</div></div></div>';
    }
    var picked = av.filter(function (t) { return s.topics[t.id]; }).length;
    var unrated = av.some(function (t) { return C.ratings[t.id] == null; });   /* the planner needs the self-ratings to personalise the path */
    var pills = av.map(function (t) {
      var r = C.ratings[t.id];
      return '<button type="button" class="expill' + (s.topics[t.id] ? ' on' : '') + '" data-ex="topic" data-v="' + t.id + '" aria-pressed="' + !!s.topics[t.id] + '">' + esc(topicLabel(t.id)) + '<span class="expr" title="Your self-rating for this topic">' + (r == null ? 'not rated' : fmt(r) + '/10') + '</span></button>';
    }).join('');
    var openWay = s.way === 'open';
    var wayPick = STUDY ? '' : '<div class="exsec"><span class="exlab">How exercises are chosen</span>' + seg('way', [['guided', 'Guided route'], ['open', 'Open view']], s.way || 'guided') + '<p class="exhelp">' + (openWay ? 'You pick any exercise from the topic graph, in any order.' : 'The planner builds a path and updates it after each answer.') + '</p></div>';
    return exHead(ctxName) + '<div class="exbody setup"><div class="excard setup">' +
      '<h3 class="exbig">Plan your practice</h3>' +
      '<div class="exsetupgrid">' +
      '<div class="exsetupcol">' + wayPick +
      '<div class="exsec"><span class="exlab">Time</span>' + seg('time', [[5, '5 min'], [7, '7 min'], [10, '10 min']], s.time) + '</div>' +
      '<div class="exsec"><span class="exlab">Exercises from</span>' + seg('src', [['both', 'Mine and AI'], ['up', 'Mine only'], ['ai', 'AI only']], s.source) + '</div>' +
      (s.note ? '<p class="exwarn" role="alert">' + esc(s.note) + '</p>' : '') +
      '<button class="btn dark exbigbtn" data-ex="' + (openWay ? 'start-open' : 'build') + '"' + (s.busy || !picked ? ' disabled' : '') + '>' + (s.busy ? 'Starting…' : 'Start') + '</button></div>' +
      '<div class="exsetupcol"><div class="exsec"><span class="exlab">Choose your topics</span><div class="expills">' + pills + '</div><p class="exhelp' + (picked ? ' ok' : '') + '">' + (picked ? picked + (picked === 1 ? ' topic' : ' topics') + ' chosen' : 'Tap one or more topics to practice') + '</p>' +
      (unrated ? '<div class="exrate"><span><b>Rate your topics</b> so the path fits you.</span><button class="btn small" data-act="assess">Rate my knowledge</button></div>' : '<p class="exrelink"><button class="link" data-act="assess">Update my ratings</button></p>') +
      '</div></div></div></div></div>';
  }
  /* The path: a winding road of stops. Each stop is one exercise, drawn as its topic symbol. The student sees the topic and
     the minutes, nothing else. Order is the order of the road, from top to bottom. */
  function roadHtmlGrid(items, budget) {   /* first version: every stop alike, in a regular zigzag */
    /* The road is read from the bottom up: Start at the bottom, then the stops in order, the end of the path at the top. */
    var n = items.length, DX = [0, -56, 0, 56], W = 560, cx = W / 2, GAP = 108, H = (n + 2) * GAP + 24;
    function Y(k) { return H - 56 - k * GAP; }   /* k = 0 is Start, 1..n the stops, n + 1 the end */
    var pts = [{ x: cx, y: Y(0) }]; items.forEach(function (it, i) { pts.push({ x: cx + DX[i % 4], y: Y(i + 1) }); }); pts.push({ x: cx, y: Y(n + 1) });
    var d = 'M' + pts[0].x + ' ' + pts[0].y;
    for (var i = 1; i < pts.length; i++) d += ' C' + pts[i - 1].x + ' ' + (pts[i - 1].y - 52) + ' ' + pts[i].x + ' ' + (pts[i].y + 52) + ' ' + pts[i].x + ' ' + pts[i].y;
    var tot = items.reduce(function (a, b) { return a + b.min; }, 0);
    var h = '<div class="exroad" style="height:' + H + 'px;width:' + W + 'px"><svg viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true"><path d="' + d + '"/></svg>';
    h += '<span class="stop start" style="left:' + pts[0].x + 'px;top:' + pts[0].y + 'px" aria-hidden="true">Start</span>';
    items.forEach(function (it, k) {
      var e = xById(it.id), p = pts[k + 1], right = p.x <= cx;
      h += '<span class="stop' + (k === 0 ? ' next' : '') + '" style="left:' + p.x + 'px;top:' + p.y + 'px" aria-hidden="true">' + topicMark(e.topic) + '</span>' +
        '<span class="stoplab ' + (right ? 'r' : 'l') + '" style="left:' + (right ? p.x + 46 : p.x - 46 - 170) + 'px;top:' + (p.y - 26) + 'px" aria-hidden="true"><b>' + topicLabel(e.topic) + '</b><span class="tz">' + esc(teaser(e)) + '</span>' + fd(e.min) + '</span>';
    });
    var f = pts[n + 1], more = budget - tot >= 5;   /* time is left: the path is not over, more stops appear as the student progresses */
    h += '<span class="stop finish' + (more ? ' more' : '') + '" style="left:' + f.x + 'px;top:' + f.y + 'px" aria-hidden="true">' + (more ? '…' : '⚑') + '</span><span class="stoplab r" style="left:' + (f.x + 46) + 'px;top:' + (f.y - 20) + 'px" aria-hidden="true"><b>' + (more ? 'More ahead' : 'Finish') + '</b>' + (more ? 'new stops appear as you go' : 'about ' + tot + ' min') + '</span></div>';
    h += '<ol class="sr">' + items.map(function (it, k) { var e = xById(it.id); return '<li>Stop ' + (k + 1) + ': ' + topicLabel(e.topic) + ', ' + fd(e.min) + '</li>'; }).join('') + '</ol>';
    return h;
  }
  /* Second version (testing): stops of the same topic are grouped under one topic marker, so the topic name and symbol are not repeated,
     and the road wanders instead of zigzagging. Set ROAD_STYLE to 'grid' to go back to the first version. */
  var ROAD_STYLE = 'groups';
  function roadHtml(items, budget, ctx) { return ROAD_STYLE === 'groups' ? roadHtmlGroups(items, budget, ctx) : roadHtmlGrid(items, budget); }
  function fd(min) { var sec = Math.max(5, Math.round(min * 12) * 5); return sec < 90 ? sec + ' sec' : Math.round(sec / 60) + ' min'; }
  function fm(min) { return Math.max(1, Math.round(min)); }
  function roadHtmlGroups(items, budget, ctx) {
    /* ctx (only in the full-path view): { done: how many stops are finished, cur: index of the stop being worked on or -1, hist, fresh: ids added by the last re-plan } */
    var W = 640, cx = W / 2, seq = [{ kind: 'start' }], seg = null, prev = null;
    items.forEach(function (it, k) {
      var e = xById(it.id);
      if (prev !== e.topic) { seg = { kind: 'topic', topic: e.topic, count: 0, min: 0 }; seq.push(seg); }
      seg.count++; seg.min += it.min; seq.push({ kind: 'ex', it: it, e: e, k: k }); prev = e.topic;
    });
    seq.push({ kind: 'end' });
    var gaps = seq.map(function (q, i) { return i === 0 ? 0 : q.kind === 'topic' ? 104 : q.kind === 'end' ? 100 : 84; }), cum = 0, ys = [];
    gaps.forEach(function (g) { cum += g; ys.push(cum); });
    var H = cum + 120, pts = seq.map(function (q, i) {
      var x = i === 0 || q.kind === 'end' ? cx : cx + Math.max(-112, Math.min(112, 80 * Math.sin(i * 1.25 + 0.4) + 28 * Math.cos(i * 2.3)));
      return { x: Math.round(x), y: Math.round(H - 56 - ys[i]) };
    });
    var d = 'M' + pts[0].x + ' ' + pts[0].y;
    for (var i = 1; i < pts.length; i++) { var half = gaps[i] / 2; d += ' C' + pts[i - 1].x + ' ' + (pts[i - 1].y - half) + ' ' + pts[i].x + ' ' + (pts[i].y + half) + ' ' + pts[i].x + ' ' + pts[i].y; }
    var tot = items.reduce(function (a, b) { return a + b.min; }, 0), more = budget - tot >= 5;
    var h = '<div class="exroad" style="height:' + H + 'px;width:' + W + 'px"><svg viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true"><path d="' + d + '"/></svg>';
    function lab(p, r, html, top) { var right = p.x <= cx; return '<span class="stoplab ' + (right ? 'r' : 'l') + '" style="left:' + (right ? p.x + r + 14 : p.x - r - 14 - 170) + 'px;top:' + (p.y - top) + 'px" aria-hidden="true">' + html + '</span>'; }
    var nextIdx = ctx ? (ctx.cur >= 0 ? ctx.cur : ctx.done) : 0;
    seq.forEach(function (q, i) {
      var p = pts[i];
      if (q.kind === 'start') h += '<span class="stop start' + (ctx && ctx.done ? ' done' : '') + '" style="left:' + p.x + 'px;top:' + p.y + 'px" aria-hidden="true">Start</span>';
      else if (q.kind === 'topic') h += '<span class="stop topic" style="left:' + p.x + 'px;top:' + p.y + 'px" aria-hidden="true">' + topicMark(q.topic) + '</span>' + lab(p, 30, '<b>' + topicLabel(q.topic) + '</b>' + q.count + (q.count === 1 ? ' stop' : ' stops') + ' · ' + fm(q.min) + ' min', 22);
      else if (q.kind === 'ex') {
        var isDone = ctx && q.k < ctx.done, isCur = ctx && q.k === ctx.cur, isNew = ctx && ctx.fresh && ctx.fresh.indexOf(q.it.id) >= 0, hs = ctx && ctx.hist ? ctx.hist[q.k] : null;
        h += '<span class="stop sm' + (isDone ? ' done' : '') + (isCur ? ' cur' : '') + (q.k === nextIdx ? ' next' : '') + '" style="left:' + p.x + 'px;top:' + p.y + 'px" aria-hidden="true">' + (isDone ? '✓' : q.k + 1) + '</span>' +
          lab(p, 23, '<span class="tz">' + esc(teaser(q.e)) + '</span>' + (isDone && hs ? 'took ' + fmtClock(hs.sec) : fd(q.it.min)) + (isNew ? '<span class="newtag">new</span>' : ''), 20);
      }
      else h += '<span class="stop finish' + (more ? ' more' : '') + '" style="left:' + p.x + 'px;top:' + p.y + 'px" aria-hidden="true">' + (more ? '…' : '⚑') + '</span>' + lab(p, 32, '<b>' + (more ? 'More ahead' : 'Finish') + '</b>' + (more ? 'new stops appear as you go' : 'about ' + fm(tot) + ' min'), 20);
    });
    h += '</div><ol class="sr">' + items.map(function (it, k) { var e = xById(it.id); return '<li>Stop ' + (k + 1) + ': ' + topicLabel(e.topic) + ', ' + fd(it.min) + (ctx && k < ctx.done ? ', done' : '') + '</li>'; }).join('') + '</ol>';
    return h;
  }
  function devPlan(items) { /* for the team only (?dev): what the planner believes about each stop */
    if (STUDY_ON || !DEV) return '';
    return '<details class="exdevbox" open><summary>For the team</summary>' + solverNote() + (S.ex.limitNote ? '<p class="fine">' + esc(S.ex.limitNote) + '</p>' : '') + '<ol>' + items.map(function (it) { var e = xById(it.id); return '<li>' + e.id + ' · difficulty ' + e.d + ' · ' + (e.src === 'up' ? 'uploaded' : 'AI') + ' · estimated solve chance ' + Math.round(it.p * 100) + '% (' + xFeel(it.p) + ') · ' + esc(it.why || '') + '</li>'; }).join('') + '</ol></details>';
  }
  function exPlanView() {
    var s = S.ex;
    if (s.study && (s.busy || !s.plan.length)) return exHead('') + '<div class="exbody"><div class="excard narrow center"><h3 class="exbig">' + (s.busy ? 'Building your path…' : esc(s.note || 'No exercise fits these topics.')) + '</h3></div></div>';
    var tot = s.plan.reduce(function (a, b) { return a + b.min; }, 0);
    var clock = s.study ? '<p class="exclock soft small" id="exclock">' + exClockText() + '</p>' : '';
    var start = s.study ? '<div class="exfoot"><button class="btn dark exbigbtn" data-ex="start">Start</button></div>' : '';
    return exHead(s.plan.length + ' stops · about ' + fm(tot) + ' min') + '<div class="exbody road"><div class="exroadwrap">' + clock + roadHtml(s.plan, s.time) + devPlan(s.plan) + '</div></div>' + start;
  }
  /* The whole path during a session: what is done, where the student is, what is next, and what the last re-plan changed. */
  function changesHtml(s) {
    var c = s.changes; if (!c) return '';
    var line = function (id) { var e = xById(id); return '<li>' + esc(topicLabel(e.topic)) + ' · ' + esc(teaser(e)) + '</li>'; };
    var any = c.added.length || c.removed.length || c.reordered;
    return '<div class="exchg"><b>Since your last exercise</b><p class="small soft">Your result updates your level, and the stops still ahead are planned again.</p>' +
      (any ? (c.added.length ? '<div class="small"><span class="chgk add">Added</span><ul>' + c.added.map(line).join('') + '</ul></div>' : '') +
        (c.removed.length ? '<div class="small"><span class="chgk rem">Removed</span><ul>' + c.removed.map(line).join('') + '</ul></div>' : '') +
        (c.reordered ? '<p class="small"><span class="chgk mov">Order</span>The stops that stayed are in a new order.</p>' : '') : '<p class="small">Nothing changed. The stops ahead stay as they were.</p>') + '</div>';
  }
  function exPathView() {
    var s = S.ex, done = s.cur + (s.res ? 1 : 0), left = Math.max(0, Math.round(s.time - s.used));
    var fresh = s.changes ? s.changes.added : [];
    return exHead(fmtClock(s.sec || 0) + ' of ' + s.time + ' min used') + '<div class="exbody road"><div class="exroadwrap"><div class="exsplit"><span><b>' + done + '</b> done</span><span><b>' + Math.max(0, s.plan.length - done) + '</b> ahead, may change after each exercise</span></div>' + changesHtml(s) +
      roadHtml(s.plan, s.time, { done: done, cur: s.res ? -1 : s.cur, hist: s.hist, fresh: fresh }) + '</div></div>' +
      '<div class="exfoot"><button class="btn dark exbigbtn" data-ex="pathback">Back to exercise</button></div>';
  }
  function exSeeChanges(s) { return s.res && s.res.adjusted ? '<button class="link exseechg" data-ex="path">See details</button>' : ''; }
  /* Progress is shown against what does not move (the time goal) and what the student collects (stars), never as "stop k of N", because N can change. */
  function trailHtml(s, r) {
    var n = s.plan.length, doneCount = s.cur + (r ? 1 : 0), nodes = [], ahead = s.plan.slice(doneCount, doneCount + (r ? 3 : 4));
    var from = Math.max(0, doneCount - 3);
    if (from > 0) nodes.push('<span class="tkmore">+' + from + '</span>');
    for (var i = from; i < doneCount; i++) nodes.push('<span class="tk done" aria-label="Done">' + starSvg(starKind(s.hist[i] ? s.hist[i].kind : 'skip')) + '</span>');
    ahead.forEach(function (it, k) { var e = xById(it.id), isNow = !r && k === 0; nodes.push('<span class="tk' + (isNow ? ' now' : '') + '" title="' + esc(topicLabel(e.topic)) + '" aria-label="' + (isNow ? 'Now: ' : 'Next: ') + esc(topicLabel(e.topic)) + '">' + topicMark(e.topic) + '</span>'); });
    if (n > doneCount + ahead.length) nodes.push('<span class="tkmore">…</span>');
    return '<div class="extrail" aria-label="Your path">' + nodes.join('<i class="tkl"></i>') + '</div>';
  }
  function progressHtml(s, r) {
    var full = !!(s.study || s.demo || s.way === 'open');
    if (s.mode === 'free' && !full) return '<p class="exclock soft small" id="exclock">' + exClockText() + '</p>';
    var total = s.time * 60, used = shownElapsed(), done = s.hist.length, acc = 0;
    var stars = s.hist.map(function (h, i) { return starSvg(starKind(h.kind), r && i === done - 1 ? 'pop' : ''); }).join('');
    var marks = s.hist.map(function (h) {
      var left = s.study && h.at != null ? h.at / 1000 / total * 100 : (acc += h.sec, acc / total * 100);
      return '<i class="exmark" style="left:' + Math.min(100, left) + '%"></i>';
    }).join('');
    var trail = (s.mode === 'free' || s.way === 'open' || s.demo) ? '' : trailHtml(s, r);
    var up = s.study || s.demo ? '' : '<p class="extimeup" id="extimeup"' + (used < total ? ' hidden' : '') + '>Time is up. Finish this exercise, then end the session.</p>';
    var note = (!done && !r && s.way !== 'open' && s.mode !== 'free' && !s.demo) ? '<p class="exnote">Your path adapts after each exercise. It ends when your time is up.</p>' : '';
    return '<div class="exprog"><div class="exstars">' + (stars || '<span class="soft small">Your stars appear here</span>') + '<span class="exdone soft small">' + done + ' done</span>' + (exStreak(s) >= 2 ? '<span class="exstreak' + (r ? ' pop' : '') + '" aria-label="' + exStreak(s) + ' in a row">' + BOLT + exStreak(s) + ' in a row</span>' : '') + '</div>' +
      '<div class="extbar" role="progressbar" aria-valuemin="0" aria-valuemax="' + s.time + '" aria-valuenow="' + Math.round(used / 60) + '" aria-label="Time goal"><i class="extfill" id="extfill" style="width:' + Math.min(100, used / total * 100) + '%"></i>' + marks + '</div>' +
      '<p class="exclock soft small" id="exclock">' + exClockText() + '</p>' + up + '</div>' + trail + note;
  }
  function exRun() {
    var s = S.ex, e = exCur(), r = s.res;
    var keys = [['x', 'x'], ['x²', '^2'], ['xⁿ', '^'], ['(', '('], [')', ')'], ['×', '*'], ['÷', '/']].map(function (k) { return '<button type="button" class="mk" data-ex="key" data-v="' + k[1] + '" aria-label="Insert ' + esc(k[0]) + '">' + k[0] + '</button>'; }).join('');
    var alts = e.kind === 'text' && e.choices && e.choices.length ? '<ol class="exalts">' + e.choices.map(function (c, i) { return '<li><span>' + String.fromCharCode(65 + i) + '</span> ' + esc(c) + '</li>'; }).join('') + '</ol>' : '';
    var main = '<div class="excur"><div class="excurtop"><span class="exchip"><span class="pgl">' + topicMark(e.topic) + '</span>' + topicLabel(e.topic) + '</span><span class="soft small">' + fd(e.min) + '</span></div><p class="exq">' + esc(e.q) + '</p>' + alts;
    if (!r) {
      main += '<div class="exans">' + (e.kind === 'text' ? '' : '<div class="mkeys" role="group" aria-label="Math keys">' + keys + '</div>') + '<div class="row" style="gap:8px"><input class="inp" id="ex-in" autocomplete="off" placeholder="' + (e.kind === 'text' ? 'Copy an alternative' : 'Your answer') + '" aria-label="Your answer" value="' + esc(s.input) + '" style="height:44px"><button class="btn dark" style="height:44px;padding:0 22px" data-ex="submit">Check</button></div></div>';
      if (s.fb) main += '<p class="exfb" role="status">' + esc(s.fb) + '</p>';
      if (s.hint) main += '<div class="exhint"><b>Hint</b> ' + esc(e.hint || HINTS[e.topic] || '') + '</div>';
      if (s.sol) main += '<div class="exhint sol"><b>Solution</b> ' + esc(e.sol) + '</div>';
      main += '<div class="row exsub"><button class="btn small ghost" data-ex="hint"' + (s.hint ? ' disabled' : '') + '>Hint</button>' + (s.study || s.demo ? '' : '<button class="btn small ghost" data-ex="pause">' + (s.paused ? 'Resume' : 'Pause') + '</button>') + '<button class="btn small ghost" data-ex="sol"' + (s.sol ? ' disabled' : '') + '>Solution</button><button class="btn small ghost" data-ex="skip">Skip</button></div>';
      if (s.paused) main += '<p class="exhelp">Paused. The timer is stopped until you resume.</p>';
    } else {
      var ok = r.kind === 'clean' || r.kind === 'retry';
      main += '<div class="exbanner ' + (ok ? 'ok' : r.kind === 'hint' ? 'warn' : 'miss') + '" role="status"><div class="exbrow"><span class="exbicon">' + (ok || r.kind === 'hint' ? CHECK : CROSS) + '</span><div class="exbtext"><b>' + BTITLE[r.kind] + '</b>' + (BSUB[r.kind] ? '<span>' + BSUB[r.kind] + '</span>' : '') + '</div>' +
        '</div>' +
        (!ok ? '<span class="small exsolline">' + esc(e.sol) + '</span>' : '') + '</div>' +
        (r.cheer ? '<p class="excheer">✦ ' + esc(r.cheer) + '</p>' : '') +
        (!STUDY_ON && r.adjusted ? '<p class="exadj">✦ Your path was adjusted' + (s.changes && changeSummary(s.changes) ? ': ' + esc(changeSummary(s.changes)) : '') + '. ' + exSeeChanges(s) + '</p>' : '') + (!STUDY_ON && DEV && r.dev ? '<p class="fine exdev">' + esc(r.dev) + '</p>' : '') +
        (s.demo || (s.study && !r.free && !r.more) ? '' : '<div class="row" style="margin-top:14px"><button class="btn dark exbigbtn" data-ex="' + (r.free ? 'freepick' : 'next') + '"' + (r.pending ? ' disabled' : '') + '>' + (r.pending ? 'One moment…' : r.free ? 'Choose another' : r.more ? 'Next' : 'Finish session') + '</button></div>');
    }
    main += '</div>';
    return exHead(s.mode === 'free' ? 'You chose this question.' : '') + '<div class="exbody run"><div class="exrunwrap">' + progressHtml(s, r) + main + (DEV && !STUDY_ON ? '<p class="fine exdev">' + solverNote().replace(/<[^>]+>/g, '') + '</p>' : '') + '</div></div>';
  }
  function exDone() {
    var s = S.ex, solved = s.hist.filter(function (h) { return h.r >= 0.5; }).length, clean = s.hist.filter(function (h) { return h.kind === 'clean' || h.kind === 'retry'; }).length, tp = {};
    s.hist.forEach(function (h) { tp[xById(h.id).topic] = 1; });
    if (!s.prop) s.prop = exPropose(s);
    var rows = Object.keys(s.prop).map(function (k) {
      var p = s.prop[k], moved = p.to !== p.from, st;
      if (p.ans === 'yes') st = '<p class="exrsum ok">Updated to ' + fmt(p.to) + ' of 10.</p>';
      else if (p.ans === 'no') st = '<p class="exrsum">Kept at ' + fmt(p.from) + ' of 10.</p>';
      else if (!moved) st = '<p class="exrsum">' + (p.to === p.from ? 'Stays at ' + fmt(p.from) + ' of 10.' : '') + '</p>';
      else st = '<div class="exrask"><span>Do you agree you are at <b>' + fmt(p.to) + '</b> now?</span><span class="row" style="gap:8px"><button class="btn small dark" data-ex="rate" data-v="' + k + '" data-w="yes">Yes, update</button><button class="btn small" data-ex="rate" data-v="' + k + '" data-w="no">No, keep ' + fmt(p.from) + '</button></span></div>';
      return '<div class="exrate2">' + levelBar(k, p.from, p.ans === 'no' ? p.from : p.to) + '<p class="exrwhy soft small">Solved ' + p.solved + ' of ' + p.n + (p.solved ? ', hardest ' + p.hardest + ' of 10' : '') + '. ' + (moved ? 'Suggested: ' + fmt(p.from) + ' → ' + fmt(p.to) + '.' : '') + '</p>' + st + '</div>';
    }).join('');
    var stars = s.hist.map(function (h, i) { return starSvg(starKind(h.kind), 'pop').replace('class="star ', 'style="animation-delay:' + (i * 90) + 'ms" class="star '); }).join('');
    return exHead('') + '<div class="exbody"><div class="excard narrow center"><div class="extrophy" aria-hidden="true">⚑</div><h3 class="exbig">Session complete</h3><div class="exstars big">' + stars + '</div><ul class="exstats"><li><b data-count="' + solved + '">' + solved + '</b>solved</li><li><b data-count="' + clean + '">' + clean + '</b>on your own</li><li><b data-count="' + Math.max(1, Math.round(s.used)) + '">' + Math.max(1, Math.round(s.used)) + '</b>minutes</li></ul>' +
      '<h4 class="exrh">Your ratings</h4><p class="soft small exrnote">Ratings change slowly: they depend on how hard the exercises were compared with your rating. You decide what to keep.</p><div class="exlvls">' + rows + '</div><div class="row" style="gap:8px;margin-top:18px;justify-content:center"><button class="btn dark exbigbtn" data-ex="again">New path</button><button class="btn" style="height:44px" data-ex="exit">Back to chat</button></div></div></div>';
  }
  function exTimeUp() {
    var next = S.ex && S.ex.study
      ? '<button class="btn dark exbigbtn" data-ex="export-log">Export log</button>'
      : '<button class="btn" style="height:44px" data-ex="exit">Back to chat</button>';
    return exHead('') + '<div class="exbody"><div class="excard narrow center"><div class="extrophy" aria-hidden="true">⚑</div><h3 class="exbig">Time is up</h3><p class="soft">This round is over.</p><div class="row" style="gap:8px;margin-top:18px;justify-content:center">' + next + '</div></div></div>';
  }
  function exRender(keepFocus) {
    if (S && S.studyRate) { document.body.classList.remove('ex-on'); return; }
    var v = $('#exview'); if (!v) return;
    v.hidden = !S.exOn;
    document.body.classList.toggle('ex-on', !!S.exOn);
    var b = $('#b-practice'); if (b) b.classList.toggle('on', !!S.exOn);
    if (!S.exOn) return;
    var had = keepFocus && document.activeElement && document.activeElement.id === 'ex-in', pos = had ? document.activeElement.selectionStart : 0;
    var ph = S.ex.phase;
    v.innerHTML = STARDEFS + (ph === 'timeup' ? exTimeUp() : ph === 'setup' ? exSetup() : ph === 'plan' ? exPlanView() : ph === 'run' ? (S.ex.view === 'graph' ? exGraphPage() : S.ex.view === 'path' ? exPathView() : exRun()) : exDone());
    setTimeout(animateLevels, 40); setTimeout(animateCounts, 40);
    var eb = v.querySelector('.exbody.road');
    if (eb) { var here = ph === 'run' ? v.querySelector('.exbody.road .stop.cur, .exbody.road .stop.next') : null; if (here) here.scrollIntoView({ block: 'center' }); else eb.scrollTop = eb.scrollHeight; }   /* the plan opens at its Start; the full path opens where the student is */
    if (had) { var i = $('#ex-in'); if (i) { i.focus(); try { i.setSelectionRange(pos, pos); } catch (x) { } } }
  }
  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('#ex-cancel-ok')) { closeModal(); exResetToSetup(); return; }
    var mm0 = $('#exmenu'); if (mm0 && !mm0.hidden && !(e.target.closest && e.target.closest('[data-ex=menu]'))) mm0.hidden = true;
    var o = e.target.closest && e.target.closest('[data-ex]'); if (!o || !S.ex && o.dataset.ex !== 'open') return;
    var a = o.getAttribute('data-ex'), v = o.getAttribute('data-v'), s = S.ex;
    if (s && s.phase === 'timeup' && a !== 'export-log' && !(a === 'exit' && !STUDY_ON)) return;
    if ((STUDY_ON || (s && s.study)) && (a === 'exit' || a === 'cancel' || a === 'finish' || a === 'again' || a === 'pause' || a === 'menu' || a === 'path' || a === 'rate' || a === 'back')) return;
    if (a === 'exit') exExit();
    else if (a === 'way') { s.way = v; s.note = ''; exRender(); }
    else if (a === 'start-open') exStartOpen();
    else if (a === 'export-log') studyExport();
    else if (a === 'rate') { if (STUDY_ON) return; var p = s.prop && s.prop[v]; if (p && !p.ans) { p.ans = o.getAttribute('data-w'); if (p.ans === 'yes') { var fromR = C.ratings[v]; if (C.start[v] == null) C.start[v] = p.from; C.ratings[v] = p.to; C.last[v] = p.to - p.from; C.pulse[v] = true; if (fromR !== p.to) testLog('score', { topic: v, from: fromR == null ? p.from : fromR, to: p.to, via: 'exercise-suggestion' }); renderLeft(); } exRender(); } }
    else if (a === 'time') { s.time = +v; exRender(); }
    else if (a === 'src') { s.source = v; exRender(); }
    else if (a === 'topic') { s.topics[v] = !s.topics[v]; s.note = ''; exRender(); }
    else if (a === 'build') exBuild();
    else if (a === 'back') { s.phase = 'setup'; exRender(); }
    else if (a === 'start') exStart();
    else if (a === 'submit') exSubmit();
    else if (a === 'pause') { s.paused = !s.paused; if (s.paused) exTimerPause(); else exTimerResume(); exRender(true); }
    else if (a === 'hint') { s.hint = true; var eh = exCur(); if (eh) { if (s.study) studyLog('hint', withType({ id: eh.id, topic: eh.topic }, eh.id)); testLog('exercise', withType({ id: eh.id, topic: eh.topic, question: eh.q, action: 'hint', where: s.mode === 'free' ? 'graph' : 'path' }, eh.id)); } exRender(true); }
    else if (a === 'sol') {
      if (s.res) return;
      var esol = exCur(); if (!esol) return;
      s.sol = true; s.hint = true;
      if (s.study) { studyLog('solution', withType({ id: esol.id, topic: esol.topic }, esol.id)); studyLog('answer_checked', withType({ id: esol.id, topic: esol.topic, correct: false }, esol.id)); }
      testLog('exercise', withType({ id: esol.id, topic: esol.topic, question: esol.q, action: 'solution', where: s.mode === 'free' ? 'graph' : 'path' }, esol.id));
      exFinish('solution');
    }
    else if (a === 'skip') { var esk = exCur(); if (esk && s.study) studyLog('skip', withType({ id: esk.id, topic: esk.topic }, esk.id)); exFinish('skip'); }
    else if (a === 'next') exNext();
    else if (a === 'freepick') exBackToGraph();
    else if (a === 'again') { var keep = { time: s.time, source: s.source, topics: s.topics }; S.ex = exNew(); S.ex.time = keep.time; S.ex.source = keep.source; S.ex.topics = keep.topics; exRender(); }
    else if (a === 'menu') { var mm = $('#exmenu'); if (mm) mm.hidden = !mm.hidden; }
    else if (a === 'finish') { if (!s.hist.length) { exTimerPause(); exResetToSetup(); } else { exTimerPause(); s.phase = 'done'; s.view = 'ex'; exRender(); } }
    else if (a === 'path') { exTimerPause(); s.view = 'path'; exRender(); }
    else if (a === 'pathback') { s.view = 'ex'; exTimerResume(); exRender(); var inp0 = $('#ex-in'); if (inp0) inp0.focus(); }
    else if (a === 'cancel') { exTimerPause(); exResetToSetup(); }
    else if (a === 'samples') { defsFor('calc').forEach(function (d) { addFile(d, 'sample'); }); S.ex = exNew(); exRender(); setTimeout(function () { exWaitTopics(0); }, 300); }
    else if (a === 'calc') { S.ctx = 'calc'; C = S.courses.calc; S.ex = exNew(); renderAll(); exRender(); }
    else if (a === 'material') { S.exOn = false; S.side = 'all'; exRender(); renderLeft(); }
    else if (a === 'key') {
      var inp = $('#ex-in'); if (!inp) return;
      var st = inp.selectionStart == null ? inp.value.length : inp.selectionStart, en = inp.selectionEnd == null ? st : inp.selectionEnd;
      inp.value = inp.value.slice(0, st) + v + inp.value.slice(en); inp.focus(); try { inp.setSelectionRange(st + v.length, st + v.length); } catch (x) { }
    }
  });
  document.addEventListener('click', function (e) {
    if (!STUDY_ON || !S || !S.ex || !S.ex.study || !S.ex.round0 || S.ex.phase === 'timeup') return;
    var el = e.target.closest && e.target.closest('button, [data-gnode]');
    if (!el) return;
    var label = (el.getAttribute('aria-label') || el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 80);
    if (!label) label = el.getAttribute('data-ex') || el.getAttribute('data-graph') || el.getAttribute('data-gnode') || 'element';
    studyLog('click', { label: label });
  }, true);
  document.addEventListener('mousedown', function (e) { if (e.target.closest && e.target.closest('#exview .mk')) e.preventDefault(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && (STUDY_ON || (S.ex && S.ex.study))) { e.preventDefault(); return; }
    if (e.target.id === 'ex-in' && e.key === 'Enter') { e.preventDefault(); exSubmit(); }
    if (e.key === 'Escape' && S.exOn && !$('#ov')) { var mm1 = $('#exmenu'); if (mm1 && !mm1.hidden) { mm1.hidden = true; return; } exExit(); }
  });
  document.addEventListener('input', function (e) {
    if (!S.ex) return;
    if (e.target.id === 'ex-in') S.ex.input = e.target.value;
  });
  window.__ex = { bank: EXB, plan: xPlan, planner: exPlanner, ability: xAbility, S: function () { return S.ex; }, open: exOpen };
