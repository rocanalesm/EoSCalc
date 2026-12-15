# Diseño

- **Función objetivo**: suma de (calc − exp)/exp al cuadrado, P^sat y ρ^L con el
  mismo peso por punto.
- **Variables**: logaritmo de cada parámetro, así se mantienen positivos y el
  paso queda acotado (|Δ ln p| ≤ 0,5). m < 1 se rechaza.
- **Punto de partida**: malla de m (dos valores según M), σ ∈ {2,8; 3,25; 3,75}
  y ε/k ∈ {200; 280; 360}, y dos combinaciones de asociación si corresponde. Se
  evalúa la función objetivo en cada punto y el LM corre desde los 3 mejores; se
  queda el mejor resultado. Con el agua, partir solo del mejor punto inicial
  terminaba en m = 1 con 3 % de error en P^sat; con tres corridas llega a 0,12 %.
- **Densidad sin presión**: se evalúa a la P^sat del modelo (líquido saturado).
- **Interfaz**: el ajuste avanza un paso por cuadro (`setTimeout`) y muestra la
  corrida, la iteración y Σr².
- **Pruebas**: recuperación exacta de parámetros con datos generados por el
  propio modelo (n-hexano, acetona con μ fijo) y ajuste asociante del agua con
  datos de tablas de vapor (%AAD P^sat < 0,5 %, ρ < 1 %).
