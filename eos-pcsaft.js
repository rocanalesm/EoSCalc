/* EoSCalc — Motor PC-SAFT / PC-SAFT engine

   PC-SAFT de Gross y Sadowski con asociación 2B, para compuestos puros y
   mezclas binarias. Portado de la calculadora de destilación (v27), donde
   se ajustó y validó contra datos NIST de etanol, agua y congéneres.

   a_res = a_hc + a_disp + a_assoc   (por molécula, en unidades de kT)

   Referencias:
   - Gross J., Sadowski G., Ind. Eng. Chem. Res. 40 (2001) 1244. (cadena dura y dispersión)
   - Gross J., Sadowski G., Ind. Eng. Chem. Res. 41 (2002) 5510. (asociación; etanol, metanol)
   - Cameretti L. F., Sadowski G., Chem. Eng. Process. 47 (2008) 1018. (agua, con σ(T))
   - Kleiner M., Sadowski G., J. Phys. Chem. C 111 (2007) 15544. (asociación inducida)
   - Esper T., Bauer G., Rehner P., Gross J., Ind. Eng. Chem. Res. 62 (2023) 15300. (alcoholes C3 a C5)

   Unidades internas: densidad numérica rho en 1/Å³, T en K, P en Pa.
   Este archivo no toca el DOM: lo usan eos-pcsaft-ui.js y las pruebas.
*/

