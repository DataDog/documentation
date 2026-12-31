---
description: Guía para crear alertas sobre tasas de conversión.
further_reading:
- link: /monitors/create/types/real_user_monitoring/
  tag: Documentación
  text: Obtenga información sobre los monitores RUM
private: true
title: Alerting con tasas de conversión
---
## Descripción general {#overview}

Las tasas de conversión son cruciales para monitorear el éxito del flujo de trabajo de un usuario. Esta guía describe cómo generar tasas de conversión en la visualización de [embudo de Product Analytics][1] y crear alertas que le notifiquen cuando las tasas de conversión caigan por debajo de un umbral determinado.

## Crear un embudo en el RUM Explorer {#create-a-funnel-in-the-rum-explorer}

En Datadog, navegue a [Digital Experience > Product Analytics > Funnels][1].

{{< img src="real_user_monitoring/funnel_analysis/rum-funnel-creation-2.png" alt="La página de creación de embudos con las acciones clave resaltadas" style="width:100%;" >}}

En la sección {{< ui >}}Define steps for measuring conversion{{< /ui >}}, cree algunos pasos a partir de sus vistas y acciones. Puede hacer clic en los gráficos de barras para ver un panel lateral con análisis sobre las conversiones y abandonos de los usuarios. Para agregar una vista o acción posterior en el embudo, haga clic en {{< ui >}}\+{{< /ui >}} y seleccione entre los siguientes pasos frecuentes.

## Exportar el gráfico de tasa de conversión {#export-the-conversion-rate-graph}

El embudo muestra las tasas generales de conversión y abandono, el número de sesiones convertidas o abandonadas, y el porcentaje de sesiones convertidas o abandonadas.  

Haga clic en el botón {{< ui >}}Save to Dashboard{{< /ui >}} y seleccione un panel existente del menú desplegable para exportar el gráfico. Opcionalmente, haga clic en {{< ui >}}New Dashboard{{< /ui >}} para crear un panel.

## Editar la consulta de tasa de conversión {#edit-the-conversion-rate-query}

En un panel, puede editar el widget y acceder a la consulta de la tasa de conversión en {{< ui >}}Graph your data{{< /ui >}}.

{{< img src="real_user_monitoring/guide/alerting-with-conversion-rates/conversion-rate-formula.png" alt="Acceder a la consulta de tasa de conversión en el RUM Explorer" style="width:100%;" >}}

## Actualizar el monitor RUM {#update-the-rum-monitor}

En una pestaña separada, navegue a [{{< ui >}}Monitors{{< /ui >}} > {{< ui >}}New Monitor{{< /ui >}}][3] y seleccione {{< ui >}}Real User Monitoring{{< /ui >}}.

{{< img src="real_user_monitoring/guide/alerting-with-conversion-rates/copy-paste-query-into-rum-monitor.mp4" alt="Exporte el widget de embudo a un panel existente o a uno nuevo" video=true >}}

Copie y pegue las consultas del panel en el editor de consultas del monitor RUM y añada una fórmula usando `(a / b) * 100`.

## Configuración avanzada del monitor {#advanced-monitor-configuration}

Con la consulta aplicada, puede personalizar las condiciones de alerta y configurar notificaciones para asegurar que las alertas notifiquen a la persona o canal adecuado. Para obtener más información, consulte [Real User Monitoring Monitor][4].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/rum/funnels
[2]: https://app.datadoghq.com/rum/explorer?viz=timeseries
[3]: https://app.datadoghq.com/monitors/create/rum
[4]: /es/monitors/types/real_user_monitoring/