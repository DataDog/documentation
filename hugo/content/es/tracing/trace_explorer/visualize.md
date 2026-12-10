---
aliases:
- /es/tracing/trace_search_and_analytics/request_flow_map
- /es/tracing/trace_explorer/request_flow_map/
description: Vea los tramos en una lista, o agrúpelos en series temporales, listas
  principales y más.
further_reading:
- link: tracing/trace_explorer/
  tag: Documentación
  text: Trace Explorer
- link: https://www.datadoghq.com/blog/apm-request-flow-map-datadog
  tag: Blog
  text: Más información sobre los mapas de flujo de solicitudes
title: Visualizaciones de tramo
---
## Descripción general {#overview}

Las visualizaciones definen cómo se muestran los datos de los tramos consultados. Seleccione las visualizaciones relevantes para mostrar información valiosa, como una **lista** para eventos individuales, o como **series temporales** o **listas principales** para agregados. 

## Visualización de lista {#list-view}

La visualización de lista muestra una lista de tramos que coinciden con el contexto seleccionado, definido por el filtro de [consulta de la barra de búsqueda][1] y un [rango de tiempo][2].

En la tabla, elija qué información de interés desea mostrar como columnas. Administre las columnas mediante:

- interactuando con la fila de encabezado de la tabla para **ordenar**, **reorganizar** o **eliminar** columnas.
- seleccionando una faceta del panel de facetas de la izquierda o del panel lateral de trazas, después de hacer clic en un tramo específico, para **agregar** una columna para un campo. También puede agregar columnas mediante el botón {{< ui >}}Options{{< /ui >}}.

{{< img src="tracing/trace_explorer/visualize/list_view_table_controls.mp4" alt="Configuración de la tabla de visualización" video=true style="width:80%;">}}

La ordenación predeterminada para los tramos en la visualización de lista es por marca de tiempo, con los tramos más recientes en la parte superior. Para mostrar primero los tramos con el valor más bajo o más alto para una medida, o para ordenar sus tramos lexicográficamente por el valor de una etiqueta, especifique esa columna como la columna {{< ui >}}by{{< /ui >}}.


La configuración de las columnas se almacena junto con otros elementos de su contexto de solución de problemas en las vistas guardadas.

Es posible que el `Latency Breakdown` de la traza falte en algunos tramos si la traza está mal formada o incompleta. Por ejemplo, los muestreadores de errores y de casos raros capturan partes de las trazas, sin la garantía de capturar la traza completa. En este caso, los datos se omiten para evitar mostrar información de latencia inconsistente o engañosa que solo tendría sentido cuando la traza esté completa.

Cuando la consulta se filtra por tramos de error, seleccione la opción {{< ui >}}Group into Issues{{< /ui >}} para visualizar una lista de problemas de [Error Tracking][5] en lugar de tramos de error individuales. Haga clic en cualquier problema en la lista de problemas para abrir el panel de problemas y acceder a información adicional sobre este grupo de errores.

{{< img src="tracing/trace_explorer/visualize/trace_explorer_issue_grouping.png" alt="Agrupación de problemas de Error Tracking" style="width:100%;">}}

Desde los detalles del problema, haga clic en `See all errors` para ver los tramos de error individuales agrupados bajo este problema.

**Nota**: Vuelva a la agrupación `Errors` para ver errores individuales, incluidos los errores sin huella digital, es decir, los errores sin un problema asociado.

## series temporales {#timeseries}

Utilice series temporales para visualizar la evolución de una [medida][3] (o un conteo de valores de etiqueta únicos) durante un período de tiempo seleccionado y, opcionalmente, divida los datos por hasta tres etiquetas (agrupación).

**Nota**: El [Live Explorer][4] (15 minutos) permite agrupar por una sola dimensión.

Las vistas agregadas utilizan opciones de consulta adicionales para definir la **dimensión de etiqueta medida**, las dimensiones por las que **agrupar** la consulta y el **período de agregación**. Por ejemplo:

1. Elija ver la medida `Duration`.

   {{< img src="tracing/trace_explorer/visualize/group_by_measured_dimension.png" alt="Dimensión medida" style="width:100%;">}}

2. Seleccione la función de agregación para la medida `Duration`. Seleccionar una medida le permite elegir la función de agregación, mientras que seleccionar un atributo cualitativo muestra el conteo único.

   {{< img src="tracing/trace_explorer/visualize/group_by_aggregation_function.png" alt="Función de agregación" style="width:100%;">}}

3. Agrupe la consulta por una dimensión, por ejemplo, `Resource`.

   {{< img src="tracing/trace_explorer/visualize/group_by_dimension.png" alt="Dimensión de división" style="width:100%;">}}

4. Elija mostrar una cantidad de valores superiores o inferiores según la etiqueta seleccionada.

    {{< img src="tracing/trace_explorer/visualize/group_by_top_bottom.png" alt="X valores superiores o inferiores" style="width:100%;">}}

5. Elija el período de resumen, por ejemplo, `10min`.

    {{< img src="tracing/trace_explorer/visualize/group_by_rollup_period.png" alt="Período de resumen" style="width:100%;">}}

