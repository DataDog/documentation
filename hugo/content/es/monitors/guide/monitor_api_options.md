---
description: Referencia integral para las opciones de configuración de la API de monitores,
  que incluye ajustes comunes, permisos, alertas de anomalías y alertas de métricas.
title: Opciones de la API de monitores
---
Esta guía describe las opciones disponibles al configurar monitores a través de la [Monitors API][7]. Cubre las opciones que: 
- Son comunes a todos los tipos de monitor.
- Controlan los permisos de edición.
- Solo se aplican a tipos de monitor específicos, como los monitores de métricas, anomalías, registros, comprobaciones de servicio y pruebas Synthetic.

## Opciones comunes {#common-options}

`silenced`
: **Obsoleto**: Refleja solo los tiempos de inactividad de la v1. Utilice la [Downtimes API][6] en su lugar.<br>
**Predeterminado**: `null`<br>
Diccionario de ámbitos a marcas de tiempo, o `null` para silenciar permanentemente.

  **Ejemplo**: `{'*': null}` silencia todo; `{'role:db': 1412798116}` silencia `role:db` hasta esa marca de tiempo.

`new_host_delay`
: **Obsoleto**: Utilice `new_group_delay` en su lugar.<br>
**Predeterminado**: `300`<br>
Tiempo (en segundos) para permitir que un servidor se inicie antes de evaluar los resultados del monitor.

`new_group_delay`
: **Predeterminado**: `60`<br>
Tiempo (en segundos) antes de alertar sobre grupos nuevos, para que las aplicaciones o contenedores nuevos tengan tiempo de iniciarse. Entero no negativo. Evita alertas sobre valores de agrupación recién creados, como contenedores que tienen picos de CPU al iniciarse.

`notify_no_data`
: **Predeterminado**: `false`<br>
Un booleano que indica si el monitor notifica cuando los datos dejan de reportarse.

`no_data_timeframe`
: **Predeterminado**: `null`<br>
Minutos antes de que el monitor notifique después de que los datos dejen de reportarse.<br>
Recomendado: 2 veces el marco de tiempo del monitor para alertas de consulta, o 2 minutos para comprobaciones de servicio.

`timeout_h`
: **Predeterminado**: `null`<br>
Horas sin datos antes de que el monitor salga automáticamente del estado activado.<br>
Rango: 0-24.

`renotify_interval`
: **Predeterminado**: `null`<br>
Minutos después de la última notificación antes de que el monitor vuelva a notificar, si no se ha resuelto.

`renotify_statuses`
: **Predeterminado**: `null`<br>
Estados que activan la renotificación. Se establece de forma predeterminada en `alert` y `no data` cuando `renotify_interval` está configurado.

`renotify_occurrences`
: **Predeterminado**: `null`<br>
Número de renotificaciones a enviar en el `renotify_interval`.<br>
Requiere `renotify_interval`.

`escalation_message`
: **Predeterminado**: `null`<br>
Mensaje que se incluirá con una nueva notificación. Admite `@username`.<br>
Requiere `renotify_interval`.

`notify_audit`
: **Predeterminado**: `false`<br>
Un valor booleano que indica si se notifica a los usuarios etiquetados sobre los cambios en el monitor.

`notify_by`
: **Predeterminado**: `null`<br>
Etiquetas que controlan la granularidad de las alertas para monitores agrupados. Debe ser un subconjunto de las etiquetas de agrupación de la consulta. Establezca en `["*"]` para notificar como una alerta simple.

`notification_preset_name`
: **Predeterminado**: `show_all`<br>
Controla cuánto contenido adicional, como la consulta o los identificadores notificados, aparece en la notificación. Uno de `show_all`, `hide_query`, `hide_handles`, `hide_all`, `hide_query_and_handles`, `show_only_snapshot`, `hide_handles_and_footer`.

`include_tags`
: **Predeterminado**: `true`<br>
Un booleano que indica si las notificaciones incluyen las etiquetas desencadenantes en el título.<br>
**Ejemplo**: `true` resulta en `[Triggered on {host:h1}] Monitor Title`; `false` resulta en `[Triggered] Monitor Title`.

`evaluation_delay`
: **Predeterminado**: `null`<br>
Tiempo (en segundos) para retrasar la evaluación. Útil para fuentes de datos con datos incorporados de forma retroactiva, como AWS CloudWatch. Disponible en la mayoría de los tipos de monitores; no es compatible con los monitores de SLO, salvo para las alertas de tasa de consumo.

## Opciones de permisos {#permissions-options}

`restricted_roles`
: Una matriz que enumera los UUID de los roles autorizados para editar el monitor. La edición del monitor incluye actualizar su configuración, eliminarlo y silenciarlo durante cualquier período de tiempo. Obtenga los UUID de los roles desde la [Roles API][1].

**Nota**: También puede configurar permisos para monitores en función de [Teams][4] y usuarios, además de roles, mediante [Restriction Policies][5]. Para obtener más información sobre cómo restringir los permisos de los monitores, consulte la [guía dedicada][2].

## Opciones por tipo de monitor {#options-by-monitor-type}

{{% collapse-content title="Opciones de anomalías" level="h3" %}}

_Estas opciones solo se aplican a los monitores de anomalías y se ignoran para otros tipos de monitores._

