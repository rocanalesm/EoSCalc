# Spec Delta

## Purpose

Define en qué compuestos aplica cada ecuación de estado y cómo responde la
app cuando una combinación EOS-compuesto queda fuera de su dominio.

## ADDED Requirements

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

Para compuestos con ω < 0, PT SHALL mostrar un aviso de que no aplica, tanto
en el cálculo de propiedades como en P^sat, en el idioma elegido.

#### Scenario: Helio con PT

- **WHEN** se elige PT para helio o hidrógeno
- **THEN** la app muestra "Patel-Teja no aplica a compuestos con ω < 0" (o su versión en inglés) y no calcula

### Requirement: Las demás EOS no cambian

VdW, RK, SRK, PR, PRSV, PT y CS-vdW SHALL entregar los mismos resultados que
antes de este cambio para todo compuesto en su dominio.

#### Scenario: Comparación con la versión anterior

- **WHEN** se compara H^R a 300 K y 10 bar y P^sat a T_r = 0,8 con la v1.2.2
- **THEN** la diferencia es cero para esas EOS
