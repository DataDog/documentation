---
aliases:
- /es/service_management/incident_management/integrations/
- /es/service_management/incident_management/incident_settings/integrations/
- /es/incident_response/incident_management/integrations
description: Aprenda a conectar Datadog Incident Management con herramientas de terceros
  para automatizar flujos de trabajo, sincronizar comunicaciones y optimizar la respuesta
  ante incidentes.
title: Integrations de incidentes
---
## Descripción general {#overview}

Datadog Incident Management se integra con plataformas de terceros para apoyar la colaboración y la respuesta. Las integraciones conectan sus flujos de trabajo de incidentes con sistemas de tickets, canales de comunicación y páginas de estado para que sus equipos puedan coordinarse, escalar y resolver incidentes en sus herramientas existentes.

Utilice las integraciones en Datadog Incident Management para:

- **Automatizar flujos de trabajo:** Active acciones en sistemas externos (como crear tickets de Jira o actualizar Statuspage) directamente desde los incidentes de Datadog.
- **Centralizar la comunicación:** Sincronice las actualizaciones y notificaciones de incidentes con herramientas de chat, plataformas de tickets y sistemas de guardia para mantener informadas a las partes interesadas.
- **Personalizar respuestas:** Adapte la configuración de integración a los procesos de respuesta a incidentes de su organización para que las personas y los sistemas adecuados participen en el momento adecuado.

## Configuración de integración {#integration-settings}

Configure y gestione las integraciones relacionadas con incidentes desde la página de **Incident Settings**. Conecte herramientas como Slack o Microsoft Teams para automatizar notificaciones, creación de tickets y colaboración durante los incidentes.

Para integrar Incident Management con una aplicación de terceros, instale la integración de esa aplicación en la [biblioteca de integraciones de Datadog][1].

Luego, vaya a [**Incidents > Settings > Integrations**][2] para configurar la integración para Incident Management.

## Configuración {#setup}

{{< whatsnext desc="Configure y utilice las siguientes integraciones dentro del contexto de Datadog Incident Management:">}}
    {{< nextlink href="/incident_response/incident_management/integrations/slack" >}}Slack{{< /nextlink >}}
    {{< nextlink href="/incident_response/incident_management/integrations/microsoft_teams" >}}Microsoft Teams{{< /nextlink >}}
    {{< nextlink href="/incident_response/incident_management/setup_and_configuration/integrations/google_meet" >}}Google Meet{{< /nextlink >}}
    {{< nextlink href="/incident_response/incident_management/setup_and_configuration/integrations/zoom_integration" >}}Zoom{{< /nextlink >}}
    {{< nextlink href="/incident_response/incident_management/integrations/google_chat" >}}Google Chat{{< /nextlink >}}
    {{< nextlink href="/incident_response/incident_management/integrations/jira" >}}Jira{{< /nextlink >}}
    {{< nextlink href="/incident_response/incident_management/integrations/servicenow" >}}ServiceNow{{< /nextlink >}}
    {{< nextlink href="/incident_response/incident_management/integrations/status_pages" >}}Status Pages{{< /nextlink >}}
    {{< nextlink href="/incident_response/incident_management/integrations/statuspage" >}}Atlassian Statuspage{{< /nextlink >}}
{{< /whatsnext >}}

## Otras integraciones {#other-integrations}

Incident Management también se integra con:

- [Datadog On-Call][3] para avisar a los equipos On-Call desde un incidente. Puede configurar Incident Management para resolver automáticamente los avisos de On-Call adjuntos cuando se resuelva el incidente relacionado.
- [PagerDuty][4] y [Opsgenie][5] para enviar notificaciones de incidentes a sus ingenieros de guardia. Con PagerDuty, también puede resolver automáticamente los incidentes de PagerDuty adjuntos cuando se resuelva el incidente de Datadog relacionado.
- [Confluence][6] y [Google Drive][7] para guardar postmortems de incidentes. Para configurar esto, cree una [plantilla de postmortem][8] con Confluence o Google Drive como ubicación de guardado.
- [Webhooks][9] para enviar notificaciones de incidentes mediante webhooks (por ejemplo, [enviar SMS a Twilio][10]).

[1]: https://app.datadoghq.com/integrations
[2]: https://app.datadoghq.com/incidents/settings#Integrations
[3]: /es/incident_response/on-call/
[4]: /es/integrations/pagerduty/
[5]: /es/integrations/opsgenie/
[6]: /es/integrations/confluence/
[7]: /es/integrations/google-drive/
[8]: /es/incident_response/incident_management/setup_and_configuration/templates/#save-location
[9]: /es/integrations/webhooks/
[10]: /es/integrations/webhooks/#sending-sms-through-twilio