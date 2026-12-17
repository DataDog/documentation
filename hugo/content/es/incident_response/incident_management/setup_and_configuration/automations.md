---
aliases:
- /es/incident_response/incident_management/incident_settings/automations/
description: Active acciones automáticamente según eventos de incidentes, como cambios
  de gravedad o transiciones de estado, mediante Datadog Workflow Automation.
further_reading:
- link: /actions/workflows/
  tag: Documentación
  text: Workflow Automation
- link: /incident_response/incident_management/setup_and_configuration/notification_rules
  tag: Documentación
  text: Reglas de notificación
title: Automatizaciones
---
{{< site-region region="gov2" >}}
<div class="alert alert-info">Workflow Automation está en versión preliminar en su sitio de Datadog seleccionado ({{< region-param key=dd_site_name >}}).</div>
{{< /site-region >}}

## Descripción general {#overview}

{{< img src="/incident_response/incident_automations_workflow.png" alt="Diagrama de flujo de trabajo de automatizaciones de incidentes que muestra acciones de automatización." style="width:100%;" >}}

Las automatizaciones le permiten personalizar y ampliar Incident Management para adaptarlo a los procesos específicos de su organización. Active acciones automáticamente según eventos de incidentes, como cambios de gravedad o transiciones de estado.

Las automatizaciones funcionan con [Datadog Workflow Automation][1] y se incluyen en su facturación de Incident Management sin costo adicional.

## Requisitos previos {#prerequisites}

Para crear y administrar automatizaciones, debe tener los siguientes permisos:

permiso - `Workflows Write`
- `Incident Settings Write` **OR** permiso `Incident Notification Settings Write`

Para ejecutar automatizaciones en **incidentes privados**, utilice una cuenta de usuario o una cuenta de servicio con el permiso `Private Incidents Global Access`. Sin este permiso, la automatización no puede acceder a los datos del incidente.

Para obtener más información sobre los permisos, consulte [Permisos de rol de Datadog][2].

## Acceder a automatizaciones {#accessing-automations}

Las automatizaciones se configuran por [tipo de incidente][3]. Para administrar automatizaciones:

1. Vaya a [**Incidents > Settings**][4].
2. Seleccione un tipo de incidente de la lista.
3. Haga clic en la pestaña **Automations**.

Desde esta página, puede ver, crear, habilitar, deshabilitar y administrar sus automatizaciones.

<div class="alert alert-info">Cualquier usuario con <code>Incident Settings Write</code> o <code>Incident Notification Settings Write</code> permisos puede activar o desactivar las automatizaciones. Esto se aplica incluso si no tiene acceso de edición a la automatización. Los administradores pueden deshabilitar rápidamente las automatizaciones problemáticas si es necesario.</div>

## Crear una automatización {#creating-an-automation}

Puede crear automatizaciones completamente desde la interfaz de configuración de Incident Management. Para flujos de trabajo más avanzados, abra la automatización en el editor de [Workflow Automation][1] para acceder a acciones adicionales y funciones de lógica.

Cuando hace clic en **New Automation**, tiene dos opciones para crear su flujo de trabajo:

### Comenzar con un Blueprint {#start-with-a-blueprint}

Los Blueprints proporcionan plantillas de automatización preconfiguradas para casos de uso comunes, como enviar un mensaje de Slack al canal del incidente. Usar un Blueprint es la forma más rápida de comenzar.

### Elegir una acción {#choose-an-action}

Para procesos personalizados, puede crear una automatización desde cero comenzando con una acción individual. Puede elegir entre acciones específicas de incidentes o explorar el [Action Catalog][5] completo de Datadog, que contiene miles de integraciones.

## Configuración de activadores y condiciones {#configuring-triggers-and-conditions}

### Tipos de activadores {#trigger-types}

Seleccione cuándo debe ejecutarse su automatización:

| Tipo de activador | Descripción |
|--------------|-------------|
| **Cuando se declara el incidente** | Se ejecuta una vez cuando se declara un incidente por primera vez y cumple con las condiciones definidas. |
| **Cuando se declara o actualiza el incidente** | Se ejecuta cuando se declara un incidente o cuando cambia cualquier campo que haga que el incidente cumpla con las condiciones. |
| **Según un horario** | Se ejecuta repetidamente por incidente (por ejemplo, cada 10 minutos para cada incidente activo que cumpla con las condiciones). Útil para recordatorios periódicos y comprobaciones de estado. |

### Condiciones {#conditions}