La siguiente vista de series temporales de Trace Explorer muestra la evolución de los diez nombres de recursos principales del servicio `shopist-web-ui` según el percentil 95 de `Duration` durante las últimas cuatro horas:

{{< img src="tracing/trace_explorer/visualize/timeseries_view.png" alt="Vista de series temporales" style="width:100%;">}}

Elija opciones de visualización adicionales para las series temporales: el {{< ui >}}roll-up interval{{< /ui >}}, si desea mostrar los resultados como {{< ui >}}bars{{< /ui >}} (recomendado para conteos y conteos únicos), {{< ui >}}lines{{< /ui >}} (recomendado para agregaciones estadísticas) o {{< ui >}}areas{{< /ui >}}, y el {{< ui >}}colorset{{< /ui >}}.

## Lista principal {#top-list}

Utilice una lista principal para visualizar un conteo de tramos, un conteo de valores de etiquetas únicos o una medida dividida por una dimensión de etiqueta.

Por ejemplo, la siguiente lista principal muestra los diez principales clientes del sitio web que experimentaron un error al finalizar la compra durante el último día, según el conteo de tramos.

{{< img src="tracing/trace_explorer/visualize/top_list_view.png" alt="Vista de lista principal" style="width:100%;">}}

## Tabla {#table}

Utilice una tabla para visualizar los valores principales de hasta tres combinaciones de dimensiones según una medida elegida o un conteo de tramos.

**Nota**: Una visualización de tabla agrupada por una sola dimensión es igual a una lista principal, solo que con una visualización diferente.

La siguiente tabla muestra el conteo de tramos de error por `Env`, `Service` y `Error type`.

{{< img src="tracing/trace_explorer/visualize/table_view.png" alt="Vista de tabla" style="width:100%;">}}

## Mapa de flujo de solicitudes {#request-flow-map}

[Los mapas de flujo de solicitudes][6] combinan las funciones de [mapa de servicios][7] y [exploración en vivo][8] de APM para ilustrar las rutas de solicitud a través de su stack. Delimite sus trazas a cualquier combinación de etiquetas y genere un mapa dinámico que represente el flujo de solicitudes entre cada servicio.

{{< img src="tracing/live_search_and_analytics/request_flow_map/Overview.png" style="width:100%; background:none; border:none; box-shadow:none;" alt="Mapa de flujo de solicitudes que muestra el flujo de solicitudes entre servicios, así como los tiempos de solicitud y las tasas de error" >}}

Por ejemplo, puede utilizar mapas de flujo de solicitudes para identificar servicios de alto tráfico o realizar un seguimiento del número de llamadas a la base de datos generadas por una solicitud a un punto de conexión específico. Si utiliza [shadow deployments][9] o marcadores configurados como etiquetas de tramo personalizadas, puede utilizar mapas de flujo de solicitudes para comparar las latencias de las solicitudes entre sí y anticipar cómo afectarán los cambios de código al rendimiento. 

### Navegación por el mapa de flujo de solicitudes {#navigating-the-request-flow-map}

- Pase el cursor sobre el borde que conecta dos servicios para ver las métricas de solicitudes, errores y latencias entre esos servicios. **Nota**: Los bordes resaltados representan las conexiones con mayor volumen de tráfico o las rutas más comunes.

- Haga clic en {{< ui >}}Export{{< /ui >}} para guardar una imagen PNG del mapa de flujo de solicitudes actual. Utilice esta función para generar un diagrama de arquitectura en vivo o uno delimitado a un flujo de usuario específico.

- Haga clic en cualquier servicio del mapa para ver las métricas de estado, rendimiento, infraestructura y tiempo de ejecución de ese servicio.

{{< img src="tracing/live_search_and_analytics/request_flow_map/ServicePanel.png" style="width:100%; background:none; border:none; box-shadow:none;" alt="Panel lateral del mapa de flujo de solicitudes con métricas y metadatos para el servicio seleccionado" >}}

- El mapa selecciona automáticamente un diseño apropiado según la cantidad de servicios presentes. Haga clic en {{< ui >}}Cluster{{< /ui >}} o {{< ui >}}Flow{{< /ui >}} para cambiar entre los diseños.

- Las aplicaciones RUM se representan en el mapa de flujo de solicitudes si ha [conectado RUM y Traces][10].

{{< img src="tracing/live_search_and_analytics/request_flow_map/RUMService.mp4" alt="Un video que muestra cómo navegar a los detalles de servicio de una aplicación RUM en el mapa de flujo de solicitudes" video=true style="width:100%;">}}


## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/tracing/trace_explorer/query_syntax/#search-syntax
[2]: /es/tracing/trace_explorer/query_syntax/#time-range
[3]: /es/tracing/trace_explorer/facets/#quantitative-facets-measures
[4]: /es/tracing/trace_explorer/?tab=timeseriesview#live-search-for-15-minutes
[5]: /es/tracing/error_tracking/
[6]: https://app.datadoghq.com/apm/flow-map
[7]: /es/tracing/services/services_map/
[8]: /es/tracing/trace_explorer/
[9]: /es/tracing/services/deployment_tracking/#shadow-deploys
[10]: /es/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/?platform=browser