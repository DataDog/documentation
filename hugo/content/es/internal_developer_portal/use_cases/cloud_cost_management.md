---
aliases:
- /es/tracing/software_catalog/guides/cloud_cost_management
- /es/software_catalog/guides/cloud_cost_management
- /es/tracing/service_catalog/guides/cloud_cost_management
- /es/service_catalog/guides/cloud_cost_management
- /es/service_catalog/use_cases/cloud_cost_management
- /es/software_catalog/use_cases/cloud_cost_management
description: Monitoree anomalías de costos y garantice el cumplimiento del etiquetado
  a nivel de equipo combinando Catalog, Scorecards y Cloud Cost Management.
further_reading:
- link: /internal_developer_portal/catalog/
  tag: Documentación
  text: Catálogo de Datadog
- link: /internal_developer_portal/scorecards/
  tag: Documentación
  text: Datadog Scorecards
- link: /cloud_cost_management/
  tag: Documentación
  text: Datadog Cloud Cost Management
- link: https://www.datadoghq.com/blog/monitor-cloud-costs-with-scorecards/
  tag: Blog
  text: Mejores prácticas para monitorear costos en la nube con Scorecards
title: Administre y optimice los costos en la nube
---
{{< site-region region="gov,gov2" >}}
<div class="alert alert-warning">Scorecards no son compatibles con el <a href="/getting_started/site">sitio de Datadog</a> seleccionado ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

[Catalog][4], [Scorecards][2] y [Workflow Automation][5] de Datadog permiten a las organizaciones monitorear y optimizar los costos en la nube con granularidad a nivel de equipo, asegurando una asignación de costos adecuada y el cumplimiento de protocolos.

## Monitoree proactivamente los picos de costos {#proactively-monitor-cost-spikes}

[Datadog Cloud Cost Management][1] se integra con el Catalog para detectar y alertar sobre anomalías de costos en tiempo real. Los equipos pueden investigar rápidamente los picos correlacionándolos con cambios a nivel de servicio como fluctuaciones de tráfico, implementaciones o fusiones de PR. 

{{< img src="tracing/software_catalog/ccm-use-cases-cost-spikes.png" alt="La pestaña Costs para un servicio en el Catalog, que muestra métricas de costos para diferentes componentes de la infraestructura." >}}

## Asegure el cumplimiento y la transparencia de los costos {#ensure-cost-compliance-and-transparency}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-warning">Scorecards no son compatibles con el <a href="/getting_started/site">sitio de Datadog</a> seleccionado ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

Los equipos pueden monitorear y optimizar la asignación de costos etiquetando recursos en la nube y rastreando el cumplimiento con [Scorecards][2]. 

Por ejemplo, puede habilitar el seguimiento de costos a nivel de equipo aplicando la etiqueta "team" a los componentes de la infraestructura y configurando una regla personalizada de Scorecard para hacer cumplir esta práctica. 

Datadog ofrece [Workflow blueprints][3] preconfigurados para ayudarle a crear procesos de gestión de costos. Puede usar los blueprints tal cual o modificar la lógica de evaluación para que se ajuste a su caso de uso. 

{{< img src="tracing/software_catalog/ccm-use-cases-finops.png" alt="Una regla de Scorecard que requiere que el 80% de los costos de un servicio estén etiquetados por equipo." >}}


## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/cloud_cost_management/
[2]: /es/internal_developer_portal/scorecards/
[3]: https://app.datadoghq.com/workflow/blueprints?selected_category=SCORECARDS
[4]: /es/internal_developer_portal/catalog/
[5]: /es/actions/workflows/