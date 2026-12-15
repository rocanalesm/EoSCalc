# Propuesta: PC-SAFT con los compuestos de la base de EoS

## Why

La primera versión de la pestaña PC-SAFT traía la biblioteca de la
calculadora de destilación: alcoholes, agua y congéneres de destilados. Para
usarla en clases conviene que tenga los mismos compuestos que la pestaña de EoS
cúbicas, y que se puedan agregar otros sin tocar el código.

## What Changes

- La biblioteca PC-SAFT pasa a ser la base de compuestos de las EoS cúbicas:
  38 de los 40. H2 y He quedan fuera porque no tienen parámetros en estas
  fuentes (son fluidos cuánticos).
- Fuentes: Gross y Sadowski (2001) para no asociantes; Gross y Sadowski (2002)
  para metanol, etanol, 1-butanol y ácido acético; Cameretti y Sadowski (2008)
  para el agua; Esper y col. (2023) para O2, NH3, H2S, refrigerantes, acetona,
  cloroformo, CCl4 y 1-propanol.
- Nuevo término dipolar de Gross y Vrabec (2006), necesario para los
  parámetros de Esper y col. de los compuestos polares.
- Se quitan los congéneres (acetaldehído, acetato de etilo, furfural,
  isobutanol, alcohol isoamílico, 1-pentanol), la asociación inducida y sus kij.
  Quedan los kij ajustados entre metanol, etanol, 1-propanol y agua.
- Formulario para agregar compuestos propios (m, σ, ε/k, asociación 2B y μ
  opcionales), guardados en el dispositivo.
- Versión v1.6.0.

## Capabilities

### Modified Capabilities

- `pcsaft`: biblioteca de compuestos, término dipolar y compuestos del usuario.

## Impact

`eos-pcsaft.js`, `eos-pcsaft-ui.js`, `index.html`, `eos-i18n.js`, pruebas,
`sw.js` y README.
