/* EoSCalc — Motor PC-SAFT / PC-SAFT engine

   PC-SAFT de Gross y Sadowski con asociación 2B, para compuestos puros y
   mezclas binarias. Portado de la calculadora de destilación (v27), donde
   se ajustó y validó contra datos NIST de etanol y agua. Los parámetros
   cubren los mismos compuestos de la base de las EoS cúbicas, salvo H2 y He.

   a_res = a_hc + a_disp + a_assoc   (por molécula, en unidades de kT)

   Referencias:
   - Gross J., Sadowski G., Ind. Eng. Chem. Res. 40 (2001) 1244. (cadena dura y dispersión)
   - Gross J., Sadowski G., Ind. Eng. Chem. Res. 41 (2002) 5510. (asociación; etanol, metanol)
   - Cameretti L. F., Sadowski G., Chem. Eng. Process. 47 (2008) 1018. (agua, con σ(T))
   - Gross J., Vrabec J., AIChE J. 52 (2006) 1194. (término dipolar)
   - Esper T., Bauer G., Rehner P., Gross J., Ind. Eng. Chem. Res. 62 (2023) 15300. (gases, refrigerantes y polares; 1-propanol)

   Unidades internas: densidad numérica rho en 1/Å³, T en K, P en Pa.
   Este archivo no toca el DOM: lo usan eos-pcsaft-ui.js y las pruebas.
*/

