---
description: Configure reglas de notificación que envíen periódicamente por Slack
  o Microsoft Teams un resumen de Cloud Cost Recommendations que coincidan con el
  contexto que usted defina.
further_reading:
- link: /cloud_cost_management/
  tag: Documentación
  text: Cloud Cost Management
- link: /cloud_cost_management/recommendations/
  tag: Documentación
  text: Recomendaciones de Cloud Cost
- link: /cloud_cost_management/recommendations/cost_optimization_automation/
  tag: Documentación
  text: Automatizaciones de optimización de costos
title: Notifications
---
## Descripción general {#overview}

Una regla de notificación envía periódicamente por Slack o Microsoft Teams un resumen de [Cloud Cost Recommendations][1] que coincidan con el contexto que usted defina, sin realizar ninguna acción en sus recursos. Utilice una regla de notificación cuando desee visibilidad sobre nuevas oportunidades de ahorro sin configurar Datadog para realizar cambios automáticamente.

Las reglas de notificación son diferentes de [Cost Optimization Automations][2], que actúan directamente sobre las recomendaciones en un horario recurrente.

## Requisitos previos {#prerequisites}

- El permiso **Cloud Cost Management - Cloud Cost Management Write** para crear o editar una regla de notificación.
- Un espacio de trabajo de Slack o un tenant de Microsoft Teams con la aplicación de Datadog instalada. Consulte la [integración de Slack][3] o la [integración de Microsoft Teams][5]. Para un canal privado de Slack, agregue la aplicación de Datadog para Slack a ese canal antes de seleccionarlo como destino.

## Configure una regla de notificación {#set-up-a-notification-rule}

Para configurar una regla de notificación:

1. Vaya a [{{< ui >}}Cloud Cost{{< /ui >}} > {{< ui >}}Optimize{{< /ui >}} > {{< ui >}}Automations{{< /ui >}}][4].
1. Seleccione la pestaña {{< ui >}}Notification{{< /ui >}}.
1. Haga clic en {{< ui >}}Set New Notification{{< /ui >}}.
1. Ingrese un nombre para la regla de notificación.
1. En la sección {{< ui >}}Define scope{{< /ui >}}, utilice los filtros {{< ui >}}Team{{< /ui >}}, {{< ui >}}Recommendation Type{{< /ui >}} y {{< ui >}}Env{{< /ui >}} para restringir la notificación a los recursos coincidentes. Haga clic en {{< ui >}}\+ Filter{{< /ui >}} para agregar más filtros. Deje los filtros vacíos para incluir todos los recursos.
1. (Opcional) En {{< ui >}}Monthly savings range{{< /ui >}}, establezca un mínimo, un máximo o ambos. Solo se incluyen las recomendaciones con ahorros mensuales estimados en este rango. Cada notificación enumera las cinco recomendaciones con los mayores ahorros en el contexto seleccionado.
1. En la sección {{< ui >}}Set schedule{{< /ui >}}, seleccione la frecuencia de notificación, el día de ejecución, la hora de ejecución y la zona horaria.
1. En la sección {{< ui >}}Set destination{{< /ui >}}, seleccione {{< ui >}}Slack{{< /ui >}} o {{< ui >}}Microsoft Teams{{< /ui >}}; luego seleccione un espacio de trabajo y un canal (Slack) o un tenant, un equipo y un canal (Microsoft Teams). Para Slack, puede agregar opcionalmente {{< ui >}}@-mention targets{{< /ui >}} para mencionar a usuarios específicos en el mensaje de notificación.
1. (Opcional) En la sección {{< ui >}}Customize message{{< /ui >}}, elija qué detalles incluir:
   - Detalles de la notificación: {{< ui >}}Notification name{{< /ui >}}, {{< ui >}}Total est. savings{{< /ui >}} y {{< ui >}}Custom text{{< /ui >}}. El texto personalizado admite hasta 500 caracteres y los campos dinámicos `{{total_savings}}`, `{{rec_count}}`, and `{{digest_date}}`.
   - Detalles de la recomendación: {{< ui >}}Why{{< /ui >}}, {{< ui >}}Risk{{< /ui >}} y {{< ui >}}Effort{{< /ui >}}. El tipo de recomendación y los ahorros estimados siempre se incluyen.
   - Etiquetas: En {{< ui >}}Include tags{{< /ui >}}, seleccione o ingrese hasta 10 claves de etiqueta, como `env` o `service`. Cada recomendación muestra solo las etiquetas con claves coincidentes. Deje el campo vacío para incluir todas las etiquetas.
1. (Opcional) Revise la notificación en el panel {{< ui >}}Preview{{< /ui >}}. Consulte [Obtener una vista previa de una notificación](#preview-a-notification).
1. (Opcional) Haga clic en {{< ui >}}Test Notification{{< /ui >}} para enviar un mensaje por única vez al destino seleccionado.
1. (Opcional) Desactive el interruptor {{< ui >}}Enabled{{< /ui >}} para crear la regla sin activarla.
1. Haga clic en {{< ui >}}Save{{< /ui >}}.

## Obtener una vista previa de una notificación {#preview-a-notification}

Mientras configura una regla, el panel {{< ui >}}Preview{{< /ui >}} se actualiza a medida que edita:

- {{< ui >}}Recommendations{{< /ui >}}: Las recomendaciones que coinciden con el contexto de la regla y el rango de ahorro mensual.
- {{< ui >}}Notification message{{< /ui >}}: El mensaje de Slack o Microsoft Teams que envía la regla, incluida la personalización de su mensaje. La vista previa no guarda la regla ni envía un mensaje.

Para ver el mensaje en su canal antes de guardar la regla, haga clic en {{< ui >}}Test Notification{{< /ui >}}.

## Administrar reglas de notificación {#manage-notification-rules}

La pestaña {{< ui >}}Notification{{< /ui >}} enumera todas las reglas de notificación de su organización. Desde esta página, usted puede:

- Activar o desactivar una regla sin eliminarla
- Editar el nombre, el contexto, el rango de ahorro, el horario, el destino o la personalización del mensaje de una regla
- Eliminar una regla

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/cloud_cost_management/recommendations/
[2]: /es/cloud_cost_management/recommendations/cost_optimization_automation/
[3]: /es/integrations/slack/
[4]: https://app.datadoghq.com/cost/optimize/automations
[5]: /es/integrations/microsoft_teams/