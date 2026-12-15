// EoSCalc — pruebas de validación numérica (OpenSpec: validacion-numerica)
// Corre con:  node --test
// Carga los mismos archivos que usa index.html, sin modificarlos.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// Permite probar otra carpeta, por ejemplo una versión anterior:
//   EOSCALC_DIR=/ruta/a/otra/copia node --test
const DIR = process.env.EOSCALC_DIR ? path.resolve(process.env.EOSCALC_DIR) : RAIZ;

const ctx = vm.createContext({ console, Math });
for (const f of ['eos-i18n.js', 'eos-engine.js', 'eos-psat.js']) {
  vm.runInContext(fs.readFileSync(path.join(DIR, f), 'utf8'), ctx, { filename: f });
}
const g = (expr) => vm.runInContext(expr, ctx);
const R = g('R');
const COMPONENTS = g('COMPONENTS');
const EOS_MAP = g('EOS_MAP');
const solveCubic = g('solveCubic');
const calcPsat_SW = g('calcPsat_SW');

const comp = (formula) => {
  const c = COMPONENTS.find((x) => x.formula === formula);
  assert.ok(c, `compuesto ${formula} no está en la base`);
  return c;
};

// Raíz L = menor Z, raíz V = mayor Z
function estado(eos, T, P, c, fase = 'V') {
  const r = EOS_MAP[eos].calc(T, P, c);
  assert.ok(r.Z.length > 0, `${eos}: sin raíz a ${T} K y ${P / 1e5} bar`);
  const Z = fase === 'L' ? r.Z[0] : r.Z[r.Z.length - 1];
  return { Z, ...r.residuals(Z) };
}

function cerca(real, esperado, tolRel, msg) {
  const err = Math.abs(real - esperado) / Math.abs(esperado);
  assert.ok(err <= tolRel, `${msg}: ${real} vs ${esperado} (error rel. ${err.toExponential(2)})`);
}

/* ---------------- Casos de referencia ---------------- */

test('referencia: H^R del CO2 a 350 K y 100 bar con PR', () => {
  cerca(estado('pr', 350, 100e5, comp('CO2')).HR / 1000, -4.0145, 1e-4, 'H^R [kJ/mol]');
});

test('referencia: φ del agua a 500 K y 10 bar con PR', () => {
  cerca(estado('pr', 500, 10e5, comp('H2O')).phi, 0.96232, 1e-4, 'φ');
});

test('referencia: P^sat del n-butano a 350 K con PR', () => {
  const nButano = COMPONENTS.find((x) => x.name === 'n-Butano');
  const r = calcPsat_SW('pr', 350, nButano);
  assert.equal(r.error, undefined, r.error);
  cerca(r.P_sat / 1e5, 9.46367, 1e-4, 'P^sat [bar]');
});

test('referencia: Cardano resuelve z³ - 6z² + 11z - 6 = 0', () => {
  const z = solveCubic(-6, 11, -6);
  assert.equal(z.length, 3);
  [1, 2, 3].forEach((esp, i) => assert.ok(Math.abs(z[i] - esp) < 1e-9, `raíz ${i}: ${z[i]}`));
});

/* ---------------- Consistencia termodinámica ---------------- */

const CASOS_CONSISTENCIA = [
  { nombre: 'vapor: CO2 a 350 K y 100 bar', formula: 'CO2', T: 350, P: 100e5, fase: 'V' },
  { nombre: 'líquido: n-hexano a 300 K y 1 bar', formula: 'C6H14', T: 300, P: 1e5, fase: 'L' },
];

for (const eos of Object.keys(EOS_MAP)) {
  for (const caso of CASOS_CONSISTENCIA) {
    test(`consistencia ${eos}, ${caso.nombre}`, () => {
      const c = comp(caso.formula);
      const { T, P, fase } = caso;
      const h = 1e-4 * T;
      const s = estado(eos, T, P, c, fase);
      const mas = estado(eos, T + h, P, c, fase);
      const menos = estado(eos, T - h, P, c, fase);
      const GR = R * T * s.lnPhi;
      const HRnum = -R * T * T * (mas.lnPhi - menos.lnPhi) / (2 * h);
      const SRnum = (HRnum - GR) / T;
      assert.ok(Math.abs(s.GR - GR) <= 1e-8 * Math.abs(GR) + 1e-9, `G^R ${s.GR} vs RT ln φ ${GR}`);
      cerca(s.HR, HRnum, 1e-4, 'H^R vs -RT² ∂lnφ/∂T');
      cerca(s.SR, SRnum, 1e-4, 'S^R vs (H^R - G^R)/T');
    });
  }
}

/* ---------------- Isofugacidad en P^sat ---------------- */

