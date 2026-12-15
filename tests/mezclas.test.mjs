// EoSCalc — pruebas de cúbicas con reglas de mezclado (OpenSpec: equilibrio-binario)
// Corre con:  node --test
// Referencia vdW: paquete Python `thermo` (PRMIX y SRKMIX), que usa
// constantes de PR algo distintas (Ωa, Ωb y R exactos); por eso la
// tolerancia es 1e-3.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIR = process.env.EOSCALC_DIR ? path.resolve(process.env.EOSCALC_DIR) : RAIZ;
const ctx = vm.createContext({ console, Math, Object });
for (const f of ['eos-i18n.js', 'eos-engine.js', 'eos-pcsaft.js', 'eos-unifac-datos.js', 'eos-antoine-datos.js', 'eos-actividad.js', 'eos-mezclas.js']) {
  vm.runInContext(fs.readFileSync(path.join(DIR, f), 'utf8'), ctx, { filename: f });
}
const M = vm.runInContext('MEZCLAS', ctx);
const I18N = vm.runInContext('I18N', ctx);
const COMP = vm.runInContext('COMPONENTS', ctx);
const EOSMAP = vm.runInContext('EOS_MAP', ctx);
const solveCubic = vm.runInContext('solveCubic', ctx);
const RG = 8.314472;
const cerca = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: ${a} frente a ${b}`);

test('Con un solo componente, ln φ coincide con la pestaña de EoS cúbicas', () => {
  for (const eos of ['pr', 'srk']) {
    for (const [k, T, P] of [['Etanol', 340, 1e5], ['n-Hexano', 300, 5e4], ['Agua', 450, 2e5]]) {
      const c = COMP.find((x) => x.name === k), r = EOSMAP[eos].calc(T, P, c);
      for (const regla of ['vdw', 'hv', 'mhv1', 'mhv2', 'ws']) {
        const s = { eos, regla, k1: k, k2: 'Benceno', kij: 0.1, lij: 0.05, ge: 'nrtl', gp: [200, 300], alfa: 0.3 };
        const liq = M.lnphi(s, [1, 0], T, P, true).lnphi[0];
        cerca(liq, r.residuals(r.Z[0]).lnPhi, 1e-9, `${eos} ${regla} ${k}`);
      }
    }
  }
});

test('vdW de un fluido coincide con thermo (PRMIX, SRKMIX)', () => {
  const ref = {
    pr: [[0.9812446130413228, -0.5831750073500661], [-0.004258488732252764, -0.002075694056726574]],
    srk: [[0.9240777959607839, -0.6589051911099163], [-0.004135664332551946, -0.0020362460554383603]]
  };
  for (const eos of ['pr', 'srk']) {
    const s = { eos, regla: 'vdw', k1: 'Etanol', k2: 'Agua', kij: 0.08 };
    const L = M.lnphi(s, [0.3, 0.7], 340, 1e5, true).lnphi, V = M.lnphi(s, [0.3, 0.7], 340, 2e4, false).lnphi;
    [0, 1].forEach((i) => { cerca(L[i], ref[eos][0][i], 1e-3, `${eos} L${i}`); cerca(V[i], ref[eos][1][i], 1e-5, `${eos} V${i}`); });
  }
});

/* ln φ de la mezcla, para comprobar ln φ_i = ∂(n ln φ)/∂n_i */
function lnphiMix(s, x, T, P, liq) {
  const E = M.EOS[s.eos], m = M.mezcla(s, x, T);
  const A = m.a * P / (RG * RG * T * T), B = m.b * P / (RG * T), u = E.d1 + E.d2, w = E.d1 * E.d2;
  const zs = solveCubic(-(1 + B - u * B), A + w * B * B - u * B - u * B * B, -(A * B + w * B * B + w * B * B * B)).filter((q) => q > B);
  const Z = liq ? zs[0] : zs[zs.length - 1];
  return Z - 1 - Math.log(Z - B) - m.al / (E.d1 - E.d2) * Math.log((Z + E.d1 * B) / (Z + E.d2 * B));
}

test('ln φ_i de cada regla es la derivada de n·ln φ de la mezcla', () => {
  const casos = [
    { regla: 'vdw', kij: 0.08, lij: 0.02 },
    { regla: 'hv', ge: 'nrtl', gp: [100, 600], alfa: 0.3 },
    { regla: 'mhv1', ge: 'unifac' },
    { regla: 'mhv2', ge: 'unifacdo' },
    { regla: 'ws', ge: 'nrtl', gp: [100, 600], alfa: 0.3, kij: 0.2 },
    { regla: 'ws', ge: 'uniquac', gp: [50, 200], kij: 0.1 }
  ];
  for (const eos of ['pr', 'srk']) for (const c of casos) {
    const s = { eos, k1: 'Etanol', k2: 'Agua', ...c };
    for (const [liq, P] of [[true, 1e5], [false, 2e4]]) {
      const x = [0.3, 0.7], T = 340, lp = M.lnphi(s, x, T, P, liq).lnphi, h = 1e-6;
      const nf = (n1, n2) => (n1 + n2) * lnphiMix(s, [n1 / (n1 + n2), n2 / (n1 + n2)], T, P, liq);
      cerca(lp[0], (nf(x[0] + h, x[1]) - nf(x[0] - h, x[1])) / (2 * h), 1e-7, `${eos} ${c.regla} ${c.ge || ''} i=1`);
      cerca(lp[1], (nf(x[0], x[1] + h) - nf(x[0], x[1] - h)) / (2 * h), 1e-7, `${eos} ${c.regla} ${c.ge || ''} i=2`);
    }
  }
});

test('T-x-y etanol-agua a 1 atm con PR + MHV2 + UNIFAC-DO: curva completa y azeótropo', () => {
  const r = M.txy({ eos: 'pr', regla: 'mhv2', ge: 'unifacdo', k1: 'Etanol', k2: 'Agua' }, 101325, 40);
  assert.ok(!r.error, r.error);
  assert.ok(r.completo);
  assert.ok(r.az && r.az.x > 0.8 && r.az.x < 1, 'azeótropo');
  // extremos: T de ebullición de PR puro
  cerca(r.T[r.T.length - 1], 350.86, 0.05, 'etanol puro');
  cerca(r.T[0], 374.52, 0.05, 'agua pura');
});

test('El ajuste recupera los parámetros de datos sintéticos', () => {
  const casos = [
    [{ regla: 'vdw', kij: -0.07, lij: 0.02 }, { lij: true }, ['kij', 'lij'], [-0.07, 0.02]],
    [{ regla: 'hv', ge: 'nrtl', gp: [50, 700], alfa: 0.3 }, {}, ['b12', 'b21'], [50, 700]],
    [{ regla: 'mhv2', ge: 'uniquac', gp: [40, 250] }, {}, ['a12', 'a21'], [40, 250]],
    [{ regla: 'ws', ge: 'nrtl', gp: [50, 700], alfa: 0.3, kij: 0.25 }, {}, ['b12', 'b21', 'kij'], [50, 700, 0.25]],
    [{ regla: 'ws', ge: 'unifac', kij: 0.3 }, {}, ['kij'], [0.3]]
  ];
  for (const [c, op, nombres, p] of casos) {
    const s = { eos: 'pr', k1: 'Etanol', k2: 'Agua', ...c };
    const datos = [0.05, 0.2, 0.35, 0.5, 0.65, 0.8, 0.95].map((x1) => { const b = M.burbujaP(s, x1, 340); return { T: 340, P: b.P, x1, y1: b.y1 }; });
    const base = { ...s }; delete base.kij; delete base.lij; if (base.gp) base.gp = base.gp.map(() => NaN);
    const r = M.ajustar(base, datos, op);
    assert.deepEqual([...r.nombres], nombres);
    p.forEach((v, i) => cerca(r.p[i], v, 1e-4 * Math.max(1, Math.abs(v)), `${c.regla} ${nombres[i]}`));
    assert.ok(r.aadP < 1e-4);
  }
});

test('El ajuste de k_ij de PC-SAFT recupera el valor', () => {
  const PC = vm.runInContext('PCSAFT', ctx);
  const datos = [0.1, 0.3, 0.5, 0.7, 0.9].map((x1) => { const b = PC.burbujaP('Etanol', 'Agua', x1, 340, { a: -0.03, b: 0 }, null); return { T: 340, P: b.P, x1, y1: b.y1 }; });
  const r = M.ajustarPCSAFT('Etanol', 'Agua', datos, false);
  cerca(r.p[0], -0.03, 1e-6, 'kij');
});

test('Errores claros: mismo compuesto, UNIFAC sin grupos, modelo predictivo sin parámetros', () => {
  assert.throws(() => M.txy({ eos: 'pr', regla: 'vdw', k1: 'Etanol', k2: 'Etanol' }, 1e5), /err\.pc\.same/);
  assert.throws(() => M.txy({ eos: 'pr', regla: 'mhv2', ge: 'unifac', k1: 'Metano', k2: 'Agua' }, 1e5), /err\.act\.unifac/);
  assert.throws(() => M.ajustar({ eos: 'pr', regla: 'mhv1', ge: 'unifac', k1: 'Etanol', k2: 'Agua' }, [{ T: 340, P: 5e4, x1: 0.5, y1: 0.6 }, { T: 340, P: 5e4, x1: 0.4, y1: 0.6 }]), /err\.act\.nofit/);
});

test('Las claves de texto de las cúbicas con reglas de mezclado existen en los dos idiomas', () => {
  const claves = Object.keys(I18N).filter((k) => k.startsWith('bin.') || k.startsWith('err.mez.'));
  assert.ok(claves.length >= 18, `claves: ${claves.length}`);
  for (const k of claves) assert.ok(Array.isArray(I18N[k]) && I18N[k].length === 2 && I18N[k][0] && I18N[k][1], k);
});
