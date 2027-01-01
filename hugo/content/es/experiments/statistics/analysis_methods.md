---
aliases:
- /es/experiments/analysis_methods
- /es/experiments/analysis_methods/
description: Elija cómo Datadog calcula las estimaciones de incremento y los intervalos
  de confianza para los resultados de los experimentos.
further_reading:
- link: /experiments/plan_and_launch_experiments
  tag: Documentación
  text: Planifique y lance experimentos
- link: /experiments/reading_results
  tag: Documentación
  text: Lectura de los resultados del experimento
- link: /experiments/statistics/minimum_detectable_effect
  tag: Documentación
  text: Efectos mínimos detectables
- link: /experiments/statistics/cuped
  tag: Documentación
  text: 'CUPED: Técnica de reducción de varianza'
- link: /experiments/statistics/multiple_testing_correction
  tag: Documentación
  text: Corrección de pruebas múltiples
- link: https://www.datadoghq.com/blog/two-ways-to-measure-cumulative-impact/
  tag: Blog
  text: Dos formas de medir el impacto acumulativo de los experimentos
title: Métodos de análisis
---
## Descripción general {#overview}

Datadog Experiments ofrece varios métodos para estimar el incremento del experimento y calcular el intervalo en torno a esa estimación. El mejor método depende de cuánta flexibilidad necesite mientras el experimento está en ejecución, qué tamaño de muestra espera y cómo su equipo desea tomar decisiones de lanzamiento.

