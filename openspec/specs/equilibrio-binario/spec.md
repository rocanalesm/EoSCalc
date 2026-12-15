# equilibrio-binario Specification

## Purpose

Equilibrio líquido-vapor binario con ecuaciones de estado (PC-SAFT y cúbicas con reglas de mezclado) en una pestaña propia, con ajuste de parámetros binarios.

## Requirements

### Requirement: Pestaña de equilibrio binario con EoS

La app SHALL tener una pestaña principal de equilibrio líquido-vapor binario
con EoS, con un selector de modelo, separada de la pestaña de compuestos puros
de PC-SAFT.

#### Scenario: Abrir la pestaña

- **WHEN** el usuario toca Binario (EoS)
- **THEN** ve el cálculo T-x-y y P-x-y con el modelo PC-SAFT, con los mismos compuestos que la pestaña PC-SAFT

#### Scenario: Enlace directo

- **WHEN** se abre la app con `#binario`
- **THEN** se muestra la pestaña de equilibrio binario
