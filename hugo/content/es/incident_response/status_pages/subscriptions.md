---
description: Permita que los visitantes se suscriban a las actualizaciones de la página
  de estado por correo electrónico, Slack, Microsoft Teams, webhook o mediante una
  fuente RSS o Atom, y gestione a los suscriptores.
further_reading:
- link: /incident_response/status_pages/
  tag: Documentación
  text: Datadog Status Pages
- link: /events/
  tag: Documentación
  text: Event Management
- link: /incident_response/on-call/
  tag: Documentación
  text: Datadog On-Call
title: Suscripciones
---
Los visitantes de la página de estado pueden suscribirse a las actualizaciones por correo electrónico, Slack, Microsoft Teams, webhook o mediante una fuente RSS o Atom. Cada tipo de suscripción se activa o desactiva de forma independiente para cada página de estado. Cuando se publica un aviso o un mantenimiento programado con **Notify subscribers** habilitado, los suscriptores por correo electrónico, Slack, Microsoft Teams y webhook reciben actualizaciones de los componentes que siguen.

Cuando hay más de un tipo de suscripción habilitado, al hacer clic en **Subscribe** en la página publicada se abre un modal con una pestaña para cada tipo habilitado.

## Suscripciones por correo electrónico {#email-subscriptions}

Las suscripciones por correo electrónico en las páginas de estado son de **doble aceptación**. Después de ingresar un correo electrónico para suscribirse, los usuarios reciben un correo de confirmación y deben hacer clic en el enlace de confirmación para activar su suscripción. Durante este proceso, los usuarios pueden elegir recibir notificaciones para toda la página de estado o seleccionar componentes específicos que deseen hacer un seguimiento. Se puede configurar una zona horaria preferida para el formato de marca de tiempo dentro de las notificaciones. Los usuarios pueden administrar sus preferencias y actualizar sus suscripciones en cualquier momento a través del enlace de administración de suscripciones incluido en los correos electrónicos de notificación.

Para las páginas de estado **internas**, el proceso de suscripción es el mismo, pero los usuarios deben iniciar sesión en la misma organización de Datadog para confirmar su suscripción y recibir notificaciones.

Para las páginas de estado **privadas**, los visitantes solo pueden suscribirse con una dirección de correo electrónico que coincida con las reglas de correo electrónico de la página.

{{< img src="/incident_response/status_pages/status_pages_subscription_1.png" alt="Captura de pantalla del modal de suscripción de la página de estado con los campos completados" style="width:70%;" >}}

### Habilitar suscripciones por correo electrónico {#enable-email-subscriptions}

Dos configuraciones controlan las suscripciones por correo electrónico:

- **Notify subscribers**: Envía un correo electrónico a todos los suscriptores cuando se publican nuevas actualizaciones. Cuando está desactivado, los avisos siguen enviándose a otros tipos de suscripción, como Slack y Microsoft Teams.
- **Show subscribe option to visitors**: Agrega la opción **Subscribe** a la página publicada.

1. Desde su página de estado, haga clic en **Settings** y luego seleccione **Email** en **Subscriptions**.
2. Habilite **Notify subscribers**.
3. (Opcional) Habilite **Show subscribe option to visitors**. Esta opción requiere **Notify subscribers**.
4. (Opcional) En **Email Header Image**, cargue una imagen para mostrar en la parte superior de los correos electrónicos de notificación.

{{< img src="incident_response/status_pages/status_pages_enable_email.png" alt="Configuración de suscripción por correo electrónico de la página de estado que muestra los interruptores Notify subscribers y Show subscribe option to visitors" style="width:80%;" >}}

