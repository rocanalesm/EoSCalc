# Diseño

## Forma

log10(P / bar) = A − B / (T / K + C), como la publica el WebBook.

## Varias filas por compuesto

Muchos compuestos tienen varias filas con rangos que se traslapan o que dejan
huecos. Elegir una sola fila según T produce saltos en P^sat que estorban a la
secante de la burbuja en T. En su lugar se promedia log10 P con pesos:

- dentro de una fila: (1e-4 + s(d/5 K)) / ancho², con d la distancia al borde
  más cercano y s el paso suave de Hermite; así las filas angostas, que suelen
  ser más precisas, dominan donde aplican, y el peso baja a cero en el borde;
- fuera de una fila: 1e-4·exp(d / 2 K) / ancho² (d < 0), de modo que fuera de
  todas las filas se extrapola con la más cercana.

El resultado es continuo. Con esto el agua queda dentro de 0,5 % de IAPWS-95
entre 280 y 450 K, y los puntos de ebullición normales de los compuestos
orgánicos dentro de 0,7 %.

## Filas descartadas

Se dejan fuera, con el motivo en el encabezado del archivo: una fila del agua
que se aleja 4–8 % de IAPWS-95, la curva de sublimación del CO2, filas de baja
temperatura que cruzan el punto triple (NH3, H2S, SO2), las filas de Carruth y
Kobayashi para n-hexano a n-decano (7–30 % bajo la literatura a 298 K) y una
fila del benceno mal condicionada.

## Extrapolación

Si en el diagrama o en los datos del ajuste la temperatura sale más de 2 K del
rango cubierto por las filas de un compuesto, la app lo avisa.