var PCSAFT = (function () {
  var KB = 1.380649e-23, NA = 6.02214076e23, PI = Math.PI, RG = KB * NA;
  var TREF = 351.15;   // temperatura de referencia de los kij(T) = a + b (T - TREF)

  /* Parámetros de componente puro.
     m: segmentos; s: σ [Å]; e: ε/k [K]; eAB: εAB/k [K]; kAB: κAB; M: g/mol.
     sT: σ del agua depende de T (Cameretti y Sadowski 2008).
     ind: polar sin autoasociación; se asocia con alcoholes y agua por
     asociación inducida (Kleiner y Sadowski 2007). */
  var LIB = {
    etanol: { key: "etanol", name: ["Etanol", "Ethanol"], formula: "C2H6O", M: 46.069,
      m: 2.3827, s: 3.1771, e: 198.24, eAB: 2653.4, kAB: 0.032384, ref: "Gross y Sadowski (2002)" },
    metanol: { key: "metanol", name: ["Metanol", "Methanol"], formula: "CH4O", M: 32.042,
      m: 1.5255, s: 3.2300, e: 188.90, eAB: 2899.5, kAB: 0.035176, ref: "Gross y Sadowski (2002)" },
    // el artículo imprime κAB = 0,45090; el valor correcto es 0,04509 (errata)
    agua: { key: "agua", name: ["Agua", "Water"], formula: "H2O", M: 18.015,
      m: 0.06687 * 18.015, sT: true, e: 353.9449, eAB: 2425.6714, kAB: 0.04509, ref: "Cameretti y Sadowski (2008)" },
    acetaldehido: { key: "acetaldehido", name: ["Acetaldehído", "Acetaldehyde"], formula: "C2H4O", M: 44.053,
      m: 1.9132, s: 3.3536, e: 287.22, eAB: 0, kAB: 0, ind: true, ref: "ajuste a NIST TDE (sin dipolo)" },
    acetato: { key: "acetato", name: ["Acetato de etilo", "Ethyl acetate"], formula: "C4H8O2", M: 88.106,
      m: 3.5375, s: 3.3079, e: 230.80, eAB: 0, kAB: 0, ind: true, ref: "Gross y Sadowski (2001)" },
    furfural: { key: "furfural", name: ["Furfural", "Furfural"], formula: "C5H4O2", M: 96.085,
      m: 3.4033, s: 3.2341, e: 300.88, eAB: 0, kAB: 0, ind: true, ref: "ajuste a NIST TDE (sin dipolo)" },
    propanol: { key: "propanol", name: ["1-Propanol", "1-Propanol"], formula: "C3H8O", M: 60.096,
      m: 3.64801, s: 3.01354, e: 213.86818, eAB: 1980.96875, kAB: 0.03853, ref: "Esper y col. (2023)" },
    isobutanol: { key: "isobutanol", name: ["Isobutanol", "Isobutanol"], formula: "C4H10O", M: 74.123,
      m: 3.26364, s: 3.38398, e: 238.57137, eAB: 2370.71658, kAB: 0.00677, ref: "Esper y col. (2023)" },
    isoamilico: { key: "isoamilico", name: ["Alcohol isoamílico", "Isoamyl alcohol"], formula: "C5H12O", M: 88.150,
      m: 3.18136, s: 3.62362, e: 258.53327, eAB: 2593.30289, kAB: 0.00381, ref: "Esper y col. (2023)" },
    amilico: { key: "amilico", name: ["1-Pentanol", "1-Pentanol"], formula: "C5H12O", M: 88.150,
      m: 2.88784, s: 3.73187, e: 260.46563, eAB: 2649.13909, kAB: 0.00539, ref: "Esper y col. (2023)" }
  };
  var ORDEN = ["etanol", "metanol", "agua", "propanol", "isobutanol", "isoamilico", "amilico",
               "acetaldehido", "acetato", "furfural"];

  /* kij binarios ajustados a datos NIST: kij(T) = a + b (T - 351,15 K).
     Etanol-agua: ajuste propio de la calculadora de destilación.
     Trazas: [con etanol, con agua, pendiente del de agua]. */
  var TKIJ = {
    acetaldehido: [-0.0549, -0.023, 0.000467], acetato: [-0.0108, -0.0531, 0.000198],
    furfural: [0.0167, 0.0082, 4.8e-05], propanol: [0.0012, -0.0158, 0.00033],
    isobutanol: [0.0029, -0.0013], isoamilico: [0.0128, 0.0011, 0.000338],
    amilico: [0.0151, 0.0016, 0.000385], metanol: [0.005, -0.065]
  };

  /* kij por defecto del par: { a, b, ajustado } (b en 1/K) */
  function kijPar(k1, k2) {
    if (k1 === k2) return { a: 0, b: 0, ajustado: true };
    var par = [k1, k2].sort().join("|");
    if (par === "agua|etanol") return { a: -0.0407, b: 0.00028, ajustado: true };
    var otro = null, con = null;
    if (k1 === "etanol" || k1 === "agua") { con = k1; otro = k2; }
    else if (k2 === "etanol" || k2 === "agua") { con = k2; otro = k1; }
    if (otro && TKIJ[otro]) {
      var kt = TKIJ[otro];
      return con === "etanol" ? { a: kt[0], b: 0, ajustado: true }
                              : { a: kt[1], b: kt[2] || 0, ajustado: true };
    }
    return { a: 0, b: 0, ajustado: false };
  }

  var A0 = [0.9105631445, 0.6361281449, 2.6861347891, -26.547362491, 97.759208784, -159.59154087, 91.297774084];
  var A1 = [-0.3084016918, 0.1860531159, -2.5030047259, 21.419793629, -65.255885330, 83.318680481, -33.746922930];
  var A2 = [-0.0906148351, 0.4527842806, 0.5962700728, -1.7241829131, -4.1302112531, 13.776631870, -8.6728470368];
  var B0 = [0.7240946941, 2.2382791861, -4.0025849485, -21.003576815, 26.855641363, 206.55133841, -355.60235612];
  var B1 = [-0.5755498075, 0.6995095521, 3.8925673390, -17.215471648, 192.67226447, -161.82646165, -165.20769346];
  var B2 = [0.0976883116, -0.2557574982, -9.1558561530, 20.642075974, -38.804430052, 93.626774077, -29.666905585];

  function sigma(c, T) {
    return c.sT ? 2.7927 + 10.11 * Math.exp(-0.01775 * T) - 1.417 * Math.exp(-0.01146 * T) : c.s;
  }
  function diam(c, T) { return sigma(c, T) * (1 - 0.12 * Math.exp(-3 * c.e / T)); }

  /* Energía de Helmholtz residual reducida a_res/(NkT).
     comps: registros de LIB; kij: matriz n×n de números (ya evaluada a T). */
  function ares(rho, T, x, comps, kij) {
    var n = comps.length, i, j, q, k;
    var sg = comps.map(function (c) { return sigma(c, T); });
    var d = comps.map(function (c, i) { return sg[i] * (1 - 0.12 * Math.exp(-3 * c.e / T)); });
    var mb = 0, z = [0, 0, 0, 0];
    for (i = 0; i < n; i++) {
      mb += x[i] * comps[i].m;
      for (q = 0; q < 4; q++) z[q] += PI / 6 * rho * x[i] * comps[i].m * Math.pow(d[i], q);
    }
    var eta = z[3], om = 1 - eta;
    var ahs = (3 * z[1] * z[2] / om + Math.pow(z[2], 3) / (z[3] * om * om)
              + (Math.pow(z[2], 3) / (z[3] * z[3]) - z[0]) * Math.log(om)) / z[0];
    function g(i, j) {
      var dd = d[i] * d[j] / (d[i] + d[j]);
      return 1 / om + dd * 3 * z[2] / (om * om) + dd * dd * 2 * z[2] * z[2] / (om * om * om);
    }
    var ahc = mb * ahs;
    for (i = 0; i < n; i++) ahc -= x[i] * (comps[i].m - 1) * Math.log(g(i, i));

    var m2es3 = 0, m2e2s3 = 0;
    for (i = 0; i < n; i++) for (j = 0; j < n; j++) {
      var sij = (sg[i] + sg[j]) / 2;
      var eij = Math.sqrt(comps[i].e * comps[j].e) * (1 - kij[i][j]);
      var w = x[i] * x[j] * comps[i].m * comps[j].m * sij * sij * sij;
      m2es3 += w * eij / T; m2e2s3 += w * (eij / T) * (eij / T);
    }
    var c1 = (mb - 1) / mb, c2 = c1 * (mb - 2) / mb, I1 = 0, I2 = 0;
    for (k = 0; k < 7; k++) {
      var ek = Math.pow(eta, k);
      I1 += (A0[k] + c1 * A1[k] + c2 * A2[k]) * ek;
      I2 += (B0[k] + c1 * B1[k] + c2 * B2[k]) * ek;
    }
    var C1 = 1 / (1 + mb * (8 * eta - 2 * eta * eta) / Math.pow(om, 4)
      + (1 - mb) * (20 * eta - 27 * eta * eta + 12 * Math.pow(eta, 3) - 2 * Math.pow(eta, 4)) / Math.pow(om * (2 - eta), 2));
    var adisp = -2 * PI * rho * I1 * m2es3 - PI * rho * mb * C1 * I2 * m2e2s3;

    /* Asociación 2B: un sitio dador y uno aceptor por molécula, X_A = X_B.
       Reglas CR-1. Un polar (ind) no se asocia consigo ni con otro polar;
       con un asociante usa la mitad de la energía y el mismo κ. */
    var D = [], asocia = false;
    for (i = 0; i < n; i++) {
      D.push([]);
      for (j = 0; j < n; j++) {
        var ci = comps[i], cj = comps[j];
        if ((ci.ind && cj.ind) || (!ci.ind && !ci.eAB) || (!cj.ind && !cj.eAB)) { D[i].push(0); continue; }
        var s2 = (sg[i] + sg[j]) / 2, eAB = (ci.eAB + cj.eAB) / 2;
        var ki = ci.ind ? cj.kAB : ci.kAB, kj = cj.ind ? ci.kAB : cj.kAB;
        D[i].push(g(i, j) * Math.sqrt(ki * kj) * Math.pow(Math.sqrt(sg[i] * sg[j]) / s2, 3)
                  * s2 * s2 * s2 * (Math.exp(eAB / T) - 1));
        if (D[i][j] > 0) asocia = true;
      }
    }
    var aas = 0;
    if (asocia) {
      var X = comps.map(function () { return 0.5; });
      for (var it = 0; it < 400; it++) {
        var err = 0, Xn = [];
        for (i = 0; i < n; i++) {
          var s = 0;
          for (j = 0; j < n; j++) s += x[j] * X[j] * D[i][j];
          Xn.push(1 / (1 + rho * s));
        }
        for (i = 0; i < n; i++) { err += Math.abs(Xn[i] - X[i]); X[i] = (X[i] + Xn[i]) / 2; }
        if (err < 1e-14) break;
      }
      for (i = 0; i < n; i++) if (x[i] > 0) aas += x[i] * 2 * (Math.log(X[i]) - X[i] / 2 + 0.5);
    }
    return ahc + adisp + aas;
  }

  /* Matriz kij a la temperatura T a partir de { a, b } por par */
  function kijMatriz(par, n, T) {
    var M = [];
    for (var i = 0; i < n; i++) {
      M.push([]);
      for (var j = 0; j < n; j++) M[i].push(i === j || !par ? 0 : par.a + (par.b || 0) * (T - TREF));
    }
    return M;
  }

  function Zde(rho, T, x, comps, K) {
    var h = rho * 1e-5;
    return 1 + rho * (ares(rho + h, T, x, comps, K) - ares(rho - h, T, x, comps, K)) / (2 * h);
  }
  function Pde(rho, T, x, comps, K) { return Zde(rho, T, x, comps, K) * rho * KB * T * 1e30; }

  /* Densidad numérica [1/Å³] en la rama pedida (líquido o vapor), por Newton */
  function densidad(T, P, x, comps, K, liquido) {
    var f = 0;
    comps.forEach(function (c, i) { f += PI / 6 * x[i] * c.m * Math.pow(diam(c, T), 3); });
    var rho = liquido ? 0.5 / f : P / (KB * T * 1e30);
    for (var it = 0; it < 120; it++) {
      var p = Pde(rho, T, x, comps, K), h = rho * 1e-4;
      var dp = (Pde(rho + h, T, x, comps, K) - Pde(rho - h, T, x, comps, K)) / (2 * h);
      var paso = (p - P) / dp;
      if (!(dp > 0)) paso = liquido ? -rho * 0.05 : rho * 0.3;   // zona inestable: empujar a la rama pedida
      var lim = rho * 0.3;
      if (Math.abs(paso) > lim) paso = (paso > 0 ? 1 : -1) * lim;
      rho -= paso;
      if (Math.abs(paso) < rho * 1e-11) break;
    }
    return rho;
  }

  /* ln φ_i de cada componente, por derivada numérica de n·a_res a T y V constantes */
  function lnphi(T, P, x, comps, K, liquido) {
    var rho = densidad(T, P, x, comps, K, liquido);
    var Z = P / (rho * KB * T * 1e30), n = comps.length, out = [];
    var F = function (nn) {
      var nt = 0; nn.forEach(function (v) { nt += v; });
      return nt * ares(rho * nt, T, nn.map(function (v) { return v / nt; }), comps, K);
    };
    if (n === 1) {
      out.push(ares(rho, T, [1], comps, K) + Z - 1 - Math.log(Z));
    } else {
      for (var i = 0; i < n; i++) {
        var h = 1e-5, a = x.slice(), b = x.slice(); a[i] += h; b[i] -= h;
        out.push((F(a) - F(b)) / (2 * h) - Math.log(Z));
      }
    }
    return { lnphi: out, rho: rho, Z: Z };
  }

  function comp(key) {
    var c = LIB[key];
    if (!c) throw new Error("pcsaft: compuesto desconocido " + key);
    return c;
  }

  /* Propiedades de una fase de compuesto puro a (T, rho) */
  function propsFase(c, T, P, rho) {
    var K = [[0]], cs = [c];
    var a = ares(rho, T, [1], cs, K);
    var Z = P / (rho * KB * T * 1e30);
    var hT = T * 1e-5;
    var dadT = (ares(rho, T + hT, [1], cs, K) - ares(rho, T - hT, [1], cs, K)) / (2 * hT);
    var lnf = a + Z - 1 - Math.log(Z);
    var HR = (-T * dadT + Z - 1) * RG * T;          // J/mol
    var GR = lnf * RG * T;                           // J/mol
    var Vm = 1 / (rho * 1e30 / NA);                  // m³/mol
    return { rho: rho, Z: Z, Vm: Vm, dens: c.M / 1000 / Vm, lnphi: lnf, phi: Math.exp(lnf),
             HR: HR, GR: GR, SR: (HR - GR) / T, a: a };
  }

  /* Compuesto puro a (T, P): raíces de líquido y de vapor y fase estable */
  function puro(key, T, P) {
    var c = comp(key), K = [[0]];
    var rl = densidad(T, P, [1], [c], K, true), rv = densidad(T, P, [1], [c], K, false);
    var ok = function (r) { return isFinite(r) && r > 0 && Math.abs(Pde(r, T, [1], [c], K) - P) < P * 1e-6; };
    var fases = [];
    if (ok(rl)) fases.push({ tipo: "liq", r: rl });
    if (ok(rv) && (!fases.length || Math.abs(rv - rl) > rl * 1e-6)) fases.push({ tipo: "vap", r: rv });
    if (!fases.length) return { error: "err.pc.noroot" };
    var res = fases.map(function (f) { var p = propsFase(c, T, P, f.r); p.tipo = f.tipo; return p; });
    if (res.length === 1) {
      // una sola raíz: se clasifica por la fracción de empaquetamiento
      var eta = PI / 6 * res[0].rho * c.m * Math.pow(diam(c, T), 3);
      res[0].tipo = eta > 0.25 ? "liq" : "vap";
    }
    var estable = 0;
    for (var i = 1; i < res.length; i++) if (res[i].lnphi < res[estable].lnphi) estable = i;
    res.forEach(function (p, i) { p.estable = i === estable; });
    return { comp: c, T: T, P: P, fases: res, estable: estable, eta: res.map(function (p) {
      return PI / 6 * p.rho * c.m * Math.pow(diam(c, T), 3); }) };
  }

  /* P^sat de compuesto puro por isofugacidad: P ← P·φL/φV (sustitución sucesiva) */
  function psat(key, T) {
    var c = comp(key), K = [[0]], cs = [c];
    var P = 1e5, hist = [];
    var L0 = lnphi(T, P, [1], cs, K, true);
    P = Math.min(Math.max(P * Math.exp(L0.lnphi[0]), 1), 5e8);
    for (var it = 1; it <= 500; it++) {
      var L = lnphi(T, P, [1], cs, K, true), V = lnphi(T, P, [1], cs, K, false);
      if (!isFinite(L.rho) || !isFinite(V.rho)) return { error: "err.pc.psatfail" };
      if (Math.abs(L.rho - V.rho) < L.rho * 1e-4) return { error: "err.pc.supercrit" };
      var dl = L.lnphi[0] - V.lnphi[0];
      hist.push({ it: it, P: P, lnphiL: L.lnphi[0], lnphiV: V.lnphi[0] });
      P = P * Math.exp(dl);
      if (Math.abs(dl) < 1e-10) {
        var l = propsFase(c, T, P, densidad(T, P, [1], cs, K, true));
        var v = propsFase(c, T, P, densidad(T, P, [1], cs, K, false));
        return { comp: c, T: T, P: P, liq: l, vap: v, dHvap: v.HR - l.HR, iteraciones: it, hist: hist };
      }
    }
    return { error: "err.pc.psatfail" };
  }

  /* ---------------- Mezcla binaria ---------------- */
  function preparar(k1, k2, kij) {
    var comps = [comp(k1), comp(k2)];
    var par = kij || kijPar(k1, k2);
    return { comps: comps, par: par, K: function (T) { return kijMatriz(par, 2, T); } };
  }

  /* Punto de burbuja en T a P dada: { T [K], y1 } o null si no converge */
  function burbujaT(k1, k2, x1, P, kij, Tg, ctx) {
    ctx = ctx || preparar(k1, k2, kij);
    var x = [x1, 1 - x1], y = x.slice(), cs = ctx.comps;
    var sumaK = function (T) {
      var K = ctx.K(T), L = lnphi(T, P, x, cs, K, true), S = 1;
      for (var it = 0; it < 80; it++) {
        var V = lnphi(T, P, y, cs, K, false);
        var k = [0, 1].map(function (i) { return x[i] * Math.exp(L.lnphi[i] - V.lnphi[i]); });
        var s = k[0] + k[1], yn = [k[0] / s, k[1] / s], e = Math.abs(yn[0] - y[0]);
        y = yn; S = s;
        if (e < 1e-11) break;
      }
      return Math.log(S);
    };
    var T0 = Tg, f0 = sumaK(T0), T1 = T0 + 1, f1 = sumaK(T1);
    for (var it = 0; it < 50 && Math.abs(f1) > 1e-10; it++) {
      var T2 = T1 - f1 * (T1 - T0) / (f1 - f0);
      if (!isFinite(T2) || Math.abs(T2 - T1) > 60) return null;
      T0 = T1; f0 = f1; T1 = T2; f1 = sumaK(T1);
    }
    if (!(Math.abs(f1) < 1e-7)) return null;
    if (x1 > 0 && x1 < 1 && Math.abs(y[0] - x[0]) < 1e-9) {
      // solución trivial: comprobar que las fases son distintas
      var K = ctx.K(T1);
      var rl = densidad(T1, P, x, cs, K, true), rv = densidad(T1, P, y, cs, K, false);
      if (Math.abs(rl - rv) < rl * 1e-4) return null;
    }
    return { T: T1, y1: y[0] };
  }

  /* Punto de burbuja en P a T dada: { P [Pa], y1 } o null */
  function burbujaP(k1, k2, x1, T, kij, Pg, ctx) {
    ctx = ctx || preparar(k1, k2, kij);
    var x = [x1, 1 - x1], y = x.slice(), cs = ctx.comps, K = ctx.K(T);
    var P = Pg;
    if (!P) {
      // estimación: la fugacidad del líquido casi no depende de P
      var L0 = lnphi(T, 1e5, x, cs, K, true);
      P = 1e5 * (x[0] * Math.exp(L0.lnphi[0]) + x[1] * Math.exp(L0.lnphi[1]));
    }
    for (var it = 0; it < 300; it++) {
      var L = lnphi(T, P, x, cs, K, true), V = lnphi(T, P, y, cs, K, false);
      if (Math.abs(L.rho - V.rho) < L.rho * 1e-4) return null;
      var k = [0, 1].map(function (i) { return x[i] * Math.exp(L.lnphi[i] - V.lnphi[i]); });
      var s = k[0] + k[1], yn = [k[0] / s, k[1] / s];
      var e = Math.abs(yn[0] - y[0]) + Math.abs(Math.log(s));
      y = yn; P = P * s;
      if (!isFinite(P) || P <= 0) return null;
      if (e < 1e-9) return { P: P, y1: y[0] };
    }
    return null;
  }

  function malla(n) {
    var xs = [];
    for (var i = 0; i <= n; i++) { var u = i / n; xs.push(u * u * (3 - 2 * u) * 0.5 + u * 0.5); }
    xs[0] = 0; xs[n] = 1;
    return xs;
  }

  /* Azeótropo: cambio de signo de y1 - x1 en el interior de la curva */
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

  /* Diagrama T-x-y a P constante */
  function txy(k1, k2, P, kij, n) {
    n = n || 40;
    var ctx = preparar(k1, k2, kij), xs = malla(n), out = { x: [], y: [], T: [] };
    var Tg = null;
    for (var i = n; i >= 0; i--) {   // desde el componente 1 puro
      var b = null, gs = Tg ? [Tg, Tg - 8, Tg + 8] : [350, 300, 400, 450, 250];
      for (var j = 0; j < gs.length && !b; j++) {
        try { b = burbujaT(k1, k2, xs[i], P, kij, gs[j], ctx); } catch (e) { b = null; }
        if (b && Tg && Math.abs(b.T - Tg) > 40) b = null;
      }
      if (!b) continue;
      out.x.unshift(xs[i]); out.y.unshift(b.y1); out.T.unshift(b.T); Tg = b.T;
    }
    if (out.x.length < 3) return { error: "err.pc.vlefail" };
    out.az = azeotropo(out.x, out.y, out.T);
    out.par = ctx.par; out.P = P; out.comps = ctx.comps; out.completo = out.x.length === n + 1;
    return out;
  }

  /* Diagrama P-x-y a T constante */
  function pxy(k1, k2, T, kij, n) {
    n = n || 40;
    var ctx = preparar(k1, k2, kij), xs = malla(n), out = { x: [], y: [], P: [] };
    var Pg = null;
    for (var i = 0; i <= n; i++) {
      var b = null;
      try { b = burbujaP(k1, k2, xs[i], T, kij, Pg, ctx); } catch (e) { b = null; }
      if (!b) { try { b = burbujaP(k1, k2, xs[i], T, kij, null, ctx); } catch (e) { b = null; } }
      if (!b) continue;
      out.x.push(xs[i]); out.y.push(b.y1); out.P.push(b.P); Pg = b.P;
    }
    if (out.x.length < 3) return { error: "err.pc.vlefail" };
    out.az = azeotropo(out.x, out.y, out.P);
    out.par = ctx.par; out.T = T; out.comps = ctx.comps; out.completo = out.x.length === n + 1;
    return out;
  }

  return {
    LIB: LIB, ORDEN: ORDEN, TKIJ: TKIJ, TREF: TREF,
    sigma: sigma, diam: diam, ares: ares, kijMatriz: kijMatriz, kijPar: kijPar,
    densidad: densidad, presion: Pde, lnphi: lnphi,
    puro: puro, psat: psat, burbujaT: burbujaT, burbujaP: burbujaP, txy: txy, pxy: pxy
  };
})();
