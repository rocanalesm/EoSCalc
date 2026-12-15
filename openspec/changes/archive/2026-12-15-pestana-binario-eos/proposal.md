# Propuesta: pestaña de equilibrio binario con EoS

## Why

La pestaña PC-SAFT mezclaba compuesto puro y equilibrio binario. Se van a
agregar más modelos binarios (cúbicas con reglas de mezclado) y, aparte, ajuste
de parámetros de PC-SAFT a datos de puros. Conviene separar las dos cosas antes.

## What Changes

- La pestaña PC-SAFT queda para compuestos puros (cálculo, P^sat y compuestos
  del usuario).
- Nueva pestaña principal **Binario (EoS)** con el equilibrio binario que antes
  estaba en PC-SAFT, sin cambios de cálculo, y un selector de modelo que por
  ahora solo tiene PC-SAFT.
- La pestaña elegida se recuerda y se puede abrir con `#binario`.
- Versión v1.7.0.

## Capabilities

### New Capabilities

- `equilibrio-binario`: pestaña de equilibrio líquido-vapor binario con EoS.

### Modified Capabilities

- `pcsaft`: la pestaña ya no incluye el binario.

## Impact

`index.html`, `eos-pcsaft-ui.js`, `eos-i18n.js`, `sw.js`, README.
