---
description: Utilice la superposición de Monitors en Cloudcraft para ver los estados
  de los monitores de sus recursos y servicios, e investigue los monitores que envían
  alertas con Bits Investigation.
further_reading:
- link: /bits_ai/bits_investigation/
  tag: Documentación
  text: Bits Investigation
site_support_id: cloudcraft_monitors_overlay
title: Monitors
---
{{< callout btn_hidden="true" header="" >}}
La superposición de Monitors está en Preview.
{{< /callout >}}

## Descripción general {#overview}

La superposición de Monitors muestra los monitores asociados con sus recursos y servicios en la nube, junto con su estado actual (`Alert`, `Warn` o `OK`). Utilice esta superposición para identificar e investigar problemas de producción directamente en su diagrama de infraestructura.

## Ver el estado de los monitores {#view-monitor-status}

Cada recurso o servicio con monitores asociados muestra un icono que indica:

- El recuento de monitores en el estado más alto (`Alert` tiene prioridad sobre `Warn`, que tiene prioridad sobre `OK`)
- El título del monitor de mayor prioridad

Cuando solo un monitor se encuentra en el estado más alto, el diagrama muestra el icono del monitor en lugar de un recuento.

{{< img src="datadog_cloudcraft/overlays/cloudcraft_monitors_overlay_diagram_2.png" alt="Diagrama de Cloudcraft con la superposición de Monitors que muestra iconos y recuentos de monitores en los recursos" style="width:100%;" >}}

## Filtrar monitores {#filter-monitors}

Utilice la leyenda en la parte inferior del diagrama para filtrar los monitores por estado de alerta y prioridad del monitor.

{{< img src="datadog_cloudcraft/overlays/cloudcraft_monitors_overlay_legend_2.png" alt="Leyenda de la superposición de Monitors en Cloudcraft con opciones de filtro para el estado de alerta y la prioridad del monitor." style="width:50%;" >}}

## Investigar monitores {#investigate-monitors}

### Minipanel {#mini-panel}

Haga clic en un recurso o servicio con monitores para abrir un minipanel. Para un recurso, el minipanel enumera los monitores del recurso, junto con su cuenta, región y etiquetas. Para un servicio, muestra el estado de salud del servicio y la información del servicio. Haga clic en {{< ui >}}Investigate with Bits{{< /ui >}} para iniciar una [Bits Investigation][1] o ver una existente.

{{< img src="datadog_cloudcraft/overlays/cloudcraft_monitors_overlay_mini_panel.png" alt="Minipanel de la superposición de Monitors de Cloudcraft para una instancia de EC2, que enumera sus monitores, cuenta, región y etiquetas, con los botones Investigate with Bits y View Full Details." style="width:80%;" >}}

Para obtener más información, consulte [Bits Investigation][1].

### Panel lateral {#side-panel}

En el minipanel, haga clic en {{< ui >}}View Full Details{{< /ui >}} para abrir un panel lateral que enumera todos los monitores asociados con ese recurso o servicio, junto con un resumen de sus estados. Para los monitores de recursos, también puede iniciar o ver una [Bits Investigation][1] para cualquier monitor que esté generando alertas desde este panel.

{{< img src="datadog_cloudcraft/overlays/cloudcraft_monitors_overlay_side_panel_2.png" alt="Panel lateral de la superposición de Monitors de Cloudcraft que muestra un resumen del estado de los monitores y una lista de los monitores asociados con un servicio." style="width:100%;" >}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/bits_ai/bits_investigation/