for (const eos of ['vdw', 'rk', 'srk', 'pr', 'prsv', 'pt', 'ptv']) {
  test(`isofugacidad ${eos}: n-butano a 350 K`, () => {
    const nButano = COMPONENTS.find((x) => x.name === 'n-Butano');
    const r = calcPsat_SW(eos, 350, nButano);
    assert.equal(r.error, undefined, r.error);
    const res = EOS_MAP[eos].calc(350, r.P_sat, nButano);
    assert.ok(res.Z.length >= 2, `se esperaban dos raíces en P^sat, hay ${res.Z.length}`);
    const phiL = res.residuals(res.Z[0]).phi;
    const phiV = res.residuals(res.Z[res.Z.length - 1]).phi;
    assert.ok(Math.abs(phiL - phiV) / phiV < 1e-6, `φL ${phiL} vs φV ${phiV}`);
  });
}

// Con VdW la presión de saturación reducida es la misma para todo compuesto
// (ley de estados correspondientes de dos parámetros). Valores de Maxwell.
test('referencia: P^sat reducida de VdW es universal', () => {
  for (const formula of ['C4H10', 'H2O', 'CH4']) {
    const c = comp(formula);
    for (const [Tr, Pr] of [[0.7, 0.20046], [0.9, 0.64700]]) {
      const r = calcPsat_SW('vdw', Tr * c.Tc, c);
      assert.equal(r.error, undefined, `${formula} a Tr ${Tr}: ${r.error}`);
      cerca(r.P_sat / 1e5 / c.Pc, Pr, 1e-4, `${formula} P^sat/Pc a Tr ${Tr}`);
    }
  }
});

/* ---------------- Resultados finitos ---------------- */

// Pendientes conocidos al crear esta prueba (v1.2.1). Si se corrigen, hay
// que sacarlos de aquí: la prueba avisa cuando un pendiente empieza a pasar.
const PENDIENTES = {
  ptv: ['CH4', 'C2H6', 'C3H8', 'C2H4', 'C3H6', 'CO', 'N2', 'O2', 'H2', 'He', 'Ar', 'H2S'],
  pt: ['H2', 'He'],
};

for (const eos of Object.keys(EOS_MAP)) {
  const pendientes = PENDIENTES[eos] || [];
  const fallas = [];
  for (const c of COMPONENTS) {
    for (const T of [200, 300, 400, 600]) {
      for (const P of [1e5, 10e5, 50e5]) {
        const r = EOS_MAP[eos].calc(T, P, c);
        const malo = r.Z.length === 0 || r.Z.some((Z) => {
          const x = r.residuals(Z);
          return ![x.HR, x.SR, x.GR, x.phi].every(Number.isFinite);
        });
        if (malo && !fallas.includes(c.formula)) fallas.push(c.formula);
      }
    }
  }
  const nuevas = fallas.filter((f) => !pendientes.includes(f));
  const resueltas = pendientes.filter((f) => !fallas.includes(f));

  test(`resultados finitos ${eos}: sin fallas nuevas`, () => {
    assert.deepEqual(nuevas, [], `compuestos con NaN, infinito o sin raíz: ${nuevas.join(', ')}`);
    assert.deepEqual(resueltas, [], `ya no fallan, sacarlos de PENDIENTES: ${resueltas.join(', ')}`);
  });

  if (pendientes.length) {
    test(`resultados finitos ${eos}: pendientes conocidos`,
      { todo: `${eos.toUpperCase()} da NaN para ${pendientes.join(', ')}` },
      () => { assert.deepEqual(fallas.filter((f) => pendientes.includes(f)), []); });
  }
}

/* ---------------- P^sat en todo el rango subcrítico ---------------- */

for (const eos of ['vdw', 'rk', 'srk', 'pr', 'prsv', 'pt', 'ptv']) {
  const pendientes = PENDIENTES[eos] || [];
  const fallas = [];
  for (const c of COMPONENTS) {
    for (const Tr of [0.5, 0.6, 0.7, 0.8, 0.9, 0.95, 0.99]) {
      const r = calcPsat_SW(eos, Tr * c.Tc, c);
      let malo = !!r.error || !Number.isFinite(r.P_sat);
      if (!malo) {
        const res = EOS_MAP[eos].calc(Tr * c.Tc, r.P_sat, c);
        const phiL = res.residuals(res.Z[0]).phi;
        const phiV = res.residuals(res.Z[res.Z.length - 1]).phi;
        malo = res.Z.length < 2 || !(Math.abs(phiL - phiV) / phiV < 1e-6);
      }
      if (malo && !fallas.includes(c.formula)) fallas.push(c.formula);
    }
  }
  const nuevas = fallas.filter((f) => !pendientes.includes(f));
  const resueltas = pendientes.filter((f) => !fallas.includes(f));

  test(`P^sat ${eos}: Tr de 0,5 a 0,99 sin fallas nuevas`, () => {
    assert.deepEqual(nuevas, [], `P^sat falla o no cumple isofugacidad para: ${nuevas.join(', ')}`);
    assert.deepEqual(resueltas, [], `ya no fallan, sacarlos de PENDIENTES: ${resueltas.join(', ')}`);
  });

  if (pendientes.length) {
    test(`P^sat ${eos}: pendientes conocidos`,
      { todo: `${eos.toUpperCase()} no calcula P^sat para ${pendientes.join(', ')}` },
      () => { assert.deepEqual(fallas.filter((f) => pendientes.includes(f)), []); });
  }
}