var PCSAFT = (function () {
  var KB = 1.380649e-23, NA = 6.02214076e23, PI = Math.PI, RG = KB * NA;
  var TREF = 351.15;   // temperatura de referencia de los kij(T) = a + b (T - TREF)

  /* Fuentes de parámetros */
  var REF = {
    G01: "Gross y Sadowski (2001)",
    G02: "Gross y Sadowski (2002)",
    C08: "Cameretti y Sadowski (2008)",
    E23: "Esper y col. (2023)"
  };

  /* Parámetros de componente puro, con la misma clave (nombre) que la base
     de compuestos de las EoS cúbicas.
     m: segmentos; s: σ [Å]; e: ε/k [K]; eAB: εAB/k [K]; kAB: κAB (esquema 2B);
     mu: momento dipolar [D] (término de Gross y Vrabec 2006); M: g/mol.
     sT: σ del agua depende de T (Cameretti y Sadowski 2008).
     Los de Esper y col. (2023) se tomaron de los archivos de parámetros de
     FeOS (github.com/feos-org/feos, parameters/pcsaft); en esos archivos la
     masa molar es la monoisotópica, y acá se usa la masa molar estándar. */
  var LIB = {
    "Metano": { M: 16.043, m: 1.0, s: 3.7039, e: 150.03, ref: REF.G01 },
    "Etano": { M: 30.07, m: 1.6069, s: 3.5206, e: 191.42, ref: REF.G01 },
    "Propano": { M: 44.096, m: 2.002, s: 3.6184, e: 208.11, ref: REF.G01 },
    "n-Butano": { M: 58.123, m: 2.3316, s: 3.7086, e: 222.88, ref: REF.G01 },
    "i-Butano": { M: 58.123, m: 2.2616, s: 3.7574, e: 216.53, ref: REF.G01 },
    "n-Pentano": { M: 72.146, m: 2.6896, s: 3.7729, e: 231.2, ref: REF.G01 },
    "n-Hexano": { M: 86.177, m: 3.0576, s: 3.7983, e: 236.77, ref: REF.G01 },
    "n-Heptano": { M: 100.203, m: 3.4831, s: 3.8049, e: 238.4, ref: REF.G01 },
    "n-Octano": { M: 114.231, m: 3.8176, s: 3.8373, e: 242.78, ref: REF.G01 },
    "n-Nonano": { M: 128.25, m: 4.2079, s: 3.8448, e: 244.51, ref: REF.G01 },
    "n-Decano": { M: 142.285, m: 4.6627, s: 3.8384, e: 243.87, ref: REF.G01 },
    "Etileno": { M: 28.05, m: 1.593, s: 3.445, e: 176.47, ref: REF.G01 },
    "Propileno": { M: 42.081, m: 1.9597, s: 3.5356, e: 207.19, ref: REF.G01 },
    "1-Buteno": { M: 56.107, m: 2.2864, s: 3.6431, e: 222.0, ref: REF.G01 },
    "Benceno": { M: 78.114, m: 2.4653, s: 3.6478, e: 287.35, ref: REF.G01 },
    "Tolueno": { M: 92.141, m: 2.8149, s: 3.7169, e: 285.69, ref: REF.G01 },
    "o-Xileno": { M: 106.167, m: 3.1362, s: 3.76, e: 291.05, ref: REF.G01 },
    "1-Butanol": { M: 74.123, m: 2.7515, s: 3.6139, e: 259.59, eAB: 2544.6, kAB: 0.006692, ref: REF.G02 },
    "Dióxido de carbono": { M: 44.01, m: 2.0729, s: 2.7852, e: 169.21, ref: REF.G01 },
    "Monóxido de carbono": { M: 28.01, m: 1.3097, s: 3.2507, e: 92.15, ref: REF.G01 },
    "Nitrógeno": { M: 28.01, m: 1.2053, s: 3.313, e: 90.96, ref: REF.G01 },
    "Oxígeno": { M: 31.999, m: 1.14702, s: 3.17933, e: 113.62724, ref: REF.E23 },
    "Argón": { M: 39.948, m: 0.9285, s: 3.4784, e: 122.23, ref: REF.G01 },
    "Amoniaco": { M: 17.031, m: 2.44608, s: 2.3709, e: 213.57063, eAB: 200.0, kAB: 0.0001, ref: REF.E23 },
    "Sulfuro de hidrógeno": { M: 34.081, m: 1.63175, s: 3.06168, e: 227.15574, mu: 0.97, ref: REF.E23 },
    "Dióxido de azufre": { M: 64.065, m: 2.8611, s: 2.6826, e: 205.35, ref: REF.G01 },
    "R-134a": { M: 102.031, m: 3.12135, s: 3.05561, e: 165.92164, mu: 2.06, ref: REF.E23 },
    "R-22": { M: 86.468, m: 2.4077, s: 3.15948, e: 187.11613, mu: 1.458, ref: REF.E23 },
    "R-32": { M: 52.024, m: 2.45035, s: 2.80959, e: 162.36264, mu: 1.978, ref: REF.E23 },
    "Acetona": { M: 58.08, m: 2.78618, s: 3.24884, e: 231.11777, mu: 2.88, ref: REF.E23 },
    "Cloroformo": { M: 119.378, m: 2.50983, s: 3.43821, e: 270.98618, mu: 1.01, ref: REF.E23 },
    "Tetracloruro de carbono": { M: 153.823, m: 2.32199, s: 3.79797, e: 292.54982, ref: REF.E23 },
    "Acido acético": { M: 60.053, m: 1.3403, s: 3.8582, e: 211.59, eAB: 3044.4, kAB: 0.07555, ref: REF.G02 },
    "Ciclohexano": { M: 84.147, m: 2.5303, s: 3.8499, e: 278.11, ref: REF.G01 },
    "Metanol": { M: 32.042, m: 1.5255, s: 3.2300, e: 188.90, eAB: 2899.5, kAB: 0.035176, ref: REF.G02 },
    "Etanol": { M: 46.069, m: 2.3827, s: 3.1771, e: 198.24, eAB: 2653.4, kAB: 0.032384, ref: REF.G02 },
    // 2B de Esper y col. (2023): es el conjunto con que se ajustaron sus kij con etanol y agua
    "1-Propanol": { M: 60.096, m: 3.64801, s: 3.01354, e: 213.86818, eAB: 1980.96875, kAB: 0.03853, ref: REF.E23 },
    // el artículo imprime κAB = 0,45090; el valor correcto es 0,04509 (errata)
    "Agua": { M: 18.015, m: 0.06687 * 18.015, sT: true, e: 353.9449, eAB: 2425.6714, kAB: 0.04509, ref: REF.C08 }
  };
  // Mismo orden que la base de las EoS cúbicas. Hidrógeno y helio no tienen
  // parámetros en estas fuentes (son fluidos cuánticos) y no se ofrecen.
  var ORDEN = ["Metano", "Etano", "Propano", "n-Butano", "i-Butano", "n-Pentano", "n-Hexano",
    "n-Heptano", "n-Octano", "n-Nonano", "n-Decano", "Etileno", "Propileno", "1-Buteno", "Benceno",
    "Tolueno", "o-Xileno", "Metanol", "Etanol", "1-Propanol", "1-Butanol", "Agua", "Dióxido de carbono",
    "Monóxido de carbono", "Nitrógeno", "Oxígeno", "Argón", "Amoniaco", "Sulfuro de hidrógeno",
    "Dióxido de azufre", "R-134a", "R-22", "R-32", "Acetona", "Cloroformo", "Tetracloruro de carbono",
    "Acido acético", "Ciclohexano"];
  Object.keys(LIB).forEach(function (k) { LIB[k].key = k; });

  /* kij binarios ajustados a datos NIST (calculadora de destilación):
     kij(T) = a + b (T - 351,15 K). Pares sin ajuste: 0. */
  var KIJ = {
    "Agua|Etanol": { a: -0.0407, b: 0.00028 },
    "Agua|Metanol": { a: -0.065, b: 0 },
    "Etanol|Metanol": { a: 0.005, b: 0 },
    "1-Propanol|Etanol": { a: 0.0012, b: 0 },
    "1-Propanol|Agua": { a: -0.0158, b: 0.00033 }
  };

  function kijPar(k1, k2) {
    if (k1 === k2) return { a: 0, b: 0, ajustado: true };
    var par = KIJ[k1 + "|" + k2] || KIJ[k2 + "|" + k1];
    return par ? { a: par.a, b: par.b, ajustado: true } : { a: 0, b: 0, ajustado: false };
  }

  /* Compuestos agregados por el usuario. Devuelve la clave o lanza un error. */
  function agregar(p) {
    var key = String(p.key || p.nombre || "").trim();
    if (!key) throw new Error("err.pc.name");
    if (LIB[key] && !LIB[key].usuario) throw new Error("err.pc.exists");
    var num = function (v) { return v === "" || v === undefined || v === null ? 0 : Number(v); };
    var c = { key: key, M: num(p.M), m: num(p.m), s: num(p.s), e: num(p.e),
              eAB: num(p.eAB), kAB: num(p.kAB), mu: num(p.mu), usuario: true,
              ref: p.ref || "usuario" };
    if (!(c.m >= 1 && c.s > 0 && c.e > 0 && c.M > 0)) throw new Error("err.pc.params");
    if ((c.eAB > 0) !== (c.kAB > 0) || c.eAB < 0 || c.kAB < 0 || c.mu < 0) throw new Error("err.pc.params");
    if (!LIB[key]) ORDEN.push(key);
    LIB[key] = c;
    return key;
  }
  function quitar(key) {
    if (!LIB[key] || !LIB[key].usuario) return false;
    delete LIB[key];
    ORDEN.splice(ORDEN.indexOf(key), 1);
    return true;
  }

  var A0 = [0.9105631445, 0.6361281449, 2.6861347891, -26.547362491, 97.759208784, -159.59154087, 91.297774084];
  var A1 = [-0.3084016918, 0.1860531159, -2.5030047259, 21.419793629, -65.255885330, 83.318680481, -33.746922930];
  var A2 = [-0.0906148351, 0.4527842806, 0.5962700728, -1.7241829131, -4.1302112531, 13.776631870, -8.6728470368];
  var B0 = [0.7240946941, 2.2382791861, -4.0025849485, -21.003576815, 26.855641363, 206.55133841, -355.60235612];
  var B1 = [-0.5755498075, 0.6995095521, 3.8925673390, -17.215471648, 192.67226447, -161.82646165, -165.20769346];
  var B2 = [0.0976883116, -0.2557574982, -9.1558561530, 20.642075974, -38.804430052, 93.626774077, -29.666905585];

  // Término dipolar de Gross y Vrabec (2006): constantes de J2 (a, b) y J3 (c)
  var AD = [[0.30435038064, 0.95346405973, -1.16100802773], [-0.13585877707, -1.83963831920, 4.52586067320],
            [1.44933285154, 2.01311801180, 0.97512223853], [0.35569769252, -7.37249576667, -12.2810377713],
            [-2.06533084541, 8.23741345333, 5.93975747420]];
  var BD = [[0.21879385627, -0.58731641193, 3.48695755800], [-1.18964307357, 1.24891317047, -14.9159739347],
            [1.16268885692, -0.50852797392, 15.3720218600]];
  var CD = [[-0.06467735252, -0.95208758351, -0.62609792333], [0.19758818347, 2.99242575222, 1.29246858189],
            [-0.80875619458, -2.38026356489, 1.65427830900], [0.69028490492, -0.27012609786, -3.43967436378]];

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
       Reglas CR-1 para la asociación cruzada. */
    var D = [], asocia = false;
    for (i = 0; i < n; i++) {
      D.push([]);
      for (j = 0; j < n; j++) {
        var ci = comps[i], cj = comps[j];
        if (!ci.eAB || !cj.eAB) { D[i].push(0); continue; }
        var s2 = (sg[i] + sg[j]) / 2, eAB = (ci.eAB + cj.eAB) / 2;
        D[i].push(g(i, j) * Math.sqrt(ci.kAB * cj.kAB) * Math.pow(Math.sqrt(sg[i] * sg[j]) / s2, 3)
                  * s2 * s2 * s2 * (Math.exp(eAB / T) - 1));
        asocia = true;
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
      for (i = 0; i < n; i++) if (x[i] > 0 && comps[i].eAB) aas += x[i] * 2 * (Math.log(X[i]) - X[i] / 2 + 0.5);
    }

    /* Dipolar (Gross y Vrabec 2006): a_dd = a2 / (1 - a3/a2) */
    var add = 0, pol = [];
    for (i = 0; i < n; i++) if (comps[i].mu) pol.push(i);
    if (pol.length) {
      var mu2 = comps.map(function (c) { return c.mu ? c.mu * c.mu * 1e-19 / KB / c.m : 0; });   // K·Å³
      var mt = comps.map(function (c) { return Math.min(c.m, 2); });
      var et = [1, eta, eta * eta, eta * eta * eta, eta * eta * eta * eta];
      var sij3 = function (a, b) { return (sg[a] + sg[b]) / 2; };
      var phi2 = 0, phi3 = 0, p, q, r, nn;
      for (p = 0; p < pol.length; p++) for (q = 0; q < pol.length; q++) {
        i = pol[p]; j = pol[q];
        var mij = Math.sqrt(mt[i] * mt[j]), m1 = (mij - 1) / mij, m2 = m1 * (mij - 2) / mij;
        var eijT = Math.sqrt(comps[i].e * comps[j].e) * (1 - kij[i][j]) / T, J2 = 0;
        for (nn = 0; nn < 5; nn++) {
          var bb = nn < 3 ? BD[nn][0] + m1 * BD[nn][1] + m2 * BD[nn][2] : 0;
          J2 += et[nn] * (AD[nn][0] + m1 * AD[nn][1] + m2 * AD[nn][2] + bb * eijT);
        }
        phi2 -= x[i] * x[j] * mu2[i] * mu2[j] / Math.pow(sij3(i, j), 3) * J2;
        for (r = 0; r < pol.length; r++) {
          k = pol[r];
          var mijk = Math.cbrt(mt[i] * mt[j] * mt[k]), n1 = (mijk - 1) / mijk, n2 = n1 * (mijk - 2) / mijk, J3 = 0;
          for (nn = 0; nn < 4; nn++) J3 += et[nn] * (CD[nn][0] + n1 * CD[nn][1] + n2 * CD[nn][2]);
          phi3 -= x[i] * x[j] * x[k] * mu2[i] * mu2[j] * mu2[k] / (sij3(i, j) * sij3(i, k) * sij3(j, k)) * J3;
        }
      }
      phi2 *= PI * rho / (T * T);
      phi3 *= 4 * PI * PI / 3 * rho * rho / (T * T * T);
      add = phi3 !== phi2 ? phi2 * phi2 / (phi2 - phi3) : phi2;
      if (!isFinite(add)) add = phi2;
    }
    return ahc + adisp + aas + add;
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

  /* ---------------- Ajuste de parámetros de compuesto puro ---------------- */

  /* P^sat [Pa] de un registro de componente, con estimación inicial opcional.
     Devuelve NaN si no converge o si T está sobre la crítica del modelo. */
  function psatC(c, T, Pg) {
    var K = [[0]], cs = [c], P = Pg;
    if (!(P > 0)) {
      var L0 = lnphi(T, 1e5, [1], cs, K, true);
      P = Math.min(Math.max(1e5 * Math.exp(L0.lnphi[0]), 1e-3), 5e8);
    }
    for (var it = 0; it < 300; it++) {
      var L = lnphi(T, P, [1], cs, K, true), V = lnphi(T, P, [1], cs, K, false);
      if (!isFinite(L.rho) || !isFinite(V.rho) || Math.abs(L.rho - V.rho) < L.rho * 1e-4) return NaN;
      var dl = L.lnphi[0] - V.lnphi[0];
      P = P * Math.exp(Math.max(Math.min(dl, 3), -3));
      if (!isFinite(P) || P <= 0) return NaN;
      if (Math.abs(dl) < 1e-10) return P;
    }
    return NaN;
  }

  /* Densidad de líquido [kg/m³] a (T, P) */
  function densLiqC(c, T, P) {
    var r = densidad(T, P, [1], [c], [[0]], true);
    var eta = PI / 6 * r * c.m * Math.pow(diam(c, T), 3);
    if (!isFinite(r) || eta < 0.2) return NaN;   // no hay rama líquida
    return c.M / 1000 * r * 1e30 / NA;
  }

  /* Lectura de datos pegados: una fila por línea, columnas separadas por espacio,
     tabulación, punto y coma o coma. Con ; o tabulación se acepta coma decimal.
     Se ignoran líneas que no empiezan con un número (encabezados). */
  function leerTabla(texto) {
    var filas = [];
    String(texto || "").split(/\r?\n/).forEach(function (l) {
      l = l.trim();
      if (!l || l.charAt(0) === "#") return;
      var partes = /[;\t]/.test(l) ? l.replace(/,/g, ".").split(/[;\t ]+/) : l.split(/[, ]+/);
      var v = partes.map(Number);
      if (!v.length || !isFinite(v[0]) || partes[0] === "") return;
      filas.push(v.filter(function (x) { return isFinite(x); }));
    });
    return filas;
  }

  /* Estimación inicial típica (cadenas de n-alcanos, Gross y Sadowski 2001) */
  function inicial(M) {
    return { m: Math.max(1, 0.02535 * M + 0.6), s: 3.75, e: 240 };
  }

  /* Ajuste de m, σ, ε/k (y, si asoc, εAB/k y κAB) por Levenberg-Marquardt sobre
     el logaritmo de los parámetros, minimizando la suma de errores relativos
     al cuadrado de P^sat y de densidad de líquido.
       datos: { M, mu, psat: [[T, P(Pa)]], dens: [[T, rho(kg/m3), P(Pa) opcional]] }
       op: { asoc: bool, ini: { m, s, e, eAB, kAB } }
     Devuelve un objeto con paso() para avanzar una iteración (la interfaz lo
     llama de a poco para no congelar la página) y resultado(). */
  function ajuste(datos, op) {
    op = op || {};
    var M = Number(datos.M), mu = Number(datos.mu) || 0;
    var ps = (datos.psat || []).filter(function (f) { return f[0] > 0 && f[1] > 0; });
    var ds = (datos.dens || []).filter(function (f) { return f[0] > 0 && f[1] > 0; });
    if (!(M > 0)) throw new Error("err.fit.M");
    var nPar = op.asoc ? 5 : 3;
    if (ps.length + ds.length < nPar + 1) throw new Error("err.fit.pocos");
    var i0 = inicial(M), ini = op.ini || {};
    var p0 = [ini.m || i0.m, ini.s || i0.s, ini.e || i0.e];
    if (op.asoc) p0.push(ini.eAB || 2500, ini.kAB || 0.02);
    var guess = ps.map(function (f) { return f[1]; });

    function registro(p) {
      var c = { m: p[0], s: p[1], e: p[2], M: M, mu: mu, eAB: 0, kAB: 0 };
      if (op.asoc) { c.eAB = p[3]; c.kAB = p[4]; }
      return c;
    }
    // Presión de saturación interpolada en ln P - 1/T desde los datos, para
    // densidades sin P; si no hay datos de P^sat se exige P en cada fila.
    function Pdens(T, c, k) {
      if (ds[k][2] > 0) return ds[k][2];
      var Ps = psatC(c, T, null);
      return isFinite(Ps) ? Ps : 1e5;
    }
    function residuos(th, guardar) {
      var p = th.map(Math.exp), c = registro(p), r = [];
      if (p[0] < 1) return null;
      for (var i = 0; i < ps.length; i++) {
        var P = psatC(c, ps[i][0], guess[i]);
        if (!isFinite(P)) return null;
        if (guardar) guess[i] = P;
        r.push((P - ps[i][1]) / ps[i][1]);
      }
      for (var k = 0; k < ds.length; k++) {
        var rho = densLiqC(c, ds[k][0], Pdens(ds[k][0], c, k));
        if (!isFinite(rho)) return null;
        r.push((rho - ds[k][1]) / ds[k][1]);
      }
      return r;
    }
    /* Puntos de partida: el que da el usuario, o una malla gruesa de σ, ε/k (y
       de la asociación). Se evalúa uno por paso y el LM parte del mejor. */
    var cands = [];
    if (ini.s || ini.e || ini.m) cands.push(p0);
    [i0.m, 2 * i0.m].forEach(function (m0) {
      [2.8, 3.25, 3.75].forEach(function (sg) {
        [200, 280, 360].forEach(function (ep) {
          var q = [m0, sg, ep];
          if (op.asoc) { [[2000, 0.05], [2800, 0.02]].forEach(function (ab) { cands.push(q.concat(ab)); }); }
          else cands.push(q);
        });
      });
    });
    var th = null, r = null, S = Infinity, lam = 1e-2, it = 0, fin = false, motivo = "", ic = 0;
    var suma = function (v) { var t = 0; v.forEach(function (x) { t += x * x; }); return t; };
    var validos = [], inicios = [], corrida = -1, itCorrida = 0, mejor = null;
    var NCORRIDAS = 3;   // el LM corre desde los 3 mejores puntos de partida
    function explorar() {
      var tc = cands[ic++].map(Math.log);
      guess = ps.map(function () { return null; });
      var rc = residuos(tc, false);
      if (rc) validos.push({ th: tc, S: suma(rc) });
      if (ic >= cands.length) {
        if (!validos.length) { fin = true; motivo = "inicio"; throw new Error("err.fit.inicio"); }
        validos.sort(function (a, b) { return a.S - b.S; });
        inicios = validos.slice(0, NCORRIDAS);
        empezarCorrida(0);
      }
    }
    function empezarCorrida(k) {
      corrida = k; itCorrida = 0; lam = 1e-2;
      th = inicios[k].th.slice();
      guess = ps.map(function () { return null; });
      r = residuos(th, true); S = suma(r);
    }
    function terminarCorrida(m) {
      if (!mejor || S < mejor.S) mejor = { th: th.slice(), r: r.slice(), S: S, motivo: m };
      if (corrida + 1 < inicios.length) { empezarCorrida(corrida + 1); return; }
      th = mejor.th; r = mejor.r; S = mejor.S; motivo = mejor.motivo;
      guess = ps.map(function () { return null; }); residuos(th, true);
      fin = true;
    }

    function resolver(A, b) {   // eliminación de Gauss con pivoteo
      var n = b.length, Mx = A.map(function (f, i) { return f.concat([b[i]]); });
      for (var c = 0; c < n; c++) {
        var piv = c;
        for (var f = c + 1; f < n; f++) if (Math.abs(Mx[f][c]) > Math.abs(Mx[piv][c])) piv = f;
        var tmp = Mx[c]; Mx[c] = Mx[piv]; Mx[piv] = tmp;
        if (Math.abs(Mx[c][c]) < 1e-300) return null;
        for (f = c + 1; f < n; f++) {
          var q = Mx[f][c] / Mx[c][c];
          for (var k = c; k <= n; k++) Mx[f][k] -= q * Mx[c][k];
        }
      }
      var x = new Array(n);
      for (var i = n - 1; i >= 0; i--) {
        var s = Mx[i][n];
        for (var j = i + 1; j < n; j++) s -= Mx[i][j] * x[j];
        x[i] = s / Mx[i][i];
      }
      return x;
    }

    function paso() {
      if (fin) return true;
      if (ic < cands.length) { explorar(); return false; }
      it++; itCorrida++;
      var n = th.length, J = [], h = 1e-4;
      for (var j = 0; j < n; j++) {
        var t2 = th.slice(); t2[j] += h;
        var r2 = residuos(t2, false);
        if (!r2) { t2[j] -= 2 * h; r2 = residuos(t2, false); h = -h; }
        if (!r2) { terminarCorrida("jac"); return fin; }
        J.push(r2.map(function (v, i) { return (v - r[i]) / h; }));
        h = Math.abs(h);
      }
      var JtJ = [], Jtr = [];
      for (var a2 = 0; a2 < n; a2++) {
        JtJ.push([]); var g = 0;
        for (var b2 = 0; b2 < n; b2++) {
          var sAB = 0;
          for (var i = 0; i < r.length; i++) sAB += J[a2][i] * J[b2][i];
          JtJ[a2].push(sAB);
        }
        for (i = 0; i < r.length; i++) g += J[a2][i] * r[i];
        Jtr.push(-g);
      }
      for (var intento = 0; intento < 12; intento++) {
        var A = JtJ.map(function (f, i) { return f.map(function (v, k) { return i === k ? v * (1 + lam) + 1e-12 : v; }); });
        var d = resolver(A, Jtr);
        if (d) {
          var md = Math.max.apply(null, d.map(Math.abs));
          if (md > 0.5) d = d.map(function (v) { return v * 0.5 / md; });   // paso acotado en log
          var tn = th.map(function (v, k) { return v + d[k]; });
          var rn = residuos(tn, false);
          if (rn && suma(rn) < S) {
            var mejora = (S - suma(rn)) / S;
            th = tn; residuos(th, true); r = rn; S = suma(rn); lam = Math.max(lam / 3, 1e-7);
            if (mejora < 1e-9 || md < 1e-7) { terminarCorrida("conv"); return fin; }
            break;
          }
        }
        lam *= 4;
        if (lam > 1e10) { terminarCorrida("conv"); return fin; }
      }
      if (itCorrida >= 150) terminarCorrida("maxit");
      return fin;
    }

    function resultado() {
      var p = th.map(Math.exp), c = registro(p);
      var rp = r.slice(0, ps.length), rd = r.slice(ps.length);
      var aad = function (v) { if (!v.length) return null; var s = 0; v.forEach(function (x) { s += Math.abs(x); }); return 100 * s / v.length; };
      return {
        param: { M: M, m: p[0], s: p[1], e: p[2], eAB: c.eAB, kAB: c.kAB, mu: mu },
        aadP: aad(rp), aadRho: aad(rd), iteraciones: it, motivo: motivo, S: S,
        psat: ps.map(function (f, i) { return { T: f[0], exp: f[1], calc: f[1] * (1 + rp[i]) }; }),
        dens: ds.map(function (f, k) { return { T: f[0], exp: f[1], calc: f[1] * (1 + rd[k]) }; }),
        curva: function (T) { return { P: psatC(c, T, null), rho: densLiqC(c, T, psatC(c, T, null)) }; }
      };
    }
    return { paso: paso, resultado: resultado, terminado: function () { return fin; },
             avance: function () { return { explorados: ic, candidatos: cands.length, iteracion: it, S: S, corrida: corrida + 1, corridas: inicios.length }; } };
  }

  /* Ajuste completo, sin pausas (para pruebas y para usar desde la consola) */
  function ajustar(datos, op) {
    var a = ajuste(datos, op);
    while (!a.paso()) { /* sigue */ }
    return a.resultado();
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
    LIB: LIB, ORDEN: ORDEN, KIJ: KIJ, REF: REF, TREF: TREF, agregar: agregar, quitar: quitar,
    psatC: psatC, densLiqC: densLiqC, leerTabla: leerTabla, ajuste: ajuste, ajustar: ajustar,
    sigma: sigma, diam: diam, ares: ares, kijMatriz: kijMatriz, kijPar: kijPar,
    densidad: densidad, presion: Pde, lnphi: lnphi,
    puro: puro, psat: psat, burbujaT: burbujaT, burbujaP: burbujaP, txy: txy, pxy: pxy
  };
})();
