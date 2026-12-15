# EoSCalc v1.2 — Cómo abrir e instalar

> *English version: [HOW_TO_INSTALL.md](HOW_TO_INSTALL.md)*
>
> Nota: este documento viene de la carpeta de trabajo local (v1.2). Algunas
> rutas, como `eos-app.html`, corresponden a esa estructura; en este
> repositorio la entrada es `index.html`.

Calculadora de ecuaciones de estado cúbicas y propiedades residuales
(VdW, RK, SRK, PR, PRSV, PT, PTV, CS-vdW), más presión de saturación por
isofugacidad. Todo el cálculo corre en el navegador: no hay servidor detrás y
funciona sin conexión.

**Separation Thermodynamics and Extraction Processes (STEP)**, Departamento de
Ingeniería Química y Bioprocesos, Pontificia Universidad Católica de Chile.
<https://step.ing.puc.cl>

## La aplicación es bilingüe

Desde la versión 1.1, el botón **ES / EN** del encabezado cambia el idioma de
toda la interfaz: rótulos, tablas, nombres de fase, mensajes de error, los
paneles de fórmulas y los **nombres de los compuestos**. La elección queda
guardada en el navegador, así que se hace una sola vez.

El **buscador acepta el nombre en cualquiera de los dos idiomas, siempre**, esté
la aplicación como esté: escribir *agua* o *water* encuentra lo mismo, igual que
*dióxido de carbono* o *carbon dioxide*. También se puede buscar por fórmula.

Todo el texto vive en un solo archivo, `eos-i18n.js`. Si se agrega un texto
nuevo a la interfaz, va ahí y en ningún otro lado. Para sumar un tercer idioma
basta con agregar una entrada más a cada línea del diccionario.

## Archivos

| Archivo | Qué es |
|---|---|
| `eos-app.html` | La aplicación: estructura e estilos |
| `eos-i18n.js` | **Diccionario ES/EN, nombres de compuestos y selector de idioma** |
| `eos-engine.js` | Resolución de la cúbica (Cardano) y selección de raíces |
| `eos-formulas.js` | Expresiones de $H^R$, $S^R$, $G^R$ y $\varphi$ |
| `eos-psat.js` | Presión de saturación por isofugacidad (Segura-Wisniak) |
| `eos-ui.js` | Interfaz, tablas y renderizado de fórmulas |
| `manifest.json`, `sw.js` | Metadata PWA y caché para uso offline |
| `icon-192.png`, `icon-512.png` | Íconos |
| `katex/` | KaTeX local, para renderizar fórmulas sin internet |
| `LICENSE` | Licencia BSD 3-Clause del código |
| `build_distribucion.py` | Genera los dos paquetes de reparto (ver más abajo) |
| `prueba_navegador.py` | Casos de validación numérica, con Playwright |
| `prueba_idiomas.py` | Verifica los dos idiomas y que los números no cambien |

## Probar en el computador (lo más rápido)

Doble clic en **`eos-app.html`**: se abre en el navegador y ya funciona,
incluido el cambio de idioma. Lo único que no anda desde un archivo suelto es el
service worker, que necesita un servidor.

## Servirla localmente

Abrir una terminal en esta carpeta y ejecutar uno de:

```bash
python -m http.server 8000      # si hay Python, que es lo habitual
npx serve .                     # si hay Node
```

Luego abrir `http://localhost:8000/eos-app.html`.

## Repartirla a los estudiantes

`build_distribucion.py` genera los dos paquetes en `dist/`:

```bash
python build_distribucion.py
```

**`dist/eoscalc-web/`** es la carpeta lista para subir a GitHub Pages o a
cualquier hosting estático. Trae `index.html` como entrada, para que la
dirección quede limpia, y un `README.md` con los tres pasos de publicación. Es
el canal principal: da una URL HTTPS, se instala como aplicación en el teléfono
y funciona sin conexión.

**`dist/EoSCalc.html`** es un archivo único de unos 720 KB con todo adentro,
KaTeX y sus fuentes incluidos. Se descarga, se hace doble clic y funciona para
siempre, sin instalar ni conectarse a nada. Sirve como respaldo y es el único
canal que no depende de que nada esté publicado.

## Instalarla en el teléfono

Con la aplicación servida por HTTPS (GitHub Pages, el sitio de Step, o el
computador propio por wifi):

- **Android (Chrome):** menú de tres puntos, *Instalar app*.
- **iPhone (Safari):** botón compartir, *Agregar a pantalla de inicio*.

Queda como un ícono más y funciona sin conexión después de la primera visita.

## Actualizarla

Reemplazar los archivos y **subir el número de versión del caché**, la constante
`CACHE` de `sw.js`, que hoy vale `eos-calc-v1.2`. Sin ese cambio, a quien ya la
tenga instalada le sigue apareciendo la versión vieja. La convención es que el
caché lleve el mismo número que la aplicación, así no hay que acordarse de dos
cosas.

## Validación

Casos ejecutados con Playwright sobre la versión 1.1, **en los dos idiomas**:

