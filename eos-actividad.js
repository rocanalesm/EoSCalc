/* EoSCalc — Modelos de coeficiente de actividad / Activity-coefficient models

   Equilibrio líquido-vapor binario con el enfoque γ-φ en su forma de Raoult
   modificada:  y_i P = x_i γ_i P_i^sat(T),  con vapor ideal (φ = 1).
   P_i^sat sale de PC-SAFT (eos-pcsaft.js), igual que en la pestaña PC-SAFT,
   así funciona también con los compuestos que agregue el usuario.

   Modelos: Margules de 1 y 2 parámetros, Van Laar, Wilson, NRTL, UNIQUAC,
   UNIFAC original y UNIFAC (Dortmund).
   Parámetros UNIFAC: DDBST (eos-unifac-datos.js).

   Referencias:
   - Fredenslund A., Jones R. L., Prausnitz J. M., AIChE J. 21 (1975) 1086. (UNIFAC)
   - Weidlich U., Gmehling J., Ind. Eng. Chem. Res. 26 (1987) 1372. (UNIFAC Dortmund)
   - Abrams D. S., Prausnitz J. M., AIChE J. 21 (1975) 116. (UNIQUAC)
   - Renon H., Prausnitz J. M., AIChE J. 14 (1968) 135. (NRTL)
   - Wilson G. M., J. Am. Chem. Soc. 86 (1964) 127. (Wilson)

   Este archivo no toca el DOM.
*/

