---
description: Vea anomalías y valores anómalos que coincidan con su consulta de búsqueda
  con Watchdog Insights.
further_reading:
- link: /logs/explorer/watchdog_insights/
  tag: Documentación
  text: Watchdog Insights para registros
- link: /real_user_monitoring/investigate_problems/explore_retained_data/watchdog_insights/
  tag: Documentación
  text: Watchdog Insights para RUM
- link: https://www.datadoghq.com/blog/datadog-watchdog-insights-log-management/
  tag: Blog
  text: Solución de problemas aumentada con Watchdog Insights
- link: https://www.datadoghq.com/blog/watchdog-insights-apm/
  tag: Blog
  text: Detecte automáticamente patrones de error y latencia con Watchdog Insights
    para APM
title: Watchdog Insights
---
## Descripción general {#overview}

Investigar un incidente requiere prueba y error. Basándose en su experiencia, los ingenieros familiarizados con un área en particular saben dónde buscar primero posibles problemas. El uso de Watchdog Insights permite a todos los ingenieros, incluidos los menos experimentados, prestar atención a los datos más importantes y acelerar sus investigaciones de incidentes.

En la mayor parte de Datadog, Watchdog devuelve dos tipos de insights:

- **Anomalías**: todas las [alertas de Watchdog][11] precalculadas que coinciden con la consulta de búsqueda activa que Watchdog encontró al escanear los datos de su organización. Acceda a la lista completa en el [explorador de alertas de Watchdog][12].
- **Valores anómalos**: etiquetas que aparecen con demasiada frecuencia en algunos tipos de eventos (por ejemplo, errores) o que aumentan algunas métricas continuas (por ejemplo, latencia).  Los valores anómalos se calculan dinámicamente según los datos que coinciden con la consulta activa y el marco temporal.

{{< img src="logs/explorer/watchdog_insights/insights-for-log-explorer.png" alt="El Log Explorer que muestra el banner de Watchdog Insights con cinco anomalías de registro" style="width:100%;" >}}

## Explorar insights {#explore-insights}

El carrusel de Watchdog Insights se encuentra cerca de la parte superior de las siguientes páginas de producto:

- [Log Explorer][1]
- Infrastructure:
    - [Processes Explorer][3]
    - [Serverless Explorer][4]
    - [Kubernetes Explorer][5]
- APM:
    - [Service Page][6]
    - [Resource Page][7]
    - [Profile Explorer][8]
- [Database Explorer][9]
- [Real User Monitoring (RUM) Explorer][10]
- [Synthetic Monitoring & Testing Explorer][15]
- [Error Tracking issue side panel][13]

Expanda el carrusel para obtener una descripción general. Los insights de mayor prioridad (basados en `Insight type`, `State`, `Status`, `Start time`, `Anomaly type`) aparecen a la izquierda.

{{< img src="watchdog/log_explorer_watchdog_insights.png" alt="El carrusel de Watchdog Insights en el Log Explorer, que muestra tres anomalías: nuevos registros de errores en el servicio web-store, un pico en los registros de errores en el servicio product-recommendation y otro pico en los registros de errores en el servicio product-recommendation" style="width:100%;">}}

Haga clic en {{< ui >}}View all{{< /ui >}} para expandir el panel. Se abre un panel lateral desde la derecha, que contiene una lista vertical de Watchdog Insights. Cada entrada muestra una vista detallada, con más información que la tarjeta de resumen.

Cada valor anómalo incluye interacciones integradas y un panel lateral con información para la resolución de problemas. Las interacciones y el panel lateral de cada Insight varían según el tipo de Watchdog Insight.

### Filtrar por consulta de Insight {#filter-on-insight-query}

Para refinar su vista actual y que coincida con un Watchdog Insight, pase el cursor sobre la esquina superior derecha de una tarjeta de resumen de Insight. Aparecen dos iconos. Haga clic en el icono de triángulo invertido con el tooltip {{< ui >}}Filter on Insight{{< /ui >}}. La página se actualiza para mostrar una lista de entradas correspondientes al insight.
**Nota**: Filtrar por Watchdog Insights cambia automáticamente el contexto que está observando. Como resultado, si selecciona un insight de valor anómalo, ya no será visible, ya que se trata como la línea base.

