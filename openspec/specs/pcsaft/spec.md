# pcsaft Specification

## Purpose

Calcular con PC-SAFT propiedades de compuestos puros y equilibrio
líquido-vapor binario, en una pestaña separada de las EoS cúbicas.

## Requirements

### Requirement: Pestaña PC-SAFT

La app SHALL ofrecer una pestaña principal PC-SAFT para compuestos puros,
separada de la de EoS cúbicas y de la de equilibrio binario, sin cambiar los
cálculos de esas pestañas.

#### Scenario: Cambio de pestaña

- **WHEN** el usuario toca PC-SAFT
- **THEN** ve las tarjetas de compuesto puro y de compuestos del usuario, sin el equilibrio binario, y la elección queda guardada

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

- **WHEN** se agrega acetato de etilo como compuesto del usuario (Gross y Sadowski 2001) y se calcula T-x-y con etanol a 1 atm
- **THEN** aparece un azeótropo de mínimo de T

#### Scenario: Par sin kij ajustado

- **WHEN** se elige benceno con tolueno
- **THEN** kij vale 0 y la interfaz avisa que no está ajustado

#### Scenario: Par con kij ajustado

- **WHEN** se elige 1-propanol con agua
- **THEN** kij = −0,0158 + 0,00033 (T − 351,15 K)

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
