---
aliases:
- /es/getting_started/service_catalog
- /es/getting_started/software_catalog/
description: Unifique los metadatos, la telemetría y los flujos de trabajo de software
  con Catalog, Scorecards, Self-Service Actions y Engineering Reports.
further_reading:
- link: https://app.datadoghq.com/idp/get-started
  tag: Aplicación
  text: Explorando IDP en Datadog
- link: /internal_developer_portal
  tag: Documentación
  text: Documentación de IDP
- link: https://learn.datadoghq.com/courses/managing-software-catalog
  tag: Centro de aprendizaje
  text: Gestión de servicios con Catalog
- link: https://www.datadoghq.com/blog/service-owner-knowledge-with-datadog-service-catalog/
  tag: Blog
  text: Simplifique la gobernanza de microservicios con Datadog Service Catalog
title: Introducción al Internal Developer Portal
---
{{< site-region region="gov,gov2" >}}
<div class="alert alert-warning">Los Scorecards no son compatibles con el <a href="/getting_started/site">sitio de Datadog</a> seleccionado ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

{{< img src="tracing/internal_developer_portal/scrolling_the_catalog.mp4" alt="Un video que se desplaza por la página del Service Catalog del Internal Developer Portal y hace clic en un servicio para mostrar un gráfico de dependencias con servicios padre e hijo representados" video=true >}}

## Descripción general {#overview}

El Internal Developer Portal (IDP) de Datadog le ayuda a unificar metadatos de software, telemetría en vivo y flujos de trabajo de desarrolladores en una sola plataforma. Esta guía le explica cómo configurar cada componente principal de IDP:

- [Catalog][1]: Inventario en tiempo real de entidades y entornos, enriquecido con metadatos operativos y de propiedad.
- [Scorecards][2]: Mida la adopción de las mejores prácticas de ingeniería mediante evaluaciones basadas en reglas.
- [Self-Service Actions][3]: Permita que los desarrolladores ejecuten tareas estandarizadas con un solo clic.
- [Engineering Reports][4]: Visualice las métricas de calidad, confiabilidad y cumplimiento en toda su pila.
- [Overview Pages][5]: Ofrezca a los desarrolladores y equipos una vista personalizada de sus entidades, problemas y tareas pendientes.

Ya sea que esté empezando desde cero o integrándose con sistemas existentes como Backstage o ServiceNow, utilice esta guía para comenzar con IDP.


## Requisitos previos {#prerequisites}

Si aún no lo ha hecho, cree una [cuenta de Datadog][6]. 

## Paso 1: Complete Catalog {#step-1-populate-catalog}

IDP comienza con [Catalog][1], un inventario en tiempo real de los componentes clave de la arquitectura de su software. En Datadog, estos se denominan entidades; pueden representar servicios individuales, API o Systems agrupados.

Puede agregar entidades desde:

- [APM, USM y RUM][7]: Descubiertos automáticamente según la telemetría de la aplicación
- [Definiciones manuales][8]: Creadas a través de [Datadog][9] o importadas mediante herramientas como Terraform, las API de Datadog o la integración con GitHub
- [Sistemas de terceros][10]: A través de integraciones con ServiceNow y Backstage

Comience con una definición básica para registrar la entidad y luego enriquézcala con metadatos para agregar información sobre la propiedad y el contexto operativo, como:
- Información de propiedad y contactos del equipo
- Documentación, paneles, runbooks
- Canalizaciones de despliegue y enlaces de configuración
- Datos de preparación para producción mediante etiquetado de servicio unificado

El siguiente ejemplo define una entidad `system` que representa una aplicación compuesta por múltiples servicios. Incluye metadatos como nombre para mostrar, propiedad, contactos, documentación relacionada, integraciones y componentes de servicio asociados.

{{< code-block lang="yaml" filename="entity.datadog.yaml" disable_copy="true" collapsible="true" >}}
apiVersion: v3
  kind: system
  metadata:
    name: myapp
    displayName: My App
    tags:
      - tag:value
    links:
      - name: shopping-cart runbook
        type: runbook
        url: https://runbook/shopping-cart
      - name: shopping-cart architecture
        provider: gdoc
        url: https://google.drive/shopping-cart-architecture
        type: doc
      - name: shopping-cart Wiki
        provider: wiki
        url: https://wiki/shopping-cart
        type: doc
      - name: shopping-cart source code
        provider: github
        url: http://github/shopping-cart
        type: repo
    contacts:
      - name: Support Slack
        type: slack
        contact: https://www.slack.com/archives/shopping-cart
    owner: myteam
    additionalOwners:
      - name: opsTeam
        type: operator
  integrations:
    pagerduty:
      serviceURL: https://www.pagerduty.com/service-directory/Pshopping-cart
  spec:
    components:
      - service:myservice
      - service:otherservice
{{< /code-block >}}

Lea la [guía de configuración de Catalog][11] para aprender cómo añadir o importar entidades, y revise la [referencia del modelo de entidad][12] para obtener detalles del esquema.

## Paso 2: Evalúe la calidad de la entidad con Scorecards {#step-2-evaluate-entity-quality-with-scorecards}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-warning">Scorecards no son compatibles con el <a href="/getting_started/site">sitio de Datadog</a> seleccionado ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

Utilice Scorecards para evaluar si las entidades cumplen con los estándares de su organización. Los Scorecards pueden medir:
- Cobertura de monitoreo
- Preparación para producción
- Postura de seguridad
- Adopción de herramientas internas
- Propiedad y documentación

