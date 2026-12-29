---
aliases:
- /es/real_user_monitoring/explorer/
- /es/real_user_monitoring/rum_explorer
description: Explore y analice datos de RUM para investigar problemas de rendimiento,
  navegar por sesiones de usuario y solucionar errores de aplicaciones.
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/search/
  tag: Documentación
  text: Obtenga más información sobre la búsqueda en RUM Explorer
- link: https://www.datadoghq.com/blog/core-web-vitals-monitoring-datadog-rum-synthetics/#what-are-the-core-web-vitals
  tag: Blog
  text: Monitoree las Core Web Vitals con RUM
- link: https://www.datadoghq.com/blog/modern-frontend-monitoring/
  tag: Blog
  text: Comience a monitorear aplicaciones de una sola página
- link: https://www.datadoghq.com/blog/rum-apm-retention-filters
  tag: Blog
  text: Unifique y correlacione datos de frontend y backend con filtros de retención
title: Explore los datos retenidos
---
## Descripción general {#overview}

El [Real User Monitoring (RUM) Explorer][1] le permite examinar los datos recopilados de sus aplicaciones e información detallada sobre sus eventos de RUM.

Usted puede:

- Navegue por las sesiones de usuario, incluso de una sesión a otra del mismo usuario, con [continuidad de sesión][2]
- Investigue problemas de rendimiento que afecten a vistas, recursos o acciones
- Solucione errores de aplicaciones y tareas largas

{{< img src="real_user_monitoring/explorer/rum-explorer-2.png" alt="RUM Explorer" style="width:95%;" >}}

## Ver por aplicación {#view-by-application}

Utilice el selector de aplicaciones en la navegación superior para seleccionar y ver todos los datos de RUM de una aplicación específica.

{{< img src="real_user_monitoring/explorer/application-selector-2.png" alt="Haga clic en el selector de aplicaciones para ver todos los datos de RUM de una aplicación específica" style="width:95%;" >}}

## Buscar y filtrar {#search-and-filter}

Busque y filtre sus eventos de RUM escribiendo en la barra de búsqueda y seleccionando un tipo de visualización en [RUM Explorer][1]. Puede restringir o ampliar la búsqueda y cambiar el enfoque hacia los subconjuntos de eventos que le interesen.
Utilice las sugerencias de autocompletado para ver facetas y consultas recientes.

{{< whatsnext desc=" " >}}
    {{< nextlink href="/real_user_monitoring/investigate_problems/explore_retained_data/search/" >}}
    <h3>Search RUM Events</h3>
    Search and filter RUM events by type, attributes, and full-text queries.
    {{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/investigate_problems/explore_retained_data/search_syntax/" >}}
    <h3>Search Syntax</h3>
    Create queries and use facets to search RUM data.
    {{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/investigate_problems/explore_retained_data/group/" >}}
    <h3>Group RUM Events</h3>
    Aggregate events into higher-level entities to identify patterns.
    {{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/investigate_problems/explore_retained_data/visualize/" >}}
    <h3>Visualize</h3>
    Apply visualizations to your filters and aggregations.
    {{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/investigate_problems/explore_retained_data/events/" >}}
    <h3>Events Side Panel</h3>
    Investigate the details of an individual RUM event.
    {{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/investigate_problems/explore_retained_data/saved_views/" >}}
    <h3>Saved Views</h3>
    Save and reuse queries, visualizations, and facets.
    {{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/investigate_problems/explore_retained_data/export/" >}}
    <h3>Export RUM Events and Graphs</h3>
    Export RUM events and graphs for reporting and sharing.
    {{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/investigate_problems/explore_retained_data/watchdog_insights/" >}}
    <h3>Watchdog Insights for RUM</h3>
    Surface automatically detected anomalies in your RUM data.
    {{< /nextlink >}}
{{< /whatsnext >}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/rum/sessions
[2]: /es/real_user_monitoring/investigate_problems/explore_retained_data/events/#navigate-between-user-sessions