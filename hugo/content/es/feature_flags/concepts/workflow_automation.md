---
description: Automatice los cambios de los marcadores y responda a los eventos de
  los marcadores con Workflow Automation.
further_reading:
- link: /actions/workflows/build/
  tag: Documentación
  text: Crear flujos de trabajo
- link: /actions/workflows/test_and_debug/
  tag: Documentación
  text: Pruebe y depure flujos de trabajo
- link: /feature_flags/concepts/approvals/
  tag: Documentación
  text: Aprobaciones de Feature Flags
- link: /feature_flags/use_cases/progressive_rollouts/
  tag: Documentación
  text: Despliegues progresivos y canaries
- link: /feature_flags/use_cases/kill_switches/
  tag: Documentación
  text: Kill Switches
title: Feature Flags y Workflow Automation
---
## Descripción general {#overview}

Use [Workflow Automation][1] con Feature Flags para automatizar los cambios de los marcadores y responder a los eventos de los marcadores.

- Un **activador** determina cuándo comienza un flujo de trabajo. Los activadores de marcadores responden a eventos como la habilitación de un marcador, la pausa de un despliegue o la solicitud de una aprobación.

- Una **acción** es un paso que realiza el flujo de trabajo. Las acciones de los marcadores pueden recuperar detalles del marcador o actualizar la configuración del marcador. Por ejemplo, cuando un monitor envía una alerta, un flujo de trabajo puede desactivar un marcador en el entorno afectado.

Las ejecuciones de flujos de trabajo están sujetas a los [precios de Workflow Automation][9].

## Configure un flujo de trabajo {#set-up-a-workflow}

Para ver las automatizaciones, necesita los permisos **Feature Flag Config Read** y **Workflows Read**. Para crear y administrar automatizaciones, también necesita **Feature Flag Config Write** y **Workflows Write**. Editar, habilitar, deshabilitar o eliminar una automatización existente requiere acceso de edición a su flujo de trabajo.

Para obtener más detalles, consulte [Permisos de Feature Flags][4] y [Permisos de flujos de trabajo][10]. Configure las [conexiones][11] requeridas por sus acciones, como una conexión de Slack para enviar mensajes.

El lugar donde crea un flujo de trabajo depende de qué lo activa:

- **Activadores de marcadores**: Vaya a [**Feature Flags > Settings > Automations**][8] para configurar eventos, filtros y pasos del flujo de trabajo.
- **Otros activadores**: Cree un flujo de trabajo en [Workflow Automation][2] y agregue una acción de marcador.

Configure el flujo de trabajo para que se ejecute como su propietario o como una cuenta de servicio con acceso a los recursos y conexiones necesarios. Consulte [Identidad del flujo de trabajo][3] y [Permisos de Feature Flags][4]. Utilice la configuración de acceso de la automatización para controlar quién puede ver o editar el flujo de trabajo. De forma predeterminada, el creador tiene acceso de edición y la organización tiene acceso de visualización.

## Activadores de marcadores {#feature-flag-triggers}

Seleccione uno o más de los siguientes eventos. Cada evento coincidente puede iniciar una ejecución de flujo de trabajo.

| Evento | Se ejecuta cuando |
|---------|-----------|
| Feature Flag Created | Se crea un marcador. |
| Feature Flag Archived | Se archiva un marcador. |
| Feature Flag Enabled | Se habilita un marcador en un entorno. |
| Feature Flag Disabled | Se deshabilita un marcador en un entorno. |
| Feature Flag Rollout Scheduled | Se programa un despliegue. |
| Feature Flag Rollout Started | Se inicia un despliegue. |
| Feature Flag Rollout Step | Un despliegue avanza a un paso. |
| Feature Flag Rollout Paused | Se pausa un despliegue. |
| Feature Flag Rollout Resumed | Un despliegue se reanuda. |
| Feature Flag Rollout Stopped | Se detiene un despliegue. |
| Feature Flag Approvals Requested | Se solicita la aprobación de un cambio propuesto en un marcador. |
| Feature Flag Approval Reviewed | Se aprueba o rechaza un cambio propuesto en un marcador. Un cambio aprobado podría no haberse aplicado aún. |
| Feature Flag Targeting Rule Created | Se crea una regla de segmentación en un entorno. |
| Feature Flag Targeting Rule Updated | Se actualiza una regla de segmentación en un entorno. |
| Feature Flag Targeting Rule Deleted | Se elimina una regla de segmentación de un entorno. |

