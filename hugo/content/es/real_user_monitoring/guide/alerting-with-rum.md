---
description: Guía para crear alertas sobre eventos de RUM.
further_reading:
- link: /real_user_monitoring/administer_and_extend_rum/dashboards/
  tag: Documentación
  text: Dashboards de RUM
- link: /monitors/create/types/real_user_monitoring/
  tag: Documentación
  text: Monitor de RUM
- link: /monitors/
  tag: Documentación
  text: Alerting
title: Alerting con datos de RUM
---
## Descripción general {#overview}

Real User Monitoring (RUM) le permite crear alertas sobre comportamientos atípicos en sus aplicaciones. Con [RUM without Limits™][1], utilice monitores basados en métricas para alertar sobre todo su tráfico sin muestreo, con una retención de 15 meses. Los monitores basados en métricas admiten condiciones de alerta avanzadas, como la detección de anomalías.

## Crear un monitor de RUM {#create-a-rum-monitor}

Para crear un monitor de RUM en Datadog, primero navegue a [{{< ui >}}Monitors{{< /ui >}} > {{< ui >}}New Monitor{{< /ui >}} > {{< ui >}}Real User Monitoring{{< /ui >}}][2].

A continuación, elija uno de los siguientes métodos para crear su monitor:

- **[Comenzar con una plantilla][3]**: Datadog ofrece varias plantillas preconfiguradas para escenarios comunes de monitoreo de RUM, como tasas de error, métricas vitales de rendimiento o comprobaciones de disponibilidad. Explore la [galería completa de plantillas][3] para comenzar.
- **Crear un monitor personalizado**: Elija entre métricas listas para usar o métricas personalizadas y, luego, delimite el contexto a su aplicación, páginas específicas o vistas.

Obtenga más información sobre [cómo crear monitores de RUM][4].

## Elegir entre monitorear métricas y eventos {#choosing-between-monitoring-metrics-and-events}

Elija qué monitorear según su caso de uso:

- **Métricas de todo el tráfico** - Ideal para monitorear la disponibilidad, los tiempos de carga, las tasas de error y las tendencias de la experiencia del usuario. Para los clientes de RUM without Limits™, los monitores basados en métricas proporcionan visibilidad completa del tráfico sin muestreo (antes de que se apliquen los filtros de retención), una retención de 15 meses y capacidades avanzadas como la detección de anomalías y los pronósticos.
- **Eventos retenidos** - Ideal para detectar problemas críticos de baja frecuencia que requieren el contexto completo del evento. Utilice monitores basados en eventos cuando necesite alertar sobre datos indexados o atributos específicos que no están disponibles como métricas. Configure filtros de retención para asegurarse de que se capturen los datos relevantes.


  Para crear un monitor basado en eventos, puede exportar consultas de búsqueda desde el [RUM Explorer][5]. Utilice cualquier faceta que recopile RUM, incluidas las [facetas y medidas personalizadas][6], y el campo `measure by` para conteos relacionados con la vista, como el tiempo de carga y el conteo de errores.

## Exporte consultas desde la página de inicio de RUM {#export-queries-from-the-rum-homepage}

Puede exportar consultas existentes desde la [página de inicio de RUM][12] para crear un monitor con todas las consultas y el contexto preservados. Para los clientes en [RUM without Limits™][1], las consultas que impulsan esos widgets se basan en las [métricas predeterminadas][13]. Para los clientes en el modelo heredado, se basan en [eventos][14].

{{< img src="real_user_monitoring/guide/alerting-with-rum/create-monitor-homepage.png" alt="Botón de exportación en la esquina derecha del RUM Explorer" style="width:100%;" >}}

Haga clic en el botón {{< ui >}}Export{{< /ui >}} > {{< ui >}}Create Monitor{{< /ui >}} para exportar un widget a un monitor de RUM preconfigurado. Para obtener más información, consulte [Exportar Eventos de RUM][7]. Recuerde que los monitores basados en eventos deben utilizarse junto con filtros de retención configurados correctamente.

## Dirija su alerta {#route-your-alert}

Después de crear una alerta, diríjala a personas o canales escribiendo un mensaje y enviando una notificación de prueba. Para obtener más información, consulte [Notifications][8].

## Ejemplos de Alerting {#alerting-examples}

Los siguientes ejemplos destacan casos de uso comunes para los monitores de RUM. Para los clientes de RUM without Limits, estos escenarios pueden implementarse utilizando monitores basados en métricas para obtener visibilidad de todo su tráfico y capacidades de alerta avanzadas.

### Monitoreo de tráfico con detección de anomalías {#traffic-monitoring-with-anomaly-detection}