`threshold_windows`
: Un diccionario que contiene `recovery_window` y `trigger_window`.

  - `recovery_window`: Cuánto tiempo debe ser normal una métrica anómala antes de que la alerta se recupere.
  - `trigger_window`: Cuánto tiempo debe ser anómala una métrica antes de que se active una alerta.

  **Ejemplo**: `{'threshold_windows': {'recovery_window': 'last_15m', 'trigger_window': 'last_15m'}}`

{{% /collapse-content %}}

{{% collapse-content title="Opciones de alerta de métricas" level="h3" %}}

_Estas opciones solo se aplican a las alertas de métricas._

`thresholds`
: Un diccionario de umbrales por tipo de umbral. Existen dos tipos de umbrales para las alertas de métricas: *crítico* y *advertencia*. *Crítico* se define en la consulta, pero también se puede especificar en esta opción. El umbral de *advertencia* solo se puede especificar mediante la opción de umbrales. Si desea utilizar [umbrales de recuperación][3] para su monitor, utilice los atributos `critical_recovery` y `warning_recovery`.

  **Ejemplo**: `{'critical': 90, 'warning': 80,  'critical_recovery': 70, 'warning_recovery': 50}`

`require_full_window`
: **Predeterminado**: `false`<br>
Un booleano que indica si este monitor necesita una ventana completa de datos antes de evaluarlo. Datadog recomienda establecer esto en `false` para métricas dispersas; de lo contrario, se omitirán algunas evaluaciones.

{{% /collapse-content %}}

{{% collapse-content title="Opciones de comprobación de servicio" level="h3" %}}

_Estas opciones solo se aplican a las comprobaciones de servicio y se ignoran para otros tipos de monitores._

`thresholds`
: Un diccionario de umbrales por estado. Debido a que las comprobaciones de servicio pueden tener múltiples umbrales, no se definen directamente en la consulta.

  **Ejemplo**: `{'ok': 1, 'critical': 1, 'warning': 1}`

{{% /collapse-content %}}

{{% collapse-content title="Opciones de alerta de registros" level="h3" %}}

_Estas opciones solo se aplican a las alertas de registros._

`aggregation`
: Un diccionario de `type`, `metric` y `groupBy`.

  **Ejemplo**: `{"metric": "count","type": "count","groupBy": "core_service"}`

  - `type`: Se admiten tres tipos: `count`, `cardinality` y `avg`.
  - `metric`: Para `cardinality`, use el nombre de la faceta. Para `avg`, use el nombre de la métrica. Para `count`, coloque `count` como métrica.
  - `groupBy`: Nombre de la faceta por la que desea agrupar.

`enable_logs_sample`
: **Predeterminado**: `false`<br>
Un valor booleano para agregar muestras o valores al mensaje de notificación.

{{% /collapse-content %}}

{{% collapse-content title="Opciones de monitor de prueba Synthetic" level="h3" %}}

_Estas opciones solo se aplican a los monitores de prueba Synthetic._

`min_failure_duration`
: **Predeterminado**: `0`<br>
Cuánto tiempo, en segundos, debe estar una prueba en estado de falla antes de enviar una alerta. Máximo: `7200`.

`min_location_failed`
: **Predeterminado**: `1`<br>
La cantidad mínima de ubicaciones de prueba que deben estar en falla al mismo tiempo durante la ventana `min_failure_duration` antes de enviar una alerta. Se utiliza con `min_failure_duration` como parte de las reglas de alerta avanzadas.

{{% /collapse-content %}}

{{% collapse-content title="Opciones para monitores de APM Trace Analytics, Audit Trail, CI, Error Tracking, eventos, Logs y RUM" level="h3" %}}

_Estas opciones solo se aplican a los tipos de monitor enumerados en el título de esta sección._

`thresholds`
: Un diccionario de umbrales por tipo de umbral: `critical`, `warning`, `critical_recovery` y `warning_recovery`. *Crítico* se define en la consulta, pero también se puede especificar en esta opción. Para usar [umbrales de recuperación][3] para su monitor, configure `critical_recovery` y `warning_recovery`.

  **Ejemplo**: `{'critical': 100, 'warning': 80, 'critical_recovery': 70, 'warning_recovery': 50}`

`group_retention_duration`
: El tramo de tiempo después del cual los grupos con datos faltantes se eliminan del estado del monitor. Mínimo: una hora. Máximo: 72 horas.

  **Valores de ejemplo**: `60m`, `1h`, `2d`.

`on_missing_data`
: Controla cómo se comportan los grupos o monitores cuando una evaluación no devuelve puntos de datos. El comportamiento predeterminado depende del tipo de consulta: los monitores que utilizan una consulta de conteo tratan una evaluación vacía como `0` y la comparan con las condiciones de umbral, y los monitores que utilizan otro tipo de consulta, como gauge, measure o rate, muestran el último estado conocido. Uno de los siguientes: `default`, `show_no_data`, `show_and_notify_no_data` o `resolve`.

`enable_samples`
: Un valor booleano para enviar una lista de muestras cuando se activa el monitor. Solo disponible para monitores de CI Test y CI Pipeline.

{{% /collapse-content %}}

[1]: /es/api/latest/roles/
[2]: /es/monitors/guide/how-to-set-up-rbac-for-monitors/
[3]: /es/monitors/guide/recovery-thresholds/
[4]: /es/account_management/teams/
[5]: /es/api/latest/restriction-policies/
[6]: /es/api/latest/downtimes/
[7]: /es/api/latest/monitors/