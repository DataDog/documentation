---
aliases:
- /es/graphing/functions/arithmetic/
description: Realice operaciones matemáticas que incluyen valores absolutos, redondeo,
  logaritmos, exponentes y sumas acumulativas en las métricas.
title: Aritmética
---
## Funciones de consulta aritmética {#arithmetic-query-functions}

Seleccione **Modify > Arithmetic** en el editor de gráficos para aplicar estas funciones a una consulta.

### Absoluto {#absolute}

| Función | Descripción                             | Ejemplo                 |
| :----    | :-------                                | :---------              |
| `abs()`  | Grafique el valor absoluto de la métrica. | `abs(<METRIC_NAME>{*})` |

Transforma esta serie temporal sinusoidal `sin{*}`:

{{< img src="dashboards/functions/arithmetic/sinus.png" alt="Función seno" style="width:80%;">}}

en esta otra `abs(sin{*})`:

{{< img src="dashboards/functions/arithmetic/sinus_abs.png" alt="Función seno con abs" style="width:80%;">}}

### Logaritmo {#logarithm}

#### Logaritmo en base 2 {#log-base-2}

| Función | Descripción                               | Ejemplo                  |
| :----    | :-------                                  | :---------               |
| `log2()` | Grafique el logaritmo en base 2 de la métrica. | `log2(<METRIC_NAME>{*})` |

Ejemplo:

Si una métrica, `x{*}`, se incrementa en 1 por cada punto de datos, entonces `log2(x{*})` tiene la siguiente forma:

{{< img src="dashboards/functions/arithmetic/log2.png" alt=" función log2" style="width:80%;">}}

#### Logaritmo en base 10 {#log-base-10}

| Función  | Descripción                                | Ejemplo                   |
| :----     | :-------                                   | :---------                |
| `log10()` | Grafique el logaritmo en base 10 de la métrica. | `log10(<METRIC_NAME>{*})` |

Ejemplo:

Si una métrica, `x{*}`, se incrementa en 1 por cada punto de datos, entonces `log10(x{*})` tiene la siguiente forma:

{{< img src="dashboards/functions/arithmetic/log10.png" alt="función log10" style="width:80%;">}}

### Suma acumulada {#cumulative-sum}

| Función   | Descripción                                                          | Ejemplo                    |
| :----      | :-------                                                             | :---------                 |
| `cumsum()` | Grafique la suma acumulada de la métrica durante la ventana de tiempo visible. | `cumsum(<METRIC_NAME>{*})` |

Ejemplo:

Si una métrica, `const_1{*}`, es una constante con el valor de `1`, entonces `cumsum(const_1{*})` tiene la siguiente forma:

{{< img src="dashboards/functions/arithmetic/cumsum.png" alt="función cum sum con abs" style="width:80%;">}}

#### Suma acumulada en monitores {#cumulative-sum-in-monitors}

Se debe evitar la suma acumulada en las consultas de monitores porque es una función visual. Cuando se utiliza en un panel o notebook, los puntos reflejarán valores basados en el período seleccionado. Esto no funciona igual en un monitor, ya que el monitor no tiene un período de tiempo definido que utilizar.

En su lugar, configure [Cumulative Time Windows][1] en el período de evaluación de su monitor.

### Exponente {#exponent}

| Función | Descripción | Ejemplo |
| :----    | :-------    | :------ |
| `pow()`  | Eleve cada punto de una métrica o constante a la potencia de otra métrica o constante. | `pow(<METRIC_NAME>{*}, CONSTANT)`, `pow(<METRIC_NAME>{*}, <METRIC_NAME>{*})`, `pow(CONSTANT, <METRIC_NAME>{*})`, `pow(CONSTANT, CONSTANT)` |

Utilice `pow()` cuando necesite exponenciación en una fórmula. Por ejemplo, puede elevar al cuadrado una métrica con `pow(<METRIC_NAME>{*}, 2)` o utilizar una métrica como exponente con `pow(2, <METRIC_NAME>{*})`.

### Integral {#integral}

| Función     | Descripción                       | Ejemplo                             |
| :----        | :-------                          | :---------                          |
| `integral()` | Grafique la integral de la métrica. | `integral(<METRIC_NAME>{*})` |

**Nota**: `integral()` de Datadog es la suma acumulada de `[time delta] x [value delta]` sobre todos los pares consecutivos de puntos en la ventana de tiempo visible para una métrica determinada.

{{< img src="dashboards/functions/arithmetic/integral.png" alt="función integral con abs" style="width:80%;">}}

## Redondeo {#rounding}

Seleccione **Modify > Rounding** en el editor de gráficos para aplicar estas funciones a una consulta.

