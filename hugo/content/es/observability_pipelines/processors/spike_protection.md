---
description: Aprenda a usar el procesador Spike Protection para detectar aumentos
  inesperados en el volumen de registros y descartar, conservar o enrutar registros
  en grupos con picos.
disable_toc: false
products:
- icon: logs
  name: Registros
  url: /observability_pipelines/configuration/?tab=logs#pipeline-types
title: Procesador Spike Protection
---
{{< product-availability >}}

{{< callout url="#" btn_hidden="true" header="¡Únase a la vista previa!" >}}
El procesador Spike Protection está en versión preliminar. Comuníquese con su administrador de cuenta para solicitar acceso.
{{< /callout >}}

## Descripción general {#overview}

El procesador Spike Protection detecta aumentos inesperados en el volumen de registros y actúa sobre los registros mientras dura el pico. En lugar de un límite fijo, el procesador compara el volumen de registros actual de cada grupo de registros coincidentes con el volumen de registros de ese grupo durante las últimas 24 horas. Cuando el volumen es anormalmente alto, el procesador aplica la acción de pico configurada: descarta los registros, los conserva o los envía a un destino de desbordamiento.

Use este procesador para proteger sus destinos y controlar los costos durante ráfagas repentinas de registros, como cuando un servicio está atascado en un bucle de error o el registro de depuración está mal configurado. Para limitar el volumen a un límite diario fijo, use el [Quota processor][1] en su lugar.

**Nota**: El procesador Spike Protection requiere la versión 2.24.1 o posterior de Worker.

### Límites {#limits}

Cada canalización puede realizar un seguimiento de hasta 1.000 grupos de registros como buckets. Si una canalización tiene varios procesadores Spike Protection, sus grupos de registros comparten este límite. Después de que la canalización alcanza este límite, cada procesador aplica su acción de pico a los registros de cualquier grupo de registros nuevo.

## Configuración {#setup}

Para configurar el procesador Spike Protection:

1. Defina un {{< ui >}}filter query{{< /ui >}}. Consulte [Sintaxis de búsqueda][2] para obtener más información.
    - Solo se evalúan para detectar picos los registros que coinciden con la consulta de filtro especificada.
    - Los registros se envían al siguiente paso de la canalización si no coinciden con la consulta de filtro o si coinciden pero no forman parte de un grupo con picos.
