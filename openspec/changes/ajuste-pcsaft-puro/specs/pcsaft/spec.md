# Spec Delta

## ADDED Requirements

### Requirement: Ajuste de parámetros de compuesto puro

La app SHALL ajustar m, σ y ε/k (y, si el usuario lo pide, εAB/k y κAB) a datos
de presión de vapor y de densidad de líquido, SHALL informar el %AAD de cada
propiedad y SHALL permitir guardar el resultado como compuesto del usuario.

#### Scenario: Datos generados por el modelo

- **WHEN** se ajusta con P^sat y densidades calculadas con los parámetros del n-hexano
- **THEN** el ajuste recupera m, σ y ε/k con error relativo menor que 1e-5

#### Scenario: Agua asociante

- **WHEN** se ajusta el agua con datos de tablas de vapor entre 300 y 500 K y la opción asociante
- **THEN** el %AAD es menor que 0,5 % en P^sat y que 1 % en densidad

#### Scenario: Guardar

- **WHEN** el usuario toca Guardar como compuesto
- **THEN** el compuesto aparece en las listas de puro y de binario

#### Scenario: Datos insuficientes

- **WHEN** hay menos puntos que parámetros más uno
- **THEN** la app avisa que faltan datos