Desactive **Show subscribe option to visitors** para controlar quién recibe actualizaciones, por ejemplo, al migrar desde otra página de estado, retirar una página o limitar las actualizaciones a un público específico. Los administradores aún pueden [agregar o importar suscriptores](#add-or-import-subscribers), y los suscriptores existentes seguirán recibiendo notificaciones.

### Agregar o importar suscriptores {#add-or-import-subscribers}

Puede agregar o importar suscriptores antes de publicar su página o habilitar **Notify subscribers**.

1. Desde su página de estado, haga clic en **Settings** y luego seleccione **Email** en **Subscriptions**.
2. En **Email Subscribers**, realice una de las siguientes acciones:
   - Para agregar un suscriptor, haga clic en **Add Subscriber** e ingrese una dirección de correo electrónico.
   - Para importar una lista, haga clic en **Import Subscribers** y cargue un archivo `.txt` con una dirección de correo electrónico por línea. Usted puede importar hasta 1000 suscriptores a la vez.

Los nuevos suscriptores deben confirmar su dirección de correo electrónico antes de recibir notificaciones:

- **Página publicada**: Datadog envía el correo electrónico de confirmación inmediatamente.
- **Página no publicada**: Los suscriptores se guardan como **pending**. Datadog envía el correo electrónico de confirmación cuando usted [publica la página][2].

Anular la publicación de una página no afecta a los suscriptores existentes.

### Configurar un dominio personalizado para el remitente de correo electrónico {#configure-a-custom-email-sender-domain}

De forma predeterminada, los correos electrónicos de suscripción a la página de estado se envían desde una dirección de correo electrónico de Datadog. Para enviar notificaciones desde su propio dominio, configure un servidor SMTP personalizado en la Configuración de la organización.

<div class="alert alert-danger">El <code>org_management</code> permiso es necesario para agregar servidores SMTP en la Configuración de la organización. El <code>status_pages_settings_write</code> Se requiere permiso para seleccionar el dominio del remitente de correo electrónico en una página de estado.</div>

1. Desde su página de estado, haga clic en **Settings** y luego seleccione **Email** en **Subscriptions**.
2. En **Dominio del remitente de correo electrónico**, haga clic en **Configuración de la organización**.
3. En Organization Settings, [agregue y valide un servidor SMTP][1].
4. Regrese a **Settings** de su página de estado, seleccione **Email** en **Subscriptions** y seleccione su servidor SMTP como dominio remitente del correo electrónico.

<div class="alert alert-info">
Si el servidor SMTP seleccionado falla, las notificaciones se envían a los suscriptores a través de <strong>Datadog Default</strong> (<code>no-reply@dtdg.co</code>).
</div>

## Suscripciones de Slack {#slack-subscriptions}

Los visitantes pueden suscribirse a las actualizaciones de la página de estado en Slack a través de la aplicación de Slack **Datadog Status Pages**. Cuando se publica un aviso o un mantenimiento programado con **Notificar a los suscriptores** habilitado, la aplicación publica actualizaciones en cada canal suscrito para los componentes que sigue, utilizando el nombre de su página y el icono de la aplicación de Slack como remitente.

### Habilitar suscripciones de Slack {#enable-slack-subscriptions}

1. Desde su página de estado, haga clic en **Settings** y luego seleccione **Slack** en **Subscriptions**.
2. Habilite **suscripciones de Slack**.
3. (Opcional) En **Icono de la aplicación de Slack**, cargue una imagen para usarla como avatar del remitente en las notificaciones de Slack.

{{< img src="incident_response/status_pages/status_pages_enable_slack.png" alt="Configuración de la página de estado que muestra el interruptor Habilitar suscripciones de Slack y la carga del icono de la aplicación de Slack" style="width:80%;" >}}

Haga clic en **Suscribirse** en la página publicada para abrir un modal con una pestaña para cada tipo de suscripción habilitado.

### Suscribirse en Slack {#subscribe-in-slack}

Desde una página publicada con suscripciones de Slack habilitadas:

1. Haga clic en **Suscribirse** y abra la pestaña **Slack**.
1. (Opcional) Seleccione **Suscribirse a servicios específicos** para elegir componentes individuales, o déjelo sin marcar para seguir toda la página.
1. Haga clic en **Suscribirse mediante Slack**.
   {{< img src="incident_response/status_pages/status_pages_slack_subscription_modal.png" alt="Modal de Suscripción a Actualizaciones con la pestaña de Slack seleccionada y un botón de Suscribirse vía Slack" style="width:70%;" >}}
1. Autorice la aplicación **Datadog Status Pages** para su espacio de trabajo y seleccione el canal para recibir actualizaciones.
   {{< img src="incident_response/status_pages/status_pages_slack_oauth.png" alt="Pantalla de autorización de Slack que otorga a la aplicación Datadog Status Pages acceso a un espacio de trabajo y canal" style="width:70%;" >}}

Después de suscribirse, el canal seleccionado recibe un mensaje de bienvenida confirmando la suscripción.

**Canales privados**: Después de suscribirse, el usuario recibe un mensaje en la pestaña **Mensajes** de la aplicación de Slack solicitándole que invite al bot **Datadog Status Pages** al canal. El bot debe ser invitado antes de que pueda publicar actualizaciones. Los canales de mensajes directos (DM) no son compatibles. En las páginas de estado **internas**, los usuarios deben haber iniciado sesión en la misma organización de Datadog para suscribirse.

### Administrar suscripciones {#manage-subscriptions}

Los suscriptores pueden cambiar los componentes que siguen o cancelar la suscripción en cualquier momento desde el enlace **Administrar preferencias** en cualquier notificación de Slack.

Los propietarios de la página de estado pueden revisar a los suscriptores en la configuración de la página de estado, la cual enumera los espacios de trabajo y canales de Slack suscritos. Eliminar un espacio de trabajo cancela la suscripción de todos sus canales de la página.

## Suscripciones de Microsoft Teams {#microsoft-teams-subscriptions}

Los visitantes pueden suscribir un canal de Microsoft Teams a las actualizaciones de la página de estado a través de un flujo de trabajo de Teams. Cuando se publica un aviso o un mantenimiento programado con **Notify subscribers** habilitado, Datadog publica una Adaptive Card en cada canal suscrito para los componentes que sigue.

### Habilitar suscripciones de Microsoft Teams {#enable-microsoft-teams-subscriptions}

1. Desde su página de estado, haga clic en **Configuración**, luego seleccione **Microsoft Teams** en **Suscripciones**.
1. Active el interruptor **Enable Microsoft Teams subscriptions**.
1. Haga clic en **Guardar**.

{{< img src="incident_response/status_pages/status_pages_enable_microsoft_teams.png" alt="Configuración de la página de estado que muestra el interruptor Enable Microsoft Teams subscriptions" style="width:80%;" >}}

Haga clic en **Suscribirse** en la página publicada para abrir un modal con una pestaña para cada tipo de suscripción habilitado. Desactive **Enable Microsoft Teams subscriptions** para eliminar la pestaña **Microsoft Teams** y dejar de enviar notificaciones de Microsoft Teams.

### Suscribirse en Microsoft Teams {#subscribe-in-microsoft-teams}

Las suscripciones de Microsoft Teams utilizan una URL de webhook de flujo de trabajo del canal que recibe las actualizaciones. Primero cree la URL en Microsoft Teams:

1. En Microsoft Teams, abra el canal que debe recibir las actualizaciones.
1. Haga clic en el menú **More options** (`...`) del canal, seleccione **Workflows** y busque la plantilla **Send webhook alerts to**, que lleva el nombre del canal (por ejemplo, **Send webhook alerts to devops**).
1. Seleccione el equipo y el canal, siga las instrucciones para crear el flujo de trabajo y luego copie la URL del webhook.
   {{< img src="incident_response/status_pages/status_pages_microsoft_teams_workflow_config.png" alt="Configuración del flujo de trabajo Send webhook alerts de Microsoft Teams con los campos de equipo y canal" style="width:80%;" >}}

Luego, desde una página publicada con las suscripciones de Microsoft Teams habilitadas:

1. Haga clic en **Subscribe** y abra la pestaña **Microsoft Teams**.
1. En **Microsoft Teams URL**, pegue la URL del webhook del flujo de trabajo. Por ejemplo:

   ```text
   https://default0a1b2c3d4e5f.0a.environment.api.powerplatform.com:443/powerautomate/automations/direct/cu/01/workflows/0123456789abcdef0123456789abcdef/triggers/manual/paths/invoke?api-version=1&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=EXAMPLE_SIGNATURE
   ```

1. (Opcional) Seleccione **Suscribirse a servicios específicos** para elegir componentes individuales, o déjelo sin marcar para seguir toda la página.
1. Haga clic en **Subscribe**.
   {{< img src="incident_response/status_pages/status_pages_microsoft_teams_subscription_modal.png" alt="Modal Subscribe to Updates con la pestaña Microsoft Teams seleccionada, un campo Microsoft Teams URL y un botón Subscribe" style="width:70%;" >}}

Después de suscribirse, aparece un mensaje de confirmación.

La URL debe usar HTTPS y ser una URL de flujo de trabajo de Power Automate, con un servidor que termine en `.logic.azure.com` o `.environment.api.powerplatform.com`. El botón **Subscribe** permanece deshabilitado hasta que la URL sea válida. Una URL solo puede suscribirse a una página una vez. En las páginas de estado **internas**, los usuarios deben haber iniciado sesión en la misma organización de Datadog para suscribirse.

### Notifications {#notifications}

Cada notificación de Microsoft Teams es una Adaptive Card que incluye:

- El nombre de la página y el título del aviso vinculado al aviso en su página de estado, seguido del tipo de evento: **New Degradation**, **Degradation Updated**, **Scheduled Maintenance**, **Maintenance Schedule Changed**, **Maintenance Canceled** o **Maintenance Updated**.
- El mensaje de la actualización, si existe alguno.
- El **Status** del aviso. Para las ventanas de mantenimiento, la tarjeta también muestra las horas de **Start** y **End**, y las horas anteriores cuando se reprograma una ventana.
- Una lista de **Components Impacted**. Cada componente muestra su estado, excepto en las notificaciones de mantenimiento programado, que solo enumeran los nombres de los componentes. Las listas largas se acortan con una fila de **+N more**.
Botones de - **Manage subscription** y **Unsubscribe**.

Solo las suscripciones **Active** reciben notificaciones.

### Manage subscriptions {#manage-subscriptions-1}

Los suscriptores pueden cambiar los componentes que siguen o cancelar la suscripción en cualquier momento con los botones **Manage subscription** y **Unsubscribe** en cualquier notificación.

Los propietarios de la página de estado pueden revisar a los suscriptores en la configuración de la página de estado. Para una página publicada, la lista de **Microsoft Teams Subscribers** muestra la URL, los componentes, la fecha de suscripción y el estado de cada suscripción, y se puede filtrar por estado. Pase el cursor sobre una URL truncada para ver el valor completo. Para eliminar suscriptores, seleccione una o más filas y haga clic en **Unsubscribe**.

Una suscripción está **Active** mientras Datadog le envía actualizaciones. Si Datadog no puede enviar actualizaciones a la URL, por ejemplo, porque el flujo de trabajo se eliminó o se desactivó, la suscripción se marca como **Undeliverable** y deja de recibir actualizaciones. Para reanudar las actualizaciones, elimine la suscripción de la lista y luego suscríbase de nuevo con una URL que funcione.

## Suscripciones de webhook {#webhook-subscriptions}

Los visitantes pueden suscribir un punto de conexión HTTPS a las actualizaciones de la página de estado, por ejemplo, para enviarlas a sus propias herramientas o a Datadog Event Management (consulte [Enviar actualizaciones a Datadog](#send-updates-to-datadog)). Datadog envía una solicitud JSON `POST` al punto de conexión por cada actualización de los componentes que sigue.

### Habilitar suscripciones de webhook {#enable-webhook-subscriptions}

1. Desde su página de estado, haga clic en **Settings** y luego seleccione **Webhook** en **Subscriptions**.
1. Active el interruptor **Enable webhook subscriptions**.
1. Haga clic en **Guardar**.

### Suscribirse con un webhook {#subscribe-with-a-webhook}

Desde una página publicada con suscripciones de webhook habilitadas:

1. Haga clic en **Subscribe** y abra la pestaña **Webhook**.
1. En **Webhook URL**, ingrese la URL del punto de conexión. Debe usar HTTPS y resolverse a una dirección pública.
1. En **Email Address**, ingrese una dirección de correo electrónico para confirmar la suscripción y recibir alertas si no se pueden entregar las actualizaciones. En páginas de estado **privadas**, la dirección debe coincidir con las reglas de correo electrónico de la página.
1. (Opcional) Seleccione **Suscribirse a servicios específicos** para elegir componentes individuales, o déjelo sin marcar para seguir toda la página.
1. Haga clic en **Subscribe** y luego haga clic en el enlace de confirmación enviado a la dirección de correo electrónico. Las actualizaciones comienzan después de que se confirma la suscripción.

Solo se puede suscribir una URL a una página una vez. Las URL de flujo de trabajo de Microsoft Teams no se aceptan. Use [suscripciones de Microsoft Teams](#microsoft-teams-subscriptions) en su lugar. En las páginas de estado **internas**, los usuarios deben haber iniciado sesión en la misma organización de Datadog para suscribirse.

### Enviar actualizaciones a Datadog {#send-updates-to-datadog}

Para realizar un seguimiento de las degradaciones y el mantenimiento de una página de estado en [Event Management][4], suscríbase a la página con un webhook que apunte a su URL de ingesta de Event Management. Puede suscribirse a cualquier página de estado que tenga habilitadas las suscripciones por webhook, incluidas las páginas de estado alojadas por otras organizaciones. Los eventos van a la organización que posee la clave de API en la URL.

Utilice esta URL como la **Webhook URL**:

```text
https://event-management-intake.<DATADOG_SITE>/api/v2/events/webhook?dd-api-key=<DATADOG_API_KEY>&integration_id=status-pages
```

- `<DATADOG_SITE>`: Su [sitio de Datadog][5], por ejemplo, `datadoghq.com`.
- `<DATADOG_API_KEY>`: Una [clave de API][6] de la organización de Datadog que recibe los eventos. Si la clave se revoca, las entregas fallan y, después de tres fallos consecutivos, la suscripción se marca como **Undeliverable** (consulte [Entrega y reintentos](#delivery-and-retries)).

Para enviar Pages a un Team de [Datadog On-Call][7], agregue `&oncall_team=<TEAM_HANDLE>` a la URL, donde `<TEAM_HANDLE>` es el identificador del Team. Los eventos con un estado `error` o `warn` envían una Page al Team. Los eventos con un estado `ok`, como una degradación resuelta o un mantenimiento programado en cualquier etapa, no envían una Page: resuelven las Pages abiertas del Team para el mismo aviso. Para limitar las Pages a los componentes que posee el Team, seleccione **Subscribe to specific services**.

Los eventos con `source:status_pages` aparecen en el [Event Explorer][8] a los pocos minutos de cada actualización. Para verificar la configuración, publique un aviso de prueba con **Notify subscribers** habilitado en una página de estado de prueba dedicada. En una página activa, el aviso de prueba llega a todos los suscriptores de correo electrónico, Slack, Microsoft Teams y webhook.

Cada evento:

- Utiliza el título del aviso como su título y el mensaje de actualización como su mensaje.
- Enlaza al aviso en la página de estado.
- Está etiquetado con `status_page_id`, `status_page_notice_id`, `status_page_notice_type` y `status_page_component:<COMPONENT_NAME>` para cada componente afectado.
- Comparte una clave de agregación con los otros eventos para el mismo aviso, por lo que Event Management agrupa todas las actualizaciones de un aviso.

El estado del evento depende de la actualización:

| Actualización | Estado del evento |
| ------ | ------------ |
| Degradación con un componente en `partial_outage` o `major_outage` | `error` |
| Actualización de degradación donde todos los componentes listados están `operational` | `ok` |
| Cualquier otra degradación abierta, por ejemplo, una cuyos componentes son solo `degraded`, o una nueva cuyos componentes son todos `operational` | `warn` |
| Degradación resuelta | `ok` |
| Mantenimiento programado, en cualquier etapa | `ok` |

### Carga útil del webhook {#webhook-payload}

Por ejemplo, una nueva degradación envía:

```json
{
  "event_type": "degradation.created",
  "event_timestamp": "2026-10-19T14:05:00Z",
  "page": {
    "id": "7c1f0e52-3b4a-4d8e-9a61-2f5d8b0c4e17",
    "name": "Acme Status",
    "url": "https://status.acme.com"
  },
  "notice": {
    "id": "b3a9d6f4-81c2-4e0b-a7d5-9c64e1f2a038",
    "type": "degradation",
    "title": "Elevated API error rates",
    "status": "investigating",
    "description": "We are seeing elevated error rates on the public API. We are investigating.",
    "components_affected": [
      {
        "id": "0d8f2c63-a1e4-4b97-9c35-6e7a4b1d8f20",
        "name": "API",
        "status": "partial_outage"
      }
    ],
    "published_at": "2026-10-19T14:05:00Z"
  },
  "manage_url": "https://status.acme.com/subscriptions/manage#<TOKEN>",
  "unsubscribe_url": "https://status.acme.com/subscriptions/unsubscribe#<TOKEN>"
}
```

| Campo | Descripción |
| ----- | ----------- |
| `event_type` | `degradation.created`, `degradation.updated`, `degradation.resolved`, `maintenance.scheduled`, `maintenance.updated`, `maintenance.schedule_changed`, `maintenance.canceled` o `maintenance.completed`. |
| `event_timestamp` | Cuándo se cambió el aviso por última vez. |
| `page` | La página de estado `id`, `name` y `url`. |
| `notice.type` | `degradation` o `maintenance`. |
| `notice.status` | Para degradaciones: `investigating`, `identified`, `monitoring` o `resolved`. Para mantenimiento: `scheduled`, `in_progress`, `completed` o `canceled`. |
| `notice.description` | El mensaje de la actualización. Se omite cuando la actualización no tiene mensaje. |
| `notice.components_affected` | `id`, `name` y `status` de cada componente afectado: `operational`, `degraded`, `partial_outage`, `major_outage` o `maintenance`. |
| `notice.start`, `notice.end` | Solo mantenimiento. La ventana programada. |
| `notice.previous_start`, solo `notice.previous_end` | `maintenance.schedule_changed`. La ventana antes de que se moviera. |
| `notice.published_at` | Cuando se publicó el aviso por primera vez. |
| `manage_url`, `unsubscribe_url` | Enlaces para cambiar los componentes seguidos o cancelar la suscripción. Cualquier persona con estos enlaces puede administrar la suscripción, así que no los guarde donde otros puedan leerlos. |

### Entrega y reintentos {#delivery-and-retries}

Los Webhooks se envían desde su sitio de Datadog. Si el punto de conexión de un suscriptor restringe el tráfico entrante por dirección IP, debe agregar a la allowlist las direcciones enumeradas en `webhooks` en `https://ip-ranges.`{{< region-param key="dd_site" code="true" >}}.

Las solicitudes tienen un encabezado `Content-Type: application/json`. Una entrega se realiza correctamente cuando el punto de conexión devuelve una respuesta `2xx` en un plazo de 10 segundos. Los timeouts y las respuestas `5xx` se reintentan con backoff. Otras respuestas, como `4xx`, no se reintentan.

Después de tres entregas fallidas consecutivas, la suscripción se marca como **Undeliverable**, deja de recibir actualizaciones y Datadog envía un correo electrónico a la dirección de correo de la suscripción. Para reanudar las actualizaciones, corrija el punto de conexión y luego suscríbase de nuevo con la misma URL.

### Administrar suscripciones {#manage-subscriptions-2}

Los propietarios de la página de estado pueden revisar a los suscriptores en **Settings** > **Subscriptions** > **Webhook**. La lista muestra la URL, los componentes, la fecha de suscripción y el estado de cada suscripción (**Active** o **Undeliverable**). Para eliminar suscriptores, seleccione una o más filas y haga clic en **Unsubscribe**.

## Feeds RSS y Atom {#rss-and-atom-feeds}

Las páginas de estado públicas pueden publicar su historial de avisos como un feed RSS 2.0 o Atom. Los visitantes se suscriben en cualquier lector de feeds y reciben nuevos avisos y actualizaciones.

Los feeds solo están disponibles en páginas de estado públicas.

### Habilitar feeds {#enable-feeds}

1. Desde su página de estado, haga clic en **Settings**, luego seleccione **RSS** en **Subscriptions**.
1. Habilite **RSS feed**.
1. Haga clic en **Guardar configuración**.

### URLs de feed {#feed-urls}

Después de publicar la página, sus feeds se sirven en las siguientes rutas:

| Feed | URL |
| ---- | --- |
| RSS 2.0 | `https://<prefix>.statuspage.datadoghq.com/history.rss` |
| Atom | `https://<prefix>.statuspage.datadoghq.com/history.atom` |

Si [configura un dominio personalizado][3], los feeds también se sirven desde ese dominio; por ejemplo, `https://status.acme.com/history.rss`, donde `status.acme.com` es el dominio personalizado configurado.

Cada entrada del feed corresponde a un aviso publicado en la página e incluye el título del aviso, el estado, el mensaje y la hora en que se publicó la actualización. Los avisos resueltos permanecen en el feed como parte del historial de la página. Se muestran los últimos 20 avisos en el feed.

**Nota**: Los feeds no requieren autenticación. Cualquier persona que pueda ver la página de estado puede leer su feed.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/account_management/org_settings/smtp_configuration
[2]: /es/incident_response/status_pages/#publish-your-status-page
[3]: /es/incident_response/status_pages/#set-a-custom-domain
[4]: /es/events/
[5]: /es/getting_started/site/
[6]: https://app.datadoghq.com/organization-settings/api-keys
[7]: /es/incident_response/on-call/
[8]: https://app.datadoghq.com/event/explorer?query=source%3Astatus_pages