# Propuesta: corregir la presión de saturación con Van der Waals

## Why

Con VdW, EoSCalc no calcula P^sat desde T_r ≈ 0,7 y muestra "No se
encontraron 2 puntos espinodales". Lo detectó la prueba de isofugacidad de
`agregar-pruebas-validacion`. Los estudiantes ven VdW primero, así que es el
caso que más se usa en clases.

## What Changes

- VdW pasa a escribirse correctamente en la forma de Trebble-Bishnoi de la
  Ec. 4 de Segura y Wisniak (1997): c = −b y d = b, para que el denominador
  sea V². Hoy usa c = 0 y d = 0, que corresponde a V(V + b).
- La búsqueda de espinodales usa el denominador con el signo de la Ec. 4,
  −(bc + d²). Hoy usa −bc + d², que da lo mismo solo cuando d = 0.
- La semilla f^{L,0} (Ec. 32) usa el límite analítico cuando θ₀ = 0, que es
  justo el caso de VdW (raíz doble del denominador).
- Consecuencia visible: ξ_min de VdW pasa de 5,83 a 4, el valor que sale de
  VdW directamente, y P^sat se calcula en todo el rango subcrítico.
- La versión sube a v1.2.2 (pie de página, `CACHE` de `sw.js`, README).

## Capabilities

### New Capabilities

- `presion-saturacion`: cálculo de P^sat por isofugacidad con el esquema de
  Segura-Wisniak para las EOS cúbicas.

### Modified Capabilities

Ninguna.

## Impact

- `eos-psat.js`: coeficientes de VdW, `findSpinodals` y `calcPsat_lowTr`.
- Las demás EOS cúbicas tienen d = 0 y θ₀ > 0, así que sus resultados no
  cambian (las pruebas de referencia lo confirman).
- `tests/validacion.test.mjs`: la isofugacidad de VdW deja de ser pendiente;
  se agregan P^sat reducida universal de VdW y P^sat en todo el rango
  subcrítico para las siete EOS cúbicas.
- Fuera de alcance: PT y PTV en compuestos livianos (necesitan decisiones
  sobre datos y alcance).