El monitoreo del conteo de sesiones ayuda a los equipos a detectar patrones de tráfico inusuales que podrían indicar problemas u oportunidades. A diferencia de las alertas basadas en umbrales, la detección de anomalías aprende automáticamente los patrones de tráfico normales y alerta cuando el comportamiento se desvía significativamente.

Este ejemplo muestra un monitor de RUM que utiliza la detección de anomalías para realizar un seguimiento de los conteos de sesiones a lo largo del tiempo. El monitor puede limitarse a una aplicación o servicio específico para detectar caídas o picos inesperados en el tráfico de usuarios. La detección de anomalías es particularmente útil para el monitoreo del tráfico porque se adapta a los patrones diarios y semanales, lo que reduce las alertas falsas por variaciones de tráfico esperadas.

{{< img src="real_user_monitoring/guide/alerting-with-rum/traffic-anomaly.png" alt="Consulta del monitor de RUM que muestra la métrica de conteo de sesiones sumada por nombre de aplicación, con condiciones de alerta de anomalías configuradas para activarse cuando los valores se desvían de los patrones esperados" style="width:100%;" >}}

### Sesiones sin fallos {#crash-free-sessions}

La tasa de sesiones sin fallos ayuda a los equipos a realizar un seguimiento de la frecuencia con la que las sesiones móviles se completan sin errores.

Este ejemplo utiliza RUM móvil para evaluar la estabilidad de la aplicación en distintas versiones de lanzamiento. El monitor está filtrado por una aplicación específica (por ejemplo, `Shop.ist iOS`) y agrupado por `version` para ayudar a identificar regresiones vinculadas a lanzamientos específicos. La consulta combina las sesiones sin fallos y el total de sesiones para calcular la tasa de sesiones sin fallos como un porcentaje.

{{< img src="real_user_monitoring/guide/alerting-with-rum/crash-free-sessions.png" alt="Vista de consulta que muestra dos consultas de métricas de RUM para sesiones sin fallos e inactivas, filtradas por la aplicación Shop.ist para iOS y agrupadas por versión, combinadas en una fórmula para calcular una tasa de sesiones sin fallos" style="width:100%;" >}}

### Métricas vitales de rendimiento {#performance-vitals}

Real User Monitoring mide, calcula y califica el rendimiento de la aplicación como [Core Web Vitals][10] y [Mobile Vitals][11]. Por ejemplo, Interaction to Next Paint (INP) mide la capacidad de respuesta mediante el seguimiento del tiempo desde la interacción de un usuario hasta el siguiente renderizado. Un punto de referencia ampliamente utilizado es de 200 milisegundos o menos para una buena capacidad de respuesta.

Este ejemplo muestra un monitor de RUM para la métrica INP filtrado por una aplicación específica (por ejemplo, `Shop.ist`) y agrupado por `view name` para realizar un seguimiento del rendimiento en diferentes páginas. Agrupar por nombre de vista ayuda a identificar qué páginas tienen problemas de rendimiento.
 
{{< img src="real_user_monitoring/guide/alerting-with-rum/core-web-vital-1.png" alt="Consulta del monitor de RUM que muestra la métrica Interaction to Next Paint (INP) con agregación p75 agrupada por nombre de vista, con condiciones de alerta de umbral establecidas para niveles de advertencia y alerta" style="width:100%;" >}}

Este monitor de ejemplo advierte cuando el INP supera los 200 milisegundos y alerta cuando el INP supera los 500 milisegundos. Con los monitores basados en métricas, también puede utilizar la detección de anomalías para ayudar a identificar cuándo las métricas de rendimiento se desvían de los patrones normales o utilizar alertas de pronóstico para predecir cuándo podrían superarse los umbrales.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/real_user_monitoring/retain_and_recover_valuable_sessions/
[2]: https://app.datadoghq.com/monitors/create/rum
[3]: https://app.datadoghq.com/monitors/templates?q=real%20user%20monitoring&origination=installed&p=1
[4]: /es/monitors/types/real_user_monitoring/#create-a-rum-monitor
[5]: https://app.datadoghq.com/rum/explorer
[6]: /es/real_user_monitoring/guide/send-rum-custom-actions/#create-facets-and-measures-on-attributes
[7]: /es/real_user_monitoring/investigate_problems/explore_retained_data/export/
[8]: /es/monitors/notify/
[9]: /es/real_user_monitoring/enrich_rum_data/add_custom_context/?platform=browser#add-global-attributes
[10]: /es/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=browser#all-performance-telemetry
[11]: /es/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=android#mobile-vitals
[12]: https://app.datadoghq.com/rum/performance-monitoring
[13]: /es/real_user_monitoring/measure_health_with_metrics/out_of_the_box_metrics/
[14]: /es/real_user_monitoring/investigate_problems/explore_retained_data/events/