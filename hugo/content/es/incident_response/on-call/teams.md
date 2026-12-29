---
aliases:
- /es/service_management/on-call/teams/
further_reading:
- link: /incident_response/on-call/
  tag: Documentación
  text: Datadog On-Call
title: Incorporar a un equipo
---
Los Teams son la unidad organizativa central de [Datadog On-Call][2]. Los avisos se envían a un equipo, y los horarios o las políticas de escalamiento del equipo dirigen el aviso al miembro del equipo adecuado.

No hay límite en la cantidad de Teams de On-Call que puede crear.

Los Teams de On-Call son una extensión de [Datadog Teams][1]. Los Teams de On-Call aparecen en la página de resumen de [Teams][3], junto a los equipos que no realizan tareas de guardia. Datadog recomienda que utilice los equipos existentes para su configuración de On-Call siempre que sea posible, ya que esto aumenta la visibilidad de su Team de On-Call.

### Incorporar un equipo nuevo o existente {#onboard-a-new-or-existing-team}

1. Vaya a [**On-Call** > **Teams**][4] y seleccione **Set Up Team**.
1. Cree un equipo nuevo, seleccione un equipo de Datadog existente o importe configuraciones de equipo desde PagerDuty.
  {{< tabs >}}
  {{% tab "Nuevo equipo" %}}
  - **Team Name**: Ingrese un nombre para su equipo. Datadog recomienda que no utilice acrónimos aquí, a menos que el acrónimo ya sea ampliamente utilizado en su organización.
  - **Handle**: El handle que se usa para enviar avisos al equipo en toda la plataforma de Datadog. Puede cambiar el handle de su equipo en cualquier momento.
  - **Members**: Agregue a los miembros de su equipo, incluidos aquellos que no realizan tareas de guardia.
  - **Description**: Proporcione una descripción de las responsabilidades de su equipo. Por ejemplo: _Nuestro equipo es responsable de [primary responsibility]. Nos aseguramos de cumplir [key objectives or activities] y operamos [operational hours or conditions]._
  {{% /tab %}}
  {{% tab "Equipo existente" %}}
  Seleccione un equipo de Datadog existente en el menú desplegable.
  {{% /tab %}}
  {{< /tabs >}}
1. Agregue una política de escalamiento predeterminada. 
   {{< img src="incident_response/on-call/teams/escalation_policy_blank.png" alt="Vista de configuración de una nueva política de escalamiento. Notifica tres horarios propuestos." style="width:80%;" >}}
   - Datadog propone automáticamente los horarios _Interrupt Handler_, _Primary_ y _Secondary_ para su equipo. Puede definir estos horarios en el siguiente paso. 
   - También puede enviar notificaciones a un horario existente que pertenezca a otro equipo. 

   Consulte [Políticas de escalamiento][5] para obtener más detalles.
1. Defina los horarios creados en el paso anterior. 
   {{< img src="incident_response/on-call/teams/schedule_blank.png" alt="Vista de configuración de un nuevo horario." style="width:80%;" >}}
   - **Schedule Time Zone**: Seleccione la zona horaria en la que desea operar su horario. Otras configuraciones, como los horarios de transferencia, se ajustan a esta selección.
   - **Schedule Rotations**: Agregue las rotaciones que desee.
   Consulte [Horarios][6] para obtener más detalles.

### Próximos pasos {#next-steps}

Configure sus monitores, incidentes u otros recursos para enviar avisos a su equipo On-Call. Consulte [Enviar un aviso][7].

Asegúrese de que los miembros de su equipo On-Call hayan configurado sus [Preferencias de notificación][8].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/account_management/teams/
[2]: /es/incident_response/on-call/
[3]: https://app.datadoghq.com/organization-settings/teams
[4]: https://app.datadoghq.com/on-call/
[5]: /es/incident_response/on-call/escalation_policies
[6]: /es/incident_response/on-call/schedules
[7]: /es/incident_response/on-call/pages/
[8]: /es/incident_response/on-call/notification_preferences