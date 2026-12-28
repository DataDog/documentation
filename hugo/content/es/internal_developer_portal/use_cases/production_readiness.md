---
aliases:
- /es/tracing/software_catalog/use_cases/production_readiness
- /es/software_catalog/use_cases/production_readiness
description: Utilice Catalog para evaluar la cobertura de monitoreo, aplicar las mejores
  prácticas de gobernanza e identificar oportunidades de optimización de costos y
  seguridad antes de que los servicios pasen a producción.
further_reading:
- link: /infrastructure/
  tag: Documentación
  text: Infrastructure Monitoring
- link: /internal_developer_portal/scorecards/
  tag: Documentación
  text: Scorecards
- link: /cloud_cost_management/
  tag: Documentación
  text: Cloud Cost Management
title: Evalúe la preparación para la producción
---
Con Catalog, puede asegurarse de que sus entidades estén listas para la producción evaluando la cobertura de monitoreo, aplicando las mejores prácticas de gobernanza e identificando oportunidades de optimización de costos y seguridad.

## Evalúe la cobertura de monitoreo {#evaluate-monitoring-coverage}

Con Catalog, puede: 
- Identificar entidades que carecen de datos de monitoreo u observabilidad.
- Detectar brechas como SLOs o monitores faltantes, o entidades sin propietario.
- Aplicar las mejores prácticas de etiquetado y verificar las configuraciones para obtener información a partir de distintas fuentes de telemetría.

En [Catalog][3], haga clic en una entidad para abrir un panel lateral detallado y busque la pestaña Setup Guidance. En esta sección, puede verificar si su servicio cuenta con la configuración necesaria para aprovechar las funciones de Datadog como Monitors, SLOs y Error Tracking. También puede verificar si su servicio está configurado correctamente para recopilar datos de telemetría clave, como trazas y registros.

{{< img src="tracing/software_catalog/production-readiness-setup-guidance.png" alt="La pestaña Setup Guidance para un servicio, que muestra la integridad de la configuración de ese servicio y los pasos de configuración recomendados " style="width:100%;" >}}

**Nota**: Esta tabla refleja la actividad del servicio, no la facturación del producto. Por ejemplo, si un servicio no ha emitido métricas de infraestructura durante un período prolongado, Infrastructure Monitoring puede mostrar "Not Detected", incluso si hay hosts o contenedores ejecutándolo.

## Gobernanza y observación {#governance-and-observation}

### Utilice Scorecards para realizar un seguimiento del estado y el rendimiento {#use-scorecards-to-track-health-and-performance}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-warning">Scorecards no son compatibles con el <a href="/getting_started/site">sitio de Datadog</a> seleccionado ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

[Scorecards][1] proporcionan una vista de alto nivel de las mejores prácticas en todos los equipos y servicios, lo que le ayuda a comunicarse de manera efectiva y a tomar medidas informadas para mejorar el estado y el rendimiento del servicio. Las entidades con metadatos definidos en Catalog se evalúan automáticamente según criterios de aprobación/reprobación para Production Readiness, Observability Best Practices y Ownership & Documentation.

{{< img src="tracing/software_catalog/production-readiness-governance-and-obs.png" alt="Scorecards predeterminadas para Production Readiness, Observability Best Practices y Ownership and Documentation, con puntuaciones porcentuales para cada una" style="width:100%;" >}}

### Use la pestaña Security para abordar vulnerabilidades {#use-the-security-tab-to-address-vulnerabilities}

Use la pestaña Security en Catalog para identificar y remediar vulnerabilidades en las dependencias de los servicios. Esta vista también revela qué servicios son los más atacados y están expuestos a amenazas graves.

{{< img src="tracing/software_catalog/security-tab.png" alt="La vista de la pestaña Security de Catalog, que muestra el riesgo de vulnerabilidad y la exposición a ataques para cada servicio" style="width:100%;" >}}

Para explorar los detalles de seguridad de un servicio en particular, puede hacer una de las siguientes cosas:

- Haga clic en un servicio en Catalog para abrir el panel lateral del servicio y busque la pestaña Security. 

  {{< img src="tracing/software_catalog/production-readiness-security.png" alt="La pestaña Security para un solo servicio, que muestra detalles sobre el riesgo de vulnerabilidad y la exposición a ataques" style="width:100%;" >}}

- Explore la pestaña Security en Service Page, a la que puede acceder colocando el cursor sobre el nombre de un servicio y seleccionando **Service Page**, o usando el botón **Service Page** en la esquina superior derecha del panel lateral.

### Use la pestaña Costs para optimizar el gasto {#use-the-costs-tab-to-optimize-spending}

En la pestaña Costs, basada en [Cloud Cost Management][2], puede identificar ineficiencias, oportunidades de ahorro de costos y tendencias a lo largo del tiempo. Con los datos de costos y las métricas de servicio en un solo lugar, puede comprender cómo los cambios de ingeniería afectan el gasto general en la nube.

{{< img src="tracing/software_catalog/production-readiness-cost-changes.png" alt="La vista Costs de Catalog, que muestra el costo total por servicio y el cambio a lo largo del tiempo" style="width:100%;" >}}

Para explorar los detalles de costos de un servicio específico, puede hacer una de las siguientes cosas:

- Haga clic en un servicio en Catalog para abrir el panel lateral del servicio y busque la pestaña Costs.
- Explore la pestaña Costs en Service Page, a la que puede acceder colocando el cursor sobre el nombre de un servicio y seleccionando **Service Page**, o usando el botón **Service Page** en la esquina superior derecha del panel lateral.


## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/internal_developer_portal/scorecards/
[2]: /es/cloud_cost_management/
[3]: https://app.datadoghq.com/software