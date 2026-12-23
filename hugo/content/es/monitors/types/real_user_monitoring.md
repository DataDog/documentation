---
aliases:
- /es/monitors/monitor_types/real_user_monitoring
- /es/monitors/create/types/real_user_monitoring/
description: Monitoree el rendimiento y los errores de los usuarios reales en aplicaciones
  web y móviles utilizando datos de RUM para mejorar la experiencia del cliente.
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/
  tag: Documentación
  text: Explore sus datos de RUM
- link: /monitors/notify/
  tag: Documentación
  text: Configure las notificaciones de seguimiento
- link: /monitors/downtimes/
  tag: Documentación
  text: Programe un tiempo de inactividad para silenciar un seguimiento
- link: /monitors/status/
  tag: Documentación
  text: Verifique el estado de su seguimiento.
title: Monitor de Real User Monitoring
---
## Descripción general {#overview}

[Real User Monitoring (RUM)][1] de Datadog proporciona visibilidad en tiempo real de la actividad individual de los usuarios en aplicaciones web y móviles. Aborda casos de uso de seguimiento de rendimiento, gestión de errores, análisis y soporte. Con [RUM without Limits™][8], puede utilizar monitores basados en métricas para recibir alertas sobre todo su tráfico sin muestreo, con 15 meses de datos para potenciar condiciones de alerta avanzadas, como la detección de anomalías.

Después de habilitar RUM para su organización, puede crear un monitor de RUM para que le alerte cuando un tipo específico de evento de RUM supere un umbral predefinido durante un período de tiempo determinado.

## Crear un monitor de RUM {#create-a-rum-monitor}

Para crear un monitor de RUM en Datadog, primero vaya a {{< ui >}}Monitors{{< /ui >}} > {{< ui >}}New Monitor{{< /ui >}} > [{{< ui >}}Real User Monitoring{{< /ui >}}][2].

<div class="alert alert-info">Existe un límite predeterminado de 1000 monitores de RUM por cuenta. Si alcanza este límite, considere usar <a href="/monitors/configuration/?tab=thresholdalert#alert-grouping">multi alerts</a> o <a href="/help/">Contact Support</a>.</div>

A continuación, elija uno de los siguientes métodos para crear su monitor:

- {{< ui >}}Start with a template{{< /ui >}}: Datadog proporciona varias plantillas preconfiguradas para escenarios comunes de monitoreo de RUM, como tasas de error, métricas vitales de rendimiento o comprobaciones de disponibilidad. Explore la [galería completa de plantillas][9] para comenzar.
- {{< ui >}}Build a custom monitor{{< /ui >}}: Elija entre métricas listas para usar o métricas personalizadas y, luego, defina el contexto para su aplicación, páginas específicas o vistas.

### Defina la consulta de búsqueda {#define-the-search-query}

A medida que expande sus filtros de búsqueda, el gráfico sobre la barra de búsqueda se actualiza.

1. Construya una consulta de búsqueda utilizando la misma lógica que una [búsqueda en el RUM Explorer][3].
2. Elija monitorear [métricas de todo el tráfico o eventos conservados][10].
3. Elija monitorear un recuento de eventos de RUM, una [faceta][4] o una [medida][5].
    * {{< ui >}}Monitor over a RUM event count{{< /ui >}}: Utilice la barra de búsqueda (opcional) y **no** seleccione una faceta ni una medida. Datadog evalúa la cantidad de eventos de RUM durante un período de tiempo seleccionado y luego la compara con las condiciones de umbral.
    * {{< ui >}}Monitor over a facet{{< /ui >}}: Si selecciona una [faceta][4], el monitor alerta sobre el {{< ui >}}Unique value count{{< /ui >}} de la faceta.
    * {{< ui >}}Monitor over measure{{< /ui >}}: Si selecciona una [medida][5], el monitor alerta sobre el valor numérico de la faceta de RUM (similar a un monitor de métricas). Seleccione un tipo de agregación (`min`, `avg`, `sum`, `median`, `pc75`, `pc90`, `pc95`, `pc98`, `pc99` o `max`).
4. Agrupe eventos de RUM por múltiples dimensiones (opcional):
  Todos los eventos de RUM que coinciden con la consulta se agregan en grupos según el valor de hasta cuatro facetas. Cuando hay múltiples dimensiones, los valores principales se determinan de acuerdo con la primera dimensión, luego de acuerdo con la segunda dimensión dentro de los valores principales de la primera dimensión, y así sucesivamente hasta la última dimensión. El límite de dimensiones depende del número total de dimensiones:
   * **1 faceta**: 1000 valores principales
   * **2 facetas**: 30 valores principales por faceta (como máximo 900 grupos)
   * **3 facetas**: 10 valores principales por faceta (como máximo 1000 grupos)
   * **4 facetas**: 5 valores principales por faceta (como máximo 625 grupos)

