# Spec Delta

## ADDED Requirements

### Requirement: Cúbicas con reglas de mezclado

La pestaña de equilibrio binario con EoS SHALL ofrecer, además de PC-SAFT,
ecuaciones cúbicas (PR, SRK y PRSV) con las reglas de mezclado de van der
Waals de un fluido (kij, lij), Huron-Vidal, MHV1, MHV2 y Wong-Sandler, y las
reglas con G^E SHALL usar los modelos de la pestaña Binario (γ).

#### Scenario: Diagrama con MHV2 y UNIFAC

- **WHEN** el usuario elige etanol + agua, PR, MHV2 con UNIFAC (Dortmund) y P = 1 atm
- **THEN** ve el diagrama T-x-y completo, con un azeótropo de mínimo punto de ebullición

#### Scenario: Componente puro

- **WHEN** se evalúa la mezcla con fracción molar 1 de un componente
- **THEN** ln φ coincide con el de la pestaña de EoS cúbicas para ese componente

### Requirement: Ajuste de parámetros binarios con EoS

La pestaña de equilibrio binario con EoS SHALL ajustar los parámetros binarios
del modelo elegido a datos T, P, x1 con y1 opcional, y mostrar %AAD en P y AAD
en y1: kij (y su pendiente) en PC-SAFT; kij y lij en vdW; los parámetros de G^E
en HV, MHV1 y MHV2; y los de G^E más kij en WS.

#### Scenario: Recuperación de parámetros

- **WHEN** se ajusta un modelo a datos generados con él mismo
- **THEN** se recuperan los parámetros originales

#### Scenario: Valores ajustados

- **WHEN** termina el ajuste
- **THEN** los valores ajustados quedan en la tarjeta de cálculo para trazar el diagrama
