---
aliases:
- /es/service_management/on-call/escalation_policies/
further_reading:
- link: /incident_response/on-call/
  tag: Documentación
  text: Datadog On-Call
title: Políticas de escalamiento
---
En Datadog On-Call, las políticas de escalamiento garantizan que las Pages se atiendan con prontitud. Las Pages se escalan mediante pasos predefinidos, a menos que se reconozcan dentro de los plazos establecidos.

Datadog crea una política de escalamiento predeterminada cuando usted [incorpora un Team a On-Call][1].

## Cree una nueva política de escalamiento {#create-a-new-escalation-policy}
{{< img src="incident_response/on-call/escalation_policies/escalation_policy_2.png" alt="Una política de escalamiento de ejemplo." style="width:100%;" >}}

1. Vaya a [**On-Call** > **Escalation Policies**][2].
1. Seleccione [**+ New Escalation Policy**][3].
1. Ingrese un **Name** para su política de escalamiento. Por ejemplo, _Política de escalamiento de pagos_.
1. Seleccione los **Teams** responsables de esta política de escalamiento.
1. Para cada paso de escalamiento:
	   1. Decida quién debe ser notificado. Puede especificar usuarios individuales, equipos o quien esté de guardia en un horario.
	   1. Seleccione uno de los siguientes métodos de notificación: `Notify All`, `Round Robin`. Consulte [Tipos de notificación de políticas de escalamiento](#escalation-policy-step-notification-types) para obtener más detalles.
	   1. Especifique cuántos minutos tiene el destinatario para reconocer la Page antes de que se escale al siguiente nivel.
   Por ejemplo, lo siguiente notificará al usuario que esté de guardia cuando se active una Page. Se escalará a Jane Doe si John no reconoce la Page en un plazo de 5 minutos.
   {{< img src="incident_response/on-call/escalation_policies/escalation_policy_2_steps_v2.png" alt="Una política de escalamiento configurada para notificar al usuario de guardia según el horario y escalar a Jane Doe si no se reconoce la Page después de 5 minutos." style="width:100%;" >}}
1. Establezca cuántas veces se deben repetir los pasos si nadie reconoce la Page.
1. Seleccione si Datadog debe actualizar automáticamente el estado de la Page a **Resolved** después de ejecutar todas las reglas y repeticiones.

## Tipos de notificación para los pasos de la política de escalamiento {#escalation-policy-step-notification-types}
En cada paso de una política de escalamiento, puede mantener el comportamiento estándar `Notify All` u optar por `Round Robin`.
{{< img src="incident_response/on-call/escalation_policies/escalation_policy_notification_type.png" alt="Selector de tipo de notificación en la creación de la política de escalamiento" style="width:100%;" >}}

### Notify all (default) {#notify-all-default}
Notifique a todos los objetivos del paso al mismo tiempo.

Por ejemplo, si un paso incluye a un usuario individual, un equipo con tres miembros y un horario, se notificará a cinco personas: el usuario individual, cada uno de los tres miembros del equipo y el usuario de guardia del horario.

### Round robin {#round-robin}
Distribuya automáticamente las Pages entre varios destinatarios (usuarios, horarios y equipos) en orden rotativo para distribuir la carga de manera equitativa.

Por ejemplo, si tiene un equipo de soporte de 50 personas, puede dividir el equipo en cinco horarios de 10 personas y configurar la siguiente política para distribuir la carga de manera uniforme:
- Page A → Support Schedule Group 1
- Page B → Support Schedule Group 2
- Page C → Support Schedule Group 3
- Page D → Support Schedule Group 4
- Page E → Support Schedule Group 5
- Page F → Support Schedule Group 1
- Page G → Support Schedule Group 2

#### Comportamiento de escalamiento {#escalation-behavior}
En el modo de distribución por turnos, si no se reconoce una Page a tiempo, no pasa a la siguiente persona en la rotación. En su lugar, se escala al siguiente paso de la política.

Si desea que la Page pase al siguiente destinatario de la distribución por turnos, utilice un solo paso de distribución por turnos en su política de escalamiento y configúrelo para que se repita al menos tantas veces como destinatarios haya.

## Objetivos del paso de la política de escalamiento {#escalation-policy-step-targets}
En cada paso de una política de escalamiento, puede notificar a usuarios individuales, equipos completos o a quien esté de guardia en un horario.

### Horarios {#schedules}
{{< img src="incident_response/on-call/escalation_policies/escalation_policy_notify_schedule.png" alt="Un ejemplo de paso de política de escalamiento que notifica a quien esté de guardia según un horario." style="width:100%;" >}}

Las políticas de escalamiento pueden notificar a quien esté de guardia de acuerdo con un horario predefinido. El sistema verifica el horario y notifica a la persona o al grupo que está de guardia durante el incidente. El uso de horarios es beneficioso para:

- Dirigir alertas a los responsables de guardia en diferentes zonas horarias para una cobertura 24/7.
- Manejar el soporte escalonado, donde diferentes turnos manejan diferentes niveles de urgencia.
- Notificaciones dinámicas para equipos con responsabilidades de guardia rotativas, asegurando que siempre se avise a la persona correcta.

Si nadie está de guardia para un horario determinado, el paso de escalamiento se omite correctamente y el proceso continúa sin retrasos ni interrupciones. La interfaz de usuario indica un escalamiento omitido.

{{< img src="incident_response/on-call/escalation_policies/escalation_policy_schedule_skipped.png" alt="Un ejemplo de política de escalamiento que indica un escalamiento omitido debido a que nadie está de guardia." style="width:100%;" >}}

### Usuarios {#users}
{{< img src="incident_response/on-call/escalation_policies/escalation_policy_notify_user.png" alt="Un ejemplo de política de escalamiento que especifica un usuario en la política de escalamiento." style="width:100%;" >}}

Puede incluir usuarios específicos en una política de escalamiento para garantizar que se notifique siempre a las personas clave cuando se genere una Page. Los casos de uso comunes para avisar directamente a un usuario son:

- Notificar a un ingeniero sénior sobre incidentes de alta gravedad que requieren conocimientos especializados.
- Alertar a un gerente de producto o director en caso de incidentes que afectan al cliente.
- Dirigir las alertas a un responsable de respaldo si el contacto principal no está disponible.

### Teams {#teams}
{{< img src="incident_response/on-call/escalation_policies/escalation_policy_notify_team.png" alt="Un ejemplo de política de escalamiento que notifica a todo un Team." style="width:100%;" >}}

Los casos de uso comunes para enviar una Page a todo un Team son:

- Incidentes que afectan a múltiples sistemas donde varios miembros del equipo pueden contribuir a la solución.
- Escalar a un equipo de DevOps para incidentes relacionados con la infraestructura.
- Asegurar que todos los miembros relevantes de un equipo de ingeniería o seguridad sean alertados ante interrupciones críticas.

## Limitaciones {#limitations}

- Número máximo de pasos de escalamiento: 10
- Número máximo de destinatarios de notificaciones (personas, equipos u horarios) por paso de escalamiento: 10
- Tiempo mínimo antes de escalar al siguiente paso: un minuto

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/incident_response/on-call/teams
[2]: https://app.datadoghq.com/on-call/escalation-policies
[3]: https://app.datadoghq.com/on-call/escalation-policies/create