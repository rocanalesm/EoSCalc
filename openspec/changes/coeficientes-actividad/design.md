# Diseño

## Equilibrio

Raoult modificado: y_i P = x_i γ_i P^sat_i, con vapor ideal. P^sat sale de
PC-SAFT (`PCSAFT.psatC`) y se guarda en caché por temperatura. La burbuja en T
es directa; la burbuja en P usa secante sobre ln P con varias temperaturas de
partida.

## Modelos

| Modelo | Parámetros | Notas |
|---|---|---|
| Margules 1 | A | ln γ1 = A x2² |
| Margules 2 | A12, A21 | |
| Van Laar | A12, A21 | |
| Wilson | a12, a21 [K] | V_i de la densidad líquida PC-SAFT a 298,15 K (o en T_b si es gas) |
| NRTL | b12, b21 [K], α | τ = b/T, α = 0,3 por defecto |
| UNIQUAC | a12, a21 [K] | r y q sumados de R y Q de UNIFAC |
| UNIFAC | — | parámetros DDBST, original |
| UNIFAC-DO | — | parámetros DDBST, Dortmund (a + bT + cT²) |

Las descomposiciones en grupos se definen a mano para los compuestos de la base
que se pueden representar; para el resto (gases livianos, la mayoría de los
refrigerantes) la app avisa que UNIFAC no aplica.

## Datos UNIFAC

`eos-unifac-datos.js` se generó desde las páginas públicas de DDBST
(published-parameters-unifac y PublishedParametersUNIFACDO). UNIFAC original
coincide con el paquete `thermo` a precisión de máquina; Dortmund difiere en
~1e-5 porque `thermo` usa otra versión de parámetros.

## Ajuste

Levenberg-Marquardt sobre los parámetros, con residuos (P_calc − P_exp)/P_exp y
(y1_calc − y1_exp) de la burbuja a (T, x1). Sin valores iniciales se parte del
mejor punto de una malla gruesa.
