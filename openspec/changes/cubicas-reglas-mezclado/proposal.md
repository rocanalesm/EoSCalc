# Propuesta: cúbicas con reglas de mezclado y ajuste de parámetros binarios

## Why

La pestaña Binario (EoS) solo tenía PC-SAFT. Para docencia e ingeniería hacen
falta las cúbicas con las reglas de mezclado clásicas, incluidas las que
combinan la EoS con un modelo de G^E, y poder ajustar sus parámetros binarios
a datos de equilibrio.

## What Changes

- En Binario (EoS), el modelo puede ser PC-SAFT o una EoS cúbica (PR, SRK o
  PRSV con κ1 = 0) con regla de mezclado: van der Waals de un fluido (kij,
  lij), Huron-Vidal, MHV1, MHV2 o Wong-Sandler.
- Las reglas HV, MHV1, MHV2 y WS usan los modelos de G^E de la pestaña
  Binario (γ) (Margules, Van Laar, Wilson, NRTL, UNIQUAC, UNIFAC y UNIFAC-DO).
- Diagramas T-x-y y P-x-y por equilibrio φ-φ.
- Nueva tarjeta de ajuste de parámetros binarios en la misma pestaña: kij (y
  pendiente) de PC-SAFT; kij y lij de vdW; parámetros de G^E en HV, MHV1 y
  MHV2; parámetros de G^E y kij en WS.
- Versión v1.11.0.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `equilibrio-binario`: cúbicas con reglas de mezclado y ajuste de parámetros binarios.

## Impact

Archivos nuevos `eos-mezclas.js`, `eos-mezclas-ui.js` y
`tests/mezclas.test.mjs`; cambios en `index.html`, `eos-pcsaft-ui.js`,
`eos-actividad-ui.js`, `eos-i18n.js`, `sw.js` y README.