{{< img src="watchdog/filter_on_insight.png" alt="Filtrar el explorador en el contexto del insight" style="width:70%;">}}

### Compartir un valor anómalo {#share-an-outlier}

Para compartir un valor anómalo determinado, haga clic en él en el panel de insights para abrir el panel lateral de detalles. Haga clic en el botón {{< ui >}}Copy Link{{< /ui >}} en la parte superior del panel de detalles:

{{< img src="watchdog/share-outlier.png" alt="Panel lateral de un valor anómalo que muestra cómo copiar el enlace" style="width:80%;">}}

El enlace al valor anómalo caduca cuando termina el período de retención de los datos subyacentes. Por ejemplo, si los registros utilizados para generar el valor anómalo se conservan durante 15 días, el enlace al valor anómalo caduca junto con los registros después de 15 días.

## Explore los insights de gráficos con Watchdog Explains {#explore-graph-insights-with-watchdog-explains}
{{< img src="dashboards/graph_insights/watchdog_explains/graph_filter_tag.png" alt="Excluya la etiqueta problemática, en este caso researcher-query, para comparar el gráfico original con el aspecto que tendría sin la etiqueta problemática" style="width:90%;" >}}

Datadog recopila varios tipos de datos para proporcionar información sobre el rendimiento de las aplicaciones, incluidas métricas, trazas y registros, que le indican qué, cómo y por qué sucede algo. Watchdog Explains analiza tendencias de alto nivel como la latencia, las tasas de error o la evolución del recuento de solicitudes para detectar señales críticas. Al observar un pico en estos gráficos, Watchdog Explains le ayuda a investigar las preguntas inmediatas:
- ¿Cuál es la fuente del pico?
- ¿Esta anomalía afecta a todos o es un incidente aislado?

Para obtener más información, consulte la documentación de [Watchdog Explains][14].

## Tipos de valores anómalos {#outlier-types}

{{< tabs >}}
{{% tab "Log Management" %}}

### Valores anómalos de error {#error-outliers}

Los valores anómalos de error muestran campos como [etiquetas o atributos facetados][1] que contienen características de errores que coinciden con la consulta actual. Los pares `key:value` estadísticamente sobrerrepresentados entre los errores ofrecen pistas sobre las causas raíz de los problemas.

Ejemplos típicos de valores anómalos de error incluyen `env:staging`, `docker_image:acme:3.1` y `http.useragent_details.browser.family:curl`.

En la vista de tarjeta de banner, puede ver:

  * El nombre del campo
  * La proporción de errores y registros generales a los que contribuye el campo

{{< img src="logs/explorer/watchdog_insights/error_outlier_s_card.png" alt="La tarjeta de valores anómalos de error que muestra una barra roja con el 73.3 % del total de errores y una barra azul con el 8.31 % del total de errores" style="width:50%;" >}}

En la vista de panel lateral completo, puede ver:

  * Las series temporales de registros de error que contienen el campo
  * Etiquetas que a menudo se asocian con los registros de error
  * Una lista completa de [patrones de registro][2]

{{< img src="logs/explorer/watchdog_insights/error_outlier_side_panel.png" alt="Panel lateral de valores anómalos de error" style="width:100%;" >}}

[1]: /es/logs/explorer/facets/
[2]: /es/logs/explorer/analytics/patterns
{{% /tab %}}
{{% tab "APM" %}}

Los valores anómalos de APM están disponibles en las siguientes páginas:
 - [Trace Explorer](/tracing/trace_explorer/?tab=listview)
 - [Service Page](/tracing/services/service_page/)
 - [Resource Page](/tracing/services/resource_page/)

En Trace Explorer, los valores anómalos de APM se integran directamente a través del Análisis de etiquetas, lo que mejora su flujo de trabajo de investigación:

- **Resaltado de acciones relevantes**: El botón "Analyze" en las métricas RED se resalta cuando Watchdog detecta valores anómalos significativos
- **Provisión de sugerencias de búsqueda**: Las etiquetas de valores anómalos aparecen como sugerencias en la barra de búsqueda con indicadores de correlación de error o latencia
- **Priorización de facetas**: Las etiquetas de valores anómalos se destacan en la sección "OUTLIERS" en la parte superior de la barra lateral de facetas