### Configure un activador {#configure-a-trigger}

Puede configurar un activador desde la configuración de Feature Flags o [agregar un activador de Feature Flags en Workflow Automation][15]. Para configurar uno desde la configuración de Feature Flags:

1. Vaya a [**Feature Flags > Settings > Automations**][8].
1. Haga clic en **Create Automation** e ingrese un **Automation name**.
1. En **Event**, seleccione uno o más eventos.
1. Configure las [condiciones](#conditions) del marcador y del entorno que se aplican a los eventos seleccionados.
1. Seleccione **Choose an action** para configurar los pasos del flujo de trabajo, o **Clone existing workflow** para copiar la configuración de un flujo de trabajo existente.
1. Complete las entradas de acción, revise la configuración de acceso del flujo de trabajo y haga clic en **Create**.
1. Cuando esté listo para que la automatización se ejecute, haga clic en el interruptor en la parte superior de la página para habilitarla.

{{< img src="/feature_flags/workflow_automation_trigger.png" alt="Automatización de marcadores con un activador de despliegue pausado, filtros de marcador y entorno, y una acción de notificación de Slack" style="width:100%;" >}}

Las nuevas automatizaciones comienzan deshabilitadas. Para los cambios realizados en el editor de flujo de trabajo, publique cualquier cambio no publicado antes de habilitar la automatización.

Seleccione al menos un evento de activación antes de elegir una acción del [Action Catalog][13]. Use **Edit** en la vista previa del flujo de trabajo para configurar las entradas de acción, agregar más pasos y conectar ramas lógicas.

Para clonar un flujo de trabajo, haga clic en **Clone existing workflow**, seleccione un flujo de trabajo y haga clic en **Copy into form**. Revise los eventos, condiciones, acciones e identidad de ejecución copiados antes de crear la automatización.

Use **View in Workflow Editor** para abrir la automatización guardada en Workflow Automation y agregar acciones y lógica adicionales.

### Condiciones {#conditions}

Para eventos que admiten filtros de marcador, elija {{< ui >}}All flags{{< /ui >}} o {{< ui >}}Specific flags{{< /ui >}}. Al elegir marcadores específicos, seleccione al menos uno. Para eventos asociados con un entorno, seleccione {{< ui >}}Environments{{< /ui >}} o deje el campo vacío para que coincida con todos los entornos.

- Los marcadores seleccionados usan la lógica **OR**: cualquiera de ellos puede coincidir.
- Los entornos seleccionados usan la lógica **OR**: cualquiera de ellos puede coincidir.
- Los filtros de marcador y entorno usan la lógica **AND**: el evento debe coincidir con ambos campos cuando ambos están configurados.

Por ejemplo, seleccione {{< ui >}}Feature Flag Disabled{{< /ui >}}, dos marcadores específicos y el entorno de producción. El flujo de trabajo se ejecuta cuando cualquiera de los marcadores está deshabilitado en producción.

Algunos eventos admiten solo un subconjunto de filtros, incluso cuando selecciona varios tipos de eventos:

| Evento | Condiciones admitidas |
|-------|----------------------|
| Feature Flag Created | None. El evento se ejecuta para cada marcador recién creado. |
| Feature Flag Archived | Solo filtros de marcador. El archivado se aplica a todo el marcador. |
| Todos los demás eventos de Feature Flags | Filtros de marcador y entorno. |

Si los eventos individuales tienen filtros diferentes, edítelos en el editor de flujo de trabajo. El formulario de Automations conserva esos filtros y lo dirige al editor.

### Usar datos de marcadores {#use-feature-flag-data}

Use [variables del objeto de fuente][12] en las entradas de acción para acceder al marcador que activa el evento:

| Variable | Descripción |
|----------|-------------|
| `{{Source.featureFlag.id}}` | Flag ID. |
| `{{Source.featureFlag.key}}` | Flag key. |
| `{{Source.featureFlag.name}}` | Flag name. |
| `{{Source.featureFlag.environmentId}}` | Environment ID, when applicable. |
| `{{Source.featureFlag.environmentName}}` | Environment name, when applicable. |
| `{{Source.featureFlag.changedBy.id}}` | ID of the user responsible for the event. |
| `{{Source.featureFlag.changedBy.name}}` | Name of the user responsible for the event. |
| `{{Source.featureFlag.changedBy.email}}` | Correo electrónico del usuario responsable del evento. |

Para solicitudes de aprobación, `changedBy` identifica al solicitante. Los campos de identidad de usuario no disponibles contienen cadenas vacías.

Algunos eventos incluyen contexto adicional. Por ejemplo, el evento {{< ui >}}Feature Flag Approval Reviewed{{< /ui >}} proporciona `{{Source.approvalReview.decision}}`, with a value of `approved` or `rejected`. El editor de flujo de trabajo proporciona autocompletado para las variables disponibles.

### Ejemplo: Notifique a su equipo cuando una implementación se pause {#example-notify-your-team-when-a-rollout-pauses}

Seleccione el evento **Feature Flag Rollout Paused** y elija los marcadores y entornos que desea monitorear. Agregue una acción de Slack **Send message** y luego configure el mensaje, el canal y el espacio de trabajo.

Utilice variables de la fuente en el mensaje, por ejemplo:

```text
Feature flag {{Source.featureFlag.key}} rollout paused in {{Source.featureFlag.environmentName}}.
```

Cuando una implementación se pausa para un marcador y un entorno seleccionados, el flujo de trabajo envía una notificación de Slack. El flujo de trabajo responde a la pausa; no pausa la implementación en sí.

### Ejemplo: Notificar a los revisores sobre una solicitud de aprobación {#example-notify-reviewers-of-an-approval-request}

- **Evento:** Feature Flag Approvals Requested.
- **Condiciones:** Seleccione los marcadores y entornos que requieren revisión.
- **Acción:** Enviar un mensaje con el nombre del marcador y `{{Source.featureFlag.changedBy.name}}` para que los revisores sepan quién solicitó el cambio.

<!-- vale Datadog.headings = NO -->
### Ejemplo: Informar decisiones de aprobación {#example-report-approval-decisions}
<!-- vale Datadog.headings = YES -->

- **Evento:** Feature Flag Approval Reviewed.
- **Condiciones:** Seleccione los marcadores y entornos que desea monitorear.
- **Acciones:** Bifurcar en `{{Source.approvalReview.decision}}` y enviar una notificación de aprobación o rechazo.

## Acciones de marcadores {#feature-flag-actions}

Agregue acciones de la integración de **Datadog Feature Flags** para leer o actualizar la configuración de los marcadores:

| Categoría de acción | Acciones disponibles |
| --- | --- |
| Leer configuración | {{< ui >}}List feature flags{{< /ui >}}<br>{{< ui >}}Get feature flag{{< /ui >}}<br>{{< ui >}}List environments{{< /ui >}} |
| Crear y editar marcadores | {{< ui >}}Create feature flag{{< /ui >}}<br>{{< ui >}}Update feature flag metadata{{< /ui >}} |
| Controlar marcadores | {{< ui >}}Enable feature flag{{< /ui >}}<br>{{< ui >}}Disable feature flag{{< /ui >}}<br>{{< ui >}}Archive feature flag{{< /ui >}} |
| Configurar evaluación | {{< ui >}}Update default variant{{< /ui >}}<br>{{< ui >}}Set feature flag targeting rules{{< /ui >}} |

En el generador de flujos de trabajo, agregue un paso, busque la acción y configure sus entradas. Al usar variables para las entradas de marcador o entorno, proporcione sus ID en lugar de sus claves o nombres.

**Nota**: **Set feature flag targeting rules** reemplaza toda la configuración de segmentación del entorno seleccionado. Las asignaciones existentes omitidas de la entrada se eliminan.

### Ejemplo: Deshabilitar un marcador cuando un monitor emite una alerta {#example-disable-a-flag-when-a-monitor-alerts}

Use un monitor para deshabilitar automáticamente un marcador cuando una métrica de servicio cruza un umbral. Por ejemplo, deshabilite el marcador para una nueva función de pago cuando la tasa de error del servicio de pago exceda el umbral de alerta del monitor.

<div class="alert alert-info">Si deshabilitar el marcador requiere aprobación, la acción crea un cambio sugerido y devuelve un error con un enlace de revisión. La acción no deshabilita el marcador y el flujo de trabajo no se reanuda automáticamente después de la aprobación.</div>

1. Cree un flujo de trabajo en [Workflow Automation][2].
1. Agregue un activador de **Monitor** y mantenga habilitada la opción **Automatic triggering**.
1. Agregue la acción **Disable feature flag** y conéctela al activador.
1. Seleccione un **Feature flag** y un **Environment** para usarlos en las pruebas.
1. [Pruebe el flujo de trabajo][5] y luego verifique el resultado en **Run History**. Las pruebas ejecutan la acción de deshabilitar, así que use un marcador en un entorno de prueba.
1. Cambie **Feature flag** y **Environment** por el marcador y el entorno que el flujo de trabajo debe deshabilitar, guarde el flujo de trabajo y haga clic en **Publish**.
1. Edite el monitor. En **Configure notifications & automations**, haga clic en **+ Add Workflow** y seleccione el flujo de trabajo.
1. Coloque la mención del flujo de trabajo generada dentro de una condición de alerta, luego guarde el monitor:

   ```text
   {{#is_alert}}
   @workflow-<WORKFLOW_HANDLE>
   {{/is_alert}}
   ```

See [Monitor triggers][6] for configuration details.

{{< img src="/feature_flags/workflow_automation_monitor_rollback.png" alt="Flujo de trabajo activado por un monitor con la acción Disable feature flag configurada para New Checkout Flow en prod, seguida de una notificación de Slack" style="width:100%;" >}}

Confirme que su aplicación se comporte según lo previsto cuando el marcador esté deshabilitado. El comportamiento resultante depende del valor predeterminado configurado en el código de su aplicación. Consulte [Resultados de evaluación de marcadores][7].

Agregue una acción de notificación después de la acción de deshabilitar para avisar al equipo cuando se deshabilite el marcador. Otros flujos de trabajo pueden notificar a los revisores cuando se solicita la aprobación o notificar al equipo cuando se habilita un marcador.

## Probar automatizaciones y ver ejecuciones {#test-automations-and-view-executions}

1. Cree una automatización para un marcador de prueba y un entorno. Utilice un evento que admita filtros tanto de marcador como de entorno, como {{< ui >}}Feature Flag Enabled{{< /ui >}}.
1. Habilite la automatización.
1. Realice la operación seleccionada en el marcador de prueba, como habilitarlo o deshabilitarlo.
1. Abra la automatización y haga clic en {{< ui >}}View in Workflow Editor{{< /ui >}}.
1. Abra {{< ui >}}Run History{{< /ui >}} para inspeccionar el contexto de activación, las entradas y salidas de los pasos, y cualquier error.

Para obtener más información, consulte [Probar y depurar flujos de trabajo][14].

## Administrar automatizaciones {#manage-automations}

La [página Automations][8] enumera los flujos de trabajo con activadores de Feature Flags. Busque por nombre, abra una automatización para editarla o utilice su interruptor para habilitarla o deshabilitarla.

### Editar, habilitar o deshabilitar {#edit-enable-or-disable}

Abra una automatización de la lista para cambiar su nombre, eventos, condiciones o flujo de trabajo. Los cambios en el nombre, los eventos y los filtros de la automatización guardada se guardan automáticamente. Espere a {{< ui >}}All changes saved{{< /ui >}} antes de salir de la página.

Use el interruptor en la página de automatización o en la lista para habilitarla o deshabilitarla. Publique o descarte cualquier borrador no publicado en el editor de flujos de trabajo antes de editar eventos o filtros desde la página de Automatizaciones.

### Eliminar una automatización {#delete-an-automation}

Haga clic en el icono de eliminar de la entrada de la automatización en la lista y confirme con {{< ui >}}Delete Workflow{{< /ui >}}. Esto elimina permanentemente todo el flujo de trabajo tanto de las automatizaciones de Feature Flags como de Workflow Automation, incluidos sus activadores y acciones.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/actions/workflows/
[2]: https://app.datadoghq.com/workflow
[3]: /es/actions/workflows/access_and_auth/#workflow-identity
[4]: /es/feature_flags/concepts/permissions/
[5]: /es/actions/workflows/test_and_debug/#test-a-monitor-trigger
[6]: /es/actions/workflows/trigger/#monitor-triggers
[7]: /es/feature_flags/concepts/evaluation_results/
[8]: https://app.datadoghq.com/feature-flags/settings/automations
[9]: https://www.datadoghq.com/pricing/?product=workflow-automation#products
[10]: /es/actions/workflows/access_and_auth/#workflow-permissions
[11]: /es/actions/connections/
[12]: /es/actions/workflows/variables/#source-object-variables
[13]: /es/actions/actions_catalog/
[14]: /es/actions/workflows/test_and_debug/
[15]: /es/actions/workflows/trigger/#feature-flags-triggers