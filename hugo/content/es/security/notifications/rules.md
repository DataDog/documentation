---
aliases:
- /es/security_platform/notification_profiles/
- /es/security_platform/notification_rules/
- /es/security_platform/notifications/rules/
- /es/security/notification_profiles/
- /es/security/notification_rules/
- /es/security/upcoming_changes_notification_rules/
description: Cree reglas de notificación para notificar automáticamente a su equipo
  e integraciones cuando se activen las reglas de detección de seguridad.
further_reading:
- link: /security/detection_rules/
  tag: Documentación
  text: Explore las reglas de detección de seguridad
products:
- icon: siem
  name: Cloud SIEM
  url: /security/cloud_siem/
- icon: cloud-security-management
  name: Cloud Security
  url: /security/cloud_security_management/
- icon: app-sec
  name: App and API Protection
  url: /security/application_security/
- icon: security-workload-security
  name: Workload Protection
  url: /security/workload_protection/
title: Reglas de notificación
---
{{< product-availability >}}

## Descripción general {#overview}

Las reglas de notificación son conjuntos predefinidos de condiciones que automatizan el proceso de informar a su equipo sobre problemas de seguridad. Al utilizar las reglas de notificación, ya no necesita configurar manualmente las notificaciones para cada regla de detección individual. Las reglas de notificación se pueden configurar para cubrir una amplia gama de escenarios especificando parámetros como niveles de gravedad, tipos de reglas, etiquetas de reglas, atributos de señal y etiquetas de señal.

Una organización puede tener como máximo 1.000 reglas de notificación sobre hallazgos y 1.000 sobre señales.

{{< img src="security/notification-rules-overview-1.png" alt="Página de descripción general de reglas de notificación" style="width:100%;" >}}

## Cree reglas de notificación {#create-notification-rules}

Para crear una regla de notificación, especifique las condiciones bajo las cuales se debe activar la regla. Estas condiciones pueden incluir criterios como gravedad, tipo de regla de detección, etiquetas y atributos. Cuando un problema coincide con los criterios definidos, la regla envía notificaciones automáticamente a los destinatarios designados.

<div class="alert alert-info">Mientras configura la regla, aparece una vista previa de los problemas que coinciden con las condiciones de la regla de notificación en el panel <strong>Preview of Matching Results</strong>. Esta vista previa le ayuda a determinar si su regla de notificación es demasiado específica o demasiado amplia, lo que le permite ajustar los criterios en consecuencia para una cobertura óptima.</div>

1. En la página [**Notification Rules**][1], haga clic en {{< ui >}}New Notification Rule{{< /ui >}}.
1. Ingrese un **Name** para la regla de notificación. Los nombres de las reglas deben ser únicos en la organización (sin distinguir entre mayúsculas y minúsculas).
1. Seleccione el tipo de fuente para la regla de notificación:
    - **Finding**: Una posible falla de seguridad en su infraestructura.
    - **Signal**: Actividad sospechosa que representa una amenaza activa contra su infraestructura.
1. Seleccione uno o más niveles de gravedad.
1. Especifique las etiquetas y atributos que deben estar presentes para que se active la regla de notificación.
   <div class="alert alert-tip">Si seleccionó <strong>Signal</strong> en el paso 3, puede recibir notificaciones de investigaciones completadas de <a href="/bits_ai/bits_security_analyst">Bits Security Analyst</a> agregando la etiqueta <code>@workflow.bits_investigator.state:*</code>.</div>
1. Si seleccionó **Finding** en el paso 3, seleccione la frecuencia de las notificaciones:
   - **Aggregate results over**: Seleccione esta opción y luego un período de la lista para recibir una sola notificación por las detecciones que ocurrieron durante ese período.
   - **Trigger immediately for each individual issue meeting the criteria**: Seleccione esta opción para recibir una notificación por cada detección.<br />**Nota**: Seleccionar esta opción puede generar una gran cantidad de notificaciones.