var ACTIVIDAD = (function () {
  var R = 8.31446261815324;

  /* Descomposición en subgrupos (número de subgrupo: cantidad) de los compuestos
     de la base. U: UNIFAC original; D: UNIFAC (Dortmund). Los que faltan no se
     pueden representar con los grupos publicados (gases livianos, la mayoría de
     los refrigerantes). */
  var GRUPOS = {
    "Etano": { U: { 1: 2 } },
    "Propano": { U: { 1: 2, 2: 1 } },
    "n-Butano": { U: { 1: 2, 2: 2 } },
    "i-Butano": { U: { 1: 3, 3: 1 } },
    "n-Pentano": { U: { 1: 2, 2: 3 } },
    "n-Hexano": { U: { 1: 2, 2: 4 } },
    "n-Heptano": { U: { 1: 2, 2: 5 } },
    "n-Octano": { U: { 1: 2, 2: 6 } },
    "n-Nonano": { U: { 1: 2, 2: 7 } },
    "n-Decano": { U: { 1: 2, 2: 8 } },
    "Propileno": { U: { 1: 1, 5: 1 } },
    "1-Buteno": { U: { 1: 1, 2: 1, 5: 1 } },
    "Benceno": { U: { 9: 6 } },
    "Tolueno": { U: { 9: 5, 11: 1 } },
    "o-Xileno": { U: { 9: 4, 11: 2 } },
    "Metanol": { U: { 15: 1 } },
    "Etanol": { U: { 1: 1, 2: 1, 14: 1 } },
    "1-Propanol": { U: { 1: 1, 2: 2, 14: 1 } },
    "1-Butanol": { U: { 1: 1, 2: 3, 14: 1 } },
    "Agua": { U: { 16: 1 } },
    "Acetona": { U: { 1: 1, 18: 1 } },
    "Cloroformo": { U: { 50: 1 } },
    "Tetracloruro de carbono": { U: { 52: 1 } },
    "Acido acético": { U: { 1: 1, 42: 1 } },
    "Ciclohexano": { U: { 2: 6 }, D: { 78: 6 } },
    "R-22": { U: { 91: 1 }, D: null }
  };
  // Si no se indica otra cosa, Dortmund usa los mismos subgrupos que el original
  function grupos(key, version) {
    var g = GRUPOS[key];
    if (!g) return null;
    if (version === "D") return g.D === undefined ? g.U : g.D;
    return g.U;
  }

  function tablas(version) { return version === "D" ? UNIFAC_DATOS.UNIFAC_DO : UNIFAC_DATOS.UNIFAC; }

  /* r y q de UNIQUAC a partir de los R y Q del UNIFAC original */
  function rq(key) {
    var g = grupos(key, "U");
    if (!g) return null;
    var S = UNIFAC_DATOS.UNIFAC.SUB, r = 0, q = 0;
    for (var k in g) { r += g[k] * S[k][2]; q += g[k] * S[k][3]; }
    return { r: r, q: q };
  }

  /* ¿Tiene el par todos los parámetros de interacción necesarios? */
  function unifacDisponible(k1, k2, version) {
    var g1 = grupos(k1, version), g2 = grupos(k2, version);
    if (!g1 || !g2) return false;
    var T = tablas(version), mains = {};
    [g1, g2].forEach(function (g) { for (var k in g) { if (!T.SUB[k]) return; mains[T.SUB[k][1]] = true; } });
    var ms = Object.keys(mains);
    for (var i = 0; i < ms.length; i++) for (var j = 0; j < ms.length; j++) {
      if (i !== j && T.A[ms[i] + "|" + ms[j]] === undefined) return false;
    }
    for (var a in g1) if (!T.SUB[a]) return false;
    for (var b in g2) if (!T.SUB[b]) return false;
    return true;
  }

  /* ln γ con UNIFAC (version "U") o UNIFAC Dortmund ("D") */
  function lnGammaUNIFAC(keys, x, T, version) {
    var Tb = tablas(version), S = Tb.SUB, D = version === "D";
    var gs = keys.map(function (k) { return grupos(k, version); });
    var n = keys.length, i, k, m;
    // lista de subgrupos presentes
    var subs = [];
    gs.forEach(function (g) { for (var s in g) if (subs.indexOf(+s) < 0) subs.push(+s); });
    var Rk = subs.map(function (s) { return S[s][2]; }), Qk = subs.map(function (s) { return S[s][3]; });
    var main = subs.map(function (s) { return S[s][1]; });
    var nu = gs.map(function (g) { return subs.map(function (s) { return g[s] || 0; }); });
    var psi = subs.map(function (_, a) { return subs.map(function (_, b) {
      if (main[a] === main[b]) return 1;
      var p = Tb.A[main[a] + "|" + main[b]];
      if (p === undefined) throw new Error("err.act.unifacpar");
      return D ? Math.exp(-(p[0] + p[1] * T + p[2] * T * T) / T) : Math.exp(-p / T);
    }); });
    // combinatorial
    var r = nu.map(function (v) { var s = 0; v.forEach(function (c, a) { s += c * Rk[a]; }); return s; });
    var q = nu.map(function (v) { var s = 0; v.forEach(function (c, a) { s += c * Qk[a]; }); return s; });
    var sx = function (f) { var s = 0; for (var j = 0; j < n; j++) s += x[j] * f(j); return s; };
    var sr = sx(function (j) { return r[j]; }), sq = sx(function (j) { return q[j]; });
    var sr34 = sx(function (j) { return Math.pow(r[j], 0.75); });
    var lnC = [];
    for (i = 0; i < n; i++) {
      var V = r[i] / sr, F = q[i] / sq;
      var Vp = D ? Math.pow(r[i], 0.75) / sr34 : V;
      lnC.push(1 - Vp + Math.log(Vp) - 5 * q[i] * (1 - V / F + Math.log(V / F)));
    }
    // residual
    function lnGk(X) {
      var tot = 0; X.forEach(function (v) { tot += v; });
      var th = X.map(function (v, a) { return v / tot * Qk[a]; }), st = 0;
      th.forEach(function (v) { st += v; });
      th = th.map(function (v) { return v / st; });
      return subs.map(function (_, a) {
        var s1 = 0, s2 = 0;
        for (m = 0; m < subs.length; m++) s1 += th[m] * psi[m][a];
        for (m = 0; m < subs.length; m++) {
          var den = 0;
          for (var nn = 0; nn < subs.length; nn++) den += th[nn] * psi[nn][m];
          s2 += th[m] * psi[a][m] / den;
        }
        return Qk[a] * (1 - Math.log(s1) - s2);
      });
    }
    var Xmix = subs.map(function (_, a) { var s = 0; for (var j = 0; j < n; j++) s += x[j] * nu[j][a]; return s; });
    var Gm = lnGk(Xmix), out = [];
    for (i = 0; i < n; i++) {
      var Gi = lnGk(nu[i].map(function (v) { return v; }));
      var lr = 0;
      for (k = 0; k < subs.length; k++) if (nu[i][k]) lr += nu[i][k] * (Gm[k] - Gi[k]);
      out.push(lnC[i] + lr);
    }
    return out;
  }

  /* Volumen molar de líquido [cm³/mol] a 298,15 K para Wilson (desde PC-SAFT;
     si el compuesto no es líquido a 298,15 K se usa su T de ebullición normal) */
  var CACHE_V = {};
  function Vliq(key) {
    if (CACHE_V[key]) return CACHE_V[key];
    var c = PCSAFT.LIB[key];
    var T = 298.15, P = PCSAFT.psatC(c, T);
    if (!(P < 101325)) {   // gas a 298 K: tomar T de ebullición normal aproximada
      var lo = 50, hi = 298.15;
      for (var it = 0; it < 50; it++) { var mid = (lo + hi) / 2, pm = PCSAFT.psatC(c, mid); if (pm > 101325 || !isFinite(pm)) hi = mid; else lo = mid; }
      T = lo; P = 101325;
    } else P = 101325;
    var rho = PCSAFT.densLiqC(c, T, P);
    CACHE_V[key] = c.M / rho * 1000;
    return CACHE_V[key];
  }

  var MODELOS = {
    margules1: { n: 1, pars: ["A"], predictivo: false },
    margules2: { n: 2, pars: ["A12", "A21"], predictivo: false },
    vanlaar: { n: 2, pars: ["A12", "A21"], predictivo: false },
    wilson: { n: 2, pars: ["a12", "a21"], unidades: "K", predictivo: false },
    nrtl: { n: 2, pars: ["b12", "b21"], unidades: "K", extra: "alfa", predictivo: false },
    uniquac: { n: 2, pars: ["a12", "a21"], unidades: "K", predictivo: false },
    unifac: { n: 0, pars: [], predictivo: true, version: "U" },
    unifacdo: { n: 0, pars: [], predictivo: true, version: "D" }
  };

  /* ln γ1, ln γ2 para un binario.
     sis: { k1, k2, modelo, p: [params], alfa } */
  function lnGamma(sis, x1, T) {
    var x2 = 1 - x1, p = sis.p || [], m = sis.modelo;
    if (m === "margules1") return [p[0] * x2 * x2, p[0] * x1 * x1];
    if (m === "margules2") return [x2 * x2 * (p[0] + 2 * (p[1] - p[0]) * x1), x1 * x1 * (p[1] + 2 * (p[0] - p[1]) * x2)];
    if (m === "vanlaar") {
      var A12 = p[0], A21 = p[1];
      if (A12 === 0 || A21 === 0) return [0, 0];
      var d = A12 * x1 + A21 * x2;
      return [A12 * Math.pow(A21 * x2 / d, 2), A21 * Math.pow(A12 * x1 / d, 2)];
    }
    if (m === "wilson") {
      var V1 = Vliq(sis.k1), V2 = Vliq(sis.k2);
      var L12 = V2 / V1 * Math.exp(-p[0] / T), L21 = V1 / V2 * Math.exp(-p[1] / T);
      var s1 = x1 + x2 * L12, s2 = x2 + x1 * L21, b = L12 / s1 - L21 / s2;
      return [-Math.log(s1) + x2 * b, -Math.log(s2) - x1 * b];
    }
    if (m === "nrtl") {
      var al = sis.alfa === undefined ? 0.3 : sis.alfa;
      var t12 = p[0] / T, t21 = p[1] / T, G12 = Math.exp(-al * t12), G21 = Math.exp(-al * t21);
      var u = x1 + x2 * G21, v = x2 + x1 * G12;
      return [x2 * x2 * (t21 * Math.pow(G21 / u, 2) + t12 * G12 / (v * v)),
              x1 * x1 * (t12 * Math.pow(G12 / v, 2) + t21 * G21 / (u * u))];
    }
    if (m === "uniquac") {
      var a = rq(sis.k1), b2 = rq(sis.k2);
      if (!a || !b2) throw new Error("err.act.rq");
      var e1 = 1e-12, xa = Math.min(Math.max(x1, e1), 1 - e1);
      var r = [a.r, b2.r], q = [a.q, b2.q], x = [xa, 1 - xa], z = 10;
      var tau = [[1, Math.exp(-p[0] / T)], [Math.exp(-p[1] / T), 1]];
      var sr = x[0] * r[0] + x[1] * r[1], sq = x[0] * q[0] + x[1] * q[1];
      var phi = [x[0] * r[0] / sr, x[1] * r[1] / sr], th = [x[0] * q[0] / sq, x[1] * q[1] / sq];
      var l = [z / 2 * (r[0] - q[0]) - (r[0] - 1), z / 2 * (r[1] - q[1]) - (r[1] - 1)];
      var sxl = x[0] * l[0] + x[1] * l[1], out = [];
      for (var i = 0; i < 2; i++) {
        var comb = Math.log(phi[i] / x[i]) + z / 2 * q[i] * Math.log(th[i] / phi[i]) + l[i] - phi[i] / x[i] * sxl;
        var st = th[0] * tau[0][i] + th[1] * tau[1][i], s2 = 0;
        for (var j = 0; j < 2; j++) s2 += th[j] * tau[i][j] / (th[0] * tau[0][j] + th[1] * tau[1][j]);
        out.push(comb + q[i] * (1 - Math.log(st) - s2));
      }
      return out;
    }
    if (m === "unifac" || m === "unifacdo") {
      var e = 1e-12, xx = Math.min(Math.max(x1, e), 1 - e);
      return lnGammaUNIFAC([sis.k1, sis.k2], [xx, 1 - xx], T, MODELOS[m].version);
    }
    throw new Error("err.act.model");
  }

  /* P^sat [Pa] por Antoine con los parámetros del NIST WebBook
     (eos-antoine-datos.js). Cuando un compuesto tiene varias filas, se
     promedia ln P con pesos que favorecen las filas más angostas que
     contienen T y que bajan suavemente a cero en sus bordes, para que
     P^sat(T) sea continua. Fuera de todas las filas se extrapola con la
     más cercana. */
  function antoineInfo(key) {
    var d = typeof ANTOINE_NIST !== "undefined" && ANTOINE_NIST[key];
    if (!d) return null;
    var lo = Infinity, hi = -Infinity;
    d.r.forEach(function (r) { lo = Math.min(lo, r[0]); hi = Math.max(hi, r[1]); });
    return { cas: d.cas, filas: d.r, Tmin: lo, Tmax: hi };
  }
  function psatAntoine(key, T) {
    var d = ANTOINE_NIST[key], sw = 0, s = 0;
    for (var i = 0; i < d.r.length; i++) {
      var r = d.r[i], an = r[1] - r[0], dd = Math.min(T - r[0], r[1] - T), w;
      if (dd > 0) { var u = Math.min(dd / 5, 1); w = 1e-4 + u * u * (3 - 2 * u); }
      else w = 1e-4 * Math.exp(dd / 2);
      w /= an * an;
      if (!(T + r[4] > 0)) continue;
      sw += w; s += w * (r[2] - r[3] / (T + r[4]));
    }
    return sw > 0 ? 1e5 * Math.pow(10, s / sw) : NaN;
  }
  /* Fuente de P^sat que se usa para un compuesto: "antoine" si se pidió
     y hay datos; si no, "pcsaft". */
  function fuente(key, pedida) { return pedida !== "pcsaft" && antoineInfo(key) ? "antoine" : "pcsaft"; }
  var CACHE_P = {};
  function psat(key, T, pedida) {
    var f = fuente(key, pedida), id = f + key + "@" + T;
    if (CACHE_P[id] !== undefined) return CACHE_P[id];
    var P = f === "antoine" ? psatAntoine(key, T) : PCSAFT.psatC(PCSAFT.LIB[key], T);
    if (Object.keys(CACHE_P).length > 20000) CACHE_P = {};
    CACHE_P[id] = P;
    return P;
  }
  /* Compuestos del sistema cuya P^sat Antoine se extrapoló en [Tlo, Thi] */
  function extrapolados(sis, Tlo, Thi) {
    var out = [];
    [sis.k1, sis.k2].forEach(function (k) {
      if (fuente(k, sis.psat) !== "antoine") return;
      var a = antoineInfo(k);
      if (Tlo < a.Tmin - 2 || Thi > a.Tmax + 2) out.push({ k: k, Tmin: a.Tmin, Tmax: a.Tmax });
    });
    return out;
  }
  function limpiarCache() { CACHE_P = {}; CACHE_V = {}; }

  function burbujaP(sis, x1, T) {
    var g = lnGamma(sis, x1, T), P1 = psat(sis.k1, T, sis.psat), P2 = psat(sis.k2, T, sis.psat);
    if (!isFinite(P1) || !isFinite(P2)) return null;
    var a = x1 * Math.exp(g[0]) * P1, b = (1 - x1) * Math.exp(g[1]) * P2, P = a + b;
    return { P: P, y1: a / P, g: [Math.exp(g[0]), Math.exp(g[1])] };
  }

  /* Temperatura de burbuja a P: secante en ln P */
  function burbujaT(sis, x1, P, Tg) {
    var f = function (T) { var b = burbujaP(sis, x1, T); return b ? Math.log(b.P / P) : NaN; };
    var T0 = Tg || 350, f0 = f(T0), T1 = T0 + 2, f1 = f(T1);
    for (var it = 0; it < 60; it++) {
      if (!isFinite(f0) || !isFinite(f1)) return null;
      if (f1 === f0) break;
      if (Math.abs(f1) < 1e-9) break;
      var T2 = T1 - f1 * (T1 - T0) / (f1 - f0);
      if (!isFinite(T2)) return null;
      if (Math.abs(T2 - T1) < 1e-8) { T1 = T2; f1 = f(T1); break; }
      if (Math.abs(T2 - T1) > 40) T2 = T1 + (T2 > T1 ? 40 : -40);
      T0 = T1; f0 = f1; T1 = T2; f1 = f(T1);
    }
    if (!(Math.abs(f1) < 1e-7)) return null;
    var b = burbujaP(sis, x1, T1);
    return { T: T1, y1: b.y1, g: b.g };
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

  function validar(sis) {
    if (!PCSAFT.LIB[sis.k1] || !PCSAFT.LIB[sis.k2]) throw new Error("err.act.comp");
    if (sis.k1 === sis.k2) throw new Error("err.pc.same");
    var M = MODELOS[sis.modelo];
    if (!M) throw new Error("err.act.model");
    if (M.predictivo && !unifacDisponible(sis.k1, sis.k2, M.version)) throw new Error("err.act.unifac");
    if (sis.modelo === "uniquac" && (!rq(sis.k1) || !rq(sis.k2))) throw new Error("err.act.rq");
    for (var i = 0; i < M.n; i++) if (!isFinite(sis.p[i])) throw new Error("err.act.par");
  }

  function pxy(sis, T, n) {
    validar(sis); n = n || 50;
    var xs = malla(n), out = { x: [], y: [], P: [], g1: [], g2: [] };
    xs.forEach(function (x) {
      var b = burbujaP(sis, x, T);
      if (!b) return;
      out.x.push(x); out.y.push(b.y1); out.P.push(b.P); out.g1.push(b.g[0]); out.g2.push(b.g[1]);
    });
    if (out.x.length < 3) return { error: "err.act.psat" };
    out.az = azeotropo(out.x, out.y, out.P); out.T = T; out.completo = out.x.length === n + 1;
    out.ext = extrapolados(sis, T, T);
    return out;
  }

  function txy(sis, P, n) {
    validar(sis); n = n || 50;
    var xs = malla(n), out = { x: [], y: [], T: [], g1: [], g2: [] }, Tg = null;
    for (var i = n; i >= 0; i--) {
      var b = null, gs = Tg ? [Tg, Tg - 10, Tg + 10, 350, 300, 400] : [350, 300, 250, 400, 200, 450];
      for (var j = 0; j < gs.length && !b; j++) b = burbujaT(sis, xs[i], P, gs[j]);
      if (!b) continue;
      out.x.unshift(xs[i]); out.y.unshift(b.y1); out.T.unshift(b.T); out.g1.unshift(b.g[0]); out.g2.unshift(b.g[1]);
      Tg = b.T;
    }
    if (out.x.length < 3) return { error: "err.act.psat" };
    out.az = azeotropo(out.x, out.y, out.T); out.P = P; out.completo = out.x.length === n + 1;
    out.ext = extrapolados(sis, Math.min.apply(null, out.T), Math.max.apply(null, out.T));
    return out;
  }

  /* -------- Ajuste de parámetros binarios a datos VLE --------
     datos: filas { T [K], P [Pa], x1, y1 (opcional) }.
     Residuos: (P_calc − P_exp)/P_exp y (y1_calc − y1_exp) en cada punto, con
     P_calc e y1_calc de la burbuja a (T, x1). Levenberg-Marquardt sobre los
     parámetros (sin transformar). */
  function ajustar(sis, datos, p0) {
    var M = MODELOS[sis.modelo];
    if (!M || M.predictivo) throw new Error("err.act.nofit");
    var filas = datos.filter(function (d) { return d.T > 0 && d.P > 0 && d.x1 >= 0 && d.x1 <= 1; });
    var nres = 0; filas.forEach(function (d) { nres += isFinite(d.y1) ? 2 : 1; });
    if (nres < M.n + 1) throw new Error("err.fit.pocos");
    var base = { k1: sis.k1, k2: sis.k2, modelo: sis.modelo, alfa: sis.alfa, psat: sis.psat };
    function res(p) {
      var s = Object.assign({}, base, { p: p }), r = [];
      for (var i = 0; i < filas.length; i++) {
        var d = filas[i], b;
        try { b = burbujaP(s, d.x1, d.T); } catch (e) { return null; }
        if (!b || !isFinite(b.P)) return null;
        r.push((b.P - d.P) / d.P);
        if (isFinite(d.y1)) r.push(b.y1 - d.y1);
      }
      return r;
    }
    var suma = function (r) { var s = 0; r.forEach(function (v) { s += v * v; }); return s; };
    // partida: la que se da, o una malla gruesa
    var esc = M.unidades === "K" ? [-300, 0, 300, 800] : [-1, 0, 0.5, 1.5];
    var cands = p0 && p0.every(isFinite) ? [p0.slice()] : [];
    if (M.n === 1) esc.forEach(function (a) { cands.push([a]); });
    else esc.forEach(function (a) { esc.forEach(function (b) { cands.push([a, b]); }); });
    var mejor = null;
    cands.forEach(function (c) { var r = res(c); if (r && (!mejor || suma(r) < mejor.S)) mejor = { p: c, r: r, S: suma(r) }; });
    if (!mejor) throw new Error("err.fit.inicio");
    var p = mejor.p.slice(), r = mejor.r, S = mejor.S, lam = 1e-3, it = 0;
    for (it = 1; it <= 200; it++) {
      var J = [];
      for (var j = 0; j < M.n; j++) {
        var h = 1e-6 * Math.max(1, Math.abs(p[j])), pj = p.slice(); pj[j] += h;
        var rj = res(pj);
        if (!rj) { pj[j] -= 2 * h; rj = res(pj); h = -h; }
        if (!rj) break;
        J.push(rj.map(function (v, i) { return (v - r[i]) / h; }));
      }
      if (J.length < M.n) break;
      var A = [], g = [];
      for (var a2 = 0; a2 < M.n; a2++) {
        A.push([]); var gg = 0;
        for (var b2 = 0; b2 < M.n; b2++) { var s = 0; for (var i = 0; i < r.length; i++) s += J[a2][i] * J[b2][i]; A[a2].push(s); }
        for (i = 0; i < r.length; i++) gg += J[a2][i] * r[i];
        g.push(-gg);
      }
      var aceptado = false;
      for (var k = 0; k < 15; k++) {
        var d;
        if (M.n === 1) d = [g[0] / (A[0][0] * (1 + lam) + 1e-300)];
        else {
          var a11 = A[0][0] * (1 + lam), a22 = A[1][1] * (1 + lam), det = a11 * a22 - A[0][1] * A[1][0];
          d = [(g[0] * a22 - A[0][1] * g[1]) / det, (a11 * g[1] - A[1][0] * g[0]) / det];
        }
        var pn = p.map(function (v, q) { return v + d[q]; }), rn = res(pn);
        if (rn && suma(rn) < S) {
          var mej = (S - suma(rn)) / S;
          p = pn; r = rn; S = suma(rn); lam = Math.max(lam / 3, 1e-9); aceptado = true;
          if (mej < 1e-10) it = 1e9;
          break;
        }
        lam *= 5;
      }
      if (!aceptado) break;
    }
    var rP = [], rY = [], ip = 0;
    filas.forEach(function (dd) { rP.push(r[ip++]); if (isFinite(dd.y1)) rY.push(r[ip++]); });
    var prom = function (v) { if (!v.length) return null; var s = 0; v.forEach(function (x) { s += Math.abs(x); }); return s / v.length; };
    var sF = Object.assign({}, base, { p: p });
    return {
      ext: extrapolados(base, Math.min.apply(null, filas.map(function (q) { return q.T; })), Math.max.apply(null, filas.map(function (q) { return q.T; }))),
      p: p, aadP: 100 * prom(rP), aadY: rY.length ? prom(rY) : null, S: S,
      puntos: filas.map(function (dd) { var b = burbujaP(sF, dd.x1, dd.T); return { T: dd.T, x1: dd.x1, Pexp: dd.P, Pcalc: b.P, yexp: dd.y1, ycalc: b.y1 }; })
    };
  }

  return {
    MODELOS: MODELOS, GRUPOS: GRUPOS, antoineInfo: antoineInfo, psatAntoine: psatAntoine, fuente: fuente, extrapolados: extrapolados, grupos: grupos, rq: rq, unifacDisponible: unifacDisponible,
    lnGamma: lnGamma, lnGammaUNIFAC: lnGammaUNIFAC, Vliq: Vliq, psat: psat, limpiarCache: limpiarCache,
    burbujaP: burbujaP, burbujaT: burbujaT, txy: txy, pxy: pxy, ajustar: ajustar
  };
})();