Defina condiciones para especificar qué incidentes activan la automatización. Las condiciones se basan en atributos de incidentes como Severity, State, Teams u otros campos de propiedades personalizados.

*   **Lógica dentro de una fila**: Seleccionar múltiples valores para una sola propiedad (como `SEV-1` y `SEV-2`) utiliza lógica `OR`.
*   **Lógica entre filas**: Agregar múltiples filtros de propiedad utiliza lógica `AND`.

**Ejemplo**: Establezca condiciones para `severity:SEV-1`, `severity:SEV-2` y `summary:is empty`. La automatización se ejecuta cuando el incidente es (SEV-1 **OR** SEV-2) **AND** el resumen está vacío.

{{< img src="/incident_response/incident_automations_conditions.png" alt="Captura de pantalla que muestra la configuración de las condiciones de automatización de incidentes en Datadog. Muestra la interfaz de usuario para establecer condiciones de activación, gravedad y resumen." style="width:90%;" >}}

## Creación de flujos de trabajo de automatización {#building-automation-workflows}

Las automatizaciones utilizan el motor de Datadog Workflow Automation. Cada automatización es un flujo de trabajo que puede incluir múltiples acciones y pasos lógicos.

### Uso de datos de incidentes {#using-incident-data}

Las automatizaciones tienen acceso a todos los datos de incidentes a través de la variable de contexto `incident`, que incluye:

- `incident.id`: El identificador único del incidente
- `incident.attributes`: Todos los atributos del incidente (gravedad, estado, título, campos personalizados y más)
- `incident.fieldDiffs`: Una lista de campos que cambiaron (para activadores de actualización)

Utilice estas variables en sus acciones de automatización referenciándolas con llaves, como `{{ incident.id }}`.

### Configuración de acciones {#configuring-actions}

Cada acción en su automatización requiere configuración. Por ejemplo, para enviar un mensaje al canal de Slack de un incidente:

1. Agregue la acción **Get incident Slack channel**.
2. Establezca el parámetro de entrada en `{{ incident.id }}`.
3. Agregue la acción **Send Slack message**.
4. Configure el contenido del mensaje usando variables de incidente.

El editor de flujo de trabajo proporciona autocompletado para las variables disponibles y valida su configuración.

## Prueba de automatizaciones {#testing-automations}

Hay dos formas de probar sus automatizaciones:

### Opción 1: Declarar un incidente de prueba {#option-1-declare-a-test-incident}

1. Habilite los [incidentes de prueba][6] en la configuración de sus incidentes.
2. Declare un incidente de prueba que coincida con las condiciones de su automatización.
3. Vea la ejecución de la automatización en la línea de tiempo del incidente.

### Opción 2: Probar desde un incidente existente {#option-2-test-from-an-existing-incident}

1. Abra la automatización en el editor de flujo de trabajo.
2. Haga clic en el botón **Run**.
3. Seleccione **Test from incident**.
4. Elija un incidente existente para simular el activador.

Esto completa la variable de contexto `incident` con datos del incidente seleccionado sin activar realmente la automatización para ese incidente.

## Visualización de ejecuciones de automatización {#viewing-automation-executions}

### Desde la línea de tiempo del incidente {#from-the-incident-timeline}

Cada ejecución de automatización aparece en la [línea de tiempo del incidente][7]. Las entradas de la línea de tiempo incluyen:

- El nombre de la automatización
- Marca de tiempo de la ejecución
- Enlace a la vista detallada de la ejecución
- Estado de la ejecución (éxito o error)

Puede filtrar la línea de tiempo para mostrar solo las ejecuciones de automatización o excluirlas por completo.

### Desde el historial de ejecuciones {#from-execution-history}

Para ver todas las ejecuciones de una automatización:

1. Abra la automatización.
2. Haga clic en **Run History** en el editor del flujo de trabajo.

El historial de ejecuciones muestra:
- Todos los parámetros de entrada y sus valores
- Los datos de contexto de `incident`
- Los `fieldDiffs` que muestran qué cambió
- Resultados de ejecución paso a paso
- Cualquier error o falla

## Permisos y control de acceso {#permissions-and-access-control}

### Acceso de edición {#edit-access}

De forma predeterminada, solo el creador de la automatización puede editar una automatización. Para otorgar acceso de edición a otros:

1. Abra la automatización.
2. Haga clic en **Edit Access**.
3. Agregue usuarios o cuentas de servicio.

