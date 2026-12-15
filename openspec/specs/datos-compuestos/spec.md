# datos-compuestos Specification

## Purpose

Asegura que las constantes de los compuestos de EoSCalc tengan una fuente
única, citada y verificable.

## Requirements

### Requirement: Fuente única de constantes críticas

Tc, Pc, ω y Zc de cada compuesto SHALL coincidir con el Apéndice A de Poling,
Prausnitz y O'Connell (5a ed.), salvo cuando el libro no traiga el valor, y
esa excepción SHALL quedar documentada en el código.

#### Scenario: Ácido acético

- **WHEN** se elige ácido acético
- **THEN** se usan Tc = 594,45 K, Pc = 57,90 bar, ω = 0,445 y Zc = 0,200

#### Scenario: Valor que el libro no trae

- **WHEN** se elige oxígeno
- **THEN** se usa el ω anterior (0,0222) y el código explica por qué

### Requirement: Dominio de PT basado en ζc

PT SHALL quedar fuera de dominio solo cuando su correlación da ζc > 1/3.

#### Scenario: Argón

- **WHEN** se elige argón (ω = −0,002) con PT
- **THEN** la app calcula normalmente
