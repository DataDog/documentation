---
aliases:
- /es/tests/test_health/
description: Mida el impacto de las pruebas inestables y cómo Test Optimization mejora
  el uso de CI.
further_reading:
- link: tests/flaky_test_management
  tag: Documentación
  text: Obtenga información sobre cómo gestionar pruebas inestables
- link: tests/flaky_test_management/auto_test_retries
  tag: Documentación
  text: Obtenga información sobre Auto Test Retries
- link: tests/test_impact_analysis
  tag: Documentación
  text: Obtenga información sobre Test Impact Analysis
- link: tests/flaky_test_management/early_flake_detection
  tag: Documentación
  text: Obtenga información sobre Early Flake Detection
- link: pr_gates
  tag: Documentación
  text: Aprenda sobre PR Gates.
- link: https://learn.datadoghq.com/courses/getting-started-test-optimization
  tag: Centro de aprendizaje
  text: Introducción a Test Optimization
title: Estado de las pruebas
---
## Descripción general {#overview}

El panel de [Test Health][5] proporciona análisis para ayudar a los equipos a gestionar y optimizar sus pruebas en CI. Esto incluye secciones que muestran el impacto actual de la inestabilidad de las pruebas y cómo Test Optimization está mitigando estos problemas. 

El panel también proporciona [recomendaciones de Test Health](#test-health-recommendations) para sugerir funciones y estrategias específicas de Datadog que puede habilitar para reducir los fallos causados por pruebas inestables y recuperar tiempo de CI.

Si tiene [CI Visibility][7] habilitado en sus repositorios, los datos mostrados en el panel de Test Health se correlacionan con sus datos de CI Visibility. Esto proporciona información mejorada sobre la relación entre el rendimiento de las pruebas y la salud general de CI.

{{< img src="tests/test-health-2.png" alt="Panel de Test Health" style="width:100%;" >}}

## Métricas de resumen {#summary-metrics}

Según el marco temporal actual y los filtros aplicados, el panel destaca las siguientes métricas clave:

- [{{< ui >}}Pipelines Failed{{< /ui >}}](#pipelines-failed): Suma total de canalizaciones que fallaron debido a pruebas inestables
- [{{< ui >}}Time Wasted in CI{{< /ui >}}](#time-wasted-in-ci): Tiempo total invertido en CI debido a pruebas inestables
- [{{< ui >}}Pipelines Saved{{< /ui >}}](#pipelines-saved): Número de canalizaciones cuyo fallo se evitó mediante Auto Test Retries
- [{{< ui >}}Time Saved in CI{{< /ui >}}](#time-saved-in-ci): Cuánto tiempo se ha ahorrado mediante Test Impact Analysis y Auto Test Retries

### Canalizaciones fallidas {#pipelines-failed}

Esta tabla proporciona detalles sobre las ejecuciones de canalizaciones, los fallos y su impacto en la experiencia del desarrollador. 

| Métrica | Descripción |
|--------|-------------|
| {{< ui >}}Pipeline Executions with Tests{{< /ui >}}    | Número de ejecuciones de canalizaciones con una o más sesiones de prueba. |
| {{< ui >}}Failures Due to Flaky Tests{{< /ui >}}       | Número de ejecuciones de canalizaciones que fallaron únicamente debido a pruebas inestables. Todas las pruebas que fallaron tienen una o más de las siguientes etiquetas: `@test.is_known_flaky` o `@test.is_new_flaky`. |
| {{< ui >}}Failures Due to Non-Flaky Tests{{< /ui >}}   | Número de ejecuciones de canalizaciones que fallaron debido a pruebas sin ninguna inestabilidad. Ninguna de las pruebas fallidas tiene ninguna de las siguientes etiquetas: `@test.is_known_flaky`, `@test.is_new_flaky` y `@test.is_flaky`. |
| {{< ui >}}Dev Experience - Test Failure Breakdown{{< /ui >}} | Proporción de fallas de pruebas inestables frente a no inestables. Cuando las canalizaciones fallan debido a las pruebas, ¿con qué frecuencia se debe a una prueba inestable? Una mayor proporción de fallas de pruebas inestables erosiona la confianza en los resultados de las pruebas. Los desarrolladores pueden dejar de prestar atención a las pruebas fallidas, asumir que son inestables y reintentar manualmente. |

**Nota**: Si [CI Visibility][7] está habilitado, una prueba fallida solo se cuenta en estas métricas si falló el trabajo en el que se ejecutó la prueba (no toda la canalización).

### Tiempo desperdiciado en CI {#time-wasted-in-ci}

Esta tabla proporciona detalles sobre el tiempo de prueba, el tiempo perdido debido a fallas y el impacto en la experiencia del desarrollador.

| Métrica | Descripción |
|--------|-------------|
| {{< ui >}}Total Testing Time{{< /ui >}}               | Suma de la duración de todas las sesiones de prueba. |
| {{< ui >}}Time Lost Due to Flaky Tests{{< /ui >}}     | Duración total de las sesiones de prueba que fallaron únicamente debido a pruebas inestables. Todas las pruebas que fallaron tienen una o más de las siguientes etiquetas: `@test.is_known_flaky`, `@test.is_new_flaky` o `@test.is_flaky`. |
| {{< ui >}}Time Lost Due to Non-Flaky Tests{{< /ui >}} | Duración total de las sesiones de prueba que fallaron debido a pruebas sin inestabilidad. Ninguna de las pruebas que fallaron tiene ninguna de las siguientes etiquetas: `@test.is_known_flaky`, `@test.is_new_flaky` y `@test.is_flaky`. |
| {{< ui >}}Dev Experience - Time Lost Breakdown{{< /ui >}} | Proporción de tiempo perdido debido a fallas de pruebas inestables frente a fallas de pruebas estables. Cuando pierde tiempo debido a las pruebas, ¿cuánto se debe a pruebas inestables? Una mayor proporción de tiempo perdido por fallas de pruebas inestables genera frustración en los desarrolladores. |

**Nota**: Si [CI Visibility][7] está habilitado, la duración se basa en la duración del trabajo, no en la duración de la sesión de prueba. Además, solo se consideran para las métricas los trabajos con sesiones de prueba.

### Canalizaciones que no fallaron {#pipelines-saved}

Esta tabla muestra cuántas canalizaciones evitaron que fallaran los [Auto Test Retries][1]. 

<div class="alert alert-info">Estas métricas incluyen sesiones de prueba en las que una prueba inestable falló, y luego se reintentó automáticamente y pasó. Las versiones más recientes de las bibliotecas de prueba proporcionan resultados más precisos, ya que incluyen telemetría más exacta sobre los reintentos de prueba.</div>

| Métrica | Descripción |
|--------|-------------|
| {{< ui >}}Pipeline Executions with Tests{{< /ui >}} | Número de ejecuciones de canalización con una o más sesiones de prueba. |
| {{< ui >}}Saved by Auto Test Retries{{< /ui >}}     | Número de canalizaciones de CI con sesiones de prueba aprobadas que contienen pruebas con `@test.is_retry:true` y `@test.is_new:false`. |

**Nota**: Si [CI Visibility][7] está habilitado, una prueba aprobada solo se cuenta en estas métricas si el trabajo donde se ejecutó la prueba pasó (no toda la canalización).

### Tiempo ahorrado en CI {#time-saved-in-ci}

Esta tabla muestra cuánto tiempo de uso de CI han ahorrado [Test Impact Analysis][4] y [Auto Test Retries][1].

| Métrica | Descripción |
|--------|-------------|
| {{< ui >}}Total Testing Time{{< /ui >}}            | Suma de la duración de todas las sesiones de prueba. |
| {{< ui >}}Total Time Saved{{< /ui >}}              | Suma del tiempo ahorrado por Test Impact Analysis y Auto Test Retries. {{< ui >}}% of Testing Time{{< /ui >}} es el porcentaje de tiempo ahorrado con respecto al tiempo total dedicado a las pruebas. El tiempo total ahorrado puede exceder el tiempo total de prueba si evita una gran cantidad de reintentos innecesarios de canalizaciones y trabajos. |
| {{< ui >}}Saved by Test Impact Analysis{{< /ui >}} | Duración total indicada por `@test_session.itr.time_saved`. |
| {{< ui >}}Saved by Auto Test Retries{{< /ui >}}    | Duración total de las sesiones de prueba aprobadas en las que algunas pruebas fallaron inicialmente, pero luego pasaron gracias a Auto Test Retries. Estas pruebas están etiquetadas con `@test.is_retry:true` y `@test.is_new:false`. |

**Nota**: Si [CI Visibility][7] está habilitado, la duración se basa en la duración del trabajo, no en la duración de la sesión de prueba. Además, solo se consideran para las métricas los trabajos aprobados con sesiones de prueba.

## Casos de uso {#use-cases}

### Mejore la experiencia del desarrollador {#enhance-developer-experience}
Utilice {{< ui >}}Dev Experience - Test Failure Breakdown{{< /ui >}} y {{< ui >}}Dev Experience - Time Lost Breakdown{{< /ui >}} para identificar con qué frecuencia las pruebas inestables en particular causan fallas y desperdician tiempo de CI. 

Estas funciones de Test Optimization mejoran la experiencia del desarrollador al reducir las fallas en las pruebas y el tiempo desperdiciado:
- **[Auto Test Retries][1]** reduce la probabilidad de que una prueba inestable cause una falla en la canalización. Esto incluye sus pruebas inestables conocidas y las pruebas inestables que aún no se han identificado. Esto también brinda a los desarrolladores confianza en los resultados de las pruebas cuando una prueba realmente está rota, ya que habrá fallado en todos los reintentos.
- **[Early Flake Detection][2]**, combinado con **[Quality Gates][3]**, evita que las nuevas pruebas que son inestables entren en su rama predeterminada.
- **[Test Impact Analysis][4]** minimiza las pruebas inestables que se ejecutan, al ejecutar solo las pruebas relevantes según la cobertura del código. Omitir pruebas irrelevantes también acorta el ciclo de retroalimentación para los desarrolladores. 

### Maximice la eficiencia de la canalización y reduzca los costos {#maximize-pipeline-efficiency-and-reduce-costs}
Los conjuntos de pruebas extensos ralentizan los ciclos de retroalimentación para los desarrolladores, y ejecutar pruebas irrelevantes genera costos innecesarios. 

Estas funciones de Test Optimization le ayudan a ahorrar tiempo y costos de CI:
- **[Auto Test Retries][1]**: Si una sola prueba inestable falla durante su sesión, se pierde toda la duración del trabajo de CI. Auto Test Retries permite volver a ejecutar las pruebas inestables, lo que aumenta la probabilidad de que se superen.
- **[Test Impact Analysis][4]**: Al ejecutar solo las pruebas relevantes para sus cambios de código, usted reduce la duración total de la sesión de prueba. Esto también evita que las canalizaciones fallen debido a pruebas inestables no relacionadas si usted las omite.

## Recomendaciones de Test Health {#test-health-recommendations}

El panel de Test Health proporciona sugerencias basadas en datos y específicas del repositorio para mejorar la confiabilidad y la eficiencia de sus pruebas. Seleccione un repositorio con un icono de bombilla para ver las funciones recomendadas y use los interruptores para activar las funciones directamente desde el panel.

{{< img src="tests/test-health-recommendations.png" alt="Panel lateral de recomendaciones abierto en el panel de Test Health" style="width:100%;" >}}

Cada recomendación estima cuánto puede reducir las fallas de las pruebas y el tiempo de CI al habilitar una función específica de Test Optimization. Las recomendaciones pueden incluir lo siguiente:

- **[Auto Test Retries][1]**: Vuelva a ejecutar las pruebas que fallen para evitar que la compilación falle debido a pruebas inestables.
- **[Test Impact Analysis][4]**: Seleccione y ejecute automáticamente solo las pruebas relevantes para un commit determinado según el código que se está modificando.

El panel solo recomienda funciones que están disponibles en un repositorio determinado, según los lenguajes de programación y los marcos de prueba [admitidos][6].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/tests/flaky_test_management/auto_test_retries/
[2]: /es/tests/flaky_test_management/early_flake_detection/
[3]: /es/pr_gates/
[4]: /es/tests/test_impact_analysis/
[5]: https://app.datadoghq.com/ci/test/health
[6]: /es/tests/#supported-features
[7]: /es/continuous_integration/