<div class="alert alert-tip">Otorgar acceso de edición permite que otros usen Datadog API como usted o como la cuenta de servicio. Use cuentas de servicio para automatizaciones compartidas a fin de evitar problemas cuando los usuarios dejan la organización.</div>


### Cuentas de servicio {#service-accounts}

El uso de una cuenta de servicio para ejecutar automatizaciones ofrece varios beneficios:

- Las automatizaciones continúan ejecutándose si el creador deja la organización
- Mejor separación de funciones y control de acceso
- Registros de auditoría más claros

Para usar una cuenta de servicio:

1. Abra la automatización.
2. Haga clic en **Run as Service Account**.
3. Cree una nueva cuenta de servicio con los roles adecuados o seleccione una existente.

Debe tener el permiso `Service Account Write` para configurar cuentas de servicio para automatizaciones.

## Incidentes privados {#private-incidents}

Las automatizaciones pueden ejecutarse en incidentes privados con las siguientes consideraciones:

### Permisos requeridos {#required-permissions}

Para ejecutar automatizaciones en incidentes privados, utilice un usuario o una cuenta de servicio con el permiso `Private Incidents Global Access`. Sin este permiso, la automatización no puede acceder a los datos del incidente.

### Consideraciones de Security {#security-considerations}

De forma predeterminada, el historial de ejecuciones (incluidos los datos de incidentes privados) es visible para cualquier persona de su organización. Para ejecutar automatizaciones en incidentes privados de forma segura:

1. Utilice una cuenta de servicio con el permiso `Private Incidents Global Access`.
1. Restrinja el acceso de visualización solo a los usuarios que deban ver los datos de incidentes privados.

## Diferencias con las reglas de notificación {#differences-from-notification-rules}

Tanto las automatizaciones como las [reglas de notificación][8] pueden responder a eventos de incidentes, pero cumplen propósitos diferentes:

| Característica | Automatizaciones | Reglas de notificación |
|---------|-------------|-------------------|
| **Propósito** | Ejecutar flujos de trabajo e integraciones complejos | Enviar notificaciones a las partes interesadas |
| **Activadores** | Declarados, actualizados o programados | Declarados o actualizados |
| **Acciones** | Acceso al Datadog Action Catalog completo | Limitado a canales de notificación |
| **Complejidad** | Flujos de trabajo de varios pasos con lógica | Notificación única por regla |
| **Costo** | Incluido en Incident Management | Incluido en Incident Management |

Utilice reglas de notificación para notificaciones sencillas y automatizaciones para procesos complejos de varios pasos.


## Casos de uso y ejemplos {#use-cases-and-examples}

Utilice los siguientes ejemplos para ayudarle a crear sus propias automatizaciones de incidentes.

{{% collapse-content title="Agregar equipos al canal de incidentes" level="h3" expanded=false %}}

**Activador**: Cuando se declara o actualiza<br>
**Condición**: La gravedad es `SEV-1` o `SEV-2`<br>
**Acciones**:
1. Detectar cuando cambia el campo de equipos
2. Agregar nuevos equipos a la lista de equipos del incidente
3. Invitar a todos los usuarios del equipo al canal de Slack del incidente

Acceda al [blueprint en Datadog][9].
{{% /collapse-content %}}

{{% collapse-content title="Recordatorios de estado periódicos" level="h3" expanded=false %}}

**Activador**: Según un horario (cada 30 minutos)<br>
**Condición**: La gravedad es `SEV-1` o `SEV-2`, el estado es `Active` o `Stable`<br>
**Acciones**:
1. Verificar el tiempo transcurrido desde la última actualización
2. Enviar recordatorio de Slack si > 30 minutos
3. Solicitar al comandante que actualice el estado del incidente

Acceda al [blueprint en Datadog][10].

{{% /collapse-content %}}


## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/actions/workflows/
[2]: /es/account_management/rbac/permissions/#case-and-incident-management
[3]: /es/incident_response/incident_management/setup_and_configuration/#incident-types
[4]: https://app.datadoghq.com/incidents/settings
[5]: https://app.datadoghq.com/actions/action-catalog
[6]: /es/incident_response/incident_management/setup_and_configuration/information#test-incidents
[7]: /es/incident_response/incident_management/investigate/timeline
[8]: /es/incident_response/incident_management/setup_and_configuration/notification_rules
[9]: https://app.datadoghq.com/workflow/blueprints/add-datadog-team-to-incident-channel
[10]: https://app.datadoghq.com/workflow/blueprints/nudge-incident-commander-old-incident