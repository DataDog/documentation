---
aliases:
- /es/partners/delivering-value/
description: Pasos recomendados una vez que los datos estén llegando a Datadog.
title: Generación de valor
---
Después de configurar la ingesta de datos, puede seguir varios pasos adicionales para maximizar el valor para sus clientes. Aquí hay algunas áreas clave en las que enfocarse.

## Configuración de monitores y tiempos de inactividad {#setting-up-monitors-and-downtimes}

Los monitores y las alertas dirigen la atención de las personas a los sistemas y servicios que requieren inspección e intervención. Para generar alertas, Datadog ofrece:
- Monitores: las definiciones para las condiciones de alerta
- Tiempos de inactividad: períodos de tiempo en los que las alertas deben activarse o suprimirse

Para familiarizarse con el concepto de monitores en general, consulte los siguientes recursos:
- [Alerting][1]
- [Monitoreo 101: Alerting sobre lo que importa][2] (blog).
- [Introducción al monitoreo][3] (capacitación).

### Migraciones de monitores {#monitor-migrations}

Los proveedores de servicios a menudo necesitan migrar a un cliente de otra plataforma de monitoreo u observabilidad a Datadog. En tales casos, podría parecer lógico replicar cualquier monitor de la solución anterior en Datadog. Con este enfoque, muchas de las funciones más útiles de Datadog suelen quedar sin usar. En particular, no querrá perderse funciones que mejoren los tiempos de detección y resolución de problemas o reduzcan la fatiga por alertas.

Antes de comenzar un proyecto de migración, revise las definiciones de alertas y umbrales existentes para responder a las siguientes preguntas:
- ¿La métrica tiene una variación basada en el tiempo? Un [monitor de anomalías][4] podría ser un mejor enfoque.
- ¿La métrica tiene una variación basada en la carga? Un [monitor aritmético][5] podría ser el mejor enfoque al combinar una métrica con una métrica que indique la carga. Por ejemplo, la carga de los sistemas podría ser mayor si más usuarios usan un servicio.
- ¿El valor absoluto de la métrica es menos importante que la tasa de cambio? Un [monitor de cambios][6] o un [monitor de pronóstico][7] podría ser el mejor enfoque.
- ¿El valor de la métrica en sí es menos importante que si es diferente del valor para otros hosts o entidades? Por ejemplo, ¿un nodo en un clúster experimenta una latencia alta mientras que otros nodos no? El [monitor de valores anómalos][8] es el mejor enfoque en este escenario.
- ¿Solo una combinación de varias métricas presenta una situación accionable? Los [monitores composite][9] ofrecen una solución que no requiere scripting.

### Gestión programática de monitores {#programmatic-monitor-management}

Como proveedor de servicios, la gestión de monitores para usted y sus clientes se logra mejor de forma programática a través de una de las siguientes maneras:
- [Datadog Monitors API][10]
- Terraform
  - [Cómo gestionar recursos de Datadog usando Terraform][11] (video)
  - [Automatice el monitoreo con el proveedor de Datadog para Terraform][12] (tutorial de HashiCorp)

Asegúrese de [etiquetar los monitores][13] para facilitar la gestión de un gran número de monitores.

### Plantillas de monitores {#monitor-templates}

Es posible que se encuentre con tecnologías que sus clientes operan y con las que usted no tiene mucha experiencia. [Datadog Monitor Templates][14] le ayuda a incorporar nuevas tecnologías de forma rápida y con confianza.

Para obtener más información sobre los monitores, consulte:
- [Administre monitores][15]
- [Monitores][16]
- [Creación de alertas dinámicas mediante valores de etiqueta][17] (video)
- [Los cambios en la configuración de los monitores no surten efecto][18]

### Tiempos de inactividad {#downtimes}

Un problema común con los monitores y las alertas es la fatiga por alertas, en la que un exceso de alarmas o notificaciones provoca que las personas se insensibilicen a las alarmas. Una forma de combatir la fatiga por alertas es limitar la cantidad de alarmas que son falsos positivos. Esto es especialmente pertinente en situaciones controladas, como cierres de sistemas planificados, mantenimiento o ventanas de actualización.

Los tiempos de inactividad de Datadog le ofrecen a usted y a sus clientes una forma de silenciar los monitores durante periodos de mantenimiento planificado (o ad hoc).

