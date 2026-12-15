# Propuesta: pruebas automáticas de validación numérica

## Why

Hoy la exactitud de EoSCalc se comprueba a mano o con pruebas en navegador
que solo existen en la copia local. Así pasó a la v1.2 un error en H^R y S^R
de CS-vdW que recién se corrigió en la v1.2.1. Como la app se usa en clases,
cada cambio al motor numérico necesita una red de seguridad que corra sola.

## What Changes

- Se agrega una batería de pruebas que corre con Node, sin navegador ni
  dependencias externas, cargando los mismos archivos JS que usa la app.
- Las pruebas comparan con los casos de referencia ya documentados en la
  guía de validación (CO2, agua, n-butano, Cardano).
- Se agregan pruebas de consistencia termodinámica que no dependen de valores
  de referencia: H^R, S^R y G^R deben ser coherentes con ln φ para las ocho
  ecuaciones de estado. Esta prueba detecta el error de la v1.2 en CS-vdW.
- Se verifica la isofugacidad en la presión de saturación calculada.
- Se revisa que todos los compuestos de la base den resultados finitos en el
  rango de uso. Los casos que hoy fallan (PTV en compuestos livianos, PT en H2
  y He, y P^sat con VdW sobre T_r ≈ 0,7) quedan registrados como pendientes
  conocidos, no se ocultan.
- Las pruebas corren en GitHub Actions en cada push y pull request.
- No cambia ningún cálculo ni la interfaz.

## Capabilities

### New Capabilities

- `validacion-numerica`: garantías verificables sobre los resultados del motor
  numérico (casos de referencia, consistencia termodinámica, isofugacidad y
  resultados finitos).

### Modified Capabilities

Ninguna.

## Impact

- Archivos nuevos: `tests/validacion.test.mjs`, `.github/workflows/pruebas.yml`.
- Documentación: sección de pruebas en `README.md` y `README.en.md`.
- Sin cambios en `eos-*.js`, `index.html` ni `sw.js`; no hace falta subir la
  versión del caché porque lo publicado no cambia.
- Fuera de alcance: corregir PTV y PT para los compuestos que fallan, P^sat
  con VdW y el punto crítico de CS-vdW; quedan para propuestas siguientes.
