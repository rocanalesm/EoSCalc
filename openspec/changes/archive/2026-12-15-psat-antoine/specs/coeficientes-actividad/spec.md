# Spec Delta

## MODIFIED Requirements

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

