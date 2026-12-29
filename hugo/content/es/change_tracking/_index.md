---
description: Simplifique la resolución de problemas con Change Tracking al monitorear
  despliegues, marcadores, cambios de configuración y otras modificaciones en sus
  servicios.
further_reading:
- link: https://www.datadoghq.com/blog/change-tracking/
  tag: Blog
  text: Unifique la visibilidad de los cambios en sus servicios y dependencias
- link: https://www.datadoghq.com/blog/change-overlays/
  tag: Blog
  text: Detecte y revierta rápidamente las implementaciones defectuosas con superposiciones
    de cambios
title: Seguimiento de cambios
---
## Descripción general {#overview}

Change Tracking recopila los cambios que ocurren en sus sistemas, como despliegues de código, cambios en los marcadores y ediciones de infraestructura y configuración. Muestra estos cambios junto a su telemetría, de modo que, cuando algo falla, puede encontrar el cambio que lo causó y solucionar el problema más rápido. La siguiente página de estado del monitor muestra los cambios en una línea de tiempo sobre el gráfico de la alerta.

{{< img src="/change_tracking/change-tracking-overview-monitor-status.png" alt="Una página de estado del monitor con despliegues en una línea de tiempo de cambios sobre el gráfico de la alerta." style="width:100%;" >}}

Con Change Tracking, usted puede:

- Ver los cambios en un servicio junto a los gráficos que ya está consultando.
- Reducir una regresión a un despliegue, marcador o edición de configuración específicos y, para los despliegues, abrir el commit o la ejecución de CI correspondientes.

También puede preguntar qué cambió en lenguaje sencillo, en Bits Chat o desde sus propios agentes de IA a través de Datadog MCP Server.

Para obtener la lista completa de tipos de cambios rastreados, consulte [Tipos de cambios rastreados][1].

## Investigue los cambios en Datadog {#investigate-changes-in-datadog}

Change Tracking está disponible en varias páginas de Datadog:

- **Dashboards**: una línea de tiempo de cambios sobre el panel, superposiciones de cambios en widgets de series temporales y cambios en la tarjeta de triaje que se abre desde las anomalías del panel.
- **Monitor status pages**: una línea de tiempo de cambios alineada con los gráficos de eventos de la alerta.
- **Service pages**: una línea de tiempo de cambios en {{< ui >}}Service Summary{{< /ui >}}.
- **RUM Explorer**: marcadores de cambios en la parte superior del gráfico en la vista de lista de RUM Explorer, para correlacionar regresiones de frontend con despliegues de frontend y cambios en los marcadores de frontend.

Para obtener más información, consulte [Investigar con cambios relevantes][2].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/change_tracking/change_types/
[2]: /es/change_tracking/investigate/