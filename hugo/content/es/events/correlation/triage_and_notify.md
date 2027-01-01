---
aliases:
- /es/service_management/events/correlation/triage_and_notify/
further_reading:
- link: events/correlation/
  tag: Documentación
  text: Obtenga información sobre la correlación de eventos
title: Clasificar y notificar
---
{{< img src="events/correlation/triage/triage.png" alt="Página de detalles de la incidencia con un panel lateral de eventos. Investigue eventos correlacionados de una incidencia y analice métricas relacionadas" style="width:100%;" >}}

Event Management correlaciona eventos relacionados y los consolida automáticamente en un único elemento de trabajo. Reúna todo el contexto de registros relacionados, métricas relacionadas y haga un seguimiento de las alertas para clasificar y solucionar problemas en un solo lugar.

Desde la página [Correlación][1], busque el patrón que desea analizar y haga clic en {{< ui >}}Triage Work Items{{< /ui >}} al final de la misma fila. También puede hacer clic en {{< ui >}}Work Management{{< /ui >}} en la parte superior de la página para ver todos los elementos de trabajo con eventos correlacionados en [Work Management][2]. Datadog incorpora métricas y registros relacionados para que pueda solucionar problemas con todos los datos relacionados en un solo lugar.

## Event Management Work Item {#event-management-work-item}

| Feature | Descripción | 
| ------  | ----------- | 
| Prioridad | prioridad más alta de las Alerts correlacionadas |
| Atributo | etiquetas de eventos correlacionados. las actualizaciones del usuario no serán sobrescritas por el motor |
| Estado | gestionado automáticamente por el sistema, las actualizaciones del usuario serán sobrescritas por el sistema. Los elementos de trabajo se resolverán automáticamente cuando todas las alertas subyacentes se recuperen y se volverán a abrir automáticamente cuando cualquier alerta se vuelva a activar durante la ventana de tiempo máximo de actividad |
| Eliminación | seleccione la casilla de verificación en la alerta para eliminar cualquier alerta irrelevante; las alertas eliminadas no se volverán a correlacionar |
| Alertas enriquecidas | algunos elementos de trabajo se enriquecerán automáticamente con alertas inteligentes que Datadog considera relacionadas según su infraestructura. Las alertas enriquecidas no afectan el atributo, la prioridad ni el estado del elemento de trabajo |


Para obtener más información sobre las operaciones de Work Management, consulte la [documentación de Work Management][5].

### Investigación {#investigation}
1. Desde la Overview del elemento de trabajo, haga clic en {{< ui >}}Investigation{{< /ui >}}
1. En la sección {{< ui >}}Correlations{{< /ui >}}, puede ver una lista de Alerts y eventos
1. Haga clic en cualquiera de las alertas o eventos para ver todas las métricas y registros relacionados en el contexto de la alerta
1. (Opcional) Seleccione alerts o eventos que desee eliminar que no estén relacionados con el elemento de trabajo
1. En la sección {{< ui >}}Related Metrics{{< /ui >}}, compare todas las métricas relacionadas o agrúpelas por etiquetas


## Crear una notificación o ticket {#create-a-notification-or-ticket}

Con eventos correlacionados, puede configurar una notificación para un grupo. Por lo tanto, en lugar de tener 20 notificaciones y 20 posibles problemas que investigar, tiene un solo elemento de trabajo y una notificación. Combine todas sus Alerts en la página de Work Management Projects. Hay algunas formas de agrupar notificaciones en Work Management:

### Ticketing {#ticketing}

En la página {{< ui >}}Project Settings{{< /ui >}}, configure las Integrations a las que desea que sus proyectos envíen notificaciones. Datadog admite las siguientes integraciones con creación de tickets manual y automática, y sincronización bidireccional:
- ServiceNow
- Jira

Para obtener instrucciones de configuración, consulte la documentación de [Work Management Settings][3].

## Notifications {#notifications}

En Work Management, las _views_ agrupan elementos de trabajo según una consulta configurada. Puede configurar una notificación cuando se cree un elemento de trabajo que coincida con esta consulta. Datadog admite {{< ui >}}Pagerduty{{< /ui >}}, {{< ui >}}Email{{< /ui >}}, {{< ui >}}Webhook{{< /ui >}}, {{< ui >}}Microsoft Teams{{< /ui >}} y {{< ui >}}Slack{{< /ui >}}. Para aprender a crear una view, consulte la documentación de [Work Management Views][4].

**Nota**: Debe volver a configurar los seguimientos subyacentes para eliminar notificaciones múltiples. Agrupar eventos de seguimiento no silencia las notificaciones individuales.


[1]: https://app.datadoghq.com/event/correlation
[2]: https://app.datadoghq.com/work?query=status%3AOPEN%20creation_source%3AEVENT_MANAGEMENT&page=1&page-size=25&sort=created_at
[3]: /es/incident_response/work_management/settings#set-up-integrations
[4]: /es/incident_response/work_management/view_and_manage#create-a-view
[5]: /es/incident_response/work_management/view_and_manage