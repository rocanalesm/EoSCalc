# pcsaft Specification

## Purpose

Calcular con PC-SAFT propiedades de compuestos puros y equilibrio
líquido-vapor binario, en una pestaña separada de las EoS cúbicas.

## Requirements

### Requirement: Pestaña PC-SAFT

La app SHALL ofrecer una pestaña principal PC-SAFT, separada de la de EoS
cúbicas, sin cambiar los cálculos de esta última.

#### Scenario: Cambio de pestaña

- **WHEN** el usuario toca PC-SAFT
- **THEN** ve las tarjetas de compuesto puro y de equilibrio binario, y la elección queda guardada

### Requirement: Motor igual al de origen

El motor SHALL reproducir los resultados del PC-SAFT de la calculadora de
destilación v27 con los mismos parámetros y kij.

#### Scenario: Burbuja etanol-agua

- **WHEN** se calcula la burbuja de x_etanol = 0,5 a 101 325 Pa
- **THEN** T = 354,1064 K e y_etanol = 0,63558, como en v27

### Requirement: Propiedades de compuesto puro

Para un puro a (T, P) la app SHALL mostrar Z, densidad, volumen molar, φ, H^R,
S^R y G^R de cada raíz, y marcar como estable la de menor φ.

#### Scenario: Agua a 298,15 K y 1 atm

- **WHEN** se calcula agua a 298,15 K y 1 atm
- **THEN** la fase estable es líquido con densidad dentro del 0,5 % de 997 kg/m³

### Requirement: Presión de saturación

La app SHALL calcular P^sat por isofugacidad y SHALL informar un error cuando T
está sobre la temperatura crítica del modelo.

#### Scenario: Agua a 373,15 K

- **WHEN** se pide P^sat del agua a 373,15 K
- **THEN** resulta 1,0143 bar, dentro del 0,5 % del dato experimental

#### Scenario: Sobre la crítica

- **WHEN** se pide P^sat del agua a 700 K
- **THEN** la app avisa que T está cerca o sobre la crítica del modelo

### Requirement: Equilibrio binario

La app SHALL calcular diagramas T-x-y a P fija y P-x-y a T fija para cualquier
par de la biblioteca, usar los kij ajustados cuando existen, permitir
editarlos, y señalar el azeótropo cuando y − x cambia de signo.

#### Scenario: Acetato de etilo y etanol

- **WHEN** se calcula T-x-y a 1 atm
- **THEN** aparece un azeótropo de mínimo de T con x_acetato entre 0,5 y 0,75

#### Scenario: Par sin kij ajustado

- **WHEN** se elige furfural con acetato de etilo
- **THEN** kij vale 0 y la interfaz avisa que no está ajustado
