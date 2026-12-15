# Diseño

- **Claves**: la biblioteca usa el mismo nombre que `COMPONENTS` (por ejemplo
  "n-Butano" e "i-Butano", que comparten fórmula). Así la interfaz reutiliza los
  nombres en inglés y las fórmulas de la base.
- **Parámetros** tomados de los archivos `parameters/pcsaft` de FeOS
  (gross2001, gross2002, esper2023). En esper2023 la masa molar es la
  monoisotópica; se reemplazó por la masa molar estándar, que solo afecta a la
  densidad másica.
- **Agua, metanol, etanol y 1-propanol** conservan los parámetros de la versión
  anterior, porque los kij ajustados a NIST se obtuvieron con ellos.
- **Sitios solo aceptores** de esper2023 (O2, SO2, acetona) no se modelan:
  sin dador no aportan nada en el puro, y en mezclas habría que definir una
  regla de asociación cruzada que esta versión no implementa.
- **Término dipolar** igual al de FeOS: m truncado a 2 en las integrales,
  a_dd = a2/(1 − a3/a2). Verificado contra FeOS 0.11: P^sat y puntos de
  burbuja coinciden en 1e-9 relativo.
- **Compuestos del usuario** en `localStorage` (`eoscalc-pcsaft-usuario`). No
  pueden usar el nombre de un compuesto de la base.

## Revisión contra los artículos

Se compararon los parámetros con las tablas de los artículos originales
(Gross y Sadowski 2001, Tabla 1; Gross y Sadowski 2002, Tabla 1): 27 de 29
compuestos coinciden en todas las cifras, incluidos κAB y εAB de metanol,
etanol, 1-butanol y ácido acético. Las dos diferencias son intencionales:
el agua usa Cameretti y Sadowski (2008), con σ(T), y el 1-propanol usa Esper y
col. (2023), porque los kij ajustados a NIST se obtuvieron con esos valores.
