# Diseño

## Origen del código

El motor sale del módulo `PCSAFT` de `calculadora_destilacion_v27.html`. Se
conservó la física y las tolerancias, y se unificaron las versiones binaria y
de n componentes en una sola función `ares`. Las pruebas comparan contra
valores de v27 (diferencias menores que 1e-6 K en T de burbuja).

## Decisiones

- **Derivadas numéricas** (diferencias centradas), igual que en v27. Generan
  ruido del orden de 1e-9 en ln φ, por eso la tolerancia de P de burbuja es
  1e-9 y no 1e-11.
- **Fase estable** de un puro: la raíz con menor ln φ.
- **P^sat**: sustitución sucesiva P ← P·φL/φV, partiendo de P = 1 bar·φL(1 bar).
  Si las densidades de líquido y vapor coinciden, se informa que T está cerca o
  sobre la crítica del modelo.
- **kij(T) = a + b (T − 351,15 K)**, con los valores ajustados de la
  calculadora de destilación. Pares sin ajuste usan 0 y la interfaz lo avisa.
- El kij etanol-agua por defecto (−0,0407) no predice el azeótropo a 1 atm
  (y − x baja a 0,0003 en x = 0,995). Se dejó así para no cambiar el ajuste
  de origen; el usuario puede editarlo.
- **Sin LLE**: el cálculo de burbuja no detecta separación de dos líquidos.