5. Agregue múltiples consultas y aplique fórmulas y funciones (opcional):

    * **Múltiples consultas**: haga clic en {{< ui >}}Add Query{{< /ui >}} para analizar múltiples conjuntos diferentes de datos de RUM en relación entre sí.
    * **Fórmulas y funciones**: después de agregar las consultas deseadas, haga clic en el icono {{< ui >}}Add Function{{< /ui >}} para añadir un cálculo matemático. El siguiente ejemplo calcula la tasa de error en una página de carrito usando la fórmula `(a/b)*100`.

   {{< img src="monitors/monitor_types/rum/rum_multiple_queries_3.png" alt="Un monitor configurado para alertar sobre la tasa de error de una página de carrito. Este monitor tiene dos consultas (a y b) y contiene una fórmula: (a/b)*100." style="width:80%;" >}}

   Opcionalmente, puede agregar un [horario personalizado][12] para establecer una hora de evaluación específica y controlar la frecuencia de evaluación de su monitor.

### Establezca condiciones de alerta {#set-alert-conditions}

Se activa una alerta cada vez que una métrica cruza un umbral.

* Se activa cuando la métrica es `above`, `above or equal to`, `below` o `below or equal to`.
* El umbral durante los últimos `5 minutes`, `15 minutes`, `1 hour` o `custom` para establecer un valor entre 5 minutos y 48 horas.
* Umbral de alerta `<NUMBER>`.
* Umbral de advertencia `<NUMBER>`.

#### Alertas por falta de datos y por valores inferiores al umbral {#no-data-and-below-alerts}

Para recibir una notificación cuando una aplicación haya dejado de enviar eventos RUM, establezca la condición en `below 1`. Esto notifica cuando ningún evento RUM coincide con la consulta del monitor en un marco de tiempo determinado en todos los grupos agregados.

Al dividir el monitor por cualquier dimensión (etiqueta o faceta) y usar una condición `below`, la alerta se activa **si y solo si** hay eventos RUM para un grupo determinado y el recuento está por debajo del umbral, o si no hay eventos RUM para **todos** los grupos.

#### Ejemplos de Alerting {#alerting-examples}

Por ejemplo, este monitor se activa si y solo si no hay eventos RUM para todas las aplicaciones:

  {{< img src="monitors/monitor_types/rum/rum_monitoring_by_application_id-1.png" alt="La página de configuración del monitor muestra la consulta de búsqueda en blanco, el recuento de todos los eventos RUM y la agrupación por @application.id durante los últimos 5 minutos. La sección Set alert conditions está configurada para activarse cuando el valor está por debajo del umbral de 1, y si faltan datos durante más de 5 minutos, está configurada para evaluarse como cero" style="width:70%;" >}}

Este monitor se activa si no hay eventos RUM para la aplicación `Shop.ist`:

  {{< img src="monitors/monitor_types/rum/rum_monitoring_by_shopist-1.png" alt="La página de configuración del monitor muestra Application Id:Shopist en la consulta de búsqueda y el recuento de todos los eventos RUM que coinciden con esa aplicación durante los últimos 5 minutos. La sección Set alert conditions está configurada para activarse cuando el valor está por debajo del umbral de 1, y si faltan datos durante más de 5 minutos, está configurada para evaluarse como cero" style="width:70%;" >}}

#### Condiciones de alerta avanzadas {#advanced-alert-conditions}

Para obtener más información sobre opciones de alerta avanzadas como el retraso de evaluación, consulte [Configure Monitors][6].

### Notifications {#notifications}

Para obtener más información sobre la sección {{< ui >}}Configure notifications and automations{{< /ui >}}, consulte [Notifications][7].

### Permisos y notificaciones de auditoría {#permissions-and-audit-notifications}

Para obtener más información sobre la sección {{< ui >}}Define permissions and audit notifications{{< /ui >}}, consulte [Permissions][11].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/real_user_monitoring/
[2]: https://app.datadoghq.com/monitors/create/rum
[3]: /es/real_user_monitoring/investigate_problems/explore_retained_data/search/
[4]: /es/real_user_monitoring/investigate_problems/explore_retained_data/?tab=facets#setup-facets-measures
[5]: /es/real_user_monitoring/investigate_problems/explore_retained_data/?tab=measures#setup-facets-measures
[6]: /es/monitors/configuration/#advanced-alert-conditions
[7]: /es/monitors/notify/
[8]: /es/real_user_monitoring/retain_and_recover_valuable_sessions/
[9]: https://app.datadoghq.com/monitors/templates?q=real%20user%20monitoring&origination=installed&p=1
[10]: /es/real_user_monitoring/guide/alerting-with-rum/#choosing-between-monitoring-metrics-and-events
[11]: /es/monitors/configuration/?tab=evaluateddata#permissions
[12]: /es/monitors/guide/custom_schedules/?tab=day