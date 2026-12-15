# Tasks

## 1. Pruebas con Node

- [ ] 1.1 Crear `tests/validacion.test.mjs` que cargue `eos-i18n.js`, `eos-engine.js` y `eos-psat.js` en un contexto `vm` y verificar que `node --test tests/` lo encuentra
- [ ] 1.2 Agregar los cuatro casos de referencia y verificar que pasan
- [ ] 1.3 Agregar la consistencia termodinámica para las ocho EOS en vapor y líquido, y verificar que falla con el `eos-engine.js` de la v1.2 y pasa con el de la v1.2.1
- [ ] 1.4 Agregar la prueba de isofugacidad en P^sat para las siete EOS cúbicas y verificar que pasa
- [ ] 1.5 Agregar la prueba de resultados finitos con los pendientes conocidos como `todo` y verificar que el reporte los lista

## 2. Automatización y documentación

- [ ] 2.1 Crear `.github/workflows/pruebas.yml` que corra `node --test tests/` en push y pull request, y verificar que el workflow aparece en la pestaña Actions
- [ ] 2.2 Documentar cómo correr las pruebas en `README.md` y `README.en.md` y verificar que el comando documentado funciona tal cual

## Workflow follow-up

- Archivar el cambio con `openspec archive agregar-pruebas-validacion` una vez revisado y fusionado.
- Abrir propuestas aparte para PTV/PT en compuestos livianos y para el punto crítico de CS-vdW.
