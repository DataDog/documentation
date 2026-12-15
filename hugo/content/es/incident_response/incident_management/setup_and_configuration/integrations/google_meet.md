---
description: Cree reuniones de Google Meet para incidentes de Datadog con un solo
  clic o automáticamente, y genere resúmenes de reuniones con IA y notebooks de transcripciones
  en vivo.
further_reading:
- link: /incident_response/incident_management/setup_and_configuration/integrations
  tag: Documentación
  text: Configuración de Integrations de incidentes
- link: /integrations/google-meet-incident-management/
  tag: Documentación
  text: Integración de Google Meet con Incident Management
- link: /incident_response/incident_management/investigate/meeting_summaries_and_transcripts
  tag: Documentación
  text: Resúmenes y transcripciones de reuniones
title: Integre Google Meet con Datadog Incident Management
---
## Descripción general {#overview}

La integración de Google Meet para Datadog Incident Management permite que su equipo inicie una reunión de Google Meet para un incidente. Puede crear reuniones con un solo clic o automáticamente, según los criterios que defina. También puede generar notebooks de transcripciones en vivo y resúmenes con IA de las reuniones de Google Meet de incidentes.

## Requisitos previos {#prerequisites}

Para usar las funciones de Google Meet de Incident Management, primero debe [instalar la integración de Google Meet para Incident Management][1].

Después de la instalación, vaya a **[Incident Response > Incident Management > Settings > Integrations][2]** para configurar las funciones de Google Meet para Incident Management.

## Reuniones de Google Meet {#google-meet-meetings}

### Creación de reuniones con un solo clic {#one-click-meeting-creation}

Para habilitar las reuniones de Google Meet con un solo clic para incidentes:

1. Vaya a [**Settings > Integrations**][2] y seleccione **Google Meet**.
2. Active **Enable Google Meet creation**.
3. Guarde su configuración.

Después de habilitar las reuniones de Google Meet con un solo clic, inicie una reunión haciendo clic en **Start Google Meet** desde el encabezado del incidente. Se le redirige para unirse a la reunión a través del navegador.

### Creación automática de reuniones {#automatic-meeting-creation}

Para habilitar las reuniones automáticas de Google Meet basadas en criterios para incidentes:

1. Vaya a [**Settings > Integrations**][2] y seleccione **Google Meet**.
2. Active **Enable Google Meet creation**.
   1. Active **Automatically create Google Meet meetings**.
   2. (Opcional) Especifique los criterios del incidente que activan la creación de una reunión de Google Meet. Si deja los criterios en blanco, cualquier cambio en un incidente sin una reunión de Google Meet existente crea una reunión de Google Meet.
3. Guarde su configuración.

### Marcador de Slack {#slack-bookmark}

Para agregar la reunión de Google Meet del incidente a los marcadores del canal de Slack del incidente:

1. Vaya a [**Settings > Integrations**][2] y seleccione **Slack**.
2. Active **Add important links to the incident channel's bookmarks**.
3. Guarde su configuración.

Si el incidente tiene un canal de Slack, Datadog agrega un marcador para la reunión de Google Meet a ese canal.

Para obtener más funciones de Slack, consulte [Integrar Slack con Datadog Incident Management][3].

### Resúmenes y transcripciones de reuniones {#meeting-summaries}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Los resúmenes de reuniones y las transcripciones de reuniones en vivo no están disponibles para su sitio de Datadog seleccionado ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

Incident AI puede generar resúmenes de reuniones de Google Meet de incidentes y, opcionalmente, guardar transcripciones de reuniones en vivo en notebooks de Datadog.

<div class="alert alert-info">Cuando los resúmenes de reuniones están habilitados, un <a href="https://www.datadoghq.com/legal/subprocessors/">subprocesador</a> de Datadog graba y transcribe el audio de la reunión. Para obtener detalles sobre la retención, consulte <a href="/incident_response/incident_management/investigate/meeting_summaries_and_transcripts/#retention-and-deletion">Retención y eliminación</a> en Resúmenes y transcripciones de reuniones.</div>

#### Requisitos previos para los resúmenes y transcripciones de reuniones {#prerequisites-for-meeting-summaries-and-transcripts}

- Las funciones de IA deben estar habilitadas para su organización.
- Debe utilizar una cuenta con permiso para editar la configuración de incidentes.

**Nota**: Si la configuración **Generate meeting transcripts** no está disponible, comuníquese con [Datadog Support][4].

#### Habilitar resúmenes y transcripciones de reuniones {#enable-meeting-summaries-and-transcripts}

Para habilitar los resúmenes y las transcripciones de las reuniones de Google Meet para incidentes:

1. Vaya a [**Settings > Integrations**][2] y seleccione **Google Meet**.
2. Active **Enable Google Meet creation**.
3. Active **Generate AI meeting summaries**.
4. (Opcional) Para guardar las transcripciones de las reuniones en vivo, active **Generate meeting transcripts**, que aparece debajo de **Generate AI meeting summaries**.
5. (Opcional) Agregue condiciones para evitar la generación de resúmenes en incidentes específicos.
6. Guarde su configuración.

Para revisar los resúmenes, ver las transcripciones, administrar el acceso al notebook de transcripciones y volver a invitar al transcriptor, consulte [Resúmenes y transcripciones de reuniones][5].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/integrations/google-meet-incident-management/
[2]: https://app.datadoghq.com/incidents/settings?section=integrations
[3]: /es/incident_response/incident_management/setup_and_configuration/integrations/slack
[4]: /es/help/
[5]: /es/incident_response/incident_management/investigate/meeting_summaries_and_transcripts