{{< img src="tracing/trace_explorer/visualize/trace_explorer_outliers.mp4" alt="Análisis de anomalías con información integrada" video="true" >}}

### Valores anómalos de error {#error-outliers-1}

Los valores anómalos de error muestran campos como etiquetas que contienen características de errores que coinciden con la consulta actual. Los pares `key:value` estadísticamente sobrerrepresentados entre los errores proporcionan pistas sobre la causa raíz de los problemas.

Ejemplos típicos de valores anómalos de error incluyen `env:staging`, `availability_zone:us-east-1a`, `cluster_name:chinook` y `version:v123456`.

En la vista de tarjeta de banner, puede ver:

  * Nombre del campo
  * La proporción de errores y trazas generales a la que contribuye el campo

{{< img src="tracing/trace_explorer/watchdog_insights/error_outlier_s_card.png" alt="La tarjeta de valor anómalo de error que muestra una barra roja con el 24.2 % del total de errores y una barra azul con el 12.1 % del total de errores" style="width:30%;" >}}

En la vista de panel lateral completo, puede ver:

  * Las series temporales de trazas de error que contienen el campo
  * Etiquetas que a menudo están asociadas con las trazas de error
  * Una lista completa de problemas relacionados de Error Tracking y tramos con errores

{{< img src="tracing/trace_explorer/watchdog_insights/error_outlier_side_panel.png" alt="Panel lateral del valor anómalo de error" style="width:100%;" >}}

### Valores anómalos de latencia {#latency-outliers}

Los valores anómalos de latencia muestran campos como etiquetas que están asociados con cuellos de botella de rendimiento que coinciden con la consulta de búsqueda actual. Los pares `key:value` con un rendimiento peor que la línea base pueden proporcionar pistas sobre los cuellos de botella de rendimiento en un subconjunto de tramos de APM.

Los valores anómalos de latencia se calculan para la duración del tramo.

En la vista de tarjeta de banner, puede ver:

* Nombre del campo
* La distribución de latencia para los tramos que contienen la etiqueta y la línea base para el resto de los datos
* El valor de latencia de un percentil de interés para la etiqueta del valor anómalo y la diferencia con la línea base para el resto de los datos

{{< img src="tracing/trace_explorer/watchdog_insights/latency_outliers_s_card.png" alt="Tarjeta de banner de valor anómalo de latencia" style="width:30%;" >}}

En el panel lateral completo, puede ver un gráfico de distribución de latencia para la etiqueta y la línea base. El eje X tiene incrementos de `p50`, `p75`, `p99` y `max`, junto con una lista de eventos de APM que contienen el campo.

{{< img src="tracing/trace_explorer/watchdog_insights/latency_outlier_side_panel.png" alt="Vista del panel lateral completo del valor anómalo de latencia" style="width:100%;" >}}

{{% /tab %}}
{{% tab "Profiling" %}}

### Valor anómalo de contención de bloqueo {#lock-contention-outlier}

En la vista de tarjeta de banner, puede ver:

  * El nombre del servicio afectado
  * La cantidad de hilos afectados
  * El ahorro potencial de CPU (y el ahorro de costos estimado)

{{< img src="watchdog/small_card_profiling_lock_pressure.png" alt="Información de profiling sobre la contención de bloqueo" style="width:50%;">}}

En el panel lateral completo, puede ver instrucciones sobre cómo resolver la contención de bloqueo:

{{< img src="watchdog/side_panel_profiling_lock_pressure.png" alt="Panel lateral con toda la información sobre cómo abordar el valor anómalo de contención de bloqueo" style="width:100%;">}}

### Valor anómalo de recolección de basura {#garbage-collection-outlier}

En la vista de tarjeta de banner, puede ver:

  * El nombre del servicio afectado
  * La cantidad de tiempo de CPU utilizado para realizar la recolección de basura

{{< img src="watchdog/small_card_profiling_garbage_collection.png" alt="Información de profiling sobre la recolección de basura" style="width:30%;">}}

