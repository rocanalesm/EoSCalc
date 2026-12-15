# Propuesta: pestaña de equilibrio binario con coeficientes de actividad

## Why

El equilibrio binario solo se podía calcular con PC-SAFT. Para docencia y
para ajustar datos hacen falta los modelos de energía de Gibbs de exceso
clásicos y los métodos de contribución de grupos.

## What Changes

- Nueva pestaña principal **Binario (γ)** con Margules de 1 y 2 parámetros,
  Van Laar, Wilson, NRTL, UNIQUAC, UNIFAC y UNIFAC (Dortmund).
- Diagramas T-x-y y P-x-y por Raoult modificado (vapor ideal), con P^sat de
  PC-SAFT, y detección de azeótropo.
- Parámetros UNIFAC y UNIFAC-DO de las tablas publicadas por DDBST.
- Ajuste de los parámetros binarios a datos T, P, x1 (y1 opcional).
- Versión v1.9.0.

## Capabilities

### New Capabilities

- `coeficientes-actividad`: equilibrio binario con modelos de coeficiente de actividad y su ajuste.

### Modified Capabilities

Ninguna.

## Impact

Archivos nuevos `eos-unifac-datos.js`, `eos-actividad.js`,
`eos-actividad-ui.js` y `tests/actividad.test.mjs`; cambios en `index.html`,
`eos-pcsaft-ui.js`, `eos-i18n.js`, `sw.js` y README.
