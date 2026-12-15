# Propuesta: P^sat por Antoine con parámetros del NIST WebBook

## Why

En la pestaña Binario (γ), P^sat salía de PC-SAFT, que se aleja varios por
ciento de los datos en algunos compuestos y rangos (por ejemplo, alcoholes a
alta temperatura). Para el enfoque γ-φ es preferible una correlación
experimental directa.

## What Changes

- Nuevo archivo `eos-antoine-datos.js` con los parámetros de Antoine del NIST
  Chemistry WebBook para 35 de los 38 compuestos (todas las filas publicadas,
  salvo las que se descartan con su motivo en el encabezado).
- P^sat por Antoine pasa a ser la opción por defecto en Binario (γ), con un
  selector para volver a PC-SAFT. Los compuestos sin Antoine (CO, R-134a, CO2
  y los del usuario) usan PC-SAFT.
- Aviso cuando Antoine se usa fuera del rango de temperatura de sus filas.
- Versión v1.10.0.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `coeficientes-actividad`: P^sat por Antoine (NIST) con PC-SAFT como alternativa.

## Impact

`eos-antoine-datos.js` (nuevo), `eos-actividad.js`, `eos-actividad-ui.js`,
`index.html`, `eos-i18n.js`, `sw.js`, `tests/actividad.test.mjs`, README.