| Método | Descripción | Fortalezas | Desventajas |
| --- | --- | --- | --- |
| [**Frecuentista de muestra fija**](#fixed-sample-frequentist-analysis) | Elija un tamaño de muestra o una duración antes de lanzar el experimento, espere hasta ese momento y luego tome una decisión. | Proporciona la mayor potencia para un tamaño de muestra fijo. | Requiere un plan previo y puede perder sus garantías estadísticas si detiene el experimento antes de tiempo o lo prolonga en función de los resultados observados. |
| [**Frecuentista secuencial**](#sequential-frequentist-analysis) | Monitoree los resultados mientras se ejecuta el experimento y tome una decisión cuando esté listo. | Permite tomar decisiones con flexibilidad mientras controla la tasa de falsos positivos. | Tiene menos potencia que el análisis de muestra fija, por lo que puede requerir más muestras para detectar el mismo efecto. |
| [**Híbrido secuencial**](#sequential-hybrid-analysis) | Monitoree los resultados con una prueba secuencial mientras se ejecuta el experimento y luego cambie a una prueba de muestra fija cuando el experimento alcance la duración prevista. | Permite detener el experimento antes de tiempo y ofrece mayor potencia que el análisis secuencial al final. | Requiere definir una duración prevista antes del lanzamiento y produce intervalos más amplios que cualquiera de los dos métodos por separado. |
| [**Bayesiano**](#bayesian-analysis) | Combine los datos del experimento con una creencia previa sobre los incrementos plausibles y luego tome decisiones a partir de la distribución posterior. | Permite tomar decisiones matizadas, especialmente cuando los tamaños de muestra son pequeños. | Requiere confiar en la creencia previa y llegar a un acuerdo sobre cómo interpretar las probabilidades. |

El análisis frecuentista secuencial es el predeterminado porque le permite monitorear los resultados y tomar decisiones de implementación o reversión sin inflar la tasa de falsos positivos. El análisis de muestra fija puede ser más potente cuando todo sale según lo planeado, pero requiere un proceso de decisión más estricto. El análisis híbrido secuencial combina el análisis secuencial y el de muestra fija, a costa de planificar la duración del experimento por adelantado. El análisis bayesiano facilita flujos de trabajo más especializados para la toma de decisiones.

Configure el método de análisis en el [plan de análisis estadístico][1] del experimento.

## Análisis frecuentista de muestra fija {#fixed-sample-frequentist-analysis}

El análisis frecuentista de muestra fija es la forma más directa de analizar los resultados de un experimento. Antes de lanzar el experimento, elija cuándo evaluará los resultados. Este punto de decisión puede ser una duración fija o un tamaño de muestra objetivo. Cuando el experimento llegue a ese punto, compare cada variante de tratamiento con el control y decida si implementar, revertir o continuar con un nuevo experimento.

Utilice el análisis de muestra fija cuando el tamaño de la muestra sea limitado y su equipo pueda comprometerse con los criterios de decisión antes de que comience el experimento.

El desafío principal es elegir el punto de decisión. Si evalúa demasiado pronto, es posible que el experimento no tenga suficiente potencia para detectar un efecto real. Si evalúa demasiado tarde, es posible que exponga a los usuarios a una experiencia inferior durante más tiempo del necesario. El punto de decisión debe estar fundamentado en un análisis de potencia, el cual ayuda a los equipos de experimentación a elegir una duración que le dé al experimento suficiente potencia para detectar un [efecto mínimo detectable][2] determinado, mientras se cumplen las restricciones de producto, negocio u operativas.

<div class="alert alert-warning">Para el análisis de muestra fija, evite cambiar la duración o el tamaño de la muestra basándose en resultados provisionales. Detener el experimento antes de tiempo porque los resultados parecen inusualmente buenos o malos, o extenderlo porque los resultados están cerca de ser significativos puede sesgar la estimación del incremento y aumentar la tasa de falsos positivos.</div>

## Análisis frecuentista secuencial {#sequential-frequentist-analysis}

El análisis frecuentista secuencial le permite monitorear los resultados del experimento de forma continua y tomar una decisión sin preseleccionar un tamaño de muestra final. Esto es útil cuando necesita reaccionar ante resultados positivos o negativos contundentes, o cuando las suposiciones detrás de un plan de muestra fija pueden cambiar mientras el experimento está en curso.

El análisis secuencial controla la tasa de falsos positivos mientras permite verificaciones repetidas de los resultados. La contrapartida es la potencia: para el mismo número de sujetos, es menos probable que el análisis secuencial detecte un efecto real que el análisis de muestra fija. Para alcanzar la misma potencia, es posible que el experimento deba ejecutarse durante más tiempo.

Utilice el análisis secuencial cuando la flexibilidad sea más importante que maximizar la potencia para un tamaño de muestra predeterminado. Es una buena opción predeterminada para muchos experimentos porque le permite:

- Monitorear los resultados mientras el experimento está activo.
- Detener el experimento antes de tiempo ante mejoras o deterioros considerables.
- Continuar recopilando datos sin invalidar el análisis.
- Evitar reiniciar el experimento cuando las suposiciones originales sobre el tamaño de la muestra eran incorrectas.

## Análisis híbrido secuencial {#sequential-hybrid-analysis}

El análisis híbrido secuencial combina el análisis secuencial y el de muestra fija. Mientras el experimento está en curso, Datadog utiliza una prueba secuencial para que pueda monitorear los resultados de forma continua. Cuando el experimento alcanza su duración objetivo, Datadog cambia a una prueba de muestra fija, la cual proporciona intervalos más estrechos que la prueba secuencial para la decisión final. Antes de iniciar el experimento, establezca una duración objetivo en el [plan de análisis estadístico][1] del experimento.

Para controlar la tasa de falsos positivos, el análisis híbrido secuencial divide el nivel de significancia (α) equitativamente entre las dos pruebas. Cada prueba se ejecuta a α/2, por lo que los intervalos son aproximadamente entre un 10% y un 15% más amplios que con el análisis secuencial o de muestra fija por sí solos.

Debe establecer una duración objetivo antes de iniciar el experimento.

Utilice el análisis híbrido secuencial cuando desee la flexibilidad para reaccionar ante resultados contundentes durante el experimento y mayor potencia que el análisis secuencial al final.

### Detener antes de tiempo solo por degradaciones {#stop-early-for-degradations-only}

Una forma de utilizar el análisis híbrido secuencial es detener el experimento antes de tiempo solo cuando una variante degrada las métricas y esperar hasta la duración objetivo para declarar una variante ganadora. Este enfoque trata el análisis como dos pruebas unilaterales, una para cada dirección de cambio (degradación y mejora):

- **Degradaciones**: Una prueba secuencial se ejecuta continuamente en el extremo de degradación. Si una variante perjudica significativamente las métricas, puede revertirla sin esperar al final del experimento. Las degradaciones derivadas de experiencias de usuario deficientes a menudo tienen tamaños de efecto grandes, los cuales compensan la menor potencia de la prueba secuencial. Las estimaciones precisas de incremento también tienden a importar menos para las variantes que usted revierte.
- **Mejoras**: Una prueba de muestra fija se ejecuta en el extremo de mejora cuando el experimento alcanza su duración objetivo. La detección de mejoras se beneficia de la potencia adicional y de las estimaciones de incremento más fiables de la prueba de muestra fija.

Cada prueba se ejecuta a α/2, y cada prueba divide ese nivel equitativamente entre ambos extremos, por lo que cada prueba unilateral se ejecuta a α/4. Por ejemplo, un nivel de confianza del 95% (α = 0.05) otorga a cada prueba unilateral un nivel de significancia de 0.0125.

<div class="alert alert-info">Si utiliza el análisis híbrido secuencial como dos pruebas unilaterales, considere establecer el nivel de confianza en el 90% (α = 0.1). Esta configuración otorga a cada extremo un nivel de significancia de 0.025, lo que coincide con el nivel de significancia por extremo de una prueba bilateral convencional con un nivel de confianza del 95%.</div>

## Análisis bayesiano {#bayesian-analysis}

El análisis bayesiano utiliza datos de experimentos para actualizar una creencia previa sobre valores de incremento plausibles. El resultado es una distribución posterior que describe qué valores de incremento son más compatibles con la creencia previa y los datos observados.

Los métodos frecuentistas preguntan qué tan probables serían los datos observados si el tratamiento y el control no tuvieran una diferencia real. Los métodos bayesianos, en cambio, toman los datos observados y la creencia previa como dados, y luego estiman la probabilidad de diferentes valores de incremento. Esto puede facilitar la discusión de los resultados con las partes interesadas, ya que afirmaciones como "es probable que el tratamiento sea mejor que el control" se corresponden más directamente con el resultado del análisis.

Utilice el análisis bayesiano cuando:

- Necesite tomar una decisión con datos limitados.
- La decisión dependa de la probabilidad de que un incremento supere un umbral de negocio, no solo de si el intervalo excluye el cero.
- Las partes interesadas prefieran pensar en términos de probabilidades de éxito en lugar de términos de valores p frecuentistas.

La distribución a priori es lo que más importa cuando los tamaños de muestra son pequeños. Con suficientes datos, la distribución a posteriori está determinada principalmente por el comportamiento observado del experimento, pero las distribuciones a priori fundamentadas empíricamente suelen ser lo suficientemente fuertes como para afectar los resultados incluso con tamaños de muestra grandes. Una distribución a priori mal especificada puede influir en la estimación del incremento y en el intervalo lo suficiente como para cambiar la decisión.

Los resultados bayesianos también incluyen el minimum expected regret y el expected value of sample information (EVSI). Estas estadísticas le ayudan a decidir si detener el experimento o recopilar más datos. Para obtener más información, consulte [Expected Regret and EVSI][6].

### Elección de una distribución a priori {#choosing-a-prior}

Ambas distribuciones a priori contraen las estimaciones ruidosas del incremento hacia la media a priori. Cada distribución a priori aplica
la contracción de una manera diferente:

- **Distribución a priori normal**: Para una distribución a priori fija, el factor de contracción depende del error estándar de la estimación del incremento, no de su magnitud. Las estimaciones con mayor certeza se contraen menos, mientras que las estimaciones con mayor incertidumbre se contraen más. La media y la varianza a posteriori tienen expresiones de forma cerrada, lo que hace que esta distribución a priori sea sencilla de usar.
- **Distribución a priori t de Student**: La contracción depende tanto del error estándar de la estimación del incremento como de su magnitud. Los efectos pequeños se contraen de manera similar al modelo normal, mientras que los efectos grandes se contraen de forma menos agresiva. Este enfoque está motivado por la posibilidad de efectos raros y grandes discutidos en [A/B Testing with Fat Tails][5].

<div class="alert alert-info">Los intervalos bayesianos son técnicamente intervalos de credibilidad, aunque Datadog puede presentarlos junto con intervalos de confianza en la UI de resultados del experimento. A diferencia de los intervalos frecuentistas, los intervalos bayesianos no ofrecen la misma garantía de tasa de falsos positivos.</div>

## Configuraciones relacionadas {#related-settings}

Los métodos de análisis son solo una parte del plan de análisis estadístico. Datadog Experiments también permite modificar las siguientes [configuraciones][1]:

[CUPED][4]
: Utiliza datos previos al experimento de cada sujeto para reducir la varianza de la métrica y mejorar la sensibilidad del experimento. Con CUPED habilitado, los valores de incremento y de métrica mostrados pueden diferir de las estimaciones simples calculadas a partir de los datos sin procesar.

Corrección de pruebas múltiples
: Se ajusta al aumento de la tasa de error por familia que resulta de evaluar múltiples métricas y comparaciones de variantes de tratamiento. Esto produce resultados más conservadores y no está disponible con el análisis bayesiano. Para obtener más información, consulte [Corrección de pruebas múltiples][3].

Nivel de confianza
: Controla la amplitud del intervalo alrededor de la estimación del incremento. Los niveles de confianza más altos producen intervalos más amplios y requieren más datos para alcanzar significancia estadística.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/experiments/plan_and_launch_experiments/#choose-a-statistical-analysis-plan
[2]: /es/experiments/statistics/minimum_detectable_effect
[3]: /es/experiments/statistics/multiple_testing_correction
[4]: /es/experiments/statistics/cuped
[5]: https://doi.org/10.1086/710607
[6]: /es/experiments/statistics/expected_regret_and_evsi