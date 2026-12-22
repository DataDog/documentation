---
aliases:
- /es/service_management/incident_management/incident_settings/information/
- /es/incident_response/incident_management/incident_settings/information
title: Información
---
## Descripción general {#overview}

Desde la página [Incident Settings Information][1], puede personalizar los estados y niveles de gravedad de sus incidentes y habilitar capacidades principales, como incidentes privados, incidentes de prueba y modificaciones de marcas de tiempo.

## Niveles de gravedad {#severity-levels}

 {{< img src="/incident_response/incident_management/setup_and_configuration/settings_info_severity_levels.png" alt="Niveles de gravedad personalizables en la configuración de incidentes" style="width:100%;" >}}

Utilice la configuración de nivel de gravedad para:

1. Definir su nivel de gravedad más crítico como `SEV-0` o `SEV-1` (el valor predeterminado es `SEV-1`)
2. Personalizar las subetiquetas de sus niveles de gravedad (**Valores predeterminados:** Critical, High, Moderate, Low, Minor)
3. Personalizar las descripciones de sus niveles de gravedad
4. Agregar o eliminar niveles de gravedad desde la parte inferior de su lista, con un mínimo de uno y un máximo de diez
5. Habilitar el nivel de gravedad "Unknown"

**Nota**: Si intenta eliminar un nivel de gravedad al que se hace referencia en una [regla de notificación][2], se le pedirá que confirme su decisión. Si decide continuar, se deshabilitan las reglas de notificación afectadas porque dejan de ser válidas. Eliminar un nivel de gravedad o cambiar el nivel de gravedad inicial no actualiza automáticamente ninguna consulta de [Incident Management Analytics][3].

<!-- vale Datadog.words_case_insensitive = NO -->
## Ciclo de vida {#status-levels}
<!-- vale Datadog.words_case_insensitive = YES -->

Configure los estados para cada tipo de incidente para que los respondedores puedan realizar un seguimiento de los pasos en su respuesta. Cada estado pertenece a una de tres categorías.

**Live**
: La respuesta está en curso. Por ejemplo, agregue **Investigating** y **Monitoring** para que los respondedores puedan mostrar su progreso mientras el incidente está abierto.

**Resolved**
: La respuesta inmediata está completa. El trabajo de seguimiento puede continuar después de la resolución.

**Completed**
: Todo el trabajo posterior al incidente está completo. Use esta categoría opcional para realizar un seguimiento de cuándo se completan las tareas de seguimiento.

{{< img src="/incident_response/incident_management/setup_and_configuration/settings_info_lifecycle.png" alt="Investigating y Monitoring aparecen en la categoría Live de Incident Settings." style="width:100%;" >}}

### Agregar un estado personalizado {#add-a-custom-status}

Necesita el permiso **Incident Settings Write** para configurar estados.

<!-- vale Datadog.words_case_insensitive = NO -->
1. Vaya a [Incident Settings][7].
2. En **Incident Types**, seleccione el tipo de incidente que desea configurar.
3. En la pestaña **Information**, vaya a **Lifecycle** y haga clic en **Add Status**.
4. Ingrese un **Status Name** y una **Description** que indique a los respondedores cuándo usar el estado.
5. Seleccione una **Category** y un **Color**.
6. (Opcional) Para un estado **Live**, active **Set As Default** para usar ese estado al declarar nuevos incidentes de este tipo.
7. Haga clic en **Save**. El estado aparece bajo la categoría seleccionada.
<!-- vale Datadog.words_case_insensitive = YES -->

{{< img src="/incident_response/incident_management/setup_and_configuration/add-custom-incident-status.png" alt="Formulario Add Status con Monitoring como nombre del estado y Live como categoría." style="width:70%;" >}}

Para ejecutar un flujo de trabajo cuando un incidente cambia a un estado, configure una [automatización de incidentes][8]. Para recopilar información requerida de los respondedores cuando cambian el estado, configure un [formulario de transición][9].

### Administrar estados existentes {#manage-existing-statuses}

Haga clic en **Reorder** para cambiar el orden de los estados dentro de una categoría. Si deshabilita un estado, los respondedores ya no podrán seleccionarlo. Los incidentes que ya tienen ese estado lo conservan.

Puede eliminar un estado integrado o personalizado si ningún incidente lo utiliza. Para eliminar el estado predeterminado, primero establezca otro estado **Live** como predeterminado. Mantenga al menos un estado habilitado en cada una de las categorías **Live** y **Resolved**.

