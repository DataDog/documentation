---
description: Almacene mensajes y reacciones con emojis de Slack en Datadog y gestione
  las notificaciones, la ocultación de datos, la retención y la eliminación.
further_reading:
- link: /integrations/slack/
  tag: Documentación
  text: Integración de Slack de Datadog
- link: https://app.datadoghq.com/integrations/slack
  tag: Aplicación
  text: Mosaico de integración de Slack
title: Almacenamiento de mensajes de Slack
---
## Descripción general {#overview}

El almacenamiento de mensajes de Slack captura mensajes y reacciones con emojis de los canales donde la aplicación de Slack de Datadog es miembro, así como de los mensajes directos 1:1 con la aplicación de Datadog. Los administradores pueden optar por habilitar el almacenamiento y configurar la retención por organización de Datadog y espacio de trabajo de Slack en el [mosaico de integración de Slack][1]. La retención predeterminada es de 30 días.

Si usted es un usuario de Slack que recibió un aviso sobre el almacenamiento de mensajes, consulte la sección [Por qué recibió una notificación](#why-you-received-a-notification).

## Qué almacena Datadog {#what-datadog-stores}

Datadog solo almacena los mensajes y las reacciones enviados después de que usted habilite el almacenamiento. No importa el historial de mensajes anterior.

### Datos almacenados {#stored-data}

Datadog almacena todos los mensajes y reacciones con emojis (no solo las menciones a `@Datadog`), incluidos los mensajes de bots, de canales públicos y privados donde la aplicación de Datadog es miembro, y de mensajes directos 1:1 con la aplicación de Datadog.

Para cada mensaje, Datadog almacena:

- Texto del mensaje, bloques estructurados y archivos adjuntos heredados
- Metadatos de archivos (incluidas las URL de los archivos)
- Marcas de tiempo, relaciones de hilos y estado de edición
- Metadatos del remitente (ID de usuario de Slack, nombre para mostrar y estado de bot)
- Metadatos del canal (ID del canal, nombre, tipo e ID del espacio de trabajo)

Cuando un usuario edita un mensaje en Slack, Datadog actualiza el texto almacenado. Cuando un usuario elimina un mensaje o quita una reacción con emoji en Slack, Datadog elimina el mensaje o la reacción almacenados.

### Datos excluidos {#excluded-data}

Datadog no almacena:

- Mensajes enviados antes de que se habilite el almacenamiento o antes de que la aplicación de Datadog se una a un canal.
- Canales de incidentes privados creados por Datadog Incident Management. Los canales de incidentes públicos sí se almacenan.
- Canales de Slack Connect compartidos con organizaciones externas. Los canales compartidos entre espacios de trabajo en la misma organización de Slack Enterprise Grid sí se almacenan.
- Mensajes directos entre personas y mensajes directos grupales.
- Archivos e imágenes cargados (Datadog solo almacena los metadatos y las URL de los archivos).

Algunas funciones de Datadog también pueden recuperar mensajes individuales directamente de Slack bajo demanda sin almacenarlos en Datadog.

## Cómo se utilizan los mensajes almacenados {#how-stored-messages-are-used}

Los mensajes y las reacciones almacenados proporcionan contexto de conversación en varios productos y flujos de trabajo de Datadog. Las funciones de IA de Datadog utilizan los mensajes de Slack almacenados solo si su organización tiene habilitadas las funciones de IA. Datadog no utiliza los mensajes de Slack almacenados para mejorar productos, para entrenar modelos de IA generalizados ni para beneficiar a otros clientes de Datadog.

## Security, ocultación de datos y controles de acceso {#security-redaction-and-access-controls}

Antes de guardar los mensajes entrantes, Datadog escanea el texto de los mensajes con reglas de [Sensitive Data Scanner][2] basadas en expresiones regulares y reemplaza los secretos, identificadores financieros y datos personales confidenciales detectados por `[REDACTED]`. Para mantener la legibilidad de las conversaciones, Datadog no oculta los nombres de personas, las direcciones de correo electrónico, las URL, las direcciones IP ni las direcciones MAC.

Los datos almacenados solo son accesibles para las organizaciones de Datadog conectadas que hayan habilitado el almacenamiento de mensajes de Slack. Al mostrar mensajes de canales privados en la interfaz de usuario de Datadog, Datadog verifica que el usuario que los visualiza sea miembro de ese canal privado en Slack.

## Configurar el almacenamiento de mensajes de Slack {#configure-slack-message-storage}

<div class="alert alert-info">
<p>Al habilitar el almacenamiento de mensajes de Slack, usted autoriza explícitamente a Datadog a recopilar, procesar y almacenar datos de la API de Slack, incluidos mensajes, reacciones y metadatos asociados, provenientes de canales de Slack, canales privados y mensajes directos con la aplicación de Datadog donde esta esté presente y se hayan otorgado los alcances de OAuth requeridos.</p>
<p>Estos datos se utilizan en varios productos de Datadog y solo los utilizan las funciones de IA de Datadog si su organización tiene habilitadas dichas funciones. Los datos almacenados se conservan durante el período que seleccione durante la configuración y solo son accesibles para las organizaciones de Datadog conectadas a su espacio de trabajo de Slack que hayan habilitado esta función.</p>
<p>Esta autorización se realiza en nombre de su organización y cubre a todos los usuarios en el espacio de trabajo de Slack conectado cuyos mensajes aparecen en canales donde la aplicación de Datadog está presente. Datadog recomienda que los administradores notifiquen a los usuarios del espacio de trabajo que esta función está habilitada. Para obtener información sobre la configuración de retención, los derechos de eliminación y detalles adicionales, consulte la sección <a href="#retention-and-data-deletion">Retención y eliminación de datos</a>.</p>
</div>

Los canales elegibles son todos aquellos en los que la aplicación de Datadog es miembro, excepto los enumerados en la sección [Datos excluidos](#excluded-data). El almacenamiento de mensajes se aplica a todos los canales elegibles. No puede habilitarlo por canal ni por producto. Para habilitarlo se requiere el permiso `Integrations Manage`, además de acceso de **Editor** si [Granular Access Control][3] restringe el espacio de trabajo.

1. Vaya al [mosaico de integración de Slack][1] y seleccione la pestaña **Channels**.
2. Seleccione su espacio de trabajo de Slack.
3. En **Store Slack messages in Datadog**, active **Store messages and reactions**. Si se le solicita, haga clic en **Reauthorize the Slack integration** y apruebe los alcances opcionales del token del bot (`channels:history`, `groups:history` y `reactions:read`) en Slack.
4. En **Retain Slack messages for**, elija un período de retención (**30 days** de forma predeterminada). Para conocer las opciones y el comportamiento disponibles, consulte la sección [Períodos de retención](#retention-periods).
5. Revise el aviso de autorización, elija cómo notificar a los miembros existentes del espacio de trabajo y confirme:

| Opción de notificación | Comportamiento |
| ------------------- | -------- |
| **Send a private message to every member in channels where the Datadog app is present** | Envía mensajes directos a cada miembro del espacio de trabajo que comparte un canal elegible con la aplicación de Datadog. Los mensajes directos se envían de forma asíncrona, por lo que los usuarios en espacios de trabajo grandes pueden experimentar un retraso. |
| **Post a message in a single channel** | Publica el aviso en un canal no archivado que usted seleccione y en el que la aplicación de Datadog ya esté presente. Datadog no se une al canal automáticamente y los usuarios fuera de ese canal no reciben este aviso inicial. |
| **Don't send a notification** | Habilita el almacenamiento sin un anuncio inicial. Los avisos continuos de unión a canales, unión de miembros y App Home siguen aplicándose. Para obtener más detalles, consulte la sección [Por qué recibió una notificación](#why-you-received-a-notification). |

## Retención y eliminación de datos {#retention-and-data-deletion}

### Períodos de retención {#retention-periods}

Los administradores establecen la retención por organización de Datadog y espacio de trabajo de Slack en el [mosaico de integración de Slack][1]: **30 days** (predeterminado), **90 days**, **1 year** o **Indefinite** (se conserva hasta que se deshabilita el almacenamiento, se elimina el espacio de trabajo o se borra la organización de Datadog).

La retención es independiente de la configuración de retención del espacio de trabajo de Slack, y cada organización de Datadog conectada la administra por separado. Después de que un mensaje supera su período de retención, Datadog lo pone en cola para su eliminación y lo elimina automáticamente, generalmente dentro de las 24 horas.

La actualización del período de retención se aplica tanto a los mensajes nuevos como a los almacenados anteriormente. Datadog pone en cola automáticamente para su eliminación los mensajes cuya antigüedad supera el nuevo período de retención. Datadog también registra los cambios en la configuración de almacenamiento de mensajes y los períodos de retención en [Datadog Audit Trail][4]. Otras funciones de Datadog (como la sincronización de la línea de tiempo de Incident Management) siguen sus propias políticas de retención.

### Deshabilitar el almacenamiento de mensajes {#disable-message-storage}

Deshabilitar el almacenamiento detiene la nueva ingesta y elimina permanentemente el acceso de su organización de Datadog a los mensajes y reacciones almacenados anteriormente. Si ninguna otra organización de Datadog conectada tiene acceso a esos mensajes, Datadog los elimina permanentemente.

1. Vaya al [mosaico de integración de Slack][1] y seleccione la pestaña **Channels**.
2. Seleccione el espacio de trabajo de Slack.
3. Desactive **Store messages and reactions** y confirme.

### Eliminar datos de usuario de Slack {#delete-slack-user-data}

<div class="alert alert-warning">Al eliminar los datos de usuario de Slack, solo se eliminan los datos del sitio de Datadog (por ejemplo, US1 o EU1) donde envía la solicitud. Si el espacio de trabajo de Slack está conectado a organizaciones de Datadog en otros sitios, envíe la solicitud en cada sitio.</div>

Los administradores pueden eliminar permanentemente todos los mensajes y reacciones almacenados creados por un usuario específico de Slack:

1. Vaya al [mosaico de integración de Slack][1] y seleccione la pestaña **Channels**.
2. Seleccione el espacio de trabajo de Slack.
3. Abra el menú de desbordamiento del espacio de trabajo y seleccione **Delete Slack user data**.
4. Seleccione al usuario de Slack y confirme.

La eliminación es permanente, se registra en [Datadog Audit Trail][4] y elimina todos los mensajes y reacciones almacenados creados por ese usuario en todas las organizaciones de Datadog conectadas al espacio de trabajo en el sitio de Datadog actual. Los mensajes, respuestas y reacciones de otros usuarios no se ven afectados. La eliminación de datos almacenados previamente no impide que Datadog almacene los futuros mensajes y reacciones de ese usuario en los canales donde la aplicación de Datadog esté presente.

### Eliminación de espacio de trabajo, desinstalación de la aplicación y eliminación de la organización {#workspace-removal-app-uninstall-and-organization-deletion}

Eliminar un espacio de trabajo del mosaico de integración de Slack, desinstalar la aplicación de Slack de Datadog o eliminar una organización de Datadog detiene la nueva ingesta, deshabilita el consentimiento de almacenamiento de mensajes de Slack de esa organización y elimina permanentemente su acceso a los mensajes y reacciones almacenados. Si ninguna otra organización de Datadog conectada tiene acceso a esos mensajes, Datadog los elimina permanentemente. Para solicitudes de eliminación fuera de los controles de autoservicio (como eliminar mensajes almacenados para un canal específico), comuníquese con [Datadog Support][5].

## Por qué recibió una notificación {#why-you-received-a-notification}

El administrador de su organización habilitó el almacenamiento de mensajes de Slack para una organización de Datadog conectada a su espacio de trabajo de Slack. Mientras el almacenamiento esté activo, Datadog publica avisos informativos en Slack:

- En un canal cuando la aplicación de Datadog se une a él.
- Como un mensaje efímero visible solo para usted cuando se une a un canal con la aplicación de Datadog.
- Como un banner en Datadog App Home de cualquier organización de Datadog conectada que tenga habilitado el almacenamiento.
- Opcionalmente, en un canal de anuncios o en mensajes directos cuando un administrador habilita el almacenamiento.

### Opciones para los usuarios de Slack {#options-for-slack-users}

- Elimine la aplicación de Datadog de un canal en Slack para dejar de almacenar mensajes futuros de ese canal.
- Vea si el almacenamiento está habilitado y verifique el período de retención en el [mosaico de integración de Slack][1] (requiere el permiso `Integrations Read`).
- Comuníquese con su administrador de Datadog para solicitar la eliminación de sus mensajes y reacciones de Slack almacenados en Datadog.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/integrations/slack
[2]: /es/security/sensitive_data_scanner/
[3]: /es/account_management/rbac/granular_access/
[4]: /es/account_management/audit_trail/
[5]: /es/help/