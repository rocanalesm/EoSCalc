# Propuesta: alinear la base de compuestos con Poling

## Why

La base de EoSCalc mezclaba fuentes: Zc ya venía de Poling, Prausnitz y
O'Connell (5a ed., Apéndice A), pero Tc, Pc y ω no siempre coincidían con el
libro. Hay diferencias grandes, como el ácido acético (Tc 592,71 frente a
594,45 K; ω 0,4665 frente a 0,445) o el 1-buteno (ω 0,1867 frente a 0,194).
Una sola fuente citable es más fácil de defender en clases.

## What Changes

- Tc, Pc y ω de los 40 compuestos pasan a ser los del Apéndice A (Sección A).
  Para el hidrógeno se usa la fila "hydrogen, normal".
- El libro no lista ω para O2, SO2, CHCl3 y CCl4, porque su ecuación de
  presión de vapor no alcanza 0,7 Tc con menos de 10 K de extrapolación.
  Para esos cuatro se conserva el valor anterior, y queda documentado.
- **Cambian los resultados de todas las EOS** para los compuestos con datos
  distintos. El agua no cambia.
- Argón pasa a ω = −0,002. El criterio de dominio de PT se ajusta para que no
  quede excluido: PT no aplica solo cuando su correlación da ζc > 1/3 (H2 y
  He), que es la condición que de verdad rompe la EOS.
- Se actualizan los valores de referencia de las pruebas y de la guía de
  validación: H^R del CO2 con PR pasa de −4,0145 a −4,0159 kJ/mol y P^sat del
  n-butano con PR de 9,46367 a 9,46571 bar.
- La versión sube a v1.4.0.

## Capabilities

### New Capabilities

- `datos-compuestos`: origen y trazabilidad de las constantes de la base de
  compuestos.

### Modified Capabilities

Ninguna (los valores de referencia de `validacion-numerica` y el criterio de
`dominio-eos` se ajustan en sus cambios todavía no archivados).

## Impact

- `eos-engine.js`: Tc, Pc y ω de la base, y criterio de PT.
- `eos-i18n.js`: texto del aviso de PT.
- `tests/validacion.test.mjs`, `docs/`: valores de referencia.
- Datos completos del Apéndice A, para uso interno, en los archivos del
  proyecto (no en este repositorio).
