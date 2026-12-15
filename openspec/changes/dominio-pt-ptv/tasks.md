# Tasks

## 1. Datos y dominio

- [x] 1.1 Agregar `zc` (Poling, Ap. A) a los 40 compuestos y verificar que cada uno lo tiene
- [x] 1.2 Agregar `eosNoAplica()` y usarlo en `calculate()` y `calcPsat_SW`; verificar los avisos de PT con He y de PTV sin Zc
- [x] 1.3 Hacer que PT use siempre su correlación de ζc y verificar diferencia cero contra la v1.2.2 en las EOS que no son PTV
- [x] 1.4 Quitar el respaldo con la correlación de PT en PTV y verificar resultados finitos y P^sat en toda la base

## 2. Pruebas, textos y versión

- [x] 2.1 Reemplazar los pendientes por pruebas de dominio y verificar que `node --test` termina sin fallas ni `todo`
- [x] 2.2 Agregar los textos ES/EN, actualizar la nota y el panel de PTV, y subir a v1.3.0

## Workflow follow-up

- Contrastar los valores de `zc` con el Apéndice A del libro (en especial propileno, 1-buteno y n-decano, donde las fuentes difieren).
- Archivar con `openspec archive dominio-pt-ptv` después de fusionar.
