/* EoSCalc — Pestaña PC-SAFT / PC-SAFT tab
   Usa PCSAFT (eos-pcsaft.js) y las utilidades de eos-engine.js y eos-ui.js
   ($, fmt, toK, toPa, kx, renderRefs, setupToggle). */

(function () {
  var ESTADO = { puro: null, sat: null, vle: null, modo: "txy" };

  var CLAVE_USUARIO = "eoscalc-pcsaft-usuario";

  function nombrePC(c) { return c.usuario ? c.key : nombreComp({ name: c.key }); }
  function formulaPC(c) {
    var b = COMPONENTS.find(function (x) { return x.name === c.key; });
    return b ? b.formula : (LANG === "en" ? "user" : "usuario");
  }
  function etiquetaPC(c) { return nombrePC(c) + " (" + formulaPC(c) + ")"; }
  function fmtNum(x, dec) { return fmt(x, dec); }

  function cubica() { return $("bin-model").value === "cubica"; }
  function llenarSelect(sel, def) {
    var prev = sel.value || def;
    sel.innerHTML = "";
    // en Binario (EoS) con cúbicas, la lista es la base de la pestaña de EoS cúbicas
    if ((sel.id === "pc-c1" || sel.id === "pc-c2") && cubica()) {
      COMPONENTS.forEach(function (c) {
        var o = document.createElement("option");
        o.value = c.name;
        o.textContent = nombreComp(c) + " (" + c.formula + ")";
        sel.appendChild(o);
      });
    } else PCSAFT.ORDEN.forEach(function (k) {
      var o = document.createElement("option");
      o.value = k;
      o.textContent = etiquetaPC(PCSAFT.LIB[k]);
      sel.appendChild(o);
    });
    sel.value = prev;
    if (!sel.value) sel.value = def;
  }

  function infoComp() {
    var c = PCSAFT.LIB[$("pc-comp").value];
    var txt = "m = " + c.m.toPrecision(5) + " · σ = " + (c.sT ? "σ(T)" : c.s.toFixed(4) + " Å") +
      " · ε/k = " + c.e.toFixed(2) + " K";
    if (c.eAB) txt += " · ε<sup>AB</sup>/k = " + c.eAB.toFixed(1) + " K · κ<sup>AB</sup> = " + c.kAB;
    if (c.mu) txt += " · μ = " + c.mu + " D";
    $("pc-comp-info").innerHTML = txt + "<br>" + (c.usuario ? t("pc.user.src") : c.ref);
  }

  /* ---------------- vistas ---------------- */
  var VISTAS = ["cubicas", "pcsaft", "binario", "gamma"];
  function mostrarVista(v) {
    if (VISTAS.indexOf(v) < 0) v = "cubicas";
    document.querySelectorAll(".vista-btn").forEach(function (b) {
      b.classList.toggle("active", b.dataset.vista === v);
    });
    VISTAS.forEach(function (k) { $("vista-" + k).style.display = k === v ? "block" : "none"; });
    try { localStorage.setItem("eoscalc-vista", v); } catch (e) { /* ignorar */ }
  }

  /* ---------------- compuesto puro ---------------- */
  function filas(tbl, rows) {
    tbl.innerHTML = rows.map(function (r) {
      return "<tr><td>" + r[0] + "</td><td>" + r[1] + "</td></tr>";
    }).join("");
  }

  function etiquetaFase(tipo) {
    return tipo === "liq" ? t("phase.liquid") : t("phase.vapor");
  }

  function calcPuro() {
    $("pc-err").innerHTML = "";
    $("pc-results").classList.remove("show");
    try {
      var key = $("pc-comp").value;
      var T = toK(parseFloat($("pc-T").value), $("pc-T-unit").value);
      var P = toPa(parseFloat($("pc-P").value), $("pc-P-unit").value);
      if (!(T > 0)) throw new Error(t("err.Tpos"));
      if (!(P > 0)) throw new Error(t("err.Ppos"));
      var r = PCSAFT.puro(key, T, P);
      if (r.error) throw new Error(t(r.error));
      ESTADO.puro = { key: key, T: T, P: P }; ESTADO.sat = null;
      renderPuro(r);
    } catch (e) {
      $("pc-err").innerHTML = "⚠ " + e.message;
    }
  }

  function renderPuro(r) {
    var est = r.fases[r.estable];
    var cls = est.tipo === "liq" ? "phase-liq" : "phase-vap";
    $("pc-phase-line").innerHTML = t("phase.stableIs") + '<span class="phase-badge ' + cls + '">' +
      etiquetaFase(est.tipo) + "</span>";
    var rows = [
      [t("tbl.component"), etiquetaPC(r.comp)],
      ["T, P", fmtNum(r.T, 2) + " K · " + fmtNum(r.P / 1e5, 5) + " bar"]
    ];
    r.fases.forEach(function (f, i) {
      var tag = "<b>" + etiquetaFase(f.tipo) + "</b>" +
        (r.fases.length > 1 ? " (" + (f.estable ? t("pc.tbl.stable") : t("pc.tbl.metastable")) + ")" : "");
      rows.push([t("pc.tbl.phase"), tag]);
      rows.push(["Z", fmtNum(f.Z, 6)]);
      rows.push([t("pc.tbl.dens"), fmtNum(f.dens, 4) + " kg/m³"]);
      rows.push([t("pc.tbl.vm"), fmtNum(f.Vm * 1e6, 4) + " cm³/mol"]);
      rows.push([t("pc.tbl.eta"), fmtNum(r.eta[i], 5)]);
      rows.push(["φ", fmtNum(f.phi, 6)]);
      rows.push(["H<sup>R</sup>", fmtNum(f.HR / 1000, 4) + " kJ/mol"]);
      rows.push(["S<sup>R</sup>", fmtNum(f.SR, 4) + " J/(mol·K)"]);
      rows.push(["G<sup>R</sup>", fmtNum(f.GR / 1000, 4) + " kJ/mol"]);
    });
    filas($("pc-table"), rows);
    $("pc-results").classList.add("show");
  }

  function calcSat() {
    $("pc-err").innerHTML = "";
    $("pc-results").classList.remove("show");
    try {
      var key = $("pc-comp").value;
      var T = toK(parseFloat($("pc-T").value), $("pc-T-unit").value);
      if (!(T > 0)) throw new Error(t("err.Tpos"));
      var r = PCSAFT.psat(key, T);
      if (r.error) throw new Error(t(r.error));
      ESTADO.sat = { key: key, T: T }; ESTADO.puro = null;
      renderSat(r);
    } catch (e) {
      $("pc-err").innerHTML = "⚠ " + e.message;
    }
  }

  function renderSat(r) {
    $("pc-phase-line").innerHTML = '<span class="phase-badge phase-mix">' + t("phase.equilibrium") + "</span>";
    filas($("pc-table"), [
      [t("tbl.component"), etiquetaPC(r.comp)],
      ["T", fmtNum(r.T, 2) + " K"],
      ["<b>P<sup>sat</sup></b>", "<b>" + fmtNum(r.P / 1e5, 6) + " bar</b>"],
      ["Z<sup>L</sup>, Z<sup>V</sup>", fmtNum(r.liq.Z, 6) + " · " + fmtNum(r.vap.Z, 5)],
      [t("pc.tbl.dens") + " L, V", fmtNum(r.liq.dens, 3) + " · " + fmtNum(r.vap.dens, 4) + " kg/m³"],
      ["V<sup>L</sup>, V<sup>V</sup>", fmtNum(r.liq.Vm * 1e6, 3) + " · " + fmtNum(r.vap.Vm * 1e6, 1) + " cm³/mol"],
      ["φ<sup>sat</sup>", fmtNum(r.vap.phi, 6)],
      [t("pc.tbl.dhvap"), fmtNum(r.dHvap / 1000, 4) + " kJ/mol"],
      [t("tbl.iterations"), String(r.iteraciones)],
      [t("tbl.method"), "P ← P·φ<sup>L</sup>/φ<sup>V</sup>"]
    ]);
    $("pc-results").classList.add("show");
  }

  /* ---------------- binario ---------------- */
  function actualizarKij() {
    if (cubica()) { if (window.mezclasActualizar) window.mezclasActualizar(); return; }
    var k1 = $("pc-c1").value, k2 = $("pc-c2").value, par = PCSAFT.kijPar(k1, k2);
    $("pc-kij-a").value = par.a;
    $("pc-kij-b").value = par.b;
    $("pc-kij-info").innerHTML = k1 === k2 ? t("err.pc.same") : (par.ajustado ? t("pc.kij.fit") : t("pc.kij.none"));
  }

  function modoVLE(m) {
    ESTADO.modo = m;
    document.querySelectorAll(".pc-mode-btn").forEach(function (b) {
      b.classList.toggle("active", b.dataset.pcmode === m);
    });
    $("pc-vle-P").style.display = m === "txy" ? "block" : "none";
    $("pc-vle-T").style.display = m === "pxy" ? "block" : "none";
  }

  function calcVLE() {
    $("pc-err-vle").innerHTML = "";
    $("pc-results-vle").classList.remove("show");
    var btn = $("pc-calc-vle");
    btn.disabled = true;
    // se cede un cuadro para que el botón se vea ocupado antes del cálculo
    setTimeout(function () {
      try {
        var k1 = $("pc-c1").value, k2 = $("pc-c2").value;
        if (k1 === k2) throw new Error(t("err.pc.same"));
        if (cubica()) {
          var sis = window.mezclasSistema(), rc;
          if (ESTADO.modo === "txy") {
            var Pc = toPa(parseFloat($("pc-vP").value), $("pc-vP-unit").value);
            if (!(Pc > 0)) throw new Error(t("err.Ppos"));
            rc = MEZCLAS.txy(sis, Pc, 40);
          } else {
            var Tc = toK(parseFloat($("pc-vT").value), $("pc-vT-unit").value);
            if (!(Tc > 0)) throw new Error(t("err.Tpos"));
            rc = MEZCLAS.pxy(sis, Tc, 40);
          }
          if (rc.error) throw new Error(t(rc.error));
          rc.sis = sis; rc.modo = ESTADO.modo;
          ESTADO.vle = rc;
          renderVLE(rc);
          btn.disabled = false;
          return;
        }
        var a = parseFloat($("pc-kij-a").value), b = parseFloat($("pc-kij-b").value || "0");
        if (!isFinite(a) || !isFinite(b)) throw new Error(t("err.pc.kij"));
        var kij = { a: a, b: b };
        var r;
        if (ESTADO.modo === "txy") {
          var P = toPa(parseFloat($("pc-vP").value), $("pc-vP-unit").value);
          if (!(P > 0)) throw new Error(t("err.Ppos"));
          r = PCSAFT.txy(k1, k2, P, kij, 40);
        } else {
          var T = toK(parseFloat($("pc-vT").value), $("pc-vT-unit").value);
          if (!(T > 0)) throw new Error(t("err.Tpos"));
          r = PCSAFT.pxy(k1, k2, T, kij, 40);
        }
        if (r.error) throw new Error(t(r.error));
        ESTADO.vle = r;
        renderVLE(r);
      } catch (e) {
        $("pc-err-vle").innerHTML = "⚠ " + t(e.message);
      }
      btn.disabled = false;
    }, 20);
  }

  /* Gráfico SVG simple: curvas x-v (burbuja) e y-v (rocío) */
  function svgCurvas(xsL, xsV, vs, etiquetaV, az, cuadrado) {
    var W = 640, H = cuadrado ? 420 : 360, ml = 58, mr = 14, mt = 12, mb = 40;
    var vmin = Math.min.apply(null, vs), vmax = Math.max.apply(null, vs);
    if (cuadrado) { vmin = 0; vmax = 1; }
    var pad = (vmax - vmin) * 0.05 || 1; if (!cuadrado) { vmin -= pad; vmax += pad; }
    var X = function (x) { return ml + x * (W - ml - mr); };
    var Y = function (v) { return mt + (1 - (v - vmin) / (vmax - vmin)) * (H - mt - mb); };
    var s = '<svg class="pc-chart" viewBox="0 0 ' + W + " " + H + '" role="img">';
    for (var i = 0; i <= 10; i++) {
      var gx = X(i / 10);
      s += '<line class="grid" x1="' + gx + '" y1="' + mt + '" x2="' + gx + '" y2="' + (H - mb) + '"/>';
      if (i % 2 === 0) s += '<text x="' + gx + '" y="' + (H - mb + 16) + '" text-anchor="middle">' + (i / 10).toFixed(1) + "</text>";
    }
    for (var j = 0; j <= 5; j++) {
      var v = vmin + j * (vmax - vmin) / 5, gy = Y(v);
      s += '<line class="grid" x1="' + ml + '" y1="' + gy + '" x2="' + (W - mr) + '" y2="' + gy + '"/>';
      s += '<text x="' + (ml - 6) + '" y="' + (gy + 4) + '" text-anchor="end">' + (cuadrado ? v.toFixed(1) : v.toPrecision(4)) + "</text>";
    }
    s += '<line class="ax" x1="' + ml + '" y1="' + (H - mb) + '" x2="' + (W - mr) + '" y2="' + (H - mb) + '"/>';
    s += '<line class="ax" x1="' + ml + '" y1="' + mt + '" x2="' + ml + '" y2="' + (H - mb) + '"/>';
    s += '<text x="' + ((ml + W - mr) / 2) + '" y="' + (H - 6) + '" text-anchor="middle">' + (cuadrado ? "x₁" : "x₁, y₁") + "</text>";
    s += '<text x="14" y="' + ((mt + H - mb) / 2) + '" text-anchor="middle" transform="rotate(-90 14 ' + ((mt + H - mb) / 2) + ')">' + etiquetaV + "</text>";
    var poly = function (xs, ys, cls) {
      return '<polyline class="' + cls + '" points="' + xs.map(function (x, k) {
        return X(x).toFixed(1) + "," + Y(ys[k]).toFixed(1); }).join(" ") + '"/>';
    };
    if (cuadrado) {
      s += '<line class="diag" x1="' + X(0) + '" y1="' + Y(0) + '" x2="' + X(1) + '" y2="' + Y(1) + '"/>';
      s += poly(xsL, vs, "vap");
    } else {
      s += poly(xsL, vs, "liq") + poly(xsV, vs, "vap");
    }
    if (az) s += '<circle class="az" cx="' + X(az.x) + '" cy="' + Y(cuadrado ? az.x : az.v) + '" r="4"/>';
    return s + "</svg>";
  }

  function renderVLE(r) {
    var txy = (r.modo || ESTADO.modo) === "txy";
    var vs = txy ? r.T : r.P.map(function (p) { return p / 1e5; });
    var cond = txy ? "P = " + fmtNum(r.P / 1e5, 5) + " bar" : "T = " + fmtNum(r.T, 2) + " K";
    var html;
    if (r.sis) {
      html = "<div><b>" + nombreComp({ name: r.sis.k1 }) + " (1) + " + nombreComp({ name: r.sis.k2 }) + " (2)</b> · " + cond +
        " · " + window.mezclasDescripcion(r.sis) + "</div>";
    } else {
      var c1 = nombrePC(r.comps[0]), c2 = nombrePC(r.comps[1]);
      html = "<div><b>" + c1 + " (1) + " + c2 + " (2)</b> · " + cond +
        " · PC-SAFT · k<sub>ij</sub> = " + r.par.a + (r.par.b ? " + " + r.par.b + "·(T − " + (LANG === "en" ? "351.15" : "351,15") + " K)" : "") + "</div>";
    }
    if (r.az) {
      html += '<div class="info">' + t("pc.vle.az") + fmtNum(r.az.x, 4) + " · " +
        (txy ? "T ≈ " + fmtNum(r.az.v, 2) + " K" : "P ≈ " + fmtNum(r.az.v / 1e5, 5) + " bar") + "</div>";
    } else {
      html += '<div class="info">' + t("pc.vle.noaz") + "</div>";
    }
    if (!r.completo) html += '<div class="info" style="color:var(--warn)">' + t("pc.vle.partial") + "</div>";
    $("pc-vle-summary").innerHTML = html;

    var etV = txy ? "T [K]" : "P [bar]";
    $("pc-chart-box").innerHTML = svgCurvas(r.x, r.y, vs, etV, r.az, false) +
      '<div class="pc-legend"><span style="background:var(--navy)"></span>' + t("pc.vle.liq") +
      '<span style="background:var(--teal)"></span>' + t("pc.vle.vap") + "</div>";
    $("pc-xy-box").innerHTML = svgCurvas(r.x, null, r.y, "y₁", r.az, true);

    var head = "<tr><th>x₁</th><th>y₁</th><th>" + etV + "</th></tr>";
    var body = r.x.map(function (x, i) {
      return "<tr><td>" + x.toFixed(4) + "</td><td>" + r.y[i].toFixed(4) + "</td><td>" +
        (txy ? vs[i].toFixed(3) : vs[i].toFixed(5)) + "</td></tr>";
    }).join("");
    $("pc-vle-table").innerHTML = head + body;
    $("pc-results-vle").classList.add("show");
  }

  /* ---------------- compuestos del usuario ---------------- */
  function guardarUsuario() {
    var lista = PCSAFT.ORDEN.filter(function (k) { return PCSAFT.LIB[k].usuario; }).map(function (k) {
      var c = PCSAFT.LIB[k];
      return { key: c.key, M: c.M, m: c.m, s: c.s, e: c.e, eAB: c.eAB, kAB: c.kAB, mu: c.mu };
    });
    try { localStorage.setItem(CLAVE_USUARIO, JSON.stringify(lista)); } catch (e) { /* ignorar */ }
  }
  function cargarUsuario() {
    try {
      var lista = JSON.parse(localStorage.getItem(CLAVE_USUARIO) || "[]");
      lista.forEach(function (p) { try { PCSAFT.agregar(p); } catch (e) { /* registro dañado: se omite */ } });
    } catch (e) { /* ignorar */ }
  }
  function listarUsuario() {
    var ks = PCSAFT.ORDEN.filter(function (k) { return PCSAFT.LIB[k].usuario; });
    $("pc-user-list").innerHTML = ks.length ? ks.map(function (k) {
      var c = PCSAFT.LIB[k];
      return '<div class="pc-user-row"><span>' + k.replace(/</g, "&lt;") + " · m = " + c.m + " · σ = " + c.s +
        " Å · ε/k = " + c.e + " K</span><button type=\"button\" data-quitar=\"" + encodeURIComponent(k) + '">' + t("pc.user.remove") + "</button></div>";
    }).join("") : '<div class="info">' + t("pc.user.none") + "</div>";
    $("pc-user-list").querySelectorAll("button[data-quitar]").forEach(function (b) {
      b.addEventListener("click", function () {
        PCSAFT.quitar(decodeURIComponent(b.dataset.quitar));
        guardarUsuario(); refrescarSelects(); listarUsuario();
      });
    });
  }
  function refrescarSelects() {
    if (typeof actividadRefrescar === "function") actividadRefrescar();
    llenarSelect($("pc-comp"), "Etanol");
    llenarSelect($("pc-c1"), "Etanol");
    llenarSelect($("pc-c2"), "Agua");
    infoComp();
    actualizarKij();
  }
  function agregarUsuario() {
    $("pc-err-user").innerHTML = "";
    try {
      var key = PCSAFT.agregar({
        key: $("pc-u-name").value, M: $("pc-u-M").value, m: $("pc-u-m").value, s: $("pc-u-s").value,
        e: $("pc-u-e").value, eAB: $("pc-u-eAB").value, kAB: $("pc-u-kAB").value, mu: $("pc-u-mu").value
      });
      guardarUsuario(); refrescarSelects(); listarUsuario();
      $("pc-comp").value = key; infoComp();
      ["pc-u-name", "pc-u-M", "pc-u-m", "pc-u-s", "pc-u-e", "pc-u-eAB", "pc-u-kAB", "pc-u-mu"].forEach(function (id) { $(id).value = ""; });
    } catch (e) {
      $("pc-err-user").innerHTML = "⚠ " + t(e.message);
    }
  }

  /* ---------------- ajuste de parámetros ---------------- */
  var AJUSTE = null;

  function svgDatos(exp, calc, etX, etY, logY) {
    var W = 640, H = 300, ml = 62, mr = 14, mt = 12, mb = 38;
    var todos = exp.concat(calc).filter(function (q) { return isFinite(q[1]) && (!logY || q[1] > 0); });
    var xs = todos.map(function (q) { return q[0]; }), ys = todos.map(function (q) { return logY ? Math.log10(q[1]) : q[1]; });
    var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
    var px = (x1 - x0) * 0.04 || 1, py = (y1 - y0) * 0.06 || 1; x0 -= px; x1 += px; y0 -= py; y1 += py;
    var X = function (v) { return ml + (v - x0) / (x1 - x0) * (W - ml - mr); };
    var Y = function (v) { return mt + (1 - ((logY ? Math.log10(v) : v) - y0) / (y1 - y0)) * (H - mt - mb); };
    var s = '<svg class="pc-chart" viewBox="0 0 ' + W + " " + H + '" role="img">';
    for (var i = 0; i <= 5; i++) {
      var vx = x0 + i * (x1 - x0) / 5, vy = y0 + i * (y1 - y0) / 5, gx = X(vx), gy = mt + (1 - i / 5) * (H - mt - mb);
      s += '<line class="grid" x1="' + gx + '" y1="' + mt + '" x2="' + gx + '" y2="' + (H - mb) + '"/>';
      s += '<text x="' + gx + '" y="' + (H - mb + 15) + '" text-anchor="middle">' + vx.toPrecision(4) + "</text>";
      s += '<line class="grid" x1="' + ml + '" y1="' + gy + '" x2="' + (W - mr) + '" y2="' + gy + '"/>';
      s += '<text x="' + (ml - 6) + '" y="' + (gy + 4) + '" text-anchor="end">' + (logY ? Math.pow(10, vy) : vy).toPrecision(3) + "</text>";
    }
    s += '<text x="' + ((ml + W - mr) / 2) + '" y="' + (H - 5) + '" text-anchor="middle">' + etX + "</text>";
    s += '<text x="14" y="' + ((mt + H - mb) / 2) + '" text-anchor="middle" transform="rotate(-90 14 ' + ((mt + H - mb) / 2) + ')">' + etY + "</text>";
    var pts = calc.filter(function (q) { return isFinite(q[1]) && (!logY || q[1] > 0); });
    if (pts.length > 1) s += '<polyline class="vap" points="' + pts.map(function (q) { return X(q[0]).toFixed(1) + "," + Y(q[1]).toFixed(1); }).join(" ") + '"/>';
    exp.forEach(function (q) { s += '<circle class="exp" cx="' + X(q[0]).toFixed(1) + '" cy="' + Y(q[1]).toFixed(1) + '" r="3.5"/>'; });
    return s + "</svg>";
  }

  function datosAjuste() {
    var uT = $("fit-T-unit").value, uP = $("fit-P-unit").value;
    var cT = function (v) { return toK(v, uT); }, cP = function (v) { return uP === "Pa" ? v : toPa(v, uP); };
    var ps = PCSAFT.leerTabla($("fit-psat").value).filter(function (f) { return f.length >= 2; })
      .map(function (f) { return [cT(f[0]), cP(f[1])]; });
    var ds = PCSAFT.leerTabla($("fit-dens").value).filter(function (f) { return f.length >= 2; })
      .map(function (f) { return f.length >= 3 ? [cT(f[0]), f[1], cP(f[2])] : [cT(f[0]), f[1]]; });
    var num = function (id) { var v = parseFloat($(id).value); return isFinite(v) && v > 0 ? v : undefined; };
    return {
      datos: { M: parseFloat($("fit-M").value), mu: parseFloat($("fit-mu").value) || 0, psat: ps, dens: ds },
      op: { asoc: $("fit-asoc").checked,
            ini: { m: num("fit-m0"), s: num("fit-s0"), e: num("fit-e0"), eAB: num("fit-eAB0"), kAB: num("fit-kAB0") } }
    };
  }

  function correrAjuste() {
    $("fit-err").innerHTML = ""; $("fit-saved").innerHTML = "";
    $("fit-results").classList.remove("show");
    var btn = $("fit-run"), a;
    try {
      var d = datosAjuste();
      a = PCSAFT.ajuste(d.datos, d.op);
    } catch (e) { $("fit-err").innerHTML = "⚠ " + t(e.message); return; }
    btn.disabled = true;
    var bucle = function () {
      try {
        var fin = a.paso(), av = a.avance();
        $("fit-progress").innerHTML = av.explorados < av.candidatos
          ? t("fit.exploring") + " " + av.explorados + "/" + av.candidatos
          : t("fit.run.n") + " " + av.corrida + "/" + av.corridas + " · " + t("fit.iter") + " " + av.iteracion + " · Σr² = " + av.S.toExponential(3);
        if (!fin) { setTimeout(bucle, 0); return; }
        AJUSTE = a.resultado();
        AJUSTE.nombre = $("fit-name").value.trim();
        renderAjuste(AJUSTE);
      } catch (e) {
        $("fit-err").innerHTML = "⚠ " + t(e.message);
      }
      btn.disabled = false;
    };
    setTimeout(bucle, 20);
  }

  function renderAjuste(r) {
    var p = r.param, f = function (x, n) { return x === null ? "—" : fmtNum(x, n); };
    var rows = [["m", f(p.m, 5)], ["σ", f(p.s, 5) + " Å"], ["ε/k", f(p.e, 3) + " K"]];
    if (p.eAB) { rows.push(["ε<sup>AB</sup>/k", f(p.eAB, 2) + " K"]); rows.push(["κ<sup>AB</sup>", p.kAB.toPrecision(5)]); }
    if (p.mu) rows.push(["μ (" + t("fit.fixed") + ")", p.mu + " D"]);
    rows.push(["%AAD P<sup>sat</sup>", r.aadP === null ? "—" : fmtNum(r.aadP, 3) + " %"]);
    rows.push(["%AAD ρ<sup>L</sup>", r.aadRho === null ? "—" : fmtNum(r.aadRho, 3) + " %"]);
    rows.push([t("tbl.iterations"), String(r.iteraciones)]);
    if (p.m < 1.0001) rows.push([t("fit.note"), t("fit.mlimit")]);
    filas($("fit-table"), rows);
    // curvas del modelo entre la menor y la mayor T de los datos
    var Ts = r.psat.map(function (q) { return q.T; }).concat(r.dens.map(function (q) { return q.T; }));
    var t0 = Math.min.apply(null, Ts), t1 = Math.max.apply(null, Ts), cP = [], cR = [];
    for (var i = 0; i <= 30; i++) {
      var T = t0 + (t1 - t0) * i / 30, c = r.curva(T);
      cP.push([T, c.P / 1e5]); cR.push([T, c.rho]);
    }
    $("fit-chart-P").innerHTML = r.psat.length ? svgDatos(r.psat.map(function (q) { return [q.T, q.exp / 1e5]; }), cP, "T [K]", "P<tspan dy='-4' font-size='8'>sat</tspan> [bar]", true) : "";
    $("fit-chart-rho").innerHTML = r.dens.length ? svgDatos(r.dens.map(function (q) { return [q.T, q.exp]; }), cR, "T [K]", "ρ [kg/m³]", false) : "";
    var tb = "<tr><th></th><th>T [K]</th><th>exp</th><th>calc</th><th>%</th></tr>";
    r.psat.forEach(function (q) { tb += "<tr><td>P [bar]</td><td>" + q.T.toFixed(2) + "</td><td>" + (q.exp / 1e5).toPrecision(5) + "</td><td>" + (q.calc / 1e5).toPrecision(5) + "</td><td>" + (100 * (q.calc / q.exp - 1)).toFixed(2) + "</td></tr>"; });
    r.dens.forEach(function (q) { tb += "<tr><td>ρ [kg/m³]</td><td>" + q.T.toFixed(2) + "</td><td>" + q.exp.toPrecision(5) + "</td><td>" + q.calc.toPrecision(5) + "</td><td>" + (100 * (q.calc / q.exp - 1)).toFixed(2) + "</td></tr>"; });
    $("fit-points").innerHTML = tb;
    $("fit-results").classList.add("show");
  }

  function guardarAjuste() {
    $("fit-saved").innerHTML = "";
    if (!AJUSTE) return;
    try {
      var p = AJUSTE.param, nombre = $("fit-name").value.trim() || AJUSTE.nombre;
      var key = PCSAFT.agregar({ key: nombre, M: p.M, m: p.m, s: p.s, e: p.e, eAB: p.eAB, kAB: p.kAB, mu: p.mu, ref: "ajuste" });
      guardarUsuario(); refrescarSelects(); listarUsuario();
      $("pc-comp").value = key; infoComp();
      $("fit-saved").innerHTML = t("fit.saved");
    } catch (e) { $("fit-saved").innerHTML = "⚠ " + t(e.message); }
  }

  function cargarCSV(input) {
    var f = input.files && input.files[0];
    if (!f) return;
    var lector = new FileReader();
    lector.onload = function () { $(input.dataset.target).value = String(lector.result); };
    lector.readAsText(f);
  }

  /* ---------------- panel de ecuaciones ---------------- */
  function renderPanelPC() {
    var en = LANG === "en";
    var html = '<div class="eq-section"><h4>' + t("pc.panel.terms") + "</h4>";
    html += kx("\\tilde a^{res} = \\dfrac{A^{res}}{NkT} = \\tilde a^{hc} + \\tilde a^{disp} + \\tilde a^{assoc}");
    html += kx("\\tilde a^{hc} = \\bar m\\,\\tilde a^{hs} - \\sum_i x_i (m_i - 1) \\ln g_{ii}^{hs}(d_{ii}),\\quad d_i = \\sigma_i\\left[1 - 0.12\\,e^{-3\\varepsilon_i/kT}\\right]");
    html += kx("\\tilde a^{disp} = -2\\pi\\rho\\, I_1(\\eta,\\bar m)\\,\\overline{m^2\\varepsilon\\sigma^3} - \\pi\\rho\\,\\bar m\\, C_1\\, I_2(\\eta,\\bar m)\\,\\overline{m^2\\varepsilon^2\\sigma^3}");
    html += kx("\\tilde a^{assoc} = \\sum_i x_i \\sum_{A_i}\\left[\\ln X^{A_i} - \\tfrac{X^{A_i}}{2} + \\tfrac12\\right],\\quad X^{A_i} = \\Big[1 + \\rho \\sum_j x_j \\sum_{B_j} X^{B_j} \\Delta^{A_iB_j}\\Big]^{-1}");
    html += kx("\\Delta^{A_iB_j} = g_{ij}^{hs}\\,\\sigma_{ij}^3\\,\\kappa^{A_iB_j}\\left[e^{\\varepsilon^{A_iB_j}/kT} - 1\\right]");
    html += '<div class="note">' + (en
      ? "2B scheme: one donor and one acceptor site per molecule. Water uses a temperature-dependent σ(T) = 2.7927 + 10.11 e<sup>−0.01775T</sup> − 1.417 e<sup>−0.01146T</sup> Å."
      : "Esquema 2B: un sitio dador y uno aceptor por molécula. El agua usa σ(T) = 2,7927 + 10,11 e<sup>−0,01775T</sup> − 1,417 e<sup>−0,01146T</sup> Å.") + "</div></div>";
    html += '<div class="eq-section"><h4>' + t("pc.panel.dipole") + "</h4>";
    html += kx("\\tilde a^{dd} = \\dfrac{\\tilde a_2}{1 - \\tilde a_3/\\tilde a_2},\\quad \\tilde a_2 = -\\pi\\rho \\sum_i\\sum_j x_i x_j \\dfrac{\\mu_i^2\\mu_j^2}{m_i m_j\\,\\sigma_{ij}^3\\,(kT)^2} J_{2,ij}");
    html += kx("\\tilde a_3 = -\\tfrac{4\\pi^2}{3}\\rho^2 \\sum_i\\sum_j\\sum_k x_i x_j x_k \\dfrac{\\mu_i^2\\mu_j^2\\mu_k^2}{m_i m_j m_k\\,\\sigma_{ij}\\sigma_{ik}\\sigma_{jk}\\,(kT)^3} J_{3,ijk}");
    html += '<div class="note">' + (en
      ? "Gross and Vrabec (2006) dipolar term, only for compounds with μ &gt; 0 (refrigerants, acetone, chloroform, H<sub>2</sub>S)."
      : "Término dipolar de Gross y Vrabec (2006), solo para compuestos con μ &gt; 0 (refrigerantes, acetona, cloroformo, H<sub>2</sub>S).") + "</div></div>";
    html += '<div class="eq-section"><h4>' + t("pc.panel.mix") + "</h4>";
    html += kx("\\sigma_{ij} = \\tfrac12(\\sigma_i + \\sigma_j),\\quad \\varepsilon_{ij} = \\sqrt{\\varepsilon_i\\varepsilon_j}\\,(1 - k_{ij}),\\quad k_{ij}(T) = a + b\\,(T - 351.15\\,\\mathrm{K})");
    html += kx("\\varepsilon^{A_iB_j} = \\tfrac12(\\varepsilon^{A_iB_i} + \\varepsilon^{A_jB_j}),\\quad \\kappa^{A_iB_j} = \\sqrt{\\kappa^{A_iB_i}\\kappa^{A_jB_j}}\\left(\\dfrac{\\sqrt{\\sigma_i\\sigma_j}}{\\sigma_{ij}}\\right)^3");
    html += '<div class="note">' + (en
      ? "Pairs without a fitted k<sub>ij</sub> use k<sub>ij</sub> = 0 (pure prediction)."
      : "Los pares sin k<sub>ij</sub> ajustado usan k<sub>ij</sub> = 0 (predicción pura).") + "</div></div>";
    html += '<div class="eq-section"><h4>' + t("pc.panel.props") + "</h4>";
    html += kx("Z = 1 + \\rho\\left(\\dfrac{\\partial \\tilde a^{res}}{\\partial \\rho}\\right)_{T,x},\\quad \\ln\\varphi_i = \\left(\\dfrac{\\partial\\, n\\tilde a^{res}}{\\partial n_i}\\right)_{T,V,n_j} - \\ln Z");
    html += kx("\\dfrac{H^R}{RT} = -T\\left(\\dfrac{\\partial \\tilde a^{res}}{\\partial T}\\right)_{\\rho} + Z - 1,\\quad \\dfrac{G^R}{RT} = \\tilde a^{res} + Z - 1 - \\ln Z,\\quad S^R = \\dfrac{H^R - G^R}{T}");
    html += '<div class="note">' + (en
      ? "Derivatives are taken numerically (central differences). Density is solved by Newton on each branch; the stable phase is the one with the lower φ."
      : "Las derivadas se toman numéricamente (diferencias centradas). La densidad se resuelve por Newton en cada rama; la fase estable es la de menor φ.") + "</div></div>";
    // tabla de parámetros
    var filasP = PCSAFT.ORDEN.map(function (k) {
      var c = PCSAFT.LIB[k];
      return "<tr><td>" + nombrePC(c) + "</td><td>" + c.m.toPrecision(5) + "</td><td>" + (c.sT ? "σ(T)" : c.s.toFixed(4)) +
        "</td><td>" + c.e.toFixed(2) + "</td><td>" + (c.eAB ? c.eAB.toFixed(1) : "—") + "</td><td>" + (c.kAB || "—") +
        "</td><td>" + (c.mu || "—") + "</td></tr>";
    }).join("");
    html += '<div class="eq-section"><h4>' + t("pc.tbl.params") + '</h4><div class="pc-scroll"><table class="roots-table">' +
      "<tr><th></th><th>m</th><th>σ [Å]</th><th>ε/k [K]</th><th>ε<sup>AB</sup>/k [K]</th><th>κ<sup>AB</sup></th><th>μ [D]</th></tr>" + filasP + "</table></div></div>";
    html += renderRefs([
      "Gross J., Sadowski G. (2001). Ind. Eng. Chem. Res. 40, 1244–1260.",
      "Gross J., Sadowski G. (2002). Ind. Eng. Chem. Res. 41, 5510–5515.",
      "Cameretti L. F., Sadowski G. (2008). Chem. Eng. Process. 47, 1018–1025.",
      "Gross J., Vrabec J. (2006). AIChE J. 52, 1194–1204.",
      "Esper T., Bauer G., Rehner P., Gross J. (2023). Ind. Eng. Chem. Res. 62, 15300–15310."
    ]);
    $("eq-panel-pc").innerHTML = html;
  }

  window.binarioRellenar = function () {
    llenarSelect($("pc-c1"), "Etanol");
    llenarSelect($("pc-c2"), "Agua");
    actualizarKij();
  };
  window.binarioSvg = svgCurvas;
  window.binarioLimpiar = function () { $("pc-results-vle").classList.remove("show"); ESTADO.vle = null; };

  /* Redibuja lo que esté en pantalla al cambiar de idioma */
  window.pcsaftRedibujar = function () {
    llenarSelect($("pc-comp"), "Etanol");
    llenarSelect($("pc-c1"), "Etanol");
    llenarSelect($("pc-c2"), "Agua");
    infoComp();
    listarUsuario();
    if (cubica()) { if (window.mezclasActualizar) window.mezclasActualizar(); }
    else {
      var k1 = $("pc-c1").value, k2 = $("pc-c2").value, par = PCSAFT.kijPar(k1, k2);
      $("pc-kij-info").innerHTML = k1 === k2 ? t("err.pc.same") : (par.ajustado ? t("pc.kij.fit") : t("pc.kij.none"));
    }
    if ($("pc-results").classList.contains("show")) {
      if (ESTADO.puro) renderPuro(PCSAFT.puro(ESTADO.puro.key, ESTADO.puro.T, ESTADO.puro.P));
      else if (ESTADO.sat) renderSat(PCSAFT.psat(ESTADO.sat.key, ESTADO.sat.T));
    }
    if ($("pc-results-vle").classList.contains("show") && ESTADO.vle) renderVLE(ESTADO.vle);
    if ($("fit-results").classList.contains("show") && AJUSTE) renderAjuste(AJUSTE);
    if ($("eq-panel-pc").classList.contains("open")) renderPanelPC();
  };

  /* ---------------- eventos ---------------- */
  document.querySelectorAll(".vista-btn").forEach(function (b) {
    b.addEventListener("click", function () { mostrarVista(b.dataset.vista); });
  });
  document.querySelectorAll(".pc-mode-btn").forEach(function (b) {
    b.addEventListener("click", function () { modoVLE(b.dataset.pcmode); });
  });
  $("pc-comp").addEventListener("change", infoComp);
  $("pc-c1").addEventListener("change", actualizarKij);
  $("pc-c2").addEventListener("change", actualizarKij);
  $("pc-calc").addEventListener("click", calcPuro);
  $("pc-calc-sat").addEventListener("click", calcSat);
  $("pc-calc-vle").addEventListener("click", calcVLE);
  setupToggle("eq-toggle-pc", "eq-panel-pc", renderPanelPC);

  $("pc-u-add").addEventListener("click", agregarUsuario);
  $("fit-run").addEventListener("click", correrAjuste);
  $("fit-save").addEventListener("click", guardarAjuste);
  document.querySelectorAll(".pc-file input").forEach(function (inp) {
    inp.addEventListener("change", function () { cargarCSV(inp); });
  });
  setupToggle("fit-ini-toggle", "fit-ini-panel", function () {});
  cargarUsuario();
  llenarSelect($("pc-comp"), "Etanol");
  llenarSelect($("pc-c1"), "Etanol");
  llenarSelect($("pc-c2"), "Agua");
  $("pc-comp").value = "Etanol"; $("pc-c1").value = "Etanol"; $("pc-c2").value = "Agua";
  infoComp();
  actualizarKij();
  listarUsuario();

  var vista = "cubicas";
  try { vista = localStorage.getItem("eoscalc-vista") || "cubicas"; } catch (e) { /* ignorar */ }
  var h = location.hash.replace("#", "");
  if (VISTAS.indexOf(h) >= 0) vista = h;
  mostrarVista(vista);
})();