En el panel lateral completo, puede ver instrucciones sobre cómo configurar mejor la recolección de basura para liberar algo de tiempo de CPU:

{{< img src="watchdog/side_panel_profiling_garbage_collection.png" alt="Panel lateral con toda la información sobre cómo abordar el valor anómalo de recolección de basura" style="width:100%;">}}

### Valor anómalo de compilación de expresiones regulares {#regex-compilation-outlier}

En la vista de tarjeta de banner, puede ver:

  * El nombre del servicio afectado
  * La cantidad de tiempo de CPU dedicado a compilar expresiones regulares

{{< img src="watchdog/small_card_profiling_regex_compilation.png" alt="Información de profiling sobre la compilación de expresiones regulares" style="width:30%;">}}

En el panel lateral completo, puede ver instrucciones sobre cómo mejorar el tiempo de compilación de expresiones regulares, así como ejemplos de funciones dentro de su código que podrían mejorarse:

{{< img src="watchdog/side_panel_profiling_regex_compilation.png" alt="Panel lateral con toda la información sobre cómo abordar el valor anómalo de compilación de expresiones regulares" style="width:100%;">}}

{{% /tab %}}
{{% tab "Bases de datos" %}}

Para Database Monitoring, Watchdog muestra información sobre las siguientes métricas:

- `CPU`
- `Commits `
- `IO`
- `Background`
- `Concurrency`
- `Idle`

Encuentre las bases de datos afectadas por uno o varios valores anómalos mediante el carrusel Insight.

{{< img src="watchdog/side_panel_dbm_insights.png" alt="Carrusel para filtrar las bases de datos con información" style="width:100%;">}}

Luego se coloca una superposición en las bases de datos, con indicadores de color rosa que resaltan los diferentes Insights y brindan más detalles sobre lo que sucedió.

{{< img src="watchdog/overlay_database_insight.png" alt="Superposición de información de Watchdog en la base de datos para resaltar lo que está sucediendo" style="width:100%;">}}

{{% /tab %}}
{{% tab "RUM" %}}

### Valor anómalo de error {#error-outlier}

Los valores anómalos de error muestran campos como [etiquetas o atributos facetados][3] que contienen características de errores que coinciden con la consulta de búsqueda actual. Los pares `key:value` estadísticamente sobrerrepresentados entre los errores pueden proporcionar pistas sobre las causas raíz de los problemas. Ejemplos típicos de valores anómalos de error incluyen `env:staging`, `version:1234` y `browser.name:Chrome`.

En la vista de tarjeta de banner, puede ver:

* El nombre del campo
* La proporción del total de errores y eventos RUM generales a los que contribuye el campo
* Etiquetas relacionadas

En el panel lateral completo, puede ver un gráfico de series temporales sobre el número total de errores RUM con el campo, junto con gráficos circulares de impacto y una lista de eventos RUM que contienen el campo.

{{< img src="real_user_monitoring/explorer/watchdog_insights/error_outlier_side_panel-1.png" alt="Panel lateral completo de valor anómalo de error" style="width:100%;" >}}

### Valor anómalo de latencia {#latency-outlier}

Los valores anómalos de latencia muestran campos como [etiquetas o atributos facetados][1] que están asociados con cuellos de botella de rendimiento que coinciden con la consulta de búsqueda actual. Los pares `key:value` con un rendimiento peor que la línea base pueden proporcionar pistas sobre los cuellos de botella de rendimiento entre un subconjunto de usuarios reales.

Los valores anómalos de latencia se calculan para [Core Web Vitals][2] como First Contentful Paint, First Input Delay, Cumulative Layout Shift y [Loading Time][3]. Para obtener más información, consulte [Monitoring Page Performance][2].

En la vista de tarjeta de banner, puede ver:

* Nombre del campo
* El valor de la métrica de rendimiento que contiene el campo y la línea base para el resto de los datos

En el panel lateral completo, puede ver un gráfico de series temporales sobre la métrica de rendimiento. El eje X tiene incrementos de `p50`, `p75`, `p99` y `max`, junto con una lista de eventos RUM que contienen el campo.

{{< img src="real_user_monitoring/explorer/watchdog_insights/latency_outlier_side_panel-1.png" alt="Vista del panel lateral completo del valor anómalo de latencia" style="width:100%;" >}}

