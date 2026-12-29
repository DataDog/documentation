---
aliases:
- /es/real_user_monitoring/explorer/watchdog_insights/
description: Aprenda a investigar problemas en sus aplicaciones de RUM con Watchdog
  Insights.
further_reading:
- link: https://www.datadoghq.com/blog/core-web-vitals-monitoring-datadog-rum-synthetics/#what-are-the-core-web-vitals
  tag: Blog
  text: Monitoree Core Web Vitals con RUM
- link: https://www.datadoghq.com/blog/datadog-mobile-rum/
  tag: Blog
  text: Mejore la experiencia del usuario móvil con Datadog Mobile RUM
- link: /watchdog/insights
  tag: Documentación
  text: Obtenga más información sobre Watchdog Insights
- link: /real_user_monitoring/investigate_problems/explore_retained_data/search/
  tag: Documentación
  text: Aprenda a realizar búsquedas en el RUM Explorer
title: Watchdog Insights para RUM
---
## Descripción general {#overview}

Datadog Real User Monitoring (RUM) ofrece Watchdog Insights para ayudarle a navegar hasta la causa raíz de los problemas con información contextual en el RUM Explorer. Watchdog Insights complementa su experiencia e instinto al recomendar valores anómalos y posibles cuellos de botella de rendimiento que afectan a un subconjunto de usuarios. 

Para obtener más información, consulte [Watchdog Insights][1].

## Explore la información recopilada {#explore-collected-insights}

El banner rosa de Watchdog Insights aparece en el [RUM Explorer][2] y muestra información sobre la consulta de búsqueda durante un período de tiempo. Este ejemplo muestra cómo Watchdog Insights detecta problemas que causaron una cierta cantidad de errores en una instancia implementada de la aplicación `view.url_host:www.shopist.io` durante un período determinado (por ejemplo, el último día).

{{< img src="real_user_monitoring/explorer/watchdog_insights/overview.png" alt="Tarjetas del banner de Watchdog Insights en el RUM Explorer" style="width:100%;" >}}

Haga clic en un [error](#error-outliers) o [valor anómalo de latencia](#latency-outliers) para interactuar con las visualizaciones integradas en el panel lateral y encontrar vistas de la lista de eventos afectados. Haga clic en {{< ui >}}View all{{< /ui >}} para ver todos los valores anómalos de error pendientes en un panel lateral. 

{{< img src="real_user_monitoring/explorer/watchdog_insights/error_outlier_m_card-3.png" alt="Tarjeta del banner de valor anómalo de error y vista de tarjeta del panel lateral en el RUM Explorer" style="width:100%;" >}}

Pase el cursor sobre una tarjeta en el banner y haga clic en {{< ui >}}Filter on Insight{{< /ui >}} para agregar a su consulta de búsqueda el comportamiento anómalo identificado en la información. Por ejemplo, puede enfocarse en una ruta de vista particular o en un continente específico como `North America`. 

Haga clic en {{< ui >}}View in Analytics{{< /ui >}} para establecer automáticamente las fórmulas {{< ui >}}Group into fields{{< /ui >}} y seleccionar el tipo {{< ui >}}Visualize as{{< /ui >}} debajo de la consulta de búsqueda para reflejar el comportamiento del valor anómalo de la tarjeta. Por ejemplo, puede crear un gráfico de series temporales sobre una tasa de error inusualmente alta en una prueba Synthetic utilizando `synthetics.test_id` en una fórmula de búsqueda y exportarlo a un monitor o panel.

## Valores anómalos de error {#error-outliers}

Los valores anómalos de error muestran campos como [etiquetas o atributos facetados][3] que contienen características de errores que coinciden con la consulta de búsqueda actual. Los pares `key:value` estadísticamente sobrerrepresentados entre los errores pueden proporcionar pistas sobre la causa raíz de los problemas. Entre los ejemplos típicos de valores anómalos de error se incluyen `env:staging`, `version:1234` y `browser.name:Chrome`.

En la vista {{< ui >}}banner card{{< /ui >}}, puede ver:

* Nombre del campo
* La proporción del total de errores y del total de eventos RUM que corresponde al campo
* Etiquetas relacionadas

En el {{< ui >}}full side panel{{< /ui >}}, puede ver un gráfico de series temporales sobre el número total de errores RUM con el campo, junto con gráficos circulares de impacto y una lista de eventos RUM que contienen el campo.

{{< img src="real_user_monitoring/explorer/watchdog_insights/error_outlier_side_panel-1.png" alt="Panel lateral completo de valores anómalos de error" style="width:100%;" >}}

## Valores anómalos de latencia {#latency-outliers}

Los valores anómalos de latencia muestran campos como [etiquetas o atributos facetados][3] que están asociados con cuellos de botella de rendimiento que coinciden con la consulta de búsqueda actual. Los pares `key:value` con un rendimiento peor que la línea base pueden proporcionar pistas sobre los cuellos de botella de rendimiento entre un subconjunto de usuarios reales.

Los valores anómalos de latencia se calculan para [Core Web Vitals][4] como First Contentful Paint, First Input Delay, Cumulative Layout Shift y [Loading Time][5]. Para obtener más información, consulte [Monitoring Page Performance][4].

En la vista {{< ui >}}banner card{{< /ui >}}, puede ver:

* Nombre del campo
* El valor de telemetría de rendimiento que contiene el campo y la línea base para el resto de los datos

En el {{< ui >}}full side panel{{< /ui >}}, puede ver un gráfico de series temporales sobre la telemetría de rendimiento con un eje X de incrementos de `p50`, `p75`, `p99` y `max`, junto con una lista de eventos RUM que contienen el campo. 

{{< img src="real_user_monitoring/explorer/watchdog_insights/latency_outlier_side_panel-1.png" alt="Vista del panel lateral completo de valores anómalos de latencia" style="width:100%;" >}}

Puede comenzar su investigación sobre la causa raíz de un problema de rendimiento en este gráfico de series temporales.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/watchdog/insights/
[2]: /es/real_user_monitoring/investigate_problems/explore_retained_data
[3]: /es/real_user_monitoring/investigate_problems/explore_retained_data/search/#facets
[4]: /es/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=browser#event-timings-and-core-web-vitals
[5]: /es/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=browser#view-loading-time