/* EoSCalc — Pestaña de coeficientes de actividad / Activity-coefficient tab
   Usa ACTIVIDAD (eos-actividad.js), PCSAFT (para P^sat y la lista de
   compuestos) y las utilidades de eos-engine.js y eos-ui.js. */

(function () {
  var EST = { modo: "txy", res: null, sis: null, fit: null };

  var ECUACIONES = {
    margules1: "\\ln\\gamma_1 = A\\,x_2^2,\\quad \\ln\\gamma_2 = A\\,x_1^2",
    margules2: "\\ln\\gamma_1 = x_2^2\\,[A_{12} + 2(A_{21} - A_{12})\\,x_1]",
    vanlaar: "\\ln\\gamma_1 = A_{12}\\left(\\dfrac{A_{21}x_2}{A_{12}x_1 + A_{21}x_2}\\right)^2",
    wilson: "\\ln\\gamma_1 = -\\ln(x_1 + \\Lambda_{12}x_2) + x_2\\left(\\dfrac{\\Lambda_{12}}{x_1 + \\Lambda_{12}x_2} - \\dfrac{\\Lambda_{21}}{x_2 + \\Lambda_{21}x_1}\\right),\\quad \\Lambda_{ij} = \\dfrac{V_j}{V_i}e^{-a_{ij}/T}",
    nrtl: "\\ln\\gamma_1 = x_2^2\\left[\\tau_{21}\\left(\\dfrac{G_{21}}{x_1 + x_2G_{21}}\\right)^2 + \\dfrac{\\tau_{12}G_{12}}{(x_2 + x_1G_{12})^2}\\right],\\quad \\tau_{ij} = \\dfrac{b_{ij}}{T},\\; G_{ij} = e^{-\\alpha\\tau_{ij}}",
    uniquac: "\\ln\\gamma_i = \\ln\\gamma_i^{C}(r, q) + q_i\\Big[1 - \\ln\\sum_j\\theta_j\\tau_{ji} - \\sum_j\\dfrac{\\theta_j\\tau_{ij}}{\\sum_k\\theta_k\\tau_{kj}}\\Big],\\quad \\tau_{ij} = e^{-a_{ij}/T}",
    unifac: "\\ln\\gamma_i = \\ln\\gamma_i^{C} + \\sum_k \\nu_k^{(i)}\\left[\\ln\\Gamma_k - \\ln\\Gamma_k^{(i)}\\right],\\quad \\Psi_{mn} = e^{-a_{mn}/T}",
    unifacdo: "\\ln\\gamma_i^{C} = 1 - V_i' + \\ln V_i' - 5q_i\\left(1 - \\tfrac{V_i}{F_i} + \\ln\\tfrac{V_i}{F_i}\\right),\\quad \\Psi_{mn} = e^{-(a_{mn} + b_{mn}T + c_{mn}T^2)/T}"
  };

  function nombre(k) { var c = PCSAFT.LIB[k]; return c && c.usuario ? k : nombreComp({ name: k }); }

  function llenar(sel, def) {
    var prev = sel.value || def;
    sel.innerHTML = "";
    PCSAFT.ORDEN.forEach(function (k) {
      var o = document.createElement("option");
      o.value = k; o.textContent = nombre(k);
      sel.appendChild(o);
    });
    sel.value = prev;
    if (!sel.value) sel.value = def;
  }

  function sistema() {
    var m = $("g-model").value, M = ACTIVIDAD.MODELOS[m];
    var p = [];
    if (M.n >= 1) p.push(parseFloat($("g-p1").value));
    if (M.n >= 2) p.push(parseFloat($("g-p2").value));
    return { k1: $("g-c1").value, k2: $("g-c2").value, modelo: m, p: p, alfa: parseFloat($("g-alfa").value), psat: $("g-psat").value };
  }

  function actualizarModelo() {
    var m = $("g-model").value, M = ACTIVIDAD.MODELOS[m];
    var u = M.unidades ? " [" + M.unidades + "]" : "";
    $("g-box1").style.display = M.n >= 1 ? "block" : "none";
    $("g-box2").style.display = M.n >= 2 ? "block" : "none";
    $("g-l1").innerHTML = (M.pars[0] || "") .replace(/(\d+)$/, "<sub>$1</sub>") + u;
    $("g-l2").innerHTML = (M.pars[1] || "").replace(/(\d+)$/, "<sub>$1</sub>") + u;
    $("g-box-alfa").style.display = m === "nrtl" ? "block" : "none";
    $("g-eq").innerHTML = kx(ECUACIONES[m]);
    var k1 = $("g-c1").value, k2 = $("g-c2").value, info = "";
    if (M.predictivo) {
      info = ACTIVIDAD.unifacDisponible(k1, k2, M.version) ? t("g.unifac.ok") : t("err.act.unifac");
    } else if (m === "uniquac") {
      var a = ACTIVIDAD.rq(k1), b = ACTIVIDAD.rq(k2);
      info = a && b ? "r<sub>1</sub> = " + a.r.toFixed(4) + ", q<sub>1</sub> = " + a.q.toFixed(4) + " · r<sub>2</sub> = " + b.r.toFixed(4) + ", q<sub>2</sub> = " + b.q.toFixed(4) + " (" + t("g.rq.src") + ")" : t("err.act.rq");
    } else if (m === "wilson") {
      try { info = "V<sub>1</sub> = " + ACTIVIDAD.Vliq(k1).toFixed(2) + ", V<sub>2</sub> = " + ACTIVIDAD.Vliq(k2).toFixed(2) + " cm³/mol (" + t("g.v.src") + ")"; }
      catch (e) { info = ""; }
    }
    $("g-model-info").innerHTML = info;
    infoPsat();
  }

  /* De dónde sale P^sat de cada compuesto */
  function infoPsat() {
    var ped = $("g-psat").value;
    $("g-psat-info").innerHTML = [$("g-c1").value, $("g-c2").value].map(function (k) {
      if (ACTIVIDAD.fuente(k, ped) === "antoine") {
        var a = ACTIVIDAD.antoineInfo(k);
        return nombre(k) + ": Antoine, " + a.filas.length + " " + t("g.psat.filas") + ", " + fmt(a.Tmin, 1) + "–" + fmt(a.Tmax, 1) + " K (CAS " + a.cas + ")";
      }
      return nombre(k) + ": PC-SAFT" + (ped === "antoine" ? " (" + t("g.psat.sin") + ")" : "");
    }).join("<br>");
  }
  function avisoExt(ext) {
    if (!ext || !ext.length) return "";
    return '<div class="info" style="color:var(--warn)">' + t("g.psat.ext") + " " + ext.map(function (e) {
      return nombre(e.k) + " (" + fmt(e.Tmin, 1) + "–" + fmt(e.Tmax, 1) + " K)";
    }).join(", ") + "</div>";
  }

  function modo(m) {
    EST.modo = m;
    document.querySelectorAll(".g-mode-btn").forEach(function (b) { b.classList.toggle("active", b.dataset.gmode === m); });
    $("g-vP").style.display = m === "txy" ? "block" : "none";
    $("g-vT").style.display = m === "pxy" ? "block" : "none";
  }

  /* Gráfico SVG: curvas (x, v) y (y, v), o y contra x si cuadrado */
  function svg(xsL, xsV, vs, etV, az, cuadrado, puntos) {
    var W = 640, H = cuadrado ? 420 : 340, ml = 58, mr = 14, mt = 12, mb = 40;
    var todos = vs.concat((puntos || []).map(function (q) { return q[1]; }));
    var vmin = cuadrado ? 0 : Math.min.apply(null, todos), vmax = cuadrado ? 1 : Math.max.apply(null, todos);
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
    s += '<text x="' + ((ml + W - mr) / 2) + '" y="' + (H - 6) + '" text-anchor="middle">' + (cuadrado ? "x₁" : "x₁, y₁") + "</text>";
    s += '<text x="14" y="' + ((mt + H - mb) / 2) + '" text-anchor="middle" transform="rotate(-90 14 ' + ((mt + H - mb) / 2) + ')">' + etV + "</text>";
    var poly = function (xs, ys, cls) {
      return '<polyline class="' + cls + '" points="' + xs.map(function (x, k) { return X(x).toFixed(1) + "," + Y(ys[k]).toFixed(1); }).join(" ") + '"/>';
    };
    if (cuadrado) {
      s += '<line class="diag" x1="' + X(0) + '" y1="' + Y(0) + '" x2="' + X(1) + '" y2="' + Y(1) + '"/>' + poly(xsL, vs, "vap");
    } else {
      s += poly(xsL, vs, "liq") + poly(xsV, vs, "vap");
    }
    (puntos || []).forEach(function (q) { s += '<circle class="exp" cx="' + X(q[0]).toFixed(1) + '" cy="' + Y(q[1]).toFixed(1) + '" r="3.5"/>'; });
    if (az) s += '<circle class="az" cx="' + X(az.x) + '" cy="' + Y(cuadrado ? az.x : az.v) + '" r="4"/>';
    return s + "</svg>";
  }

  function calcular() {
    $("g-err").innerHTML = "";
    $("g-results").classList.remove("show");
    var btn = $("g-calc"); btn.disabled = true;
    setTimeout(function () {
      try {
        var s = sistema(), r;
        if (EST.modo === "txy") {
          var P = toPa(parseFloat($("g-P").value), $("g-P-unit").value);
          if (!(P > 0)) throw new Error(t("err.Ppos"));
          r = ACTIVIDAD.txy(s, P, 50);
        } else {
          var T = toK(parseFloat($("g-T").value), $("g-T-unit").value);
          if (!(T > 0)) throw new Error(t("err.Tpos"));
          r = ACTIVIDAD.pxy(s, T, 50);
        }
        if (r.error) throw new Error(t(r.error));
        r.modo = EST.modo; EST.res = r; EST.sis = s;
        render(r, s);
      } catch (e) { $("g-err").innerHTML = "⚠ " + t(e.message); }
      btn.disabled = false;
    }, 20);
  }

  function render(r, s) {
    var txy = r.modo === "txy", vs = txy ? r.T : r.P.map(function (p) { return p / 1e5; });
    var etV = txy ? "T [K]" : "P [bar]";
    var mod = $("g-model").querySelector('option[value="' + s.modelo + '"]').textContent;
    var html = "<div><b>" + nombre(s.k1) + " (1) + " + nombre(s.k2) + " (2)</b> · " + mod + " · " +
      (txy ? "P = " + fmt(r.P / 1e5, 5) + " bar" : "T = " + fmt(r.T, 2) + " K") + "</div>";
    html += '<div class="info">' + (r.az ? t("pc.vle.az") + fmt(r.az.x, 4) + " · " + (txy ? "T ≈ " + fmt(r.az.v, 2) + " K" : "P ≈ " + fmt(r.az.v / 1e5, 5) + " bar") : t("pc.vle.noaz")) + "</div>";
    if (!r.completo) html += '<div class="info" style="color:var(--warn)">' + t("pc.vle.partial") + "</div>";
    html += avisoExt(r.ext);
    $("g-summary").innerHTML = html;
    $("g-chart").innerHTML = svg(r.x, r.y, vs, etV, r.az, false) +
      '<div class="pc-legend"><span style="background:var(--navy)"></span>' + t("pc.vle.liq") + '<span style="background:var(--teal)"></span>' + t("pc.vle.vap") + "</div>";
    $("g-chart-xy").innerHTML = svg(r.x, null, r.y, "y₁", r.az, true);
    var tb = "<tr><th>x₁</th><th>y₁</th><th>" + etV + "</th><th>γ₁</th><th>γ₂</th></tr>";
    r.x.forEach(function (x, i) {
      tb += "<tr><td>" + x.toFixed(4) + "</td><td>" + r.y[i].toFixed(4) + "</td><td>" + (txy ? vs[i].toFixed(3) : vs[i].toFixed(5)) +
        "</td><td>" + r.g1[i].toFixed(4) + "</td><td>" + r.g2[i].toFixed(4) + "</td></tr>";
    });
    $("g-table").innerHTML = tb;
    $("g-results").classList.add("show");
  }

  /* -------- ajuste -------- */
  function ajustar() {
    $("g-fit-err").innerHTML = "";
    $("g-fit-results").classList.remove("show");
    var btn = $("g-fit-run"); btn.disabled = true;
    setTimeout(function () {
      try {
        var uT = $("g-fit-T-unit").value, uP = $("g-fit-P-unit").value;
        var filas = PCSAFT.leerTabla($("g-fit-data").value).filter(function (f) { return f.length >= 3; }).map(function (f) {
          return { T: toK(f[0], uT), P: uP === "Pa" ? f[1] : toPa(f[1], uP), x1: f[2], y1: f.length >= 4 ? f[3] : NaN };
        });
        var s = sistema();
        if (s.k1 === s.k2) throw new Error("err.pc.same");
        var ini = s.p.every(isFinite) && s.p.some(function (v) { return v !== 0; }) ? s.p : null;
        var r = ACTIVIDAD.ajustar(s, filas, ini);
        EST.fit = { r: r, s: s, filas: filas };
        // deja los parámetros ajustados en la tarjeta de cálculo
        $("g-p1").value = r.p[0] !== undefined ? +r.p[0].toPrecision(6) : "";
        if (r.p.length > 1) $("g-p2").value = +r.p[1].toPrecision(6);
        renderAjuste();
      } catch (e) { $("g-fit-err").innerHTML = "⚠ " + t(e.message); }
      btn.disabled = false;
    }, 20);
  }

  function renderAjuste() {
    var f = EST.fit, r = f.r, M = ACTIVIDAD.MODELOS[f.s.modelo], u = M.unidades ? " " + M.unidades : "";
    var rows = M.pars.map(function (n, i) { return [n.replace(/(\d+)$/, "<sub>$1</sub>"), r.p[i].toPrecision(6) + u]; });
    if (f.s.modelo === "nrtl") rows.push(["α (" + t("fit.fixed") + ")", String(f.s.alfa)]);
    rows.push(["%AAD P", fmt(r.aadP, 3) + " %"]);
    rows.push(["AAD y<sub>1</sub>", r.aadY === null ? "—" : r.aadY.toFixed(4)]);
    rows.push(["P<sup>sat</sup>", f.s.psat === "pcsaft" ? "PC-SAFT" : "Antoine (NIST)"]);
    $("g-fit-table").innerHTML = rows.map(function (q) { return "<tr><td>" + q[0] + "</td><td>" + q[1] + "</td></tr>"; }).join("") ;
    $("g-fit-ext").innerHTML = avisoExt(r.ext);
    // gráfico si los datos son isotérmicos o isobáricos
    var Ts = f.filas.map(function (d) { return d.T; }), Ps = f.filas.map(function (d) { return d.P; });
    var rango = function (v) { return (Math.max.apply(null, v) - Math.min.apply(null, v)) / Math.max.apply(null, v); };
    var sF = Object.assign({}, f.s, { p: r.p }), html = "";
    try {
      if (rango(Ts) < 0.002) {
        var c = ACTIVIDAD.pxy(sF, Ts[0], 40), pts = [];
        f.filas.forEach(function (d) { pts.push([d.x1, d.P / 1e5]); if (isFinite(d.y1)) pts.push([d.y1, d.P / 1e5]); });
        html = svg(c.x, c.y, c.P.map(function (p) { return p / 1e5; }), "P [bar]", null, false, pts);
      } else if (rango(Ps) < 0.005) {
        var c2 = ACTIVIDAD.txy(sF, Ps[0], 40), pts2 = [];
        f.filas.forEach(function (d) { pts2.push([d.x1, d.T]); if (isFinite(d.y1)) pts2.push([d.y1, d.T]); });
        html = svg(c2.x, c2.y, c2.T, "T [K]", null, false, pts2);
      }
    } catch (e) { html = ""; }
    $("g-fit-chart").innerHTML = html;
    var tb = "<tr><th>T [K]</th><th>x₁</th><th>P exp</th><th>P calc</th><th>y₁ exp</th><th>y₁ calc</th></tr>";
    r.puntos.forEach(function (q) {
      tb += "<tr><td>" + q.T.toFixed(2) + "</td><td>" + q.x1.toFixed(4) + "</td><td>" + (q.Pexp / 1e5).toPrecision(5) + "</td><td>" + (q.Pcalc / 1e5).toPrecision(5) +
        "</td><td>" + (isFinite(q.yexp) ? q.yexp.toFixed(4) : "—") + "</td><td>" + q.ycalc.toFixed(4) + "</td></tr>";
    });
    $("g-fit-points").innerHTML = tb;
    $("g-fit-results").classList.add("show");
  }

  window.actividadSvg = svg;

  /* -------- integración con el resto -------- */
  window.actividadRefrescar = function () {
    llenar($("g-c1"), "Etanol"); llenar($("g-c2"), "Agua");
    ACTIVIDAD.limpiarCache();
    actualizarModelo();
  };
  window.actividadRedibujar = function () {
    window.actividadRefrescar();
    if ($("g-results").classList.contains("show") && EST.res) render(EST.res, EST.sis);
    if ($("g-fit-results").classList.contains("show") && EST.fit) renderAjuste();
  };

  document.querySelectorAll(".g-mode-btn").forEach(function (b) { b.addEventListener("click", function () { modo(b.dataset.gmode); }); });
  ["g-model", "g-c1", "g-c2", "g-psat"].forEach(function (id) { $(id).addEventListener("change", actualizarModelo); });
  $("g-calc").addEventListener("click", calcular);
  $("g-fit-run").addEventListener("click", ajustar);

  llenar($("g-c1"), "Etanol"); llenar($("g-c2"), "Agua");
  $("g-c1").value = "Etanol"; $("g-c2").value = "Agua";
  actualizarModelo();
  window.addEventListener("load", actualizarModelo);   // KaTeX se carga con defer
})();
