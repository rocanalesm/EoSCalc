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
  const r = PC.psat('Agua', 373.15);
  assert.ok(!r.error, r.error);
  cerca(r.P / 1e5, 1.014307, 1e-5, 'v27');
  cerca(r.P, 101325, 0.005, 'experimental');
});

test('P^sat del etanol en su punto de ebullición normal (351,44 K)', () => {
  const r = PC.psat('Etanol', 351.44);
  cerca(r.P, 101325, 0.01, 'experimental');
});

test('En P^sat se cumple la isofugacidad', () => {
  for (const [k, T] of [['Agua', 450], ['Metanol', 320], ['1-Propanol', 370], ['Acetona', 320], ['n-Hexano', 330]]) {
    const r = PC.psat(k, T);
    assert.ok(!r.error, `${k}: ${r.error}`);
    assert.ok(Math.abs(r.liq.lnphi - r.vap.lnphi) < 1e-8, `${k}: lnφL - lnφV`);
    assert.ok(r.liq.rho > 10 * r.vap.rho, `${k}: fases distintas`);
  }
});

test('Sobre la T crítica del modelo P^sat informa el error', () => {
  assert.equal(PC.psat('Agua', 700).error, 'err.pc.supercrit');
});

test('Densidad del agua líquida a 298,15 K y 1 atm', () => {
  const r = PC.puro('Agua', 298.15, 101325);
  const liq = r.fases.find((f) => f.tipo === 'liq');
  assert.ok(liq.estable, 'el líquido es la fase estable');
  cerca(liq.dens, 997.05, 0.005, 'densidad');
});

test('G^R = RT ln φ y H^R consistente con d(ln φ)/dT a P constante', () => {
  const T = 400, P = 2e5, h = 0.01;
  const f = (TT) => PC.puro('Etanol', TT, P).fases.find((x) => x.tipo === 'vap');
  const v = f(T);
  cerca(v.GR, R * T * Math.log(v.phi), 1e-9, 'G^R');
  const dlnphi = (Math.log(f(T + h).phi) - Math.log(f(T - h).phi)) / (2 * h);
  cerca(v.HR, -R * T * T * dlnphi, 1e-3, 'H^R');
});

test('Burbuja etanol-agua a 1 atm igual a v27', () => {
  const casos = [[0.1, 359.381142, 0.436572], [0.5, 354.106443, 0.635578], [0.9, 351.877042, 0.910232]];
  for (const [x, T, y] of casos) {
    const b = PC.burbujaT('Etanol', 'Agua', x, 101325, null, 355);
    assert.ok(Math.abs(b.T - T) < 1e-4, `T en x=${x}: ${b.T}`);
    assert.ok(Math.abs(b.y1 - y) < 1e-5, `y en x=${x}: ${b.y1}`);
  }
});

test('Diagrama T-x-y etanol-agua: extremos en los puntos de ebullición del modelo', () => {
  const d = PC.txy('Etanol', 'Agua', 101325, null, 20);
  assert.ok(d.completo);
  assert.ok(Math.abs(d.T[0] - 373.121) < 0.01, `agua pura ${d.T[0]}`);
  assert.ok(Math.abs(d.T[d.T.length - 1] - 351.660) < 0.01, `etanol puro ${d.T[d.T.length - 1]}`);
  assert.equal(d.y[0], 0); assert.equal(d.y[d.y.length - 1], 1);
});

test('Metanol-agua con kij = -0,065 igual a v27', () => {
  const b = PC.burbujaT('Metanol', 'Agua', 0.5, 101325, null, 350);
  assert.ok(Math.abs(b.T - 273.15 - 73.513071) < 1e-4, `T ${b.T}`);
  assert.ok(Math.abs(b.y1 - 0.774815) < 1e-5, `y ${b.y1}`);
});

test('P-x-y: los extremos coinciden con la P^sat de cada puro', () => {
  const T = 343.15, d = PC.pxy('Etanol', 'Agua', T, null, 20);
  assert.ok(d.completo);
  cerca(d.P[0], PC.psat('Agua', T).P, 1e-6, 'agua');
  cerca(d.P[d.P.length - 1], PC.psat('Etanol', T).P, 1e-6, 'etanol');
});

test('Misma lista que la base de EoS cúbicas, salvo H2 y He', () => {
  const ctxE = vm.createContext({ Math });
  vm.runInContext(fs.readFileSync(path.join(DIR, 'eos-engine.js'), 'utf8'), ctxE);
  const nombres = [...vm.runInContext('COMPONENTS', ctxE)].map((c) => c.name);
  const esperados = nombres.filter((n) => n !== 'Hidrógeno' && n !== 'Helio');
  assert.deepEqual([...PC.ORDEN], esperados);
  for (const k of PC.ORDEN) assert.ok(PC.LIB[k] && PC.LIB[k].ref, k);
  for (const k of ['acetaldehido', 'furfural', 'acetato', 'isoamilico', 'isobutanol', 'amilico']) assert.equal(PC.LIB[k], undefined, k);
});

// Referencia: FeOS 0.11 (feos-org/feos) con los mismos parámetros, P^sat de
// PhaseEquilibrium.pure. Cubre dispersión, asociación y término dipolar.
test('P^sat igual a FeOS para compuestos no polares, asociantes y dipolares', () => {
  const ref = {
    'Oxígeno': [80, 29929.0106], 'Acetona': [330, 103967.5434], 'Cloroformo': [330, 88495.6663],
    'R-32': [230, 153057.2952], 'R-134a': [250, 115734.7674], 'R-22': [230, 90774.8516],
    'Sulfuro de hidrógeno': [200, 50268.5641], 'Amoniaco': [240, 102788.8883],
    'Dióxido de carbono': [250, 1827501.7862], 'Benceno': [350, 90878.5266],
    'Acido acético': [390, 95093.8859], '1-Butanol': [380, 68345.6136], 'Tetracloruro de carbono': [350, 101211.6247]
  };
  for (const [k, [T, P]] of Object.entries(ref)) {
    const r = PC.psat(k, T);
    assert.ok(!r.error, `${k}: ${r.error}`);
    cerca(r.P, P, 1e-7, k);
  }
});