Para obtener más información sobre cómo administrar los tiempos de inactividad, especialmente mediante programación, consulte:
- [Tiempo de inactividad][19]
- [Silenciar Datadog Alerts durante los tiempos de inactividad planificados][20] (blog)
- [Administrar Datadog con Terraform][21] (blog)
- [API de tiempo de inactividad][22]
- [Evitar alertas de monitores que estaban en tiempo de inactividad][23]

### Notifications {#notifications}

Algunas pautas generales para las notificaciones:
- Alerte sin restricciones; avise al personal de guardia con criterio
- Avise al personal de guardia por los síntomas, no por las causas

Datadog ofrece varios canales a través de los cuales usted o sus clientes pueden notificar a los usuarios sobre alertas importantes:

- Notificaciones por correo electrónico
- Integrations, tales como:
  - [Slack][24]
  - [PagerDuty][25]
  - [ServiceNow][27]
  - [Google Chat][28]
  - [Microsoft Teams][29]
  - Y [muchas más][19]

También puede invocar cualquier API REST utilizando la [integración de Webhooks][30] genérica. Utilice una integración de Webhooks no solo para notificar a los usuarios, sino también para activar flujos de trabajo de remediación automática.

Para obtener más información sobre las notificaciones, consulte:
- [Notifications][31]
- [Enviar Alerts por SMS con Webhooks y Twilio][32] (blog)

## Configuración de visualizaciones con paneles {#setting-up-visualizations-with-dashboards}

Las visualizaciones son una excelente manera de ofrecer a sus clientes una imagen clara de pilas tecnológicas complejas y de la abundancia de métricas y eventos que se recopilan. Los Dashboards son un punto de partida natural para investigar un posible problema del que un monitor le haya notificado a usted o a su cliente.

### Tableros preconfigurados {#out-of-the-box-dashboards}

En el momento en que se configura un Agent o una Cloud Integration, Datadog habilita automáticamente paneles listos para usar para el servicio o la tecnología recién integrados, lo que proporciona información inmediata. También puede clonar un panel listo para usar, lo que le brinda un excelente punto de partida para un panel personalizado.

### Creación de paneles personalizados {#building-custom-dashboards}

Puede proporcionar valor adicional y distinguirse de sus competidores al ofrecer una perspectiva centrada en el negocio, adaptada a diferentes perfiles.

Aquí tiene algunas prácticas recomendadas para tener en cuenta al crear sus paneles:
- Concéntrese en las métricas de trabajo en lugar de demasiadas métricas de recursos. Para comprender la diferencia, consulte [Monitoreo 101: recopilación de los datos adecuados][33] (blog).
- Haga uso de [superposiciones de eventos][34] para correlacionar métricas y eventos.
- Anote los paneles con [información de texto libre][35] sobre qué datos se muestran y qué hacer en caso de que el panel indique un problema.

Para obtener más información sobre Dashboards, consulte:
- [Creación de mejores Dashboards][36] (capacitación)
- Utilice la función [Datadog Notebooks][37] para recopilar datos de forma exploratoria y crear borradores de paneles
- [Haga un seguimiento de los centros de datos y las redes con Datadog][38] (blog)
- [Use variables de plantilla asociadas][39] (blog)
- [The Datadog Dashboard API][40]
- [Configure la observabilidad como código con Terraform y Datadog][41] (seminario web de HashiCorp)

### Visualizaciones para usuarios sin acceso a Datadog {#visualizations-for-users-without-datadog-access}

Dependiendo de su modelo de negocio, es posible que sus clientes no necesiten acceso a Datadog por sí mismos. Sin embargo, es posible que aún desee proporcionar visualizaciones de Datadog a sus clientes. Tiene las siguientes opciones para proporcionar visualizaciones de Datadog:
- [Uso compartido de paneles][42]: Proporcione una página de estado a sus clientes compartiendo una URL pública de un panel de solo lectura, o comparta el panel de forma privada utilizando una dirección de correo electrónico individual.
  - Como proveedor de servicios, su negocio necesita poder escalar. [Administración de paneles compartidos mediante las API de Datadog][40] es el enfoque más eficiente.
- Gráficos integrables: Si tiene un portal de cliente en el que desea presentar información de Datadog, los gráficos integrables son la mejor opción. Mediante el uso de parámetros, puede filtrar los datos según sus necesidades. Para obtener más información, consulte:
  - [API de gráficos integrables][43]
  - [Gráficos integrables con variables de plantilla][44]

### Configuración de objetivos de nivel de servicio {#setting-up-service-level-objectives}