Los Scorecards de Datadog incluyen 10 reglas predefinidas que abarcan prácticas de observabilidad, etiquetado de propiedad y puntos de control de preparación para producción. Puede agrupar las reglas en niveles para categorizarlas según su criticidad: nivel 1 (expectativas básicas), nivel 2 (prácticas recomendadas) y nivel 3 (objetivos avanzados/aspiracionales).

Además de utilizar las reglas predeterminadas, puede definir reglas personalizadas para reflejar sus estándares internos:

1. Vaya a la [página de Scorecards][13] y haga clic en {{< ui >}}Create Rule{{< /ui >}}.
1. Especifique el nombre de la regla, el scorecard al que pertenece, una descripción y el equipo propietario.
1. Envíe un resultado de `pass`, `fail` o `skip` para cada entidad de una de las siguientes maneras:
   - Manualmente a través de la interfaz de usuario de Datadog
   - Mediante programación, a través de la API de Scorecards
   - Automáticamente, usando [Workflow Automation][14] para publicar resultados según un horario
1. Vea una descripción general de los resultados en la [página de Scorecards][13].

Obtenga más información sobre la configuración de Scorecards y las reglas personalizadas en la [documentación de Scorecards][2].

## Paso 3: Use Self-Service Actions {#step-3-use-self-service-actions}

Self-Service Actions le permiten ejecutar tareas repetibles a través de una interfaz de usuario o una API. Por ejemplo, use Self-Service Actions para:
- [Crear un bucket de S3 con Terraform][16]
- [Crear la estructura de un nuevo proyecto en GitHub][17]
- [Administrar despliegues de Kubernetes][18]

Las acciones pueden estar respaldadas por sistemas de automatización como Terraform, GitHub Actions o scripts internos. Self-Service Actions ofrecen más de 1000+ integraciones preconfiguradas con herramientas de gestión de código fuente (por ejemplo, GitHub y GitLab), gestión de tickets e incidentes (por ejemplo, Jira, ServiceNow y PagerDuty), chat (por ejemplo, Slack y Microsoft Teams), proveedores de nube (por ejemplo, AWS, GCP y Azure) y más. Puede conectarse con cualquier endpoint adicional, incluidos recursos privados, aprovechando las solicitudes HTTP y los ejecutores de acciones privados.

Comience explorando la [Blueprint Library][19] de Self-Service Actions en Datadog para ver aplicaciones de ejemplo que puede personalizar para su caso de uso. 

Para comenzar a automatizar los flujos de trabajo de los desarrolladores, explore la [documentación de Self-Service Actions][3].

## Paso 4: Monitoree el estado de la ingeniería con informes {#step-4-monitor-engineering-health-with-reports}

Engineering Reports proporcionan una vista rápida de:
- Rendimiento de Scorecards en todos los equipos
- Tendencias de confiabilidad en toda la organización basadas en SLO y rendimiento de incidentes
- Velocidad y estabilidad del desarrollo de software

Explore [Engineering Reports][20] en la aplicación de Datadog. Estos informes se generan y actualizan automáticamente en tiempo real. 

Lea la [documentación de Engineering Reports][4] para obtener más detalles sobre los informes disponibles y las opciones de configuración.

## Paso 5: Use las páginas de resumen para obtener información personalizada {#step-5-use-overview-pages-for-personalized-insights}

Las páginas de resumen muestran métricas de alto nivel y tareas pendientes adaptadas a los colaboradores individuales y a los equipos.

Comience con la [página de resumen del desarrollador][21], que muestra:
- Sus tickets de Jira y PR de GitHub abiertos
- Los Monitors, Incidents, SLOs y Scorecards de su equipo
- Problemas activos, errores y alertas de Watchdog

Para obtener consejos de configuración y personalización, lea la [documentación de Overview Pages][22].


## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/internal_developer_portal/catalog/
[2]: /es/internal_developer_portal/scorecards/
[3]: /es/internal_developer_portal/self_service_actions
[4]: /es/internal_developer_portal/eng_reports
[5]: /es/internal_developer_portal/overview_pages
[6]: https://www.datadoghq.com/
[7]: /es/internal_developer_portal/catalog/set_up/discover_entities/
[8]: /es/internal_developer_portal/catalog/set_up/create_entities/
[9]: https://app.datadoghq.com/software
[10]: /es/internal_developer_portal/catalog/set_up/import_entities/
[11]: /es/internal_developer_portal/catalog/set_up/
[12]: /es/internal_developer_portal/catalog/entity_model/native_entities/
[13]: https://app.datadoghq.com/software/scorecards
[14]: https://app.datadoghq.com/workflow/blueprints?selected_category=SCORECARDS
[16]: https://app.datadoghq.com/app-builder/apps/edit?startModalOpen=false&template=create-new-s3-bucket&viewMode=templatePreview
[17]: https://app.datadoghq.com/app-builder/apps/edit?startModalOpen=false&template=scaffold-github&viewMode=templatePreview
[18]: https://app.datadoghq.com/app-builder/apps/edit?startModalOpen=false&template=manage-kubernetes-deployments&viewMode=templatePreview
[19]: https://app.datadoghq.com/software/self-service-actions
[20]: https://app.datadoghq.com/idp/reports
[21]: https://app.datadoghq.com/idp/overview/developer
[22]: /es/internal_developer_portal/overview_pages/