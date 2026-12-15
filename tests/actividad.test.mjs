// EoSCalc — pruebas de los modelos de coeficiente de actividad (OpenSpec: coeficientes-actividad)
// Corre con:  node --test
// Los valores de referencia UNIFAC se obtuvieron con el paquete Python `thermo`
// (UNIFAC original: mismos parámetros DDBST; Dortmund: thermo usa DOUFIP2016,
// por eso la tolerancia es más holgada).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIR = process.env.EOSCALC_DIR ? path.resolve(process.env.EOSCALC_DIR) : RAIZ;
const ctx = vm.createContext({ console, Math, Object });
for (const f of ['eos-i18n.js', 'eos-pcsaft.js', 'eos-unifac-datos.js', 'eos-antoine-datos.js', 'eos-actividad.js']) {
  vm.runInContext(fs.readFileSync(path.join(DIR, f), 'utf8'), ctx, { filename: f });
}
const A = vm.runInContext('ACTIVIDAD', ctx);
const I18N = vm.runInContext('I18N', ctx);
const cerca = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: ${a} frente a ${b}`);

const REF = [
  // [k1, k2, T, x1, γ UNIFAC original, γ UNIFAC Dortmund]  (thermo)
  ['Etanol', 'Agua', 330, 0.3, [1.6517669791224592, 1.2275811540883677], [1.7243461829353581, 1.1923432773217095]],
];

test('UNIFAC original y Dortmund coinciden con thermo (etanol-agua)', () => {
  for (const [k1, k2, T, x1, gU, gD] of REF) {
    const lu = A.lnGammaUNIFAC([k1, k2], [x1, 1 - x1], T, 'U');
    const ld = A.lnGammaUNIFAC([k1, k2], [x1, 1 - x1], T, 'D');
    cerca(Math.exp(lu[0]), gU[0], 1e-9, 'UNIFAC γ1'); cerca(Math.exp(lu[1]), gU[1], 1e-9, 'UNIFAC γ2');
    cerca(Math.exp(ld[0]), gD[0], 1e-3, 'DO γ1'); cerca(Math.exp(ld[1]), gD[1], 1e-3, 'DO γ2');
  }
});

test('Los modelos dan ln γ = 0 para el componente puro', () => {
  const p = { margules1: [1.2], margules2: [0.8, 1.5], vanlaar: [1.6, 0.9], wilson: [300, 600], nrtl: [-50, 700], uniquac: [100, 250] };
  for (const m of Object.keys(p)) {
    const g = A.lnGamma({ k1: 'Etanol', k2: 'Agua', modelo: m, p: p[m], alfa: 0.3 }, 1, 340);
    cerca(g[0], 0, 1e-8, `${m} ln γ1 en x1 = 1`);
  }
});

test('Margules de 1 parámetro: ln γ1 = A x2²', () => {
  const g = A.lnGamma({ k1: 'Etanol', k2: 'Agua', modelo: 'margules1', p: [1.2] }, 0.3, 340);
  cerca(g[0], 1.2 * 0.49, 1e-12, 'ln γ1'); cerca(g[1], 1.2 * 0.09, 1e-12, 'ln γ2');
});

test('El ajuste recupera los parámetros de datos sintéticos', () => {
  const casos = { margules1: [1.2], margules2: [0.8, 1.5], vanlaar: [1.6, 0.9], wilson: [300, 600], nrtl: [-50, 700], uniquac: [100, 250] };
  for (const [m, p] of Object.entries(casos)) {
    const sis = { k1: 'Etanol', k2: 'Agua', modelo: m, p, alfa: 0.3 };
    const datos = [0.05, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9].map((x1) => {
      const b = A.burbujaP(sis, x1, 340);
      return { T: 340, P: b.P, x1, y1: b.y1 };
    });
    const r = A.ajustar({ k1: 'Etanol', k2: 'Agua', modelo: m, alfa: 0.3 }, datos);
    p.forEach((v, i) => cerca(r.p[i], v, 1e-3 * Math.max(1, Math.abs(v)), `${m} p${i + 1}`));
    assert.ok(r.aadP < 1e-4, `${m} %AAD P = ${r.aadP}`);
  }
});

test('T-x-y de etanol-agua con UNIFAC-DO a 1 atm: azeótropo cerca de x = 0,90', () => {
  const r = A.txy({ k1: 'Etanol', k2: 'Agua', modelo: 'unifacdo' }, 101325, 40);
  assert.ok(!r.error, r.error);
  assert.ok(r.completo, 'todos los puntos convergen');
  assert.ok(r.az, 'detecta el azeótropo');
  cerca(r.az.x, 0.896, 0.01, 'x azeotrópico');
  cerca(r.az.v, 351.5, 0.5, 'T azeotrópica');
});

test('UNIFAC informa cuando un compuesto no tiene grupos', () => {
  assert.equal(A.unifacDisponible('Etanol', 'Agua', 'U'), true);
  assert.equal(A.unifacDisponible('Metano', 'Agua', 'U'), false);
  assert.throws(() => A.burbujaP({ k1: 'Metano', k2: 'Agua', modelo: 'unifac' }, 0.5, 300));
});

test('Los modelos predictivos no se ajustan', () => {
  assert.throws(() => A.ajustar({ k1: 'Etanol', k2: 'Agua', modelo: 'unifac' }, [{ T: 340, P: 5e4, x1: 0.5 }]));
});

test('Las claves de texto de la pestaña γ existen en los dos idiomas', () => {
  const claves = Object.keys(I18N).filter((k) => k === 'vista.gamma' || k.startsWith('g.') || k.startsWith('err.act.'));
  assert.ok(claves.length >= 15, `claves: ${claves.length}`);
  for (const k of claves) {
    assert.ok(Array.isArray(I18N[k]) && I18N[k].length === 2 && I18N[k][0] && I18N[k][1], k);
  }
});

test('Antoine (NIST) reproduce la P^sat del agua de IAPWS-95 dentro de 0,5 %', () => {
  // IAPWS-95: T [K], P [Pa]
  for (const [T, P] of [[280, 991.82], [300, 3536.8], [330, 17209], [350, 41682], [373.124, 101325], [400, 245770], [450, 932030]]) {
    const r = A.psatAntoine('Agua', T);
    assert.ok(Math.abs(r / P - 1) < 0.005, `${T} K: ${r} frente a ${P}`);
  }
});

test('Antoine (NIST) da 1 atm en el punto de ebullición normal', () => {
  for (const [k, Tb] of [['Etanol', 351.44], ['Metanol', 337.69], ['Benceno', 353.24], ['Tolueno', 383.75], ['n-Hexano', 341.88], ['Acetona', 329.22], ['1-Butanol', 390.88]]) {
    const r = A.psatAntoine(k, Tb);
    assert.ok(Math.abs(r / 101325 - 1) < 0.01, `${k}: ${r}`);
  }
});

test('P^sat de Antoine es continua aunque haya varias filas', () => {
  for (const k of ['Agua', 'Benceno', 'Tolueno', 'Etanol', 'Ciclohexano']) {
    const a = A.antoineInfo(k);
    for (let T = a.Tmin * 0.9; T < a.Tmax * 1.05; T += 0.05) {
      const d = Math.abs(Math.log(A.psatAntoine(k, T + 0.05) / A.psatAntoine(k, T)));
      assert.ok(d < 0.01, `${k} salta en ${T} K`);
    }
  }
});

test('Sin datos de Antoine se usa PC-SAFT, y se puede elegir PC-SAFT para todos', () => {
  assert.equal(A.fuente('Etanol'), 'antoine');
  assert.equal(A.fuente('Etanol', 'pcsaft'), 'pcsaft');
  assert.equal(A.fuente('Monóxido de carbono'), 'pcsaft');
  assert.equal(A.fuente('R-134a'), 'pcsaft');
  assert.equal(A.antoineInfo('R-134a'), null);
});

test('El diagrama avisa cuando Antoine se extrapola', () => {
  const sis = { k1: 'Etanol', k2: 'Agua', modelo: 'unifacdo' };
  const a = A.txy(sis, 101325, 20);
  assert.equal(a.ext.length, 0);
  const b = A.pxy(sis, 600, 20);
  assert.ok(b.error || b.ext.some((e) => e.k === 'Agua'), 'agua extrapolada a 600 K');
  const c = A.txy({ ...sis, psat: 'pcsaft' }, 101325, 20);
  assert.equal(c.ext.length, 0);
});