1. En **Destination**, seleccione un modo de enrutamiento:
    - **Manual routing**: Haga clic en {{< ui >}}Add Recipient{{< /ui >}} y especifique los destinatarios a los que desea notificar. Puede notificar a personas, equipos y otros destinatarios. Consulte [Canales de notificación][2] para obtener más información. Para las reglas sobre hallazgos, no se admiten destinos de incidentes ni casos, y los destinos de Jira y Linear están obsoletos: las reglas existentes que los utilizan siguen funcionando, pero las nuevas reglas no pueden utilizarlos. Para crear tickets para hallazgos automáticamente, utilice una [regla de creación de tickets][5]. Los destinos de flujo de trabajo solo están disponibles cuando se selecciona **Trigger immediately for each individual issue meeting the criteria** en el paso 6. Las organizaciones de prueba no pueden utilizar direcciones de correo electrónico como destinos.
    - **Dynamic routing** (Vista previa): Enrute automáticamente las notificaciones al equipo responsable según la etiqueta `team` en los hallazgos. Especifique un **Fallback Channel** para los hallazgos que no se pueden enrutar dinámicamente. Consulte [Dynamic routing](#dynamic-routing) para conocer los requisitos.<br />**Nota**: El enrutamiento dinámico solo está disponible cuando se selecciona **Trigger immediately for each individual issue meeting the criteria** en el paso 6.
   {{% sec-hipaa-limits %}}
1. Para enviar notificaciones de prueba para esta regla, haga clic en {{< ui >}}Test Notifications{{< /ui >}}.
  1. En la ventana modal, seleccione los productos de seguridad que desea probar.
  1. Haga clic en {{< ui >}}Run Test{{< /ui >}}.
  1. Para las reglas con enrutamiento dinámico, la notificación de prueba se envía al canal de respaldo.
1. Haga clic en {{< ui >}}Save{{< /ui >}}.

## Administrar reglas de notificación {#manage-notification-rules}

### Habilitar o deshabilitar una regla de notificación {#enable-or-disable-a-notification-rule}

Para habilitar o deshabilitar una regla de notificación, cambie el estado del interruptor en la tarjeta de la regla de notificación.

### Editar una regla de notificación {#edit-a-notification-rule}

Para editar una regla de notificación, haga clic en la tarjeta de la regla de notificación. Cuando termine de hacer los cambios, haga clic en {{< ui >}}Save{{< /ui >}}.

### Clonar una regla de notificación {#clone-a-notification-rule}

Para clonar una regla de notificación, haga clic en el menú de tres puntos verticales de la tarjeta de la regla de notificación y seleccione {{< ui >}}Clone{{< /ui >}}.

### Eliminar una regla de notificación {#delete-a-notification-rule}

Para eliminar una regla de notificación, haga clic en el menú de tres puntos verticales de la tarjeta de la regla de notificación y seleccione {{< ui >}}Delete{{< /ui >}}.

## Enrutamiento dinámico {#dynamic-routing}

{{< callout url="https://www.datadoghq.com/product-preview/dynamic-routing-for-security-notifications/" >}}
El enrutamiento dinámico para reglas de notificación está en versión preliminar y solo está disponible para notificaciones de hallazgos no agregados.
{{< /callout >}}

El enrutamiento dinámico entrega automáticamente las notificaciones de hallazgos al equipo responsable de la corrección, según la etiqueta `team` adjunta al hallazgo. Esto elimina la necesidad de configurar manualmente los destinatarios para cada regla y ayuda a evitar canales de notificación generales.

El enrutamiento dinámico solo está disponible cuando se selecciona **Trigger immediately for each individual issue meeting the criteria** como frecuencia de notificación y no está disponible para notificaciones de señales.

### Cómo funciona el enrutamiento {#how-routing-works}

Cuando un hallazgo activa una notificación, el sistema verifica todas las siguientes condiciones. Si se cumplen todas las condiciones, la notificación se entrega al canal de Slack o Microsoft Teams del equipo. Si no se cumple alguna condición, la notificación se envía al canal de respaldo que configuró.

| Condición                                         | Descripción                                                                                                              |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| **Equipo configurado**                               | El equipo al que hace referencia la etiqueta `team` del hallazgo debe existir en [Datadog Teams][3].                                        |
| **Canal de Slack o Microsoft Teams del equipo definido** | Se debe configurar un [canal de notificación][4] de Slack o Microsoft Teams para el equipo en Datadog Teams. No se utilizan otros destinos de notificación para el enrutamiento dinámico. |
| **Etiqueta de equipo en el hallazgo**                           | El hallazgo de seguridad debe tener exactamente una etiqueta `team` adjunta.                                                          |

Si un equipo tiene configurado tanto un canal de Slack o Microsoft Teams como otros destinos de notificación, la notificación se entrega solo al canal de Slack o Microsoft Teams.

### Canal de respaldo {#fallback-channel}

Cuando habilite el enrutamiento dinámico, debe especificar un canal de respaldo. El canal de respaldo recibe notificaciones en cualquiera de los siguientes casos:

- El hallazgo no tiene ninguna etiqueta `team` o tiene más de una etiqueta `team`.
- El equipo no existe en Datadog Teams.
- El equipo no tiene configurado ningún canal de notificación de Slack o Microsoft Teams.

El canal de respaldo también se utiliza para notificaciones de prueba.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/security/configuration/notification-rules
[2]: /es/security/notifications/#notification-channels
[3]: /es/account_management/teams/
[4]: /es/account_management/teams/#send-notifications-to-a-specific-communication-channel
[5]: /es/security/automation_pipelines/create_ticket/