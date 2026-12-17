---
aliases:
- /es/real_user_monitoring/explorer/export/
description: Exporte consultas, visualizaciones y eventos de RUM a paneles, monitores
  o notebooks, o acceda a ellos mediante programación a través de puntos de conexión
  de API.
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/search/
  tag: Documentación
  text: Busque sus eventos
- link: /dashboards
  tag: Documentación
  text: Obtenga información sobre Dashboards
- link: /notebooks
  tag: Documentación
  text: Obtenga más información sobre Notebooks
- link: /monitors
  tag: Documentación
  text: Obtenga más información sobre Monitors
title: Exportar eventos y gráficos de RUM
---
## Descripción general {#overview}

Puede usar sus consultas de RUM y gráficos de visualización en paneles, monitores y notebooks, o buscar eventos mediante programación usando el [punto de conexión Search RUM Events][1]. 

## Exporte la consulta de búsqueda o visualización {#export-the-search-query-or-visualization}

Puede copiar, exportar o descargar sus consultas de búsqueda agregadas y gráficos de visualización en el [RUM Explorer][2].

{{< img src="real_user_monitoring/explorer/export/rum-explorer-export-5.png" alt="Botón de exportación en la esquina derecha del RUM Explorer" width="100%" >}}

Haga clic en el botón {{< ui >}}More{{< /ui >}} en la esquina derecha y seleccione una opción del menú desplegable:

- Copie su consulta como un comando cURL para probarla en el [RUM Explorer][3] y crear informes personalizados usando [Datadog APIs][4].
- Exporte sus resultados de búsqueda a un [monitor][6] que active alertas según umbrales predefinidos.
- Exporte sus resultados de búsqueda a un [notebook existente][7] para fines de informes o consolidación.
- Descargue sus resultados de búsqueda como un archivo CSV para eventos de RUM individuales y agregaciones específicas. Puede exportar hasta 5 000 eventos de RUM individuales con listas y hasta 500 agregaciones para series temporales, top lists y gráficos de tabla.
- Genere una [nueva métrica][5] usando sus resultados de búsqueda, la cual puede ver después en el Metrics Explorer.

Las opciones disponibles para algunos tipos de visualización no son compatibles con otros. Por ejemplo, no puede descargar un gráfico de distribución en un archivo CSV.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://docs.datadoghq.com/es/api/latest/rum/#search-rum-events
[2]: https://app.datadoghq.com/rum/explorer
[3]: /es/real_user_monitoring/investigate_problems/explore_retained_data/
[4]: https://docs.datadoghq.com/es/api/latest/rum/
[5]: /es/metrics/explorer/
[6]: /es/monitors/types/real_user_monitoring/
[7]: /es/notebooks/