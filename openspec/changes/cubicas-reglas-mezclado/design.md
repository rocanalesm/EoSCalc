# Diseño

## Cúbica genérica

P = RT/(v − b) − a / [(v + δ1 b)(v + δ2 b)], con δ1 = 1 + √2, δ2 = 1 − √2 en
PR y PRSV, y δ1 = 1, δ2 = 0 en SRK. a_i(T) y b_i salen de T_c, P_c y ω de la
base de la pestaña EoS cúbicas, con las mismas constantes que esa pestaña.

## Coeficiente de fugacidad

ln φ_i = (b̄_i/b)(Z − 1) − ln(Z − B) − Q_i/(δ1 − δ2) · ln[(Z + δ1B)/(Z + δ2B)],
con b̄_i = ∂(nb)/∂n_i y Q_i = α(ā_i/a − b̄_i/b), α = a/(bRT). Para las reglas
escritas en α, Q_i = ∂(nα)/∂n_i, que se obtiene en forma analítica a partir
de ln γ_i del modelo de G^E.

| Regla | α | b |
|---|---|---|
| vdW | Σ Σ x_i x_j √(a_i a_j)(1 − k_ij) / (bRT) | Σ Σ x_i x_j (b_i + b_j)/2 (1 − l_ij) |
| HV | Σ x_i α_i − g^E/C_HV | Σ x_i b_i |
| MHV1 | Σ x_i α_i + [g^E + Σ x_i ln(b/b_i)]/q1 | Σ x_i b_i |
| MHV2 | raíz de q1(α − Σx_iα_i) + q2(α² − Σx_iα_i²) = g^E + Σ x_i ln(b/b_i) | Σ x_i b_i |
| WS | D = Σ x_i α_i − g^E/C_HV | Q/(1 − D), Q con k_ij en (b − a/RT)_ij |

g^E = G^E/RT. C_HV = ln[(1 + δ1)/(1 + δ2)]/(δ1 − δ2): 0,62323 en PR y ln 2 en
SRK. q1 = −0,53 (PR) y −0,593 (SRK) en MHV1; q1, q2 = −0,4347, −0,003654 (PR)
y −0,478, −0,0047 (SRK) en MHV2 (Michelsen 1990; Dahl y Michelsen 1990;
Kontogeorgis y Folas 2010). En WS se usa G^E a baja presión en lugar de A^E a
presión infinita, como es habitual.

La implementación se comprobó así: con un solo componente coincide con la
pestaña de EoS cúbicas; vdW coincide con `thermo` (PRMIX, SRKMIX); y en todas
las reglas ln φ_i coincide con la derivada numérica de n·ln φ de la mezcla.

## Equilibrio

Burbuja en P por sustitución sucesiva de K_i = φ_i^L/φ_i^V, con partida de
Wilson; burbuja en T por secante sobre ln Σ K_i x_i. Se descarta la solución
trivial (Z^L ≈ Z^V).

## Ajuste

Levenberg-Marquardt genérico (n parámetros) con residuos (P_calc − P_exp)/P_exp
y y1_calc − y1_exp de la burbuja a (T, x1). Partida: los valores de la tarjeta
de cálculo si alguno es distinto de cero, más una malla gruesa.
