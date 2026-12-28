---
description: Cree gráficos rápidamente desde cualquier lugar en Datadog usando el
  editor de Quick Graphs con atajos de teclado o búsqueda global.
further_reading:
- link: https://www.datadoghq.com/blog/metrics-natural-language-queries/
  tag: Blog
  text: Explore las métricas de Datadog con consultas en lenguaje natural
title: Quick Graphs
---
## Descripción general {#overview}

Puede usar Quick Graphs para graficar sus datos desde cualquier lugar en Datadog. 

Abra el editor de Quick Graphs con cualquiera de las siguientes opciones:

* Presionando `G` en cualquier página.
* El menú de búsqueda global (`Cmd+K` en MacOS, `Ctrl+K` en Windows).
* El submenú de paneles.

{{< img src="dashboards/guide/quick_graph_editor.png" alt="editor de Quick Graphs" style="width:80%;">}}


## Grafique sus datos {#graph-your-data}

### Graficar métricas {#graphing-metrics}

Para consultar métricas, siga el proceso descrito en [Dashboard Querying][1]:
1. [Elija la métrica a graficar][1].
2. [Filtre][2].
3. [Agregue y consolide][3].
4. [Aplique funciones adicionales][4].

### Graficar eventos {#graphing-events}
Esta sección proporciona una breve descripción general de cómo consultar fuentes de datos de la plataforma de eventos como [Logs][5], [APM][6], [RUM][7], [Security][8], [Eventos][9], [CI Pipelines][10], [CI Tests][11] y [Findings][12]. Elija la fuente de datos de eventos usando el menú desplegable que tiene {{< ui >}}Metrics{{< /ui >}} como valor predeterminado. 

Para consultar datos de eventos, siga este proceso:
1. **Filtre:** Reduzca, amplíe o cambie el enfoque del subconjunto de datos que le interesa en este momento. El campo superior le permite ingresar una consulta de búsqueda que combina búsquedas de clave:valor y de texto completo. 

{{< img src="dashboards/guide/quick_graph_event_filter.png" alt="filtrado de eventos" style="width:80%;">}}

2. **Elija la medida o faceta:** La medida le permite elegir la función de agregación, mientras que la faceta muestra el recuento único. 

{{< img src="dashboards/guide/quick_graph_event_measure.png" alt="elección de medida" style="width:80%;">}}

3. **Agregar:** Si está graficando una medida, seleccione la función de agregación para la medida que desea graficar y use una faceta para dividir su gráfico.

{{< img src="dashboards/guide/quick_graph_event_group.png" alt="elección de agregación" style="width:80%;">}}

4. **Consolidación:** Elija el intervalo de tiempo para su gráfico. Cambiar el marco de tiempo global cambia la lista de valores de intervalo de tiempo disponibles.

5. **[Aplique funciones adicionales][4]** (igual que las métricas).

## Seleccione una visualización {#select-a-visualization}

Quick Graphs admite:
* [Series temporales][13]
* [Lista principal][14]
* [Valor de consulta][15]
* [Geomap][16]

## Asigne un título a su gráfico {#give-your-graph-title}

Si no ingresa un título, se generará uno automáticamente según sus selecciones. Sin embargo, se recomienda que cree un título que describa el propósito del gráfico.

## Exportar y compartir {#export-share}

Haga clic en {{< ui >}}Export{{< /ui >}} para guardar su trabajo en un Dashboard o notebook. Siempre puede volver al editor para cambiar el gráfico. Si desea compartir un enlace directamente a su gráfico sin un Dashboard o notebook, haga clic en {{< ui >}}Copy to Clipboard{{< /ui >}}.

[1]: /es/dashboards/querying/#define-the-metric
[2]: /es/dashboards/querying/#filter
[3]: /es/dashboards/querying/#aggregate-and-rollup
[4]: /es/dashboards/querying/#advanced-graphing
[5]: /es/logs/explorer/
[6]: /es/tracing/trace_explorer/
[7]: /es/real_user_monitoring/investigate_problems/explore_retained_data/search/
[8]: /es/security/
[9]: /es/events/
[10]: /es/continuous_integration/pipelines/
[11]: /es/continuous_integration/tests/
[12]: /es/security/cloud_security_management/misconfigurations/findings/
[13]: /es/dashboards/widgets/timeseries/
[14]: /es/dashboards/widgets/top_list/
[15]: /es/dashboards/widgets/query_value/
[16]: /es/dashboards/widgets/geomap/

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}