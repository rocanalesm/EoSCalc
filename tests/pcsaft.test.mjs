// EoSCalc — pruebas del motor PC-SAFT (OpenSpec: pcsaft)
// Corre con:  node --test
// Los valores "v27" son los de la calculadora de destilación de origen,
// con la que el motor portado debe coincidir.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIR = process.env.EOSCALC_DIR ? path.resolve(process.env.EOSCALC_DIR) : RAIZ;
const ctx = vm.createContext({ console, Math });
for (const f of ['eos-i18n.js', 'eos-pcsaft.js']) {
  vm.runInContext(fs.readFileSync(path.join(DIR, f), 'utf8'), ctx, { filename: f });
}
const PC = vm.runInContext('PCSAFT', ctx);
const I18N = vm.runInContext('I18N', ctx);
const R = 8.31446261815324;
const cerca = (a, b, tolRel, msg) =>
  assert.ok(Math.abs(a - b) <= tolRel * Math.abs(b), `${msg}: ${a} frente a ${b}`);

test('P^sat del agua a 373,15 K: v27 y dato experimental', () => {
  const r = PC.psat('agua', 373.15);
  assert.ok(!r.error, r.error);
  cerca(r.P / 1e5, 1.014307, 1e-5, 'v27');
  cerca(r.P, 101325, 0.005, 'experimental');
});

test('P^sat del etanol en su punto de ebullición normal (351,44 K)', () => {
  const r = PC.psat('etanol', 351.44);
  cerca(r.P, 101325, 0.01, 'experimental');
});

test('En P^sat se cumple la isofugacidad', () => {
  for (const [k, T] of [['agua', 450], ['metanol', 320], ['propanol', 370], ['acetato', 340]]) {
    const r = PC.psat(k, T);
    assert.ok(!r.error, `${k}: ${r.error}`);
    assert.ok(Math.abs(r.liq.lnphi - r.vap.lnphi) < 1e-8, `${k}: lnφL - lnφV`);
    assert.ok(r.liq.rho > 10 * r.vap.rho, `${k}: fases distintas`);
  }
});

test('Sobre la T crítica del modelo P^sat informa el error', () => {
  assert.equal(PC.psat('agua', 700).error, 'err.pc.supercrit');
});

test('Densidad del agua líquida a 298,15 K y 1 atm', () => {
  const r = PC.puro('agua', 298.15, 101325);
  const liq = r.fases.find((f) => f.tipo === 'liq');
  assert.ok(liq.estable, 'el líquido es la fase estable');
  cerca(liq.dens, 997.05, 0.005, 'densidad');
});

test('G^R = RT ln φ y H^R consistente con d(ln φ)/dT a P constante', () => {
  const T = 400, P = 2e5, h = 0.01;
  const f = (TT) => PC.puro('etanol', TT, P).fases.find((x) => x.tipo === 'vap');
  const v = f(T);
  cerca(v.GR, R * T * Math.log(v.phi), 1e-9, 'G^R');
  const dlnphi = (Math.log(f(T + h).phi) - Math.log(f(T - h).phi)) / (2 * h);
  cerca(v.HR, -R * T * T * dlnphi, 1e-3, 'H^R');
});

test('Burbuja etanol-agua a 1 atm igual a v27', () => {
  const casos = [[0.1, 359.381142, 0.436572], [0.5, 354.106443, 0.635578], [0.9, 351.877042, 0.910232]];
  for (const [x, T, y] of casos) {
    const b = PC.burbujaT('etanol', 'agua', x, 101325, null, 355);
    assert.ok(Math.abs(b.T - T) < 1e-4, `T en x=${x}: ${b.T}`);
    assert.ok(Math.abs(b.y1 - y) < 1e-5, `y en x=${x}: ${b.y1}`);
  }
});

test('Diagrama T-x-y etanol-agua: extremos en los puntos de ebullición del modelo', () => {
  const d = PC.txy('etanol', 'agua', 101325, null, 20);
  assert.ok(d.completo);
  assert.ok(Math.abs(d.T[0] - 373.121) < 0.01, `agua pura ${d.T[0]}`);
  assert.ok(Math.abs(d.T[d.T.length - 1] - 351.660) < 0.01, `etanol puro ${d.T[d.T.length - 1]}`);
  assert.equal(d.y[0], 0); assert.equal(d.y[d.y.length - 1], 1);
});

test('Metanol-agua con kij = -0,065 igual a v27', () => {
  const b = PC.burbujaT('metanol', 'agua', 0.5, 101325, null, 350);
  assert.ok(Math.abs(b.T - 273.15 - 73.513071) < 1e-4, `T ${b.T}`);
  assert.ok(Math.abs(b.y1 - 0.774815) < 1e-5, `y ${b.y1}`);
});

test('P-x-y: los extremos coinciden con la P^sat de cada puro', () => {
  const T = 343.15, d = PC.pxy('etanol', 'agua', T, null, 20);
  assert.ok(d.completo);
  cerca(d.P[0], PC.psat('agua', T).P, 1e-6, 'agua');
  cerca(d.P[d.P.length - 1], PC.psat('etanol', T).P, 1e-6, 'etanol');
});

test('Acetato de etilo-etanol: azeótropo de máximo de presión (mínimo de T)', () => {
  const d = PC.txy('acetato', 'etanol', 101325, null, 30);
  assert.ok(d.az, 'debe haber azeótropo');
  assert.ok(d.az.x > 0.5 && d.az.x < 0.75, `x az ${d.az.x}`);
  assert.ok(d.az.v < Math.min(d.T[0], d.T[d.T.length - 1]), 'T az bajo ambos puntos de ebullición');
});

test('kij por defecto de cada par', () => {
  assert.deepEqual({ ...PC.kijPar('etanol', 'agua') }, { a: -0.0407, b: 0.00028, ajustado: true });
  assert.deepEqual({ ...PC.kijPar('agua', 'furfural') }, { a: 0.0082, b: 4.8e-05, ajustado: true });
  assert.deepEqual({ ...PC.kijPar('metanol', 'etanol') }, { a: 0.005, b: 0, ajustado: true });
  assert.equal(PC.kijPar('furfural', 'acetato').ajustado, false);
});

test('Textos de la pestaña PC-SAFT en los dos idiomas', () => {
  for (const [k, v] of Object.entries(I18N)) {
    if (!k.startsWith('pc.') && !k.startsWith('err.pc.') && k !== 'vista.cubicas') continue;
    assert.equal(v.length, 2, k);
    assert.ok(v[0] && v[1], k);
  }
});
