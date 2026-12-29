---
aliases:
- /es/service_management/incident_management/guides/statuspage
- /es/service_management/incident_management/integrations/statuspage/
- /es/incident_response/incident_management/integrations/statuspage/
further_reading:
- link: integrations/statuspage/
  tag: Documentación
  text: Instale la integración de Atlassian Statuspage
- link: https://app.datadoghq.com/integrations/statuspage
  tag: Aplicación
  text: Mosaico de integración de Statuspage en la aplicación
- link: monitors/guide/integrate-monitors-with-statuspage/
  tag: Guía
  text: Integración de monitores con Statuspage
- link: /synthetics/notifications/statuspage/
  tag: Documentación
  text: Integre su monitor de prueba Synthetic con Statuspage
title: Integre Atlassian Statuspage con Datadog Incident Management
---
## Descripción general {#overview}

Statuspage de Atlassian transmite el estado en tiempo real de los servicios de una organización en una página web. Habilite la integración para vincular y actualizar automáticamente su incidente de Statuspage dentro de la plataforma Incident Management de Datadog. Como Incident Commander o Responder, usted puede:
- Envíe mensajes dirigidos a los clientes con información precisa y actualizada
- Actualice Statuspage mientras investiga un incidente sin salir de la plataforma de Datadog
- Resuelva tanto los incidentes de Datadog como el incidente de Statuspage vinculado al mismo tiempo

## Requisitos previos {#prerequisites}

Instale la integración a través del [mosaico de Statuspage Integration][1]. Para obtener más información, consulte la documentación de [integración de Statuspage][2].

Debe tener un rol con el permiso Incident Settings Write para habilitar la integración de Atlassian Statuspage para Incident Management.

## Configuración {#setup}

1. En la [página Integration Settings][3], busque la integración de Atlassian Statuspage.
1. Active **Enable Atlassian Statuspage incident creation**.

## Agregar un incidente de Statuspage {#add-a-statuspage-incident}

Debe tener un rol con los permisos Incidents Write e Integrations Read para agregar un incidente de Statuspage.

1. En la [página Incidents][4], abra un incidente existente.
1. En la parte superior de la página del incidente, haga clic en **Add a Statuspage incident**.
1. Complete todos los campos obligatorios, incluidos Select a Statuspage, Incident name e Incident status. También puede especificar qué componentes de la Statuspage se ven afectados.

{{< img src="incident_response/incident_management/guides/statuspage/add_update_statuspage_form.png" alt="Formulario para agregar o actualizar un incidente de Statuspage, incluidos los campos obligatorios Select a Statuspage, Incident name e Incident status" style="width:70%;" >}}

## Actualizar estado {#update-status}

Después de agregar una Statuspage a un incidente, puede continuar actualizando la Statuspage hasta que el incidente se resuelva.

{{< img src="incident_response/incident_management/guides/statuspage/update_status_modal.png" alt="Ejemplo de incidente que resalta el incidente de Statuspage vinculado y la opción Update Statuspage incident" style="width:80%;" >}}

1. En la [página Incidents][4], abra el incidente que desea actualizar.
1. Busque la Statuspage que agregó y haga clic en el botón para abrir un modal de integración. Puede desvincular la integración de Statuspage, cambiar el impacto o actualizar Statuspage.
1. Haga clic en **Update Statuspage** para abrir los detalles de la Statuspage vinculada y realizar sus modificaciones.
1. Haga clic en **Update** para actualizar el incidente de Statuspage.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/integrations/statuspage
[2]: /es/integrations/statuspage/
[3]: https://app.datadoghq.com/incidents/settings?section=integrations
[4]: https://app.datadoghq.com/incidents