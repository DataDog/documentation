---
aliases:
- /es/service_management/incident_management/integrations/slack/
- /es/incident_response/incident_management/integrations/slack/
description: Administre incidentes de Datadog directamente desde Slack.
further_reading:
- link: integrations/slack/
  tag: Documentación
  text: Instale la Slack Integration
- link: https://www.datadoghq.com/blog/slack-incident-management/
  tag: Blog
  text: Administre incidentes sin problemas con la integración de Datadog para Slack
- link: https://www.datadoghq.com/blog/datadog-incident-response-ai-features/
  tag: Blog
  text: Acelere las investigaciones con IA en Datadog Incident Response
- link: https://app.datadoghq.com/integrations/slack
  tag: Aplicación
  text: Mosaico de integración de Slack en la aplicación
title: Integre Slack con Datadog Incident Management
---
## Descripción general {#overview}

Slack es una plataforma de mensajería y colaboración ampliamente utilizada por los equipos para comunicarse en tiempo real. La integración de Datadog con Slack conecta sus flujos de trabajo de respuesta a incidentes directamente con Slack, para que los equipos puedan declarar, administrar y resolver incidentes sin salir de su entorno de chat.

Con la integración, usted puede:

- Responda más rápido declarando incidentes de Datadog directamente desde Slack.
- Cree automáticamente canales de Slack para colaborar cuando se declaren incidentes de Datadog.
- Ejecute su respuesta a incidentes en Slack. Por ejemplo, avise a los equipos de guardia, asigne roles de respuesta o actualice la gravedad.

La documentación de la integración de Slack está organizada en torno al ciclo de vida típico del uso de Slack con Incident Management:

