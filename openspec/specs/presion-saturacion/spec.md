# presion-saturacion Specification

## Purpose

Calcula la presión de saturación de un compuesto puro con una EOS cúbica por
isofugacidad, inicializando con el esquema de Segura y Wisniak (1997).

## Requirements

### Requirement: Cobertura del rango subcrítico

Para VdW, RK, SRK, PR, PRSV, PT y PTV, el cálculo de P^sat SHALL entregar un
valor finito para todo compuesto de la base con 0,5 ≤ T_r ≤ 0,99, salvo las
combinaciones fuera de dominio definidas en `dominio-eos`.

#### Scenario: VdW sobre T_r 0,7

- **WHEN** se pide P^sat del n-butano a 350 K (T_r ≈ 0,82) con VdW
- **THEN** se obtiene un valor y no un mensaje de error

### Requirement: Isofugacidad del resultado

En la P^sat entregada, los coeficientes de fugacidad de las raíces líquida y
vapor SHALL coincidir con diferencia relativa menor a 1e-6.

#### Scenario: Todo el rango subcrítico

- **WHEN** se calcula P^sat con cualquiera de las siete EOS cúbicas y 0,5 ≤ T_r ≤ 0,99
- **THEN** φ^L y φ^V coinciden en esa presión

### Requirement: Estados correspondientes con VdW

Con VdW, P^sat/P_c SHALL depender solo de T_r y coincidir con la
construcción de Maxwell dentro de una tolerancia relativa de 1e-4.

#### Scenario: Valores de Maxwell

- **WHEN** se calcula P^sat con VdW para n-butano, agua o metano
- **THEN** P^sat/P_c es 0,20046 a T_r = 0,7 y 0,64700 a T_r = 0,9

### Requirement: Criterio de inicialización de Segura-Wisniak

ξ_min SHALL calcularse con la Ec. 31 usando los coeficientes de
Trebble-Bishnoi que reproducen exactamente cada EOS.

#### Scenario: ξ_min de VdW

- **WHEN** se calcula P^sat con VdW
- **THEN** la interfaz muestra ξ_min = 4