| Función | Descripción | Ejemplo |
| :----    | :-------    | :------ |
| `ceil()` | Redondee cada punto de la métrica hacia arriba al entero más cercano. | `ceil(<METRIC_NAME>{*})` |
| `floor()` | Redondee cada punto de la métrica hacia abajo al entero más cercano. | `floor(<METRIC_NAME>{*})` |
| `round()` | Redondee cada punto de la métrica al valor más cercano. También puede elegir la precisión. | `round(<METRIC_NAME>{*})`, `round(<METRIC_NAME>{*}, <DECIMAL_PLACES>)` |

Utilice el segundo argumento opcional con `round()` para establecer el número de decimales que desea conservar.

## Funciones de fórmula {#formula-functions}

Ingrese estas funciones directamente en el campo de fórmula del editor de gráficos.

### Mínimo y máximo {#minimum-and-maximum}

| Función | Descripción | Ejemplo |
| :---- | :------- | :--------- |
| `minimum()` | Devuelva el valor mínimo en cada punto de dos o más entradas. | `minimum(a, b, c)` |
| `maximum()` | Devuelva el valor máximo en cada punto entre dos o más entradas. | `maximum(a, b, c, d, 100)` |

Para cada punto en el intervalo de tiempo, `minimum()` y `maximum()` devuelven el valor mínimo o máximo entre las consultas y constantes enumeradas.

Use `minimum()` y `maximum()` con dos o más entradas. En estos ejemplos, `a`, `b`, `c` y `d` son etiquetas de consulta asignadas en el editor de gráficos. También puede usar expresiones aritméticas, como `minimum(a / 2, b, c)`.

**Nota**: De forma predeterminada, una comparación con un valor `NaN` devuelve `NaN`. Para devolver el valor numérico al compararlo con `NaN`, agregue `'fmin'` a `minimum()` o `'fmax'` a `maximum()` como último argumento:

```text
minimum(a, b, c, 'fmin')
maximum(a, b, c, d, 100, 'fmax')
```

Un punto donde todas las entradas son `NaN` permanece `NaN`.

### Promedio {#mean}

| Función | Descripción | Ejemplo |
| :---- | :------- | :--------- |
| `mean()` | Calcule el promedio en cada punto entre una o más entradas. | `mean(a, b, c, d, 100)` |

Para cada punto en el intervalo de tiempo, `mean()` devuelve el promedio entre las consultas y constantes enumeradas. `mean(a, b)` es equivalente a `(a + b) / 2`. Use `mean()` con una o más entradas, como `mean(a)`, `mean(a, b, c, d, 100)` o `mean(a, 10)`.

Por ejemplo, `mean(a, b, c, d, 100)` es equivalente a `((((a + b) + c) + d) + 100) / 5`.

## Otras funciones {#other-functions}

{{< whatsnext desc="Consulte las otras funciones disponibles:" >}}
    {{< nextlink href="/dashboards/functions/algorithms" >}}Algorítmica: Implemente la detección de anomalías o valores anómalos en su métrica.{{< /nextlink >}}
    {{< nextlink href="/dashboards/functions/count" >}}Conteo: Cuente los valores distintos de cero o distintos de nulo de su métrica. {{< /nextlink >}}
    {{< nextlink href="/dashboards/functions/exclusion" >}}Exclusión: Excluya ciertos valores de su métrica.{{< /nextlink >}}
    {{< nextlink href="/dashboards/functions/interpolation" >}}Interpolación: Rellene o establezca valores predeterminados para su métrica.{{< /nextlink >}}
    {{< nextlink href="/dashboards/functions/rank" >}}Clasificación: Seleccione solo un subconjunto de métricas. {{< /nextlink >}}
    {{< nextlink href="/dashboards/functions/rate" >}}Tasa: Calcule una derivada personalizada sobre su métrica.{{< /nextlink >}}
    {{< nextlink href="/dashboards/functions/regression" >}}Regresión: Aplique alguna función de aprendizaje automático a su métrica.{{< /nextlink >}}
    {{< nextlink href="/dashboards/functions/rollup" >}}Rollup: Controle la cantidad de puntos sin procesar utilizados en su métrica. {{< /nextlink >}}
    {{< nextlink href="/dashboards/functions/smoothing" >}}Suavizado: Suavice las variaciones de su métrica.{{< /nextlink >}}
    {{< nextlink href="/dashboards/functions/timeshift" >}}Timeshift: Desplace el punto de datos de su métrica a lo largo de la línea de tiempo. {{< /nextlink >}}
{{< /whatsnext >}}

[1]: /es/monitors/configuration/?tab=thresholdalert#cumulative-time-windows