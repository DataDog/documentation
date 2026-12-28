---
description: Aprenda a hacer un seguimiento de su uso de RUM y a recibir alertas sobre
  picos inesperados y umbrales inminentes.
further_reading:
- link: /real_user_monitoring/
  tag: Documentación
  text: Obtenga más información sobre Real User Monitoring
- link: /real_user_monitoring/investigate_problems/explore_retained_data/
  tag: Documentación
  text: Aprenda a consultar eventos de RUM
- link: /monitors/
  tag: Documentación
  text: Obtenga información sobre los monitores
title: Haga un seguimiento de su uso de RUM
---
## Descripción general {#overview}

El objetivo de esta guía es explicar cómo hacer un seguimiento de su uso de RUM con:

- La métrica de uso estimado de RUM
- Los eventos de RUM almacenados en su cuenta

Esta guía cubre cómo realizar un seguimiento de la cantidad de sesiones de RUM cobradas bajo un SKU o aplicación específica, alertar sobre picos de tráfico esperados y alertar cuando se acerque a un umbral de presupuesto en sus sesiones.

## Métricas de uso de RUM {#rum-usage-metrics}

Esta métrica es gratuita y está disponible durante 15 meses.

{{< img src="real_user_monitoring/guide/monitor-your-rum-usage/estimated-usage-metric-details.png" alt="Panel lateral de detalles de métricas de uso estimado" style="width:90%" >}}

De forma predeterminada, puede utilizar la `datadog.estimated_usage.rum.sessions` [métrica][1] de RUM para realizar un seguimiento del número de sesiones de usuario con la siguiente información:

- ID de aplicación: Identifica la aplicación disponible en la página {{< ui >}}Application Overview{{< /ui >}}
- Servicio: Contexto dentro de una aplicación de RUM que pertenece a un equipo determinado.
- Fuente: Con qué lenguaje de programación o framework está creada. 
- SKU: Bajo qué plan de pago se cobra la sesión.

### Realizar un seguimiento del recuento de sesiones de una aplicación {#track-count-of-sessions-for-an-application}

Para realizar un seguimiento del recuento de sesiones generadas por una aplicación de RUM, navegue a la [Dashboard List][2] y seleccione un panel para realizar un seguimiento de la tendencia de uso de RUM.

1. Haga clic en {{< ui >}}\+ Add Widgets{{< /ui >}} para abrir el panel lateral de widgets y aplicaciones.
2. Seleccione {{< ui >}}Timeseries{{< /ui >}} en {{< ui >}}Graphs{{< /ui >}}.
3. En la sección {{< ui >}}Graph your data{{< /ui >}}, seleccione {{< ui >}}Metrics{{< /ui >}} y `datadog.estimated_usage.rum.sessions` en los menús desplegables.
4. En la cláusula `from`, seleccione el ID de la aplicación que le interesa rastrear. El ID de la aplicación RUM está disponible en su página {{< ui >}}Application Overview{{< /ui >}}. 
5. Establezca sus preferencias de visualización e ingrese un nombre para su gráfico.
6. Haga clic en {{< ui >}}Save{{< /ui >}}.

### Realizar un seguimiento del recuento de sesiones cobradas según un SKU {#track-count-of-sessions-priced-under-a-sku}

Para realizar un seguimiento del recuento de sesiones cobradas según un SKU de RUM determinado, vaya a [Dashboard List][2] y seleccione un panel para realizar un seguimiento de la tendencia de uso de RUM.

1. Haga clic en {{< ui >}}\+ Add Widgets{{< /ui >}} para abrir el panel lateral de widgets y aplicaciones.
2. Seleccione {{< ui >}}Timeseries{{< /ui >}} en {{< ui >}}Graphs{{< /ui >}}.
3. En la sección {{< ui >}}Graph your data{{< /ui >}}, seleccione {{< ui >}}Metrics{{< /ui >}} y `datadog.estimated_usage.rum.sessions` en los menús desplegables.
4. En la cláusula `sum`, seleccione la etiqueta `sku` en el menú desplegable. 
5. Establezca sus preferencias de visualización e ingrese un nombre para su gráfico.
6. Haga clic en {{< ui >}}Save{{< /ui >}}.

