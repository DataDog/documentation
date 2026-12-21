---
description: Revise los problemas de toda la flota que Datadog detecta en los dispositivos
  de los empleados y asígnelos a su equipo como elementos de trabajo.
further_reading:
- link: /infrastructure/end_user_device_monitoring/
  tag: Documentación
  text: End User Device Monitoring
- link: /infrastructure/end_user_device_monitoring/setup/
  tag: Documentación
  text: Configure End User Device Monitoring
- link: /bits_ai/bits_investigation/
  tag: Documentación
  text: Bits Investigation
- link: https://www.datadoghq.com/blog/end-user-device-monitoring/
  tag: Blog
  text: Monitoree y solucione problemas de los dispositivos de los empleados con Datadog
    End User Device Monitoring
title: Command Center
---
{{< callout url="https://www.datadoghq.com/product-preview/end-user-device-monitoring/" btn_hidden="false" >}}
Command Center está en versión preliminar. Para inscribirse, haga clic en <b>Solicitar acceso</b>.
{{< /callout >}}

## Descripción general {#overview}

Cuando un problema de un punto de conexión se extiende a varios dispositivos, la causa podría ser el hardware, una actualización de software, las condiciones de la red o un proveedor de SaaS. Encontrar la fuente a menudo significa correlacionar métricas de dispositivos, registros de aplicaciones y datos de red en múltiples herramientas.

Command Center es una función de End User Device Monitoring para equipos de TI que administran dispositivos de empleados y supervisan el estado de los puntos de conexión. Muestra problemas activos en toda la flota para que sepa dónde enfocarse, en lugar de enterarse de un problema generalizado a través de una serie de tickets de soporte separados. Command Center detecta problemas como:

- **Rendimiento de red y SaaS**: ralentizaciones causadas por una red doméstica, infraestructura corporativa, un ISP, un punto de conexión VPN o un proveedor de SaaS.
- **Estado del dispositivo y de la aplicación**: regresiones después de una actualización de software, bloqueos repetidos por una versión defectuosa o problemas de rendimiento por cambios de configuración.

Command Center evalúa continuamente toda su flota de dispositivos, y Datadog agrega nuevos tipos de problemas con el tiempo. Está impulsado por [Bits Investigation][2]. Cuando un monitor detecta una anomalía, Bits Investigation ejecuta los pasos de diagnóstico que usted seguiría y correlaciona señales del rendimiento del dispositivo, las condiciones de la red y el comportamiento de la aplicación. Datadog crea un problema solo a partir de una investigación concluyente. Si existe un problema abierto similar, Datadog lo actualiza en lugar de crear un duplicado.

Command Center se basa en [Work Management][1] y utiliza un tipo de proyecto específico de **End User Devices**. Cada problema es un elemento de trabajo, por lo que puede revisar la causa raíz, asignar un responsable, establecer una prioridad y realizar un seguimiento del problema desde la detección hasta la resolución. Cada elemento de trabajo incluye:

- Un título y una descripción que resumen el problema, incluido su contexto y los dispositivos a los que afecta
- Una Bits Investigation con un análisis de la causa raíz y un registro de la investigación que muestra las comprobaciones realizadas y cómo Bits Investigation llegó a su conclusión
- Siguientes pasos recomendados, como abrir un incidente, activar un flujo de trabajo o notificar a su equipo

## Requisitos previos {#prerequisites}

- [Configure End User Device Monitoring][5] para que Datadog Agent envíe datos desde los dispositivos de sus empleados.
- Su rol necesita los permisos **End User Devices Read** (`end_user_devices_read`), **Work Items Read** (`cases_read`) y **Work Items Write** (`cases_write`). Para obtener más detalles, consulte [Permissions][6].

## Comience {#get-started}

1. Solicite acceso a la versión preliminar.
2. Una vez que se acepte su solicitud, siga los pasos de [Use Command Center](#use-command-center) para configurar las notificaciones y revisar los problemas.

## Use Command Center {#use-command-center}

### Abra Command Center {#open-command-center}

En Datadog, vaya al [resumen de End User Devices][7] para abrir Command Center.

### Configure las notificaciones {#set-up-notifications}

Cree una regla de notificación para que se alerte a su equipo siempre que Datadog identifique un problema en toda la flota.

1. En Datadog, vaya a **Work Management** y seleccione el proyecto **End User Devices**.
2. Vaya a **Settings**.
3. Haga clic en **Notifications** y luego en **Create notification rule**.
4. En **When there are any of the following updates**, seleccione **On work item created**.
5. Seleccione la plataforma de notificación que desea utilizar.
6. Guarde la regla.

Después de guardar la regla, su equipo recibe una notificación siempre que Datadog crea un elemento de trabajo para un nuevo problema.

### Revise y gestione los problemas {#review-and-manage-issues}

Cada nuevo elemento de trabajo en el proyecto End User Devices representa un problema que Datadog detectó. Para cada elemento de trabajo, usted puede:

- Revise el título, la descripción y Bits Investigation, que incluye un análisis de la causa raíz.
- Proporcione comentarios sobre la investigación.
- Asigne el elemento de trabajo a un responsable.
- Cambie la prioridad y el estado.

## Sincronice elementos de trabajo con Jira o ServiceNow {#sync-work-items-with-jira-or-servicenow}

Opcionalmente, sincronice sus elementos de trabajo con Jira o ServiceNow. Siga los pasos para su herramienta:

- [Jira][3]
- [ServiceNow][4]

## Solución de problemas {#troubleshooting}

### Un problema aparece más de una vez {#an-issue-appears-more-than-once}

Si Datadog encuentra un problema abierto similar, actualiza ese problema en lugar de crear uno nuevo. Si ve problemas que parecen iguales, es posible que Datadog haya identificado una causa raíz diferente para cada uno. Compare el análisis de causa raíz en Bits Investigation de cada elemento de trabajo.

### Un problema en sus dispositivos no se detecta {#an-issue-on-your-devices-isnt-detected}

Command Center detecta un conjunto de tipos de problemas, y Datadog continúa agregando más. Si un problema que afecta a sus dispositivos no aparece como un problema, es posible que Command Center no detecte ese tipo de problema. Utilice los otros datos de End User Device Monitoring, como las métricas, los registros y los eventos del dispositivo, para investigarlo.

### No puede ver Command Center ni el proyecto End User Devices {#you-cant-see-command-center-or-the-end-user-devices-project}

Asegúrese de que su rol tenga los permisos de **End User Devices Read**, **Work Items Read** y **Work Items Write**. Para obtener más detalles, consulte [Permissions][6]. Si tiene los permisos correctos y aún no puede ver Command Center, confirme que su organización tenga acceso a la versión preliminar.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/incident_response/work_management/
[2]: /es/bits_ai/bits_investigation/
[3]: /es/incident_response/work_management/notifications_integrations/#jira
[4]: /es/incident_response/work_management/notifications_integrations/#servicenow
[5]: /es/infrastructure/end_user_device_monitoring/setup/
[6]: /es/infrastructure/end_user_device_monitoring/setup/#permissions
[7]: https://app.datadoghq.com/end-user-devices/summary