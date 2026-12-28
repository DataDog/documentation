---
aliases:
- /es/guides/eventcorrelation/
- /es/guides/markdown/
- /es/service_management/events/
further_reading:
- link: /api/latest/events/
  tag: Documentación
  text: API de Eventos de Datadog
- link: /events/guides/recommended_event_tags/
  tag: Documentación
  text: Prácticas recomendadas para el etiquetado de Eventos
- link: https://www.datadoghq.com/blog/identify-sensitive-data-leakage-in-apm-rum-with-sensitive-data-scanner/
  tag: Blog
  text: Identifique y oculte datos confidenciales en Eventos con Sensitive Data Scanner
- link: https://app.datadoghq.com/event/settings/quick-start
  tag: Aplicación
  text: Guía de inicio rápido
- link: https://www.datadoghq.com/blog/datadog-event-management
  tag: Blog
  text: Agregue, correlacione y actúe sobre las alertas más rápido con AIOps-powered
    Event Management
- link: https://www.datadoghq.com/blog/datadog-service-management/
  tag: Blog
  text: Garantice una alta disponibilidad del servicio con Datadog Service Management
title: Event Management
---
{{< img src="events/correlation/event_management.png" alt="qué es Event Management" style="width:100%;" >}}

## Descripción general {#overview}

Recopile, enriquezca, normalice y correlacione sus eventos de cualquier fuente para obtener información procesable. Datadog crea automáticamente eventos a partir de varios productos, incluidos seguimientos, Watchdog y Error Tracking. También puede realizar un seguimiento de los eventos generados por el Agent y las integraciones instaladas. Event Management también puede recopilar eventos de cualquier fuente, incluidos eventos de alerta de terceros, solicitudes de cambio, implementaciones y cambios de configuración.

Más de 100 integraciones de Datadog admiten la recopilación de eventos, incluidas [Kubernetes][1], [Docker][2], [Jenkins][3], [Chef][4], [Puppet][5], [Amazon ECS][6] o [Autoscaling][7], [Sentry][8] y [Nagios][9].

<div class="alert alert-tip">Para abrir la página de Event Management desde la búsqueda global de Datadog, presione <kbd>Cmd</kbd>/<kbd>Ctrl</kbd> + <kbd>K</kbd> y busque <code>event explorer</code>.</div>

**Actualización de los eventos de monitor de Datadog `aggregation_key` a partir del 1 de marzo de 2025:** Los eventos de monitor de Datadog `aggregation_key` son únicos para cada ID de monitor. A partir del 1 de marzo, esta clave también incluirá el grupo de monitor, lo que la hará única para cada *ID de monitor y grupo de monitor*. Si utiliza eventos de monitor `aggregation_key` en consultas de panel o en la API de eventos, debe migrar para usar `@monitor.id`. Comuníquese con [soporte][10] si tiene alguna pregunta.

## Componentes {#components}

{{< whatsnext desc="Características de Event Management:">}}
    {{< nextlink href="/events/ingest/" >}}<u>Ingesta de eventos</u> - Aprenda a enviar eventos a Datadog{{< /nextlink >}}
     {{< nextlink href="/events/triage_inbox" >}}<u>Triage Inbox</u> - Realice el triaje, investigue, colabore y resuelva incidentes{{< /nextlink >}}
     {{< nextlink href="/events/pipelines_and_processors/">}}<u>Pipelines y procesadores</u> - Enriquezca y normalice sus eventos{{< /nextlink >}}
    {{< nextlink href="/events/explorer/" >}}<u>Explorador de Eventos</u> - Vea, busque y envíe notificaciones desde los eventos que llegan a Datadog{{< /nextlink >}}
    {{< nextlink href="/events/guides/usage/" >}}<u>Uso de eventos</u> - Analice, investigue y monitoree eventos {{< /nextlink >}}
    {{< nextlink href="/events/correlation/" >}}<u>Correlación</u> - reduzca la fatiga por alertas y la cantidad de tickets/notificaciones que recibe {{< /nextlink >}}

{{< /whatsnext >}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/agent/kubernetes/#event-collection
[2]: /es/agent/docker/#events
[3]: /es/integrations/jenkins/#events
[4]: /es/integrations/chef/#report-handler
[5]: /es/integrations/puppet/#events
[6]: /es/integrations/amazon_ecs/#events
[7]: /es/integrations/amazon_auto_scaling/#events
[8]: /es/integrations/sentry/
[9]: /es/integrations/nagios/#events
[10]: /es/help/