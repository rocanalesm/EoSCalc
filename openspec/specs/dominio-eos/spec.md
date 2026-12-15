# dominio-eos Specification

## Purpose

Define en qué compuestos aplica cada ecuación de estado y cómo responde la
app cuando una combinación EOS-compuesto queda fuera de su dominio.

## Requirements

### Requirement: PTV con Zc experimental

PTV SHALL calcular sus parámetros con el Zc experimental del compuesto
(Poling, Prausnitz y O'Connell, 5a ed., Apéndice A) y no con una
correlación en función de ω.

#### Scenario: Compuesto liviano

- **WHEN** se calcula metano a 250 K y 50 bar con PTV
- **THEN** se obtienen propiedades residuales finitas

#### Scenario: Compuesto sin Zc

- **WHEN** se elige PTV para un compuesto sin Zc en la base
- **THEN** la app muestra un aviso que pide el Zc experimental y no calcula

### Requirement: PT fuera de dominio con ω negativo

Cuando la correlación de PT da ζc > 1/3 (ω negativo, como H2 y He), PT SHALL
mostrar un aviso de que no aplica, tanto en propiedades como en P^sat, en el
idioma elegido. Con ω ≈ 0 (argón, ω = −0,002) PT sigue aplicando.

#### Scenario: Helio con PT

- **WHEN** se elige PT para helio o hidrógeno
- **THEN** la app muestra que Patel-Teja no aplica (ζc > 1/3) y no calcula

### Requirement: Las demás EOS no cambian

VdW, RK, SRK, PR, PRSV, PT y CS-vdW SHALL entregar los mismos resultados que
antes de este cambio para todo compuesto en su dominio.

#### Scenario: Comparación con la versión anterior

- **WHEN** se compara H^R a 300 K y 10 bar y P^sat a T_r = 0,8 con la v1.2.2
- **THEN** la diferencia es cero para esas EOS
