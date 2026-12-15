# -*- coding: utf-8 -*-
"""
Prueba la version bilingue de EoSCalc.

Comprueba, para cada idioma:
  - que los tres casos de validacion den los MISMOS numeros
  - que el buscador encuentre el compuesto escribiendo en cualquiera de
    los dos idiomas
  - que no quede texto en el idioma equivocado en pantalla
  - que la eleccion sobreviva a recargar la pagina
  - que la consola no tire errores
"""

import re
import sys
from playwright.sync_api import sync_playwright

CASOS = [
    ("CO2", "pr", 350.0, 100.0, "-4.0145"),    # H^R en kJ/mol
    ("Water", "pr", 500.0, 10.0, "0.96232"),   # phi
    ("Butane", "pr", 350.0, 9.46, "0.83762"),  # phi del liquido
]

# palabras que NO pueden aparecer en el otro idioma
FUGA_ES = ["Ecuación de estado", "Componente", "Condiciones", "Resultados",
           "Calcular", "líquido", "raíz", "estable", "Presión", "Temperatura",
           "Iteraciones", "Método", "Régimen", "Referencias", "Base de datos"]
FUGA_EN = ["Equation of state", "Conditions", "Results", "Calculate",
           "liquid", "root", "stable", "Pressure", "Temperature",
           "Iterations", "Method", "Regime", "References", "Database"]


def buscar(pag, texto):
    pag.fill("#search", texto)
    pag.wait_for_timeout(250)
    return pag.eval_on_selector_all("#component option",
                                    "els => els.map(e => e.textContent)")


def correr(url):
    ok = True
    with sync_playwright() as p:
        nav = p.chromium.launch(executable_path="/opt/pw-browsers/chromium")
        ctx = nav.new_context()
        pag = ctx.new_page()
        errores = []
        pag.on("console", lambda m: errores.append(m.text) if m.type == "error" else None)
        pag.on("pageerror", lambda e: errores.append(str(e)))
        pag.goto(url)
        pag.wait_for_timeout(1200)

        numeros = {}

        for idioma in ("es", "en"):
            print("\n" + "=" * 66)
            print("  IDIOMA: %s" % idioma.upper())
            print("=" * 66)
            actual = pag.eval_on_selector("#lang-toggle", "e => e.textContent")
            # el boton muestra el idioma AL QUE se cambia
            if (idioma == "en" and actual == "EN") or (idioma == "es" and actual == "ES"):
                pag.click("#lang-toggle")
                pag.wait_for_timeout(400)

            lang_attr = pag.eval_on_selector("html", "e => e.lang")
            print("  atributo lang del documento : %s" % lang_attr)
            ok = ok and lang_attr == idioma

            # --- buscador bilingue
            for consulta in ("agua", "water", "dióxido", "carbon diox"):
                r = buscar(pag, consulta)
                marca = "si" if r else "NO"
                print("  buscar %-12s -> %-3s %s" % ('"' + consulta + '"', marca,
                                                     r[0] if r else ""))
                ok = ok and bool(r)

            # --- los tres casos
            numeros[idioma] = []
            for nombre, eos, T, P, esperado in CASOS:
                pag.fill("#search", nombre)
                pag.wait_for_timeout(250)
                pag.select_option("#component", index=0)
                pag.select_option("#eos", eos)
                pag.fill("#T", str(T))
                pag.fill("#P", str(P))
                pag.click("#calc")
                pag.wait_for_timeout(400)
                txt = pag.inner_text("#props-table").replace("\n", " ")
                tiene = esperado in txt
                numeros[idioma].append(re.sub(r"\s+", " ", txt))
                print("  %-8s %s  ->  %s" % (nombre, esperado,
                                             "coincide" if tiene else "NO COINCIDE"))
                ok = ok and tiene

            # --- Psat
            pag.fill("#search", "Butane")
            pag.wait_for_timeout(250)
            pag.select_option("#component", index=0)
            pag.fill("#T-sat", "350")
            pag.click("#calc-sat")
            pag.wait_for_timeout(500)
            sat = pag.inner_text("#sat-table").replace("\n", " ")
            tiene = "9.46367" in sat
            print("  Psat n-butano 350 K -> %s" % ("9.46367 bar" if tiene else "NO COINCIDE"))
            ok = ok and tiene

            # --- paneles de formulas abiertos, para revisar su texto
            for b in ("eq-toggle-eos", "eq-toggle-res", "eq-toggle-sat"):
                estado = pag.eval_on_selector("#" + b, "e => e.classList.contains('open')")
                if not estado:
                    pag.click("#" + b)
                    pag.wait_for_timeout(300)

            # --- fuga de idioma
            visible = pag.inner_text("body")
            # con limites de palabra: "estable" contiene "stable" y
            # "raiz" aparece dentro de otras palabras
            fugas = [w for w in (FUGA_EN if idioma == "es" else FUGA_ES)
                     if re.search(r"(?<![\w\u00c0-\u017f])" + re.escape(w) +
                                  r"(?![\w\u00c0-\u017f])", visible)]
            # "vapor" y "Manual" se escriben igual en los dos idiomas
            fugas = [f for f in fugas if f not in ("vapor", "Manual")]
            print("  texto en el idioma equivocado: %s" % (fugas if fugas else "ninguno"))
            ok = ok and not fugas

        # --- persistencia
        print("\n" + "=" * 66)
        pag.reload()
        pag.wait_for_timeout(1200)
        lang_attr = pag.eval_on_selector("html", "e => e.lang")
        print("  tras recargar, el idioma sigue en : %s" % lang_attr)
        ok = ok and lang_attr == "en"

        # --- los numeros tienen que ser identicos en los dos idiomas
        iguales = True
        for a, b in zip(numeros["es"], numeros["en"]):
            na = re.findall(r"-?\d+\.\d+", a)
            nb = re.findall(r"-?\d+\.\d+", b)
            if na != nb:
                iguales = False
                print("  DIFERENCIA numerica:", na, "contra", nb)
        print("  los numeros son identicos en ES y EN : %s" % ("si" if iguales else "NO"))
        ok = ok and iguales

        # el 404 del favicon no es un fallo de la app: eos-app.html no
        # declara icono, y el que se sirve en la carpeta web si lo hace
        reales = [e for e in errores
                  if "sw.js" not in e and "favicon" not in e
                  and "404" not in e]
        print("  errores de consola : %s" % (reales if reales else "ninguno"))
        ok = ok and not reales

        nav.close()

    print("\n  RESULTADO: %s" % ("todo bien" if ok else "REVISAR"))
    return ok


if __name__ == "__main__":
    sys.exit(0 if correr(sys.argv[1]) else 1)
