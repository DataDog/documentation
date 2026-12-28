---
description: Revise los resúmenes de reuniones de IA, vea las transcripciones de reuniones
  en vivo y vuelva a invitar a Datadog Transcriber durante un incidente.
further_reading:
- link: /incident_response/incident_management/investigate/incident_ai
  tag: Documentación
  text: Obtenga más información sobre Incident AI
- link: /incident_response/incident_management/investigate/timeline
  tag: Documentación
  text: Obtenga más información sobre la línea de tiempo del incidente
title: Resúmenes y transcripciones de reuniones
---
{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Los resúmenes de reuniones y las transcripciones de reuniones en vivo no están disponibles para su sitio de Datadog seleccionado ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

Incident AI admite tres plataformas de reuniones: [Zoom][1], [Google Meet][2] y [Microsoft Teams][3]. Para las reuniones de incidentes en estas plataformas, Incident AI puede resumir y transcribir la conversación:

- **Resúmenes de reuniones**: Resúmenes generados por IA de la llamada, publicados en la línea de tiempo del incidente y en el canal de chat. Los resúmenes se publican periódicamente durante la reunión y nuevamente cuando esta finaliza.
- **Transcripciones de reuniones en vivo**: Una transcripción sin editar de la llamada, guardada en un notebook de Datadog que se actualiza durante la reunión. La transcripción proporciona a los respondedores un registro de la conversación, e Incident AI puede usarla durante las investigaciones.

{{< img src="/incident_response/incident_management/investigate/meeting_summaries_transcripts.png" alt="Configuración de la integración de Zoom con los interruptores Generate AI meeting summaries y Generate meeting transcripts activados." caption="Configuración de resúmenes y transcripciones de reuniones para Zoom. Google Meet y Microsoft Teams utilizan la misma configuración." style="width:100%;" >}}

Las transcripciones de reuniones en vivo son una adición opcional a los resúmenes de reuniones. Para configurar cualquiera de las funciones, consulte la página de integración de su plataforma de reuniones.

Los cambios de configuración se aplican solo a las grabaciones que comienzan después de que usted guarde. No afectan a las grabaciones en curso ni crean notebooks para grabaciones anteriores. Desactivar **Generate meeting transcripts** deja habilitados los resúmenes de reuniones. Desactivar **Generate AI meeting summaries** también desactiva **Generate meeting transcripts**.

Ambas funciones utilizan Datadog Transcriber. Cuando comienza una reunión vinculada a un incidente, Datadog Transcriber intenta unirse a la reunión. Unirse puede tomar de 10 a 30 segundos. Si la reunión tiene un lobby o sala de espera, un participante debe admitir a Datadog Transcriber antes de que pueda comenzar la transcripción. De forma predeterminada, Incident AI no resume las reuniones de incidentes privados.

## Resúmenes de reuniones {#meeting-summaries}

Después de que Datadog Transcriber se une, publica resúmenes en vivo periódicamente en las siguientes ubicaciones durante la reunión:

- La **línea de tiempo del incidente**, bajo una entrada de **Resumen de reunión**.
- El **canal de chat de incidentes**, tanto en el hilo de la tarjeta de la reunión como en un mensaje al canal.

Cuando termina la reunión, Datadog Transcriber publica un resumen final en las mismas ubicaciones.

Después de que se publica un resumen, puede aprobarlo, editar su texto o rechazarlo. Puede realizar estas acciones desde la línea de tiempo del incidente en Datadog o desde el canal de chat del incidente si el resumen se transmitió allí.

Para revisar un resumen desde la línea de tiempo del incidente:

1. Abra el incidente en Datadog y busque la entrada **Meeting Summary** en la línea de tiempo.
2. Haga clic en el icono de marca de verificación para aprobar el resumen, en el icono de lápiz para editar su texto o en el icono de rechazar para eliminarlo de la línea de tiempo.

Cuando un usuario aprueba o edita un resumen, Datadog registra quién lo hizo. Después de editar un resumen, no se puede aprobar; la versión editada tiene prioridad. Rechazar un resumen lo elimina de la línea de tiempo del incidente para todos y oculta su contenido en los canales de chat conectados. Datadog solicita confirmación antes de rechazar, ya que esa acción no se puede deshacer.

Si el resumen se transmitió al canal de chat del incidente, utilice los botones **Approve**, **Edit** o **Reject summary** en el mensaje.

## Transcripciones de reuniones en vivo {#live-meeting-transcripts}

Las transcripciones de reuniones en vivo guardan la conversación de una reunión de incidente en un notebook de Datadog, con los nombres de los oradores y las marcas de tiempo en su zona horaria. El notebook se actualiza durante la reunión y permanece disponible después.

### Ver una transcripción {#view-a-transcript}

Después de que comience la grabación, abra el notebook de transcripción desde cualquiera de estas ubicaciones:

- La entrada **Meeting Transcript** en la línea de tiempo del incidente.
- La acción **View Transcript** de la reunión vinculada.
- El enlace a la transcripción en el hilo de la tarjeta de reunión del canal de Slack del incidente.

El notebook incluye una tarjeta de incidente, un enlace para unirse a la reunión y una sección para cada sesión de grabación. Incluye solo lo que se dijo mientras el transcriptor de Datadog estaba grabando.

Cuando termina la grabación, Datadog finaliza la transcripción y la entrada de la línea de tiempo cambia de **LIVE** a **ENDED**. Si vuelve a invitar a Datadog Transcriber, Datadog añade una sesión al mismo notebook y reutiliza la entrada de la línea de tiempo de la reunión. Las sesiones anteriores se conservan.

### Acceso al notebook de transcripción {#transcript-notebook-access}

Datadog establece el acceso al notebook de transcripción según la visibilidad del incidente y la lista de respondedores, y actualiza el acceso cuando cualquiera de estos cambia. Por ejemplo, si un incidente visible para la organización se vuelve privado, el acceso se limita a los respondedores del incidente. Un respondedor que pierde el acceso a un incidente también pierde el acceso a su transcripción, la cual puede contener información confidencial.

La siguiente tabla muestra quién tiene acceso al notebook de transcripción:

| Visibilidad del incidente | Mientras cualquier grabación esté activa | Después de que todas las grabaciones terminen |
| --- | --- | --- |
| Visible para la organización | Los miembros de la organización reciben acceso de Viewer. | Los miembros de la organización reciben acceso de Editor. |
| Privado | Los respondedores del incidente reciben acceso de Viewer. | Los respondedores del incidente reciben acceso de Editor. |

Volver a invitar a Datadog Transcriber restablece el acceso de Viewer al notebook hasta que finaliza la grabación. Las actualizaciones de acceso pueden tardar en aparecer.

## Retención y eliminación {#retention-and-deletion}

<div class="alert alert-info">Cuando los resúmenes de reuniones están habilitados, un <a href="https://www.datadoghq.com/legal/subprocessors/">subprocesador</a> de Datadog graba y transcribe el audio de la reunión. Después de un periodo de retención de 7 días, el subprocesador elimina automáticamente los datos que conserva. Este periodo de retención no se aplica a las transcripciones de reuniones en vivo, las cuales permanecen en su notebook de Datadog mientras el notebook exista.</div>

Para eliminar los resúmenes y transcripciones de reuniones:

- **Resúmenes de reuniones**: Rechace el resumen. Para conocer los pasos, consulte la sección [Resúmenes de reuniones](#meeting-summaries).
- **Transcripciones de reuniones en vivo**: Elimine el notebook de transcripción o elimine el incidente, lo cual también elimina sus notebooks de transcripción asociados.

**Nota**: Si elimina un notebook durante la grabación, las actualizaciones de ese notebook se detienen y Datadog no lo vuelve a crear para esa grabación. Datadog Transcriber permanece en la reunión.

## Volver a invitar a Datadog Transcriber {#re-invite-the-datadog-transcriber}

Volver a invitar requiere permiso para editar el incidente y, para organizaciones con facturación basada en puestos, un [puesto de Incident Management o Incident Response][4]. Volver a invitar no anula las condiciones que impiden la generación de resúmenes, incluida la exclusión predeterminada para incidentes privados.

Si Datadog Transcriber abandona una reunión, vuelva a invitarlo a la misma reunión vinculada para reanudar la generación de resúmenes y la transcripción:

1. Abra el incidente en Datadog.
2. En el encabezado del incidente, abra el menú de la reunión vinculada.
3. Haga clic en **Add Transcriber** (el icono del robot) junto a la reunión.
4. Si es necesario, admita a Datadog Transcriber desde el vestíbulo o la sala de espera de la reunión para que pueda comenzar la transcripción.

El icono del robot muestra si el transcriptor se está uniendo o si ya está en la reunión. Si no puede agregar al transcriptor, coloque el cursor sobre el icono para ver el motivo.

También puede aparecer un aviso para volver a invitar en el hilo de la tarjeta de reunión de Slack o Microsoft Teams del incidente después de que el transcriptor se retire. Esto puede suceder si se agota el tiempo de espera para admitir al transcriptor o para que lleguen los participantes, después de que todos abandonan la reunión o cuando alguien elimina al transcriptor. Seleccione **Sí** para volver a invitar al transcriptor o **No** para descartar el aviso.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/incident_response/incident_management/setup_and_configuration/integrations/zoom_integration/#meeting-summaries
[2]: /es/incident_response/incident_management/setup_and_configuration/integrations/google_meet/#meeting-summaries
[3]: /es/incident_response/incident_management/setup_and_configuration/integrations/microsoft_teams/#meeting-summaries
[4]: /es/account_management/billing/incident_response/#allocate-seats