# Spec Delta

## ADDED Requirements

### Requirement: Compuestos de la base de EoS

La biblioteca PC-SAFT SHALL contener los compuestos de la base de las EoS
cúbicas que tengan parámetros publicados, con la fuente de cada uno, y no
SHALL incluir compuestos que no estén en esa base salvo los que agregue el
usuario.

#### Scenario: Lista de compuestos

- **WHEN** se abre la pestaña PC-SAFT
- **THEN** la lista tiene los 40 compuestos de la base salvo hidrógeno y helio

#### Scenario: Compuesto dipolar

- **WHEN** se pide P^sat de la acetona a 330 K
- **THEN** resulta 1,03968 bar, igual que FeOS con los mismos parámetros

### Requirement: Compuestos del usuario

El usuario SHALL poder agregar compuestos con sus parámetros PC-SAFT, que
quedan guardados en el dispositivo y se pueden quitar.

#### Scenario: Agregar y quitar

- **WHEN** el usuario agrega un compuesto con m, σ, ε/k y M válidos
- **THEN** aparece en las listas de puro y de binario, sigue ahí al recargar, y desaparece al quitarlo

#### Scenario: Nombre repetido

- **WHEN** el usuario usa el nombre de un compuesto de la base
- **THEN** la app avisa que el nombre ya existe

## MODIFIED Requirements

### Requirement: Equilibrio binario

La app SHALL calcular diagramas T-x-y a P fija y P-x-y a T fija para cualquier
par de la biblioteca, usar los kij ajustados cuando existen, permitir
editarlos, y señalar el azeótropo cuando y − x cambia de signo.

#### Scenario: Acetato de etilo y etanol

- **WHEN** se agrega acetato de etilo como compuesto del usuario (Gross y Sadowski 2001) y se calcula T-x-y con etanol a 1 atm
- **THEN** aparece un azeótropo de mínimo de T

#### Scenario: Par sin kij ajustado

- **WHEN** se elige benceno con tolueno
- **THEN** kij vale 0 y la interfaz avisa que no está ajustado

#### Scenario: Par con kij ajustado

- **WHEN** se elige 1-propanol con agua
- **THEN** kij = −0,0158 + 0,00033 (T − 351,15 K)
