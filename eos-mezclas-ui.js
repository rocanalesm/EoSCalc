/* EoSCalc — Binario (EoS): cúbicas con reglas de mezclado y ajuste de
   parámetros binarios. Usa MEZCLAS (eos-mezclas.js), ACTIVIDAD y PCSAFT,
   y los ayudantes que expone eos-pcsaft-ui.js. */

(function () {
  var AJ = null;

  var EC_REGLA = {
    vdw: "a = \\sum_i\\sum_j x_i x_j \\sqrt{a_i a_j}\\,(1 - k_{ij}),\\quad b = \\sum_i\\sum_j x_i x_j \\tfrac{b_i + b_j}{2}(1 - l_{ij})",
    hv: "\\dfrac{a}{b} = \\sum_i x_i \\dfrac{a_i}{b_i} - \\dfrac{G^E}{C_{HV}},\\quad b = \\sum_i x_i b_i",
    mhv1: "\\alpha = \\sum_i x_i\\alpha_i + \\dfrac{1}{q_1}\\Big[\\dfrac{G^E}{RT} + \\sum_i x_i \\ln\\dfrac{b}{b_i}\\Big],\\quad \\alpha = \\dfrac{a}{bRT},\\; b = \\sum_i x_i b_i",
    mhv2: "q_1\\Big(\\alpha - \\sum_i x_i\\alpha_i\\Big) + q_2\\Big(\\alpha^2 - \\sum_i x_i\\alpha_i^2\\Big) = \\dfrac{G^E}{RT} + \\sum_i x_i \\ln\\dfrac{b}{b_i}",
    ws: "\\begin{gathered} b = \\dfrac{\\sum_i\\sum_j x_i x_j \\left(b - \\frac{a}{RT}\\right)_{ij}}{1 - D},\\quad D = \\dfrac{a}{bRT} = \\sum_i x_i\\dfrac{a_i}{b_i RT} - \\dfrac{G^E}{C_{HV}RT} \\\\ \\left(b - \\tfrac{a}{RT}\\right)_{ij} = \\tfrac{1}{2}\\left[\\left(b_i - \\tfrac{a_i}{RT}\\right) + \\left(b_j - \\tfrac{a_j}{RT}\\right)\\right](1 - k_{ij}) \\end{gathered}"
  };

  function cubica() { return $("bin-model").value === "cubica"; }
  function num(id) { return parseFloat($(id).value); }

  function sistema() {
    var regla = $("bin-regla").value, R = MEZCLAS.REGLAS[regla];
    var s = { eos: $("bin-eos").value, regla: regla, k1: $("pc-c1").value, k2: $("pc-c2").value };
    if (R.kij) s.kij = num("bin-kij") || 0;
    if (regla === "vdw") s.lij = num("bin-lij") || 0;
    if (R.ge) {
      var M = ACTIVIDAD.MODELOS[$("bin-ge").value];
      s.ge = $("bin-ge").value; s.alfa = num("bin-alfa");
      s.gp = [];
      if (M.n >= 1) s.gp.push(num("bin-gp1"));
      if (M.n >= 2) s.gp.push(num("bin-gp2"));
    }
    return s;
  }

  function nombreGE(m) { return $("bin-ge").querySelector('option[value="' + m + '"]').textContent; }
  function nombreRegla(r) { return $("bin-regla").querySelector('option[value="' + r + '"]').textContent; }

  /* Texto del resumen del diagrama */
  function r6(v) { return +(+v).toPrecision(6); }
  function descripcion(s) {
    var E = MEZCLAS.EOS[s.eos], txt = E.nombre + " · " + nombreRegla(s.regla);
    if (s.regla === "vdw") txt = E.nombre + " · vdW · k<sub>ij</sub> = " + r6(s.kij) + ", l<sub>ij</sub> = " + r6(s.lij);
    if (s.ge) {
      txt += " + " + nombreGE(s.ge);
      if (s.gp && s.gp.length) txt += " (" + s.gp.map(function (v) { return +v.toPrecision(6); }).join(", ") + (s.ge === "nrtl" ? "; α = " + s.alfa : "") + ")";
    }
    if (s.regla === "ws") txt += " · k<sub>ij</sub> = " + r6(s.kij);
    return txt;
  }

  function actualizar() {
    var cub = cubica();
    $("bin-cub").style.display = cub ? "block" : "none";
    $("pc-kij-box").style.display = cub ? "none" : "block";
    $("bin-model-note").innerHTML = t(cub ? "bin.model.note.cub" : "bin.model.note");
    $("bin-vle-note").innerHTML = t(cub ? "bin.vle.note.cub" : "pc.vle.note");
    $("bin-fit-lij-box").style.display = cub && $("bin-regla").value === "vdw" ? "flex" : "none";
    $("bin-fit-b-box").style.display = cub ? "none" : "flex";
    if (!cub) return;
    var regla = $("bin-regla").value, R = MEZCLAS.REGLAS[regla], E = MEZCLAS.EOS[$("bin-eos").value];
    $("bin-kij-box").style.display = R.kij ? "block" : "none";
    $("bin-lij-box").style.display = regla === "vdw" ? "block" : "none";
    $("bin-ge-box").style.display = R.ge ? "block" : "none";
    var eq = EC_REGLA[regla];
    if (regla === "mhv1") eq += ",\\quad q_1 = " + E.q1;
    if (regla === "mhv2") eq += ",\\quad q_1 = " + E.mhv2[0] + ",\\; q_2 = " + E.mhv2[1];
    if (regla === "hv") eq += ",\\quad C_{HV} = \\tfrac{1}{\\delta_1 - \\delta_2}\\ln\\tfrac{1 + \\delta_1}{1 + \\delta_2} = " + MEZCLAS.cHV(E).toFixed(5);
    if (regla === "ws") eq = eq.replace("\\end{gathered}", ",\\quad C_{HV} = " + MEZCLAS.cHV(E).toFixed(5) + " \\end{gathered}");
    $("bin-regla-eq").innerHTML = kx(eq);
    if (R.ge) {
      var m = $("bin-ge").value, M = ACTIVIDAD.MODELOS[m], u = M.unidades ? " [" + M.unidades + "]" : "";
      $("bin-gbox1").style.display = M.n >= 1 ? "block" : "none";
      $("bin-gbox2").style.display = M.n >= 2 ? "block" : "none";
      $("bin-gl1").innerHTML = (M.pars[0] || "").replace(/(\d+)$/, "<sub>$1</sub>") + u;
      $("bin-gl2").innerHTML = (M.pars[1] || "").replace(/(\d+)$/, "<sub>$1</sub>") + u;
      $("bin-gbox-alfa").style.display = m === "nrtl" ? "block" : "none";
      var k1 = $("pc-c1").value, k2 = $("pc-c2").value, info = t("bin.ge.src");
      if (M.predictivo) info = (ACTIVIDAD.unifacDisponible(k1, k2, M.version) ? t("g.unifac.ok") : t("err.act.unifac")) + " " + info;
      $("bin-ge-info").innerHTML = info;
    }
  }

  function cambioModelo() {
    window.binarioLimpiar();
    $("bin-fit-results").classList.remove("show");
    window.binarioRellenar();
    actualizar();
  }

  /* ---------------- ajuste ---------------- */
  function leerDatos() {
    var uT = $("bin-fit-T-unit").value, uP = $("bin-fit-P-unit").value;
    return PCSAFT.leerTabla($("bin-fit-data").value).filter(function (f) { return f.length >= 3; }).map(function (f) {
      return { T: toK(f[0], uT), P: uP === "Pa" ? f[1] : toPa(f[1], uP), x1: f[2], y1: f.length >= 4 ? f[3] : NaN };
    });
  }

  function ajustar() {
    $("bin-fit-err").innerHTML = "";
    $("bin-fit-results").classList.remove("show");
    var btn = $("bin-fit-run"); btn.disabled = true;
    setTimeout(function () {
      try {
        var datos = leerDatos(), k1 = $("pc-c1").value, k2 = $("pc-c2").value, r, sis = null;
        if (k1 === k2) throw new Error("err.pc.same");
        if (cubica()) {
          sis = sistema();
          r = MEZCLAS.ajustar(sis, datos, { lij: $("bin-fit-lij").checked, desdeActual: true });
          // deja los valores ajustados en la tarjeta de cálculo
          var s2 = r.sis;
          if (s2.kij !== undefined) $("bin-kij").value = +s2.kij.toPrecision(6);
          if (s2.lij !== undefined) $("bin-lij").value = +s2.lij.toPrecision(6);
          if (s2.gp && s2.gp.length) {
            $("bin-gp1").value = +s2.gp[0].toPrecision(6);
            if (s2.gp.length > 1) $("bin-gp2").value = +s2.gp[1].toPrecision(6);
          }
          sis = s2;
        } else {
          var conB = $("bin-fit-b").checked, a0 = num("pc-kij-a"), b0 = num("pc-kij-b") || 0;
          r = MEZCLAS.ajustarPCSAFT(k1, k2, datos, conB, conB ? [a0, b0] : [a0]);
          $("pc-kij-a").value = +r.p[0].toPrecision(6);
          $("pc-kij-b").value = conB ? +r.p[1].toPrecision(6) : 0;
        }
        AJ = { r: r, sis: sis, k1: k1, k2: k2, datos: datos };
        renderAjuste();
      } catch (e) { $("bin-fit-err").innerHTML = "⚠ " + t(e.message); }
      btn.disabled = false;
    }, 20);
  }

  function renderAjuste() {
    var r = AJ.r, rows = r.nombres.map(function (n, i) {
      var u = "";
      if (AJ.sis && AJ.sis.ge && i < (AJ.sis.gp || []).length) { var M = ACTIVIDAD.MODELOS[AJ.sis.ge]; u = M.unidades ? " " + M.unidades : ""; }
      var et = n === "kij" ? "k<sub>ij</sub>" : n === "lij" ? "l<sub>ij</sub>" : n.replace(/(\d+)$/, "<sub>$1</sub>");
      return [et, r.p[i].toPrecision(6) + u];
    });
    rows.unshift([t("bin.lbl.model"), AJ.sis ? descripcion(AJ.sis) : "PC-SAFT"]);
    rows.push(["%AAD P", fmt(r.aadP, 3) + " %"]);
    rows.push(["AAD y<sub>1</sub>", r.aadY === null ? "—" : r.aadY.toFixed(4)]);
    $("bin-fit-table").innerHTML = rows.map(function (q) { return "<tr><td>" + q[0] + "</td><td>" + q[1] + "</td></tr>"; }).join("");
    // gráfico si los datos son isotérmicos o isobáricos
    var d = AJ.datos.filter(function (q) { return q.T > 0 && q.P > 0; });
    var Ts = d.map(function (q) { return q.T; }), Ps = d.map(function (q) { return q.P; });
    var rango = function (v) { return (Math.max.apply(null, v) - Math.min.apply(null, v)) / Math.max.apply(null, v); };
    var html = "";
    try {
      var kij = { a: r.p[0], b: r.p[1] || 0 }, c, pts = [];
      if (rango(Ts) < 0.002) {
        c = AJ.sis ? MEZCLAS.pxy(AJ.sis, Ts[0], 40) : PCSAFT.pxy(AJ.k1, AJ.k2, Ts[0], kij, 40);
        d.forEach(function (q) { pts.push([q.x1, q.P / 1e5]); if (isFinite(q.y1)) pts.push([q.y1, q.P / 1e5]); });
        if (!c.error) html = window.actividadSvg(c.x, c.y, c.P.map(function (p) { return p / 1e5; }), "P [bar]", null, false, pts);
      } else if (rango(Ps) < 0.005) {
        c = AJ.sis ? MEZCLAS.txy(AJ.sis, Ps[0], 40) : PCSAFT.txy(AJ.k1, AJ.k2, Ps[0], kij, 40);
        d.forEach(function (q) { pts.push([q.x1, q.T]); if (isFinite(q.y1)) pts.push([q.y1, q.T]); });
        if (!c.error) html = window.actividadSvg(c.x, c.y, c.T, "T [K]", null, false, pts);
      }
    } catch (e) { html = ""; }
    $("bin-fit-chart").innerHTML = html;
    var tb = "<tr><th>T [K]</th><th>x₁</th><th>P exp</th><th>P calc</th><th>y₁ exp</th><th>y₁ calc</th></tr>";
    r.puntos.forEach(function (q) {
      tb += "<tr><td>" + q.T.toFixed(2) + "</td><td>" + q.x1.toFixed(4) + "</td><td>" + (q.Pexp / 1e5).toPrecision(5) + "</td><td>" +
        (isFinite(q.Pcalc) ? (q.Pcalc / 1e5).toPrecision(5) : "—") + "</td><td>" + (isFinite(q.yexp) ? q.yexp.toFixed(4) : "—") +
        "</td><td>" + (isFinite(q.ycalc) ? q.ycalc.toFixed(4) : "—") + "</td></tr>";
    });
    $("bin-fit-points").innerHTML = tb;
    $("bin-fit-results").classList.add("show");
  }

  window.mezclasSistema = sistema;
  window.mezclasDescripcion = descripcion;
  window.mezclasActualizar = actualizar;
  window.mezclasRedibujar = function () {
    actualizar();
    if ($("bin-fit-results").classList.contains("show") && AJ) renderAjuste();
  };

  $("bin-model").addEventListener("change", cambioModelo);
  ["bin-eos", "bin-regla", "bin-ge"].forEach(function (id) { $(id).addEventListener("change", actualizar); });
  $("bin-fit-run").addEventListener("click", ajustar);
  actualizar();
  // KaTeX se carga con defer
  window.addEventListener("load", actualizar);
})();