| Caso | Resultado esperado | Resultado |
|---|---|---|
| n-Butano a 350 K y 9,46 bar (PR) | $\varphi^V - \varphi^L \approx 0$ | 0,03 % |
| CO₂ a 350 K y 100 bar (PR) | $H^R \approx -4$ kJ/mol | $-4{,}0159$ kJ/mol (v1.4.0) |
| Agua a 500 K y 10 bar (PR) | $\varphi \approx 0{,}96$ | 0,96232 |
| $P^{sat}$ del n-butano a 350 K (PR) | $\approx 9{,}46$ bar | 9,46571 bar (v1.4.0) |
| CO₂ a 253,15 K (PR) contra CoolProp | dentro del 1 % | $-0{,}7$ % |
| Cardano: raíces (1, 2, 3) | exactas | 1,000 · 2,000 · 3,000 |
| Los mismos casos en inglés | números idénticos | idénticos |

`prueba_navegador.py` corre los numéricos; `prueba_idiomas.py` corre los dos
idiomas y comprueba además que el buscador acepte ambos nombres, que no quede
texto en el idioma equivocado y que la elección sobreviva a recargar.

## Historial de versiones

- **v1.2** — La interfaz pasó a la paleta del curso IIQ2043 sobre fondo
  blanco, la misma de las láminas de clase: navy #1E3A5F, azul #2B7BBA, teal
  #18A48C y verde #62BD7E, con rojo UC #9B1A1A para los mensajes de error. Si
  el sistema está en modo oscuro, la aplicación cambia sola a una versión
  oscura de la misma paleta. No cambió ningún cálculo.
- **v1.1** — Interfaz bilingüe español/inglés con selector, nombres de
  compuestos traducidos y buscador que acepta los dos idiomas. Se reparó el
  service worker, que estaba truncado y por eso nunca se registraba: ahora el
  uso offline y la instalación como aplicación funcionan de verdad. Se agregaron
  los dos paquetes de distribución y los scripts de prueba.
- **v0.1** — Primera versión. Ocho ecuaciones de estado, propiedades residuales
  y presión de saturación por el método de Segura-Wisniak.

## Próximos pasos sugeridos

1. Gráfico $P$-$V$ isotérmico mostrando las tres raíces y la construcción de
   áreas iguales de Maxwell.
2. Comparación simultánea de varias ecuaciones de estado sobre el mismo punto.
3. Mezclas binarias con reglas de mezclado (vdW1f) y $k_{ij}$ ajustable.
4. Equilibrio líquido-vapor de mezclas: burbuja, rocío y flash.
5. Empaquetarla para App Store y Play Store con Capacitor.

## Licencia y atribución

El código de EoSCalc se distribuye bajo licencia **BSD 3-Clause** (archivo
`LICENSE`). Se puede usar, modificar y redistribuir, incluso con fines
comerciales, con tres condiciones: conservar el aviso de copyright,
reproducirlo en la documentación de cualquier redistribución, y **no usar el
nombre del titular ni el de quienes contribuyan para promocionar versiones
derivadas** sin permiso escrito.

**El nombre y el logo de STEP y de la Pontificia Universidad Católica de Chile
no están cubiertos por esta licencia.** Una licencia de software licencia
derechos de autor, no marcas: una versión derivada no puede presentarse con esa
identidad visual ni dar a entender que la respalda la universidad.

**Software de terceros.** Las fórmulas se renderizan con **KaTeX**, de Khan
Academy y colaboradores, bajo licencia MIT. Su texto está en `katex/LICENSE` y
debe conservarse en cualquier redistribución. Las constantes críticas y los
factores acéntricos son valores de literatura (Poling, Prausnitz y O'Connell,
2001; NIST), citados como tales.

**Si la usas en docencia o en un trabajo publicado**, se agradece la cita:
R. I. Canales M., *EoSCalc* v1.2, Separation Thermodynamics and Extraction
Processes (STEP), Pontificia Universidad Católica de Chile, 2026. Es una
cortesía académica, no una obligación de la licencia.

## Notas técnicas

- Las siete ecuaciones de estado cúbicas (VdW, RK, SRK, PR, PRSV, PT, PTV) están
  implementadas con sus expresiones analíticas exactas para $H^R$, $S^R$, $G^R$
  y $\varphi$.
- **CS-vdW no es cúbica**: combina el término repulsivo de Carnahan-Starling con
  la atracción de van der Waals y requiere solución iterativa. Está incluida
  **con fines pedagógicos**; sus parámetros son los de van der Waals estándar y
  **no están calibrados** para predicciones cuantitativas. Tampoco se le aplica
  el cálculo de $P^{sat}$.
- La presión de saturación usa el esquema de **Segura y Wisniak (1997)**:
  Newton-Raphson sobre $\varphi^V - \varphi^L = 0$, con dos inicializaciones
  automáticas según el criterio $\xi \geq \xi_{\min}$, que decide si existe la
  raíz líquida a presión cero. Referencia: *Computers & Chemical Engineering*
  **21**(12), 1339-1347 (1997), DOI 10.1016/S0098-1354(97)00016-1.
- Constantes críticas y factor acéntrico de Poling, Prausnitz y O'Connell (2001)
  y del NIST.
- $R = 8{,}314472$ J/(mol·K) en todas partes.