1. Haga clic en {{< ui >}}Configure spike groups{{< /ui >}}.
1. En el campo {{< ui >}}Group by attributes{{< /ui >}}, seleccione o ingrese hasta cinco atributos para agrupar los registros. Los atributos predeterminados son `service` y `status`.
    - Si no selecciona ningún atributo, el procesador realiza un seguimiento de todos los registros coincidentes como un solo grupo. Consulte la sección [Ejemplo de agrupación por](#group-by-example) para obtener más información.
1. Mantenga {{< ui >}}Always keep error logs{{< /ui >}} habilitado para que nunca se descarten ni redirijan los registros con ninguno de los siguientes valores de estado, incluso durante un pico:
    - `error`
    - `critical`
    - `alert`
    - `emergency`
    - **Nota**: Esta opción requiere que `status` sea uno de los atributos de agrupación.
1. (Opcional) En el campo {{< ui >}}Spike threshold{{< /ui >}}, ingrese el número de desviaciones estándar por encima del promedio que cuenta como un pico. El valor predeterminado es 5. Utilice un valor más bajo para detectar picos más pequeños.
1. (Opcional) En el campo {{< ui >}}Minimum threshold{{< /ui >}}, ingrese el volumen por debajo del cual no se detectan picos y seleccione la unidad. El valor predeterminado es 100 GB.
1. Si utiliza atributos de agrupación, elija cómo manejar los registros a los que les falta un atributo en el menú desplegable {{< ui >}}Logs missing a group-by attribute{{< /ui >}}:
    - {{< ui >}}Group logs into a single default bucket{{< /ui >}}: Rastrear los registros a los que les falta uno o más de los atributos como un solo grupo de registros y evaluar el grupo frente a su línea base.
    - {{< ui >}}Ignore (never treated as a spike){{< /ui >}}: Enviar los registros a los que les falta uno o más de los atributos al siguiente paso en la canalización sin evaluarlos.
1. En el menú desplegable {{< ui >}}Where to route a spike{{< /ui >}}, elija qué hacer con los registros en un grupo con picos:
    - {{< ui >}}Drop events{{< /ui >}}: Descartar los registros.
    - {{< ui >}}Keep (route to destination){{< /ui >}}: Enviar los registros al siguiente paso en la canalización. Utilice esta opción para monitorear picos sin actuar sobre ellos.
    - {{< ui >}}Send to overflow destination{{< /ui >}}: Enviar los registros a un destino de desbordamiento. Consulte las instrucciones de configuración para [Amazon S3][3], [Azure Blob Storage][4] o [Google Cloud Storage][5].
1. Haga clic en {{< ui >}}Done{{< /ui >}}.

### Ejemplo de agrupación por {#group-by-example}

Si agrupa los registros por `service`, `status` y `env`, el procesador realiza un seguimiento de una línea base independiente para cada combinación de valores, como:

- `service:checkout` con `env:prod` y `status:info`
- `service:checkout` con `env:prod` y `status:error`
- `service:checkout` con `env:dev` y `status:info`
- `service:checkout` con `env:dev` y `status:error`

Si el servicio `checkout` en el entorno `prod` comienza a enviar 50 veces más registros `info` de lo habitual, solo el grupo `service:checkout`, `env:prod` y `status:info` presenta un pico. El procesador continúa enviando registros de todos los demás grupos al siguiente paso de la canalización, incluidos los registros de los siguientes grupos:

- `service:checkout` con `env:prod` y `status:error`
- `service:checkout` con `env:dev` y `status:info`
- `service:checkout` con `env:dev` y `status:error`

La opción {{< ui >}}Logs missing a group-by attribute{{< /ui >}} determina cómo maneja el procesador los registros que coinciden con su consulta de filtro pero a los que les faltan uno o más atributos de agrupación configurados.

## Administrar picos {#manage-spikes}

Después de implementar la canalización, puede ver y administrar los picos de cada grupo:

1. Navegue a [Observability Pipelines][7].
1. Seleccione su canalización y haga clic en {{< ui >}}Edit Pipeline{{< /ui >}}.
1. Haga clic en la flecha hacia abajo en el procesador Spike Protection para expandirlo.
1. Haga clic en {{< ui >}}Manage spikes{{< /ui >}}.
1. Haga clic en la pestaña {{< ui >}}Spike Details{{< /ui >}} para ver los grupos de registros rastreados, su estado y la hora en que comenzó el pico actual. Consulte la sección [Estado del grupo de registros](#log-group-status) para obtener más información.
1. Haga clic en un grupo de registros para ver sus gráficos:
    - {{< ui >}}Bucket volume{{< /ui >}}: El volumen, en bytes, de registros que recibe el grupo. Úselo para ver qué tan cerca está el grupo de tener un pico.
    - {{< ui >}}Events spike protected{{< /ui >}}: La cantidad de registros sobre los que actuó el procesador mientras el grupo tenía un pico.
1. Haga clic en el icono de silenciar para descartar el pico, o haga clic en el icono de basura para eliminarlo. Consulte la sección [Descartar o eliminar un pico](#dismiss-or-delete-a-spike) para obtener más información.

### Estado del grupo de registros {#log-group-status}

Cada grupo de registros tiene uno de los siguientes estados:

- {{< ui >}}Active{{< /ui >}}: El grupo de registros tiene un pico, y la acción de pico se aplica a sus registros.
- {{< ui >}}Dismissed{{< /ui >}}: Se descartó el pico, por lo que la acción de pico no se aplica a los registros del grupo durante el resto del pico. Consulte la sección [Cómo funciona el procesador](#how-the-processor-works) para obtener más información.
- {{< ui >}}Not triggered{{< /ui >}}: El grupo de registros no está teniendo un pico.

### Descartar o eliminar un pico {#dismiss-or-delete-a-spike}

Puede realizar las siguientes acciones en un grupo que tiene un pico:

- {{< ui >}}Dismiss{{< /ui >}}: Deje de aplicar la acción de pico al grupo de registros inmediatamente. Utilice esta acción para falsos positivos, como cuando se espera el aumento de volumen. La acción de pico permanece desactivada hasta que el pico expire 12 horas después de que se activó, incluso si el volumen del grupo permanece por encima de la línea base.
- {{< ui >}}Delete{{< /ui >}}: Elimine el evento de pico. El procesador evalúa el grupo de registros contra su línea base nuevamente, y el grupo puede tener un pico otra vez tan pronto como su volumen esté por encima del umbral.

## Monitorear picos y el uso de grupos de registros {#monitor-spikes-and-log-group-usage}

El procesador Spike Protection incluye los siguientes monitores preconfigurados:

- **Observability Pipelines Spike Protection Bucket Usage**: realiza un seguimiento del número de buckets utilizados para grupos de registros y envía alertas cuando el uso se acerca al límite de 1.000 buckets. Consulte la sección [Límites](#limits) para obtener más información.
- **Observability Pipelines Spike Protection Triggered**: envía alertas cuando un grupo de registros supera el umbral de picos configurado.

Para habilitar los monitores preconfigurados:

1. Navegue a [Observability Pipelines][7].
1. Haga clic en {{< ui >}}Enable monitors{{< /ui >}} para su canalización.
1. Haga clic en {{< ui >}}Start{{< /ui >}} para configurar un monitor para uno de los casos de uso sugeridos.<br>
    La nueva página del metric monitor se configura según el caso de uso que seleccionó. Puede actualizar la configuración para personalizarla aún más. Consulte la [documentación del monitor de métricas][8] para obtener más información.

## Métricas de salud {#health-metrics}

Consulte [Métricas del búfer del procesador][6] para obtener más información sobre las métricas emitidas por todos los procesadores.

### Métricas de Spike Protection {#spike-protection-metrics}

Las siguientes métricas son específicas del procesador Spike Protection:

`pipelines.spike_protection_triggered_events_total`
: **Descripción**: el número de eventos recibidos mientras su grupo estaba experimentando un pico. Utilice las etiquetas `spike_name` y `partition` para filtrar o agrupar por procesador Spike Protection y grupo. Los valores de la etiqueta `partition` corresponden a los atributos de agrupación para un grupo de registros, como `service:checkout_and_status:_info_and_env:_prod`.
: **Tipo de métrica**: count

`pipelines.spike_protection_bucket_event_bytes_total`
: **Descripción**: el tamaño, en bytes, de los eventos evaluados para cada grupo. Utilice las etiquetas `spike_name` y `partition` para filtrar o agrupar por procesador Spike Protection y grupo. Los valores de la etiqueta `partition` corresponden a los atributos de agrupación para un grupo de registros, como `service:checkout_and_status:_info_and_env:_prod`.
: **Tipo de métrica**: count

`pipelines.spike_protection_overflow_destination_sent_events_total`
: **Descripción**: el número de eventos enrutados al destino de desbordamiento. La etiqueta `reason` tiene uno de los siguientes valores:<br>- `spike_active`: Eventos de un grupo que presenta un pico.<br>- `too_many_buckets`: Eventos de nuevos grupos de registros creados después de que la canalización alcanzara el límite de grupos de registros.
: **Tipo de métrica**: count

`pipelines.spike_protection_buckets_count`
: **Descripción**: la cantidad de grupos de registros rastreados en la canalización.
: **Tipo de métrica**: gauge

`pipelines.spike_protection_buckets_usage`
: **Descripción**: la cantidad de grupos de registros rastreados en la canalización como porcentaje del límite de grupos. El valor varía de `0` a `100`. Consulte la sección [Límites](#limits) para obtener más información.
: **Tipo de métrica**: gauge

## Cómo funciona el procesador {#how-the-processor-works}

El procesador Spike Protection detecta y responde a los picos de volumen de registros de la siguiente manera:

1. El procesador agrupa los registros que coinciden con su consulta de filtro según los atributos de agrupación configurados, como `service` y `status`. Cada combinación única de valores de atributos se rastrea por separado con su propia línea base.
1. Para cada grupo de registros, el procesador calcula el volumen promedio de registros y la desviación estándar en intervalos de una hora durante las 24 horas anteriores.
1. Un grupo presenta un pico cuando se cumplen ambas condiciones:
    - El volumen de registros del grupo supera el promedio en más del número configurado de desviaciones estándar (el umbral de pico). El umbral predeterminado es de 5 desviaciones estándar.
    - El volumen de registros del grupo es mayor que el umbral mínimo configurado. El umbral mínimo predeterminado es de 100 GB.
1. Cuando un grupo de registros presenta un pico, el procesador aplica la acción seleccionada en {{< ui >}}Where to route a spike{{< /ui >}} a los registros de ese grupo. Los registros de los grupos que no presentan picos no se ven afectados. Consulte la sección [Ejemplo de agrupación](#group-by-example) para obtener más información.
1. Después de que se activa un pico, permanece activo durante 12 horas, incluso si el volumen del grupo vuelve a la línea base. Cuando el pico expira, el procesador vuelve a evaluar el grupo en relación con su línea base y activa un nuevo pico si el volumen sigue siendo anormalmente alto. Para detener la acción del pico antes, descarte el pico. Consulte la sección [Descartar o eliminar un pico](#dismiss-or-delete-a-spike) para obtener más información.

{{< img src="observability_pipelines/processors/spike_protection_flow.png" alt="Diagrama de flujo que muestra cómo el procesador Spike Protection filtra un registro, verifica si su grupo presenta un pico y aplica la acción correspondiente." style="width:60%;" >}}

**Notas**:

- Un grupo de registros nuevo requiere aproximadamente 5 horas de historial antes de que se pueda detectar un pico en él.
- Los Workers sincronizan sus volúmenes de registros y el estado del pico aproximadamente cada 15 segundos. Como resultado, un pico detectado puede tardar hasta 15 segundos en aplicarse a todos los Workers.

[1]: /es/observability_pipelines/processors/quota/
[2]: /es/observability_pipelines/search_syntax/logs/
[3]: /es/observability_pipelines/destinations/datadog_archives/
[4]: /es/observability_pipelines/destinations/azure_storage/
[5]: /es/observability_pipelines/destinations/google_cloud_storage/
[6]: /es/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/?tab=processors#component-metrics
[7]: https://app.datadoghq.com/observability-pipelines
[8]: /es/monitors/types/metric/