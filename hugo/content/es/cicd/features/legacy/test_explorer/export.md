---
aliases:
- /es/tests/explorer/export/
further_reading:
- link: /tests/explorer/
  tag: Documentación
  text: Busque sus pruebas
- link: /tests/explorer/saved_views/
  tag: Documentación
  text: Obtenga información sobre Saved Views
- link: /monitors/types/ci/
  tag: Documentación
  text: Obtenga información sobre los monitores de pruebas de CI
title: Exportar ejecuciones de pruebas
---
## Descripción general {#overview}

Puede usar su consulta de búsqueda y gráficos de visualización de Test Optimization en paneles, monitores y notebooks, o buscar eventos mediante programación usando el [punto de conexión de Search Tests Events][1].

## Exporte la consulta de búsqueda o la visualización {#export-the-search-query-or-visualization}

Puede copiar, exportar o descargar su consulta de búsqueda agregada y sus gráficos de visualización en el [Test Optimization Explorer][2].

{{< img src="/tests/explorer/export_updated.png" text="Download the list of queried tests results in the Test Optimization as a CSV file" style="width:100%" >}}

Haga clic en el botón {{< ui >}}Export{{< /ui >}} en la esquina derecha y seleccione una opción del menú desplegable:

- Comparta su [vista guardada][6] del [Test Optimization Explorer][3].
- Exporte sus resultados de búsqueda a un [monitor de pruebas de CI][4] que activa alertas según umbrales predefinidos.
- Exporte sus resultados de búsqueda a un [notebook existente][5] para fines de informes o consolidación.
- Descargue sus resultados de búsqueda como un archivo CSV para eventos de prueba de CI Visibility individuales y agregaciones específicas.
- Exporte sus resultados de búsqueda al [DDSQL Editor][7] para agregaciones complejas y análisis personalizados.

Las opciones disponibles para algunos tipos de visualización no se admiten en otros. Por ejemplo, no puede descargar un gráfico de distribución en un archivo CSV.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/api/latest/ci-visibility-tests/#search-tests-events
[2]: https://app.datadoghq.com/ci/test-runs
[3]: /es/tests/explorer/
[4]: /es/monitors/types/ci/
[5]: /es/notebooks/
[6]: /es/tests/explorer/saved_views/
[7]: /es/ddsql_editor