# -*- coding: utf-8 -*-
"""
Prueba las dos versiones de EoSCalc en Chromium y corre los casos de
validacion que estan en COMO_INSTALAR.md:

    CO2   a 350 K y 100 bar con PR  ->  H^R ~ -4,02 kJ/mol
    Agua  a 500 K y  10 bar con PR  ->  phi ~ 0,962
    n-Butano a 350 K, P^sat por isofugacidad

Verifica ademas que KaTeX quedo disponible (las formulas se renderizan y
no caen al texto plano de respaldo) y que la consola no tira errores.
"""

import sys
from playwright.sync_api import sync_playwright

CASOS = [
    ('CO2', 'pr', 350.0, 100.0),
    ('Agua', 'pr', 500.0, 10.0),
    ('Butano', 'pr', 350.0, 9.46),
]


def probar(url, etiqueta):
    print('\n' + '=' * 66)
    print(etiqueta)
    print('=' * 66)
    ok = True
    with sync_playwright() as p:
        nav = p.chromium.launch(executable_path='/opt/pw-browsers/chromium')
        pag = nav.new_page()
        errores = []
        pag.on('console', lambda m: errores.append(m.text)
               if m.type == 'error' else None)
        pag.on('pageerror', lambda e: errores.append(str(e)))
        pag.goto(url)
        pag.wait_for_timeout(1200)

        katex = pag.evaluate("typeof katex !== 'undefined'")
        print('KaTeX disponible: %s' % ('si' if katex else 'NO'))
        ok = ok and katex

        for nombre, eos, T, P in CASOS:
            pag.fill('#search', nombre)
            pag.wait_for_timeout(200)
            opciones = pag.eval_on_selector_all(
                '#component option', 'els => els.map(e => e.textContent)')
            if not opciones:
                print('  %-9s NO se encontro en la lista' % nombre)
                ok = False
                continue
            pag.select_option('#component', index=0)
            pag.select_option('#eos', eos)
            pag.fill('#T', str(T))
            pag.fill('#P', str(P))
            pag.click('#calc')
            pag.wait_for_timeout(400)

            filas = pag.eval_on_selector_all(
                '#props-table tr',
                'els => els.map(e => e.innerText.replace(/\\s+/g, " ").trim())')
            fase = pag.inner_text('#phase-line').strip()
            print('  %-9s %s  ->  %s' % (nombre, opciones[0][:28], fase))
            for f in filas:
                print('      ' + f)
            if not filas:
                ok = False

        # presion de saturacion, con el ultimo componente seleccionado
        pag.fill('#search', 'Butano')
        pag.wait_for_timeout(200)
        pag.select_option('#component', index=0)
        pag.select_option('#eos', 'pr')
        pag.fill('#T-sat', '350')
        pag.click('#calc-sat')
        pag.wait_for_timeout(600)
        sat = pag.eval_on_selector_all(
            '#sat-table tr',
            'els => els.map(e => e.innerText.replace(/\\s+/g, " ").trim())')
        print('  P^sat de n-butano a 350 K (PR):')
        for f in sat:
            print('      ' + f)
        if not sat:
            ok = False

        # que las formulas se rendericen de verdad
        pag.click('#eq-toggle-res')
        pag.wait_for_timeout(500)
        n_katex = pag.eval_on_selector_all(
            '#eq-panel-res .katex', 'els => els.length')
        print('  formulas KaTeX renderizadas en el panel: %d' % n_katex)
        ok = ok and n_katex > 0

        reales = [e for e in errores if 'sw.js' not in e
                  and 'ServiceWorker' not in e and 'service worker' not in e.lower()]
        print('  errores de consola: %s' % (reales if reales else 'ninguno'))
        ok = ok and not reales
        nav.close()
    print('  RESULTADO: %s' % ('todo bien' if ok else 'REVISAR'))
    return ok


if __name__ == '__main__':
    a = probar(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else sys.argv[1])
    sys.exit(0 if a else 1)
