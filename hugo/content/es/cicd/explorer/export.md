---
aliases:
- /es/continuous_integration/explorer/export/
further_reading:
- link: /continuous_integration/search/
  tag: Documentación
  text: Busque sus canalizaciones
- link: /continuous_integration/explorer/saved_views
  tag: Documentación
  text: Obtenga información sobre Saved Views
- link: /monitors/types/ci
  tag: Documentación
  text: Obtenga información sobre CI Pipeline Monitors
title: Exportar ejecuciones de canalizaciones
---
## Descripción general {#overview}

Puede usar su consulta de búsqueda y sus gráficos de visualización de CI Visibility en paneles, monitores y notebooks, o buscar eventos mediante programación usando el [punto de conexión Search Pipeline Events][1].

## Exporte la consulta de búsqueda o la visualización {#export-the-search-query-or-visualization}

Puede copiar, exportar o descargar su consulta de búsqueda agregada y sus gráficos de visualización en el [CI Visibility Explorer][2].

{{< img src="continuous_integration/explorer/pipeline_export_updated.png" alt="Exporte su vista de canalizaciones en CI Visibility Explorer" style="width:100%;">}}

Haga clic en el {{< ui >}}Export{{< /ui >}} botón en la esquina derecha y seleccione una opción del menú desplegable:

- Comparta su [vista guardada][7] de [CI Visibility Explorer][3].
- Exporte sus resultados de búsqueda a un [monitor de canalizaciones de CI][5] que activa alertas según umbrales predefinidos.
- Exporte sus resultados de búsqueda a un [notebook existente][6] para fines de informes o consolidación.
- Descargue sus resultados de búsqueda como un archivo CSV para eventos individuales de prueba o de canalización de CI Visibility y agregaciones específicas.
- Exporte sus resultados de búsqueda a [Datadog Sheets][8] para una exploración y visualización de datos más profunda.
- Exporte sus resultados de búsqueda a [DDSQL Editor][9] para agregaciones complejas y análisis personalizados.

Las opciones disponibles para algunos tipos de visualización no son compatibles con otros. Por ejemplo, no puede descargar un gráfico de distribución en un archivo CSV.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/api/latest/ci-visibility-pipelines/#search-pipelines-events
[2]: https://app.datadoghq.com/ci/pipeline-executions
[3]: /es/continuous_integration/explorer/
[4]: /es/api/latest/
[5]: /es/monitors/types/ci/
[6]: /es/notebooks/
[7]: /es/continuous_integration/explorer/saved_views/
[8]: /es/sheets
[9]: /es/ddsql_editor