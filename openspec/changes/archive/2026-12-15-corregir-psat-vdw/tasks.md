# Tasks

## 1. Corrección

- [x] 1.1 Cambiar los coeficientes de VdW en `getTBCoeffs` a c = −b, d = b y verificar que ξ_min = 4
- [x] 1.2 Usar −(bc + d²) en el denominador de `findSpinodals` y verificar que las pruebas de referencia de las demás EOS no cambian
- [x] 1.3 Agregar el límite θ₀ → 0 en `calcPsat_lowTr` y verificar que la isofugacidad de VdW a 350 K pasa

## 2. Pruebas y versión

- [x] 2.1 Quitar el `todo` de la isofugacidad de VdW y agregar P^sat reducida universal y P^sat en todo el rango subcrítico; verificar que fallan sin la corrección y pasan con ella
- [x] 2.2 Subir la versión a v1.2.2 en `index.html`, `sw.js`, `README.md` y `README.en.md` y verificar con `grep` que no queda v1.2.1

## Workflow follow-up

- Archivar con `openspec archive corregir-psat-vdw` después de fusionar.