[1]: /es/real_user_monitoring/investigate_problems/explore_retained_data/search/#facets
[2]: /es/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=browser#event-timings-and-core-web-vitals
[3]: /es/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=browser#view-loading-time
{{% /tab %}}
{{% tab "Synthetic Monitoring" %}}

### Valores anómalos de error {#error-outliers-2}

Los valores anómalos de error en Synthetic Monitoring muestran comportamientos inesperados y desviaciones de rendimiento. Estas anomalías proporcionan información sobre los problemas de confiabilidad en sus [Synthetic Browser Tests][101]. Identificar estos valores anómalos de error le ayuda a solucionar errores en ejecuciones de prueba fallidas, lo que facilita la depuración y reduce el tiempo medio de resolución (MTTR).

Al revisar las ejecuciones de prueba fallidas, puede ver la cantidad de valores anómalos de error en la prueba fallida:

{{< img src="watchdog/synthetics_watchdog_outlier.png" alt="Una descripción general de una ejecución de prueba de navegador fallida con detalles del paso de prueba y el mensaje de error que Watchdog identificó como un valor anómalo de error para un paso de prueba fallido" style="width:100%;" >}}

Para ver el mensaje del valor anómalo de error, haga clic en el valor anómalo. Luego, en el panel lateral del paso de prueba, haga clic en la pestaña {{< ui >}}Errors & Warnings{{< /ui >}}.

{{< img src="watchdog/outlier_step_error_2.png" alt="Un mensaje de error que Watchdog identificó como un valor anómalo de error para un paso de prueba fallido" style="width:100%;" >}}

[101]: /es/synthetics/browser_tests

{{% /tab %}}
{{% tab "Serverless" %}}

Para las infraestructuras Serverless, Watchdog muestra la siguiente información:

- `Cold Start Ratio Up/Down`
- `Error Invocation Ratio Up/Down`
- `Memory Usage Up/Down`
- `OOM Ratio Up/Down`
- `Estimated Cost Up/Down`
- `Init Duration Up/Down`
- `Runtime Duration Up/Down`

Encuentre las funciones Serverless afectadas por uno o varios valores anómalos mediante el carrusel Insights.

{{< img src="watchdog/side_panel_serverless_facet_insights.png" alt="Faceta para filtrar las funciones Serverless con información" style="width:30%;">}}

Luego se muestra una superposición sobre la función, con indicadores rosas que resaltan los diferentes hallazgos y brindan más información sobre lo que sucedió.

{{< img src="watchdog/overlay_serverless_insight.png" alt="Superposición de información de Watchdog en la función para resaltar lo que está sucediendo" style="width:100%;">}}

[1]: /es/serverless/guide/serverless_warnings/#errors
{{% /tab %}}
{{% tab "Procesos" %}}

Para Process Explorer, el carrusel de Watchdog Insight refleja [todas las anomalías de proceso][1] para el contexto actual de Process Explorer.

[1]: https://app.datadoghq.com/process
{{% /tab %}}
{{% tab "Kubernetes" %}}

Para Kubernetes Explorer, el carrusel de Watchdog Insight refleja [todas las anomalías de Kubernetes][1] para el contexto actual de Kubernetes Explorer.

[1]: https://app.datadoghq.com/orchestration/overview/pod
{{% /tab %}}
{{< /tabs >}}


## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/logs
[2]: https://app.datadoghq.com/apm/traces
[3]: https://app.datadoghq.com/process
[4]: https://app.datadoghq.com/functions
[5]: https://app.datadoghq.com/orchestration/overview/pod
[6]: /es/tracing/services/service_page/
[7]: /es/tracing/services/resource_page/
[8]: https://app.datadoghq.com/profiling/explorer
[9]: https://app.datadoghq.com/databases/list
[10]: https://app.datadoghq.com/rum/sessions?query=%40type%3Aview
[11]: /es/watchdog/#overview
[12]: https://app.datadoghq.com/watchdog
[13]: https://app.datadoghq.com/rum/error-tracking
[14]: /es/dashboards/graph_insights/watchdog_explains
[15]: https://app.datadoghq.com/synthetics/explorer