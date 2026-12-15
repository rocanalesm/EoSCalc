/* ============================================================
   EoSCalc — Mezclas binarias con EoS cúbicas y reglas de mezclado
   Cúbica genérica:  P = RT/(v − b) − a / [(v + δ1 b)(v + δ2 b)]
   Reglas de mezclado:
     • vdw   van der Waals de un fluido, con kij (en a) y lij (en b)
     • hv    Huron-Vidal (1979)
     • mhv1  Michelsen (1990), MHV1
     • mhv2  Dahl y Michelsen (1990), MHV2
     • ws    Wong y Sandler (1992), con kij en el segundo coeficiente virial
   Las reglas con G^E usan los modelos de eos-actividad.js (Margules,
   Van Laar, Wilson, NRTL, UNIQUAC, UNIFAC, UNIFAC-DO).
   Equilibrio φ-φ: K_i = φ_i^L / φ_i^V.
   ============================================================ */

var MEZCLAS = (function () {
  var RG = 8.314472, S2 = Math.SQRT2;

  /* EoS cúbicas. q1 de MHV1 y q1, q2 de MHV2 según Michelsen (1990),
     Dahl y Michelsen (1990) y Kontogeorgis y Folas (2010), tabla 6.4. */
  var EOS = {
    pr: {
      nombre: "Peng-Robinson", d1: 1 + S2, d2: 1 - S2, Oa: 0.45724, Ob: 0.07780,
      m: function (w) { return 0.37464 + 1.54226 * w - 0.26992 * w * w; },
      q1: -0.53, mhv2: [-0.4347, -0.003654]
    },
    srk: {
      nombre: "Soave-Redlich-Kwong", d1: 1, d2: 0, Oa: 0.42748, Ob: 0.08664,
      m: function (w) { return 0.480 + 1.574 * w - 0.176 * w * w; },
      q1: -0.593, mhv2: [-0.478, -0.0047]
    },
    prsv: {
      nombre: "Peng-Robinson-Stryjek-Vera (κ1 = 0)", d1: 1 + S2, d2: 1 - S2, Oa: 0.45724, Ob: 0.07780,
      m: function (w) { return 0.378893 + 1.4897153 * w - 0.17131848 * w * w + 0.0196554 * w * w * w; },
      q1: -0.53, mhv2: [-0.4347, -0.003654]
    }
  };
  /* C de Huron-Vidal: ln[(1 + δ1)/(1 + δ2)] / (δ1 − δ2); PR 0,62323, SRK ln 2 */
  function cHV(E) { return Math.log((1 + E.d1) / (1 + E.d2)) / (E.d1 - E.d2); }

  var REGLAS = {
    vdw:  { ge: false, kij: true, lij: true },
    hv:   { ge: true,  kij: false },
    mhv1: { ge: true,  kij: false },
    mhv2: { ge: true,  kij: false },
    ws:   { ge: true,  kij: true }
  };

  function comp(key) {
    var c = COMPONENTS.find(function (x) { return x.name === key; });
    if (!c) throw new Error("err.mez.comp");
    return c;
  }

  /* a_i(T) [Pa m⁶/mol²], b_i [m³/mol], α_i = a_i/(b_i R T) */
  function puros(sis, T) {
    var E = EOS[sis.eos];
    return [sis.k1, sis.k2].map(function (k) {
      var c = comp(k), Pc = c.Pc * 1e5, m = E.m(c.omega), s = 1 + m * (1 - Math.sqrt(T / c.Tc));
      var a = E.Oa * RG * RG * c.Tc * c.Tc / Pc * s * s, b = E.Ob * RG * c.Tc / Pc;
      return { a: a, b: b, al: a / (b * RG * T), c: c };
    });
  }

  function lnGammaGE(sis, x1, T) {
    return ACTIVIDAD.lnGamma({ k1: sis.k1, k2: sis.k2, modelo: sis.ge, p: sis.gp, alfa: sis.alfa }, x1, T);
  }

  /* Parámetros de mezcla: { a, b, Q[i] } con Q_i = α (ā_i/a − b̄_i/b),
     ā_i = (1/n) ∂(n² a)/∂n_i, y bb[i] = ∂(n b)/∂n_i.  */
  function mezcla(sis, x, T) {
    var E = EOS[sis.eos], p = puros(sis, T), r = sis.regla, i, j;
    if (r === "vdw") {
      var kij = sis.kij || 0, lij = sis.lij || 0, A = [[0, 0], [0, 0]], Bm = [[0, 0], [0, 0]];
      for (i = 0; i < 2; i++) for (j = 0; j < 2; j++) {
        A[i][j] = Math.sqrt(p[i].a * p[j].a) * (i === j ? 1 : 1 - kij);
        Bm[i][j] = (p[i].b + p[j].b) / 2 * (i === j ? 1 : 1 - lij);
      }
      var a = 0, b = 0;
      for (i = 0; i < 2; i++) for (j = 0; j < 2; j++) { a += x[i] * x[j] * A[i][j]; b += x[i] * x[j] * Bm[i][j]; }
      var al = a / (b * RG * T), bb = [], Q = [];
      for (i = 0; i < 2; i++) {
        var sa = 0, sb = 0;
        for (j = 0; j < 2; j++) { sa += x[j] * A[i][j]; sb += x[j] * Bm[i][j]; }
        bb.push(2 * sb - b);
        Q.push(al * (2 * sa / a - bb[i] / b));
      }
      return { a: a, b: b, al: al, bb: bb, Q: Q };
    }
    var lg = lnGammaGE(sis, x[0], T), gE = x[0] * lg[0] + x[1] * lg[1];
    var sal = x[0] * p[0].al + x[1] * p[1].al;
    if (r === "hv" || r === "ws") {
      var C = cHV(E), alm = sal - gE / C, ab = [p[0].al - lg[0] / C, p[1].al - lg[1] / C];
      if (r === "hv") {
        var bh = x[0] * p[0].b + x[1] * p[1].b;
        return { a: alm * bh * RG * T, b: bh, al: alm, bb: [p[0].b, p[1].b], Q: ab };
      }
      // Wong-Sandler: (b − a/RT)_ij = [(b − a/RT)_i + (b − a/RT)_j]/2 · (1 − kij)
      var qi = p.map(function (c) { return c.b - c.a / (RG * T); }), k = sis.kij || 0;
      var q = [[qi[0], (qi[0] + qi[1]) / 2 * (1 - k)], [(qi[0] + qi[1]) / 2 * (1 - k), qi[1]]];
      var Qm = 0; for (i = 0; i < 2; i++) for (j = 0; j < 2; j++) Qm += x[i] * x[j] * q[i][j];
      var D = alm, bw = Qm / (1 - D);
      var bbw = [0, 1].map(function (ii) {
        var s = x[0] * q[ii][0] + x[1] * q[ii][1];
        return (2 * s - Qm + bw * (ab[ii] - D)) / (1 - D);
      });
      return { a: D * bw * RG * T, b: bw, al: D, bb: bbw, Q: ab };
    }
    // MHV1 y MHV2: b lineal
    var bl = x[0] * p[0].b + x[1] * p[1].b;
    var rhs = gE + x[0] * Math.log(bl / p[0].b) + x[1] * Math.log(bl / p[1].b);
    var der = [0, 1].map(function (ii) { return lg[ii] + Math.log(bl / p[ii].b) + p[ii].b / bl - 1; });
    var alq, abq;
    if (r === "mhv1") {
      var q1 = E.q1;
      alq = sal + rhs / q1;
      abq = [p[0].al + der[0] / q1, p[1].al + der[1] / q1];
    } else if (r === "mhv2") {
      var c1 = E.mhv2[0], c2 = E.mhv2[1];
      var Fi = p.map(function (c) { return c1 * c.al + c2 * c.al * c.al; });
      var cte = x[0] * Fi[0] + x[1] * Fi[1] + rhs;   // q1 α + q2 α² = cte
      var disc = c1 * c1 + 4 * c2 * cte;
      if (!(disc >= 0)) throw new Error("err.mez.mhv2");
      alq = (-c1 - Math.sqrt(disc)) / (2 * c2);      // raíz que tiende a la de MHV1 cuando q2 → 0
      var F = c1 * alq + c2 * alq * alq, Fp = c1 + 2 * c2 * alq;
      abq = [0, 1].map(function (ii) { return alq + (der[ii] + Fi[ii] - F) / Fp; });
    } else throw new Error("err.mez.regla");
    return { a: alq * bl * RG * T, b: bl, al: alq, bb: [p[0].b, p[1].b], Q: abq };
  }

  /* Raíces de Z del polinomio de la cúbica genérica */
  function raicesZ(E, A, B) {
    var u = E.d1 + E.d2, w = E.d1 * E.d2;
    return solveCubic(-(1 + B - u * B), A + w * B * B - u * B - u * B * B, -(A * B + w * B * B + w * B * B * B))
      .filter(function (z) { return z > B; });
  }

  /* ln φ_i de la fase líquida (liq = true) o vapor */
  function lnphi(sis, x, T, P, liq) {
    var E = EOS[sis.eos], m = mezcla(sis, x, T);
    var A = m.a * P / (RG * RG * T * T), B = m.b * P / (RG * T);
    if (!(B > 0) || !isFinite(A)) return null;
    var zs = raicesZ(E, A, B);
    if (!zs.length) return null;
    var Z = liq ? zs[0] : zs[zs.length - 1];
    var L = Math.log((Z + E.d1 * B) / (Z + E.d2 * B)), out = [];
    for (var i = 0; i < 2; i++) {
      out.push(m.bb[i] / m.b * (Z - 1) - Math.log(Z - B) - m.Q[i] / (E.d1 - E.d2) * L);
    }
    return { lnphi: out, Z: Z, n: zs.length };
  }

  function validar(sis) {
    if (!EOS[sis.eos]) throw new Error("err.mez.eos");
    var Rg = REGLAS[sis.regla];
    if (!Rg) throw new Error("err.mez.regla");
    comp(sis.k1); comp(sis.k2);
    if (sis.k1 === sis.k2) throw new Error("err.pc.same");
    if (Rg.ge) {
      var M = ACTIVIDAD.MODELOS[sis.ge];
      if (!M) throw new Error("err.act.model");
      if (M.predictivo && !ACTIVIDAD.unifacDisponible(sis.k1, sis.k2, M.version)) throw new Error("err.act.unifac");
      if (!M.predictivo && !(sis.gp && sis.gp.length === M.n && sis.gp.every(isFinite))) throw new Error("err.act.par");
    }
  }

  /* P^sat de Wilson (estimación inicial) */
  function psatW(c, T) { return c.Pc * 1e5 * Math.exp(5.373 * (1 + c.omega) * (1 - c.Tc / T)); }

  /* Burbuja en P a T dada: { P, y1 } o null */
  function burbujaP(sis, x1, T, Pg) {
    var x = [x1, 1 - x1], cs = [comp(sis.k1), comp(sis.k2)], P, y;
    var ps = cs.map(function (c) { return psatW(c, T); });
    P = Pg || x[0] * ps[0] + x[1] * ps[1];
    y = [x[0] * ps[0] / (x[0] * ps[0] + x[1] * ps[1]), x[1] * ps[1] / (x[0] * ps[0] + x[1] * ps[1])];
    for (var it = 0; it < 400; it++) {
      var L = lnphi(sis, x, T, P, true), V = lnphi(sis, y, T, P, false);
      if (!L || !V) return null;
      if (Math.abs(L.Z - V.Z) < 1e-6) return null;      // solución trivial
      var k = [x[0] * Math.exp(L.lnphi[0] - V.lnphi[0]), x[1] * Math.exp(L.lnphi[1] - V.lnphi[1])];
      var s = k[0] + k[1], yn = [k[0] / s, k[1] / s];
      var e = Math.abs(yn[0] - y[0]) + Math.abs(Math.log(s));
      y = yn; P *= s;
      if (!isFinite(P) || P <= 0) return null;
      if (e < 1e-10) return { P: P, y1: y[0], ZL: L.Z, ZV: V.Z };
    }
    return null;
  }

  /* Burbuja en T a P dada: secante sobre ln Σ K_i x_i con y iterado */
  function burbujaT(sis, x1, P, Tg) {
    var x = [x1, 1 - x1], y = null, cs = [comp(sis.k1), comp(sis.k2)], ZL = 0, ZV = 0;
    function f(T) {
      if (!y) {
        var ps = cs.map(function (c) { return psatW(c, T); }), s0 = x[0] * ps[0] + x[1] * ps[1];
        y = [x[0] * ps[0] / s0, x[1] * ps[1] / s0];
      }
      var L = lnphi(sis, x, T, P, true);
      if (!L) return NaN;
      var S = NaN;
      for (var it = 0; it < 100; it++) {
        var V = lnphi(sis, y, T, P, false);
        if (!V) return NaN;
        var k = [x[0] * Math.exp(L.lnphi[0] - V.lnphi[0]), x[1] * Math.exp(L.lnphi[1] - V.lnphi[1])];
        var s = k[0] + k[1], yn = [k[0] / s, k[1] / s], e = Math.abs(yn[0] - y[0]);
        y = yn; S = s; ZL = L.Z; ZV = V.Z;
        if (e < 1e-12) break;
      }
      return Math.log(S);
    }
    if (!Tg) {
      // T de Wilson: Σ x_i P^sat_i(T) = P, por bisección en ln
      var lo = 50, hi = 1500;
      for (var b = 0; b < 80; b++) {
        var mid = Math.sqrt(lo * hi), pm = x[0] * psatW(cs[0], mid) + x[1] * psatW(cs[1], mid);
        if (pm > P) hi = mid; else lo = mid;
      }
      Tg = Math.sqrt(lo * hi);
    }
    var T0 = Tg, f0 = f(T0), T1 = T0 + 1, f1 = f(T1);
    for (var it = 0; it < 60; it++) {
      if (!isFinite(f0) || !isFinite(f1)) return null;
      if (Math.abs(f1) < 1e-11 || f1 === f0) break;
      var T2 = T1 - f1 * (T1 - T0) / (f1 - f0);
      if (!isFinite(T2) || T2 <= 0) return null;
      if (Math.abs(T2 - T1) > 30) T2 = T1 + (T2 > T1 ? 30 : -30);
      T0 = T1; f0 = f1; T1 = T2; f1 = f(T1);
    }
    if (!(Math.abs(f1) < 1e-8)) return null;
    if (Math.abs(ZL - ZV) < 1e-6) return null;
    return { T: T1, y1: y[0] };
  }

  function malla(n) {
    var xs = [];
    for (var i = 0; i <= n; i++) { var u = i / n; xs.push(u * u * (3 - 2 * u) * 0.5 + u * 0.5); }
    xs[0] = 0; xs[n] = 1;
    return xs;
  }
  function azeotropo(xs, ys, vs) {
    for (var i = 1; i < xs.length - 2; i++) {
      var a = ys[i] - xs[i], b = ys[i + 1] - xs[i + 1];
      if (a !== 0 && a * b <= 0) {
        var f = a / (a - b);
        return { x: xs[i] + f * (xs[i + 1] - xs[i]), v: vs[i] + f * (vs[i + 1] - vs[i]) };
      }
    }
    return null;
  }

  function txy(sis, P, n) {
    validar(sis); n = n || 40;
    var xs = malla(n), out = { x: [], y: [], T: [] }, Tg = null;
    for (var i = n; i >= 0; i--) {
      var b = null, gs = Tg ? [Tg, Tg - 8, Tg + 8, null] : [null];
      for (var j = 0; j < gs.length && !b; j++) {
        try { b = burbujaT(sis, xs[i], P, gs[j]); } catch (e) { if (e.message.indexOf("err.") === 0) throw e; b = null; }
        if (b && Tg && Math.abs(b.T - Tg) > 40) b = null;
      }
      if (!b) continue;
      out.x.unshift(xs[i]); out.y.unshift(b.y1); out.T.unshift(b.T); Tg = b.T;
    }
    if (out.x.length < 3) return { error: "err.pc.vlefail" };
    out.az = azeotropo(out.x, out.y, out.T); out.P = P; out.completo = out.x.length === n + 1;
    return out;
  }

  function pxy(sis, T, n) {
    validar(sis); n = n || 40;
    var xs = malla(n), out = { x: [], y: [], P: [] }, Pg = null;
    for (var i = 0; i <= n; i++) {
      var b = null;
      try { b = burbujaP(sis, xs[i], T, Pg); } catch (e) { if (e.message.indexOf("err.") === 0) throw e; b = null; }
      if (!b && Pg) { try { b = burbujaP(sis, xs[i], T, null); } catch (e) { b = null; } }
      if (!b) continue;
      out.x.push(xs[i]); out.y.push(b.y1); out.P.push(b.P); Pg = b.P;
    }
    if (out.x.length < 3) return { error: "err.pc.vlefail" };
    out.az = azeotropo(out.x, out.y, out.P); out.T = T; out.completo = out.x.length === n + 1;
    return out;
  }

  /* ---------------- ajuste de parámetros binarios ----------------
     Levenberg-Marquardt genérico sobre un vector de parámetros.
     res(p) devuelve el vector de residuos o null si no converge. */
  function resolver(A, g) {
    var n = g.length, M = A.map(function (f, i) { return f.concat([g[i]]); });
    for (var c = 0; c < n; c++) {
      var piv = c;
      for (var r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[piv][c])) piv = r;
      var tmp = M[c]; M[c] = M[piv]; M[piv] = tmp;
      if (Math.abs(M[c][c]) < 1e-300) return null;
      for (r = c + 1; r < n; r++) {
        var f = M[r][c] / M[c][c];
        for (var k = c; k <= n; k++) M[r][k] -= f * M[c][k];
      }
    }
    var x = new Array(n);
    for (var i = n - 1; i >= 0; i--) {
      var s = M[i][n];
      for (var j = i + 1; j < n; j++) s -= M[i][j] * x[j];
      x[i] = s / M[i][i];
    }
    return x;
  }
  function suma(r) { var s = 0; for (var i = 0; i < r.length; i++) s += r[i] * r[i]; return s; }
  function lm(res, cands) {
    var mejor = null;
    cands.forEach(function (c) { var r = res(c); if (r && (!mejor || suma(r) < mejor.S)) mejor = { p: c.slice(), r: r, S: suma(r) }; });
    if (!mejor) throw new Error("err.fit.inicio");
    var p = mejor.p, r = mejor.r, S = mejor.S, n = p.length, lam = 1e-3;
    for (var it = 0; it < 150; it++) {
      var J = [];
      for (var j = 0; j < n; j++) {
        var h = 1e-6 * Math.max(1e-2, Math.abs(p[j])), pj = p.slice(); pj[j] += h;
        var rj = res(pj);
        if (!rj) { pj[j] -= 2 * h; rj = res(pj); h = -h; }
        if (!rj) { J = null; break; }
        J.push(rj.map(function (v, i) { return (v - r[i]) / h; }));
      }
      if (!J) break;
      var A = [], g = [];
      for (var a = 0; a < n; a++) {
        A.push([]);
        for (var b = 0; b < n; b++) { var s = 0; for (var i = 0; i < r.length; i++) s += J[a][i] * J[b][i]; A[a].push(s); }
        var gg = 0; for (i = 0; i < r.length; i++) gg += J[a][i] * r[i];
        g.push(-gg);
      }
      var ok = false, fin = false;
      for (var k = 0; k < 15; k++) {
        var Al = A.map(function (f, q) { return f.map(function (v, w) { return q === w ? v * (1 + lam) + 1e-30 : v; }); });
        var d = resolver(Al, g);
        if (!d) { lam *= 5; continue; }
        var pn = p.map(function (v, q) { return v + d[q]; }), rn = res(pn);
        if (rn && suma(rn) < S) {
          var Sn = suma(rn), mej = (S - Sn) / S;
          p = pn; r = rn; S = Sn; lam = Math.max(lam / 3, 1e-9); ok = true;
          if (mej < 1e-10) fin = true;
          break;
        }
        lam *= 5;
      }
      if (!ok || fin) break;
    }
    return { p: p, r: r, S: S };
  }

  /* Malla de partida: producto de las listas de cada parámetro */
  function producto(listas) {
    var out = [[]];
    listas.forEach(function (l) {
      var nuevo = [];
      out.forEach(function (o) { l.forEach(function (v) { nuevo.push(o.concat([v])); }); });
      out = nuevo;
    });
    return out;
  }

  /* Qué se ajusta en cada caso: nombres, malla de partida y cómo armar el sistema */
  function esquema(sis, conLij) {
    var Rg = REGLAS[sis.regla], nombres = [], mallas = [], M = Rg.ge ? ACTIVIDAD.MODELOS[sis.ge] : null;
    if (Rg.ge) {
      if (M.predictivo && sis.regla !== "ws") throw new Error("err.act.nofit");
      if (!M.predictivo) {
        var esc = M.unidades === "K" ? [-300, 0, 300, 800] : [-1, 0, 0.5, 1.5];
        M.pars.forEach(function (n) { nombres.push(n); mallas.push(esc); });
      }
    }
    if (Rg.kij) { nombres.push("kij"); mallas.push([-0.1, 0, 0.1]); }
    if (sis.regla === "vdw" && conLij) { nombres.push("lij"); mallas.push([-0.05, 0, 0.05]); }
    var nge = Rg.ge && !M.predictivo ? M.n : 0;
    function armar(p) {
      var s = Object.assign({}, sis);
      if (nge) s.gp = p.slice(0, nge);
      var k = nge;
      if (Rg.kij) s.kij = p[k++];
      if (sis.regla === "vdw" && conLij) s.lij = p[k++];
      return s;
    }
    function actual() {
      var p = nge ? sis.gp.slice() : [];
      if (Rg.kij) p.push(sis.kij || 0);
      if (sis.regla === "vdw" && conLij) p.push(sis.lij || 0);
      return p;
    }
    return { nombres: nombres, mallas: mallas, armar: armar, actual: actual };
  }

  /* datos: filas { T [K], P [Pa], x1, y1 (opcional) }
     calc(p, d) → { P, y1 } o null: la burbuja a (T, x1) con los parámetros p */
  function ajustarGenerico(datos, nPar, mallas, p0, calc) {
    var filas = datos.filter(function (d) { return d.T > 0 && d.P > 0 && d.x1 >= 0 && d.x1 <= 1; });
    var nres = 0; filas.forEach(function (d) { nres += isFinite(d.y1) ? 2 : 1; });
    if (nres < nPar + 1) throw new Error("err.fit.pocos");
    function res(p) {
      var r = [];
      for (var i = 0; i < filas.length; i++) {
        var d = filas[i], b;
        try { b = calc(p, d); } catch (e) { return null; }
        if (!b || !isFinite(b.P)) return null;
        r.push((b.P - d.P) / d.P);
        if (isFinite(d.y1)) r.push(b.y1 - d.y1);
      }
      return r;
    }
    var cands = p0 && p0.length === nPar && p0.every(isFinite) && p0.some(function (v) { return v !== 0; }) ? [p0.slice()] : [];
    producto(mallas).forEach(function (c) { cands.push(c); });
    var o = lm(res, cands), rP = [], rY = [], ip = 0;
    filas.forEach(function (d) { rP.push(o.r[ip++]); if (isFinite(d.y1)) rY.push(o.r[ip++]); });
    var prom = function (v) { var s = 0; v.forEach(function (q) { s += Math.abs(q); }); return v.length ? s / v.length : null; };
    return {
      p: o.p, S: o.S, aadP: 100 * prom(rP), aadY: rY.length ? prom(rY) : null,
      puntos: filas.map(function (d) {
        var b = calc(o.p, d);
        return { T: d.T, x1: d.x1, Pexp: d.P, Pcalc: b ? b.P : NaN, yexp: d.y1, ycalc: b ? b.y1 : NaN };
      })
    };
  }

  function ajustar(sis, datos, opciones) {
    opciones = opciones || {};
    validar(Object.assign({}, sis, { gp: sis.gp && sis.gp.every(isFinite) ? sis.gp : ACTIVIDAD.MODELOS[sis.ge] ? new Array(ACTIVIDAD.MODELOS[sis.ge].n).fill(0) : sis.gp }));
    var E = esquema(sis, opciones.lij);
    if (!E.nombres.length) throw new Error("err.act.nofit");
    var p0 = opciones.desdeActual ? E.actual() : null;
    var r = ajustarGenerico(datos, E.nombres.length, E.mallas, p0, function (p, d) {
      return burbujaP(E.armar(p), d.x1, d.T);
    });
    r.nombres = E.nombres; r.sis = E.armar(r.p);
    return r;
  }

  /* Ajuste de kij(T) = a + b(T − 351,15 K) de PC-SAFT con la misma rutina */
  function ajustarPCSAFT(k1, k2, datos, conPendiente, p0) {
    var mallas = conPendiente ? [[-0.05, 0, 0.05], [0]] : [[-0.05, 0, 0.05]];
    var r = ajustarGenerico(datos, mallas.length, mallas, p0, function (p, d) {
      return PCSAFT.burbujaP(k1, k2, d.x1, d.T, { a: p[0], b: p[1] || 0 }, null);
    });
    r.nombres = conPendiente ? ["kij (a)", "b"] : ["kij (a)"];
    return r;
  }

  return {
    EOS: EOS, REGLAS: REGLAS, cHV: cHV, puros: puros, mezcla: mezcla, lnphi: lnphi, validar: validar,
    burbujaP: burbujaP, burbujaT: burbujaT, txy: txy, pxy: pxy,
    lm: lm, ajustar: ajustar, ajustarPCSAFT: ajustarPCSAFT
  };
})();