1. [**Instale y conecte Slack**](#setup): Configure la integración entre su espacio de trabajo de Slack y Datadog.
2. [**Declare incidentes**](#declaring-incidents-from-slack): Aprenda a declarar incidentes mediante comandos de Slack o acciones de mensajes.
3. [**Administre incidentes desde canales de incidentes**](#incident-channels): Utilice canales de Slack dedicados con comandos, sincronización y automatizaciones.
4. [**Configure notificaciones globales**](#global-slack-notifications): Mantenga a su organización informada con actualizaciones automáticas.
5. **[Consulte las opciones de configuración de Slack](#additional-slack-configurations) y los [comandos de Slack](#slack-incident-commands)**: Explore las opciones de configuración detalladas y vea la lista completa de comandos de Slack disponibles para adaptar y optimizar sus flujos de trabajo de respuesta a incidentes.

## Requisitos previos {#prerequisites}

Instale la integración a través del [mosaico de integración de Slack][1] con los [ámbitos de OAuth][6] adecuados. Para obtener más información, consulte la documentación de [integración de Slack][2].

Una vez instalada la integración, navegue a [**Incidents** > **Settings** > **Integrations**][3] para habilitar las capacidades de Slack para Incident Management.

## Declarar incidentes desde Slack {#declaring-incidents-from-slack}

Cuando conecta un espacio de trabajo de Slack a una organización de Datadog, los usuarios en el espacio de trabajo pueden usar atajos de Slack relacionados con Incident Management.

Puede declarar un incidente con el siguiente comando de barra diagonal:

```
/datadog incident
```

Para declarar un incidente desde un mensaje de Slack, pase el cursor sobre el mensaje, haga clic en **Más acciones** (los tres puntos verticales) y seleccione **Declarar incidente**. Datadog publica un mensaje en el hilo del mensaje confirmando la creación del incidente.

De forma predeterminada, solo los usuarios de Slack conectados a una organización de Datadog pueden declarar incidentes. Los usuarios de Slack pueden conectarse a una organización de Datadog ejecutando `/datadog connect`.

Para permitir que cualquier usuario de Slack en el espacio de trabajo declare incidentes, habilite **Permitir que los usuarios de Slack declaren incidentes sin una cuenta de Datadog conectada** en la configuración de Incident Management.

## Canales de incidentes {#incident-channels}

Puede configurar Incident Management para crear automáticamente un canal de Slack dedicado para cada incidente que cumpla con los criterios que usted defina. Luego, sus encargados de la respuesta pueden gestionar el incidente directamente en Slack desde el canal del incidente.

Para usar canales de incidentes, vaya a **[Incident Response > Incident Management > Settings > Integrations][3]** y habilite **Crear canales de Slack para incidentes**.

La **plantilla de nombre de canal** que usted defina determina cómo Datadog nombra los canales de incidentes que crea. Para obtener descripciones completas, consulte [Variables disponibles solo en plantillas de nombre de canal][7].


### Sincronización de mensajes (duplicación de Slack) {#message-syncing-slack-mirroring}

Después de habilitar la creación automática de canales, puede sincronizar cada mensaje publicado en un canal de Slack de incidentes con la línea de tiempo del incidente.

Para habilitar la sincronización, habilite **Mirror all Slack channel messages to the incident timeline** en la configuración de Incident Management. El autor de un mensaje no necesita estar conectado a la organización de Datadog para que Datadog sincronice el mensaje.

Para sincronizar solo mensajes seleccionados, utilice la acción de emoji [**Pin To Timeline**](#emoji-quick-actions). Cuando la duplicación está activada, Pin To Timeline no está disponible porque cada mensaje ya está en la línea de tiempo.

<!-- vale Datadog.words_case_insensitive = NO -->
### Emoji quick actions {#emoji-quick-actions}
<!-- vale Datadog.words_case_insensitive = YES -->

Reaccione a un mensaje en un canal de Slack de incidentes con un emoji para actuar sobre él sin salir de Slack. Datadog reacciona con 👀 mientras trabaja y con ✅ cuando la acción se completa.

| Emoji predeterminado | Acción               | Descripción                                                     |
|---------------|----------------------|-----------------------------------------------------------------|
| 🆘            | **Page**             | Abre un formulario para avisar a un responsable de guardia sobre el mensaje.    |
| 🔔            | **Notify**           | Abre un formulario para notificar a las partes interesadas sobre el mensaje.          |
| 🔜            | **Follow-up**        | Redacta un seguimiento a partir del mensaje para que usted lo acepte o edite.  |
| ‼️            | **Mark Important**   | Marca el mensaje como importante.                                 |
| 📌            | **Pin To Timeline**  | Agrega el mensaje a la línea de tiempo del incidente.                      |

<!-- vale Datadog.words_case_insensitive = NO -->
Para configurar las acciones de emoji para cada tipo de incidente, vaya a **Incidents** > **Settings** > [**Integrations**][3] > **Slack Settings** y abra **Emoji quick actions**. Usted puede:
<!-- vale Datadog.words_case_insensitive = YES -->

* Habilite o deshabilite cada acción. Todas las acciones están habilitadas de forma predeterminada, excepto **Pin To Timeline**.
* Reemplace el emoji predeterminado de una acción con un emoji estándar o un emoji personalizado de su espacio de trabajo de Slack. Cada emoji puede activar solo una acción, y 👀 y ✅ están reservados.

#### Usar emoji personalizado del espacio de trabajo {#use-custom-workspace-emoji}

Para elegir un emoji personalizado de su espacio de trabajo de Slack, la aplicación Datadog Slack necesita permiso para leer los emojis de su espacio de trabajo. Si aún no lo tiene, la página de configuración solo muestra emojis integrados y un enlace **Reinstall the Slack app**. Reinstale la aplicación para otorgar el permiso, luego seleccione cualquier emoji personalizado en el selector.

Si un emoji personalizado utilizado por una acción se elimina de su espacio de trabajo, la página de configuración lo marca. Elija un emoji diferente antes de guardar.

Si reacciona con el emoji de una acción mientras la acción está deshabilitada, Datadog responde con un mensaje que solo usted puede ver. El mensaje explica cómo habilitar la acción.

El usuario que reacciona **sí** necesita estar conectado a la organización de Datadog para que la acción se ejecute. El autor del mensaje no.

En organizaciones con facturación de Incident Management basada en el uso:

* Crear un mensaje que se sincroniza con Datadog **no** lo convierte en un usuario facturable para el mes actual.
* Fijar un mensaje que luego se sincroniza **sí** lo convierte en un usuario facturable.

En organizaciones con facturación de Incident Management basada en puestos:

* Usted **no** necesita un puesto para que Datadog sincronice sus mensajes con Incident Management.
* Usted **debe** tener un seat para activar una acción de emoji, incluso para fijar un mensaje. Si no tiene un seat, Datadog le pedirá que reclame uno.

### Comandos de Slack en el canal de incidentes {#slack-commands-in-the-incident-channel}

En un canal de Slack de incidentes, puede ejecutar comandos de Slack para modificar el estado y la gravedad del incidente, asignar roles de respuesta, avisar a los equipos de guardia y más.

Para obtener una lista completa de los comandos de Slack, consulte [Comandos de Slack](#slack-commands).

### Volver a invitar a un transcriptor de reuniones {#re-inviting-a-meeting-transcriber}

Si Datadog Transcriber abandona una reunión vinculada, puede aparecer un aviso para volver a invitarlo en el hilo de la tarjeta de la reunión. Seleccione **Sí** para volver a invitar al transcriptor o **No** para descartar el aviso. Para conocer los requisitos y otras formas de volver a invitar a Datadog Transcriber, consulte [Volver a invitar a Datadog Transcriber][8].

### Otras opciones de configuración del canal de incidentes {#other-incident-channel-configuration-options}

Acceda a todas las opciones de configuración de Slack en Incident Management a través de la página [**Incidents** > **Settings** > **Integrations**][3].

| Funcionalidad                                                   | Descripción y notas                                                                                                                             |
|-----------------------------------------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------|
| **Enviar mensajes de la cronología del incidente a Slack**              | Enviar automáticamente las actualizaciones de la cronología del incidente desde Datadog al canal de Slack.<br><br>Mantiene a los participantes del canal sincronizados con las actualizaciones de Datadog. |
| **Añadir enlaces importantes a los marcadores del canal**              | Publicar enlaces relacionados con el incidente en los marcadores del canal de Slack.<br><br>Proporciona un acceso conveniente a los recursos.                                     |
| **Añadir miembros del equipo automáticamente**                        | Cuando se añade un equipo de Datadog al incidente, sus miembros se añaden al canal de Slack.                                                       |
| **Enviar actualizaciones del incidente al canal de Slack**            | Actualizar el tema del canal con el estado del incidente, la gravedad y el comandante del incidente.                                                                |
| **Enviar una notificación de Slack cuando comience una reunión**       | Notificar al canal de Slack cuando se inicie una reunión, incluyendo a los participantes y un enlace para unirse.<br><br>Proporciona un acceso conveniente a las llamadas de incidentes.     |
| **Activar Bits AI en canales de Slack de incidentes**           | Habilitar funciones de IA que utilizan el contexto de incidentes de Datadog.<br><br>Se aplica a todos los tipos de incidentes en el espacio de trabajo de Slack seleccionado.                |
| **Archivar automáticamente los canales de Slack después de la resolución** | Archivar los canales de Slack de incidentes una vez que el incidente esté resuelto.<br><br>Ayuda a reducir el desorden en los canales.                                             |
| **Personalizar las acciones de Slack para incidentes**                       | Personalizar qué acciones aparecen en la bandeja de acciones de incidentes para cada estado.<br><br>Aumenta la visibilidad de las acciones comunes.                      |

## Canal global para actualizaciones de incidentes {#global-channel-for-incident-updates}

Puede configurar Incident Management para publicar automáticamente actualizaciones sobre incidentes en un canal de Slack seleccionado. Para habilitar esto:

1. En Datadog, navegue a **[Incident Response > Incident Management > Settings > Integrations][3]**.
1. En la sección de Slack, habilite **Enviar todas las actualizaciones de incidentes a un canal global**.
1. Seleccione el espacio de trabajo de Slack y el canal de Slack donde desea que se publiquen las actualizaciones de incidentes.

Datadog notifica automáticamente al canal seleccionado sobre cualquier incidente recién declarado, así como sobre cambios en los estados, la gravedad y el comandante del incidente.

Internamente, esta función es una [regla de notificación de incidentes][5] integrada y oculta. Si desea personalizar el mensaje o sus activadores, desactívela y defina su propia regla de notificación.

## Comandos de Slack {#slack-commands}

Escriba `/dd` (o `/datadog`) en Slack para abrir el modal de comandos, o escriba `/dd help` para obtener una lista de los comandos disponibles. Para conocer los comandos de incidentes, consulte [Slack Actions][9].

### Botones de la bandeja de acciones {#action-tray-buttons}

Datadog publica la bandeja de acciones directamente en el canal de Slack del incidente cuando cambia el estado, para que los responsables puedan realizar acciones comunes, como actualizar la gravedad o el estado, sin tener que escribir un comando. También puede abrir la bandeja de acciones escribiendo `/dd shortcuts` en Slack.

Los siguientes botones están disponibles en la bandeja de acciones. Los tipos de incidentes se inicializan con estos botones predeterminados. Para personalizar qué botones aparecen y su orden para cada estado de incidente, vaya a **Incidentes** > **Settings** > [**Integrations**][3] > **Slack Settings** y configure **Incident Slack Actions**.

| Botón                              | Descripción                                                             | Predeterminado activo | Predeterminado estable | Predeterminado resuelto |
|--------------------------------------|---------------------------------------------------------------------------|:---:|:---:|:---:|
| ⚙️ **Edit Incident**                |  Actualice estado, gravedad, impacto y todos los demás atributos | {{< X >}} | {{< X >}} |   |
| 🧑‍🚒 **Edit Responders**             | Asignar roles y agregar compañeros de equipo al incidente | {{< X >}} |   |   |
| 🔍 **View All Actions**             | Abrir la lista completa de acciones de Slack disponibles para este incidente | {{< X >}} | {{< X >}} | {{< X >}} |
| 🏠 **View Web App**                 | Abrir el incidente en Datadog Incident Management | {{< X >}} | {{< X >}} | {{< X >}} |
| ☎️ **Page On-Call**                 | Avisar a un equipo sobre el incidente en curso usando su servicio preferido | {{< X >}} |   |   |
| 🔔 **Notify**                       | Notificar a las partes interesadas sobre un incidente por correo electrónico, notificación push o servicios |   | {{< X >}} | {{< X >}} |
| ▶️ **Create/Join Zoom**             | Iniciar una reunión nueva o unirse si ya existe una | {{< X >}} |   |   |
| ▶️ **Create/Join Google Meet**      | Iniciar una reunión nueva o unirse si ya existe una | {{< X >}} |   |   |
| ▶️ **Run Workflow**                 | Seleccionar y ejecutar flujos de trabajo predefinidos para el incidente | {{< X >}} |   |   |
| 🟨 **Set to Stable**                | Marcar el incidente como estable después de mitigar el impacto | {{< X >}} |   |   |
| ✅ **Resolve Incident**             | Marcar el incidente como resuelto |   | {{< X >}} |   |
| ✨ **Investigate with Bits AI**     | Usar Bits AI para investigar el incidente | {{< X >}} |   |   |
| 📋 **Create Follow-Up**             | Crear tareas de seguimiento identificadas durante la respuesta al incidente |   | {{< X >}} | {{< X >}} |
| 📋 **List Follow-Ups**              | Visualizar y realizar seguimiento de las tareas de seguimiento para el incidente |   |   | {{< X >}} |
| 📝 **Create/View Postmortem**       | Crear o visualizar el postmortem para el incidente |   |   | {{< X >}} |

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/integrations/slack/
[2]: /es/integrations/slack/?tab=datadogforslack
[3]: https://app.datadoghq.com/incidents/settings?section=integrations
[4]: /es/integrations/jira/
[5]: /es/incident_response/incident_management/setup_and_configuration/notification_rules/
[6]: /es/integrations/slack/?tab=datadogforslack#permissions
[7]: /es/incident_response/incident_management/setup_and_configuration/variables/#variables-available-only-in-channel-name-templates
[8]: /es/incident_response/incident_management/investigate/meeting_summaries_and_transcripts/#re-invite-the-datadog-transcriber