## Alertar sobre picos inesperados {#alert-on-unexpected-spikes}

Puede utilizar la métrica de RUM en [monitores de detección de anomalías][3].

{{< img src="real_user_monitoring/guide/monitor-your-rum-usage/anomaly-monitor-notification.png" alt="Ejemplo de mensaje de notificación en el monitor de anomalías" style="width:90%" >}}

Para crear un monitor de detección de anomalías y recibir alertas sobre picos inesperados en el recuento de sesiones:

1. Vaya a la página {{< ui >}}Application Overview{{< /ui >}} de su aplicación RUM y copie el ID de la aplicación.
2. [Cree un monitor de anomalías][4].
3. Seleccione la métrica `datadog.estimated_usage.rum.sessions` en el menú desplegable.
4. En la cláusula `from`, ingrese el `application.id` para recibir notificaciones si su aplicación RUM tiene un pico de tráfico o deja de enviar eventos.
5. Establezca la condición de alerta para que coincida con su caso de uso, por ejemplo: una ventana de evaluación o la cantidad de veces fuera de un rango esperado.
6. Establezca el mensaje de notificación con instrucciones prácticas.

   Este mensaje de notificación de ejemplo contiene enlaces de contexto:

   ```
   An unexpected amount of sessions has been captured for application.id {{application.id}}.

   1. [Consulte el recuento de sesiones en el RUM Explorer para esta aplicación](https://app.datadoghq.com/rum/explorer?query=%40type%3Asession%20%40application.id%{{application.id}}&viz=timeseries&from_ts=1649824870521&to_ts=1649828470521&live=true).
   2. [Investigue si este recuento de sesiones es inesperado en una ubicación geográfica o un dispositivo específicos mediante el motor de consultas](https://docs.datadoghq.com/es/real_user_monitoring/investigate_problems/explore_retained_data/group/).
   ```

7. Set permissions and notification settings for this monitor.
8. Click {{< ui >}}Create{{< /ui >}}.

## Monitor RUM sessions with a fixed threshold 

{{< img src="real_user_monitoring/guide/monitor-your-rum-usage/anomaly-monitor-notifications-warning-rate.png" alt="Mensaje de notificación de ejemplo con tasas de advertencia del monitor de anomalías" style="width:90%" >}}

Para crear un monitor de detección de anomalías y recibir alertas cuando el número de sesiones aumente inesperadamente y se acerque a un umbral:

1. Vaya a la vista [Datadog RUM Explorer][5].
2. Cree una consulta de búsqueda que represente el volumen que desea monitorear. Para monitorear todas las sesiones de usuario, deje la consulta en blanco.
3. Haga clic en {{< ui >}}Export to monitor{{< /ui >}}.
4. Defina la tasa que desea establecer como `warning` o `error`.
5. Establezca un mensaje de notificación concreto.

   Este mensaje de notificación de ejemplo contiene instrucciones prácticas:

   ```
   Shopist.io is sending too many user sessions. Go to the application's codebase and decrease the sample rate. Here is the (documentation)[https://docs.datadoghq.com/real_user_monitoring/guide/sampling-browser-plans] for how to do so.

   {{#is_warning}}@slack-Shopist-alerts {{/is_warning}}

   {{#is_alert}}@pagerduty-shopist{{/is_alert}}
   ```

6. Set permissions and notification settings for this monitor.
7. Click {{< ui >}}Create{{< /ui >}}.

You are notified about the amount of sessions captured in any scope (such as the `application.id`, `geography`, `device`, and more) for your application.

## Further Reading 

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/account_management/billing/usage_metrics/
[2]: https://app.datadoghq.com/dashboard/lists
[3]: /es/monitors/types/anomaly/
[4]: https://app.datadoghq.com/monitors/create/anomaly
[5]: https://app.datadoghq.com/rum/explorer?query=%40type%3Asession