Antes de deshabilitar o eliminar un estado, revise cualquier [automatización de incidentes][8] que haga referencia a él. Actualice manualmente las [reglas de notificación][2] y las consultas de [Incident Management Analytics][3] que hagan referencia al estado.

## Texto de ayuda {#helper-text}

{{< img src="/incident_response/incident_management/setup_and_configuration/settings_info_helper_text.png" alt="Configuración del texto de ayuda de Declare Incident" style="width:100%;">}}

El texto de ayuda aparece junto al [Incident Creation Modal][4] y ayuda a sus respondedores a entender cómo deben definir el incidente.

Puede usar markdown en el texto de ayuda para agregar listas con sangría, texto con formato e hipervínculos a otros recursos.

## Incidentes privados (visibilidad del incidente) {#private-incidents-incident-visibility}

_Predeterminado: deshabilitado_

La **visibilidad** de un incidente determina qué usuarios de su organización de Datadog pueden verlo. Si la visibilidad de un incidente es **organization**, cualquier usuario con el permiso **Incidents Read** puede verlo. Si la visibilidad del incidente es **private**, solo los respondedores del incidente o los usuarios con el permiso **Private Incidents Global Access** pueden verlo.

En la [página de Datadog Incidents][5], puede buscar incidentes privados usando la faceta **Visibility** a la izquierda. También puede agregar condiciones sobre la visibilidad del incidente al definir [reglas de notificación][2] de incidentes.

### Incidentes de seguridad separados de los operativos {#separate-security-incidents-from-operational-incidents}

Para manejar los incidentes de seguridad por separado de los incidentes operativos, cree un tipo de incidente dedicado para ellos. Cada tipo de incidente tiene sus propios ajustes y automatizaciones de incidentes, por lo que puede ejecutar un flujo de trabajo que se aplique únicamente a los incidentes de seguridad.

Los tipos de incidentes no tienen sus propios controles de acceso. Para restringir quién puede ver incidentes confidenciales, declárelos como incidentes privados.

### Incidentes privados en Slack {#private-incidents-in-slack}

Cuando declara incidentes privados, Datadog crea canales de Slack privados en lugar de canales públicos.

Si convierte un incidente en privado, Datadog archiva el canal de incidentes existente, crea un nuevo canal privado y agrega a todos los respondedores existentes a él.

Para convertir un incidente en privado en Slack, use `/datadog incident private`.

## Eliminación de incidentes {#incident-deletion}

_Predeterminado: deshabilitado_

Cuando la eliminación de incidentes está habilitada para un tipo de incidente, cualquier usuario con el permiso **Incidents Write** puede eliminar cualquier incidente de ese tipo.

Después de eliminar un incidente, este ya no influye en el análisis de incidentes y ningún usuario puede acceder a él. Los incidentes eliminados no se pueden recuperar.

## Modificar las marcas de tiempo de los estados {#override-status-timestamps}

_Predeterminado: deshabilitado_

Cuando la modificación de las marcas de tiempo está habilitada en un tipo de incidente, cualquier usuario con el permiso **Incidents Write** puede definir modificaciones de marcas de tiempo en cualquier incidente de ese tipo.

Cuando esta opción está habilitada, puede modificar las marcas de tiempo `declared`, `detected` y `resolved` de un incidente. Para obtener más información, consulte [Incident Analytics][3].

## Incidentes de prueba {#test-incidents}

_Predeterminado: deshabilitado_

Cuando los incidentes de prueba están habilitados en un tipo de incidente, cualquier usuario con el permiso **Incidents Write** puede declarar incidentes de prueba de ese tipo.

Los incidentes de prueba se distinguen visualmente por un banner morado. De forma predeterminada, los incidentes de prueba no aparecen en la búsqueda de incidentes, no ejecutan automatizaciones, no ejecutan reglas de notificación ni afectan los análisis. El declarante puede optar por estas funciones durante la declaración.

Para obtener más información, consulte [Uso de incidentes de prueba][6].

[1]: https://app.datadoghq.com/incidents/settings#Information
[2]: /es/incident_response/incident_management/setup_and_configuration/notification_rules
[3]: /es/incident_response/incident_management/analytics_and_reporting
[4]: /es/incident_response/incident_management/#from-the-incidents-page
[5]: https://app.datadoghq.com/incidents
[6]: /es/incident_response/incident_management/guides/test_incidents
[7]: https://app.datadoghq.com/incidents/settings
[8]: /es/incident_response/incident_management/setup_and_configuration/automations
[9]: /es/incident_response/incident_management/setup_and_configuration/transition_forms