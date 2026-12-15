# EoSCalc v1.11.0

*English version: [README.en.md](README.en.md)*

Calculadora de ecuaciones de estado cubicas y propiedades residuales
(VdW, RK, SRK, PR, PRSV, PT, PTV, CS-vdW), mas presion de saturacion por
isofugacidad. La pestana **PC-SAFT** (Gross y Sadowski, con asociacion 2B)
calcula propiedades de compuestos puros y diagramas T-x-y y P-x-y binarios
con los mismos compuestos de la base (salvo H2 y He), y permite agregar otros. La pestana **Binario (EoS)** calcula diagramas T-x-y y P-x-y con PC-SAFT o
con cubicas (PR, SRK, PRSV) y reglas de mezclado (van der Waals con kij y
lij, Huron-Vidal, MHV1, MHV2 y Wong-Sandler), y ajusta los parametros
binarios a datos de equilibrio. La pestana **Binario (γ)** calcula diagramas
T-x-y y P-x-y con modelos de coeficiente de actividad (Margules de 1 y 2
parametros, Van Laar, Wilson, NRTL, UNIQUAC, UNIFAC y UNIFAC Dortmund, con
parametros publicados por DDBST) y ajusta los parametros binarios a datos de
equilibrio, con P^sat de Antoine (parametros del NIST Chemistry WebBook) o de
PC-SAFT. Todo el calculo corre en el navegador: no hay servidor
detras y funciona sin conexion.

Separation Thermodynamics and Extraction Processes (STEP),
Departamento de Ingenieria Quimica y Bioprocesos, Pontificia Universidad
Catolica de Chile. https://step.ing.puc.cl

## Bilingue

El boton **ES / EN** del encabezado cambia el idioma de toda la interfaz,
incluidos los nombres de los compuestos, y la eleccion queda guardada. El
buscador acepta el nombre en cualquiera de los dos idiomas: "agua" y
"water" encuentran lo mismo, este la aplicacion como este.

## Colores

La interfaz usa la paleta del curso IIQ2043 sobre fondo blanco, la misma de
las laminas: navy #1E3A5F, azul #2B7BBA, teal #18A48C y verde #62BD7E. Si el
telefono o el computador estan en modo oscuro, la aplicacion cambia sola a
una version oscura de la misma paleta.

## Publicarla en GitHub Pages, en tres pasos

1. Crear un repositorio **publico** nuevo llamado `eoscalc`.
2. Subir **el contenido de esta carpeta** a la raiz del repositorio
   (arrastrar los archivos a la pagina del repo y confirmar el commit).
3. En el repositorio, ir a **Settings**, luego **Pages**, y en
   *Build and deployment* elegir *Deploy from a branch*, rama `main`,
   carpeta `/ (root)`. Guardar.

Al minuto queda disponible en `https://USUARIO.github.io/eoscalc/`.

## Como la instalan los estudiantes en el telefono

Abrir esa direccion en el telefono y:

- **Android (Chrome):** menu de tres puntos, *Instalar app*.
- **iPhone (Safari):** boton compartir, *Agregar a pantalla de inicio*.

Queda como un icono mas y funciona sin conexion despues de la primera
visita.

## Para actualizar la app

Reemplazar los archivos en el repositorio y **subir el numero de version
del cache en `sw.js`** (la constante `CACHE`, hoy `eos-calc-v1.11.0`). Sin
ese cambio, a quien ya la tenga instalada le sigue apareciendo la version
vieja. La convencion es que el cache lleve el mismo numero que la app.

## Pruebas

Las pruebas de validacion numerica corren con Node 20 o superior, sin
instalar nada, desde la raiz del repositorio:

    node --test

Comparan con los casos de la guia de validacion y revisan la consistencia
termodinamica de H^R, S^R y G^R con ln phi en las ocho ecuaciones de estado.
Tambien corren solas en GitHub (pestana *Actions*) con cada push. Las pruebas
de la interfaz en el navegador estan en `tests/navegador/` y usan Playwright.

## Licencia y atribucion

Codigo bajo licencia **BSD 3-Clause** (archivo `LICENSE`). Se puede usar,
modificar y redistribuir conservando el aviso de copyright y **sin usar el
nombre del titular ni el de quienes contribuyan para promocionar versiones
derivadas**.

**El nombre y el logo de STEP y de la Pontificia Universidad Catolica de
Chile no estan cubiertos por esta licencia.** Una licencia de software
licencia derechos de autor, no marcas.

**Terceros:** las formulas se renderizan con KaTeX (Khan Academy y
colaboradores, licencia MIT); su texto esta en `katex/LICENSE` y debe
conservarse al redistribuir.

**Cita sugerida:** R. I. Canales M., *EoSCalc* v1.11.0, Separation
Thermodynamics and Extraction Processes (STEP), Pontificia Universidad
Catolica de Chile, 2026.

## Que hay en cada archivo

| Archivo | Que es |
|---|---|
| `index.html` | La aplicacion: interfaz y estilos |
| `eos-i18n.js` | Diccionario ES/EN, nombres de compuestos y selector |
| `eos-engine.js` | Resolucion de la cubica (Cardano) y seleccion de raices |
| `eos-formulas.js` | Expresiones de H^R, S^R, G^R y phi |
| `eos-psat.js` | Presion de saturacion por isofugacidad |
| `eos-ui.js` | Interfaz, tablas y renderizado de formulas |
| `manifest.json`, `sw.js` | Metadata PWA y cache offline |
| `katex/` | KaTeX local, con su propia licencia MIT adentro |
| `docs/` | Guia de instalacion y validacion (ES/EN) |
| `tests/navegador/` | Pruebas con Playwright sobre la app en el navegador |
| `openspec/` | Specs y propuestas de cambio (OpenSpec) |
| `LICENSE` | Licencia BSD 3-Clause del codigo |
