# Propuesta: pestaña PC-SAFT

## Why

EoSCalc solo tiene EoS cúbicas y CS-vdW. Para mezclas con asociación, como
etanol y agua, las cúbicas con parámetros generalizados no alcanzan. La
calculadora de destilación del grupo ya tiene un PC-SAFT con asociación 2B,
ajustado y validado contra datos NIST para alcoholes, agua y congéneres. Tenerlo
en EoSCalc lo deja disponible para clases y para comparar con las cúbicas.

## What Changes

- Nueva pestaña principal **PC-SAFT**, junto a la de EoS cúbicas.
- Nuevo motor `eos-pcsaft.js`, portado de la calculadora de destilación (v27):
  cadena dura, dispersión y asociación 2B (CR-1), σ(T) del agua y asociación
  inducida para los polares. Una sola ruta de cálculo para n componentes.
- Compuesto puro: densidad, Z, volumen molar, φ, H^R, S^R y G^R a (T, P), con
  las dos raíces y la fase estable; P^sat por isofugacidad.
- Binario: diagramas T-x-y (isobárico) y P-x-y (isotérmico) con gráfico,
  tabla y detección de azeótropo. kij(T) ajustados por defecto, editables.
- Biblioteca: etanol, metanol, agua, 1-propanol, isobutanol, alcohol
  isoamílico, 1-pentanol, acetaldehído, acetato de etilo y furfural.
- Textos en ES y EN. Versión v1.5.0.

## Capabilities

### New Capabilities

- `pcsaft`: cálculo con PC-SAFT de compuestos puros y equilibrio líquido-vapor
  binario.

### Modified Capabilities

Ninguna. La pestaña de EoS cúbicas no cambia.

## Impact

- Archivos nuevos: `eos-pcsaft.js`, `eos-pcsaft-ui.js`, `tests/pcsaft.test.mjs`.
- `index.html`, `eos-i18n.js`, `sw.js` (CACHE v1.5.0), README.
- No se verifica separación líquido-líquido: queda dicho en la interfaz.
