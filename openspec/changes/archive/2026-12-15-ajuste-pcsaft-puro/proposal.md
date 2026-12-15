# Propuesta: ajuste de parámetros PC-SAFT a datos de compuesto puro

## Why

Para un compuesto que no está en la base, hoy hay que conseguir m, σ y ε/k en
la literatura. Lo habitual es ajustarlos a presión de vapor y densidad de
líquido, y conviene poder hacerlo dentro de la app, en clases o con datos
propios.

## What Changes

- Nueva tarjeta **Ajustar parámetros a datos** en la pestaña PC-SAFT.
- Datos de P^sat (T, P) y de densidad de líquido (T, ρ y P opcional), pegados
  o cargados desde CSV, con unidades a elección.
- Ajuste de m, σ y ε/k por Levenberg-Marquardt sobre errores relativos; con
  la opción "asociante" también εAB/k y κAB (2B). μ se puede fijar.
- Resultados: parámetros, %AAD de cada propiedad, gráficos de datos contra el
  modelo y tabla punto a punto. El compuesto ajustado se guarda con un botón.
- Funciones reutilizables para las próximas pestañas: `leerTabla`, `ajuste`
  (por pasos, para no congelar la interfaz) y `ajustar`.
- Versión v1.8.0.

## Capabilities

### Modified Capabilities

- `pcsaft`: ajuste de parámetros de compuesto puro.

## Impact

`eos-pcsaft.js`, `eos-pcsaft-ui.js`, `index.html`, `eos-i18n.js`, pruebas,
`sw.js` y README.
