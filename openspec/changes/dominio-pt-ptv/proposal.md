# Propuesta: Zc experimental para PTV y dominio de PT

## Why

PTV daba NaN en 12 compuestos livianos y PT en H2 y He (pendientes de
`agregar-pruebas-validacion`). En PTV la causa es que la base no tenía Zc
experimental y el código usaba la correlación de ζc de Patel-Teja, que no es
lo que propone Valderrama (1990). En PT, H2 y He tienen ω < 0, fuera del
rango de las correlaciones de ζc y F.

## What Changes

- La base de compuestos agrega `zc`, el Zc experimental de Poling, Prausnitz
  y O'Connell (5a ed., Apéndice A), para los 40 compuestos.
- PTV usa siempre ese Zc. Si un compuesto no lo tiene, la app muestra un
  aviso en vez de caer en otra correlación.
- PT sigue usando su correlación de ζc (no el Zc experimental), y cuando
  esa correlación da ζc > 1/3 (ω negativo: H2 y He) muestra que no aplica.
- **Cambian los resultados de PTV para todos los compuestos**, no solo los
  livianos. Las demás EOS no cambian.
- El panel de fórmulas de PTV indica que ζc es el Zc experimental.
- La versión sube a v1.3.0.

## Capabilities

### New Capabilities

- `dominio-eos`: qué EOS aplica a qué compuesto y qué ve el usuario cuando
  no aplica.

### Modified Capabilities

Ninguna.

## Impact

- `eos-engine.js`: columna `zc`, `eosNoAplica()`, PTV sin correlación de
  respaldo, PT independiente de `zc`.
- `eos-psat.js`: mismo criterio en `getTBCoeffs` y aviso en `calcPsat_SW`.
- `eos-ui.js`: muestra el aviso en vez de calcular.
- `eos-i18n.js`: dos textos nuevos (ES/EN) y nota de PTV.
- `eos-formulas.js`: panel de PTV.
- Pruebas: desaparecen los pendientes; se agregan pruebas de dominio.