Es una buena idea presentar continuamente la calidad y el nivel de sus servicios a sus clientes de manera transparente. Los objetivos de nivel de servicio (SLO) son una excelente manera de monitorear y visualizar la calidad del servicio en nombre de sus clientes, y también ayudan a sus clientes a implementar informes basados en el nivel de servicio internamente.

El siguiente material podría serle útil al configurar y administrar SLO:
- Para comenzar, consulte [Service Level Objectives 101: cómo establecer SLO eficaces][45] (Blog).
- [Lista de verificación de SLO][46]
- [Mejores prácticas para administrar sus SLO con Datadog][47] (Blog)
- [Realice un seguimiento del estado de todos sus SLO en Datadog][48] (Blog)
- [La API de SLO de Datadog][49]

## Uso de Watchdog {#using-watchdog}

Watchdog es una función algorítmica que detecta automáticamente posibles problemas de aplicaciones e infraestructura.

Configure un monitor de Watchdog para su propio personal o para su cliente con una notificación cada vez que Watchdog haya detectado una nueva irregularidad.

Para obtener más información, consulte [Watchdog][50].

## ¿Qué sigue? {#whats-next}

Descubra cómo monitorear el uso individual de cada cliente y el uso agregado de la plataforma Datadog en configuraciones de cuentas con varias organizaciones mediante [Facturación e informes de uso][51].

[1]: /es/monitors
[2]: https://www.datadoghq.com/blog/monitoring-101-alerting/
[3]: https://learn.datadoghq.com/courses/introduction-to-observability
[4]: /es/monitors/types/anomaly/
[5]: /es/monitors/guide/monitor-arithmetic-and-sparse-metrics/
[6]: /es/monitors/types/metric/?tab=change
[7]: /es/monitors/types/forecasts/?tab=linear
[8]: /es/monitors/types/outlier/?tab=dbscan
[9]: /es/monitors/types/composite/
[10]: /es/api/latest/monitors/
[11]: https://www.youtube.com/watch?v=Ell_kU4gEGI
[12]: https://learn.hashicorp.com/tutorials/terraform/datadog-provider
[13]: https://www.datadoghq.com/blog/tagging-best-practices-monitors/
[14]: /es/monitors/templates/
[15]: /es/monitors/manage/
[16]: /es/monitors/
[17]: https://www.youtube.com/watch?v=Ma5pr-u9bjk
[18]: /es/monitors/guide/why-did-my-monitor-settings-change-not-take-effect/
[19]: /es/monitors/downtimes/
[20]: https://www.datadoghq.com/blog/mute-datadog-alerts-planned-downtime/
[21]: https://www.datadoghq.com/blog/managing-datadog-with-terraform/
[22]: /es/api/latest/downtimes/
[23]: /es/monitors/guide/prevent-alerts-from-monitors-that-were-in-downtime/
[24]: /es/integrations/slack/?tab=slackapplication
[25]: /es/integrations/pagerduty/
[27]: /es/integrations/servicenow/
[28]: /es/integrations/google_hangouts_chat/
[29]: /es/integrations/microsoft_teams/
[30]: /es/integrations/webhooks/
[31]: /es/monitors/notify/
[32]: https://www.datadoghq.com/blog/send-alerts-sms-customizable-webhooks-twilio/
[33]: https://www.datadoghq.com/blog/monitoring-101-collecting-data/
[34]: /es/dashboards/widgets/timeseries/
[35]: /es/dashboards/widgets/free_text/
[36]: https://learn.datadoghq.com/courses/building-better-dashboards
[37]: /es/notebooks/
[38]: https://www.datadoghq.com/blog/network-device-monitoring/
[39]: https://www.datadoghq.com/blog/template-variable-associated-values/
[40]: /es/api/latest/dashboards/
[41]: https://www.hashicorp.com/resources/configure-observability-as-code-with-terraform-and-datadog
[42]: /es/dashboards/sharing/
[43]: /es/api/latest/embeddable-graphs/
[44]: /es/dashboards/guide/embeddable-graphs-with-template-variables/
[45]: https://www.datadoghq.com/blog/establishing-service-level-objectives/
[46]: /es/service_level_objectives/guide/slo-checklist
[47]: https://www.datadoghq.com/blog/define-and-manage-slos/
[48]: https://www.datadoghq.com/blog/slo-monitoring-tracking/
[49]: /es/api/latest/service-level-objectives/
[50]: /es/monitors/types/watchdog/
[51]: /es/partners/billing-and-usage-reporting/