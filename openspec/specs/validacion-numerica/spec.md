# validacion-numerica Specification

## Purpose

Define las garantías numéricas que EoSCalc debe cumplir y que se comprueban
automáticamente antes de publicar cualquier cambio al motor de cálculo.

## Requirements

### Requirement: Casos de referencia documentados

El motor SHALL reproducir los casos de la guía de validación dentro de una
tolerancia relativa de 1e-4 respecto del valor documentado.

#### Scenario: Entalpía residual del CO2 con Peng-Robinson

- **WHEN** se calcula CO2 a 350 K y 100 bar con Peng-Robinson
- **THEN** H^R es -4,0159 kJ/mol (con los datos de Poling de la v1.4.0)

#### Scenario: Coeficiente de fugacidad del agua con Peng-Robinson

- **WHEN** se calcula agua a 500 K y 10 bar con Peng-Robinson
- **THEN** φ es 0,96232

#### Scenario: Presión de saturación del n-butano con Peng-Robinson

- **WHEN** se calcula P^sat del n-butano a 350 K con Peng-Robinson
- **THEN** P^sat es 9,46571 bar (con los datos de Poling de la v1.4.0)

#### Scenario: Raíces de una cúbica conocida

- **WHEN** se resuelve z³ - 6z² + 11z - 6 = 0
- **THEN** las raíces son 1, 2 y 3, en orden ascendente, con error menor a 1e-9

### Requirement: Consistencia termodinámica de las propiedades residuales

Para cada ecuación de estado, las propiedades residuales SHALL cumplir
G^R = RT ln φ, H^R = -RT² (∂ln φ/∂T)_P y S^R = (H^R - G^R)/T, con una
tolerancia relativa de 1e-4 en H^R y S^R frente a la derivada numérica.

#### Scenario: Fase vapor

- **WHEN** se evalúa CO2 a 350 K y 100 bar con cualquiera de las ocho EOS
- **THEN** H^R, S^R y G^R son consistentes con ln φ

#### Scenario: Fase líquida

- **WHEN** se evalúa n-hexano a 300 K y 1 bar en la raíz líquida con cualquiera de las ocho EOS
- **THEN** H^R, S^R y G^R son consistentes con ln φ

#### Scenario: Regresión del error de la v1.2

- **WHEN** H^R o S^R de CS-vdW se calculan con la expresión de la v1.2
- **THEN** la prueba de consistencia falla

### Requirement: Isofugacidad en la presión de saturación

En la presión de saturación calculada, los coeficientes de fugacidad de las
raíces líquida y vapor SHALL coincidir con una diferencia relativa menor a 1e-6.

#### Scenario: EOS cúbicas bajo la temperatura crítica

- **WHEN** se calcula P^sat de n-butano a 350 K con VdW, RK, SRK, PR, PRSV, PT o PTV
- **THEN** φ^L y φ^V evaluados en esa presión coinciden

### Requirement: Resultados finitos en el rango de uso

Para todo compuesto de la base de datos, entre 200 y 600 K y entre 1 y 50 bar,
cada EOS SHALL entregar al menos una raíz y propiedades residuales finitas,
salvo las combinaciones fuera de dominio definidas en `dominio-eos`.

#### Scenario: Compuestos de la base

- **WHEN** se calcula cualquier compuesto de la base en ese rango
- **THEN** ningún resultado es NaN ni infinito

### Requirement: Ejecución automática

Las pruebas SHALL correr con un solo comando, sin navegador ni dependencias
externas, y SHALL ejecutarse en cada push y pull request del repositorio.

#### Scenario: Ejecución local

- **WHEN** se corre `node --test` desde la raíz del repositorio
- **THEN** se ejecutan todas las pruebas y el comando termina con código 0 si pasan

#### Scenario: Ejecución en GitHub

- **WHEN** se hace push o se abre un pull request
- **THEN** GitHub Actions corre las pruebas y muestra el resultado