test('Burbuja acetona-cloroformo (dos dipolares) igual a FeOS', () => {
  for (const [x, P, y] of [[0.3, 103918.0673, 0.3666143], [0.7, 107967.4949, 0.6922499]]) {
    const b = PC.burbujaP('Acetona', 'Cloroformo', x, 330, null, null);
    cerca(b.P, P, 1e-7, `P en x=${x}`);
    assert.ok(Math.abs(b.y1 - y) < 1e-6, `y en x=${x}: ${b.y1}`);
  }
});

test('Compuesto agregado por el usuario: se calcula y se puede quitar', () => {
  const k = PC.agregar({ key: 'Mi metano', M: 16.043, m: 1, s: 3.7039, e: 150.03 });
  assert.ok(PC.ORDEN.includes(k));
  cerca(PC.psat(k, 150).P, PC.psat('Metano', 150).P, 1e-12, 'igual al metano de la base');
  assert.throws(() => PC.agregar({ key: 'Metano', M: 16, m: 1, s: 3.7, e: 150 }), /err.pc.exists/);
  assert.throws(() => PC.agregar({ key: 'X', M: 16, m: 1, s: 3.7, e: 150, eAB: 2000 }), /err.pc.params/);
  assert.ok(PC.quitar(k));
  assert.ok(!PC.ORDEN.includes(k));
  assert.equal(PC.quitar('Metano'), false);
});

test('kij por defecto de cada par', () => {
  assert.deepEqual({ ...PC.kijPar('Etanol', 'Agua') }, { a: -0.0407, b: 0.00028, ajustado: true });
  assert.deepEqual({ ...PC.kijPar('Agua', '1-Propanol') }, { a: -0.0158, b: 0.00033, ajustado: true });
  assert.deepEqual({ ...PC.kijPar('Metanol', 'Etanol') }, { a: 0.005, b: 0, ajustado: true });
  assert.equal(PC.kijPar('Benceno', 'Tolueno').ajustado, false);
});

test('Textos de la pestaña PC-SAFT en los dos idiomas', () => {
  for (const [k, v] of Object.entries(I18N)) {
    if (!k.startsWith('pc.') && !k.startsWith('err.pc.') && k !== 'vista.cubicas') continue;
    assert.equal(v.length, 2, k);
    assert.ok(v[0] && v[1], k);
  }
});

// ---------------- Ajuste de parámetros (OpenSpec: ajuste-pcsaft-puro) ----------------

const sintetico = (k, Ts) => {
  const c = PC.LIB[k];
  return { M: c.M, mu: c.mu || 0,
           psat: Ts.map((T) => [T, PC.psatC(c, T)]),
           dens: Ts.map((T) => [T, PC.densLiqC(c, T, PC.psatC(c, T))]) };
};

test('Ajuste recupera los parámetros del n-hexano a partir de datos generados', () => {
  const r = PC.ajustar(sintetico('n-Hexano', [260, 300, 340, 380, 420, 460]), {});
  const c = PC.LIB['n-Hexano'];
  cerca(r.param.m, c.m, 1e-5, 'm'); cerca(r.param.s, c.s, 1e-5, 'σ'); cerca(r.param.e, c.e, 1e-5, 'ε/k');
  assert.ok(r.aadP < 1e-5 && r.aadRho < 1e-5);
});

test('Ajuste con μ fijo recupera los parámetros de la acetona', () => {
  const r = PC.ajustar(sintetico('Acetona', [260, 300, 340, 380, 420]), {});
  const c = PC.LIB['Acetona'];
  cerca(r.param.m, c.m, 1e-5, 'm'); cerca(r.param.s, c.s, 1e-5, 'σ'); cerca(r.param.e, c.e, 1e-5, 'ε/k');
});

test('Ajuste asociante del agua con datos de tablas de vapor', () => {
  const T = [300, 325, 350, 375, 400, 425, 450, 475, 500];
  const P = [3.537, 13.53, 41.68, 108.7, 245.8, 500.2, 932.0, 1616, 2639];
  const rho = [996.5, 987.1, 973.7, 956.8, 937.5, 915.3, 890.3, 862.2, 831.3];
  const r = PC.ajustar({ M: 18.015, psat: T.map((x, i) => [x, P[i] * 1e3]), dens: T.map((x, i) => [x, rho[i]]) }, { asoc: true });
  assert.ok(r.aadP < 0.5, `%AAD P ${r.aadP}`);
  assert.ok(r.aadRho < 1, `%AAD ρ ${r.aadRho}`);
  assert.ok(r.param.eAB > 0 && r.param.kAB > 0);
});

test('Ajuste: errores de datos', () => {
  assert.throws(() => PC.ajuste({ M: 0, psat: [[300, 1e5]] }), /err.fit.M/);
  assert.throws(() => PC.ajuste({ M: 50, psat: [[300, 1e5], [310, 1.2e5]] }), /err.fit.pocos/);
});

test('Lectura de datos pegados', () => {
  const f = PC.leerTabla('T;P\n300;3,537\n310\t6,2\n# comentario\n320 10.5\n330,15.0\n');
  assert.deepEqual([...f].map((x) => [...x]), [[300, 3.537], [310, 6.2], [320, 10.5], [330, 15]]);
});
