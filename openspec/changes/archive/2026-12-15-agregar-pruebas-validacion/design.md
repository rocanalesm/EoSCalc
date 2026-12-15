# Diseño

## Context

Los archivos `eos-*.js` declaran funciones y constantes globales y se cargan
con `<script>` en `index.html`; no son módulos. `eos-i18n.js` lee
`localStorage` dentro de un `try` y solo toca el DOM dentro de funciones.

## Goals / Non-Goals

**Goals:**
- Probar exactamente el mismo código que se publica, sin copiarlo ni
  convertirlo a módulos.

**Non-Goals:**
- Reemplazar las pruebas en navegador de `tests/navegador/`, que siguen
  cubriendo la interfaz, KaTeX y los dos idiomas.

## Decisions

- **`node:test` + `node:vm`.** Cada archivo se ejecuta dentro de un contexto
  `vm` compartido, igual que en el navegador. Alternativa descartada:
  convertir los archivos a módulos ES, que obligaría a tocar `index.html` y
  agregaría riesgo a un cambio que no debe alterar la app.
- **Sin `package.json` ni dependencias.** Basta Node 20 o superior. Se
  mantiene la regla de "sin paso de build".
- **Derivada numérica centrada** con paso relativo 1e-4 en T para la
  consistencia; su error es del orden de 1e-8 relativo, muy por debajo de la
  tolerancia de 1e-4.
- **Pendientes conocidos con `todo`.** Las combinaciones EOS-compuesto que
  hoy dan NaN, y la isofugacidad de VdW (cuyo cálculo de P^sat falla a
  350 K), se marcan como `todo`: se
  ven en el reporte, no rompen el CI y la prueba avisa si alguna empieza a
  pasar o si aparece una falla nueva fuera de esa lista.

## Risks / Trade-offs

- [Los valores de referencia salen de la propia app (v1.1)] → La prueba de
  consistencia termodinámica no depende de ellos y cubre el riesgo de que un
  valor de referencia esté mal desde el origen.
- [Un cambio legítimo en las constantes moverá los valores de referencia] →
  Se actualiza la guía de validación y la prueba en el mismo cambio.
