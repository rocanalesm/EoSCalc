# coeficientes-actividad Specification

## Purpose

Equilibrio líquido-vapor binario con modelos de coeficiente de actividad (Margules, Van Laar, Wilson, NRTL, UNIQUAC, UNIFAC y UNIFAC-DO) y ajuste de sus parámetros binarios.

## Requirements

### Requirement: Pestaña de equilibrio binario con coeficientes de actividad

La app SHALL tener una pestaña principal **Binario (γ)** que calcule
diagramas T-x-y y P-x-y por Raoult modificado con los modelos Margules de 1 y
2 parámetros, Van Laar, Wilson, NRTL, UNIQUAC, UNIFAC y UNIFAC (Dortmund).

#### Scenario: Diagrama con UNIFAC-DO

- **WHEN** el usuario elige etanol + agua, UNIFAC (Dortmund) y P = 1 atm
- **THEN** ve el diagrama T-x-y y el azeótropo cerca de x1 = 0,90

#### Scenario: Compuesto sin grupos UNIFAC

- **WHEN** el usuario elige un compuesto que UNIFAC no puede representar
- **THEN** la app avisa que el modelo no aplica a ese sistema en vez de calcular

#### Scenario: Presión de vapor por Antoine

- **WHEN** el usuario no cambia la fuente de presión de vapor
- **THEN** P^sat de cada compuesto sale de la ecuación de Antoine con los parámetros del NIST Chemistry WebBook, y la app muestra el rango de temperatura de esos datos

#### Scenario: Compuesto sin Antoine o PC-SAFT elegido

- **WHEN** un compuesto no tiene parámetros de Antoine, o el usuario elige PC-SAFT
- **THEN** P^sat de ese compuesto sale de PC-SAFT y la app indica la fuente

#### Scenario: Antoine fuera de rango

- **WHEN** el diagrama o los datos del ajuste salen del rango de temperatura de las filas de Antoine de un compuesto
- **THEN** la app avisa que Antoine se extrapoló para ese compuesto

### Requirement: Parámetros UNIFAC de DDBST

Los modelos UNIFAC SHALL usar los parámetros publicados por DDBST, y sus
coeficientes de actividad SHALL coincidir con una implementación de referencia.

#### Scenario: Comparación con thermo

- **WHEN** se calcula γ de etanol-agua a 330 K y x1 = 0,3 con UNIFAC original
- **THEN** el resultado coincide con el paquete `thermo` a menos de 1e-9

### Requirement: Ajuste de parámetros binarios

La app SHALL ajustar los parámetros de los modelos no predictivos a datos
T, P, x1 con y1 opcional, y mostrar %AAD en P y AAD en y1.

#### Scenario: Recuperación de parámetros

- **WHEN** se ajusta un modelo a datos generados con él mismo
- **THEN** se recuperan los parámetros originales

#### Scenario: Modelo predictivo

- **WHEN** el modelo elegido es UNIFAC o UNIFAC-DO
- **THEN** la app indica que no tiene parámetros que ajustar
